<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/vercel/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Vercel AI Gateway

_Docker Agent에서 Vercel AI Gateway 모델을 사용합니다._

## 개요

[Vercel AI Gateway](https://vercel.com/docs/ai-gateway)는 OpenAI, Anthropic, Google, xAI 등의 모델로 라우팅하는 단일 통합 OpenAI 호환 엔드포인트입니다. 추가 마진 없이 정가로 제공하며 제공자 라우팅과 장애 조치도 지원합니다. API 키 하나로 여러 제공자를 이용할 수 있습니다. Docker Agent는 Vercel AI Gateway를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Vercel AI Gateway 대시보드](https://vercel.com/docs/ai-gateway)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export AI_GATEWAY_API_KEY=your-api-key
    ```

## 사용법

Vercel AI Gateway 모델 ID는 `creator/model` 형식(예: `openai/gpt-5.6-sol` 또는 `anthropic/claude-sonnet-5`)을 사용하며, 게이트웨이는 각 요청을 기반 제공자로 라우팅합니다. 게이트웨이는 명시적인 변형 슬러그(`openai/gpt-5.6-sol`, `-terra`, `-luna`)만 나열하며, 접미사가 없는 `openai/gpt-5.6` 별칭은 게이트웨이에 없습니다.

### 인라인 구문

Vercel AI Gateway를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: vercel/openai/gpt-5.6-sol
    description: Assistant using Vercel AI Gateway
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  vercel_model:
    provider: vercel
    model: openai/gpt-5.6-sol
    max_tokens: 8192

agents:
  root:
    model: vercel_model
    description: Assistant using Vercel AI Gateway
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Vercel AI Gateway는 여러 제공자의 모델을 하나의 엔드포인트로 제공합니다. 현재 모델 목록, ID, 가격은 [Vercel AI Gateway 문서](https://vercel.com/docs/ai-gateway)를 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `openai/gpt-5.6-sol` | 게이트웨이를 통해 라우팅되는 OpenAI GPT-5.6 Sol(프런티어) |
| `openai/gpt-5.6-terra` | 게이트웨이를 통해 라우팅되는 OpenAI GPT-5.6 Terra(주력) |
| `openai/gpt-5.6-luna` | 게이트웨이를 통해 라우팅되는 OpenAI GPT-5.6 Luna(대량 처리) |
| `anthropic/claude-sonnet-5` | 게이트웨이를 통해 라우팅되는 Anthropic Claude Sonnet |
| `google/gemini-2.5-flash` | 게이트웨이를 통해 라우팅되는 Google Gemini |

> 모델 ID는 대소문자를 구분하며, `creator/` 접두사를 포함하여 게이트웨이에 나열된 그대로 전달해야 합니다.

## 작동 방식

Vercel AI Gateway는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://ai-gateway.vercel.sh/v1`
- **토큰 변수:** `AI_GATEWAY_API_KEY`

게이트웨이가 채팅 템플릿이 엄격한 오픈 웨이트 모델로 라우팅할 수 있으므로, Docker Agent는 이 제공자에 대해 연속된 시스템 메시지를 맨 앞의 메시지 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: vercel/anthropic/claude-sonnet-5
    description: Code assistant via Vercel AI Gateway
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
