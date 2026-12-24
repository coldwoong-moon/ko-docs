<!-- 원문: https://deepeval.com/docs/metrics-conversation-tool-correctness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 대화 도구 정확성

`Multi-turn` `Agent` `Reference-based`

대화 도구 정확성 지표는 AI 에이전트가 대화 전체에서 호출할 것으로 예상된 도구를 호출했는지 평가하는 멀티턴 에이전트 지표입니다. [도구 정확성](metrics-tool-correctness.md)의 멀티턴 버전이며, 완전히 결정적입니다.

!!! note "Note"
    예상 도구가 없고 대신 LLM이 도구 선택을 심사하기를 원한다면 [도구 사용 지표](metrics-tool-use.md)를 사용하세요.

## 필수 인수

`ConversationToolCorrectnessMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`
- `expected_tools`

`expected_tools`는 어시스턴트가 대화의 어디에서든 호출해야 하는 도구입니다. 특정 턴에서 도구를 요구하려면 해당 `ToolCall`의 `turn`을 `turns`에서 그 어시스턴트 턴의 인덱스로 설정하세요.

계산하는 방법은 [여기](#how-is-it-calculated)에서 자세히 알아볼 수 있습니다.

## 사용법

`ConversationToolCorrectnessMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase, ToolCall
    from deepeval.metrics import ConversationToolCorrectnessMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="Find me a flight to Tokyo."),
            Turn(role="assistant", content="Here are three options.", tools_called=[ToolCall(name="search_flights")]),
            Turn(role="user", content="Book the first one."),
            Turn(role="assistant", content="Done, you're booked."),
        ],
        expected_tools=[
            ToolCall(name="search_flights"),
            ToolCall(name="book_flight", turn=3),
        ],
    )
    metric = ConversationToolCorrectnessMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase, ToolCall } from "deepeval/test-case";
    import { ConversationToolCorrectnessMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "Find me a flight to Tokyo." }),
        new Turn({ role: "assistant", content: "Here are three options.", toolsCalled: [new ToolCall({ name: "search_flights" })] }),
        new Turn({ role: "user", content: "Book the first one." }),
        new Turn({ role: "assistant", content: "Done, you're booked." }),
      ],
      expectedTools: [
        new ToolCall({ name: "search_flights" }),
        new ToolCall({ name: "book_flight", turn: 3 }),
      ],
    });
    const metric = new ConversationToolCorrectnessMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `ConversationToolCorrectnessMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

=== "TypeScript"

    `ConversationToolCorrectnessMetric`을 만들 때 선택적 매개변수는 **8개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `evaluation_params`: 도구 이름 외에 비교할 `ToolCallParams`의 리스트이며, `ToolCallParams.INPUT_PARAMETERS`와 `ToolCallParams.OUTPUT` 중 하나 또는 둘 다입니다. 기본값은 빈 리스트입니다.
- [선택 사항] `should_consider_ordering`: `True`로 설정하면 예상 도구가 순서대로 호출되도록 요구하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `should_exact_match`: `True`로 설정하면 호출된 도구가 예상 도구와 정확히 일치하도록 요구하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#measuring-metrics-in-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.

### 단독으로

단일 테스트 케이스에 `ConversationToolCorrectnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(convo_test_case)
    print(metric.score, metric.reason)
    ```

=== "TypeScript"

    ```typescript
    ...

    await metric.measure(convoTestCase);
    console.log(metric.score, metric.reason);
    ```

<!-- -->

## 계산 방법

**대화 도구 정확성 지표** 점수는 다음 단계를 사용해 계산합니다.

1. 예상 도구를 검사 단위로 묶습니다. 고정된 도구가 있는 턴마다 하나씩, 고정되지 않은 도구에 하나입니다. 고정된 턴은 자신의 도구 호출과 비교하고, 고정되지 않은 도구는 그 밖의 모든 어시스턴트 턴의 도구 호출과 비교합니다.

2. [도구 정확성](metrics-tool-correctness.md#how-is-it-calculated) 방정식으로 각 검사의 점수를 매깁니다.

$$\text{Check Score} = \frac{\text{Number of Correctly Used Tools (or Correct Input Parameters/Outputs)}}{\text{Total Number of Tools Called}}$$

3. 검사 점수의 평균을 냅니다.

$$\text{Conversation Tool Correctness} = \frac{\sum \text{Check Scores}}{\text{Number of Checks}}$$

위 예제에서 `book_flight`는 턴 3에 고정되어 있지만 호출되지 않았으므로 그 검사의 점수는 0이고, 고정되지 않은 `search_flights` 검사의 점수는 1이며, 최종 점수는 0.5입니다.
