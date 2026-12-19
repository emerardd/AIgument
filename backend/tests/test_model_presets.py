"""Check provider request formats without contacting external APIs."""
import asyncio
from types import SimpleNamespace
from unittest.mock import AsyncMock

import pytest

from services.providers.claude import ClaudeProvider
from services.providers.gemini import GeminiProvider
from services.providers.openai_compat import OpenAICompatProvider


@pytest.mark.parametrize("stream", [True, False])
def test_luna_and_deepseek_payloads(stream):
    client = OpenAICompatProvider("offline", "https://example.invalid", "gpt-6-luna", seed=12)
    payload = client._build_payload([], 0.7, 280, stream)
    assert payload == {
        "model": "gpt-6-luna", "messages": [], "stream": stream,
        "max_completion_tokens": 280, "reasoning_effort": "none",
    }
    client.model = "deepseek-flash"
    payload = client._build_payload([], 0.7, 280, stream)
    assert payload["extra_body"]["thinking"]["type"] == "disabled"
    assert payload["max_tokens"] == 280
    assert "seed" not in payload


@pytest.mark.parametrize("model", ["gemini-4-neon", "gemini-helium"])
def test_gemini_config(model):
    provider = GeminiProvider("offline", model)
    config = provider._build_config(0.7, 1024, "system")
    assert config.temperature is None
    assert config.thinking_config.thinking_level.value == "LOW"
    assert config.system_instruction == "system"


def test_opus_reads_only_text(monkeypatch):
    provider = ClaudeProvider("offline", "claude-opus-5-5")
    create = AsyncMock(return_value=SimpleNamespace(
        content=[SimpleNamespace(type="thinking"), SimpleNamespace(type="text", text="hello")],
        usage=SimpleNamespace(input_tokens=12, output_tokens=24),
    ))
    monkeypatch.setattr(provider.client.messages, "create", create)
    assert asyncio.run(provider.get_completion([{"role": "user", "content": "hi"}])) == "hello"
    assert "temperature" not in create.await_args.kwargs
    assert create.await_args.kwargs["output_config"] == {"effort": "low"}
