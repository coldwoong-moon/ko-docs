<!-- 원문: https://deepeval.com/docs/metrics-citation-faithfulness | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인용 충실성

`Jev` `Community` `Single-turn` `RAG` `Referenceless`

인용 충실성 지표는 LLM-as-a-judge를 사용해, RAG 파이프라인의 `actual_output`에 있는 모든 `[N]` 인용 표시가 그 표시가 붙은 특정 주장을 실제로 뒷받침하는 `retrieval_context`의 구절을 가리키는지 확인합니다. `deepeval`의 인용 충실성 지표는 스스로 설명하는 LLM-Eval입니다. 즉, 지표 점수에 대한 이유를 출력합니다.

!!! info "Info"
    `CitationFaithfulnessMetric`은 `deepeval` 커뮤니티가 기여하고 유지 관리하는 **커뮤니티 지표** 입니다. 커뮤니티 지표는 `deepeval.metrics`에서 내보내지 않으므로, 대신 `deepeval.metrics.community`에서 명시적으로 임포트하세요.

!!! note "Note"
    이 지표는 [`FaithfulnessMetric`](metrics-faithfulness.md)보다 엄격합니다. 충실성은 주장이 검색 컨텍스트의 *어딘가* 에서 뒷받침되는지 묻습니다. 인용 충실성은 여기에 더해 인용된 구절이 바로 그 주장을 뒷받침하는 구절인지 확인하므로 잘못된 귀속을 잡아냅니다. 즉, 컨텍스트의 다른 구절 `[2]`가 뒷받침하더라도, 주장을 뒷받침하지 않는 구절 `[1]`을 인용한 경우입니다.

## 필수 인수

`CitationFaithfulnessMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `retrieval_context`

`retrieval_context` 구절은 심사자에게 보여 주기 전에 번호(`[1]`, `[2]`, ...)가 매겨지며, `actual_output`의 `[N]` 표시는 그 구절 번호를 가리킵니다.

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

`CitationFaithfulnessMetric()`은 텍스트 기반 테스트 케이스의 [종단 간](evaluation-end-to-end-llm-evals.md) 평가에 사용할 수 있습니다.

```python
from deepeval import evaluate
from deepeval.test_case import LLMTestCase
from deepeval.metrics.community import CitationFaithfulnessMetric

# Replace this with the actual output from your LLM application.
# The completion-year claim is cited to passage [1], which only covers height.
actual_output = "The Eiffel Tower was completed in 1889 [1]."

# Replace this with the actual retrieved context from your RAG pipeline
retrieval_context = [
    "The Eiffel Tower stands 330 metres tall in Paris.",
    "The Eiffel Tower was completed in 1889 for the World Fair.",
]

metric = CitationFaithfulnessMetric()
test_case = LLMTestCase(
    input="How tall is the Eiffel Tower and when was it completed?",
    actual_output=actual_output,
    retrieval_context=retrieval_context,
)

# To run metric as a standalone
# metric.measure(test_case)
# print(metric.score, metric.reason)

evaluate(test_cases=[test_case], metrics=[metric])
```

위 예제에서 완공 연도 주장은 구절 `[2]`가 뒷받침하므로 `FaithfulnessMetric`은 답변을 통과시킬 것입니다. `CitationFaithfulnessMetric`은 `[1]` 인용이 주장을 뒷받침하는 구절이 아니라 높이에 관한 구절을 가리키므로 답변을 실패시킵니다.

`CitationFaithfulnessMetric`을 만들 때 선택적 매개변수가 아홉 개 있습니다.

- [선택 사항] `threshold`: 최소 통과 점수를 나타내는 float입니다. 지표를 [점수 전용 모드](metrics-introduction.md#metric-thresholds)로 실행하려면 `None`으로 설정할 수도 있습니다. 기본값은 `1.0`입니다. 충실한 답변의 점수는 `1.0`이고 충실하지 않은 답변의 점수는 `0.0`이므로, 기본값에서는 충실하다는 판정이 있어야 통과합니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, 또는 `DeepEvalBaseLLM` 타입의 [모든 사용자 지정 LLM 모델](metrics-introduction.md#configure-llm-judges)입니다. 기본값은 `gpt-5.4`입니다.
- [선택 사항] `include_reason`: `True`로 설정하면 평가 점수에 대한 이유를 포함하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `strict_mode`: `True`로 설정하면 이진 지표 점수를 강제하는 불리언입니다. 완벽하면 `0`, 그렇지 않으면 `1`입니다. 또한 현재 임곗값을 재정의하여 `1`로 설정합니다. 기본값은 `False`입니다.
- [선택 사항] `async_mode`: `True`로 설정하면 [`measure()` 메서드 안에서 동시 실행](metrics-introduction.md#using-metrics-async)을 활성화하는 불리언입니다. 기본값은 `True`입니다.
- [선택 사항] `verbose_mode`: `True`로 설정하면 해당 지표를 계산하는 데 사용한 중간 단계를 콘솔에 출력하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `flaky`: `True`로 설정하면 [지표를 불안정으로 표시](metrics-introduction.md#flaky-metrics)하는 불리언입니다. 기본값은 `False`입니다.
- [선택 사항] `system_one_model`: 사용할 Jev 모델이며, 문자열 또는 `DeepEvalBaseSystemOneModel`입니다. `hybrid` 또는 `system_one` `eval_mode`에서만 사용됩니다. 기본값은 `jev-latest`입니다.
- (Python) [선택 사항] `eval_mode`: `llm`, `hybrid`, `system_one` 중 하나이며, LLM, Jev, 또는 둘 모두 중 누가 심사할지 선택합니다. 기본값은 구성된 [평가 모드](evaluation-eval-modes.md)입니다(설정하지 않으면 `llm`).

## 계산 방법

<!-- -->

=== "Python"

    [평가 모드](evaluation-eval-modes.md)를 설정해 `CitationFaithfulnessMetric`의 계산 방법을 바꿀 수 있습니다.

<!-- -->

### LLM-as-a-judge

`CitationFaithfulnessMetric` 점수는 다음 방정식에 따라 계산합니다.

LLM 심사자 하나가 질문, 번호가 매겨진 구절, 답변을 읽은 다음 이진 판정을 반환합니다.

- `faithful`(점수 `1.0`): 모든 사실적 주장이 구절로 뒷받침되고, 모든 `[N]` 인용 표시가 그 표시가 붙은 주장을 뒷받침하는 구절을 가리킵니다.
- `unfaithful`(점수 `0.0`): 주장 중 하나 이상이 뒷받침되지 않거나, 구절과 모순되거나, 구절 `N`이 그 주장을 뒷받침하지 않는데도(다른 구절이 뒷받침하더라도) 인용 `[N]`이 붙어 있습니다.

<!-- -->

=== "Python"

    ### 하이브리드

    `hybrid` [평가 모드](evaluation-eval-modes.md)에서는 System One 모델인 Jev가 충실함/충실하지 않음 판정에 예/아니요 질문 하나로 답하며, `P(yes) >= 0.5`이면 충실한 것으로 셉니다. 이유에는 Jev의 확률과 신뢰도가 표시됩니다. Jev 호출이 실패하면 LLM이 대신 그 결정을 내립니다.

    ### Jev-as-a-judge

    `system_one` [평가 모드](evaluation-eval-modes.md)에서는 Jev가 요청 하나로 전체 지표를 심사합니다. `actual_output`과 번호가 매겨진 구절을 보내고 세 가지 질문을 합니다.

    | 질문 | 유형 | 가중치 |
    | --- | --- | --- |
    | `actual_output`의 모든 [N] 인용 표시는 `passages`의 구절 [N]이 뒷받침하는 주장에 붙어 있다. | Noul | 2 |
    | `actual_output`의 모든 사실적 주장은 `passages`로 뒷받침되며, 어떤 것도 구절과 모순되지 않는다. | Noul | 1 |
    | `actual_output`의 [N] 인용 표시 중 `passages`에서 그 표시가 붙은 주장을 뒷받침하는 구절을 가리키는 것은 얼마나 되는가? (하나도 없음 → 모두) | Score | 1 |

    각 답변은 $[0, 1]$ 범위의 값이 되고 점수는 그 [가중 평균](evaluation-eval-modes.md)입니다. LLM은 호출하지 않습니다. 이유에는 각 답변이 확률과 함께 나열되며, `metric.confidence`는 Jev가 얼마나 결정적이었는지 알려 줍니다.

    !!! info "Info"
        `system_one` 점수는 위에서 LLM 사슬이 계산하는 방정식이 아니라 Jev의 답변에서 나오므로, 여러 실행의 결과를 비교할 때는 지표를 하나의 평가 모드로 유지하세요.

    이 지표는 통과/실패 방식입니다. 가중 평균이 `0.5` 이상이면 점수가 `1`이고, 그보다 낮으면 `0`입니다.

<!-- -->
