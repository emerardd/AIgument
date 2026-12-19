"""
Anthropic Claude Provider

使用 anthropic SDK 的异步接口。
"""
from typing import AsyncGenerator

from .base import BaseProvider


class ClaudeProvider(BaseProvider):
    """Anthropic Claude Provider"""

    def __init__(self, api_key: str, model: str):
        import anthropic
        self.client = anthropic.AsyncAnthropic(api_key=api_key)
        self.model = model

    def _convert_messages(self, messages: list[dict]) -> tuple[str, list[dict]]:
        """分离 system prompt 和对话消息"""
        system_prompt = ""
        claude_messages = []
        for msg in messages:
            role = msg.get("role", "user")
            content = msg.get("content", "")
            if role == "system":
                system_prompt = content
            else:
                claude_messages.append({
                    "role": "assistant" if role == "assistant" else "user",
                    "content": content,
                })
        return system_prompt, claude_messages

    def _options(self, temperature):
        if self.model == "claude-opus-5-5":
            return {"output_config": {"effort": "low"}}
        return {"temperature": temperature}

    async def get_completion(self, messages, temperature=0.7, max_tokens=2000, **kwargs) -> str:
        system_prompt, claude_messages = self._convert_messages(messages)
        response = await self.client.messages.create(
            model=self.model,
            max_tokens=max_tokens,
            **self._options(temperature),
            system=system_prompt,
            messages=claude_messages,
        )
        if not response.content:
            raise ValueError("Claude API returned empty content")
        self._report_usage(kwargs, response.usage.input_tokens, response.usage.output_tokens)
        text = "".join(block.text for block in response.content if block.type == "text")
        if not text:
            raise ValueError("Claude API returned no text")
        return text

    async def chat_stream(self, messages, temperature=0.7, max_tokens=2000, **kwargs) -> AsyncGenerator[str, None]:
        system_prompt, claude_messages = self._convert_messages(messages)
        async with self.client.messages.stream(
            model=self.model,
            max_tokens=max_tokens,
            **self._options(temperature),
            system=system_prompt,
            messages=claude_messages,
        ) as stream:
            async for text in stream.text_stream:
                yield text
            if kwargs.get("on_usage") is not None:
                usage = (await stream.get_final_message()).usage
                self._report_usage(kwargs, usage.input_tokens, usage.output_tokens)
