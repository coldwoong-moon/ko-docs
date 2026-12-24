<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/cerebras/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Cerebras

_Docker Agent에서 Cerebras 모델을 사용합니다._

## 개요

[Cerebras](https://www.cerebras.ai/)는 웨이퍼 스케일 하드웨어에서 GPT-OSS와 GLM 같은 오픈 웨이트 모델을 OpenAI 호환 API로 서빙하며, 현재 제공되는 것 중 최고 수준의 초당 토큰 수를 제공합니다. 이러한 속도 덕분에 지연 시간에 민감한 코딩 워크플로에 매우 적합합니다. Docker Agent는 Cerebras를 별칭 제공자로 기본 지원합니다.

## 설정

1. [Cerebras Cloud 콘솔](https://cloud.cerebras.ai/)에서 API 키를 만듭니다.
2. 환경 변수를 설정합니다.

    ```bash
    export CEREBRAS_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Cerebras를 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: cerebras/gpt-oss-120b
    description: Assistant using Cerebras
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  cerebras_model:
    provider: cerebras
    model: gpt-oss-120b
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: cerebras_model
    description: Assistant using Cerebras
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

Cerebras는 엄선된 오픈 웨이트 모델을 호스팅합니다. 현재 모델 ID, 컨텍스트 제한, 가격은 [Cerebras 모델 문서](https://inference-docs.cerebras.ai/models/overview)에서 확인하세요.

| 모델 | 설명 |
| --- | --- |
| `gpt-oss-120b` | 도구 호출을 지원하는 오픈 웨이트 GPT-OSS 추론 모델 |
| `zai-glm-4.7` | 도구 호출을 지원하는 Z.AI GLM-4.7 추론 모델 |

> 모델 ID는 대소문자를 구분하며 카탈로그에 나열된 그대로 정확하게 전달해야 합니다. Cerebras는 내장 카탈로그에 없는 추가 모델을 서빙할 수 있습니다. 이러한 모델도 작동하지만 로컬에서는 기본 기능 메타데이터로 해석됩니다.

## 작동 방식

Cerebras는 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 타입:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.cerebras.ai/v1`
- **토큰 변수:** `CEREBRAS_API_KEY`

Cerebras는 채팅 템플릿이 맨 앞의 단일 시스템 메시지만 받아들일 수 있는 오픈 웨이트 모델을 제공하므로, Docker Agent는 요청을 보내기 전에 소스별 시스템 메시지(에이전트 지침과 각 도구 세트의 지침)를 하나로 합칩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: cerebras/gpt-oss-120b
    description: Fast code assistant using Cerebras
    instruction: |
      You are an expert programmer.
      Write clean, well-documented code and follow language best practices.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
