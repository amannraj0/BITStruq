"""Storage behind one interface: Postgres in production, in-memory for tests and local runs without a database."""

from __future__ import annotations

import asyncio
import itertools
from contextlib import asynccontextmanager
from datetime import UTC, datetime
from pathlib import Path
from typing import Protocol

import psycopg
from psycopg.rows import dict_row

from .schemas import ExperienceIn, FeedbackIn, SnippetIn

SCHEMA = (Path(__file__).parent / "schema.sql").read_text()

_TABLES = {
    "snippets": ("custom_snippets", ["title", "language", "complexity", "code", "notes"], ["title", "code", "notes", "language"]),
    "experiences": ("campus_experiences", ["company", "role", "author", "tags", "experience"], ["company", "role", "tags", "experience", "author"]),
    "feedback": ("feedback", ["kind", "name", "message"], ["message", "name"]),
}


class Store(Protocol):
    async def list(self, kind: str, q: str, limit: int, offset: int) -> tuple[list[dict], int]: ...
    async def add(self, kind: str, item: SnippetIn | ExperienceIn | FeedbackIn) -> dict: ...
    async def ping(self) -> bool: ...
    async def close(self) -> None: ...


class PostgresStore:
    """Neon Postgres. One short-lived connection per request: on serverless (Vercel) a process can be frozen
    between requests, so a long-lived pool would hold dead sockets. Use Neon's *pooled* (-pooler) URL so
    PgBouncer does the pooling server-side."""

    def __init__(self, url: str):
        self.url = url
        self._schema_ready = False
        self._lock = asyncio.Lock()

    @asynccontextmanager
    async def _conn(self, connect_timeout: int = 10):
        # prepare_threshold=None: PgBouncer in transaction mode does not support prepared statements
        conn = await psycopg.AsyncConnection.connect(self.url, autocommit=True, row_factory=dict_row, prepare_threshold=None, connect_timeout=connect_timeout)
        try:
            if not self._schema_ready:
                async with self._lock:
                    if not self._schema_ready:
                        await conn.execute(SCHEMA)
                        self._schema_ready = True
            yield conn
        finally:
            await conn.close()

    async def list(self, kind: str, q: str, limit: int, offset: int) -> tuple[list[dict], int]:
        table, _, searchable = _TABLES[kind]
        where, params = "", []
        if q:
            where = "WHERE " + " OR ".join(f"{c} ILIKE %s" for c in searchable)
            params = [f"%{q}%"] * len(searchable)
        async with self._conn() as conn:
            total = (await (await conn.execute(f"SELECT count(*) AS n FROM {table} {where}", params)).fetchone())["n"]
            cur = await conn.execute(
                f"SELECT * FROM {table} {where} ORDER BY created_at DESC, id DESC LIMIT %s OFFSET %s",
                [*params, limit, offset],
            )
            return await cur.fetchall(), total

    async def add(self, kind: str, item) -> dict:
        table, cols, _ = _TABLES[kind]
        values = [getattr(item, c) for c in cols]
        async with self._conn() as conn:
            cur = await conn.execute(
                f"INSERT INTO {table} ({', '.join(cols)}) VALUES ({', '.join(['%s'] * len(cols))}) RETURNING *",
                values,
            )
            return await cur.fetchone()

    async def ping(self) -> bool:
        try:
            async with self._conn(connect_timeout=5) as conn:
                await conn.execute("SELECT 1")
            return True
        except Exception:
            return False

    async def close(self) -> None:
        pass


class MemoryStore:
    def __init__(self):
        self.rows: dict[str, list[dict]] = {k: [] for k in _TABLES}
        self.ids = itertools.count(1)

    async def list(self, kind: str, q: str, limit: int, offset: int) -> tuple[list[dict], int]:
        _, _, searchable = _TABLES[kind]
        rows = self.rows[kind]
        if q:
            ql = q.lower()
            rows = [r for r in rows if any(ql in str(r[c]).lower() for c in searchable)]
        rows = sorted(rows, key=lambda r: (r["created_at"], r["id"]), reverse=True)
        return rows[offset : offset + limit], len(rows)

    async def add(self, kind: str, item) -> dict:
        _, cols, _ = _TABLES[kind]
        row = {c: getattr(item, c) for c in cols} | {"id": next(self.ids), "created_at": datetime.now(UTC)}
        self.rows[kind].append(row)
        return row

    async def ping(self) -> bool:
        return True

    async def close(self) -> None:
        pass
