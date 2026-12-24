<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/groq/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Groq

_Docker Agent에서 Groq 모델을 사용합니다._

## 개요

[Groq](https://groq.com/)는 매우 낮은 지연 시간에 중점을 두고, 자사의 LPU 추론 엔진에서 OpenAI 호환 API를 통해 오픈 웨이트 모델을 제공합니다. Docker Agent는 Groq를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Groq Console](https://console.groq.com/keys)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export GROQ_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Groq를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: groq/llama-3.3-70b-versatile
    description: Assistant using Groq
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  groq_model:
    provider: groq
    model: llama-3.3-70b-versatile
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: groq_model
    description: Assistant using Groq
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Groq가 호스팅하는 오픈 웨이트 모델 카탈로그는 수시로 바뀝니다. 현재 모델 ID, 컨텍스트 제한, 속도 제한은 [Groq 모델 문서](https://console.groq.com/docs/models)를 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `llama-3.3-70b-versatile` | Llama 3.3 70B, 안정적인 범용 채팅 및 도구 호출 |
| `llama-3.1-8b-instant` | Llama 3.1 8B, 가장 빠르고 저렴함 |
| `openai/gpt-oss-120b` | GPT-OSS 120B, 강력한 추론 및 도구 호출 |
| `openai/gpt-oss-20b` | GPT-OSS 20B, 소형 추론 모델 |
| `qwen/qwen3-32b` | Qwen3 32B, 추론 및 도구 호출 |
| `meta-llama/llama-4-scout-17b-16e-instruct` | Llama 4 Scout MoE |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다.

## 작동 방식

Groq는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.groq.com/openai/v1`
- **토큰 변수:** `GROQ_API_KEY`

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: groq/llama-3.3-70b-versatile
    description: Code assistant using Llama 3.3
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
