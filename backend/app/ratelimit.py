import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

from .config import settings


def client_ip(request: Request) -> str:
    if settings.trust_proxy:
        fwd = request.headers.get("x-forwarded-for")
        if fwd:
            return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


class RateLimiter:
    """Sliding window per client IP, in memory (single process). Use as a FastAPI dependency."""

    def __init__(self, limit: int, window_seconds: int):
        self.limit, self.window = limit, window_seconds
        self.hits: dict[str, deque[float]] = defaultdict(deque)

    def reset(self) -> None:
        self.hits.clear()

    def __call__(self, request: Request) -> None:
        if not settings.rate_limit_enabled:
            return
        now, key = time.monotonic(), client_ip(request)
        q = self.hits[key]
        while q and now - q[0] > self.window:
            q.popleft()
        if len(q) >= self.limit:
            retry = max(1, int(self.window - (now - q[0])))
            raise HTTPException(429, detail={"code": "rate_limited", "message": "Too many requests. Please try again later."}, headers={"Retry-After": str(retry)})
        q.append(now)
        if len(self.hits) > 10_000:  # keep memory bounded
            for k in [k for k, v in self.hits.items() if not v or now - v[-1] > self.window]:
                self.hits.pop(k, None)


contact_limiter = RateLimiter(limit=5, window_seconds=3600)
login_limiter = RateLimiter(limit=10, window_seconds=900)
register_limiter = RateLimiter(limit=5, window_seconds=3600)
ALL_LIMITERS = (contact_limiter, login_limiter, register_limiter)
