<!-- 원문: https://docs.docker.com/ai/docker-agent/providers/mistral/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Mistral

_Docker Agent에서 Mistral AI 모델을 사용합니다._

## 개요

Mistral AI는 OpenAI 호환 API를 통해 강력한 언어 모델을 제공합니다. Docker Agent는 Mistral을 별칭 제공자로 기본 지원합니다.

## 설정

1. [Mistral Console](https://console.mistral.ai/)에서 API 키를 받습니다.
2. 환경 변수를 설정합니다.

    ```bash
    export MISTRAL_API_KEY=your-api-key
    ```

## 사용법

### 인라인 구문

Mistral을 사용하는 가장 간단한 방법은 다음과 같습니다.

```yaml
agents:
  root:
    model: mistral/mistral-large-latest
    description: Assistant using Mistral
    instruction: You are a helpful assistant.
```

### 이름이 지정된 모델

매개변수를 더 세밀하게 제어하려면 다음과 같이 하세요.

```yaml
models:
  mistral:
    provider: mistral
    model: mistral-large-latest
    temperature: 0.7
    max_tokens: 8192

agents:
  root:
    model: mistral
    description: Assistant using Mistral
    instruction: You are a helpful assistant.
```

## 사용 가능한 모델

| 모델                   | 설명                       | 컨텍스트 |
| ----------------------- | --------------------------------- | ------- |
| `mistral-large-latest`  | 가장 뛰어난 Mistral 모델        | 128K    |
| `mistral-medium-latest` | 성능과 비용의 균형     | 128K    |
| `mistral-small-latest`  | 빠르고 비용 효율적(기본값) | 128K    |
| `codestral-latest`      | 코드 생성에 최적화     | 32K     |
| `open-mistral-nemo`     | 오픈 웨이트 모델                 | 128K    |
| `ministral-8b-latest`   | 매개변수 8B의 소형 모델        | 128K    |
| `ministral-3b-latest`   | 가장 작은 Mistral 모델            | 128K    |

사용할 수 있는 최신 모델은 [Mistral 모델 문서](https://docs.mistral.ai/getting-started/models/)를 확인하세요.

## 자동 감지

구성을 지정하지 않고 `docker agent run`을 실행했을 때 프로젝트 수준의 `docker-agent.yaml`, `docker-agent.yml`, `docker-agent.hcl`이 없으면, Docker Agent는 사용할 수 있는 제공자를 자동으로 감지합니다. `MISTRAL_API_KEY`가 설정되어 있고 우선순위가 더 높은 제공자(OpenAI, Anthropic, Google)를 사용할 수 없으면 `mistral-small-latest`를 기본 모델로 하여 Mistral을 사용합니다.

## 확장 thinking

Docker Agent의 `thinking_budget` 필드는 Mistral 모델에 **적용되지 않습니다**. 기반이 되는 OpenAI 호환 클라이언트가 OpenAI 추론 모델 이름(o 시리즈, gpt-5)에만 `reasoning_effort`를 전송하기 때문입니다. Mistral 모델에 `thinking_budget`을 설정하면 구성 유효성 검사는 통과하지만 요청에는 아무 영향이 없습니다.

Mistral 추론 모델(예: `magistral`)은 별도의 구성 없이 스스로 추론합니다. 추론 모델이 아닌 경우에는 대신 [think 도구](../../tools/think/index.md)를 사용하세요.

## 작동 방식

Mistral은 Docker Agent에 내장 별칭으로 구현되어 있습니다.

- **API 유형:** OpenAI 호환(`openai_chatcompletions`)
- **기본 URL:** `https://api.mistral.ai/v1`
- **토큰 변수:** `MISTRAL_API_KEY`

즉, Mistral은 OpenAI와 같은 클라이언트를 사용하므로 Docker Agent가 지원하는 모든 OpenAI 기능과 완전히 호환됩니다.

## 예제: 코드 어시스턴트

```yaml
agents:
  coder:
    model: mistral/codestral-latest
    description: Expert code assistant
    instruction: |
      You are an expert programmer using Codestral.
      Write clean, efficient, well-documented code.
      Explain your reasoning when helpful.
    toolsets:
      - type: filesystem
      - type: shell
      - type: think
```
