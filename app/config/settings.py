from pathlib import Path
from typing import Literal

from pydantic import AnyHttpUrl, Field, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

PROJECT_ROOT = Path(__file__).resolve().parents[2]


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        hide_input_in_errors=True,
    )

    deepseek_api_key: SecretStr = SecretStr("")
    deepseek_base_url: AnyHttpUrl = "https://api.deepseek.com"
    deepseek_model: str = Field(default="deepseek-flash", min_length=1)
    llm_timeout_seconds: float = Field(default=45, gt=0, le=180)
    llm_max_tokens: int = Field(default=800, ge=1, le=4096)
    llm_thinking: Literal["enabled", "disabled"] = "disabled"

    psychology_enabled: bool = False
    psychology_demo_mode: bool = False
    psychology_require_understanding: bool = False
    product_data_dir: Path = PROJECT_ROOT / "data/product"
    product_origin: str = "http://localhost:3000"
    product_cookie_secure: bool = True
    psychology_demo_route: Literal['routine_support', 'clarify_safety', 'safety_support', 'urgent_real_world_help'] = 'routine_support'
    analysis_timezone: str = "Asia/Shanghai"
    lifesnaps_replay_csv: Path | None = None
    lifesnaps_live_model_enabled: bool = False

    runtime_max_steps: int = Field(default=8, ge=1, le=100)
    runtime_max_context_chars: int = Field(default=48000, ge=1)
    runtime_max_requests_per_session: int = Field(default=500, ge=1, le=10000)

    # Long-term memory (L2 notes). L1 confirmed records arrive with the canvas.
    memory_enabled: bool = True
    memory_db_path: Path = PROJECT_ROOT / "data/memories.sqlite3"
    memory_max_items: int = Field(default=500, ge=1, le=10000)
    memory_max_text_chars: int = Field(default=400, ge=1, le=2000)
    memory_top_k: int = Field(default=5, ge=1, le=20)
    memory_budget_chars: int = Field(default=800, ge=1, le=4000)
    memory_decay: float = Field(default=0.9, gt=0, lt=1)
    memory_relevance_floor: float = Field(default=0.05, ge=0, le=1)
    memory_tombstone_days: int = Field(default=30, ge=1, le=3650)

    # Canvas (M1). 画布属于"一段经历"，会话只做溯源。
    canvas_enabled: bool = True
    canvas_db_path: Path = PROJECT_ROOT / "data/canvases.sqlite3"
    canvas_encryption: bool = True
    canvas_key_path: Path = PROJECT_ROOT / "data/.canvas.key"
    canvas_enc_key: SecretStr = SecretStr("")  # base64 of 32 bytes, for deployments
    canvas_timezone: str = "Asia/Shanghai"
    canvas_max_entries: int = Field(default=5, ge=1, le=20)
    canvas_max_text_chars: int = Field(default=200, ge=1, le=2000)
    canvas_max_total_chars: int = Field(default=1200, ge=100, le=20000)
    canvas_draft_lock_seconds: int = Field(default=60, ge=5, le=600)
    canvas_draft_profile: str = "shiguang"
    canvas_sensitive_policy: Literal["warn", "block"] = "warn"

    external_max_concurrent: int = Field(default=4, ge=1, le=100)
    external_max_queue: int = Field(default=16, ge=0, le=1000)
    external_queue_timeout_seconds: float = Field(default=5, gt=0, le=180)
    llm_max_concurrent: int = Field(default=2, ge=1, le=100)

    asr_provider: Literal["disabled", "tencent"] = "disabled"
    tencent_secret_id: SecretStr = SecretStr("")
    tencent_secret_key: SecretStr = SecretStr("")
    tencent_token: SecretStr = SecretStr("")
    asr_engine: Literal["16k_zh", "16k_zh-PY", "16k_en", "16k_yue"] = "16k_zh"
    asr_timeout_seconds: float = Field(default=20, gt=0, le=120)
    asr_max_concurrent: int = Field(default=2, ge=1, le=10)
    asr_max_requests: int = Field(default=100, ge=1, le=1000)
    asr_cache_seconds: float = Field(default=600, ge=1, le=3600)

    @property
    def lifesnaps_replay_enabled(self) -> bool:
        return bool(self.psychology_enabled and (self.psychology_demo_mode or self.lifesnaps_live_model_enabled)
                    and self.lifesnaps_replay_csv and self.lifesnaps_replay_csv.is_file())

    @property
    def asr_configured(self) -> bool:
        return self.asr_provider == "tencent" and bool(
            self.tencent_secret_id.get_secret_value().strip()
            and self.tencent_secret_key.get_secret_value().strip()
        )

    @property
    def key_configured(self) -> bool:
        return bool(self.deepseek_api_key.get_secret_value().strip())


def get_settings() -> Settings:
    # 每次读取本地配置，修改 Key 后无需重启服务。
    return Settings()
