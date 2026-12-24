<!-- 원문: https://deepeval.com/docs/evaluation-prompts | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트

`deepeval`에서는 프롬프트를 테스트 실행과 연결해 평가할 수 있습니다. `deepeval`의 `Prompt`에는 생성에 사용하는 프롬프트 템플릿과 모델 매개변수가 들어 있습니다. `Prompt`를 테스트 실행에 연결하면 지표 점수를 특정 프롬프트에 귀속시킬 수 있으므로, LLM 애플리케이션을 위한 지표 기반 프롬프트 선택과 최적화가 가능해집니다.

## 빠른 요약

프롬프트를 **종단 간**으로 평가할 수 있습니다. 종단 간 테스트의 지표 점수는 최종 출력에 대해 계산되므로, [종단 간 테스트](#end-to-end)는 전체 LLM 애플리케이션에 대한 프롬프트의 영향을 평가하려는 경우에 유용합니다.

## 프롬프트 평가하기

### 종단 간

Python에서 `evaluate` 함수를, CI/CD 파이프라인에서 `assert_test`를 실행해 프롬프트를 종단 간으로 평가할 수 있습니다.

<!-- -->

=== "In Python"

    종단 간 평가 중에 프롬프트를 평가하려면 테스트 케이스와 지표를 `evaluate` 함수에 전달하고, 임의의 문자열 키로 `hyperparameters` 딕셔너리에 프롬프트 객체를 포함하세요.

    ```python title="main.py"
    from somewhere import your_llm_app
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.prompt import Prompt, PromptMessage
    from deepeval.test_case import LLMTestCase
    from deepeval import evaluate

    prompt = Prompt(
        alias="First Prompt",
        messages_template=[PromptMessage(role="system", content="You are a helpful assistant.")]
    )

    input = "What is the capital of France?"
    actual_output = your_llm_app(input, prompt.messages_template)

    evaluate(
        test_cases=[LLMTestCase(input=input, actual_output=actual_output)],
        metrics=[AnswerRelevancyMetric()],
        hyperparameters={"prompt": prompt}
    )
    ```

    !!! tip "Tip"
        LLM 애플리케이션이 여러 프롬프트를 사용한다면 `hyperparameters` 딕셔너리에 여러 프롬프트를 기록할 수 있습니다.

        ```python
        evaluate(..., hyperparameters={"prompt_1": prompt_1, "prompt_2": prompt_2})
        ```

=== "In CI/CD"

    CI/CD 파이프라인의 종단 간 평가 중에 프롬프트를 평가하려면 테스트 케이스와 지표로 `assert_test` 함수를 사용하고, hyperparameters 딕셔너리에 프롬프트 객체를 포함하세요.

    ```python title="main.py"
    import pytest

    from somewhere import your_llm_app
    from deepeval.metrics import AnswerRelevancyMetric
    from deepeval.prompt import Prompt, PromptMessage
    from deepeval.test_case import LLMTestCase
    from deepeval import assert_test

    prompt = Prompt(
        alias="First Prompt",
        messages_template=[PromptMessage(role="system", content="You are a helpful assistant.")]
    )

    def test_llm_app():
        input = "What is the capital of France?"
        actual_output = your_llm_app(input, prompt.messages_template)
        test_case = LLMTestCase(input=input, actual_output=actual_output)
        assert_test(test_case=test_case, metrics=[AnswerRelevancyMetric()])

    @deepeval.log_hyperparameters
    def hyperparameters():
        return {"prompt": prompt}
    ```

    !!! tip "Tip"
        LLM 애플리케이션이 여러 프롬프트를 사용한다면 `hyperparameters` 딕셔너리에 여러 프롬프트를 기록할 수 있습니다.

        ```python
        @deepeval.log_hyperparameters
        def hyperparameters():
            return {"prompt_1": prompt_1, "prompt_2": prompt_2}
        ```

<!-- -->

??? note "✅ 성공하면 CLI에 아래와 같은 확인 로그가 표시됩니다."

    ```bash
    ✓ Prompts Logged

    ╭─ Message Prompt (v00.00.20) ──────────────────────────────╮
    │                                                           │
    │  type: messages                                           │
    │  output_type: OutputType.SCHEMA                           │
    │  interpolation_type: PromptInterpolationType.FSTRING      │
    │                                                           │
    │  Model Settings:                                          │
    │    – provider: OPEN_AI                                    │
    │    – name: gpt-4o                                         │
    │    – temperature: 0.7                                     │
    │    – max_tokens: None                                     │
    │    – top_p: None                                          │
    │    – frequency_penalty: None                              │
    │    – presence_penalty: None                               │
    │    – stop_sequence: None                                  │
    │    – reasoning_effort: None                               │
    │    – verbosity: LOW                                       │
    │                                                           │
    ╰───────────────────────────────────────────────────────────╯
    ```

지표 점수를 바탕으로 여러 프롬프트를 반복 개선해 성능이 가장 좋은 버전을 찾고 LLM 애플리케이션을 최적화할 수 있습니다.

### 아레나

`ArenaGEval`을 사용해 프롬프트를 나란히 평가하고, 주어진 기준에 대해 성능이 가장 좋은 프롬프트를 고를 수도 있습니다. 각 `Contestant`의 `hyperparameters` 필드에 프롬프트를 포함하기만 하면 됩니다.

```python title="main.py"
from deepeval.test_case import ArenaTestCase, LLMTestCase, SingleTurnParams, Contestant
from deepeval.metrics import ArenaGEval
from deepeval.prompt import Prompt
from deepeval import compare

prompt_1 = Prompt(alias="First Prompt", text_template="You are a helpful assistant.")
prompt_2 = Prompt(alias="Second Prompt", text_template="You are a helpful assistant.")

test_case = ArenaTestCase(
    contestants=[
        Contestant(
            name="Version 1",
            hyperparameters={"prompt": prompt_1},
            test_case=LLMTestCase(input='Who wrote the novel "1984"?', actual_output="George Orwell"),
        ),
        Contestant(
            name="Version 2",
            hyperparameters={"prompt": prompt_2},
            test_case=LLMTestCase(input='Who wrote the novel "1984"?', actual_output='"1984" was written by George Orwell.'),
        ),
    ]
)

arena_geval = ArenaGEval(
    name="Friendly",
    criteria="Choose the winner of the more friendly contestant based on the input and actual output",
    evaluation_params=[
        SingleTurnParams.INPUT,
        SingleTurnParams.ACTUAL_OUTPUT,
    ]
)

compare(test_cases=[test_case], metric=arena_geval)
```

## 프롬프트 만들기

### 프롬프트 불러오기

<!-- -->

=== "Confident AI"

    ```python title="main.py"
    from deepeval.prompt import Prompt

    prompt = Prompt(alias="First Prompt")
    prompt.pull(version="00.00.01")
    ```

=== "From JSON"

    `.json` 파일에서 프롬프트를 불러올 때 별칭을 지정하지 않으면 파일 이름이 자동으로 별칭이 됩니다.

    ```python title="main.py"
    from deepeval.prompt import Prompt

    prompt = Prompt()
    prompt.load(file_path="example.json")
    ```

    ??? note "클릭하여 example.json 보기"

        ```json title="example.json"
        {
          "messages": [
            {
              "role": "system",
              "content": "You are a helpful assistant."
            }
          ]
        }
        ```

=== "From TXT"

    `.txt` 파일에서 프롬프트를 불러올 때 별칭을 지정하지 않으면 파일 이름이 자동으로 별칭이 됩니다.

    ```python title="main.py"
    from deepeval.prompt import Prompt

    prompt = Prompt()
    prompt.load(file_path="example.txt")
    ```

    ??? note "클릭하여 example.txt 보기"

        ```txt title="example.txt"
        You are a helpful assistant.
        ```

<!-- -->

!!! caution "Caution"
    프롬프트를 평가할 때는 종단 간 평가를 위해 `hyperparameters` 딕셔너리에 프롬프트를 전달하기 전에 `load`나 `pull`을 호출해야 합니다.

### 처음부터 만들기

`alias`로 `Prompt` 객체를 인스턴스화해 코드에서 프롬프트를 만들 수 있습니다. 메시지 기반 프롬프트에는 메시지의 리스트를, 텍스트 기반 프롬프트에는 텍스트 문자열을 제공하세요.

<!-- -->

=== "Messages"

    ```python title="main.py"
    from deepeval.prompt import Prompt, PromptMessage

    prompt = Prompt(
        alias="First Prompt",
        messages_template=[PromptMessage(role="system", content="You are helpful assistant.")]
    )
    ```

=== "Text"

    ```python title="main.py"
    from deepeval.prompt import Prompt

    prompt = Prompt(
        alias="First Prompt",
        text_template="You are helpful assistant."
    )
    ```

<!-- -->

## 추가 어트리뷰트

프롬프트 템플릿 외에도 모델 설정과 출력 설정을 `Prompt`와 연결할 수 있습니다.

### 모델 설정

모델 설정에는 모델 공급자와 이름, 그리고 온도 같은 생성 매개변수가 포함됩니다.

```python title="main.py"
from deepeval.prompt import Prompt, ModelSettings, ModelProvider

model_settings=ModelSettings(
    provider=ModelProvider.OPEN_AI,
    name="gpt-3.5-turbo",
    max_tokens=100,
    temperature=0.7
)
prompt = Prompt(..., model_settings=model_settings)
```

프롬프트에 다음 **아홉 가지** 모델 설정을 구성할 수 있습니다.

- `provider`: 생성에 사용할 모델 공급자를 지정하는 `ModelProvider` 열거형입니다.
- `name`: 생성에 사용할 모델 이름을 지정하는 문자열입니다.
- `temperature`: 생성된 응답의 무작위성을 지정하는 0.0에서 2.0 사이의 float입니다.
- `top_p`: 핵 샘플링(nucleus sampling) 매개변수를 지정하는 0.0에서 1.0 사이의 float입니다.
- `frequency_penalty`: 빈도 페널티를 지정하는 -2.0에서 2.0 사이의 float입니다.
- `presence_penalty`: 존재 페널티를 지정하는 -2.0에서 2.0 사이의 float입니다.
- `max_tokens`: 생성할 최대 토큰 수를 지정하는 정수입니다.
- `verbosity`: 응답의 상세 수준을 지정하는 `Verbosity` 열거형입니다.
- `reasoning_effort`: 추론 모델의 사고 깊이를 지정하는 `ReasoningEffort` 열거형입니다.
- `stop_sequences`: 사용자 지정 중지 토큰을 지정하는 문자열의 리스트입니다.

### 출력 설정

출력 설정에는 출력 유형이 포함되며, 출력 유형이 `OutputType.SCHEMA`이면 선택적으로 출력 스키마도 포함됩니다.

```python title="main.py"
from deepeval.prompt import OutputType
from pydantic import BaseModel
...

class Output(BaseModel):
    name: str
    age: int
    city: str

prompt = Prompt(..., output_type=OutputType.SCHEMA, output_schema=Output)
```

프롬프트에 연결할 수 있는 출력 설정은 **2개**입니다.

- `output_type`: 생성에 사용할 모델을 지정하는 문자열입니다.
- `output_schema`: `output_type`이 `OutputType.SCHEMA`인 경우 출력의 `BaseModel` 타입 스키마입니다.

### 도구

프롬프트의 도구는 에이전트가 접근할 수 있는 도구를 지정하는 데 사용합니다. 모든 도구는 이름으로 식별되므로 이름이 고유해야 합니다.

```python
from deepeval.prompt import Prompt, Tool
from deepeval.prompt.api import ToolMode
from pydantic import BaseModel

class ToolInputSchema(BaseModel):
    result: str
    confidence: float

prompt = Prompt(alias="YOUR-PROMPT-ALIAS")
tool = Tool(
    name="ExploreTool",
    description="Tool used for browsing the internet",
    mode=ToolMode.STRICT,
    structured_schema=ToolInputSchema,
)

prompt.push(
    text="This is a prompt with a tool",
    tools=[tool]
)

# You can also update an existing tool by using the new tool in the push / update method:
tool2 = Tool(
    name="ExploreTool", # Must have the same name to update a tool
    description="Tool used for browsing the internet",
    mode=ToolMode.ALLOW_ADDITIONAL,
    structured_schema=ToolInputSchema,
)

prompt.update(
    tools=[tool2]
)
```

## 자주 묻는 질문

??? question "지표 점수를 특정 프롬프트에 귀속시키려면 어떻게 하나요?"
    종단 간 평가를 위해 `evaluate()`의 `hyperparameters` 딕셔너리에 `Prompt` 객체를 전달하세요. 그러면 `deepeval`이 각 테스트 실행의 점수를 그 프롬프트에 연결하므로 가장 좋은 프롬프트를 고를 수 있습니다.

??? question "여러 프롬프트를 한꺼번에 평가할 수 있나요?"
    네. `hyperparameters={"prompt_1": prompt_1, "prompt_2": prompt_2}`처럼 서로 다른 키로 여러 프롬프트를 기록할 수 있으며, 이는 앱이 여러 프롬프트를 연쇄할 때 흔히 사용합니다.

??? question "프롬프트를 어디에서 불러올 수 있나요?"
    코드에서 처음부터 `Prompt`를 만들거나, 로컬 `.json` 또는 `.txt` 파일에서 불러오거나, Confident AI에서 특정 버전을 `pull()`할 수 있습니다. 평가에 프롬프트를 사용하기 전에 `load()`나 `pull()`을 호출해야 합니다.

??? question "프롬프트에 템플릿 텍스트 외의 것도 저장할 수 있나요?"
    네. `Prompt`에는 (온도와 모델 이름 같은) 모델 설정, 출력 설정, 에이전트가 접근할 수 있는 `Tool`의 리스트를 담을 수 있으므로, 전체 생성 구성이 템플릿과 함께 버전 관리됩니다.
