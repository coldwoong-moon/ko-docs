<!-- 원문: https://docs.langchain.com/langsmith/ls-metadata-parameters | LangSmith 0.18.3 | 라이선스: MIT | 번역 상태: 완료 -->

# 메타데이터 매개변수 레퍼런스

LangSmith로 LLM 호출을 추적할 때는 [비용을 추적하고](cost-tracking.md), 모델 설정을 비교하고, 여러 제공자의 성능을 분석하고 싶은 경우가 많습니다. LangSmith의 네이티브 통합([LangChain](trace-with-langchain.md)이나 [OpenAI](trace-openai.md)/[Anthropic](trace-anthropic.md) 래퍼 등)은 이를 자동으로 처리하지만, 사용자 지정 모델 래퍼와 셀프 호스팅 모델에는 이 정보를 제공하는 표준화된 방법이 필요합니다. LangSmith는 이를 위해 `ls_` 메타데이터 매개변수를 사용합니다.

모두 `ls_` 접두사가 붙는 이 메타데이터 매개변수를 사용하면 표준 `metadata` 필드로 모델 설정과 식별 정보를 전달할 수 있습니다. 설정하고 나면 LangSmith가 비용을 자동으로 계산하고, UI에 모델 정보를 표시하고, 트레이스 전반에서 [필터링](filter-traces.md)과 분석을 할 수 있게 합니다.

`ls_` 메타데이터 매개변수는 다음과 같은 용도로 사용합니다.

- 제공자와 모델 이름을 식별해 사용자 지정 모델이나 셀프 호스팅 모델의 **자동 비용 추적 활성화**.
- 실험 비교를 위해 temperature, 최대 토큰 수 및 기타 매개변수 같은 **모델 설정 추적**.
- 제공자나 설정을 기준으로 **트레이스 필터링과 분석**
- 사용자 지정 에이전트 계측을 위한 **Trajectory 보기 렌더링 사용자 지정**.
- 각 실행에 사용된 모델 설정을 정확히 기록해 **디버깅 개선**.

## 기본 사용 예

가장 일반적인 사용 사례는 사용자 지정 모델 래퍼에 비용 추적을 활성화하는 것입니다. 이를 위해서는 제공자 이름(`ls_provider`)과 모델 이름(`ls_model_name`)이라는 두 가지 핵심 정보를 제공해야 합니다. 이 둘을 함께 사용해 LangSmith의 가격 데이터베이스와 대조합니다.

=== "Python"

    ```python
    from langsmith import traceable

    @traceable(
        run_type="llm",
        metadata={
            "ls_provider": "my_provider",
            "ls_model_name": "my_custom_model"
        }
    )
    def my_custom_llm(prompt: str):
        return call_custom_api(prompt)
    ```

이 최소한의 설정으로 LangSmith에 어떤 모델을 사용하는지 알려 줍니다. 모델이 가격 데이터베이스에 있거나 [사용자 지정 가격을 설정](cost-tracking.md#llm-calls-automatically-track-costs-based-on-token-counts)했다면 비용이 자동으로 계산됩니다.

더 포괄적으로 추적하려면 설정 매개변수를 추가로 포함할 수 있습니다. 이는 [실험을 실행](evaluation-quickstart.md)하거나 여러 모델 설정을 비교할 때 특히 유용합니다.

=== "Python"

    ```python
    @traceable(
        run_type="llm",
        metadata={
            "ls_provider": "openai",
            "ls_model_name": "gpt-6.1-sol",
            "ls_temperature": 0.7,
            "ls_max_tokens": 4096,
            "ls_stop": ["END"],
            "ls_invocation_params": {
                "top_p": 0.9,
                "frequency_penalty": 0.5
            }
        }
    )
    def my_configured_llm(messages: list):
        return call_llm(messages)
    ```

이렇게 설정하면 나중에 temperature로 트레이스를 필터링하거나, 최대 토큰 설정이 다른 실행을 비교하거나, 어떤 설정 매개변수가 가장 좋은 결과를 내는지 분석할 수 있습니다. 비용 추적에 필요한 `ls_provider`와 `ls_model_name` 쌍을 제외하면 이 매개변수는 모두 선택 사항입니다.

## 전체 매개변수

### 사용자가 설정할 수 있는 매개변수

| 매개변수 | 타입 | 필수 | 설명 |
|-----------|------|----------|-------------|
| [`ls_provider`](#ls_provider) | `string` | 예* | 비용 추적을 위한 LLM 제공자 이름 |
| [`ls_model_name`](#ls_model_name) | `string` | 예* | 비용 추적을 위한 모델 식별자 |
| [`ls_temperature`](#ls_temperature) | `number` | 아니요 | 사용한 temperature 매개변수 |
| [`ls_max_tokens`](#ls_max_tokens) | `number` | 아니요 | 사용한 최대 토큰 수 매개변수 |
| [`ls_stop`](#ls_stop) | `string[]` | 아니요 | 사용한 중지 시퀀스 |
| [`ls_invocation_params`](#ls_invocation_params) | `object` | 아니요 | 추가 호출 매개변수 |
| [`ls_agent_type`](#ls_agent_type) | `string` | 아니요 | Trajectory 보기에 에이전트 실행이 나타나는 방식을 제어합니다. `"root"`, `"subagent"` 또는 `"middleware"` |
| [`ls_message_view_exclude`](#ls_message_view_exclude) | `boolean` | 아니요 | Trajectory 보기에서 실행을 숨깁니다 |
| [`ls_is_error_interrupt`](#ls_is_error_interrupt) | `boolean` | 아니요 | 사용 중단됨. `true`로 설정하면 오류가 난 실행을 중단된(interrupted) 것으로 표시합니다. 대신 실행의 [`status`](#run-status-cancelled-and-interrupted)를 보내세요 |

\* 비용을 추적하려면 `ls_provider`와 `ls_model_name`을 함께 제공해야 합니다

### 시스템이 생성하는 매개변수

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| [`ls_run_depth`](#ls_run_depth) | `integer` | 트레이스 트리에서의 깊이(0=루트, 1=자식 등). 자동으로 계산됩니다 |
| [`ls_method`](#ls_method) | `string` | 사용한 추적 방법(예: "traceable"). SDK가 설정합니다 |

### 실험 매개변수

| 매개변수 | 타입 | 설명 |
|-----------|------|-------------|
| [`ls_example_*`](#ls_example_) | `any` | `ls_example_` 접두사가 붙은 예제 메타데이터. 실험 중에 추가됩니다 |
| [`ls_experiment_id`](#ls_experiment_id) | `string` (UUID) | 고유한 실험 식별자. 실험 중에 추가됩니다 |

## 매개변수 상세

### `ls_provider`

- **타입:** `string`
- **필수:** 예([`ls_model_name`](#ls_model_name)과 함께)

**하는 일:**
LLM 제공자를 식별합니다. `ls_model_name`과 함께 사용하면 [LangSmith의 모델 가격 데이터베이스](https://smith.langchain.com/settings/workspaces/models)와 대조해 비용을 자동으로 계산할 수 있습니다.

**일반적인 값:**

- `"openai"`
- `"anthropic"`
- `"azure"`
- `"bedrock"`
- `"google_vertexai"`
- `"google_genai"`
- `"fireworks"`
- `"mistral"`
- `"groq"`
- 또는 임의의 사용자 지정 문자열

**사용 시점:**
사용자 지정 모델 래퍼나 셀프 호스팅 모델에서 [자동 비용 추적](cost-tracking.md)을 원할 때.

**예:**

```python
@traceable(
    run_type="llm",
    metadata={
        "ls_provider": "openai",
        "ls_model_name": "gpt-6.1-sol"
    }
)
def my_llm_call(prompt: str):
    return call_api(prompt)
```

**관계:**

- 비용 추적이 동작하려면 [`ls_model_name`](#ls_model_name)이 **필요합니다**.
- 토큰 사용량 데이터와 함께 비용을 계산합니다.

### `ls_model_name`

- **타입:** `string`
- **필수:** 예(`ls_provider`와 함께)

**하는 일:**
특정 모델을 식별합니다. `ls_provider`와 함께 가격 데이터베이스와 대조해 비용을 자동으로 계산합니다.

**일반적인 값:**

- OpenAI: `"gpt-6.1-sol"`, `"gpt-5.4-mini"`
- Anthropic: `"claude-sonnet-5-5"`, `"claude-opus-4-8"`
- 사용자 지정: 임의의 모델 식별자

**사용 시점:**
자동 [비용 추적](cost-tracking.md)과 [UI](https://smith.langchain.com)에서의 모델 식별을 원할 때.

**예:**

```python
@traceable(
    run_type="llm",
    metadata={
        "ls_provider": "anthropic",
        "ls_model_name": "claude-sonnet-5-5"
    }
)
def my_claude_call(messages: list):
    return call_claude(messages)
```

**관계:**

- 비용 추적이 동작하려면 [`ls_provider`](#ls_provider)가 **필요합니다**.
- 토큰 사용량 데이터와 함께 비용을 계산합니다.

### `ls_temperature`

- **타입:** `number`(null 허용)
- **필수:** 아니요

**하는 일:**
사용한 temperature 설정을 기록합니다. 추적 용도일 뿐이며 LangSmith의 동작에는 영향을 주지 않습니다.

**사용 시점:**
실험이나 디버깅을 위해 모델 설정을 추적하고 싶을 때.

**예:**

```python
metadata={
    "ls_provider": "openai",
    "ls_model_name": "gpt-6.1-sol",
    "ls_temperature": 0.7
}
```

**관계:**

- 독립적이며 추적 용도로만 사용됩니다.
- 실험을 비교할 때 다른 설정 매개변수와 함께 사용하면 유용합니다.

### `ls_max_tokens`

- **타입:** `number`(null 허용)
- **필수:** 아니요

**하는 일:**
사용한 최대 토큰 수 설정을 기록합니다. 추적 용도일 뿐이며 LangSmith의 동작에는 영향을 주지 않습니다.

**사용 시점:**
실험이나 디버깅을 위해 모델 설정을 추적하고 싶을 때.

**예:**

```python
metadata={
    "ls_provider": "openai",
    "ls_model_name": "gpt-6.1-sol",
    "ls_max_tokens": 4096
}
```

**관계:**

- 독립적이며 추적 용도로만 사용됩니다.
- 실제 토큰 사용량과 함께 비용을 분석할 때 유용합니다.

### `ls_stop`

- **타입:** `string[]`(null 허용)
- **필수:** 아니요

**하는 일:**
사용한 중지 시퀀스를 기록합니다. 추적 용도일 뿐이며 LangSmith의 동작에는 영향을 주지 않습니다.

**사용 시점:**
실험이나 디버깅을 위해 모델 설정을 추적하고 싶을 때.

**예:**

```python
metadata={
    "ls_provider": "openai",
    "ls_model_name": "gpt-6.1-sol",
    "ls_stop": ["END", "STOP", "\n\n"]
}
```

**관계:**

- 독립적이며 추적 용도로만 사용됩니다.

### `ls_invocation_params`

- **타입:** `object`(임의의 키-값 쌍)
- **필수:** 아니요

**하는 일:**
특정 `ls_` 매개변수에 해당하지 않는 추가 모델 매개변수를 저장합니다. 제공자별 설정을 포함할 수 있습니다.

**일반적인 매개변수:**
`top_p`, `frequency_penalty`, `presence_penalty`, `top_k`, `seed` 또는 임의의 사용자 지정 매개변수

**사용 시점:**
표준 매개변수 외의 추가 설정을 추적해야 할 때.

**예:**

```python
metadata={
    "ls_provider": "openai",
    "ls_model_name": "gpt-6.1-sol",
    "ls_invocation_params": {
        "top_p": 0.9,
        "frequency_penalty": 0.5,
        "presence_penalty": 0.3,
        "seed": 12345
    }
}
```

**관계:**

- 독립적이며 임의의 설정을 저장합니다.

### `ls_agent_type`

- **타입:** `"root" | "subagent" | "middleware"`
- **필수:** 아니요

**하는 일:**
사용자 지정 에이전트형 실행의 메시지가 [Trajectory 보기](view-traces.md#trajectory-view)에 나타나는 방식을 제어합니다.

최신 버전의 LangSmith SDK가 제공하는 추적 래퍼 통합은 필요할 때 이 메타데이터를 자동으로 설정합니다. 사용자 지정 계측에서는 에이전트나 미들웨어 단계를 나타내는 실행에 이 키를 설정하세요.

**값:**

- `"root"`: 이 실행의 메시지가 주 Trajectory 보기에 나타납니다.
- `"subagent"`: 이 실행의 메시지가 주 대화와 분리된 별도 스레드에 나타납니다.
- `"middleware"`: 이 실행의 메시지가 Trajectory 보기에서 숨겨집니다.

**사용 시점:**
사용자 지정 에이전트 계측을 만들면서 Trajectory 보기가 루트 에이전트, 서브에이전트, 미들웨어를 구분하기를 원할 때.

자세한 내용은 [Trajectory 보기 사용자 지정하기](view-traces.md#customize-the-trajectory-view)를 참고하세요.

**관계:**

- 모델 식별 및 비용 추적 메타데이터와는 독립적입니다.
- 에이전트 트레이스에서 실행이 맡는 역할을 식별해 트레이스의 부모-자식 구조를 보완합니다.

### `ls_message_view_exclude`

- **타입:** `boolean`(존재 여부 기준)
- **필수:** 아니요

**하는 일:**
[Trajectory 보기](view-traces.md#trajectory-view)에서 실행을 숨깁니다. 제외된 실행도 일반 트레이스 보기, 실행 탐색기, 지표에는 계속 나타납니다.

필터는 참/거짓 여부가 아니라 **키의 존재 여부**를 확인합니다. `{LS_MESSAGE_VIEW_EXCLUDE: False}`도 실행을 제외합니다. 실행을 포함하려면 키를 아예 생략하세요.

**상수 임포트하기:**
이 키는 `langsmith`(Python 및 JS)에서 `LS_MESSAGE_VIEW_EXCLUDE` 상수로 내보내며, 값은 문자열 `"ls_message_view_exclude"`입니다. 오타를 피하려면 상수를 사용하는 것이 좋지만 문자열 리터럴도 동작합니다.

**사용 시점:**
분류 호출, 임베딩 조회, 안전 필터, 라우팅/가드레일 결정처럼 대화의 턴이 아닌 LLM 하위 스팬으로, LangSmith의 다른 곳에서는 계속 보고 싶지만 대화 기록을 어지럽히고 싶지 않은 경우.

**예:**

```python
from langsmith import LS_MESSAGE_VIEW_EXCLUDE, traceable

@traceable(run_type="llm", metadata={LS_MESSAGE_VIEW_EXCLUDE: True})
def classify_intent(query: str) -> str:
    return llm.predict(f"Classify: {query}")
```

Python과 JS 환경(`@traceable`, `trace`, `wrap_openai`, `RunnableConfig`, `wrapAISDK`, `RunTree.createChild`)의 추가 코드 예제는 [Trajectory 보기에서 실행 제외하기](trajectory-view-integrations.md#exclude-runs-from-the-trajectory-view)를 참고하세요.

**관계:**

- 모델 식별 및 비용 추적 메타데이터와는 독립적입니다.
- 실행을 완전히 숨기지 않고 역할에 따라 메시지를 배치하는 [`ls_agent_type`](#ls_agent_type)을 보완합니다.

### `ls_is_error_interrupt`

!!! warning

    **사용 중단됨.** `ls_is_error_interrupt`는 하위 호환성을 위해 유지되며, LangSmith는 이를 제거할 계획입니다. 대신 실행의 `status`를 `cancelled` 또는 `interrupted`로 명시해 보내세요. [실행 상태: cancelled와 interrupted](#run-status-cancelled-and-interrupted)를 참고하세요.

- **타입:** `boolean`
- **필수:** 아니요

**하는 일:**
오류로 끝난 실행에 `true`로 설정하면 LangSmith가 실행 상태를 `error` 대신 `interrupted`로 저장합니다. 오류가 없는 실행에는 효과가 없습니다.

**사용 시점:**
기존 계측이 계속 동작하게 할 때만 사용합니다. 이 플래그로는 일시 정지와 중지를 구분할 수 없으므로, 새 계측에서는 다음과 같이 하세요.

- 사용자 중지처럼 실행을 의도적으로 멈췄다면 `cancelled`를 보냅니다.
- 휴먼 인 더 루프 일시 정지처럼 입력을 기다리며 실행이 멈춰 있다면 `interrupted`를 보냅니다.

**예:**

```python
metadata={
    "ls_is_error_interrupt": True
}
```

**관계:**

- 오류가 포함된 실행에만 영향을 줍니다.
- 명시적인 `cancelled` 또는 `interrupted` 상태가 이 플래그보다 우선합니다.
- 모델 식별 및 비용 추적 메타데이터와는 독립적입니다.

### `ls_run_depth`

- **타입:** `integer`
- **설정 주체:** LangSmith 백엔드(자동)
- **재정의할 수 없음**

**하는 일:**
트레이스 트리에서의 깊이를 나타냅니다.

- `0` = 루트 실행(최상위)
- `1` = 직계 자식
- `2` = 손자
- 등

**사용되는 시점:**
트레이스 수집 중에 자동으로 계산됩니다. 필터링(예: "루트 실행만 표시")과 UI 시각화에 사용됩니다.

**쿼리 예:**

```
metadata_key = 'ls_run_depth' AND metadata_value = 0
```

**관계:**

- 트레이스의 부모-자식 구조로 결정됩니다.
- 직접 설정할 수 없습니다.

### `ls_method`

- **타입:** `string`
- **설정 주체:** SDK(자동)

**하는 일:**
트레이스를 만든 SDK 메서드를 나타냅니다(보통 `@traceable` 데코레이터의 경우 `"traceable"`).

**사용되는 시점:**
추적 SDK가 자동으로 설정합니다. 디버깅과 분석에 사용됩니다.

**관계:**

- 트레이스가 만들어진 방식에 따라 SDK가 설정합니다.
- 직접 설정할 수 없습니다.

### `ls_example_*`

- **타입:** Any(예제 메타데이터에 따라 다름)
- **패턴:** `ls_example_{original_key}`
- **설정 주체:** LangSmith 실험 시스템(자동)

**하는 일:**
[데이터셋에서 실험](evaluation-quickstart.md)을 실행하면 예제의 메타데이터에 `ls_example_` 접두사가 자동으로 붙어 트레이스에 추가됩니다.

**특수 매개변수:**

- `ls_example_dataset_split`: 데이터셋 분할(예: "train", "test", "validation")

**사용되는 시점:**
데이터셋 실험 중. 예제의 특성을 기준으로 필터링하거나 그룹화할 수 있습니다.

**예:**
예제의 메타데이터가 `{"category": "technical", "difficulty": "hard"}`이면 트레이스에는 다음이 추가됩니다.

```json
{
  "metadata": {
    "ls_example_category": "technical",
    "ls_example_difficulty": "hard",
    "ls_example_dataset_split": "test"
  }
}
```

**관계:**

- 예제 메타데이터에서 자동으로 파생됩니다.
- 트레이스에 직접 설정할 수 없습니다.

### `ls_experiment_id`

- **타입:** `string`(UUID)
- **설정 주체:** LangSmith 실험 시스템(자동)

**하는 일:**
실험 실행의 고유 식별자입니다.

**사용되는 시점:**
[데이터셋에서 실험/평가](evaluation-quickstart.md)를 실행할 때 자동으로 추가됩니다. 같은 실험의 모든 실행을 그룹화하는 데 사용됩니다.

**관계:**

- 실행을 특정 실험에 연결합니다.
- 직접 설정할 수 없습니다.

## 매개변수 관계

### 비용 추적 의존성

LangSmith가 비용을 자동으로 계산하려면 여러 매개변수가 함께 동작해야 합니다. 필요한 것은 다음과 같습니다.

**주요 요구 사항:** [`ls_provider`](#ls_provider) + [`ls_model_name`](#ls_model_name)

- 비용을 자동으로 계산하려면 둘 다 있어야 합니다.
- [`ls_model_name`](#ls_model_name)이 없으면 시스템은 대체 수단으로 [`ls_invocation_params`](#ls_invocation_params)에서 모델 이름을 확인합니다.
- [`ls_provider`](#ls_provider)는 [가격 데이터베이스](https://smith.langchain.com/settings/workspaces/models)의 제공자와 일치해야 합니다(또는 사용자 지정 가격을 사용).

**추가 요구 사항:**

- 실행에 `run_type="llm"`이 있어야 합니다(또는 [임의 비용 추적](cost-tracking.md#other-runs-send-costs)이 활성화되어 있어야 함).
- 트레이스에 [토큰 사용량 데이터](log-llm-trace.md#provide-token-and-cost-information)가 있어야 합니다(prompt_tokens, completion_tokens).
- 모델이 가격 데이터베이스에 있거나 [사용자 지정 가격이 설정](cost-tracking.md#llm-calls-automatically-track-costs-based-on-token-counts)되어 있어야 합니다.

**대체 동작:**
[`ls_model_name`](#ls_model_name)이 메타데이터에 없으면 시스템은 비용 추적을 포기하기 전에 [`ls_invocation_params`](#ls_invocation_params)에서 `"model"` 같은 모델 식별자를 확인합니다.

### 설정 추적 그룹

다음 매개변수는 모델 설정을 추적하는 데 도움이 되지만 LangSmith의 핵심 기능에는 영향을 주지 않습니다.

**선택 사항, 독립적으로 동작:** [`ls_temperature`](#ls_temperature), [`ls_max_tokens`](#ls_max_tokens), [`ls_stop`](#ls_stop)

- 추적과 표시를 위한 것입니다.
- LangSmith의 동작이나 비용 계산에 영향을 주지 않습니다.
- 실험 비교와 디버깅에 유용합니다.

### 실행 상태: cancelled와 interrupted

실행은 기본적으로 `success` 또는 `error`로 끝납니다. 생산자는 종료된 실행에 최상위 `status`를 명시해 보낼 수도 있으며, 이를 통해 LangSmith는 실패가 아닌 두 가지 결과를 구분할 수 있습니다.

| 상태 | 의미 | 예 |
| --- | --- | --- |
| `cancelled` | 실행이 의도적으로 종료되었으며 재개되지 않습니다. | 사용자가 실행을 중지하거나, 더 새로운 메시지가 실행을 대체하거나, 롤백으로 실행이 폐기됩니다. |
| `interrupted` | 실행이 입력을 기다리며 일시 정지되었고 재개될 것으로 예상됩니다. | 휴먼 인 더 루프 일시 정지 또는 LangGraph `interrupt()`. |

예상된 것으로 표시되지 않은 타임아웃, 종료, 취소는 `error`로 유지됩니다. LangSmith는 `success`, `error`, `cancelled`, `interrupted`를 받아들이며(대소문자 구분 없음) 다른 값은 무시합니다. 클라이언트가 보낸 상태는 실행이 끝난 뒤에만 적용되며, 아직 실행 중이면 `pending`으로 유지됩니다. `cancelled`나 `interrupted` 실행은 오류로 집계되지 않으므로 오류율 [알림](alerts.md)을 발생시키지 않으며 [트레이스 필터](filter-traces.md)의 `status:error`와도 일치하지 않습니다.

!!! note

    명시적인 `status`를 보내려면 다음 버전 이상이 필요합니다.

    - Python용 `langsmith`: 0.16.3.
    - JavaScript용 `langsmith`: 0.14.1.
    - `langchain-core`: 1.9.1. `langsmith` 0.16.3 이상과 함께 사용해야 합니다.
    - `@langchain/core`: 1.5.4.
    - `@langchain/langgraph`: LangGraph 인터럽트를 `interrupted`로 보고하려면 1.8.1.
    - 셀프 호스팅 LangSmith: 상태를 저장하려면 v0.19 이상. 그 이전 버전은 상태를 무시하고 오류에서 상태를 유추합니다.

    이전 버전의 LangChain 트레이서는 상태를 무시하고 계속 `error`로 보고합니다. 이전 버전의 `langsmith` SDK는 `RunTree.end`에서 `status` 인수를 받지 않습니다. 사용 중단된 플래그와 오류 텍스트 일치 검사가 제거될 때까지, LangSmith는 오류가 있고 `ls_is_error_interrupt: true`인 실행을 계속 `interrupted`로 표시하며, 클라이언트가 상태를 보내지 않으면 오류 텍스트에서 `GraphInterrupt`를 찾는 방식으로 대체합니다.

상태를 보내려면 다음과 같이 합니다.

=== "Python"

    ```python
    from langsmith import RunTree

    run = RunTree(name="my_run", run_type="chain", inputs={"question": "..."})
    run.post()
    # The user stopped the run.
    run.end(error="Stopped by user", status="cancelled")
    # Or: the run is waiting for human input.
    # run.end(error="Waiting for approval", status="interrupted")
    run.patch()
    ```

LangChain이나 LangGraph를 사용하면 트레이서가 상태를 대신 보냅니다.

- LangGraph.js `interrupt()`가 발생시킨 `GraphInterrupt`는 `interrupted`로 전송됩니다.
- 중지를 `cancelled`로 표시하려면 `ExpectedCancellation` 마커로 취소하세요. Python에서는 취소 메시지로 전달합니다. `task.cancel(msg=ExpectedCancellation("user interrupt"))`. JavaScript에서는 중단 이유로 전달합니다. `controller.abort(new ExpectedCancellation("user interrupt"))`. `langchain_core.exceptions`(Python) 또는 `@langchain/core/errors`(JavaScript)에서 임포트합니다.

[OpenTelemetry](trace-with-opentelemetry.md)에서는 `langsmith.metadata.ls_run_status` 스팬 어트리뷰트를 `cancelled` 또는 `interrupted`로 설정하세요.

### Invocation params의 특수한 경우

`ls_invocation_params` 매개변수는 추적 필드이자 대체 수단이라는 두 가지 역할을 합니다.

**[`ls_invocation_params`](#ls_invocation_params)**: 부분적으로 독립적이며 대체 역할이 있음

- 주로 추적을 위한 임의의 설정을 저장합니다.
- [`ls_model_name`](#ls_model_name)이 없을 때 비용 추적의 **대체 수단으로 사용될 수 있습니다**.
- [`ls_model_name`](#ls_model_name)이 있으면 비용 계산에 직접 영향을 주지 않습니다.

### 시스템 매개변수

다음 매개변수는 LangSmith가 자동으로 생성하며 직접 설정할 수 없습니다.

**사용자가 설정할 수 없음:** [`ls_run_depth`](#ls_run_depth), [`ls_method`](#ls_method), [`ls_example_*`](#ls_example_), [`ls_experiment_id`](#ls_experiment_id)

- 시스템이 자동으로 설정합니다.
- 필터링, 분석, 시스템 추적에 사용됩니다.

## 메타데이터 매개변수로 트레이스 필터링하기

트레이스에 `ls_` 메타데이터 매개변수를 추가하고 나면 이를 사용해 [API](https://docs.langchain.com/langsmith/smith-api/run/query-runs)로 프로그래밍 방식으로, 또는 [LangSmith UI](https://smith.langchain.com)에서 대화형으로 트레이스를 필터링하고 검색할 수 있습니다. 이를 통해 모델, 제공자, 설정, 트레이스 깊이로 트레이스를 좁힐 수 있습니다.

### API 사용하기

[`Client`](https://reference.langchain.com/python/langsmith/client/Client) 클래스의 `client.runs.query()` 메서드를 사용해 메타데이터 값을 기준으로 트레이스를 쿼리합니다. [에이전트 환경을 확인](resolve-an-agent.md)하고 반환된 `session_id`를 `project_ids`에 전달하세요. `min_start_time`을 전달하지 않으면 쿼리는 지난 1일을 조회합니다. [필터 구문](trace-query-syntax.md)은 동등 비교, 크기 비교, 논리 연산자를 지원합니다. 더 많은 예제는 [SDK로 트레이스 쿼리하기](export-traces.md)를 참고하세요.

!!! note

    에이전트 환경을 확인하려면 최신 SDK와 LangSmith 버전이 필요하며, BYOC 데이터 플레인에서는 사용할 수 없습니다. 요건과 BYOC용 대안은 [에이전트 환경 확인하기](resolve-an-agent.md)를 참고하세요.

=== "Python"

    ```python
    import asyncio
    from datetime import datetime, timedelta, timezone

    from langsmith import Client, agent_address

    async def main():
        client = Client()
        # Replace with your agent ID and environment
        project = await client.sessions.resolve(**agent_address("support-agent", "production"))
        since = datetime.now(timezone.utc) - timedelta(days=7)

        async def query(filter: str):
            return [
                run
                async for run in client.runs.query(
                    project_ids=[project.session_id], min_start_time=since, filter=filter
                )
            ]

        # Filter runs by provider
        runs = await query('metadata.ls_provider:openai')

        # Filter by specific model
        runs = await query('metadata.ls_model_name:gpt-6.1-sol')

        # Filter root runs only (top-level traces)
        runs = await query('metadata.ls_run_depth:0')

        # Filter by temperature threshold
        runs = await query('metadata.ls_temperature:>0.5')

    asyncio.run(main())
    ```

다음 예제는 일반적인 필터링 패턴을 보여 줍니다.

- **제공자나 모델로 필터링**해 특정 모델의 사용 패턴이나 비용을 분석합니다
- **실행 깊이로 필터링**해 루트 트레이스(깊이 0)만, 또는 특정 중첩 수준의 자식 실행만 가져옵니다
- **설정으로 필터링**해 temperature, 최대 토큰 수, 기타 설정이 다른 실험을 비교합니다

### UI 사용하기

[LangSmith UI](https://smith.langchain.com)에서 필터/검색 표시줄에 [필터 구문](trace-query-syntax.md)을 사용합니다.

```
metadata_key = 'ls_provider' AND metadata_value = 'openai'
metadata_key = 'ls_model_name' AND metadata_value = 'gpt-6.1-sol'
metadata_key = 'ls_run_depth' AND metadata_value = 0
```

## 관련 문서

- [비용 추적 안내](cost-tracking.md): LangSmith에서 LLM 비용을 추적하고 분석하는 방법을 알아봅니다.
- [LLM 트레이스 기록하기](log-llm-trace.md): 토큰을 올바르게 추적하면서 LLM 호출을 기록하기 위한 형식 요구 사항.
- [트레이스 쿼리 구문](trace-query-syntax.md): 트레이스 필터링과 검색에 대한 전체 레퍼런스.
- [평가 빠른 시작](evaluation-quickstart.md): 데이터셋에서 실험을 실행해 모델 설정을 비교합니다.
- [메타데이터와 태그 추가하기](add-metadata-tags.md): 트레이스에 메타데이터를 추가하는 일반 안내.
- [트레이스 필터링하기(ClickHouse)](filter-traces-in-application.md): 코드에서 프로그래밍 방식으로 트레이스를 필터링합니다.
