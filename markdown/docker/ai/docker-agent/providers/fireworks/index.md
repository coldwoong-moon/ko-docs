<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/fireworks/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Fireworks AI

_Docker Agent에서 Fireworks AI 모델을 사용합니다._

## 개요

[Fireworks AI](https://fireworks.ai/)는 OpenAI 호환 API를 통해 Kimi, Qwen, DeepSeek, GLM 등을 서빙하는 빠른 오픈 웨이트 모델 추론 호스트입니다. Docker Agent는 Fireworks AI를 별칭 제공자로 기본 지원합니다.

제공자 ID `fireworks-ai`를 사용하세요. 레거시 ID `fireworks`도 허용됩니다.

## 설정

1. [Fireworks 대시보드](https://fireworks.ai/account/api-keys)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export FIREWORKS_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Fireworks AI를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: fireworks-ai/accounts/fireworks/models/kimi-k3
    description: Assistant using Fireworks AI
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  fireworks_model:
    provider: fireworks-ai
    model: accounts/fireworks/models/kimi-k3
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: fireworks_model
    description: Assistant using Fireworks AI
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Fireworks는 계속 바뀌는 폭넓은 오픈 웨이트 모델 카탈로그를 서빙합니다. 모델 ID는 `accounts/fireworks/models/<name>` 형식을 사용합니다. 현재 ID, 컨텍스트 제한, 가격은 [Fireworks 모델 라이브러리](https://fireworks.ai/models)에서 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `accounts/fireworks/models/kimi-k3` | Kimi K3, 채팅과 도구 호출을 위한 대규모 오픈 MoE 모델 |
| `accounts/fireworks/models/kimi-k2p7-code` | Kimi K2.7 Code, 코딩에 초점을 맞춘 변형 |
| `accounts/fireworks/models/glm-5p3` | GLM 5.3 |
| `accounts/fireworks/models/qwen3p8-max` | Qwen 3.8 Max |
| `accounts/fireworks/models/deepseek-v4-pro-0813` | DeepSeek V4 Pro |
| `accounts/fireworks/models/gpt-oss-120b` | GPT OSS 120B |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

Fireworks AI는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.fireworks.ai/inference/v1`
- **토큰 변수:** `FIREWORKS_API_KEY`

Fireworks는 채팅 템플릿이 맨 앞의 시스템 메시지를 두 개 이상 거부할 수 있는 오픈 웨이트 모델을 제공하므로, Docker Agent는 이 제공자에 대해 소스별 시스템 메시지를 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: fireworks-ai/accounts/fireworks/models/kimi-k2p7-code
    description: Code assistant using Kimi K2.7 Code on Fireworks AI
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
