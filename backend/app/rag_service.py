from __future__ import annotations

import asyncio
import hashlib
import logging
import uuid
from io import BytesIO

from google import genai
from google.genai import errors as genai_errors
from google.genai import types
from langchain_text_splitters import RecursiveCharacterTextSplitter
from pypdf import PdfReader
from qdrant_client import QdrantClient
from qdrant_client.models import Distance, FieldCondition, Filter, MatchValue, PointStruct, VectorParams

from .config import settings

log = logging.getLogger(__name__)

_GEMINI_RETRY_BACKOFF_SEC = (0, 5, 15)


def _is_quota_error(exc: BaseException) -> bool:
    if isinstance(exc, genai_errors.ClientError):
        code = getattr(exc, "code", None)
        status = (getattr(exc, "status", None) or "").upper()
        return code == 429 or status == "RESOURCE_EXHAUSTED"
    msg = str(exc).lower()
    return "429" in msg or "resource_exhausted" in msg


def _quota_user_message(exc: BaseException) -> str:
    return (
        "Gemini quota or rate limit (HTTP 429). The API key works, but this Google Cloud / AI Studio "
        "project has hit free-tier limits (RPM/TPM/RPD or limit: 0). Wait 1–2 minutes, enable billing "
        "for higher caps, or open https://ai.dev/rate-limit — "
        f"{type(exc).__name__}: {str(exc)[:500]}"
    )


def _is_invalid_api_key_error(exc: BaseException) -> bool:
    if not isinstance(exc, genai_errors.ClientError):
        return False
    if getattr(exc, "code", None) != 400:
        return False
    blob = f"{getattr(exc, 'message', '')} {exc}".upper()
    return "API_KEY_INVALID" in blob or "API KEY NOT FOUND" in blob


def _invalid_api_key_user_message(exc: BaseException) -> str:
    return (
        "Gemini rejected the API key (API_KEY_INVALID). "
        "Create or verify a Generative Language key at https://aistudio.google.com/apikey . "
        "Docker: the api service reads backend/.env via compose env_file — ensure GEMINI_API_KEY is set there. "
        "Local: remove a blank GEMINI_API_KEY from Windows User/System env (it used to override backend/.env); "
        "unset GOOGLE_API_KEY if it is not a Gemini key — google-genai uses it when the explicit key is empty. "
        f"{type(exc).__name__}: {str(exc)[:800]}"
    )


def _client() -> genai.Client:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is required")
    return genai.Client(api_key=settings.gemini_api_key)


def _embed_task_type(task_type: str) -> str:
    return {
        "retrieval_document": "RETRIEVAL_DOCUMENT",
        "retrieval_query": "RETRIEVAL_QUERY",
    }.get(task_type.lower().strip(), task_type)


def _qdrant() -> QdrantClient:
    kwargs: dict = {"url": settings.qdrant_url}
    if settings.qdrant_api_key:
        kwargs["api_key"] = settings.qdrant_api_key
    return QdrantClient(**kwargs)


def ensure_collection() -> None:
    qc = _qdrant()
    names = {c.name for c in qc.get_collections().collections}
    dim = settings.gemini_embedding_dimensions
    if settings.qdrant_collection not in names:
        qc.create_collection(
            collection_name=settings.qdrant_collection,
            vectors_config=VectorParams(size=dim, distance=Distance.COSINE),
        )


async def _embed_one(client: genai.Client, cfg: types.EmbedContentConfig, text: str) -> list[float]:
    last: BaseException | None = None
    for attempt, delay in enumerate(_GEMINI_RETRY_BACKOFF_SEC):
        if delay:
            await asyncio.sleep(delay)
            log.warning("RAG embedding retry attempt=%s after %ss", attempt + 1, delay)
        try:
            res = await client.aio.models.embed_content(
                model=settings.gemini_embedding_model,
                contents=text,
                config=cfg,
            )
            if not res.embeddings:
                raise RuntimeError("Gemini returned empty embedding")
            vec = res.embeddings[0].values
            if not vec:
                raise RuntimeError("Gemini returned empty embedding")
            return list(vec)
        except genai_errors.ClientError as e:
            last = e
            if _is_invalid_api_key_error(e):
                raise RuntimeError(_invalid_api_key_user_message(e)) from e
            if _is_quota_error(e) and attempt < len(_GEMINI_RETRY_BACKOFF_SEC) - 1:
                continue
            if _is_quota_error(e):
                raise RuntimeError(_quota_user_message(e)) from e
            raise
    raise RuntimeError(str(last)) from last


async def embed_texts(texts: list[str], *, task_type: str) -> list[list[float]]:
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is required for embeddings")
    client = _client()
    cfg = types.EmbedContentConfig(
        task_type=_embed_task_type(task_type),
        output_dimensionality=settings.gemini_embedding_dimensions,
    )
    out: list[list[float]] = []
    for t in texts:
        out.append(await _embed_one(client, cfg, t))
    return out


def extract_pdf_pages(file_bytes: bytes) -> list[tuple[int, str]]:
    reader = PdfReader(BytesIO(file_bytes))
    pages: list[tuple[int, str]] = []
    for i, page in enumerate(reader.pages):
        text = page.extract_text() or ""
        pages.append((i + 1, text))
    return pages


async def ingest_pdf(user_id: int, file_name: str, file_bytes: bytes) -> int:
    ensure_collection()
    pages = await asyncio.to_thread(extract_pdf_pages, file_bytes)
    splitter = RecursiveCharacterTextSplitter(chunk_size=1200, chunk_overlap=150)
    texts: list[str] = []
    metas: list[dict] = []
    for page_num, content in pages:
        if not content.strip():
            continue
        for ch in splitter.split_text(content):
            texts.append(ch)
            metas.append(
                {
                    "user_id": user_id,
                    "file_name": file_name,
                    "page": page_num,
                    "text": ch,
                }
            )
    if not texts:
        return 0

    qc = _qdrant()
    batch_size = 16
    total = 0
    for i in range(0, len(texts), batch_size):
        batch_texts = texts[i : i + batch_size]
        batch_metas = metas[i : i + batch_size]
        vectors = await embed_texts(batch_texts, task_type="retrieval_document")
        points = [
            PointStruct(id=str(uuid.uuid4()), vector=vec, payload=meta)
            for vec, meta in zip(vectors, batch_metas, strict=True)
        ]
        await asyncio.to_thread(
            lambda: qc.upsert(collection_name=settings.qdrant_collection, points=points),
        )
        total += len(points)
    return total


async def search_chunks(user_id: int, query: str, top_k: int = 6) -> list[dict]:
    ensure_collection()
    qc = _qdrant()
    qv = (await embed_texts([query], task_type="retrieval_query"))[0]
    flt = Filter(must=[FieldCondition(key="user_id", match=MatchValue(value=user_id))])
    res = await asyncio.to_thread(
        lambda: qc.search(
            collection_name=settings.qdrant_collection,
            query_vector=qv,
            query_filter=flt,
            limit=top_k,
            with_payload=True,
        ),
    )
    out: list[dict] = []
    for hit in res:
        p = hit.payload or {}
        out.append(
            {
                "score": hit.score,
                "file_name": str(p.get("file_name", "")),
                "page": int(p.get("page", 0)),
                "text": str(p.get("text", "")),
            }
        )
    if settings.debug_rag:
        log.info(
            "RAG retrieval user_id=%s top_k=%s hits=%s files=%s scores=%s",
            user_id,
            top_k,
            len(out),
            [h["file_name"] for h in out],
            [round(float(h["score"]), 4) for h in out],
        )
    return out


def rag_cache_key(user_id: int, query: str) -> str:
    norm = " ".join(query.strip().lower().split())
    digest = hashlib.sha256(f"{user_id}:{norm}".encode()).hexdigest()
    return f"rag:{user_id}:{digest}"


def chunk_text_for_stream(text: str, size: int = 24) -> list[str]:
    return [text[i : i + size] for i in range(0, len(text), size)]


async def stream_chat_answer(context: str, question: str):
    if not settings.gemini_api_key:
        raise RuntimeError("GEMINI_API_KEY is required for chat")

    client = _client()
    system = (
        "You are a precise assistant for a production RAG demo. "
        "Answer using ONLY the provided context when possible. "
        "If the context is insufficient, say what is missing. "
        "Cite filenames and page numbers when referencing facts."
    )
    user_msg = f"Context:\n{context}\n\nQuestion:\n{question}"
    gcfg = types.GenerateContentConfig(
        system_instruction=system,
        temperature=0.2,
        max_output_tokens=4096,
    )

    if settings.debug_rag:
        log.info(
            "RAG llm_stream model=%s context_chars=%s question_chars=%s",
            settings.gemini_chat_model,
            len(context),
            len(question),
        )

    out_chars = 0
    for attempt, delay in enumerate(_GEMINI_RETRY_BACKOFF_SEC):
        if delay:
            await asyncio.sleep(delay)
            log.warning("RAG LLM stream retry attempt=%s after %ss", attempt + 1, delay)
        try:
            stream = await client.aio.models.generate_content_stream(
                model=settings.gemini_chat_model,
                contents=user_msg,
                config=gcfg,
            )
            async for chunk in stream:
                try:
                    text = chunk.text
                except (ValueError, AttributeError):
                    text = None
                if text:
                    out_chars += len(text)
                    yield text
            break
        except genai_errors.ClientError as e:
            if _is_invalid_api_key_error(e):
                raise RuntimeError(_invalid_api_key_user_message(e)) from e
            if _is_quota_error(e) and attempt < len(_GEMINI_RETRY_BACKOFF_SEC) - 1:
                continue
            if _is_quota_error(e):
                raise RuntimeError(_quota_user_message(e)) from e
            raise

    if settings.debug_rag:
        log.info("RAG llm_stream_done output_chars=%s", out_chars)
