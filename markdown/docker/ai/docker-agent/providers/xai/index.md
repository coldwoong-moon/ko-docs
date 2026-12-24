<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/xai/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# xAI (Grok)

_Docker Agent에서 xAI의 Grok 모델을 사용합니다._

## 개요

xAI는 OpenAI 호환 API를 통해 Grok 모델 제품군을 제공합니다. Docker Agent는 xAI를 별칭 제공자로 기본 지원합니다.

## 설정

1. [xAI Console](https://console.x.ai/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export XAI_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

xAI를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: xai/grok-4.5
    description: Assistant using Grok
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  grok:
    provider: xai
    model: grok-4.5
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: grok
    description: Assistant using Grok
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

| 모델       | 설명                              | 컨텍스트 |
| ----------- | ----------------------------------------- | ------- |
| `grok-4.5`  | 기본 Grok 모델. 강력한 추론 및 도구 호출 | 500K    |
| `grok-4.6`  | 최신 Grok 릴리스                        | 500K    |
| `grok-4.3`  | 이전 세대 Grok 모델             | 1M      |

사용할 수 있는 최신 모델은 [xAI 문서](https://docs.x.ai/docs)를 확인하세요.

## 확장 thinking

Docker Agent의 `thinking_budget` 필드는 xAI 모델에 **적용되지 않습니다**. 기반이 되는 OpenAI 호환 클라이언트가 OpenAI 추론 모델 이름(o 시리즈, gpt-5)에만 `reasoning_effort`를 전송하기 때문입니다. Grok 모델에 `thinking_budget`을 설정하면 구성 유효성 검사는 통과하지만 요청에는 아무 영향이 없습니다.

Grok 추론 모델(예: `grok-4.5`)은 별도의 구성 없이 스스로 추론합니다. 추론 모델이 아닌 경우에는 대신 [think 도구](../../tools/think/index.md)를 사용하세요.

## 작동 방식

xAI는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.x.ai/v1`
- **토큰 변수:** `XAI_API_KEY`

## 예시: 리서치 어시스턴트

```yaml
agents:
  researcher:
    model: xai/grok-4.5
    description: Research assistant with real-time knowledge
    instruction: |
      You are a research assistant using Grok.
      Provide well-researched, factual responses.
      Cite sources when available.
    toolsets:
      - type: mcp
        ref: docker:duckduckgo
      - type: think
```
