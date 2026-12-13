"""Algo Vault snippets, Campus Exchange experiences, and feedback."""

import hmac

from fastapi import APIRouter, Depends, Header, HTTPException, Query, status

from ..config import Settings, get_settings
from ..deps import get_store
from ..ratelimit import RateLimiter
from ..repositories import Store
from ..schemas import Experience, ExperienceIn, Feedback, FeedbackIn, Page, Snippet, SnippetIn

router = APIRouter(prefix="/api", tags=["content"])
write_limit = RateLimiter(get_settings().rate_write_per_min, "write")

Limit = Query(20, ge=1, le=100)
Offset = Query(0, ge=0, le=10_000)
Search = Query("", max_length=80)


@router.get("/snippets", response_model=Page[Snippet], summary="List saved Algo Vault snippets")
async def list_snippets(q: str = Search, limit: int = Limit, offset: int = Offset, store: Store = Depends(get_store)):
    items, total = await store.list("snippets", q.strip(), limit, offset)
    return {"items": items, "total": total, "limit": limit, "offset": offset}


@router.post("/snippets", response_model=Snippet, status_code=status.HTTP_201_CREATED, dependencies=[Depends(write_limit)])
async def add_snippet(body: SnippetIn, store: Store = Depends(get_store)):
    return await store.add("snippets", body)


@router.get("/experiences", response_model=Page[Experience], summary="List Campus Exchange experiences")
async def list_experiences(q: str = Search, limit: int = Limit, offset: int = Offset, store: Store = Depends(get_store)):
    items, total = await store.list("experiences", q.strip(), limit, offset)
    return {"items": items, "total": total, "limit": limit, "offset": offset}


@router.post("/experiences", response_model=Experience, status_code=status.HTTP_201_CREATED, dependencies=[Depends(write_limit)])
async def add_experience(body: ExperienceIn, store: Store = Depends(get_store)):
    return await store.add("experiences", body)


@router.post("/feedback", status_code=status.HTTP_201_CREATED, dependencies=[Depends(write_limit)])
async def add_feedback(body: FeedbackIn, store: Store = Depends(get_store)):
    await store.add("feedback", body)
    return {"ok": True}


@router.get("/feedback", response_model=Page[Feedback], summary="Admin inbox (Bearer ADMIN_TOKEN)")
async def list_feedback(
    authorization: str = Header(default=""),
    limit: int = Limit,
    offset: int = Offset,
    store: Store = Depends(get_store),
    settings: Settings = Depends(get_settings),
):
    token = authorization.removeprefix("Bearer ").strip()
    if not settings.admin_token:
        raise HTTPException(404, "Not found")
    if not hmac.compare_digest(token, settings.admin_token):
        raise HTTPException(401, "Invalid admin token", headers={"WWW-Authenticate": "Bearer"})
    items, total = await store.list("feedback", "", limit, offset)
    return {"items": items, "total": total, "limit": limit, "offset": offset}
