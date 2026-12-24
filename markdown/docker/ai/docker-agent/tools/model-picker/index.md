<!-- 원문: https://docs.docker.com/ai/docker-agent/tools/model-picker/ | Docker, Docker Compose Engine 29.10.2, Compose 5.6.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Model Picker 도구

_에이전트가 턴마다 여러 모델 중에서 선택하게 합니다._

## 개요

model picker 도구를 사용하면 에이전트가 대화의 턴마다 사용할 모델을 동적으로 선택할 수 있습니다. 에이전트가 요청 유형에 따라 서로 다른 모델로 라우팅하게 하려는 경우에 유용합니다. 예를 들어 단순한 질의에는 빠르고 저렴한 모델을, 복잡한 추론 작업에는 더 뛰어난 모델을 사용할 수 있습니다.

## 구성

```yaml
toolsets:
  - type: model_picker
    models:
      - openai/gpt-5-mini
      - anthropic/claude-sonnet-4-5
      - openai/gpt-5
```

### 옵션

| 속성     | 타입           | 필수     | 설명                                                         |
| -------- | -------------- | -------- | ------------------------------------------------------------ |
| `models` | array[string]  | ✓        | 에이전트가 선택할 수 있는 모델 참조 목록입니다. `provider/model` 형식을 사용하세요. |

## 작동 방식

model picker 도구 세트를 활성화하면 에이전트에 두 가지 도구가 제공됩니다. `change_model`은 구성된 모델 중 하나로 전환하고, `revert_model`은 기본 모델로 되돌립니다. 에이전트는 작업의 복잡도, 비용, 또는 지침에 설명된 다른 요소를 바탕으로 사용할 모델을 결정합니다.

## 예

```yaml
agents:
  root:
    model: openai/gpt-5-mini  # Default model
    instruction: |
      You are a helpful assistant. For simple questions, use gpt-5-mini.
      For complex reasoning or coding tasks, switch to claude-sonnet-4-5 or gpt-5.
    toolsets:
      - type: model_picker
        models:
          - openai/gpt-5-mini
          - anthropic/claude-sonnet-4-5
          - openai/gpt-5
```

!!! tip "Tip"

    **비용 최적화**

    model picker 도구는 비용 최적화에 특히 유용합니다. 에이전트가 기본적으로 저렴한 모델을 사용하고 필요할 때만 비싼 모델로 올리게 하세요.

## 도구 인터페이스

이 도구 세트는 두 가지 도구를 노출합니다.

### `change_model`

| 매개변수  | 타입   | 필수     | 설명                                                                        |
| --------- | ------ | -------- | --------------------------------------------------------------------------- |
| `model`   | string | ✓        | 전환할 모델입니다. 구성된 모델 중 하나여야 합니다.                          |

### `revert_model`

매개변수를 받지 않습니다. 에이전트를 원래/기본 모델로 되돌립니다.

전환은 즉시 적용됩니다. 현재 에이전트 루프의 나머지 부분을 포함하여 다음 추론 호출부터 새 모델을 사용합니다.
