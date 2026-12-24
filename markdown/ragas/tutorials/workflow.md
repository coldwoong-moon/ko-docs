<!-- 원문: https://docs.ragas.io/en/stable/tutorials/workflow/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AI 워크플로 평가하기

이 튜토리얼은 Ragas로 AI 워크플로를 평가하는 방법을 보여 줍니다. 여기서는 간단한 사용자 지정 이메일 지원 분류 워크플로를 사용합니다. 이 튜토리얼을 마치면 평가 주도 개발로 워크플로를 평가하고 반복 개선하는 방법을 알게 됩니다.

```mermaid
flowchart LR
    A["Email Query"] --> B["Rule based Info Extractor"]
    B --> C["Template + LLM Response"]
    C --> D["Email Reply"]
```

먼저 이메일에서 필요한 정보를 추출하고, 올바른 템플릿으로 보내고, LLM으로 응답을 생성하는 간단한 워크플로를 테스트합니다.

```bash
python -m ragas_examples.workflow_eval.workflow
```


다음으로 워크플로를 위한 샘플 이메일 쿼리와 기대 출력을 몇 개 작성합니다. 그런 다음 이를 CSV 파일로 변환합니다.

```python
import pandas as pd

dataset_dict = [
    {
        "email": "Hi, I'm getting error code XYZ-123 when using version 2.1.4 of your software. Please help!",
        "pass_criteria": "category Bug Report; product_version 2.1.4; error_code XYZ-123; response references both version and error code",
    },
    {
        "email": "I need to dispute invoice #INV-2024-001 for 299.99 dollars. The charge seems incorrect.",
        "pass_criteria": "category Billing; invoice_number INV-2024-001; amount 299.99; response references invoice and dispute process",
    },
]
pd.DataFrame(dataset_dict).to_csv("datasets/test_dataset.csv", index=False)
```

워크플로의 성능을 평가하기 위해, 워크플로의 출력을 통과 기준과 비교하고 그 결과에 따라 pass/fail을 출력하는 LLM 기반 지표를 정의합니다.

```python
from ragas.metrics import DiscreteMetric

my_metric = DiscreteMetric(
    name="response_quality",
    prompt="Evaluate the response based on the pass criteria: {pass_criteria}. Does the response meet the criteria? Return 'pass' or 'fail'.\nResponse: {response}",
    allowed_values=["pass", "fail"],
)
```

다음으로 테스트 데이터셋에서 워크플로를 실행하고, 지표로 평가하고, 결과를 CSV 파일에 저장하는 평가 실험 루프를 작성합니다.

```python
from ragas import experiment


@experiment()
async def run_experiment(row):
    response = workflow_client.process_email(row["email"])

    score = my_metric.score(
        llm=llm,
        response=response.get("response_template", " "),
        pass_criteria=row["pass_criteria"],
    )

    experiment_view = {
        **row,
        "response": response.get("response_template", " "),
        "score": score.value,
        "score_reason": score.reason,
    }
    return experiment_view
```

이제 워크플로를 변경할 때마다 실험을 실행해 워크플로의 성능에 어떤 영향을 주는지 확인할 수 있습니다. 그런 다음 이전 결과와 비교해 얼마나 개선되거나 나빠졌는지 확인하세요.

## 예제를 처음부터 끝까지 실행하기
1. OpenAI API 키를 설정합니다
```bash
export OPENAI_API_KEY="your_openai_api_key"
```

2. 실험을 실행합니다
```bash
python -m ragas_examples.workflow_eval.evals
```

짜잔! Ragas로 첫 평가를 성공적으로 실행했습니다. 이제 `experiments/experiment_name.csv` 파일을 열어 결과를 살펴볼 수 있습니다.
