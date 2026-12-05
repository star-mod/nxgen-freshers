from functools import lru_cache

from pydantic import model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_name: str = "NXGENVARSITY × PRERANA API"
    environment: str = "development"
    database_url: str = "postgresql+psycopg://postgres:postgres@localhost:5432/nxgenvarsity"
    jwt_secret_key: str = "change-me-before-deployment"
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60
    cors_origins: str = "http://localhost:5173"
    qr_token_pepper: str = "change-me-before-deployment"
    smtp_host: str | None = None
    smtp_port: int = 587
    smtp_username: str | None = None
    smtp_password: str | None = None
    email_from: str | None = None
    frontend_url: str = "http://localhost:5173"
    require_verified_email: bool = False
    certificate_dir: str = "storage/certificates"

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @model_validator(mode="after")
    def require_deployment_secrets(self):
        if self.environment.lower() in {"production", "prod"}:
            if self.jwt_secret_key == "change-me-before-deployment" or len(self.jwt_secret_key) < 32:
                raise ValueError("Set a unique JWT_SECRET_KEY of at least 32 characters in production")
            if self.qr_token_pepper == "change-me-before-deployment" or len(self.qr_token_pepper) < 32:
                raise ValueError("Set a unique QR_TOKEN_PEPPER of at least 32 characters in production")
            if not self.require_verified_email:
                raise ValueError("Set REQUIRE_VERIFIED_EMAIL=true in production")
            if not self.smtp_host or not self.email_from:
                raise ValueError("Configure SMTP_HOST and EMAIL_FROM in production to deliver account verification links")
        return self

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
