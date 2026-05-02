from __future__ import annotations

import asyncio
import json
from typing import Any

import redis

from .config import settings

_client: redis.Redis | None = None


def _sync_client() -> redis.Redis | None:
    global _client
    if not settings.redis_url:
        return None
    if _client is None:
        _client = redis.from_url(settings.redis_url, decode_responses=True)
    return _client


async def cache_get_json(key: str) -> dict[str, Any] | None:
    r = _sync_client()
    if r is None:
        return None
    raw = await asyncio.to_thread(r.get, key)
    if raw is None:
        return None
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return None


async def cache_set_json(key: str, value: dict[str, Any], ttl_seconds: int = 3600) -> None:
    r = _sync_client()
    if r is None:
        return
    await asyncio.to_thread(r.setex, key, ttl_seconds, json.dumps(value))
