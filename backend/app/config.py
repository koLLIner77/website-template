import logging
import secrets

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

log = logging.getLogger("kolliner")


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    env: str = "development"
    database_url: str = "sqlite:///./kolliner.db"
    cors_origins: str = "http://localhost:5500,http://127.0.0.1:5500"

    jwt_secret: str = ""
    jwt_expire_minutes: int = 60 * 24 * 7
    cookie_name: str = "kolliner_token"
    cookie_secure: bool = False
    cookie_samesite: str = "lax"
    cookie_domain: str | None = None

    telegram_bot_token: str = ""
    telegram_chat_id: str = ""

    rate_limit_enabled: bool = True
    trust_proxy: bool = False

    @property
    def origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]

    @property
    def telegram_enabled(self) -> bool:
        return bool(self.telegram_bot_token and self.telegram_chat_id)

    @model_validator(mode="after")
    def _check(self):
        if "*" in self.origins:
            raise ValueError("CORS_ORIGINS must list exact origins; '*' cannot be used with cookies")
        if self.cookie_samesite.lower() not in {"lax", "strict", "none"}:
            raise ValueError("COOKIE_SAMESITE must be lax, strict or none")
        if self.cookie_samesite.lower() == "none" and not self.cookie_secure:
            raise ValueError("COOKIE_SAMESITE=none requires COOKIE_SECURE=true")
        if not self.jwt_secret:
            if self.env == "production":
                raise ValueError("JWT_SECRET is required when ENV=production")
            self.jwt_secret = secrets.token_urlsafe(48)
            log.warning("JWT_SECRET not set: using a random one (sessions reset on every restart)")
        return self


settings = Settings()
