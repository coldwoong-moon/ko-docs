<!-- 원문: https://arize.com/docs/phoenix/evaluation/how-to-evals/batch-evaluations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 일괄 평가

## 데이터프레임 평가 메서드(Python 전용)

* 동기 데이터프레임 평가를 위한 `evaluate_dataframe`
* 속도를 최적화하고 동시성을 지정할 수 있는 비동기 버전인 `async_evaluate_dataframe`

두 메서드 모두 pandas 데이터프레임에 대해 여러 평가자를 실행합니다. 출력은 점수마다 열 두 개가 추가된 데이터프레임입니다.

1. `{score_name}_score`에는 Python 딕셔너리가 들어 있으며, 평가가 실패하면 `None`입니다.
2. `{evaluator_name}_execution_details`에는 `status`, `exceptions`, `execution_seconds`가 있는 딕셔너리가 들어 있습니다. 상태 값은 `DID NOT RUN`, `COMPLETED`, `COMPLETED WITH RETRIES`, `FAILED`입니다.

#### 참고:

* 평가자가 데이터프레임 열과 일치하도록 미리 평가자에 `input_mappings`를 바인드하세요.
* 실패한 평가: 평가가 실패하면 실패 세부 정보가 execution\_details 열에 기록되고 점수는 None이 됩니다.

#### 예제

1. 둘 이상의 점수를 반환하는 평가자:

```python
import pandas as pd

from phoenix.evals import evaluate_dataframe
from phoenix.evals.metrics import PrecisionRecallFScore

precision_recall_fscore = PrecisionRecallFScore(positive_label="Yes")

df = pd.DataFrame(
    {
        "output": [["Yes", "Yes", "No"], ["Yes", "No", "No"]],
        "expected": [["Yes", "No", "No"], ["Yes", "No", "No"]],
    }
)

result = evaluate_dataframe(dataframe=df, evaluators=[precision_recall_fscore])
result.head()
```

2. 여러 평가자를 실행하며 그중 하나를 input\_mapping으로 바인드한 예:

```python
from phoenix.evals import bind_evaluator, evaluate_dataframe
from phoenix.evals.llm import LLM
from phoenix.evals.metrics import FaithfulnessEvaluator, exact_match

df = pd.DataFrame(
    {
        # exact_match columns
        "output": ["Yes", "Yes", "No"],
        "expected": ["Yes", "No", "No"],
        # faithfulness columns (need mapping)
        "context": ["This is a test", "This is another test", "This is a third test"],
        "query": [
            "What is the name of this test?",
            "What is the name of this test?",
            "What is the name of this test?",
        ],
        "response": ["First test", "Another test", "Third test"],
    }
)

llm = LLM(provider="openai", model="gpt-4o")
faithfulness_evaluator = bind_evaluator(
    FaithfulnessEvaluator(llm=llm), {"input": "query", "output": "response"}
)

result = evaluate_dataframe(dataframe=df, evaluators=[exact_match, faithfulness_evaluator])
result.head()
```

3. 비동기 평가

```python
from phoenix.evals.llm import LLM
from phoenix.evals.metrics import FaithfulnessEvaluator
from phoenix.evals import async_evaluate_dataframe

df = pd.DataFrame(
    {
        "context": ["This is a test", "This is another test", "This is a third test"],
        "input": [
            "What is the name of this test?",
            "What is the name of this test?",
            "What is the name of this test?",
        ],
        "output": ["First test", "Another test", "Third test"],
    }
)

llm = LLM(provider="openai", model="gpt-4o")
faithfulness_evaluator = FaithfulnessEvaluator(llm=llm)

result = await async_evaluate_dataframe(dataframe=df, evaluators=[faithfulness_evaluator], concurrency=5)
result.head()
```

## 다음 단계

- [실험](../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [트레이스에 평가 실행하기](../../tracing/how-to-tracing/feedback-and-annotations/evaluating-phoenix-traces.md): 프로젝트 트레이스에 평가를 실행하고 결과를 Phoenix에 업로드합니다.
