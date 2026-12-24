<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/baseten/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Baseten

_Docker Agent에서 Baseten AI 모델을 사용합니다._

## 개요

Baseten은 OpenAI 호환 API를 통해 AI 모델을 제공합니다. Docker Agent는 Baseten을 별칭 제공자로 기본 지원합니다.

## 설정

1. [Baseten](https://www.baseten.co/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export BASETEN_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Baseten을 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: baseten/deepseek-ai/DeepSeek-V4-Pro
    description: Assistant using Baseten
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  baseten_model:
    provider: baseten
    model: deepseek-ai/DeepSeek-V4-Pro
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: baseten_model
    description: Assistant using Baseten
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Baseten은 Model APIs를 통해 다양한 오픈 모델을 호스팅합니다. 현재 모델 카탈로그는 [Baseten 문서](https://docs.baseten.co/)에서 확인하세요.

| 모델                           | 설명                           |
| ------------------------------ | ------------------------------ |
| `deepseek-ai/DeepSeek-V4-Pro`  | DeepSeek V4 Pro 모델           |
| `moonshotai/Kimi-K2.5`         | Moonshot Kimi K2.5 모델        |
| `openai/gpt-oss-120b`          | GPT-OSS 120B 모델              |
| `zai-org/GLM-5`                | GLM-5 모델                     |

## 작동 방식

Baseten은 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://inference.baseten.co/v1`
- **토큰 변수:** `BASETEN_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: baseten/deepseek-ai/DeepSeek-V4-Pro
    description: Code assistant using DeepSeek
    instruction: |
      You are an expert programmer using DeepSeek V4 Pro.
      Write clean, well-documented code.
      Follow best practices for the language being used.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
