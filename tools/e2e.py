"""End-to-end smoke test: drives the built site (vite preview) against the API with Playwright.

    BASE=http://localhost:4173 python tools/e2e.py
Assumes the API runs without DATABASE_URL (in-memory store), without an AI key, and with RUNNER=judge0 but no Judge0 key.
"""

import asyncio
import os
import re

from playwright.async_api import async_playwright, expect

BASE = os.getenv("BASE", "http://localhost:4173")


async def main() -> None:
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1366, "height": 900})
        errors: list[str] = []
        page.on("pageerror", lambda e: errors.append(str(e)))

        # Home renders and links to the tools
        await page.goto(BASE)
        await expect(page.get_by_role("heading", level=1)).to_contain_text("SQL, DSA and code practice")
        await page.get_by_role("link", name="Open the SQL Sandbox").click()

        # SQL: load the sample database, answer a practice question, get it checked
        await expect(page.get_by_role("heading", name="SQL Sandbox")).to_be_visible()
        await page.get_by_role("button", name="Load college database").click()
        await expect(page.get_by_role("button", name="enrollments")).to_be_visible()
        await page.get_by_role("button", name=re.compile("second-highest CGPA")).click()
        editor = page.get_by_label("SQL editor")
        await editor.click()
        await page.keyboard.press("Control+A")
        await page.keyboard.type("SELECT MAX(cgpa) FROM students WHERE cgpa < (SELECT MAX(cgpa) FROM students);")
        await page.keyboard.press("Control+Enter")
        await expect(page.get_by_text("Correct. Your result matches")).to_be_visible()
        await expect(page.get_by_role("cell", name="9.1")).to_be_visible()

        # Vault: open a topic, switch language, send it to the playground
        await page.get_by_role("navigation", name="Tools").get_by_role("link", name="Algo Vault").click()
        await page.get_by_role("button", name="Binary Search Tree").click()
        await page.get_by_role("tab", name="Python").click()
        await expect(page.get_by_text("Inorder: 20 30 40 50 60 70 80")).to_be_visible()
        await page.get_by_role("button", name="Run in playground").click()
        await expect(page.get_by_role("heading", name="Code Playground")).to_be_visible()
        await expect(page.get_by_label("Python 3 editor")).to_contain_text("def insert(r, key)")
        # no Judge0 key in this environment: the error must be readable, not a crash
        await page.get_by_role("button", name=re.compile("^Run")).click()
        await expect(page.get_by_text("Code execution is not configured on this server.")).to_be_visible()

        # Campus Exchange: share an experience and find it with search
        await page.get_by_role("navigation", name="Tools").get_by_role("link", name="Campus Exchange").click()
        await page.get_by_role("button", name="Share yours").click()
        dialog = page.get_by_role("dialog")
        await dialog.get_by_label("Company").fill("Acme Corp")
        await dialog.get_by_label("Role").fill("SDE Intern")
        await dialog.get_by_label("Tags").fill("DSA, graphs")
        await dialog.get_by_label(re.compile("Your experience")).fill("Online test with two DSA questions, then one interview about BFS on a grid and SQL joins.")
        await dialog.get_by_role("button", name="Post experience").click()
        await expect(page.get_by_text("Acme Corp")).to_be_visible()
        await page.get_by_label("Search experiences").fill("grid")
        await expect(page.get_by_role("heading", name=re.compile("Acme Corp"))).to_be_visible()
        await page.get_by_label("Search experiences").fill("zzzz")
        await expect(page.get_by_text("No experiences mention")).to_be_visible()

        # Feedback goes to the API
        await page.get_by_role("button", name="Send feedback").click()
        await page.get_by_role("dialog").get_by_label("What should be better?").fill("Add more SQL questions please")
        await page.get_by_role("dialog").get_by_role("button", name="Send").click()
        await expect(page.get_by_text("Thanks, feedback sent.")).to_be_visible()

        # Assistant opens with the keyboard shortcut and shows a readable error without a key
        await page.keyboard.press("Control+i")
        await page.get_by_label("Your question").fill("hello")
        await page.keyboard.press("Enter")
        await expect(page.get_by_text("The AI assistant is not configured on this server.")).to_be_visible()

        # Unknown routes get a 404 page
        await page.goto(BASE + "/nope")
        await expect(page.get_by_role("heading", name="Page not found")).to_be_visible()

        assert not errors, errors
        await browser.close()
        print("e2e: all checks passed")


asyncio.run(main())
