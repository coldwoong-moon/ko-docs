<!-- 원문: https://deepeval.com/guides/guides-rag-evaluation | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 평가

검색 증강 생성(Retrieval-Augmented Generation, RAG)은 외부 지식 베이스의 관련 정보를 추가로 사용해 LLM 출력을 풍부하게 하는 기법입니다. 이를 통해 LLM은 학습 데이터의 범위를 넘어서는 컨텍스트를 바탕으로 응답을 생성할 수 있습니다.

!!! info "Info"
    관련 컨텍스트를 검색하는 과정은 **검색기(retriever)** 가 수행하고, **검색 컨텍스트** 를 바탕으로 응답을 생성하는 과정은 **생성기(generator)** 가 수행합니다. 검색기와 생성기가 함께 **RAG 파이프라인** 을 이룹니다.

만족스러운 LLM 출력은 전적으로 검색기와 생성기의 품질에 달려 있으므로, RAG 평가는 RAG 파이프라인의 검색기와 생성기를 따로 평가하는 데 초점을 맞춥니다. 이렇게 하면 디버깅이 쉬워지고 구성 요소 수준에서 문제를 짚어낼 수 있습니다.

  ![검색기 다음에 생성기가 오는 RAG 파이프라인. 검색기에는 컨텍스트 재현율, 정밀도, 관련성을, 생성기에는 두 가지 지표를 나열함](../../../deepeval/media/diagrams/in-house/rag/pipeline-metrics.svg)

## RAG 파이프라인의 흔한 함정

RAG 파이프라인은 검색 단계와 생성 단계로 이루어지며, 여러분이 선택한 하이퍼파라미터의 영향을 받습니다. 하이퍼파라미터에는 검색에 사용할 임베딩 모델, 검색할 노드 수(이제부터는 간단히 "top-K"라고 부르겠습니다), LLM 온도, 프롬프트 템플릿 등이 포함됩니다.

!!! note "Note"
    검색기는 검색 단계를, 생성기는 생성 단계를 담당한다는 점을 기억하세요. **검색 컨텍스트**(즉, 텍스트 청크의 리스트)는 검색기가 검색하는 것이고, **LLM 출력** 은 생성기가 생성하는 것입니다.

### 검색

검색 단계에는 일반적으로 다음이 포함됩니다.

1. 선택한 임베딩 모델(예: OpenAI의 `text-embedding-3-large` 모델)을 사용해 **초기 입력을 임베딩으로 벡터화하기**.
2. 벡터화된 지식 베이스가 들어 있는 벡터 저장소에서 (앞서 임베딩한 입력을 사용해) **벡터 검색을 수행하여**, 벡터 저장소에서 가장 "유사한" 벡터화된 텍스트 청크 상위 K개를 검색하기.
3. **검색된 노드의 순위를 다시 매기기**. 벡터 검색이 제공하는 초기 순위가 여러분의 특정 사용 사례에서 중요한 관련성과 항상 완벽하게 일치하지는 않을 수 있습니다.

!!! tip "Tip"
    "벡터 저장소"는 전용 벡터 데이터베이스(예: Pinecone)일 수도 있고, PostgresQL 같은 기존 데이터베이스의 벡터 확장(예: pgvector)일 수도 있습니다. 검색하기 전에 지식 베이스의 관련 문서를 청크로 나누고 벡터화하여 벡터 저장소를 **반드시** 채워야 합니다.

보시다시피 임베딩 모델 선택, top-K 등 조정해야 할 하이퍼파라미터가 꽤 많습니다. 다음은 검색 단계에서 RAG 평가가 답하고자 하는 질문입니다.

- **사용 중인 임베딩 모델이 도메인에 특화된 미묘한 차이를 포착하나요?** (의료 사용 사례를 다루고 있다면 OpenAI가 제공하는 범용 임베딩 모델이 기대한 벡터 검색 결과를 내지 못할 수 있습니다.)
- **재순위 지정 모델이 검색된 노드의 순위를 "올바른" 순서로 매기나요?**
- **알맞은 양의 정보를 검색하고 있나요?** 이는 텍스트 청크 크기, top-K 수 같은 하이퍼파라미터의 영향을 받습니다.

RAG를 평가하는 방법을 보여 드리기 전에, RAG 파이프라인의 생성 단계에서 고려할 다른 하이퍼파라미터를 살펴보겠습니다.

### 생성

검색 단계 다음에 오는 생성 단계에는 일반적으로 다음이 포함됩니다.

1. 초기 입력과 앞서 벡터로 가져온 검색 컨텍스트를 바탕으로 **프롬프트 구성하기**.
2. **이 프롬프트를 LLM에 제공하기.** 그러면 최종 증강 출력이 나옵니다.

생성 단계는 표준화된 LLM 덕분에 보통 더 단순합니다. 마찬가지로, 다음은 생성 단계에서 RAG 평가가 답할 수 있는 질문입니다.

- **더 작고 빠르고 저렴한 LLM을 사용할 수 있나요?** 여기에는 LLaMA-2, Mistral 7B 같은 오픈 소스 대안을 살펴보고 자체 버전을 미세 조정하는 일이 자주 포함됩니다.
- **온도가 더 높으면 결과가 더 좋아질까요?**
- **프롬프트 템플릿을 바꾸면 출력 품질에 어떤 영향을 주나요?** 대부분의 LLM 실무자가 가장 많은 시간을 쓰는 부분입니다.

보통은 `gpt-4-turbo`나 `claude-3-opus` 같은 최첨단 모델로 시작해 가능하면 더 작거나 미세 조정된 모델로 옮겨 가게 되며, LLM 실무자가 통제력을 잃는 지점은 수많은 프롬프트 템플릿 버전입니다.

## 검색 평가하기

`deepeval`은 검색을 평가하는 세 가지 LLM 평가 지표를 제공합니다.

- [`ContextualPrecisionMetric`](../docs/metrics-contextual-precision.md): 검색기의 **재순위 지정기** 가 검색 컨텍스트에서 관련성이 더 높은 노드의 순위를 관련 없는 노드보다 높게 매기는지 평가합니다.

- [`ContextualRecallMetric`](../docs/metrics-contextual-recall.md): 검색기의 **임베딩 모델** 이 입력의 컨텍스트를 바탕으로 관련 정보를 정확하게 포착하고 검색할 수 있는지 평가합니다.

- [`ContextualRelevancyMetric`](../docs/metrics-contextual-relevancy.md): 검색기의 **텍스트 청크 크기** 와 **top-K** 가 관련 없는 내용을 많이 포함하지 않고 정보를 검색할 수 있는지 평가합니다.

!!! note "Note"
    이 세 지표가 검색 컨텍스트의 품질에 영향을 주는 주요 하이퍼파라미터를 모두 다루는 것은 우연이 아닙니다. 포괄적인 평가 결과를 얻으려면 세 지표를 모두 함께 사용하는 것을 목표로 하세요.

검색기가 딱 알맞은 양의 정보를 올바른 순서로 검색할 수 있는지 확인하고 싶을 것이므로 **이 세 지표의 조합이 필요합니다**. 검색 단계의 RAG 평가는 생성기에 **깨끗한 데이터** 를 넣어 주는지 확인합니다.

`deepeval`에서 이 세 지표를 사용해 검색기를 쉽게 평가하는 방법은 다음과 같습니다.

```python
from deepeval.metrics import (
    ContextualPrecisionMetric,
    ContextualRecallMetric,
    ContextualRelevancyMetric
)

contextual_precision = ContextualPrecisionMetric()
contextual_recall = ContextualRecallMetric()
contextual_relevancy = ContextualRelevancyMetric()
```

!!! info "Info"
    `deepeval`의 모든 지표는 통과 `threshold`를 설정하고, `strict_mode`와 `include_reason`을 켜고, 말 그대로 **모든** LLM을 평가에 사용할 수 있게 해 줍니다. 계산에 사용하는 알고리즘을 포함한 각 지표의 자세한 내용은 개별 문서 페이지에서 알아볼 수 있습니다.

    - [`ContextualPrecisionMetric`](../docs/metrics-contextual-precision.md)
    - [`ContextualRecallMetric`](../docs/metrics-contextual-recall.md)
    - [`ContextualRelevancyMetric`](../docs/metrics-contextual-relevancy.md)

그런 다음 테스트 케이스를 정의하세요. `deepeval`은 완성된 데이터셋으로 평가를 시작하거나, 평가 시점에 검색과 생성을 수행할 수 있는 유연성을 제공합니다.

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="I'm on an F-1 visa, how long can I stay in the US after graduation?",
    actual_output="You can stay up to 30 days after completing your degree.",
    expected_output="You can stay up to 60 days after completing your degree.",
    retrieval_context=[
        """If you are in the U.S. on an F-1 visa, you are allowed to stay for 60 days after completing
        your degree, unless you have applied for and been approved to participate in OPT."""
    ]
)
```

`input`은 사용자 입력이고, `actual_output`은 RAG 파이프라인의 최종 생성 결과이며, `expected_output`은 이상적인 `actual_output`으로 기대하는 것이고, `retrieval_context`는 검색 단계에서 검색된 텍스트 청크입니다. `expected_output`은 `retrieval_context`에 어떤 정보가 들어 있어야 하는지에 대한 정답 역할을 하므로 필요합니다.

!!! caution "Caution"
    전체 프롬프트 템플릿을 입력으로 포함하면 **안 되며**, 대신 원시 사용자 입력만 포함해야 합니다. 프롬프트 템플릿은 우리가 최적화하려는 독립 변수이기 때문입니다. 자세히 알아보려면 [테스트 케이스 섹션](../docs/evaluation-test-cases.md)을 방문하세요.

마지막으로, 각 지표를 단독으로 사용해 `test_case`를 측정하여 검색기를 평가할 수 있습니다.

```python
...

contextual_precision.measure(test_case)
print("Score: ", contextual_precision.score)
print("Reason: ", contextual_precision.reason)

contextual_recall.measure(test_case)
print("Score: ", contextual_recall.score)
print("Reason: ", contextual_recall.reason)

contextual_relevancy.measure(test_case)
print("Score: ", contextual_relevancy.score)
print("Reason: ", contextual_relevancy.reason)
```

또는 한꺼번에 평가할 수 있으며, 테스트 케이스가 많을 때 유용합니다.

```python
from deepeval import evaluate
...

evaluate(
    test_cases=[test_case],
    metrics=[contextual_precision, contextual_recall, contextual_relevancy]
)
```

이 지표들을 사용하면 여러 하이퍼파라미터의 변경이 각 지표 점수에 어떤 영향을 주는지 쉽게 확인할 수 있습니다.

## 생성 평가하기

`deepeval`은 **범용** 생성을 평가하는 두 가지 LLM 평가 지표를 제공합니다.

- [`AnswerRelevancyMetric`](../docs/metrics-answer-relevancy.md): 생성기의 **프롬프트 템플릿** 이 `retrieval_context`를 바탕으로 관련성 있고 유용한 출력을 내도록 LLM에 지시할 수 있는지 평가합니다.
- [`FaithfulnessMetric`](../docs/metrics-faithfulness.md): 생성기에 사용된 **LLM** 이 환각을 일으키지 않고 **또한** `retrieval_context`에 제시된 사실 정보와 모순되지 않는 정보를 출력할 수 있는지 평가합니다.

!!! note "Note"
    실제로 생성기의 하이퍼파라미터는 검색기의 하이퍼파라미터만큼 명확하게 구분되지 않습니다.

*(사용자 지정 기준으로 생성을 평가하려면 대신 모든 사용자 지정 사용 사례를 다루는 [`GEval`](../docs/metrics-llm-evals.md) 지표를 사용해야 합니다.)*

검색 지표와 마찬가지로, 이 점수들을 함께 사용하면 좋은 LLM 출력이 어떤 모습인지에 대한 사람의 기대와 가장 잘 맞습니다.

시작하려면 지표를 정의하세요.

```python
from deepeval.metrics import AnswerRelevancyMetric, FaithfulnessMetric

answer_relevancy = AnswerRelevancyMetric()
faithfulness = FaithfulnessMetric()
```

그런 다음 테스트 케이스를 만드세요(이전 섹션의 테스트 케이스를 그대로 재사용합니다).

```python
from deepeval.test_case import LLMTestCase

test_case = LLMTestCase(
    input="I'm on an F-1 visa, gow long can I stay in the US after graduation?",
    actual_output="You can stay up to 30 days after completing your degree.",
    expected_output="You can stay up to 60 days after completing your degree.",
    retrieval_context=[
        """If you are in the U.S. on an F-1 visa, you are allowed to stay for 60 days after completing
        your degree, unless you have applied for and been approved to participate in OPT."""
    ]
)
```

마지막으로 개별 평가를 실행하세요.

```python
...

answer_relevancy.measure(test_case)
print("Score: ", answer_relevancy.score)
print("Reason: ", answer_relevancy.reason)

faithfulness.measure(test_case)
print("Score: ", faithfulness.score)
print("Reason: ", faithfulness.reason)
```

또는 더 큰 데이터셋의 일부로 실행하세요.

```python
from deepeval import evaluate
...

evaluate(
    test_cases=[test_case],
    metrics=[answer_relevancy, faithfulness]
)
```

예제 테스트 케이스에서 `actual_output`이 실제로 `retrieval_context`의 정보와 모순된다는 것을 알아차릴 것입니다. 평가를 실행해 `FaithfulnessMetric`이 무엇을 출력하는지 확인해 보세요!

!!! tip "Tip"
    계산 방법을 알아보려면 각 지표의 문서 페이지를 방문하세요.

    - [`AnswerRelevancyMetric`](../docs/metrics-answer-relevancy.md)
    - [`FaithfulnessMetric`](../docs/metrics-faithfulness.md)

### 범용 평가를 넘어서

위에서 언급했듯이 이 RAG 지표들은 유용하지만 매우 범용적입니다. 예를 들어 RAG 기반 챗봇이 블랙 유머로 질문에 답하기를 원한다면 이를 어떻게 평가할 수 있을까요?

여기에서 **어떤** 기준으로든 LLM 출력을 평가할 수 있는 `deepeval`의 `GEval` 지표를 활용할 수 있습니다.

```python
from deepeval.metrics import GEval
from deepeval.test_case import SingleTurnParams
...

dark_humor = GEval(
    name="Dark Humor",
    criteria="Determine how funny the dark humor in the actual output is",
    evaluation_params=[SingleTurnParams.ACTUAL_OUTPUT],
)

dark_humor.measure(test_case)
print("Score: ", dark_humor.score)
print("Reason: ", dark_humor.reason)
```

이 지표를 자세히 알아보려면 [`GEval` 페이지](../docs/metrics-llm-evals.md)를 방문하세요.

## 종단 간 RAG 평가

검색 지표와 생성 지표를 결합하기만 하면 RAG 파이프라인을 종단 간으로 평가할 수 있습니다.

```python
...

evaluate(
    test_cases=test_cases,
    metrics=[
        contextual_precision,
        contextual_recall,
        contextual_relevancy,
        answer_relevancy,
        faithfulness,
        # Optionally include any custom metrics
        dark_humor
    ]
)
```

## CI/CD에서 RAG 시스템 단위 테스트하기

`deepeval`을 사용하면 CI 환경에서 RAG 애플리케이션을 쉽게 단위 테스트할 수 있습니다. 여기서는 GitHub Actions와 GitHub 워크플로를 예로 사용하겠습니다. 먼저 테스트 파일을 만드세요.

```python title="test_rag.py"
from deepeval import assert_test
from deepeval.dataset import EvaluationDataset, Golden
from deepeval.test_case import LLMTestCase
from deepeval.metrics import AnswerRelevancyMetric
...

dataset = EvaluationDataset(goldens=[...])
for goldens in dataset.goldens:
  dataset.add_test_case(...) # convert golden to test case

@pytest.mark.parametrize(
    "test_case",
    dataset.test_cases,
)
def test_rag(test_case: LLMTestCase):
    # metrics is the list of RAG metrics as shown in previous sections
    assert_test(test_case, metrics)
```

그런 다음 CLI에서 `deepeval test run`을 실행하기만 하면 됩니다(TypeScript에서는 스크립트를 직접 실행하세요).

```bash
deepeval test run test_rag.py
```

!!! note "Note"
    `deepeval test run`이 제공하는 모든 것은 [여기(병렬화, 캐싱, 오류 처리 등 포함)](../docs/evaluation-flags-and-configs.md#flags-for-deepeval-test-run)에서 알아볼 수 있습니다.

모든 지표를 포함했다면 GitHub 워크플로 `.YAML` 파일에 넣으세요.

```yaml title=".github/workflows/rag-testing.yml"
name: RAG Testing

on:
  push:
  pull:

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
        # Some extra steps to setup and install dependencies,
        # and set OPENAI_API_KEY if you're using GPT models for evaluation

      - name: Run deepeval tests
        run: poetry run deepeval test run test_rag.py
```

**이제 끝났습니다 🎉!** CI/CD에서 RAG 애플리케이션을 자동으로 단위 테스트하는 워크플로를 설정했습니다.

!!! info "Info"
    병렬 처리와 캐싱 플래그를 포함해 파이프라인에서 `deepeval`을 실행하는 방법은 [CI/CD에서의 단위 테스트](../docs/evaluation-unit-testing-in-ci-cd.md)를 참고하세요.

## 멀티턴 RAG 평가

위의 모든 내용은 쿼리 하나, 검색 하나, 생성 하나로 이루어진 단일 턴 RAG를 다룹니다. 하지만 많은 RAG 애플리케이션은 대화형입니다. 주문 세부 정보를 검색하는 고객 지원 챗봇, 여러 단계의 조사에 걸쳐 문서를 가져오는 연구 어시스턴트, 대화가 진행됨에 따라 관련 코드 조각을 가져오는 코딩 코파일럿이 그 예입니다.

멀티턴 RAG에서는 검색이 **턴마다** 일어납니다. 사용자의 세 번째 질문은 첫 번째 턴에서 논의한 내용에 의존할 수 있으며, 이는 검색 쿼리 자체가 대화 기록에 의해 만들어진다는 뜻입니다. 그래서 단일 턴 지표로는 감지할 수 없는 고유한 실패 유형이 생깁니다.

- **컨텍스트 이탈**: 대화가 원래 주제에서 멀어짐에 따라 검색기가 점점 더 관련 없는 문서를 가져옵니다
- **중복 검색**: 새롭고 관련성 있는 정보를 검색하는 대신 같은 청크를 여러 턴에 걸쳐 반복해서 가져옵니다
- **턴 간 환각**: 생성기가 서로 다른 턴의 검색 컨텍스트에서 온 정보를 섞어, 어느 한 컨텍스트로도 뒷받침되지 않는 주장을 만듭니다

### 멀티턴 RAG 지표

`deepeval`은 모든 단일 턴 RAG 지표의 멀티턴 버전을 제공합니다. 슬라이딩 윈도 방식을 사용해 주변 대화의 맥락 속에서 검색 품질을 평가합니다.

| 단일 턴 지표 | 멀티턴 버전 | 턴마다 평가하는 것 |
| --- | --- | --- |
| `ContextualPrecisionMetric` | `TurnContextualPrecisionMetric` | 검색 결과에서 관련 있는 컨텍스트의 순위가 더 높은지 |
| `ContextualRecallMetric` | `TurnContextualRecallMetric` | 검색된 컨텍스트에 관련 정보가 모두 담겨 있는지 |
| `ContextualRelevancyMetric` | `TurnContextualRelevancyMetric` | 검색된 컨텍스트가 사용자의 입력과 관련이 있는지 |
| `FaithfulnessMetric` | `TurnFaithfulnessMetric` | 어시스턴트의 응답이 검색된 컨텍스트에 근거하는지 |

### 멀티턴 RAG 평가 설정하기

멀티턴 RAG 평가는 `LLMTestCase` 대신 `ConversationalTestCase`를 사용합니다. 핵심적인 차이는 `retrieval_context`가 테스트 케이스 자체가 아니라 개별 `Turn`에 있다는 것입니다. 턴마다 자체 검색 단계가 있기 때문입니다.

```python
from deepeval import evaluate
from deepeval.test_case import Turn, ConversationalTestCase
from deepeval.metrics import (
    TurnFaithfulnessMetric,
    TurnContextualRelevancyMetric,
    TurnContextualPrecisionMetric,
    TurnContextualRecallMetric,
)

convo_test_case = ConversationalTestCase(
    expected_outcome="User understands the visa policy and OPT options",
    turns=[
        Turn(role="user", content="I'm on an F-1 visa, how long can I stay after graduation?"),
        Turn(
            role="assistant",
            content="You can stay up to 60 days after completing your degree.",
            retrieval_context=[
                "F-1 visa holders are allowed to stay for 60 days after completing their degree, unless approved for OPT."
            ]
        ),
        Turn(role="user", content="What is OPT and how do I apply?"),
        Turn(
            role="assistant",
            content="OPT is Optional Practical Training. You can apply through your school's international office up to 90 days before graduation.",
            retrieval_context=[
                "Optional Practical Training (OPT) allows F-1 students to work in their field of study for up to 12 months.",
                "Students must apply for OPT through their designated school official (DSO) up to 90 days before their program end date."
            ]
        ),
    ]
)

evaluate(
    test_cases=[convo_test_case],
    metrics=[
        TurnFaithfulnessMetric(),
        TurnContextualRelevancyMetric(),
        TurnContextualPrecisionMetric(),
        TurnContextualRecallMetric(),
    ]
)
```

### 멀티턴 RAG에 시뮬레이션 사용하기

자동화된 벤치마크에는 `ConversationSimulator`를 사용하고, 지표가 필요한 데이터를 갖도록 모델 콜백에서 `retrieval_context`를 반환하세요.

```python
from deepeval.test_case import Turn
from deepeval.simulator import ConversationSimulator

async def model_callback(input: str, turns: list, thread_id: str) -> Turn:
    result = await your_rag_app(input, turns)
    return Turn(
        role="assistant",
        content=result["response"],
        retrieval_context=result["retrieved_chunks"],
    )

simulator = ConversationSimulator(model_callback=model_callback)
test_cases = simulator.simulate(conversational_goldens=[...])
```

콜백이 `retrieval_context`가 있는 `Turn`을 반환하므로, 시뮬레이션된 `ConversationalTestCase`는 추가 연결 작업 없이 곧바로 멀티턴 RAG 지표에 사용할 수 있습니다.

!!! info "Info"
    시뮬레이션과 콜백 패턴을 더 깊이 알아보려면 [멀티턴 시뮬레이션 안내서](guides-multi-turn-simulation.md)를 참고하세요. 사용할 수 있는 모든 멀티턴 지표는 [멀티턴 평가 지표 안내서](guides-multi-turn-evaluation-metrics.md)를 참고하세요.

## 하이퍼파라미터 최적화하기

`deepeval`에서는 텍스트 청크 크기, top-K, 임베딩 모델, LLM 등의 하이퍼파라미터를 각 테스트 실행에 연결할 수 있으므로, 하이퍼파라미터를 바꾸면 평가 결과가 어떻게 달라지는지 확인할 수 있습니다. 테스트 파일에 다음 몇 줄의 코드를 추가하면 테스트 실행마다 하이퍼파라미터를 기록하기 시작합니다.

```python title="test_rag.py"
import deepeval

...

@deepeval.log_hyperparameters
def custom_parameters():
    return {
        "model": "gpt-4",
        "prompt template": "...",
        "embedding model": "text-embedding-3-large",
        "chunk size": 1000,
        "k": 5,
        "temperature": 0
    }
```

!!! tip "Tip"
    기록할 사용자 지정 매개변수가 없으면 빈 딕셔너리 `{}`를 반환하기만 하면 됩니다. 하이퍼파라미터는 각 테스트 실행과 함께 저장되며, SQLite [로컬 백엔드](../docs/evaluation-local-backend-storage.md)를 사용하면 여러 실행에 걸쳐 구성별로 점수를 쿼리할 수 있습니다.

**축하합니다 🎉!** RAG 평가에 관해 알아야 할 내용 대부분을 배웠습니다.

추가 질문이 있으면 [DeepEval Discord 서버](https://discord.com/invite/a3K9c8GRGt)에 와서 질문해 주세요. 언제든 환영합니다.

## 자주 묻는 질문

??? question "RAG 평가란 무엇인가요?"
    RAG 평가는 검색 증강 생성 파이프라인이 얼마나 잘 수행하는지 측정하는 과정입니다. 검색기(올바른 컨텍스트를 가져오는가?)와 생성기(그 컨텍스트를 사용해 충실하고 관련성 있는 답변을 만드는가?)를 모두 측정합니다. DeepEval은 이 계층들을 따로 평가하므로 구성 요소 수준에서 실패를 디버깅할 수 있습니다.

??? question "RAG에는 어떤 지표를 사용해야 하나요?"
    검색기에는 `ContextualRelevancyMetric`, `ContextualPrecisionMetric`, `ContextualRecallMetric`을, 생성기에는 `AnswerRelevancyMetric`과 `FaithfulnessMetric`을 사용하세요. 다섯 가지를 모두 사용하면 구성 요소 수준을 빠짐없이 다룰 수 있습니다.

??? question "RAG 트라이어드란 무엇인가요?"
    RAG 트라이어드는 `AnswerRelevancyMetric`, `FaithfulnessMetric`, `ContextualRelevancyMetric`으로 이루어진 무참조 지표 세 가지입니다. 레이블이 있는 `expected_output` 없이 RAG를 종단 간으로 평가할 수 있게 해 줍니다. 자세한 내용은 [RAG 트라이어드 안내서](guides-rag-triad.md)를 참고하세요.

??? question "RAG를 평가하려면 기대 출력이 필요한가요?"
    아니요. RAG 트라이어드를 사용하면 레이블 없이 RAG를 평가할 수 있습니다. `ContextualPrecisionMetric`과 `ContextualRecallMetric` 같은 참조 기반 지표에는 `expected_output`이 필요하지만, 이들은 선택 사항이며 더 엄격한 검색 평가를 원할 때 사용합니다.

??? question "멀티턴 RAG는 어떻게 평가하나요?"
    검색이 있는 턴마다 자체 `retrieval_context`가 있는 `ConversationalTestCase`에 대해 멀티턴 RAG 지표인 `TurnFaithfulnessMetric`, `TurnContextualRelevancyMetric`, `TurnContextualPrecisionMetric`, `TurnContextualRecallMetric`을 사용하세요.

??? question "CI/CD에서 RAG 평가를 실행할 수 있나요?"
    네. 테스트 파일에서 `assert_test`를 사용하고 CI 파이프라인에서 `deepeval test run`으로 실행하세요. 점수가 기준에 미달하면 빌드가 실패하므로 RAG의 회귀가 운영 환경에 도달하지 않습니다.

??? question "평가를 사용해 RAG 하이퍼파라미터를 어떻게 조정하나요?"
    각 RAG 지표는 특정 하이퍼파라미터에 대응합니다. 컨텍스트 관련성은 청크 크기, top-K, 임베딩 모델에, 충실성은 LLM 선택에, 답변 관련성은 프롬프트 템플릿에 대응합니다. `@deepeval.log_hyperparameters`로 구성별 점수를 추적하세요. 각 테스트 실행과 함께 저장되므로 어떤 조합의 성능이 가장 좋은지 비교할 수 있습니다.
