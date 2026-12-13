SNIPPET = {"title": "Two pointers", "language": "Python", "complexity": "O(n)", "code": "i, j = 0, len(a) - 1", "notes": "sorted input"}
EXPERIENCE = {
    "company": "Acme",
    "role": "SDE Intern",
    "author": "Aman",
    "tags": "dsa, oa",
    "experience": "Online assessment with two DSA questions, then two technical interviews on graphs and DBMS.",
}


async def test_health(client):
    r = await client.get("/api/health")
    assert r.status_code == 200
    assert r.json()["database"] == "memory" and r.json()["database_ok"]


async def test_snippet_roundtrip_returns_created_row(client):
    r = await client.post("/api/snippets", json=SNIPPET)
    assert r.status_code == 201
    body = r.json()
    assert body["id"] == 1 and body["title"] == "Two pointers" and "created_at" in body
    page = (await client.get("/api/snippets")).json()
    assert page["total"] == 1 and page["items"][0]["code"] == SNIPPET["code"]


async def test_search_and_pagination(client):
    for company in ["Acme", "Globex", "Initech"]:
        await client.post("/api/experiences", json=EXPERIENCE | {"company": company})
    page = (await client.get("/api/experiences", params={"limit": 2})).json()
    assert page["total"] == 3 and len(page["items"]) == 2
    assert page["items"][0]["company"] == "Initech"  # newest first
    found = (await client.get("/api/experiences", params={"q": "glob"})).json()
    assert [e["company"] for e in found["items"]] == ["Globex"]


async def test_validation_messages(client):
    r = await client.post("/api/experiences", json=EXPERIENCE | {"experience": "too short"})
    assert r.status_code == 422
    assert r.json()["detail"].startswith("experience:")
    r = await client.post("/api/snippets", json=SNIPPET | {"language": "Rust"})
    assert r.status_code == 422


async def test_text_is_cleaned(client):
    r = await client.post("/api/snippets", json=SNIPPET | {"title": "  Sliding\x00 window  "})
    assert r.json()["title"] == "Sliding window"


async def test_honeypot_rejects_bots(client):
    r = await client.post("/api/experiences", json=EXPERIENCE | {"website": "http://spam"})
    assert r.status_code == 422


async def test_write_rate_limit(client):
    codes = [(await client.post("/api/feedback", json={"message": f"hello {i}"})).status_code for i in range(8)]
    assert codes[:6] == [201] * 6 and codes[6] == 429


async def test_feedback_inbox_needs_token(client):
    await client.post("/api/feedback", json={"kind": "contact", "name": "A", "message": "hi there"})
    assert (await client.get("/api/feedback")).status_code == 401
    r = await client.get("/api/feedback", headers={"Authorization": "Bearer s3cret"})
    assert r.status_code == 200 and r.json()["items"][0]["kind"] == "contact"


async def test_feedback_inbox_disabled_without_token(client, monkeypatch):
    from app.config import get_settings

    monkeypatch.setenv("ADMIN_TOKEN", "")
    get_settings.cache_clear()
    assert (await client.get("/api/feedback", headers={"Authorization": "Bearer "})).status_code == 404
