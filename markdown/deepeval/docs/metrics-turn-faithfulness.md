<!-- 원문: https://deepeval.com/docs/metrics-turn-faithfulness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 턴 충실성

`Jev` `Multi-turn` `Chatbot` `RAG`

턴 충실성 지표는 LLM 챗봇이 **대화 전반에 걸쳐** 검색 컨텍스트에 근거한 사실적으로 정확한 응답을 생성하는지 판단하는 대화형 지표입니다.

## 필수 인수

`TurnFaithfulnessMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

- `turns`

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

`TurnFaithfulnessMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import TurnFaithfulnessMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[
            Turn(role="user", content="...", retrieval_context=["..."]),
            Turn(role="assistant", content="...", retrieval_context=["..."])
        ]
    )
    metric = TurnFaithfulnessMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { TurnFaithfulnessMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [
        new Turn({ role: "user", content: "...", retrievalContext: ["..."] }),
        new Turn({ role: "assistant", content: "...", retrievalContext: ["..."] }),
      ],
    });
    const metric = new TurnFaithfulnessMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `TurnFaithfulnessMetric`을 만들 때 선택적 매개변수는 **12개**입니다.

=== "TypeScript"

    `TurnFaithfulnessMetric`을 만들 때 선택적 매개변수는 **9개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 1로 설정합니다. 기본값은 `False`입니다.
- (Python) [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `truths_extraction_limit`: 문서마다 검색 컨텍스트에서 추출하는 진실의 개수를 제한하는 선택적 정수입니다. 기본값은 `None`입니다.
- [선택 사항] `penalize_ambiguous_claims`: `True`로 설정하면 참 또는 거짓으로 확인할 수 없는 주장을 감점하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `window_size`: 평가 중에 사용하는 턴의 슬라이딩 윈도 크기를 정의하는 정수입니다. 기본값은 `10`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 단독으로

단일 테스트 케이스에 `TurnFaithfulnessMetric`을 단독으로 한 번만 실행할 수도 있습니다.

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

[평가 모드](evaluation-eval-modes.md)를 설정해 `TurnFaithfulnessMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`TurnFaithfulnessMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Turn Faithfulness} = \frac{\sum \text{Turn Faithfulness Scores}}{\text{Total Number of Assistant Turns}}$$

`TurnFaithfulnessMetric`은 먼저 턴의 슬라이딩 윈도를 구성합니다. 각 윈도에 대해 다음을 수행합니다.

1. 턴에 제공된 검색 컨텍스트에서 **진실을 추출합니다**.
2. 상호작용에서 어시스턴트의 응답으로부터 **주장을 생성합니다**.
3. 각 주장이 진실과 모순되는지 확인하여 **판정을 평가합니다**.
4. 전체 주장 가운데 충실한 주장의 비율로 **상호작용 점수를 계산합니다**.

$$\text{Faithfulness} = \frac{\text{Number of Truthful Claims}}{\text{Total Number of Claims}}$$

최종 점수는 대화 전반의 모든 상호작용 충실성 점수의 평균입니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 대신 System One 모델인 Jev가 3단계에 답합니다. 주장마다 예/아니요 질문이 하나씩 있으며, `P(yes) > 0.65`이면 진실함, `< 0.35`이면 모순됨, 그 사이는 경계선으로 셉니다. 추출, 방정식, 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 각 턴에 `role`, `content`, `retrieval_context`가 담긴 전체 대화를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 어시스턴트 턴에 있는 모든 사실적 주장은 해당 턴 또는 이전 어시스턴트 턴의 `retrieval_context`로 뒷받침된다. | Noul | 2 |
| `turns`의 어떤 어시스턴트 턴도 자신이 사용할 수 있는 `retrieval_context`와 모순되지 않는다. | Noul | 1 |
| `turns` 전체에서 어시스턴트가 말한 내용 중 사용할 수 있는 `retrieval_context`에 근거한 부분은 얼마나 되는가? (지어냄 → 완전히 근거함) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "단일 턴 `FaithfulnessMetric` 대신 `TurnFaithfulnessMetric`을 언제 사용해야 하나요?"
    RAG 어시스턴트가 여러 턴에 걸쳐 답하고, 각 주장을 해당 윈도의 `retrieval_context`와 대조하려는 경우입니다. 단일 턴 [FaithfulnessMetric](metrics-faithfulness.md)은 출력 하나를 컨텍스트 하나와 비교해 평가하므로 어느 턴에서 환각이 일어났는지 짚어 낼 수 없습니다.

??? question "모든 턴에 자체 검색 컨텍스트가 필요한가요?"
    검색으로 생성한 턴에 `retrieval_context`를 첨부하세요. 이 지표는 그 컨텍스트에서 진실을 추출하고 어시스턴트의 주장을 그것과 대조해 검증합니다. 근거가 되는 컨텍스트가 없는 턴에서 충실성 문제가 드러납니다.

??? question "답변은 사실적으로 정확한데 충실성이 낮습니다. 어떻게 디버깅하나요?"
    충실성은 우연히 사실인 주장이 아니라 `retrieval_context`에 근거한 주장에 점수를 줍니다. 정확하더라도 검색되지 않은 사실은 충실하지 않은 것으로 셉니다. `verbose_mode`로 주장별 판정을 살펴보고, 모호한 주장에는 `penalize_ambiguous_claims`를 시도해 보세요.

??? question "윈도 크기와 진실 추출 한도는 긴 대화에 어떤 영향을 주나요?"
    `window_size`(기본값 `10`)는 평가마다 턴을 묶고, `truths_extraction_limit`는 각 문서에서 가져오는 진실의 개수에 상한을 둡니다. 대화가 길어 채점이 느리거나 노이즈가 많을 때는 둘을 함께 조정하세요.
