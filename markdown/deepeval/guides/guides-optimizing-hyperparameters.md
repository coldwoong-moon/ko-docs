<!-- 원문: https://deepeval.com/guides/guides-optimizing-hyperparameters | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 애플리케이션의 하이퍼파라미터 최적화하기

LLM 평가와 테스트는 회귀를 잡아내고 LLM 애플리케이션이 제대로 동작하는지 점검하는 것 외에도, LLM 애플리케이션에 가장 좋은 하이퍼파라미터를 고르는 데 중추적인 역할을 합니다.

!!! info "Info"
    `deepeval`에서 하이퍼파라미터는 LLM 애플리케이션의 최종 `actual_output`에 영향을 주는 독립 변수를 가리키며, 사용하는 LLM, 프롬프트 템플릿, 온도 등이 포함됩니다.

## 어떤 하이퍼파라미터를 반복해서 개선해야 하나요?

일반적으로 반복해서 개선해야 하는 하이퍼파라미터는 다음과 같습니다.

- **모델**: 생성에 사용할 LLM입니다.
- **프롬프트 템플릿**: 생성에 사용할 프롬프트 템플릿의 변형입니다.
- **온도**: 생성에 사용할 온도 값입니다.
- **최대 토큰 수**: LLM 생성에 설정할 최대 토큰 한도입니다.
- **top-K**: RAG 파이프라인에서 `retrieval_context`에 들어가는 검색된 노드의 수입니다.
- **청크 크기**: RAG 파이프라인에서 `retrieval_context`에 들어가는 검색된 노드의 크기입니다.
- **재순위 지정 모델**: RAG 파이프라인에서 `retrieval_context`에 들어가는 검색된 노드의 순위를 다시 매기는 데 사용하는 모델입니다.

!!! tip "Tip"
    이전 [RAG 평가](guides-rag-evaluation.md) 안내서에서 `deepeval`의 RAG 지표가 RAG 파이프라인에서 사용하는 많은 하이퍼파라미터를 반복해서 개선하는 데 어떻게 도움이 되는지 이미 보았습니다.

## 최적의 하이퍼파라미터 조합 찾기

최적의 하이퍼파라미터 조합을 찾으려면 다음을 하기만 하면 됩니다.

- 평가 기준에 맞는 하나 또는 여러 개의 [LLM 평가 지표](#metrics-introduction) 선택하기
- 현재 하이퍼파라미터 조합을 바탕으로 **평가 시점에** `actual_outputs`를 생성하면서, 중첩된 for 루프로 평가 실행하기

!!! note "Note"
    실제로는 반드시 평가 시점에 `actual_outputs`를 생성해야 하는 것은 아니며 미리 계산된 `actual_outputs`의 데이터셋으로 평가할 수도 있습니다. 하지만 이 방법이 통하려면 각 [`LLMTestCase`](../docs/evaluation-test-cases.md)의 `actual_outputs`를 하이퍼파라미터 조합으로 제대로 식별할 수 있어야 합니다.

`AnswerRelevancyMetric`을 척도로 사용해 최적의 모델과 프롬프트 템플릿 하이퍼파라미터 조합을 찾는 방법을 보여 주는 간단한 가상 예제를 살펴보겠습니다. 먼저 특정 하이퍼파라미터 조합을 바탕으로 `LLMTestCase`의 `actual_output`을 생성하는 함수를 정의하세요.

```python
from typing import List
from deepeval.test_case import LLMTestCase

# Hypothetical helper function to construct LLMTestCases
def construct_test_cases(model: str, prompt_template: str) : List[LLMTestCase]:
    # Hypothetical functions for you to implement
    prompt = format_prompt_template(prompt_template)
    llm = get_llm(model)

    test_cases : List[LLMTestCase] = []
    for input in list_of_inputs:
        test_case = LLMTestCase(
            input=input,
            # Hypothetical function to generate actual outputs
            # at evaluation time based on your hyperparameters!
            actual_output=generate_actual_output(llm, prompt)
        )
        test_cases.append(test_case)

    return test_cases
```

!!! info "Info"
    각 `evaluate()` 호출은 하이퍼파라미터가 연결된 테스트 실행을 저장합니다. 모든 조합에 걸쳐 모델이나 프롬프트 템플릿별로 점수를 쿼리하려면 SQLite [로컬 백엔드](../docs/evaluation-local-backend-storage.md)로 전환하세요.

    ```bash
    deepeval set-local-store sqlite
    ```

그런 다음 `AnswerRelevancyMetric`을 정의하고 이 도우미 함수를 사용해 `LLMTestCase`를 구성하세요.

```python
from deepeval import evaluate
from deepeval.metrics import AnswerRelevancyMetric
...

# Define metric(s)
metric = AnswerRelevancyMetric()

# Start the nested for-loop
for model in models:
    for prompt_template in prompt_templates:
        evaluate(
            test_cases=construct_test_cases(model, prompt_template),
            metrics=[metric],
            # log hyperparameters associated with this batch of test cases
            hyperparameter={
                "model": model,
                "prompt template": prompt_template
            }
        )
```

!!! tip "Tip"
    여기에서는 `AnswerRelevancyMetric`을 예로 사용할 뿐이며, LLM 애플리케이션을 평가하려는 사용자 지정 기준에 따라 알맞은 [LLM 평가 지표](../docs/metrics-introduction.md)를 선택해야 한다는 점을 기억하세요.

## CI/CD에서 하이퍼파라미터 추적하기

CI/CD 파이프라인에서 테스트 중에 사용한 하이퍼파라미터를 추적할 수도 있습니다. 실패하는 테스트 실행과 연관된 하이퍼파라미터 조합을 짚어낼 수 있으므로 도움이 됩니다.

테스트 파일에서 테스트 함수를 정의하고 하이퍼파라미터를 기록하세요.

```python title="test_file.py"
import pytest
import deepeval

from deepeval import assert_test
from deepeval.test_case import LLMTestCase
from deepeval.metrics import AnswerRelevancyMetric

test_cases = [...]

# Loop through test cases using Pytest
@pytest.mark.parametrize(
    "test_case",
    test_cases,
)
def test_customer_chatbot(test_case: LLMTestCase):
    answer_relevancy_metric = AnswerRelevancyMetric(threshold=0.5)
    assert_test(test_case, [answer_relevancy_metric])

# You should aim to make these values dynamic
@deepeval.log_hyperparameters
def hyperparameters():
    return {
        "model": "gpt-4",
        "prompt template": "...",
        "temperature": 1,
        "chunk size": 500
    }
```

마지막으로 `deepeval test run`을 실행하세요.

```bash
deepeval test run test_file.py
```

다음 안내서에서는 하이퍼파라미터를 고를 때 평가를 더 세밀하게 제어하고 싶은 경우를 위해 사용자 지정 LLM 평가 지표를 직접 만드는 방법을 보여 드리겠습니다.
