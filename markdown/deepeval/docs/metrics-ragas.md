<!-- 원문: https://deepeval.com/docs/metrics-ragas | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAGAS 지표

`deepeval`의 RAGAS 지표는 답변 관련성, 충실성, 컨텍스트 정밀도, 컨텍스트 재현율이라는 네 가지 RAGAS 지표의 평균입니다.

네 가지 지표는 다음과 같습니다.

- `RAGASAnswerRelevancyMetric`
- `RAGASFaithfulnessMetric`
- `RAGASContextualPrecisionMetric`
- `RAGASContextualRecallMetric`

RAG 파이프라인의 생성기와 검색기를 전체적으로 평가하는 점수를 제공합니다.

!!! info "WHAT'S THE DIFFERENCE?"
    `RAGASMetric`은 내부적으로 `ragas` 라이브러리를 사용하며, `deepeval` 사용자가 `deepeval` 생태계 안에서도 `ragas`를 이용할 수 있게 하려는 의도로 `deepeval`에서 제공됩니다. `deepeval`의 기본 RAG 지표와 거의 같은 방식으로 구현되어 있습니다. 하지만 다음을 포함해 몇 가지 차이가 있습니다.

    - `deepeval`의 RAG 지표는 점수 방정식에 대응하는 이유를 생성합니다. `ragas`와 `deepeval` 모두 기본 지표에 방정식이 있지만, `deepeval`은 그 과정에 LLM 심사자의 추론을 통합합니다.
    - `deepeval`의 RAG 지표는 디버깅할 수 있습니다. 즉, 그 과정에서 LLM 심사자의 판정을 살펴보고 점수가 왜 그렇게 나왔는지 볼 수 있습니다.
    - `deepeval`의 RAG 지표는 JSON으로 제한할 수 있습니다. `ragas`에서는 유효하지 않은 JSON이 생성되어 `NaN` 점수를 자주 만나게 되지만, `deepeval`은 말 그대로 어떤 사용자 지정 LLM이든 평가에 사용하고 [몇 줄의 코드로 JSON으로 제한](../guides/guides-using-custom-llms.md)할 방법을 제공합니다.
    - `deepeval`의 RAG 지표는 `deepeval` 생태계와 **완전히** 통합됩니다. 즉, 지표 캐싱, `pytest` 통합에 대한 기본 지원, 일급 오류 처리 등을 이용할 수 있습니다.

    이러한 이유로 대신 `deepeval`의 RAG 지표를 사용할 것을 적극 권장합니다. 잘 작동한다는 것이 입증되었고, [일부 연구에 나온 사례](https://arxiv.org/pdf/2409.06595)에 따르면 더 나을 수도 있습니다.

## 필수 인수

`RagasMetric`을 사용하려면 [`LLMTestCase`](evaluation-test-cases.md#llm-test-case)를 만들 때 다음 인수를 제공해야 합니다.

- `input`
- `actual_output`
- `expected_output`
- `retrieval_context`

## 사용법

먼저 `ragas`를 설치합니다.

```bash
pip install ragas
```

그런 다음 `deepeval` 안에서 사용합니다.

```python
from deepeval import evaluate
from deepeval.metrics.ragas import RagasMetric
from deepeval.test_case import LLMTestCase

# Replace this with the actual output from your LLM application
actual_output = "We offer a 30-day full refund at no extra cost."

# Replace this with the expected output from your RAG generator
expected_output = "You are eligible for a 30 day full refund at no extra cost."

# Replace this with the actual retrieved context from your RAG pipeline
retrieval_context = ["All customers are eligible for a 30 day full refund at no extra cost."]

metric = RagasMetric(threshold=0.5, model="gpt-3.5-turbo")
test_case = LLMTestCase(
    input="What if these shoes don't fit?",
    actual_output=actual_output,
    expected_output=expected_output,
    retrieval_context=retrieval_context
)

metric.measure(test_case)
print(metric.score)

# or evaluate test cases in bulk
evaluate([test_case], [metric])
```

`RagasMetric`을 만들 때 선택적 매개변수는 **3개**입니다.

- [선택 사항] `threshold`: 최소 통과 임곗값을 나타내는 float이며, 기본값은 0.5입니다.
- [선택 사항] `model`: 사용할 OpenAI의 GPT 모델을 지정하는 문자열, **또는** `BaseChatModel` 타입의 langchain [채팅 모델](https://python.langchain.com/docs/integrations/chat/) 중 하나입니다. 기본값은 'gpt-3.5-turbo'입니다.
- [선택 사항] `embeddings`: `Embeddings` 타입의 langchain [임베딩 모델](https://python.langchain.com/docs/integrations/text_embedding) 중 하나입니다. `RagasMetric`에 제공한 사용자 지정 `embeddings`는 `RAGASAnswerRelevancyMetric`에서만 사용됩니다. 코사인 유사도를 계산하는 데 임베딩이 필요한 유일한 지표이기 때문입니다.

!!! info "Info"
    각 지표를 개별적으로 임포트하고 실행할 수도 있습니다.

    ```python
    from deepeval.metrics.ragas import RAGASAnswerRelevancyMetric
    from deepeval.metrics.ragas import RAGASFaithfulnessMetric
    from deepeval.metrics.ragas import RAGASContextualRecallMetric
    from deepeval.metrics.ragas import RAGASContextualPrecisionMetric
    ```

    이 지표들은 `RagasMetric`과 같은 인수를 받습니다.

## 자주 묻는 질문

??? question "deepeval의 자체 RAG 지표와 RAGAS 지표 중 무엇을 사용해야 하나요?"
    `deepeval`의 자체 RAG 지표를 우선하세요. 이유를 제공하고, 디버깅할 수 있으며, JSON으로 제한할 수 있고(`ragas`의 `NaN` 점수를 피할 수 있습니다), 캐싱 및 `pytest`와 통합됩니다. 이미 `ragas`를 표준으로 삼은 경우에만 `RagasMetric`을 사용하세요.

??? question "RAGAS 지표에서 `NaN` 점수가 나오는 이유는 무엇인가요?"
    모델이 유효하지 않은 JSON을 내보내면 `ragas`는 `NaN`을 반환하고, `RagasMetric`은 이를 그대로 감쌉니다. `deepeval`의 자체 RAG 지표를 사용하면 어떤 사용자 지정 LLM이든 [JSON으로 제한](../guides/guides-using-custom-llms.md)하여 이를 피할 수 있습니다.

??? question "전체 평균 점수 대신 하위 지표 하나만 실행할 수 있나요?"
    네. `RAGASAnswerRelevancyMetric`, `RAGASFaithfulnessMetric`, `RAGASContextualRecallMetric` 또는 `RAGASContextualPrecisionMetric`을 개별적으로 임포트하고 실행하세요. 인수는 결합된 `RagasMetric`과 같습니다.

??? question "실행하려면 무엇을 설치하고 제공해야 하나요?"
    `pip install ragas`를 따로 실행하고, 테스트 케이스마다 `input`, `actual_output`, `expected_output`, `retrieval_context` 네 필드를 모두 제공하세요. [테스트 케이스 문서](evaluation-test-cases.md#llm-test-case)를 참고하세요.
