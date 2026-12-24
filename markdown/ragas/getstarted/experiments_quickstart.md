<!-- 원문: https://docs.ragas.io/en/stable/getstarted/experiments_quickstart/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 첫 실험 실행하기

이 튜토리얼은 `@experiment` 데코레이터와 로컬 CSV 백엔드를 사용해 Ragas로 첫 실험을 실행하는 과정을 안내합니다.

## 사전 요구 사항

- Python 3.9 이상
- Ragas 설치([설치](install.md) 참고)

## Hello World 👋

![](../../../ragas/_static/imgs/experiments_quickstart/hello_world.gif.webp)

### 1. 설치하기(아직 하지 않았다면)

```bash
pip install ragas
```

### 2. `hello_world.py` 만들기

다음 내용을 새 파일에 복사하고 `hello_world.py`로 저장하세요.

```python
import numpy as np
from ragas import Dataset, experiment
from ragas.metrics import MetricResult, discrete_metric


# Define a custom metric for accuracy
@discrete_metric(name="accuracy_score", allowed_values=["pass", "fail"])
def accuracy_score(response: str, expected: str):
    result = "pass" if expected.lower().strip() == response.lower().strip() else "fail"
    return MetricResult(value=result, reason=f"Match: {result == 'pass'}")


# Mock application endpoint that simulates an AI application response
def mock_app_endpoint(**kwargs) -> str:
    return np.random.choice(["Paris", "4", "Blue Whale", "Einstein", "Python"])


# Create an experiment that uses the mock application endpoint and the accuracy metric
@experiment()
async def run_experiment(row):
    response = mock_app_endpoint(query=row.get("query"))
    accuracy = accuracy_score.score(
        response=response, expected=row.get("expected_output")
    )
    return {**row, "response": response, "accuracy": accuracy.value}


if __name__ == "__main__":
    import asyncio

    # Create dataset inline
    dataset = Dataset(name="test_dataset", backend="local/csv", root_dir=".")
    test_data = [
        {"query": "What is the capital of France?", "expected_output": "Paris"},
        {"query": "What is 2 + 2?", "expected_output": "4"},
        {"query": "What is the largest animal?", "expected_output": "Blue Whale"},
        {
            "query": "Who developed the theory of relativity?",
            "expected_output": "Einstein",
        },
        {
            "query": "What programming language is named after a snake?",
            "expected_output": "Python",
        },
    ]

    for sample in test_data:
        dataset.append(sample)
    dataset.save()

    # Run experiment
    _ = asyncio.run(run_experiment.arun(dataset, name="first_experiment"))
```

### 3. 생성된 파일 살펴보기

```bash
tree .
```

다음과 같이 보여야 합니다.

```
├── datasets
│   └── test_dataset.csv
└── experiments
    └── first_experiment.csv
```

### 4. 첫 실험의 결과 보기

```bash
open experiments/first_experiment.csv
```

출력 미리 보기:

![](../../../ragas/_static/imgs/experiments_quickstart/output_first_experiment.png.webp)

## 다음 단계

- [실험(개념)](../concepts/experimentation.md)에서 실험의 바탕이 되는 개념을 알아보세요
- [지표](../concepts/metrics/index.md)에서 평가 지표를 살펴보세요
