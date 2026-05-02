from __future__ import annotations

import json
import logging
from pathlib import Path
from contextlib import asynccontextmanager

from fastapi import Depends, FastAPI, File, HTTPException, UploadFile, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, StreamingResponse
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from .auth_utils import (
    create_access_token,
    get_current_user,
    hash_password,
    verify_password,
)
from .cache_redis import cache_get_json, cache_set_json
from .config import ENV_FILE_PATH, settings
from .database import Base, engine, get_db
from .models import User
from .rag_service import (
    chunk_text_for_stream,
    ingest_pdf,
    rag_cache_key,
    search_chunks,
    stream_chat_answer,
)
from .schemas import QueryIn, Token, UploadOut, UserCreate, UserOut

logging.basicConfig(level=logging.INFO)
log = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(bind=engine)
    try:
        from .rag_service import ensure_collection

        ensure_collection()
        log.info("Qdrant collection ready: %s", settings.qdrant_collection)
    except Exception as e:
        log.warning("Qdrant unavailable at startup (upload/query will retry): %s", e)
    log.info(
        "Gemini config loaded — chat=%s embed=%s (non-empty env overrides backend/.env; empty GEMINI_API_KEY ignored)",
        settings.gemini_chat_model,
        settings.gemini_embedding_model,
    )
    if not settings.gemini_api_key.strip():
        log.error(
            "GEMINI_API_KEY is empty. Expected value in %s (file exists=%s). "
            "If you use Docker and recently changed compose volumes, run "
            "`docker compose up -d --force-recreate api` — `docker compose restart` does not apply new mounts.",
            ENV_FILE_PATH,
            ENV_FILE_PATH.is_file(),
        )
    yield


app = FastAPI(title="Portfolio RAG API", version="1.0.0", lifespan=lifespan)

_origins = (
    ["*"]
    if settings.cors_origins.strip() == "*"
    else [o.strip() for o in settings.cors_origins.split(",") if o.strip()]
)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_origins,
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health():
    # Explicit JSONResponse avoids any stale middleware/transform assumptions; health_schema_version
    # confirms this deployment runs current code (Docker without app bind-mount serves image bake only).
    payload = {
        "status": "ok",
        "health_schema_version": 2,
        "gemini_chat_model": settings.gemini_chat_model,
        "gemini_embedding_model": settings.gemini_embedding_model,
        "gemini_api_key_configured": bool(settings.gemini_api_key.strip()),
        "env_file_present": ENV_FILE_PATH.is_file(),
    }
    return JSONResponse(
        content=payload,
        headers={"Cache-Control": "no-store, no-cache, must-revalidate", "Pragma": "no-cache"},
    )


@app.post("/auth/register", response_model=UserOut)
def register(payload: UserCreate, db: Session = Depends(get_db)):
    if db.query(User).filter(User.email == payload.email.lower()).first():
        raise HTTPException(status_code=400, detail="Email already registered")
    user = User(email=payload.email.lower(), hashed_password=hash_password(payload.password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/auth/token", response_model=Token)
def login(form_data: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    email = form_data.username.strip().lower()
    user = db.query(User).filter(User.email == email).first()
    if user is None or not verify_password(form_data.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    token = create_access_token(str(user.id))
    return Token(access_token=token)


@app.get("/auth/me", response_model=UserOut)
def me(user: User = Depends(get_current_user)):
    return user


@app.post("/upload", response_model=UploadOut)
async def upload(
    file: UploadFile = File(...),
    user: User = Depends(get_current_user),
):
    name = Path(file.filename or "").name
    if not name.lower().endswith(".pdf"):
        raise HTTPException(status_code=400, detail="Only PDF uploads are supported")
    raw = await file.read()
    if len(raw) > 15 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File too large (max 15MB)")
    try:
        chunks = await ingest_pdf(user.id, name, raw)
    except Exception as e:
        log.exception("ingest failed")
        raise HTTPException(status_code=500, detail=str(e)) from e
    return UploadOut(file_name=name, chunks=chunks)


@app.post("/query")
async def query(body: QueryIn, user: User = Depends(get_current_user)):
    question = body.query.strip()
    if not question:
        raise HTTPException(status_code=400, detail="Empty query")

    cache_key = rag_cache_key(user.id, question)
    sse_debug = settings.debug_rag and body.debug

    async def gen():
        def dbg(**payload: object) -> str:
            return f"data: {json.dumps({'type': 'debug', **payload})}\n\n"

        if settings.debug_rag:
            log.info(
                "RAG pipeline start user_id=%s query_len=%s preview=%r sse_debug=%s",
                user.id,
                len(question),
                question[:240],
                sse_debug,
            )
        if sse_debug:
            yield dbg(
                step="start",
                user_id=user.id,
                query_len=len(question),
                query_preview=question[:240],
            )

        cached = await cache_get_json(cache_key)
        cache_hit = bool(cached and isinstance(cached.get("text"), str))
        if settings.debug_rag:
            log.info("RAG cache %s user_id=%s", "HIT" if cache_hit else "MISS", user.id)
        if sse_debug:
            yield dbg(step="cache", hit=cache_hit)

        if cache_hit:
            sources = cached.get("sources") or []
            yield f"data: {json.dumps({'type': 'sources', 'sources': sources, 'cached': True})}\n\n"
            text_body = cached["text"]
            if sse_debug:
                yield dbg(step="reply_source", source="redis_cache", reply_chars=len(text_body))
            for piece in chunk_text_for_stream(text_body, size=20):
                yield f"data: {json.dumps({'type': 'token', 'content': piece})}\n\n"
            yield f"data: {json.dumps({'type': 'done'})}\n\n"
            return

        try:
            hits = await search_chunks(user.id, question, top_k=6)
        except Exception as e:
            log.exception("RAG retrieval failed")
            if sse_debug:
                yield dbg(step="retrieval_error", error_type=type(e).__name__, message=str(e)[:500])
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
            return

        sources = [
            {"file_name": h["file_name"], "page": h["page"], "snippet": (h["text"] or "")[:320]}
            for h in hits
        ]
        context = "\n\n---\n\n".join((h["text"] or "") for h in hits) or "(no retrieved context)"
        max_ctx = settings.rag_max_context_chars
        if len(context) > max_ctx:
            context = (
                context[:max_ctx]
                + "\n\n[Context truncated: exceeded RAG_MAX_CONTEXT_CHARS to reduce token usage / quota hits.]"
            )
            log.warning("RAG context truncated to %s chars (was larger)", max_ctx)
            if sse_debug:
                yield dbg(step="context_truncated", max_chars=max_ctx)

        if sse_debug:
            yield dbg(
                step="retrieval",
                hit_count=len(hits),
                files=[h["file_name"] for h in hits],
                pages=[h["page"] for h in hits],
                scores=[round(float(h["score"]), 5) for h in hits],
                context_chars=len(context),
                top_k=6,
            )

        yield f"data: {json.dumps({'type': 'sources', 'sources': sources, 'cached': False})}\n\n"

        full = ""
        if sse_debug:
            yield dbg(step="llm_stream_start", model=settings.gemini_chat_model)
        try:
            async for delta in stream_chat_answer(context, question):
                full += delta
                yield f"data: {json.dumps({'type': 'token', 'content': delta})}\n\n"
        except Exception as e:
            log.exception("RAG chat stream failed")
            if sse_debug:
                yield dbg(
                    step="llm_error",
                    error_type=type(e).__name__,
                    message=str(e)[:800],
                )
            yield f"data: {json.dumps({'type': 'error', 'message': str(e)})}\n\n"
            return

        if sse_debug:
            yield dbg(step="llm_stream_done", reply_chars=len(full))
        await cache_set_json(cache_key, {"text": full, "sources": sources}, ttl_seconds=3600)
        if settings.debug_rag:
            log.info(
                "RAG pipeline done user_id=%s reply_chars=%s cached_for_next=%s",
                user.id,
                len(full),
                True,
            )
        yield f"data: {json.dumps({'type': 'done'})}\n\n"

    return StreamingResponse(gen(), media_type="text/event-stream")
