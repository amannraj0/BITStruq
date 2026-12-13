"""Runs against a real Postgres when TEST_DATABASE_URL is set (CI starts one as a service)."""

import os

import pytest

from app.repositories import PostgresStore
from app.schemas import ExperienceIn, SnippetIn

URL = os.getenv("TEST_DATABASE_URL")
pytestmark = pytest.mark.skipif(not URL, reason="TEST_DATABASE_URL not set")


async def test_schema_insert_search_paginate():
    store = PostgresStore(URL)
    assert await store.ping()
    row = await store.add("snippets", SnippetIn(title="Kadane", language="C", complexity="O(n)", code="int best=0;", notes=""))
    assert row["id"] > 0 and row["title"] == "Kadane"
    for c in ["Acme", "Globex"]:
        await store.add("experiences", ExperienceIn(company=c, role="SDE", experience="x" * 40))
    items, total = await store.list("experiences", "glob", 10, 0)
    assert total >= 1 and all("Globex" in i["company"] for i in items)
    items, _ = await store.list("experiences", "", 1, 0)
    assert len(items) == 1
