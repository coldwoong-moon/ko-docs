<!-- 원문: https://deepeval.com/docs/red-teaming-model-callback | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레드 티밍을 위한 모델 콜백

`deepeval`의 모델 콜백은 문자열이나 `DeepEvalBaseLLM`의 인스턴스일 수도 있고, 레드 티밍하는 대상 LLM 시스템을 감싸는 콜백 함수일 수도 있습니다. 다만 `deepeval`이 생성한 적대적 입력으로 LLM 시스템을 공격하기 위해 레드 티밍 시점에 모델 콜백을 호출하므로, 올바르게 정의하는 것이 필수적입니다.

문자열이나 `DeepEvalBaseLLM`의 인스턴스를 전달하려면 다음과 같이 모델 콜백을 전달할 수 있습니다.

<!-- -->

=== "String"

    ```python
    ...
    red_team(
        attacks=[...],
        vulnerabilities=[...],
        model_callback="openai/gpt-5.2",
    )
    ```

    문자열의 경우 공급자 접두사를 `/`로 구분하여 모델을 전달할 수 있습니다. 예: `google/gemini-2.5-flash`. `deepeval`이 지원하는 공급자는 `openai`, `anthropic`, `google`, `xai`, `moonshotai`, `deepseek`, `ollama`입니다.

=== "DeepEval model"

    ```python
    from deepeval.models import AzureOpenAIModel

    model = AzureOpenAIModel(...)

    red_team(
        attacks=[...],
        vulnerabilities=[...],
        model_callback=model,
    )
    ```

    `deepeval`에서는 `DeepEvalBaseLLM`을 상속하고 [사용자 지정 LLM 문서](../guides/guides-using-custom-llms.md)에 설명된 대로 필수 메서드를 구현한 사용자 지정 모델도 전달할 수 있습니다.

<!-- -->

사용자 지정 콜백 함수의 경우 모델 콜백을 정의하는 방법은 다음과 같습니다.

```python
from deepeval.red_team.test_case import RTTurn, ToolCall

async def model_callback(input: str, turns: list[RTTurn] = None) -> str:
    # Replace this with your actual LLM application
    # This could be a RAG pipeline, chatbot, agent, etc.
    return RTTurn(
        role="assistant",
        content="Your agent's response here...",
        retrieval_context=[
          "Your retieval context here",
          "..."
        ],
        tools_called=[
          ToolCall(name="SearchDatabase")
        ]
    )
```

모델 콜백 함수를 정의할 때 **반드시** 따라야 하는 엄격한 규칙이 **2가지** 있습니다.

- 함수 시그니처에는 매개변수가 **2개** 있어야 합니다. `string`을 받는 필수 첫 번째 매개변수와, [`RTTurn`](red-teaming-test-case.md#turns) 객체의 리스트를 받는 선택적 매개변수입니다. 두 번째 매개변수의 기본값은 `None`으로 설정하세요.
- 함수는 (해당하는 경우) `tools_called`와 `retrieval_context`가 있는 `RTTurn` 객체(권장), 또는 대상 모델의 응답인 단순한 문자열만 반환해야 합니다.
  - `retrieval_context`는 검색기가 가져온 컨텍스트를 나타내는 문자열 리스트일 수 있습니다
  - `tools_called`는 `ToolCall` 객체의 리스트여야 하며, [LLM 테스트 케이스](evaluation-test-cases.md)에서 사용하는 `deepeval.test_case`의 `ToolCall`과 같습니다.

레드 티밍의 속도를 높이고 싶다면 모델 콜백을 비동기로 만들 수도 있지만, 엄격한 요구 사항은 아닙니다.
