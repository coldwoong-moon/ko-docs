<!-- 원문: https://docs.ragas.io/en/stable/tutorials/prompt/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 평가

이 튜토리얼에서는 AI 시스템의 일부인 프롬프트, 여기서는 영화 리뷰 감성 분류기를 평가하는 간단한 평가 파이프라인을 작성합니다. 이 튜토리얼을 마치면 평가 주도 개발로 단일 프롬프트를 평가하고 반복 개선하는 방법을 알게 됩니다.

```mermaid
flowchart LR
    A["'This movie was amazing!<br/>Great acting and plot.'"] --> B["Classifier Prompt"]
    B --> C["Positive"]
```


먼저 영화 리뷰를 긍정 또는 부정으로 분류하는 간단한 프롬프트를 테스트합니다.

우선 ragas examples를 설치하고 OpenAI API 키를 설정했는지 확인하세요.

```bash
pip install ragas[examples]
export OPENAI_API_KEY = "your_openai_api_key"
```

이제 프롬프트를 테스트합니다.

```bash
python -m ragas_examples.prompt_evals.prompt
```

이 명령은 입력 `"The movie was fantastic and I loved every moment of it!"`을 테스트하며 `"positive"`를 출력해야 합니다.

> **💡 빠른 시작**: 전체 평가가 동작하는 모습을 보려면, 모든 것을 실행하고 CSV 결과를 자동으로 생성하는 [처음부터 끝까지 실행하는 명령](#running-the-example-end-to-end)으로 바로 건너뛰세요.

다음으로 프롬프트를 위한 샘플 입력과 기대 출력을 몇 개 작성합니다. 그런 다음 이를 CSV 파일로 변환합니다.

```python
import pandas as pd

samples = [
    {"text": "I loved the movie! It was fantastic.", "label": "positive"},
    {"text": "The movie was terrible and boring.", "label": "negative"},
    {"text": "It was an average film, nothing special.", "label": "positive"},
    {"text": "Absolutely amazing! Best movie of the year.", "label": "positive"},
]
pd.DataFrame(samples).to_csv("datasets/test_dataset.csv", index=False)
```

이제 이 작업에서 프롬프트의 성능을 측정할 방법이 필요합니다. 프롬프트의 출력을 기대 출력과 비교하고 그 결과에 따라 pass/fail을 출력하는 지표를 정의합니다.

```python
from ragas.metrics import discrete_metric
from ragas.metrics.result import MetricResult


@discrete_metric(name="accuracy", allowed_values=["pass", "fail"])
def my_metric(prediction: str, actual: str):
    """Calculate accuracy of the prediction."""
    return (
        MetricResult(value="pass", reason="")
        if prediction == actual
        else MetricResult(value="fail", reason="")
    )
```

다음으로 테스트 데이터셋에서 프롬프트를 실행하고, 지표로 평가하고, 결과를 csv 파일에 저장하는 실험 루프를 작성합니다.

```python
from ragas import experiment


@experiment()
async def run_experiment(row):

    response = run_prompt(row["text"])
    score = my_metric.score(prediction=response, actual=row["label"])

    experiment_view = {
        **row,
        "response": response,
        "score": score.value,
    }
    return experiment_view
```

이제 프롬프트를 변경할 때마다 실험을 실행해 프롬프트의 성능에 어떤 영향을 주는지 확인할 수 있습니다.

### 추가 매개변수 전달하기

모델이나 구성 같은 추가 매개변수를 실험 함수에 전달할 수 있습니다.

```python
@experiment()
async def run_experiment(row, model):
    response = run_prompt(row["text"], model=model)
    score = my_metric.score(prediction=response, actual=row["label"])

    experiment_view = {
        **row,
        "response": response,
        "score": score.value,
    }
    return experiment_view


# Run with specific parameters
run_experiment.arun(dataset, "gpt-4")

# Or use keyword arguments
run_experiment.arun(dataset, model="gpt-4o")
``` 


## 예제를 처음부터 끝까지 실행하기

1. OpenAI API 키를 설정합니다
```bash
export OPENAI_API_KEY = "your_openai_api_key"
```
2. 평가를 실행합니다
```bash
python -m ragas_examples.prompt_evals.evals
```

이 명령은 다음을 수행합니다.

- 샘플 영화 리뷰로 테스트 데이터셋을 만듭니다
- 각 샘플에 감성 분류 프롬프트를 실행합니다
- 정확도 지표로 결과를 평가합니다
- 결과와 함께 모든 것을 CSV 파일로 내보냅니다

짜잔! Ragas로 첫 평가를 성공적으로 실행했습니다. 이제 `experiments/experiment_name.csv` 파일을 열어 결과를 살펴볼 수 있습니다.
