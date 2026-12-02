"""Typed, fail-fast environment configuration.

Every setting comes from the environment (twelve-factor). Pydantic validates the values
before Django starts; the process refuses to start on a missing or malformed value.
"""

from __future__ import annotations

from pathlib import Path
from typing import Literal

from pydantic import Field, SecretStr, field_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

ROOT = Path(__file__).resolve().parents[4]


class GrowthOSSettings(BaseSettings):
    model_config = SettingsConfigDict(
        env_prefix="GROWTHOS_",
        env_file=ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False,
    )

    env: Literal["local", "test", "staging", "production"] = "local"
    debug: bool = False
    secret_key: SecretStr = Field(min_length=32)
    allowed_hosts: str = "localhost,127.0.0.1"
    cors_allowed_origins: str = "http://localhost:5173,http://localhost:5174"
    csrf_trusted_origins: str = "http://localhost:5173,http://localhost:5174"
    session_cookie_secure: bool = False
    session_cookie_samesite: Literal["Lax", "Strict", "None"] = "Lax"
    session_cookie_age_seconds: int = Field(default=28800, ge=300, le=604800)
    db_url: str = "postgresql://growthos:growthos_local_only@localhost:5432/growthos"
    db_conn_max_age: int = Field(default=60, ge=0)
    redis_url: str = "redis://localhost:6379/0"
    audit_hash_key: SecretStr = Field(min_length=32)
    ai_provider: str = "unconfigured"

    @field_validator("allowed_hosts", "cors_allowed_origins", "csrf_trusted_origins")
    @classmethod
    def strip_list(cls, value: str) -> str:
        return ",".join(part.strip() for part in value.split(",") if part.strip())

    @property
    def allowed_hosts_list(self) -> list[str]:
        return [part for part in self.allowed_hosts.split(",") if part]

    @property
    def cors_allowed_origins_list(self) -> list[str]:
        return [part for part in self.cors_allowed_origins.split(",") if part]

    @property
    def csrf_trusted_origins_list(self) -> list[str]:
        return [part for part in self.csrf_trusted_origins.split(",") if part]


def load_settings() -> GrowthOSSettings:
    return GrowthOSSettings()  # type: ignore[call-arg]
