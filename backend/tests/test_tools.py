import base64

import httpx
import respx

GEMINI = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent"
J0 = "https://judge0-ce.p.rapidapi.com"


def b64(s: str) -> str:
    return base64.b64encode(s.encode()).decode()


@respx.mock
async def test_ai_sends_key_in_header_and_returns_text(client):
    route = respx.post(GEMINI).mock(return_value=httpx.Response(200, json={"candidates": [{"content": {"parts": [{"text": "Use a hash map."}]}}]}))
    r = await client.post("/api/ai", json={"prompt": "two sum?", "context": "Algorithms", "code": "def f(): pass"})
    assert r.status_code == 200 and r.json()["text"] == "Use a hash map."
    sent = route.calls.last.request
    assert sent.headers["x-goog-api-key"] == "test-gemini" and "key=" not in str(sent.url)
    body = sent.read().decode()
    assert "Algorithms" in body and "def f(): pass" in body


@respx.mock
async def test_ai_quota_error_is_readable(client):
    respx.post(GEMINI).mock(return_value=httpx.Response(429))
    r = await client.post("/api/ai", json={"prompt": "hi"})
    assert r.status_code == 429 and "busy" in r.json()["detail"]


@respx.mock
async def test_execute_polls_until_done(client):
    respx.post(f"{J0}/submissions").mock(return_value=httpx.Response(201, json={"token": "t1"}))
    respx.get(f"{J0}/submissions/t1").mock(
        side_effect=[
            httpx.Response(200, json={"status": {"id": 2, "description": "Processing"}}),
            httpx.Response(200, json={"status": {"id": 3, "description": "Accepted"}, "stdout": b64("42\n"), "time": "0.01"}),
        ]
    )
    r = await client.post("/api/execute", json={"language_id": 92, "source_code": b64("print(42)"), "stdin": ""})
    assert r.status_code == 200
    assert r.json()["status"]["description"] == "Accepted" and base64.b64decode(r.json()["stdout"]) == b"42\n"


@respx.mock
async def test_execute_gives_up_after_deadline(client, monkeypatch):
    monkeypatch.setenv("EXEC_TIMEOUT_S", "1")
    from app.config import get_settings

    get_settings.cache_clear()
    respx.post(f"{J0}/submissions").mock(return_value=httpx.Response(201, json={"token": "t2"}))
    respx.get(f"{J0}/submissions/t2").mock(return_value=httpx.Response(200, json={"status": {"id": 1}}))
    r = await client.post("/api/execute", json={"language_id": 50, "source_code": b64("int main(){}"), "stdin": ""})
    assert r.status_code == 504 and "did not finish" in r.json()["detail"]


async def test_execute_rejects_unknown_language(client):
    r = await client.post("/api/execute", json={"language_id": 999, "source_code": b64("x"), "stdin": ""})
    assert r.status_code == 422


async def test_languages(client):
    names = [lang["name"] for lang in (await client.get("/api/languages")).json()]
    assert names == ["Python 3", "C (GCC)", "C++ (GCC)", "Java"]


@respx.mock
async def test_execute_unsubscribed_key_is_explained(client):
    respx.post(f"{J0}/submissions").mock(return_value=httpx.Response(403, json={"message": "You are not subscribed to this API."}))
    r = await client.post("/api/execute", json={"language_id": 92, "source_code": b64("print(1)"), "stdin": ""})
    assert r.status_code == 503 and "subscription" in r.json()["detail"]
