"""Wandbox (https://wandbox.org): a free public compiler service, no API key. Default runner."""

import asyncio
import base64
import re
import time

import httpx

from ..config import Settings
from .gemini import UpstreamError

# Judge0 language ids (what the site sends) → Wandbox compiler names
COMPILERS: dict[int, str] = {
    50: "gcc-13.2.0-c",
    54: "gcc-13.2.0",
    62: "openjdk-jdk-22+36",
    71: "cpython-3.12.16",
    92: "cpython-3.12.16",
}
OPTIONS: dict[int, str] = {50: "", 54: "", 62: "", 71: "", 92: ""}

# Wandbox saves Java source as prog.java, where a *public* class Main is a compile error.
_PUBLIC_MAIN = re.compile(r"\bpublic\s+((?:final\s+)?class\s+Main\b)")


def _b64(s: str | None) -> str | None:
    return base64.b64encode(s.encode()).decode() if s else None


def adapt_source(language_id: int, source: str) -> str:
    return _PUBLIC_MAIN.sub(r"\1", source, count=1) if language_id == 62 else source


def to_result(data: dict) -> dict:
    """Translate a Wandbox response into the Judge0-style result the site already understands."""
    code = str(data.get("status", ""))
    signal = data.get("signal") or ""
    compile_err = data.get("compiler_error") or ""
    if code == "0" and not signal:
        status = {"id": 3, "description": "Accepted"}
    elif signal:
        status = {"id": 5 if signal in ("Killed", "SIGKILL", "SIGXCPU") else 11, "description": f"Stopped by signal {signal} (time or memory limit?)"}
    elif compile_err and not data.get("program_output") and not data.get("program_error"):
        status = {"id": 6, "description": "Compilation Error"}
    else:
        status = {"id": 11, "description": f"Runtime error (exit code {code})"}
    return {
        "status": status,
        "stdout": _b64(data.get("program_output")),
        "stderr": _b64(data.get("program_error")),
        "compile_output": _b64(compile_err) if status["id"] == 6 else None,
        "time": None,
        "memory": None,
    }


async def run(client: httpx.AsyncClient, settings: Settings, language_id: int, source_b64: str, stdin_b64: str) -> dict:
    try:
        source = base64.b64decode(source_b64).decode()
        stdin = base64.b64decode(stdin_b64).decode() if stdin_b64 else ""
    except (ValueError, UnicodeDecodeError) as e:
        raise UpstreamError(422, "source_code and stdin must be base64-encoded UTF-8") from e
    body = {
        "compiler": COMPILERS[language_id],
        "code": adapt_source(language_id, source),
        "stdin": stdin,
        "options": OPTIONS[language_id],
        "save": False,
    }
    # Wandbox sometimes answers "Resource temporarily unavailable" when its sandboxes are full; that's
    # transient, so retry with back-off while the overall deadline allows.
    deadline = time.monotonic() + settings.exec_timeout_s
    delay = 1.0
    while True:
        remaining = deadline - time.monotonic()
        if remaining <= 1:
            raise UpstreamError(503, "The code runner is busy. Try again in a few seconds.")
        try:
            res = await client.post(f"{settings.wandbox_url}/api/compile.json", json=body, timeout=remaining)
        except httpx.TimeoutException as e:
            raise UpstreamError(504, f"Your program didn't finish within {settings.exec_timeout_s:.0f} s. Is there an infinite loop?") from e
        except httpx.HTTPError as e:
            raise UpstreamError(502, "Could not reach the code runner.") from e
        if res.status_code != 200:
            raise UpstreamError(502, f"The code runner returned an error ({res.status_code}).")
        data = res.json()
        if not _busy(data):
            return to_result(data)
        await asyncio.sleep(min(delay, max(0.0, deadline - time.monotonic() - 1)))
        delay *= 1.8


def _busy(data: dict) -> bool:
    return str(data.get("status")) == "126" and "Resource temporarily unavailable" in (data.get("compiler_error") or "")
