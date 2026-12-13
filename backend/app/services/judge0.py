import asyncio
import time

import httpx

from ..config import Settings
from .gemini import UpstreamError

# Judge0 status ids: 1 In Queue, 2 Processing, >=3 finished (Accepted, Wrong Answer, TLE, CE, RE...)
_FIELDS = "stdout,stderr,compile_output,message,status,time,memory"


async def run(client: httpx.AsyncClient, settings: Settings, language_id: int, source_b64: str, stdin_b64: str) -> dict:
    if not settings.judge0_api_key:
        raise UpstreamError(503, "Code execution is not configured on this server.")
    base = f"https://{settings.judge0_host}"
    headers = {"x-rapidapi-key": settings.judge0_api_key, "x-rapidapi-host": settings.judge0_host}
    payload = {
        "language_id": language_id,
        "source_code": source_b64,
        "stdin": stdin_b64,
        "cpu_time_limit": 5,  # Judge0 runner (optional): set RUNNER=judge0 and JUDGE0_API_KEY
        "memory_limit": 256_000,
    }
    deadline = time.monotonic() + settings.exec_timeout_s
    try:
        res = await client.post(f"{base}/submissions", params={"base64_encoded": "true", "fields": "token"}, json=payload, headers=headers, timeout=10)
        if res.status_code in (401, 403):
            # RapidAPI answers 403 when the key is valid but not subscribed to this API
            raise UpstreamError(503, "The code runner isn't available right now (its API subscription is inactive).")
        if res.status_code == 429:
            raise UpstreamError(429, "The code runner is busy or its free quota is used up. Try again in a minute.")
        if res.status_code not in (200, 201):
            raise UpstreamError(502, f"The code runner rejected the submission ({res.status_code}).")
        token = res.json()["token"]
        delay = 0.4
        while time.monotonic() < deadline:
            await asyncio.sleep(delay)
            poll = await client.get(f"{base}/submissions/{token}", params={"base64_encoded": "true", "fields": _FIELDS}, headers=headers, timeout=10)
            if poll.status_code != 200:
                raise UpstreamError(502, f"The code runner returned an error ({poll.status_code}).")
            result = poll.json()
            if (result.get("status") or {}).get("id", 1) >= 3:
                return result
            delay = min(delay * 1.6, 2.0)  # back off
    except httpx.TimeoutException as e:
        raise UpstreamError(504, "The code runner did not respond in time.") from e
    except httpx.HTTPError as e:
        raise UpstreamError(502, "Could not reach the code runner.") from e
    raise UpstreamError(504, f"Your program did not finish within {settings.exec_timeout_s:.0f} s of queue + run time.")
