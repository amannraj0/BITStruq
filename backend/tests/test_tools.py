import base64
import json

import httpx
import pytest
import respx

from app.config import get_settings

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


@pytest.fixture
def use_judge0(monkeypatch):
    monkeypatch.setenv("RUNNER", "judge0")
    get_settings.cache_clear()


@respx.mock
async def test_execute_polls_until_done(client, use_judge0):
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
async def test_execute_gives_up_after_deadline(client, monkeypatch, use_judge0):
    monkeypatch.setenv("EXEC_TIMEOUT_S", "1")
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
async def test_execute_unsubscribed_key_is_explained(client, use_judge0):
    respx.post(f"{J0}/submissions").mock(return_value=httpx.Response(403, json={"message": "You are not subscribed to this API."}))
    r = await client.post("/api/execute", json={"language_id": 92, "source_code": b64("print(1)"), "stdin": ""})
    assert r.status_code == 503 and "subscription" in r.json()["detail"]


WB = "https://wandbox.org/api/compile.json"


@respx.mock
async def test_wandbox_is_the_default_runner_and_maps_output(client):
    route = respx.post(WB).mock(return_value=httpx.Response(200, json={"status": "0", "program_output": "Largest: 12\n", "compiler_error": ""}))
    r = await client.post("/api/execute", json={"language_id": 50, "source_code": b64("int main(){}"), "stdin": b64("7 12 5\n")})
    assert r.status_code == 200
    body = r.json()
    assert body["status"] == {"id": 3, "description": "Accepted"}
    assert base64.b64decode(body["stdout"]) == b"Largest: 12\n"
    sent = json.loads(route.calls.last.request.read())
    assert sent["compiler"] == "gcc-13.2.0-c" and sent["stdin"] == "7 12 5\n" and sent["code"] == "int main(){}"


@respx.mock
async def test_wandbox_compile_error(client):
    respx.post(WB).mock(return_value=httpx.Response(200, json={"status": "1", "compiler_error": "prog.c:1: error: x undeclared"}))
    r = await client.post("/api/execute", json={"language_id": 50, "source_code": b64("int main(){return x;}"), "stdin": ""})
    body = r.json()
    assert body["status"]["id"] == 6 and b"undeclared" in base64.b64decode(body["compile_output"])


@respx.mock
async def test_wandbox_runtime_error_keeps_stderr(client):
    respx.post(WB).mock(return_value=httpx.Response(200, json={"status": "1", "program_error": "Traceback: ZeroDivisionError"}))
    r = await client.post("/api/execute", json={"language_id": 92, "source_code": b64("1/0"), "stdin": ""})
    body = r.json()
    assert body["status"] == {"id": 11, "description": "Runtime error (exit code 1)"} and b"ZeroDivision" in base64.b64decode(body["stderr"])


@respx.mock
async def test_wandbox_java_public_class_is_adapted(client):
    route = respx.post(WB).mock(return_value=httpx.Response(200, json={"status": "0", "program_output": "hi\n"}))
    src = 'import java.util.*;\npublic class Main {\n  public static void main(String[] a) { System.out.println("public class Main"); }\n}\n'
    await client.post("/api/execute", json={"language_id": 62, "source_code": b64(src), "stdin": ""})
    code = json.loads(route.calls.last.request.read())["code"]
    assert code.startswith("import java.util.*;\nclass Main {") and 'println("public class Main")' in code


@respx.mock
async def test_wandbox_timeout(client):
    respx.post(WB).mock(side_effect=httpx.ReadTimeout("slow"))
    r = await client.post("/api/execute", json={"language_id": 54, "source_code": b64("int main(){for(;;);}"), "stdin": ""})
    assert r.status_code == 504 and "infinite loop" in r.json()["detail"]


@respx.mock
async def test_wandbox_retries_when_busy(client, monkeypatch):
    import app.services.wandbox as wb

    async def no_sleep(_):
        return None

    monkeypatch.setattr(wb.asyncio, "sleep", no_sleep)
    busy = httpx.Response(200, json={"status": "126", "compiler_error": "Error: OCI runtime error: crun: clone: Resource temporarily unavailable\n"})
    ok = httpx.Response(200, json={"status": "0", "program_output": "Java ok\n"})
    route = respx.post(WB).mock(side_effect=[busy, busy, ok])
    r = await client.post("/api/execute", json={"language_id": 62, "source_code": b64("class Main{}"), "stdin": ""})
    assert r.status_code == 200 and base64.b64decode(r.json()["stdout"]) == b"Java ok\n" and route.call_count == 3
