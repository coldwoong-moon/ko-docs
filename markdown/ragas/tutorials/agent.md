<!-- 원문: https://docs.ragas.io/en/stable/tutorials/agent/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 에이전트 평가하기

이 튜토리얼은 Ragas로 AI 에이전트를 평가하는 방법을 보여 줍니다. 구체적으로는 원자적 연산과 함수 호출 기능을 사용해 복잡한 식을 풀 수 있는 수학 에이전트를 다룹니다. 이 튜토리얼을 마치면 평가 주도 개발로 에이전트를 평가하고 반복 개선하는 방법을 알게 됩니다.

```mermaid
graph TD
    A[User Input<br/>Math Expression] --> B[MathToolsAgent]

    subgraph LLM Agent Loop
        B --> D{Need to use a Tool?}
        D -- Yes --> E[Call Tool<br/>add/sub/mul/div]
        E --> F[Tool Result]
        F --> B
        D -- No --> G[Emit Final Answer]
    end

    G --> H[Final Answer]
```

먼저 원자적 연산과 함수 호출 기능을 사용해 수식을 풀 수 있는 간단한 에이전트를 테스트합니다.

```bash
python -m ragas_examples.agent_evals.agent
```

다음으로 에이전트를 위한 샘플 식과 기대 출력을 몇 개 만든 다음, 이를 CSV 파일로 변환합니다.

```python
import pandas as pd

dataset = [
    {"expression": "(2 + 3) * (4 - 1)", "expected": 15},
    {"expression": "5 * (6 + 2)", "expected": 40},
    {"expression": "10 - (3 + 2)", "expected": 5},
]

df = pd.DataFrame(dataset)
df.to_csv("datasets/test_dataset.csv", index=False)
```

에이전트의 성능을 평가하기 위해, 에이전트의 출력이 기대 출력의 일정한 허용 오차 안에 있는지 비교하고 그 결과에 따라 1/0을 반환하는 비LLM 지표를 정의합니다.

```python
from ragas.metrics import numeric_metric
from ragas.metrics.result import MetricResult


@numeric_metric(name="correctness")
def correctness_metric(prediction: float, actual: float):
    """Calculate correctness of the prediction."""
    if isinstance(prediction, str) and "ERROR" in prediction:
        return 0.0
    result = 1.0 if abs(prediction - actual) < 1e-5 else 0.0
    return MetricResult(
        value=result, reason=f"Prediction: {prediction}, Actual: {actual}"
    )
```

다음으로 테스트 데이터셋에서 에이전트를 실행하고, 지표로 평가하고, 결과를 CSV 파일에 저장하는 실험 루프를 작성합니다.

```python
from ragas import experiment


@experiment()
async def run_experiment(row):
    expression = row["expression"]
    expected_result = row["expected"]

    # Get the model's prediction
    prediction = math_agent.solve(expression)

    # Calculate the correctness metric
    correctness = correctness_metric.score(
        prediction=prediction.get("result"), actual=expected_result
    )

    return {
        "expression": expression,
        "expected_result": expected_result,
        "prediction": prediction.get("result"),
        "log_file": prediction.get("log_file"),
        "correctness": correctness.value,
    }
```

이제 에이전트를 변경할 때마다 실험을 실행해 에이전트의 성능에 어떤 영향을 주는지 확인할 수 있습니다.

## 예제를 처음부터 끝까지 실행하기

1. OpenAI API 키를 설정합니다
```bash
export OPENAI_API_KEY="your_api_key_here"
```

2. 평가를 실행합니다
```bash
python -m ragas_examples.agent_evals.evals
``` 

짜잔! Ragas로 AI 에이전트를 성공적으로 평가했습니다. 이제 `experiments/experiment_name.csv` 파일을 열어 결과를 볼 수 있습니다.
