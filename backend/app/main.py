import logging
import time
import uuid

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import __version__
from .config import get_settings, runner_ready
from .deps import get_store
from .logging import setup_logging
from .routers import content, tools
from .services.gemini import UpstreamError

setup_logging()
log = logging.getLogger("bitstruq")
settings = get_settings()

app = FastAPI(
    title="BITStruq API",
    version=__version__,
    description="Backend for BITStruq: Algo Vault snippets, Campus Exchange, an AI study assistant (Gemini) and code execution (Judge0).",
    docs_url="/api/docs",
    openapi_url="/api/openapi.json",
    redoc_url=None,
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.origins,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type", "Authorization"],
    max_age=600,
)


@app.middleware("http")
async def request_context(request: Request, call_next):
    rid = request.headers.get("x-request-id") or uuid.uuid4().hex[:12]
    start = time.perf_counter()
    try:
        response = await call_next(request)
    except Exception:
        log.exception("unhandled error", extra={"request_id": rid, "path": request.url.path, "method": request.method})
        response = JSONResponse({"detail": "Something went wrong on our side.", "request_id": rid}, status_code=500)
    ms = round((time.perf_counter() - start) * 1000, 1)
    response.headers["x-request-id"] = rid
    response.headers["server-timing"] = f"app;dur={ms}"
    if request.url.path.startswith("/api/") and request.url.path not in ("/api/health",):
        log.info("request", extra={"request_id": rid, "path": request.url.path, "method": request.method, "status": response.status_code, "ms": ms})
    return response


@app.exception_handler(UpstreamError)
async def upstream_error(_: Request, exc: UpstreamError):
    return JSONResponse({"detail": exc.message}, status_code=exc.status)


@app.exception_handler(RequestValidationError)
async def validation_error(_: Request, exc: RequestValidationError):
    errors = [{"field": ".".join(str(p) for p in e["loc"][1:]), "message": e["msg"]} for e in exc.errors()]
    first = errors[0] if errors else {"field": "", "message": "Invalid request"}
    return JSONResponse({"detail": f"{first['field']}: {first['message']}".strip(": "), "errors": errors}, status_code=422)


@app.exception_handler(StarletteHTTPException)
async def http_error(_: Request, exc: StarletteHTTPException):
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code, headers=getattr(exc, "headers", None))


@app.get("/api/health", tags=["ops"], summary="Liveness and dependency status")
async def health(request: Request):
    store = get_store(request)
    db = await store.ping()
    return {
        "status": "ok" if db else "degraded",
        "version": __version__,
        "database": "postgres" if store.__class__.__name__ == "PostgresStore" else "memory",
        "database_ok": db,
        "ai": bool(settings.gemini_api_key),
        "runner": runner_ready(settings),
        "runner_backend": settings.runner,
    }


app.include_router(content.router)
app.include_router(tools.router)
