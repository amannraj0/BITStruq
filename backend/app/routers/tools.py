"""AI assistant (Gemini) and code execution (Judge0)."""

import httpx
from fastapi import APIRouter, Depends, HTTPException

from ..config import Settings, get_settings
from ..ratelimit import RateLimiter
from ..schemas import LANGUAGES, ChatRequest, ChatResponse, ExecutionRequest, ExecutionResult
from ..services import gemini, judge0, wandbox

router = APIRouter(prefix="/api", tags=["tools"])
ai_limit = RateLimiter(get_settings().rate_ai_per_min, "AI")
exec_limit = RateLimiter(get_settings().rate_exec_per_min, "run")


@router.post("/ai", response_model=ChatResponse, dependencies=[Depends(ai_limit)], summary="Ask the study assistant")
async def ask_ai(body: ChatRequest, settings: Settings = Depends(get_settings)):
    async with httpx.AsyncClient() as client:
        text = await gemini.ask(client, settings, body.prompt, body.context, body.code)
    return {"text": text, "model": settings.gemini_model}


@router.get("/languages", summary="Languages the playground can run")
async def languages():
    return [{"id": k, "name": v} for k, v in LANGUAGES.items() if k != 71]


@router.post("/execute", response_model=ExecutionResult, dependencies=[Depends(exec_limit)], summary="Compile and run code")
async def execute(body: ExecutionRequest, settings: Settings = Depends(get_settings)):
    if body.language_id not in LANGUAGES:
        raise HTTPException(422, f"Unsupported language id {body.language_id}")
    runner = judge0 if settings.runner == "judge0" else wandbox
    async with httpx.AsyncClient() as client:
        return await runner.run(client, settings, body.language_id, body.source_code, body.stdin)
