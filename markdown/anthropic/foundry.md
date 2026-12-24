<!-- 원문: https://github.com/anthropics/anthropic-sdk-python/blob/v2.25.0/src/anthropic/lib/foundry.md | Anthropic SDK 2.25.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Anthropic Foundry

Foundry에서 이 라이브러리를 사용하려면 `Anthropic` 클래스 대신 `AnthropicFoundry` 클래스를 사용하세요.


## 설치

```bash
pip install anthropic
```

## 사용법

### API 키를 사용한 기본 사용법

```python
from anthropic import AnthropicFoundry

client = AnthropicFoundry(
    api_key="...",  # defaults to ANTHROPIC_FOUNDRY_API_KEY environment variable
    resource="my-resource",  # your Foundry resource
)

message = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
)

for block in message.content:
    if block.type == "text":
        print(block.text)
```

### Azure AD 토큰 공급자 사용하기

보안을 강화하려면 API 키 대신 Azure AD(Microsoft Entra) 인증을 사용할 수 있습니다.

```python
from anthropic import AnthropicFoundry
from azure.identity import DefaultAzureCredential
from azure.identity import get_bearer_token_provider

credential = DefaultAzureCredential()
token_provider = get_bearer_token_provider(
    credential, 
    "https://ai.azure.com/.default"
)

client = AnthropicFoundry(
    azure_ad_token_provider=token_provider,
    resource="my-resource",
)

message = client.messages.create(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Hello!"}],
)

for block in message.content:
    if block.type == "text":
        print(block.text)
```

## 예제

### 메시지 스트리밍

```python
from anthropic import AnthropicFoundry

client = AnthropicFoundry(
    api_key="...",
    resource="my-resource",
)

with client.messages.stream(
    model="claude-sonnet-5-6",
    max_tokens=1024,
    messages=[{"role": "user", "content": "Write a haiku about programming"}],
) as stream:
    for text in stream.text_stream:
        print(text, end="", flush=True)
```

### 비동기 사용법

```python
from anthropic import AsyncAnthropicFoundry

async def main():
    client = AsyncAnthropicFoundry(
        api_key="...",
        resource="my-resource",
    )
    
    message = await client.messages.create(
        model="claude-sonnet-5-6",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Hello!"}],
    )
    
    for block in message.content:
        if block.type == "text":
            print(block.text)

import asyncio
asyncio.run(main())
```

### 비동기 스트리밍

```python
from anthropic import AsyncAnthropicFoundry

async def main():
    client = AsyncAnthropicFoundry(
        api_key="...",
        resource="my-resource",
    )
    
    async with client.messages.stream(
        model="claude-sonnet-5-6",
        max_tokens=1024,
        messages=[{"role": "user", "content": "Write a haiku about programming"}],
    ) as stream:
        async for text in stream.text_stream:
            print(text, end="", flush=True)

import asyncio
asyncio.run(main())
```