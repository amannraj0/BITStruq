"""Entry point kept for the existing Render service (`uvicorn main:app`)."""

from app.main import app

__all__ = ["app"]
