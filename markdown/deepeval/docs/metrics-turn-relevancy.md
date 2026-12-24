<!-- 원문: https://deepeval.com/docs/metrics-turn-relevancy | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 턴 관련성

`Multi-turn` `Chatbot` `Referenceless` `RAG`

턴 관련성 지표는 LLM 챗봇이 **대화 전반에 걸쳐** 일관되게 관련 있는 응답을 생성할 수 있는지 판단하는 대화형 지표입니다.

## 필수 인수

`TurnRelevancyMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`

평가가 이루어지려면 `role`과 `content`를 제공해야 합니다. 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

## 사용법

먼저 [평가 모드](evaluation-eval-modes.md)를 설정합니다.

<!-- -->

=== "Python"

    ```bash
    deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

=== "TypeScript"

    ```bash
    npx deepeval set-eval-mode llm         # LLM-as-a-judge (default)
    npx deepeval set-eval-mode hybrid      # LLM extracts, Jev decides
    npx deepeval set-eval-mode system_one  # Jev-as-a-judge, no LLM
    ```

<!-- -->

`TurnRelevancyMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import TurnRelevancyMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")]
    )
    metric = TurnRelevancyMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { TurnRelevancyMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
    });
    const metric = new TurnRelevancyMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TurnRelevancyMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `TurnRelevancyMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `window_size`: 평가 중에 사용하는 턴의 슬라이딩 윈도 크기를 정의하는 정수입니다. 기본값은 `10`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 단독으로

단일 테스트 케이스에 `ContextualRelevancyMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `TurnRelevancyMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TurnRelevancyMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Conversation Relevancy} = \frac{\text{Number of Turns with Relevant Assistant Content}}{\text{Total Number of Assistant Turns}}$$

`TurnRelevancyMetric`은 먼저 각 턴에 대해 턴의 슬라이딩 윈도를 구성한 다음, LLM을 사용해 각 슬라이딩 윈도의 마지막 턴에 있는 `"assistant"` 콘텐츠가 그 슬라이딩 윈도에 있는 이전 대화 컨텍스트와 관련 있는지 판단합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 각 슬라이딩 윈도의 관련성 판정에 답합니다. 마지막 어시스턴트 턴이 지금까지의 대화와 관련 있는지 묻는 예/아니요 질문 하나이며, `P(yes) >= 0.5`이면 관련 있는 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 모든 어시스턴트 턴은 그 앞의 사용자 턴을 고려할 때 지금까지의 대화와 관련 있다. | Noul | 2 |
| `turns`의 어떤 어시스턴트 턴도 자신이 응답하는 사용자 턴을 무시하거나 주제를 바꾸지 않는다. | Noul | 1 |
| `turns` 전체에서 어시스턴트 턴은 지금까지의 대화와 얼마나 관련 있는가? (대부분 관련 없음 → 모두 관련 있음) | Score | 1 |

!!! note "Note"
    `system_one`에서는 Jev가 대화를 전체로 심사하는 반면, LLM 체인은 각 슬라이딩 윈도의 점수를 매기고 판정의 평균을 냅니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "단일 턴 `AnswerRelevancyMetric` 대신 `TurnRelevancyMetric`을 언제 사용해야 하나요?"
    `ConversationalTestCase`에서 각 어시스턴트 답변이 이전 턴을 고려해 계속 관련성을 유지해야 할 때입니다. 단일 턴 [AnswerRelevancyMetric](metrics-answer-relevancy.md)은 입력/출력 쌍 하나를 따로 떼어 심사합니다.

??? question "실제로 점수를 매기는 턴은 어느 것인가요?"
    `"assistant"` 턴뿐입니다. 전체 어시스턴트 턴 가운데 관련 있는 어시스턴트 턴의 비율입니다. 사용자 턴과 도구 턴은 분자에 전혀 영향을 주지 않습니다.

??? question "각 답변은 따로 보면 괜찮은데 점수가 낮은 이유는 무엇인가요?"
    관련성은 마지막 메시지만이 아니라 이전 턴의 슬라이딩 윈도를 기준으로 심사합니다. 몇 턴 전에 형성된 컨텍스트를 무시하는 답변은 관련 없는 것으로 셉니다. 어느 윈도가 점수를 끌어내렸는지 보려면 `verbose_mode`를 사용하세요.

??? question "윈도 크기는 무엇을 제어하며 언제 바꿔야 하나요?"
    `window_size`(기본값 `10`)는 판정마다 묶을 최근 턴의 수를 설정합니다. 최근 교환만 중요하다면 낮추고, 더 오래된 컨텍스트도 여전히 중요하다면 높이세요.
