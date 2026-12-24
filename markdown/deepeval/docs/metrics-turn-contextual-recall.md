<!-- 원문: https://deepeval.com/docs/metrics-turn-contextual-recall | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 턴 컨텍스트 재현율

`Multi-turn` `Chatbot` `RAG`

턴 컨텍스트 재현율 지표는 **대화 전반에 걸쳐** 검색 컨텍스트에 예상 결과를 뒷받침하기에 충분한 정보가 있는지 평가하는 대화형 지표입니다.

## 필수 인수

`TurnContextualRecallMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`
- `expected_outcome`

평가가 이루어지려면 `role`, `content`, `retrieval_context`를 제공해야 합니다. 자세한 내용은 아래의 [계산 방법](#how-is-it-calculated) 섹션을 읽어 보세요.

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

`TurnContextualRecallMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import TurnContextualRecallMetric
    from deepeval import evaluate

    content = "We offer a 30-day full refund at no extra cost."
    retrieval_context = [
        "All customers are eligible for a 30 day full refund at no extra cost."
    ]

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="What if these shoes don't fit?"),
            Turn(role="assistant", content=content, retrieval_context=retrieval_context)
        ],
        expected_outcome="The chatbot must explain the store policies like refunds, discounts, ..etc.",
    )

    metric = TurnContextualRecallMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { TurnContextualRecallMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const content = "We offer a 30-day full refund at no extra cost.";
    const retrievalContext = [
      "All customers are eligible for a 30 day full refund at no extra cost.",
    ];

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "What if these shoes don't fit?" }),
        new Turn({ role: "assistant", content, retrievalContext }),
      ],
      expectedOutcome: "The chatbot must explain the store policies like refunds, discounts, ..etc.",
    });

    const metric = new TurnContextualRecallMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TurnContextualRecallMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `TurnContextualRecallMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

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

단일 테스트 케이스에 `TurnContextualRecallMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `TurnContextualRecallMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TurnContextualRecallMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Turn Contextual Recall} = \frac{\sum \text{Turn Contextual Recall Scores}}{\text{Total Number of Assistant Turns}}$$

`TurnContextualRecallMetric`은 먼저 턴의 슬라이딩 윈도를 구성합니다. 각 윈도에 대해 다음을 수행합니다.

1. **예상 결과를** 개별 문장 또는 진술로 **나눕니다**.
2. **각 문장을 평가하여** 검색 컨텍스트의 노드에 귀속될 수 있는지 판단합니다.
3. 전체 문장 가운데 귀속 가능한 문장의 비율로 **상호작용 점수를 계산합니다**.

$$\text{Contextual Recall} = \frac{\text{Number of Attributable Statements}}{\text{Total Number of Statements}}$$

최종 점수는 대화 전반의 모든 재현율 점수의 평균입니다. 검색 시스템이 예상 응답을 생성하기에 충분한 정보를 제공하는지 측정합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 윈도마다 코드에서 `expected_outcome`을 문장으로 나누고, System One 모델인 Jev가 문장마다 예/아니요 질문 하나에 답합니다. 이 문장은 해당 윈도의 `retrieval_context`에 귀속될 수 있는가? `P(yes) >= 0.5`이면 귀속 가능한 것으로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화(각 어시스턴트 턴의 `retrieval_context` 포함)와 `expected_outcome`을 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `expected_outcome`의 모든 문장은 `turns`의 어시스턴트 턴의 `retrieval_context`에 있는 사실에 귀속될 수 있다. | Noul | 2 |
| `turns`의 어시스턴트 턴의 `retrieval_context`에는 `expected_outcome`에 도달하는 데 필요한 핵심 사실이 들어 있다. | Noul | 1 |
| `expected_outcome` 중 `turns`의 어시스턴트 턴의 `retrieval_context`에 있는 사실에 귀속될 수 있는 부분은 얼마나 되는가? (전혀 없음 → 전부) | Score | 1 |

!!! note "Note"
    `system_one`에서는 Jev가 대화를 전체로 심사하는 반면, LLM 체인은 각 윈도의 점수를 매기고 평균을 냅니다.

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "단일 턴 버전 대신 `TurnContextualRecallMetric`을 언제 사용해야 하나요?"
    검색이 멀티턴 `ConversationalTestCase`에 공급되고, 각 턴에서 `expected_outcome`에 필요한 모든 것을 검색했는지 확인하려는 경우입니다. 단일 턴 [ContextualRecallMetric](metrics-contextual-recall.md)은 쿼리/컨텍스트 쌍 하나만 확인합니다.

??? question "관련성에는 필요 없는 예상 결과가 재현율에는 필요한 이유는 무엇인가요?"
    재현율은 참조를 기준으로 측정합니다. `expected_outcome`을 진술로 나누고 그중 몇 개가 `retrieval_context`의 노드에 대응하는지 확인합니다. 이것이 없으면 완전성을 시험할 기준이 없으며, 그래서 [관련성](metrics-turn-contextual-relevancy.md)(무참조)에는 필요하지 않습니다.

??? question "재현율은 관련성 및 정밀도와 어떻게 다른가요?"
    재현율은 완전성을 측정하고, [관련성](metrics-turn-contextual-relevancy.md)은 신호 대 노이즈를 측정하며, [정밀도](metrics-turn-contextual-precision.md)는 순위를 측정합니다.

??? question "봇이 사용자에게 필요한 세부 정보를 빠뜨렸습니다. 재현율이 낮으면 검색기 문제가 확실한가요?"
    대체로 그렇습니다. 재현율이 낮다는 것은 `expected_outcome`에 필요한 정보가 `retrieval_context`에 아예 없었다는 뜻이므로, 생성기는 그 정보를 받은 적이 없습니다. LLM을 탓하기 전에 검색기(청킹, 임베딩, top-k)를 고치세요.
