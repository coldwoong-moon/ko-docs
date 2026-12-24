<!-- 원문: https://deepeval.com/docs/metrics-turn-contextual-precision | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 턴 컨텍스트 정밀도

`Jev` `Multi-turn` `Chatbot` `RAG`

턴 컨텍스트 정밀도 지표는 **대화 전반에 걸쳐** 검색 컨텍스트에서 관련 있는 노드가 관련 없는 노드보다 높은 순위에 있는지 평가하는 대화형 지표입니다.

## 필수 인수

`TurnContextualPrecisionMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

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

`TurnContextualPrecisionMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import TurnContextualPrecisionMetric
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

    metric = TurnContextualPrecisionMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { TurnContextualPrecisionMetric } from "deepeval/metrics";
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

    const metric = new TurnContextualPrecisionMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TurnContextualPrecisionMetric`을 만들 때 선택적 매개변수는 **10개**입니다.

=== "TypeScript"

    `TurnContextualPrecisionMetric`을 만들 때 선택적 매개변수는 **7개**입니다.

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

단일 테스트 케이스에 `TurnContextualPrecisionMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `TurnContextualPrecisionMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TurnContextualPrecisionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Turn Contextual Precision} = \frac{\sum \text{Turn Contextual Precision Scores}}{\text{Total Number of Assistant Turns}}$$

`TurnContextualPrecisionMetric`은 먼저 턴의 슬라이딩 윈도를 구성합니다. 각 윈도에 대해 다음을 수행합니다.

1. **각 검색 컨텍스트 노드를 평가하여** 예상 결과에 도달하는 데 유용했는지 판단합니다.
2. **가중 정밀도를 계산합니다**. 앞쪽에 있는 관련 노드가 점수에 더 많이 기여합니다.

$$\text{Contextual Precision} = \frac{1}{\text{Number of Relevant Nodes}} \sum_{k=1}^{n} \left( \frac{\text{Number of Relevant Nodes Up to Position } k}{k} \times r_{k} \right)$$

!!! info "Info"
    - ***k*** 는 `retrieval_context`의 (i+1)<sup>번째</sup> 노드입니다.
    - ***n*** 은 `retrieval_context`의 길이입니다.
    - ***r<sub>k</sub>*** 는 `retrieval_context`에 있는 k<sup>번째</sup> 노드의 이진 관련성입니다. 관련 있는 노드는 *r<sub>k</sub>* = 1이고, 그렇지 않으면 0입니다.

3. 순위가 높은(순위 번호가 낮은) 노드일수록 점수에 더 큰 가중치로 기여합니다.

최종 점수는 대화 전반의 모든 정밀도 점수의 평균입니다. 이를 통해 관련 있는 검색 컨텍스트 노드가 순위에서 더 앞에 나타나도록 합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 1단계에 답합니다. 노드마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 유용한 것으로 셉니다. 방정식과 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 각 턴에 `role`, `content`, 순서가 있는 `retrieval_context`가 담긴 전체 대화와 `expected_outcome`을 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`에서 `retrieval_context`가 있는 모든 어시스턴트 턴에서, `expected_outcome`을 향해 앞선 사용자 메시지에 답하는 데 유용한 문서가 유용하지 않은 문서보다 앞에 나열된다. | Noul | 2 |
| `turns`에서 `retrieval_context`가 있는 모든 어시스턴트 턴에서, 첫 번째 문서는 앞선 사용자 메시지에 답하는 데 유용하다. | Noul | 1 |
| `turns`의 어시스턴트 턴 전체에서, 앞선 사용자 메시지에 답하는 데 유용한 문서가 먼저 오도록 `retrieval_context` 문서가 얼마나 잘 정렬되어 있는가? (유용한 문서가 모두 끝에 있음 → 유용한 문서가 모두 앞에 있음) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "단일 턴 버전 대신 `TurnContextualPrecisionMetric`을 언제 사용해야 하나요?"
    `ConversationalTestCase`에서 턴마다 검색이 실행되고, 각 턴의 노드 순위를 `expected_outcome`과 비교해 평가하려는 경우입니다. 단일 턴 [ContextualPrecisionMetric](metrics-contextual-precision.md)은 검색 하나만 평가합니다.

??? question "정밀도는 재현율 및 관련성과 어떻게 다른가요?"
    정밀도는 **순위** 입니다. 즉, 관련 있는 노드가 관련 없는 노드보다 위에 있는지를 보며, 앞쪽 노드가 더 중요하도록 가중치를 둡니다. [재현율](metrics-turn-contextual-recall.md)은 완전성을 측정하고 [관련성](metrics-turn-contextual-relevancy.md)은 신호 대 노이즈를 측정합니다.

??? question "검색 컨텍스트에 올바른 정보가 있는데 정밀도가 낮습니다. 무엇이 문제인가요?"
    관련 있는 노드의 순위가 너무 낮습니다. 점수는 위치에 따라 노드에 가중치를 주므로, 유용한 노드가 있더라도 관련 없는 노드 아래에 묻히면 정밀도가 크게 떨어집니다. 재순위 지정기를 추가하거나 조정하세요.

??? question "이 지표에 예상 결과가 필요한 이유는 무엇인가요?"
    순위의 점수를 매기기 전에 `retrieval_context`의 어떤 노드가 유용했는지 결정하는 데 `expected_outcome`을 사용합니다. 이것이 없으면 노드를 관련 있음 또는 관련 없음으로 레이블링할 정답 데이터가 없습니다.
