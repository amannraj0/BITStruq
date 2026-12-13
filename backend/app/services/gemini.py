import httpx

from ..config import Settings

SYSTEM = (
    "You are the BITStruq study assistant for engineering students preparing for exams and placements. "
    "The student is working in the {context} tool. Be concise and correct. "
    "Explain the idea first in two or three sentences, then give clean, runnable code in a fenced block when code helps. "
    "For SQL, use standard SQL that AlaSQL can run. Never invent library functions."
)


class UpstreamError(Exception):
    def __init__(self, status: int, message: str):
        super().__init__(message)
        self.status = status
        self.message = message


async def ask(client: httpx.AsyncClient, settings: Settings, prompt: str, context: str, code: str | None) -> str:
    if not settings.gemini_api_key:
        raise UpstreamError(503, "The AI assistant is not configured on this server.")
    user = prompt if not code else f"{prompt}\n\nMy current editor contents:\n```\n{code}\n```"
    body = {
        "systemInstruction": {"parts": [{"text": SYSTEM.format(context=context)}]},
        "contents": [{"role": "user", "parts": [{"text": user}]}],
        "generationConfig": {"temperature": 0.4, "maxOutputTokens": 2048},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{settings.gemini_model}:generateContent"
    try:
        # key goes in a header, never in the URL (URLs end up in logs)
        res = await client.post(url, json=body, headers={"x-goog-api-key": settings.gemini_api_key}, timeout=settings.ai_timeout_s)
    except httpx.TimeoutException as e:
        raise UpstreamError(504, "The AI model took too long to answer. Try a shorter question.") from e
    except httpx.HTTPError as e:
        raise UpstreamError(502, "Could not reach the AI model.") from e
    if res.status_code == 429:
        raise UpstreamError(429, "The AI model is busy (quota reached). Try again in a minute.")
    if res.status_code != 200:
        raise UpstreamError(502, f"The AI model returned an error ({res.status_code}).")
    data = res.json()
    parts = (data.get("candidates") or [{}])[0].get("content", {}).get("parts", [])
    text = "".join(p.get("text", "") for p in parts).strip()
    if not text:
        reason = (data.get("candidates") or [{}])[0].get("finishReason", "no answer")
        raise UpstreamError(502, f"The AI model returned no text ({reason}).")
    return text
