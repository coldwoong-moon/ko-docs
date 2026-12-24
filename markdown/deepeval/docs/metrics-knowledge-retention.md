<!-- 원문: https://deepeval.com/docs/metrics-knowledge-retention | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 지식 유지

`Jev` `Multi-turn` `Chatbot` `Referenceless`

지식 유지 지표는 LLM 챗봇이 **대화 전반에 걸쳐** 제시된 사실 정보를 유지할 수 있는지 판단하는 대화형 지표입니다.

!!! info "Info"
    LLM 기반 설문 사용 사례에 아주 좋습니다.

## 필수 인수

`KnowledgeRetentionMetric`을 사용하려면 [`ConversationalTestCase`](evaluation-multiturn-test-cases.md)를 만들 때 다음 인수를 제공해야 합니다.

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

`KnowledgeRetentionMetric()`은 [종단 간](evaluation-end-to-end-llm-evals.md) 멀티턴 평가에 사용할 수 있습니다.

<!-- -->

=== "Python"

    ```python
    from deepeval.test_case import Turn, ConversationalTestCase
    from deepeval.metrics import KnowledgeRetentionMetric
    from deepeval import evaluate

    convo_test_case = ConversationalTestCase(
        turns=[Turn(role="...", content="..."), Turn(role="...", content="...")]
    )
    metric = KnowledgeRetentionMetric(threshold=0.5)

    # To run metric as a standalone
    # metric.measure(convo_test_case)
    # print(metric.score, metric.reason)

    evaluate(test_cases=[convo_test_case], metrics=[metric])
    ```

=== "TypeScript"

    ```typescript
    import { Turn, ConversationalTestCase } from "deepeval/test-case";
    import { KnowledgeRetentionMetric } from "deepeval/metrics";
    import { evaluate } from "deepeval";

    const convoTestCase = new ConversationalTestCase({
      turns: [new Turn({ role: "user", content: "..." }), new Turn({ role: "assistant", content: "..." })],
    });
    const metric = new KnowledgeRetentionMetric({ threshold: 0.5 });

    // To run metric as a standalone
    // await metric.measure(convoTestCase);
    // console.log(metric.score, metric.reason);

    await evaluate([convoTestCase], [metric]);
    ```

<!-- -->

=== "Python"

    `KnowledgeRetentionMetric`을 만들 때 선택적 매개변수는 **8개**입니다.

=== "TypeScript"

    `KnowledgeRetentionMetric`을 만들 때 선택적 매개변수는 **6개**입니다.

<!-- -->

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 숫자입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `0.5`입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 1, 그렇지 않으면 0입니다. 또한 현재 임곗값을 재정의하여 0으로 설정합니다. 기본값은 `False`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 [계산 방법](#how-is-it-calculated) 섹션에 설명된 대로 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

### 단독으로

단일 테스트 케이스에 `KnowledgeRetentionMetric`을 단독으로 한 번만 실행할 수도 있습니다.

<!-- -->

=== "Python"

    ```python
    ...

    metric.measure(test_case)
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

[평가 모드](evaluation-eval-modes.md)를 설정해 `KnowledgeRetentionMetric`의 계산 방법을 바꿀 수 있습니다.

### LLM-as-a-judge

`KnowledgeRetentionMetric` 점수는 다음 방정식에 따라 계산합니다.

$$\text{Knowledge Retention} = \frac{\text{Number of Assistant Turns without Knowledge Attritions}}{\text{Total Number of Assistant Turns}}$$

`KnowledgeRetentionMetric`은 먼저 LLM을 사용해 `turns` 전반에서 `"user"` 역할이 `"content"`로 제공한 지식을 추출한 다음, 같은 LLM을 사용해 대응하는 각 `"assistant"` 콘텐츠가 그 지식을 기억하지 못함을 나타내는지 판단합니다.

### 하이브리드

`hybrid` [평가 모드](evaluation-eval-modes.md)에서는 각 사용자 턴에서 지식을 추출하는 일은 여전히 LLM이 하지만, 각 어시스턴트 턴이 그 지식을 잊거나 그와 모순되는지는 System One 모델인 Jev가 답합니다. 어시스턴트 턴마다 예/아니요 질문이 하나씩 있으며, `P(yes) >= 0.5`이면 지식 손실로 셉니다. 방정식과 LLM이 작성하는 이유는 바뀌지 않습니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

### Jev-as-a-judge

`system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. 전체 대화를 보내고 세 가지 질문을 합니다.

| 질문 | 유형 | 가중치 |
| --- | --- | --- |
| `turns`의 어떤 어시스턴트 턴도 사용자가 이전 턴에서 말한 사실을 잊거나 그와 모순되지 않는다. | Noul | 2 |
| `turns`의 어떤 어시스턴트 턴도 명확히 하거나, 확인하거나, 바로잡기 위한 경우가 아니라면 사용자가 이전 턴에서 이미 제공한 정보를 다시 묻지 않는다. | Noul | 1 |
| `turns` 전체에서 어시스턴트는 사용자가 이미 말한 사실을 얼마나 잘 유지하고 존중하는가? (대부분의 사실을 잊음 → 모든 사실을 유지함) | Score | 1 |

각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

!!! info "Info"
    `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

## 자주 묻는 질문

??? question "사용자가 이미 알려 준 정보를 챗봇이 계속 묻는 이유는 무엇인가요?"
    바로 `KnowledgeRetentionMetric`이 잡아내는 실패입니다. 사용자가 앞서 제공한 사실을 추출하고 그것을 다시 묻는 이후의 어시스턴트 턴을 모두 표시하여, 봇이 얼마나 자주 "잊는지" 수치로 나타냅니다.

??? question "이 지표는 봇이 무언가를 잊었다는 것을 어떻게 감지하나요?"
    LLM이 `"user"` 턴에서 언급된 지식을 추출한 다음, 이후의 각 `"assistant"` 턴에서 *지식 손실(knowledge attrition)*, 즉 이미 제공된 정보를 기억하지 못하는 경우가 있는지 확인합니다.

??? question "어떤 턴에 점수를 매기나요?"
    전체 어시스턴트 턴 가운데 지식 손실이 *없는* 어시스턴트 턴의 비율이므로, 알려진 정보를 다시 요청하는 턴이 하나만 있어도 대화 전체의 점수가 내려갑니다.

??? question "엄격 모드에서 `threshold`를 0으로 설정하는 이유는 무엇인가요?"
    `strict_mode`를 `True`로 설정하면 지표가 이진이 되므로(손실이 전혀 없을 때만 1, 그렇지 않으면 0), 임곗값은 `0`이고 잊은 사실이 하나라도 있으면 테스트 케이스가 실패합니다.
