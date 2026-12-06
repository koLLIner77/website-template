import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from .config import settings
from .database import Base, engine
from .routers import auth, contact, portal

logging.basicConfig(level=logging.INFO)


@asynccontextmanager
async def lifespan(_: FastAPI):
    Base.metadata.create_all(bind=engine)
    yield


app = FastAPI(title="Kolliner API", lifespan=lifespan)
app.add_middleware(CORSMiddleware, allow_origins=settings.origins, allow_credentials=True, allow_methods=["GET", "POST", "OPTIONS"], allow_headers=["Content-Type"])


@app.middleware("http")
async def security_headers(request: Request, call_next):
    response = await call_next(request)
    response.headers.setdefault("X-Content-Type-Options", "nosniff")
    response.headers.setdefault("Referrer-Policy", "same-origin")
    if request.url.path.startswith("/api/auth") or request.url.path.startswith("/api/portal"):
        response.headers["Cache-Control"] = "no-store"
    return response


def _code(err: dict) -> str:
    t, msg, inp = err["type"], err.get("msg", ""), err.get("input")
    if t == "missing":
        return "required"
    if t == "string_too_short":
        return "required" if inp in ("", None) else "too_short"
    if t == "string_too_long":
        return "too_long"
    if t in {"literal_error", "enum"}:
        return "invalid_choice"
    if t == "value_error":
        tail = msg.removeprefix("Value error, ")
        return tail if tail in {"invalid_telegram", "weak_password", "contact_required"} else "invalid_email"
    return "invalid"


@app.exception_handler(RequestValidationError)
async def validation_handler(_: Request, exc: RequestValidationError):
    errors = []
    for e in exc.errors():
        loc = [str(x) for x in e["loc"] if x != "body"]
        errors.append({"field": loc[-1] if loc else "_form", "code": _code(e)})
    return JSONResponse(status_code=422, content={"detail": {"code": "validation_error", "message": "Please check the highlighted fields.", "errors": errors}})


@app.exception_handler(StarletteHTTPException)
async def http_handler(_: Request, exc: StarletteHTTPException):
    detail = exc.detail if isinstance(exc.detail, dict) else {"code": "http_error", "message": str(exc.detail)}
    return JSONResponse(status_code=exc.status_code, content={"detail": detail}, headers=getattr(exc, "headers", None))


@app.get("/api/health")
def health():
    return {"status": "ok"}


app.include_router(contact.router, prefix="/api")
app.include_router(auth.router, prefix="/api")
app.include_router(portal.router, prefix="/api")
