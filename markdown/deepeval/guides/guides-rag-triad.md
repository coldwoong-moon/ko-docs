<!-- 원문: https://deepeval.com/guides/guides-rag-triad | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 평가에 RAG 트라이어드 사용하기

검색 증강 생성(RAG)은 외부 데이터를 추가 컨텍스트로 제공하여, LLM이 학습 데이터의 범위를 넘어서는 컨텍스트를 바탕으로 응답을 생성하게 하는 강력한 방법입니다. 이 뒷받침 컨텍스트는 텍스트 청크 형태로 제공되며, 보통 추론 시점에 빠르게 검색할 수 있도록 파싱하고 벡터화해 벡터 데이터베이스에 인덱싱합니다. 그래서 이름이 검색, 증강, 생성입니다.

이전 [안내서](guides-rag-evaluation.md)에서는 RAG 파이프라인의 **생성기** 가 추가 컨텍스트를 제공받고도 어떻게 환각을 일으킬 수 있는지, 그리고 **검색기** 가 최적의 답변을 생성하는 데 필요한 정확하고 관련성 있는 컨텍스트를 검색하지 못하는 경우가 얼마나 많은지 살펴보았습니다. 그래서 RAG 파이프라인 평가가 중요하며, 여기에서 RAG 트라이어드가 역할을 합니다.

## RAG 트라이어드란 무엇인가요?

  ![컨텍스트 관련성, 충실성, 답변 관련성을 통해 입력, 검색 컨텍스트, 실제 출력을 연결하는 RAG 트라이어드](../../../deepeval/media/diagrams/in-house/rag/triad-metrics.svg)

**RAG 트라이어드(RAG triad)** 는 답변 관련성, 충실성, 컨텍스트 관련성이라는 세 가지 RAG 평가 지표로 구성됩니다. RAG 파이프라인이 세 지표 모두에서 높은 점수를 받으면, RAG 파이프라인이 최적의 하이퍼파라미터를 사용하고 있다고 자신 있게 말할 수 있습니다. RAG 트라이어드의 각 지표가 RAG 파이프라인의 특정 하이퍼파라미터에 대응하기 때문입니다. 예를 들면 다음과 같습니다.

- **답변 관련성:** 답변 관련성 지표는 RAG 생성기가 생성한 답변이 얼마나 관련성이 있는지 판단합니다. 요즘 LLM은 추론을 꽤 잘하므로, 답변 관련성 지표를 다룰 때 반복해서 개선하는 대상은 LLM이 아니라 주로 **프롬프트 템플릿** 하이퍼파라미터입니다. 더 구체적으로 말하면, 답변 관련성 점수가 낮다는 것은 더 나은 인컨텍스트 학습을 위해 프롬프트 템플릿에 사용된 예시를 개선하거나, 더 관련성 있는 응답을 생성하도록 지시를 더 잘 따르게 하는 더 세밀한 프롬프팅을 포함해야 한다는 뜻입니다.
- **충실성:** 충실성 지표는 RAG 생성기가 생성한 답변 중 얼마나 많은 부분이 환각인지 판단합니다. 이는 **LLM** 하이퍼파라미터와 관련이 있으며, LLM이 제공받은 검색 컨텍스트를 활용해 근거 있는 답변을 생성하지 못한다면 다른 LLM으로 바꾸거나 직접 미세 조정해야 할 것입니다.

!!! info "Info"
    다른 곳에서는 충실성 지표를 근거성(groundedness)이라고 부르는 것을 볼 수도 있습니다. 이름만 다를 뿐 100% 같은 것입니다.

- **컨텍스트 관련성:** 컨텍스트 관련성 지표는 RAG 검색기가 검색한 텍스트 청크가 사용자 입력에 대한 이상적인 답변을 만드는 데 관련이 있는지 판단합니다. 이는 **청크 크기**, **top-K**, **임베딩 모델** 하이퍼파라미터와 관련이 있습니다. 좋은 임베딩 모델은 임베딩된 사용자 쿼리와 의미가 유사한 텍스트 청크를 검색할 수 있게 하고, 청크 크기와 top-K의 좋은 조합은 지식 베이스에서 가장 중요한 정보만 선택하게 합니다.

!!! caution "Caution"
    컨텍스트 정밀도와 컨텍스트 재현율 지표를 언급하지 않았다는 것을 알아차렸을 것입니다. 궁금한 분들을 위해 설명하자면, 컨텍스트 정밀도와 재현율에는 레이블이 있는 기대 답변(즉, 사용자 입력에 대한 이상적인 답변)이 필요하며 모두가 이를 갖출 수 있는 것은 아니기 때문입니다. 그래서 이 안내서는 완전한 무참조 RAG 평가 안내서 역할을 합니다.

## DeepEval에서 RAG 트라이어드 사용하기

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(input="...", actual_output="...", retrieval_context=["..."])
```

`deepeval`에서 RAG 트라이어드 지표를 사용하는 것은 코드 몇 줄을 작성하는 것만큼 간단합니다. 먼저 사용자 쿼리, 검색된 텍스트 청크, LLM 응답을 나타내는 테스트 케이스를 만드세요.

```python
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric, ContextualRelevancyMetric

...
answer_relevancy = AnswerRelevancyMetric()
faithfulness = FaithfulnessMetric()
contextual_relevancy = ContextualRelevancyMetric()
```

여기에서 `input`은 사용자 쿼리, `actual_output`은 LLM이 생성한 응답, `retrieval_context`는 검색된 텍스트 청크를 나타내는 문자열 리스트입니다. 그런 다음 RAG 트라이어드 지표를 정의하세요.

    !!! tip "Tip"
        이 지표들이 어떻게 구현되고 계산되는지는 각각의 문서 페이지에서 찾을 수 있습니다.

- [`AnswerRelevancyMetric`](../docs/metrics-answer-relevancy.md)
- [`FaithfulnessMetric`](../docs/metrics-faithfulness.md)
- [`ContextualRelevancyMetric`](../docs/metrics-contextual-relevancy.md)

```python
from deepeval import evaluate

...
evaluate(test_cases=[test_case], metrics=[answer_relevancy, faithfulness, contextual_relevancy])
```

마지막으로, 이 지표들을 사용해 테스트 케이스를 평가하세요.

축하합니다 🎉! RAG 트라이어드에 관해 알아야 할 모든 것을 배웠습니다.

## RAG 평가 확장하기

RAG 평가를 확장할 때는 [`evaluate()` 함수](../docs/evaluation-introduction.md#evaluating-without-pytest)의 `test_cases` 리스트에 테스트 케이스를 더 제공하기만 하면 됩니다. 더 중요한 점은 RAG 애플리케이션을 대규모로 테스트하기 위해 [`deepeval`로 합성 데이터셋을 생성](guides-using-synthesizer.md)할 수도 있다는 것입니다.

## 자주 묻는 질문

??? question "RAG 트라이어드란 무엇인가요?"
    RAG 트라이어드는 `AnswerRelevancyMetric`, `FaithfulnessMetric`, `ContextualRelevancyMetric`이라는 세 지표를 결합한, RAG를 위한 무참조 평가 프레임워크입니다. 세 지표 모두에서 점수가 높으면 RAG 파이프라인이 처음부터 끝까지 알맞은 하이퍼파라미터를 사용하고 있다는 뜻입니다.

??? question "RAG 트라이어드가 무참조인 이유는 무엇인가요?"
    세 지표 중 어느 것도 `expected_output`을 요구하지 않습니다. `input`, `actual_output`, `retrieval_context`에서 직접 관련성, 충실성, 검색 품질에 점수를 매기므로, 레이블이 있는 정답이 없어도 RAG를 평가할 수 있습니다.

??? question "각 RAG 트라이어드 지표는 어떤 하이퍼파라미터를 대상으로 하나요?"
    답변 관련성은 프롬프트 템플릿을, 충실성은 생성기 LLM을, 컨텍스트 관련성은 청크 크기, top-K, 임베딩 모델을 대상으로 합니다. 어느 한 지표의 점수가 낮으면 조정해야 할 하이퍼파라미터를 바로 알 수 있습니다.

??? question "충실성은 근거성과 같은가요?"
    네. 충실성과 근거성은 같은 개념, 즉 생성된 답변이 환각된 주장 없이 `retrieval_context`로 얼마나 잘 뒷받침되는지를 가리키는 두 가지 이름입니다.

??? question "컨텍스트 관련성은 컨텍스트 정밀도와 어떻게 다른가요?"
    컨텍스트 관련성은 무참조이며, 검색된 청크가 입력과 얼마나 관련이 있는지 점수를 매깁니다. 컨텍스트 정밀도와 컨텍스트 재현율은 참조 기반이며, 이상적인 답변의 정보에 대한 순위와 커버리지를 측정하려면 `expected_output`이 필요합니다.

??? question "RAG 트라이어드를 사용하려면 레이블이 있는 데이터가 필요한가요?"
    아니요. RAG 트라이어드의 핵심은 완전히 무참조라는 것입니다. `input`, `actual_output`, `retrieval_context`만으로 RAG를 평가할 수 있습니다.
