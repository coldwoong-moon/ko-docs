<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/openrouter/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# OpenRouter

_Docker Agent에서 OpenRouter 모델을 사용합니다._

## 개요

OpenRouter는 OpenAI 호환 API를 통해 여러 제공자의 모델에 대한 액세스를 제공합니다. Docker Agent는 OpenRouter를 별칭 제공자로 기본 지원합니다.

## 설정

1. [OpenRouter](https://openrouter.ai/settings/keys)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export OPENROUTER_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

OpenRouter를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: openrouter/meta-llama/llama-4-maverick
    description: Assistant using OpenRouter
    instruction: You are a helpful assistant.
```

OpenRouter 모델 ID에는 보통 `anthropic/claude-sonnet-5`나 `meta-llama/llama-4-maverick`처럼 업스트림 제공자 이름이 포함됩니다. Docker Agent는 첫 번째 슬래시에서만 분리하므로 전체 업스트림 모델 ID가 유지됩니다.

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  openrouter_llama:
    provider: openrouter
    model: meta-llama/llama-4-maverick
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: openrouter_llama
    description: Assistant using OpenRouter
    instruction: You are a helpful assistant.
```

## 가격 및 모델 메타데이터

Docker Agent는 [models.dev](https://models.dev/)에서 OpenRouter 모델 메타데이터를 가져옵니다. 여기에는 입력/출력 토큰 100만 개당 가격, 제공되는 경우 캐시 가격, 컨텍스트 제한, 출력 제한, 모달리티가 포함됩니다. 이를 통해 다른 일급 제공자와 같은 방식으로 비용 추적과 모델 선택기가 작동합니다.

models.dev를 사용할 수 없으면 Docker Agent는 내장된 카탈로그 스냅숏으로 폴백합니다.

## 작동 방식

OpenRouter는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai`)
- **기본 URL:** `https://openrouter.ai/api/v1`
- **토큰 변수:** `OPENROUTER_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: openrouter/meta-llama/llama-4-maverick
    description: Code assistant using OpenRouter
    instruction: |
      You are an expert programmer.
      Write clean, maintainable code.
      Explain trade-offs when helpful.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
