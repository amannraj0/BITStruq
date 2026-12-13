from __future__ import annotations

import logging

from fastapi import Request

from .config import get_settings
from .repositories import MemoryStore, PostgresStore, Store

log = logging.getLogger("bitstruq")
_store: Store | None = None


def get_store(request: Request) -> Store:
    """Created lazily (serverless runtimes don't always run lifespan events)."""
    global _store
    override = getattr(request.app.state, "store", None)
    if override is not None:
        return override
    if _store is None:
        url = get_settings().database_url
        if url:
            _store = PostgresStore(url)
        else:
            log.warning("DATABASE_URL is not set: using an in-memory store (data is lost on restart)")
            _store = MemoryStore()
    return _store
