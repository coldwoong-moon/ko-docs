<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/nebius/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Nebius

_Docker Agent에서 Nebius AI 모델을 사용합니다._

## 개요

Nebius는 OpenAI 호환 API를 통해 AI 모델을 제공합니다. Docker Agent는 Nebius를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Nebius AI](https://nebius.ai/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export NEBIUS_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Nebius를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: nebius/deepseek-ai/DeepSeek-V3
    description: Assistant using Nebius
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  nebius_model:
    provider: nebius
    model: deepseek-ai/DeepSeek-V3
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: nebius_model
    description: Assistant using Nebius
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Nebius는 다양한 오픈 모델을 호스팅합니다. 현재 모델 카탈로그는 [Nebius 문서](https://nebius.ai/docs)를 확인하세요.

| 모델                               | 설명                     |
| ----------------------------------- | ------------------------------- |
| `deepseek-ai/DeepSeek-V3`           | DeepSeek V3 모델               |
| `Qwen/Qwen2.5-72B-Instruct`         | 지시 튜닝된 Qwen 2.5 72B  |
| `meta-llama/Llama-3.3-70B-Instruct` | 지시 튜닝된 Llama 3.3 70B |

## 작동 방식

Nebius는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.studio.nebius.com/v1`
- **토큰 변수:** `NEBIUS_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: nebius/deepseek-ai/DeepSeek-V3
    description: Code assistant using DeepSeek
    instruction: |
      You are an expert programmer using DeepSeek V3.
      Write clean, well-documented code.
      Follow best practices for the language being used.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
