<!-- 원문: https://deepeval.com/tutorials/rag-qa-agent/evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 구성 요소 평가하기

이 튜토리얼의 이전 섹션에서는 다음을 수행하는 `RAGAgent`를 만들었습니다.

- 지식 베이스에서 쿼리와 관련된 문서를 검색합니다
- 검색된 컨텍스트에서 쿼리에 대한 자연스러운 답을 생성합니다

RAG QA 에이전트를 평가하기 위해 `deepeval`의 단일 턴 [`LLMTestCase`](https://deepeval.com/docs/evaluation-test-casess)를 사용합니다. RAG 애플리케이션을 평가하려면 테스트 케이스에 `retrieval_context`를 제공해야 합니다.

![입력이 선택적인 호출된 도구와 검색 컨텍스트를 거쳐 실제 출력으로 흐르고, 옆에 선택적인 참조 필드가 있는 단일 LLM 상호작용](../../../../deepeval/media/diagrams/in-house/evaluation/llm-test-case.webp)

RAG 에이전트는 먼저 지식 베이스에서 컨텍스트를 검색하고, 검색된 컨텍스트를 사용해 질문에 답합니다. 이 질문들은 모두 검색된 컨텍스트에만 의존하는 개별 상호작용입니다. 따라서 아래와 같이 `input`, `actual_output`, `retrieval_context`로 테스트 케이스를 만들겠습니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="...", # Your query
    actual_output="...", # The answer from RAG
    retrieval_context="..." # Your retrieved context
)
```

RAG 기반 애플리케이션을 평가할 때는 **무작위 쿼리 집합으로 평가해서는 안 됩니다.** 지식 베이스 안팎의 엣지 케이스에서 RAG 애플리케이션의 능력을 테스트하는 질문과 쿼리를 만들어야 합니다.

## 테스트 환경 설정하기

RAG 기반 애플리케이션을 평가하는 주요 방식은 두 가지입니다. 다음과 같습니다.

1. **과거 데이터 사용** - RAG 에이전트에 자주 묻는 이전 쿼리나 입력 쿼리가 담긴 데이터셋을 가져올 수 있습니다.

2. **질문-답 쌍 생성** - AI를 사용해 지식 베이스에서 합성 질문-답 쌍을 생성할 수 있습니다.

두 번째 방식은 RAG 에이전트를 평가할 정답 기준을 만들어 주므로 가장 권장되는 방식입니다. 합성 데이터를 만들면 다른 방법으로는 생각해 내지 못했을 엣지 케이스의 질문-답 쌍도 만들 수 있습니다. 이 방식을 권장하지만 다른 방식도 간단히 살펴보겠습니다.

### 과거 데이터 사용하기

데이터베이스에 저장된 쿼리와 입력이 있다면 `LLMTestCase` 객체로 변환할 수 있습니다.

```python
from deepeval.test_case import LLMTestCase

# Example: Fetch queries and responses from your database
queries = fetch_queries_from_db()  # Your database query here

test_cases = []
for query in queries:
    test_case = LLMTestCase(
        input=query["input"],
        actual_output=query["response"],
        retrieval_context=query["context"]
    )
    test_cases.append(test_case)

print(test_cases)
```

이 방법은 데이터가 이미 있으므로 가장 빠르지만, 데이터베이스에 검색 컨텍스트를 저장하지 않았을 수도 있으므로 실행하기 어려울 수 있습니다. 또한 이전 지식 베이스에서 얻은 인사이트를 제공하므로 현재 RAG 에이전트의 능력을 나타내지 않습니다. 따라서 권장하지 않습니다.

### QA 쌍 생성하기

`deepeval`의 [`Synthesizer`](../../docs/golden-synthesizer.md)를 사용해 합성 질문-답 쌍을 생성하는 것을 적극 권장합니다. 이를 통해 다음을 할 수 있기 때문입니다.

- 엣지 케이스에서 RAG 애플리케이션을 테스트하는 질문-답 쌍을 생성합니다
- 이 QA 쌍으로 언제 어디서나 사용할 수 있는 데이터셋을 만듭니다

합성기를 사용하는 방법은 다음과 같습니다.

```python
from deepeval.synthesizer import Synthesizer

synthesizer = Synthesizer()

goldens = synthesizer.generate_goldens_from_docs(
    # Provide the path to your documents
    document_paths=['theranos_legacy.txt', 'theranos_legacy.docx', 'theranos_legacy.pdf']
)
```

위 코드 조각은 `input`과 `expected_output`이 담긴 `Golden` 리스트를 반환합니다. RAG QA 에이전트를 호출해 이 골든으로 `LLMTestCase`를 만들 수 있습니다. 그 전에 나중에 사용할 수 있도록 이 골든을 데이터셋에 저장해야 합니다.

??? note "DeepEval의 골든에 대해 자세히 알아보려면 여기를 클릭하세요"

    데이터셋은 골든 리스트로만 만들 수 있습니다. `Golden`은 `deepeval`에서 테스트 케이스보다 더 유연한 대안이며, **골든을 사용하는 것이 데이터셋을 초기화하는 권장 방법입니다**. 테스트 케이스와 달리 `Golden`은 다음과 같습니다.

    - 만들 때 `actual_output`이 필요 없습니다
    - `expected_output`과 `expected_tools` 같은 예상 결과를 저장합니다
    - 완전한 테스트 케이스가 되기 전의 템플릿 역할을 합니다

위에서 만든 골든으로 데이터셋을 초기화하고 클라우드에 저장할 수 있습니다. 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset(goldens=goldens)
dataset.push(alias="RAG QA Agent Dataset")
```

✅ 완료되었습니다. 이제 이 데이터셋을 사용해 테스트 케이스를 만들 차례입니다.

!!! info "Info"
    합성기를 사용하고 사용자 지정하는 자세한 방법은 [여기에서 알아볼 수 있습니다](../../docs/golden-synthesizer.md).

RAG 애플리케이션에서는 검색기와 생성기를 구성 요소 수준에서, 그리고 RAG 전체로도 평가하는 것을 권장합니다.

### 테스트 케이스 만들기

이제 데이터셋에 RAG QA 에이전트를 사용해 에이전트를 평가할 `LLMTestCase`를 생성하겠습니다. 데이터셋 골든의 `input`과 `actual_output`으로 사용할 에이전트의 응답으로 만듭니다.

```python
from deepeval.test_case import LLMTestCase
from deepeval.dataset import EvaluationDataset
from rag_qa_agent import RAGAgent # Import your RAG Agent here

dataset = EvaluationDataset()
dataset.pull("RAG QA Agent Dataset")
agent = RAGAgent()

test_cases = []
for golden in dataset.goldens:
    retrieved_docs = agent.retrieve(golden.input)
    response = agent.generate(golden.input, retrieved_docs)
    test_case = LLMTestCase(
        input=golden.input,
        actual_output=str(response),
        retrieval_context=retrieved_docs,
        expected_output=golden.expected_output
    )
    test_cases.append(test_case)

print(len(test_cases))
```

✅ 완료되었습니다. 이제 RAG를 구성 요소 수준과 전체로 평가할 지표를 만들 차례입니다.

## 지표 만들기

RAG 애플리케이션을 평가하는 데 사용할 지표와 평가 기준은 다음과 같습니다.

### 검색기 지표

**검색기**에 대해 `deepeval`은 검색된 컨텍스트의 품질을 평가하는 지표 3개를 제공합니다. 지표와 평가 기준은 다음과 같습니다.

1. [컨텍스트 관련성](../../docs/metrics-contextual-relevancy.md) - *검색된 컨텍스트가 쿼리와 관련 있어야 함*
2. [컨텍스트 재현율](../../docs/metrics-contextual-recall.md) - *검색된 컨텍스트가 쿼리에 답하기에 충분해야 함*
3. [컨텍스트 정밀도](../../docs/metrics-contextual-precision.md) - *검색된 컨텍스트가 정밀해야 하며 불필요한 세부 정보를 포함하지 않아야 함*

이 지표를 만드는 방법은 다음과 같습니다.

```python
from deepeval.metrics import (
    ContextualRelevancyMetric,
    ContextualRecallMetric,
    ContextualPrecisionMetric,
)

relevancy = ContextualRelevancyMetric()
recall = ContextualRecallMetric()
precision = ContextualPrecisionMetric()
```

### 생성기 지표

**생성기**에 대해서는 사용 사례에 따라 기준을 정의해야 합니다. 여기에서는 QA 에이전트가 `json` 형식으로 응답하므로, 사용자 지정 지표를 사용해 다음 기준을 평가하겠습니다.

1. [답 정확성](../../docs/metrics-llm-evals.md) - `json`에서 답만 평가합니다.
2. [인용 정확도](../../docs/metrics-llm-evals.md) - `json`에 언급된 인용을 평가합니다.

이는 사용자 지정 기준이므로 `GEval` 지표를 사용해 만들겠습니다. 생성기 지표를 초기화하는 방법은 다음과 같습니다.

```python
from deepeval.metrics import GEval

answer_correctness = GEval(
    name="Answer Correctness",
    criteria="Evaluate if the actual output's 'answer' property is correct and complete from the input and retrieved context. If the answer is not correct or complete, reduce score."
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.RETRIEVAL_CONTEXT]
)

citation_accuracy = GEval(
    name="Citation Accuracy",
    criteria="Check if the citations in the actual output are correct and relevant based on input and retrieved context. If they're not correct, reduce score."
    evaluation_params=[SingleTurnParams.INPUT, SingleTurnParams.ACTUAL_OUTPUT, SingleTurnParams.RETRIEVAL_CONTEXT]
)
```

이제 만든 테스트 케이스와 지표를 사용해 RAG 에이전트에 평가를 실행할 수 있습니다.

## 첫 번째 평가 실행하기

검색기와 생성기를 따로 평가하겠습니다. 방법은 다음과 같습니다.

### 검색기 평가

이제 방금 만든 골든을 사용해 검색기를 평가할 수 있습니다. 위에서 정의한 *관련성, 재현율, 정밀도* 지표로 검색기를 평가하는 방법은 다음과 같습니다.

```python
from deepeval import evaluate

retriever_metrics = [relevancy, recall, precision]

evaluate(test_cases, retriever_metrics)
```

### 생성기 평가

위에서 정의한 생성기 지표를 사용하면 똑같은 골든으로 생성기를 평가할 수 있습니다. 생성기를 평가하는 방법은 다음과 같습니다.

```python
from deepeval import evaluate

generator_metrics = [answer_correctness, citation_accuracy]

evaluate(test_cases, generator_metrics)
```

🎉 **축하합니다!** 다음 방법을 성공적으로 배웠습니다.

- 데이터셋을 사용해 런타임에 테스트 케이스 만들기
- `deepeval`을 사용해 테스트 케이스에 평가 실행하기

`deepeval view`를 실행해 Confident AI에서 이 테스트 실행을 열 수도 있습니다.

![컨텍스트 및 G-Eval 지표 5개의 평균 점수를 레이더 차트로 보여 주는 RAG QA 에이전트의 Confident AI 테스트 실행 개요](../../../../deepeval/media/platform/evaluation/metric-scores-radar.webp)

!!! note "Note"
    RAG 에이전트의 구현을 떠올려 보면, RAG 애플리케이션의 동작을 바꿀 수 있는 하이퍼파라미터가 아주 많습니다. [RAG 에이전트의 구현](https://deepeval.com/tutorials/rag-qa-agent/tutorial-rag-qa-development)을 다시 보려면 여기를 클릭하세요.

다음 섹션에서는 하이퍼파라미터를 조정하고 평가 결과를 사용해 RAG 에이전트의 성능을 개선하는 방법을 살펴보겠습니다.
