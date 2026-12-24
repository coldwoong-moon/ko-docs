<!-- 원문: https://docs.docker.com/ai/docker-agent/concepts/models/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델

*모델은 에이전트를 움직이는 AI 두뇌입니다. Docker Agent는 여러 공급자와 유연한 구성을 지원합니다.*

## 인라인 모델과 이름 있는 모델

에이전트에 모델을 할당하는 방법은 두 가지입니다.

### 인라인(간편)

에이전트 정의에서 `provider/model` 축약 표기를 직접 사용합니다.

```yaml
agents:
  root:
    model: openai/gpt-5
    instruction: You are a helpful assistant.
```

### 이름 있는 모델(완전한 제어)

`models` 섹션에 모델을 정의하고 이름으로 참조합니다.

```yaml
models:
  claude:
    provider: anthropic
    model: claude-sonnet-4-5
    max_tokens: 64000
    temperature: 0.7

agents:
  root:
    model: claude
    instruction: You are a helpful assistant.
```

이름 있는 모델을 사용하면 temperature, 토큰 한도, 사고 예산, 기타 매개변수를 구성할 수 있습니다. 여러 에이전트에서 재사용할 수도 있습니다.

## 사용 가능한 첫 번째 모델

이름 있는 모델은 우선순위 목록에서 사용할 수 있는 첫 번째 모델을 선택할 수도 있습니다. API 키가 있을 때는 유료 클라우드 모델을 우선 사용하되, 로컬 폴백으로도 동작해야 하는 공유 구성에 유용합니다.

```yaml
models:
  smart:
    first_available:
      - anthropic/claude-sonnet-4-5
      - openai/gpt-5
      - dmr/ai/qwen3

agents:
  root:
    model: smart
    instruction: You are a helpful assistant.
```

로드할 때 Docker Agent는 자격 증명이 구성된 첫 번째 후보를 선택합니다. 후보 하나의 자격 증명만 있으면 됩니다. 자세한 내용은 [모델 구성](../../configuration/models/index.md#first-available-models)을 참고하세요.

## 지원되는 공급자

공급자 비교와 전체 [공급자 키 및 자격 증명 표](../../providers/overview/index.md#provider-credentials)는 [모델 공급자](../../providers/overview/index.md)를 참고하세요. 각 공급자의 페이지에서 해당 모델과 설정 방법을 다룹니다.

## 모델 속성

| 속성            | 타입       | 설명                                       |
| ------------------- | ---------- | ------------------------------------------------- |
| `provider`          | string     | 공급자 식별자(필수)                    |
| `model`             | string     | 모델 이름(필수)                             |
| `description`       | string     | 사람이 읽을 수 있는 모델 용도 요약     |
| `temperature`       | float      | 무작위성: 0.0(결정적)~1.0(창의적) |
| `max_tokens`        | int        | 최대 응답 길이                           |
| `top_p`             | float      | 뉴클리어스 샘플링: 0.0~1.0                      |
| `frequency_penalty` | float      | 반복 감소: 0.0~2.0                     |
| `presence_penalty`  | float      | 주제 다양성 유도: 0.0~2.0             |
| `base_url`          | string     | 사용자 지정 API 엔드포인트                               |
| `thinking_budget`   | string/int | 추론 노력 구성                    |
| `task_budget`       | int/object | 에이전트 작업의 총 토큰 예산(Anthropic, 현재 Opus 4.7에서 적용됨) |
| `provider_opts`     | object     | 공급자별 옵션                         |

## 추론/사고 예산

모델이 응답하기 전에 얼마나 "사고"할지 제어합니다.

| 공급자   | 형식     | 값                                                              | 기본값                          |
| ---------- | ---------- | ------------------------------------------------------------------- | -------------------------------- |
| OpenAI     | string     | `minimal`, `low`, `medium`, `high`, `xhigh`, `max`                  | `medium`(항상 추론하는 모델만 해당) |
| Anthropic  | int 또는 str | 1024~32768토큰 또는 `adaptive`, `adaptive/<effort>`, 노력 수준 | 꺼짐                              |
| Gemini 2.5 | int        | 0(꺼짐), -1(동적) 또는 토큰 수                               | -1(동적)                     |
| Gemini 3   | string     | `minimal`, `low`, `medium`, `high`                                  | 다양함                           |
| 전체        | string/int | `none` 또는 `0`은 Docker Agent의 로컬 구성을 지웁니다                    | —                                |

`none`과 `0`은 모든 API에서 통하는 비활성화 스위치가 아닙니다. 5.6 이후의 GPT-5.x 또는 GPT-6 Sol/Luna를 실행하는 실제 OpenAI 엔드포인트에서 `none`은 실제 `reasoning_effort` 값이며, Docker Agent가 그대로 전송하고 모델은 추론하지 않습니다. GPT-6 Astra와 이전 OpenAI 모델에서는 `none`/`0`이 로컬 `thinking_budget`만 지우며(필드를 생략하는 것과 효과가 같음), 모델은 API 자체의 기본 노력 수준으로 돌아갑니다(o 시리즈처럼 항상 추론하는 모델은 여전히 내부적으로 추론합니다). 사고를 실제로 켜고 끌 수 있는 공급자(Gemini 2.5, Claude, 로컬 모델)에서는 `none`/`0`으로 완전히 비활성화됩니다. 공급자별 전체 내용은 [사고/추론 가이드](../../guides/thinking/index.md#disabling-thinking)를 참고하세요.

```yaml
models:
  deep-thinker:
    provider: anthropic
    model: claude-sonnet-4-5
    thinking_budget: 16384

  fast-responder:
    provider: openai
    model: gpt-5.6
    thinking_budget: none # real API-level disable on gpt-5.6
```

!!! note "Note"

    **여러 공급자를 사용하는 팀**

    같은 구성에서 에이전트마다 다른 공급자를 사용할 수 있습니다. 패턴은 [멀티 에이전트](../multi-agent/index.md)를 참고하세요.

## 합금 모델

"합금 모델(alloy model)"을 사용하면 같은 대화에서 둘 이상의 모델을 사용할 수 있습니다. Docker Agent는 각 모델의 강점을 활용하기 위해 모델을 번갈아 사용합니다.

```yaml
agents:
  root:
    model: anthropic/claude-sonnet-4-5,openai/gpt-5
    instruction: You are a helpful assistant.
```

합금 모델 개념에 대한 자세한 내용은 [xbow.com/blog/alloy-agents](https://xbow.com/blog/alloy-agents)를 참고하세요.
