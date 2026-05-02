import warnings
from pathlib import Path

from pydantic import field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_BACKEND_DIR = Path(__file__).resolve().parent.parent
_ENV_FILE = _BACKEND_DIR / ".env"
# Exposed for health checks / logs (path only, never secrets).
ENV_FILE_PATH = _ENV_FILE


def _settings_sources():
    kwargs: dict = {
        "env_file_encoding": "utf-8",
        "extra": "ignore",
        # Empty GEMINI_API_KEY in User/System env must not override backend/.env (common on Windows).
        "env_ignore_empty": True,
    }
    if _ENV_FILE.is_file():
        kwargs["env_file"] = _ENV_FILE
    return SettingsConfigDict(**kwargs)


class Settings(BaseSettings):
    model_config = _settings_sources()

    jwt_secret: str = "change-me-in-production-use-openssl-rand-hex-32"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60 * 24 * 7

    gemini_api_key: str = ""
    # Gemini API (AI Studio): embedContent supports gemini-embedding-001 — not text-embedding-004 on v1beta.

    @field_validator("gemini_api_key", mode="after")
    @classmethod
    def strip_gemini_api_key(cls, v: str) -> str:
        return (v or "").strip()

    gemini_embedding_model: str = "gemini-embedding-001"
    gemini_chat_model: str = "gemini-2.5-flash-lite"
    gemini_embedding_dimensions: int = 768

    qdrant_url: str = "http://localhost:6333"
    qdrant_api_key: str | None = None
    qdrant_collection: str = "portfolio_rag_gemini"

    redis_url: str | None = None

    db_path: str = "./data/portfolio.db"

    cors_origins: str = "*"

    # Cap retrieved context sent to Gemini (smaller → fewer tokens → fewer 429s on free tier).
    rag_max_context_chars: int = 24000

    # Set DEBUG_RAG=true for detailed RAG logs + SSE debug events (client must send debug:true).
    debug_rag: bool = False

    @field_validator("gemini_chat_model", mode="after")
    @classmethod
    def strip_chat_model(cls, v: str) -> str:
        return (v or "").strip()

    @field_validator("gemini_embedding_model", mode="after")
    @classmethod
    def coerce_embedding_model(cls, v: str) -> str:
        raw = (v or "").strip()
        normalized = raw.lower().removeprefix("models/")
        if normalized == "text-embedding-004":
            warnings.warn(
                "GEMINI_EMBEDDING_MODEL=text-embedding-004 is not supported on Gemini API "
                "embedContent (404). Using gemini-embedding-001. Remove GEMINI_EMBEDDING_MODEL "
                "from Windows/macOS shell environment or Docker if it still overrides backend/.env.",
                UserWarning,
                stacklevel=2,
            )
            return "gemini-embedding-001"
        return raw


# Loaded once per process: GEMINI_API_KEY from backend/.env unless a non-empty GEMINI_API_KEY exists in
# the OS environment (pydantic precedence). Docker: compose mounts backend/.env → /app/.env so restarts
# pick up key changes without rebuilding.
settings = Settings()
