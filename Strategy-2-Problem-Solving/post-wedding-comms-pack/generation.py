"""LLM provider wrapper for message generation (Phase 1b).

DeepSeek is the default and speaks the OpenAI-compatible API. OpenAI and NGPT
are optional and selected with ``LLM_PROVIDER``. Keys are read from the
environment or a local ``.env`` file, never from a tracked file.
"""

from __future__ import annotations

import os
from dataclasses import dataclass

from openai import OpenAI

DEFAULT_PROVIDER = "deepseek"
DEFAULT_OPENAI_MODEL = "gpt-4o-mini"

# Per-provider defaults. ``LLM_BASE_URL`` overrides the base URL for any
# provider. ``LLM_API_KEY`` is a fallback when the provider key is unset.
PROVIDER_SPECS: dict[str, dict[str, str | None]] = {
    "deepseek": {
        "key_env": "DEEPSEEK_API_KEY",
        "base_url": "https://api.deepseek.com",
        "model_env": "DEEPSEEK_MODEL",
        "model": "deepseek-chat",
    },
    "openai": {
        "key_env": "OPENAI_API_KEY",
        "base_url": None,
        "model_env": "OPENAI_MODEL",
        "model": DEFAULT_OPENAI_MODEL,
    },
    "ngpt": {
        "key_env": "NGPT_API_KEY",
        "base_url": None,  # set LLM_BASE_URL for NGPT
        "model_env": "NGPT_MODEL",
        "model": None,  # set NGPT_MODEL for NGPT
    },
}


@dataclass(frozen=True)
class ProviderConfig:
    provider: str
    api_key: str
    base_url: str | None
    model: str | None


def resolve_provider(provider: str | None = None) -> str:
    """Return a known provider name, defaulting to DeepSeek."""
    name = (provider or os.getenv("LLM_PROVIDER") or DEFAULT_PROVIDER).strip().lower()
    if name not in PROVIDER_SPECS:
        allowed = ", ".join(sorted(PROVIDER_SPECS))
        raise ValueError(f"Unknown LLM provider {name!r}. Use one of: {allowed}.")
    return name


def missing_key_message(provider: str | None = None) -> str:
    """Human-readable hint naming the env var the provider needs."""
    name = resolve_provider(provider)
    key_env = PROVIDER_SPECS[name]["key_env"]
    return (
        f"Missing {key_env} in the environment or .env file. "
        "Set LLM_API_KEY as a fallback if you use one shared key."
    )


def resolve_config(provider: str | None = None) -> ProviderConfig | None:
    """Return the active provider config, or None when no key is set."""
    name = resolve_provider(provider)
    spec = PROVIDER_SPECS[name]
    api_key = os.getenv(str(spec["key_env"])) or os.getenv("LLM_API_KEY")
    if not api_key:
        return None
    base_url = os.getenv("LLM_BASE_URL") or spec["base_url"]
    model = os.getenv(str(spec["model_env"])) or spec["model"]
    return ProviderConfig(
        provider=name,
        api_key=api_key,
        base_url=base_url,
        model=model,
    )


def _client_for(cfg: ProviderConfig) -> OpenAI:
    kwargs: dict[str, str] = {"api_key": cfg.api_key}
    if cfg.base_url:
        kwargs["base_url"] = cfg.base_url
    return OpenAI(**kwargs)


def get_client() -> OpenAI | None:
    cfg = resolve_config()
    if cfg is None:
        return None
    return _client_for(cfg)


def generate_message(
    prompt: str, model: str | None = None
) -> tuple[str | None, str | None]:
    """Return (message, error). ``error`` is None on success."""
    cfg = resolve_config()
    if cfg is None:
        return None, missing_key_message()

    model_name = model or cfg.model
    if not model_name:
        model_env = PROVIDER_SPECS[cfg.provider]["model_env"]
        return None, f"No model set for provider '{cfg.provider}'. Set {model_env}."

    client = _client_for(cfg)
    try:
        response = client.chat.completions.create(
            model=model_name,
            messages=[
                {
                    "role": "system",
                    "content": (
                        "You write heartfelt wedding thank-you messages for Nigerian couples. "
                        "Output only the message body, no quotes or labels."
                    ),
                },
                {"role": "user", "content": prompt},
            ],
            max_tokens=200,
            temperature=0.7,
        )
        text = (response.choices[0].message.content or "").strip()
        if not text:
            return None, "The model returned an empty message."
        return text, None
    except Exception as exc:  # noqa: BLE001 - surface API errors in the UI
        return None, str(exc)
