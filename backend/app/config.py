from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    """All configuration comes from environment variables (or a local .env file)."""

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.5-flash"
    judge0_api_key: str = ""
    judge0_host: str = "judge0-ce.p.rapidapi.com"
    runner: str = "wandbox"  # "wandbox" (free, no key) or "judge0" (RapidAPI key with an active plan)
    wandbox_url: str = "https://wandbox.org"
    database_url: str = ""
    cors_origins: str = "http://localhost:5173,http://127.0.0.1:5173"  # production is same-origin on Vercel
    admin_token: str = ""

    # limits
    ai_timeout_s: float = 30.0
    exec_timeout_s: float = 25.0
    rate_ai_per_min: int = 12
    rate_exec_per_min: int = 20
    rate_write_per_min: int = 6

    @property
    def origins(self) -> list[str]:
        return [o.strip().rstrip("/") for o in self.cors_origins.split(",") if o.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


def runner_ready(s: Settings) -> bool:
    return s.runner != "judge0" or bool(s.judge0_api_key)
