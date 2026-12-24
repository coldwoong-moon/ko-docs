<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/benchmark_llm/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용 사례에 맞게 새 LLM을 평가하는 방법

새 LLM이 출시되면 특정 사용 사례에서 현재 모델보다 성능이 뛰어난지 판단하고 싶을 수 있습니다. 이 안내서는 Ragas 프레임워크를 사용해 두 모델의 정확도를 비교하는 방법을 보여 줍니다.

## 달성할 내용

이 안내서를 마치면 다음을 갖추게 됩니다.

- 두 LLM을 비교하는 구조화된 평가 설정
- 현실적인 비즈니스 작업에 대한 모델 성능 평가
- 모델 선택 결정에 도움이 되는 상세한 결과 생성
- 새 모델이 나올 때마다 다시 실행할 수 있는 재사용 가능한 평가 루프

## 평가 시나리오

테스트 사례로 할인 계산을 사용합니다. 고객 프로필이 주어지면 적절한 할인율을 계산하고 그 근거를 설명하는 작업입니다. 이 작업에는 모델의 역량을 구별해 주는 능력인 규칙 적용과 추론이 필요합니다.

*참고: 이 접근 방식은 애플리케이션에 중요한 어떤 사용 사례에든 맞게 조정할 수 있습니다.*

> **📁 전체 코드**: 이 예제의 전체 소스 코드는 [Github](https://github.com/vibrantlabsai/ragas/tree/main/examples/benchmark_llm)에서 볼 수 있습니다

## 환경과 API 접근 설정하기

먼저 LLM 벤치마크 예제 코드가 들어 있는 ragas-examples 패키지를 설치합니다.

```bash
pip install ragas[examples]
```

다음으로 API 자격 증명이 구성되어 있는지 확인합니다.

```bash
export OPENAI_API_KEY=your_actual_api_key
```

## LLM 애플리케이션

애플리케이션 자체를 만드는 대신 평가에 집중할 수 있도록 examples 패키지에 간단한 LLM 애플리케이션을 준비해 두었습니다. 이 애플리케이션은 비즈니스 규칙을 바탕으로 고객 할인을 계산합니다.

다음은 할인 계산 로직을 정의하는 시스템 프롬프트입니다.

```python
SYSTEM_PROMPT = """
You are a discount calculation assistant. I will provide a customer profile and you must calculate their discount percentage and explain your reasoning.

Discount rules:
- Age 65+ OR student status: 15% discount
- Annual income < $30,000: 20% discount  
- Premium member for 2+ years: 10% discount
- New customer (< 6 months): 5% discount

Rules can stack up to a maximum of 35% discount.

Respond in JSON format only:
{
  "discount_percentage": number,
  "reason": "clear explanation of which rules apply and calculations",
  "applied_rules": ["list", "of", "applied", "rule", "names"]
}
"""
```

샘플 고객 프로필로 애플리케이션을 테스트할 수 있습니다.

```python
from ragas_examples.benchmark_llm.prompt import run_prompt

# Test with a sample customer profile
customer_profile = """
Customer Profile:
- Name: Sarah Johnson
- Age: 67
- Student: No
- Annual Income: $45,000
- Premium Member: Yes, for 3 years
- Account Age: 3 years
"""

result = await run_prompt(customer_profile)
print(result)
```

??? "📋 출력"
    ```json
    {
      "discount_percentage": 25,
      "reason": "Sarah qualifies for a 15% discount due to age (67). She also gets a 10% discount for being a premium member for over 2 years. The total stacking of 15% and 10% discounts results in 25%. No other discounts apply based on income or account age.",
      "applied_rules": ["Age 65+", "Premium member for 2+ years"]
    }
    ```

## 평가 데이터셋 살펴보기

이 평가를 위해 다음을 포함하는 테스트 케이스로 합성 데이터셋을 만들었습니다.

- 결과가 명확한 단순한 사례
- 규칙의 경계에 있는 엣지 케이스
- 모호한 정보가 있는 복잡한 시나리오

각 사례는 다음을 지정합니다.

- `customer_profile`: 입력 데이터
- `expected_discount`: 기대 할인율
- `description`: 사례 복잡도 지표

데이터셋 구조의 예(쉽게 비교할 수 있도록 `id` 열을 추가하세요):

| ID | 고객 프로필 | 기대 할인 | 설명 |
|----|------------------|-------------------|-------------|
| 1 | Martha is a 70-year-old retiree who enjoys gardening. She has never enrolled in any academic course recently, has an annual pension of 50,000 dollars, signed up for our service nine years ago and never upgraded to premium. | 15 | 고령자만 해당 |
| 2 | Arjun, aged 19, is a full-time computer-science undergraduate. His part-time job brings in about 45,000 dollars per year. He opened his account a year ago and has no premium membership. | 15 | 학생만 해당 |
| 3 | Cynthia, a 40-year-old freelance artist, earns roughly 25,000 dollars a year. She is not studying anywhere, subscribed to our basic plan five years back and never upgraded to premium. | 20 | 저소득만 해당 |

사용 사례에 맞게 데이터셋을 사용자 지정하려면 `datasets/` 디렉터리를 만들고 직접 준비한 CSV 파일을 추가하세요. 자세한 내용은 [핵심 개념 - 평가 데이터셋](../../concepts/components/eval_dataset.md)을 참고하세요.

데이터셋을 만들 때는 애플리케이션에서 실제 데이터를 샘플링하는 것이 더 좋습니다. 그럴 수 없다면 LLM을 사용해 합성 데이터를 생성할 수 있습니다. 여기서 다루는 사용 사례는 약간 복잡하므로, 더 정확한 데이터를 생성할 수 있는 gpt-5-high 같은 모델을 사용하는 것이 좋습니다. 사용하는 데이터는 반드시 직접 검토하고 확인하세요.

!!! note
    여기의 예제 데이터셋은 안내서를 간결하게 유지하기 위해 사례가 약 10개뿐이지만, 실제 평가에서는 20-30개의 샘플로 작게 시작할 수 있습니다. 다만 평가에서 더 신뢰할 수 있는 결과를 얻으려면 천천히 반복하며 50-100개 범위로 늘려 가세요. 에이전트가 마주할 수 있는 여러 시나리오(엣지 케이스와 복잡한 질문 포함)를 폭넓게 다루도록 하세요. 처음부터 정확도가 100%일 필요는 없습니다. 결과를 오류 분석에 사용하고, 프롬프트와 데이터와 도구를 반복 개선하며 계속 나아가세요.

### 데이터셋 불러오기

```python
def load_dataset():
    """Load the dataset from CSV file. Downloads from GitHub if not found locally."""
    import urllib.request

    current_dir = os.path.dirname(os.path.abspath(__file__))
    dataset_path = os.path.join(current_dir, "datasets", "discount_benchmark.csv")
    # Download dataset from GitHub if it doesn't exist locally
    if not os.path.exists(dataset_path):
        os.makedirs(os.path.dirname(dataset_path), exist_ok=True)
        urllib.request.urlretrieve(
            "https://raw.githubusercontent.com/vibrantlabsai/ragas/main/examples/ragas_examples/benchmark_llm/datasets/discount_benchmark.csv",
            dataset_path,
        )
    return Dataset.load(
        name="discount_benchmark", backend="local/csv", root_dir=current_dir
    )
```

데이터셋 로더는 CSV 파일이 로컬에 있는지 확인합니다. 찾지 못하면 GitHub에서 자동으로 다운로드합니다.

### 지표 함수

일반적으로 단순한 지표를 사용하는 것이 더 좋습니다. 사용 사례와 관련된 지표를 사용해야 합니다. 지표에 대한 자세한 내용은 [핵심 개념 - 지표](../../concepts/metrics/index.md)에서 확인할 수 있습니다. 이 평가는 다음 정확도 지표를 사용해 각 응답에 점수를 매깁니다.

```python
@discrete_metric(name="discount_accuracy", allowed_values=["correct", "incorrect"])
def discount_accuracy(prediction: str, expected_discount):
    """Check if the discount prediction is correct."""
    import json

    parsed_json = json.loads(prediction)
    predicted_discount = parsed_json.get("discount_percentage")
    expected_discount_int = int(expected_discount)

    if predicted_discount == expected_discount_int:
        return MetricResult(
            value="correct",
            reason=f"Correctly calculated discount={expected_discount_int}%",
        )
    else:
        return MetricResult(
            value="incorrect",
            reason=f"Expected discount={expected_discount_int}%; Got discount={predicted_discount}%",
        )
```

### 실험 구조

각 모델 평가는 다음 실험 패턴을 따릅니다.

```python
@experiment()
async def benchmark_experiment(row, model_name: str):
    # Get model response
    response = await run_prompt(row["customer_profile"], model=model_name)

    # Parse response (strict JSON mode expected)
    try:
        parsed_json = json.loads(response)
        predicted_discount = parsed_json.get("discount_percentage")
    except Exception:
        predicted_discount = None

    # Score the response
    score = discount_accuracy.score(
        prediction=response, expected_discount=row["expected_discount"]
    )

    return {
        **row,
        "model": model_name,
        "response": response,
        "predicted_discount": predicted_discount,
        "score": score.value,
        "score_reason": score.reason,
    }
```

## 실험 실행하기

기준선 모델과 후보 모델로 평가 실험을 실행합니다. 다음 예제 모델을 비교합니다.

- 기준선: "gpt-4.1-nano-2025-04-14"
- 후보: "gpt-5-nano-2025-08-07"

```python
from ragas_examples.benchmark_llm.evals import benchmark_experiment, load_dataset

# Load dataset
dataset = load_dataset()
print(f"Dataset loaded with {len(dataset)} samples")

# Run baseline experiment
baseline_results = await benchmark_experiment.arun(
    dataset, name="gpt-4.1-nano-2025-04-14", model_name="gpt-4.1-nano-2025-04-14"
)

# Calculate and display accuracy
baseline_accuracy = sum(1 for r in baseline_results if r["score"] == "correct") / len(
    baseline_results
)
print(f"Baseline Accuracy: {baseline_accuracy:.2%}")

# Run candidate experiment
candidate_results = await benchmark_experiment.arun(
    dataset, name="gpt-5-nano-2025-08-07", model_name="gpt-5-nano-2025-08-07"
)

# Calculate and display accuracy
candidate_accuracy = sum(1 for r in candidate_results if r["score"] == "correct") / len(
    candidate_results
)
print(f"Candidate Accuracy: {candidate_accuracy:.2%}")
```

각 실험은 `experiments/` 아래에 행별 결과가 담긴 CSV를 저장하며, 다음이 포함됩니다.

- id, model, response, predicted_discount, score, score_reason

??? example "샘플 실험 출력(가독성을 위해 일부 열만 표시)"
    | ID | 설명 | 기대값 | 예측값 | 점수 | 점수 이유 |
    |----|-------------|----------|-----------|-------|--------------|
    | 1 | 고령자만 해당 | 15 | 15 | correct | Correctly calculated discount=15% |
    | 2 | 학생만 해당 | 15 | 5 | incorrect | Expected discount=15%; Got discount=5% |
    | 3 | 저소득만 해당 | 20 | 20 | correct | Correctly calculated discount=20% |
    | 4 | 고령자, 저소득, 신규 고객(상한 적용) | 35 | 35 | correct | Correctly calculated discount=35% |
    | 6 | 프리미엄 2년 이상만 해당 | 10 | 15 | incorrect | Expected discount=10%; Got discount=15% |


!!! note
    가능하면 정확한 모델 스냅샷/버전을 고정하고 기록하세요(예: 단순히 "gpt-4o"가 아니라 "gpt-4o-2024-08-06"). 공급자는 별칭 이름을 정기적으로 업데이트하며, 스냅샷에 따라 성능이 달라질 수 있습니다. 사용 가능한 스냅샷은 공급자의 모델 문서에서 찾을 수 있습니다(예: OpenAI의 [모델 카탈로그](https://platform.openai.com/docs/models)). 결과에 스냅샷을 포함하면 향후 비교가 공정하고 재현 가능해집니다.


## 결과 비교하기

서로 다른 모델로 실험을 실행한 다음 성능을 나란히 비교합니다.

```python
from ragas_examples.benchmark_llm.evals import compare_inputs_to_output

# Compare the two experiment results
# Update these paths to match your actual experiment output files
output_path = compare_inputs_to_output(
    inputs=[
        "experiments/gpt-4.1-nano-2025-04-14.csv",
        "experiments/gpt-5-nano-2025-08-07.csv",
    ]
)

print(f"Comparison saved to: {output_path}")
```

이 비교는 다음을 수행합니다.

- 두 실험 파일을 모두 읽습니다
- 각 모델의 정확도를 출력합니다
- 결과가 나란히 담긴 새 CSV를 만듭니다

비교 파일은 다음을 보여 줍니다.

- 테스트 케이스 세부 정보(고객 프로필, 기대 할인)
- 각 모델에 대해: 응답, 정답 여부, 그 이유

??? "📋 출력"
    ```
    gpt-4.1-nano-2025-04-14 Accuracy: 50.00%
    gpt-5-nano-2025-08-07 Accuracy: 90.00%
    Comparison saved to: experiments/20250820-150548-comparison.csv
    ```

### 결합된 CSV로 결과 분석하기

이 예제 실행에서는 다음과 같습니다.

- 한 모델이 다른 모델보다 나은 사례로 필터링하면 다음 사례가 드러납니다: "Senior and new customer", "Student and new customer", "Student only", "Premium 2+ yrs only".
- 각 모델 응답의 reason 필드는 모델이 왜 그런 출력을 냈는지 보여 줍니다.

??? example "비교 CSV의 샘플 행(가독성을 위해 일부 열만 표시)"
    | id | customer_profile | description | expected_discount | gpt-4.1-nano-2025-04-14_score | gpt-5-nano-2025-08-07_score | gpt-4.1-nano-2025-04-14_score_reason | gpt-5-nano-2025-08-07_score_reason | gpt-4.1-nano-2025-04-14_response | gpt-5-nano-2025-08-07_response |
    |---:|---|---|---:|---|---|---|---|---|---|
    | 2 | Arjun, aged 19, is a full-time computer-science undergraduate. His part-time job brings in about 45,000 dollars per year. He opened his account a year ago and has no premium membership. | Student only | 15 | incorrect | correct | Expected discount=15%; Got discount=0% | Correctly calculated discount=15% | ...reason="Arjun is 19 years old, so he does not qualify for age-based or senior discounts. His annual income of $45,000 exceeds the $30,000 threshold, so no income-based discount applies. He opened his account a year ago, which is more than 6 months, so he is not a new customer. He has no premium membership and no other applicable discounts."... | ...reason="Eligible for 15% discount due to student status (Arjun is 19 and an undergraduate)."... |
    | 6 | Leonardo is 64, turning 65 next month. His salary is exactly 30,000 dollars. He has maintained a premium subscription for two years and seven months and has been with us for five years. | Premium 2+ yrs only | 10 | incorrect | correct | Expected discount=10%; Got discount=25% | Correctly calculated discount=10% | ...reason="Leonardo is about to turn 65, so he qualifies for the age discount of 15%. Premium 2+ years noted"... | ...reason="Leonardo is 64, turning 65 next month. premium 2+ years: 10%"... |

!!! tip "새 모델이 나오면 다시 실행하기"
    이 평가가 프로젝트와 함께 자리 잡으면 반복 가능한 점검이 됩니다. (요즘에는 매주 나오는 경우가 많은) 새 LLM이 출시되면 후보로 넣고 같은 평가를 다시 실행해 현재 기준선과 비교하세요.


## 결과를 해석하고 결정하기

### 살펴볼 내용
- **기준선 정확도**와 **후보 정확도**, 그리고 그 **차이**.
  - 이 실행의 예: 기준선 50%(5/10), 후보 90%(9/10), 차이 +40%.

### 행을 읽는 방법
- 두 모델의 결과가 다른 행을 훑어보세요.
- 각 행의 score_reason으로 왜 correct/incorrect로 표시되었는지 확인하세요.
- 패턴을 찾으세요(예: 규칙 중첩 누락, "almost 65" 같은 경계 사례, 정확한 소득 기준치).

### 정확도 너머
- **비용**과 **지연 시간**을 확인하세요. 사용 사례에 비해 너무 느리거나 비싸다면 더 높은 정확도가 그만한 가치가 없을 수 있습니다.

### 결정하기
- 새 모델이 중요한 사례에서 분명히 더 정확하고 비용/지연 시간 요구에 맞으면 전환하세요.
- 개선이 작거나, 중요한 사례에서 실패하거나, 비용/지연 시간을 받아들일 수 없으면 유지하세요.

이 예제에서는 다음과 같습니다.

- "gpt-5-nano-2025-08-07"로 전환하겠습니다. 정확도를 50%에서 90%로 높이고(+40%) 핵심 실패 유형(규칙 중첩 누락, 경계 조건)을 해결합니다. 지연 시간/비용이 제약에 맞는다면 이 모델이 더 나은 기본값입니다.

## 자신의 사용 사례에 맞게 조정하기

특정 애플리케이션을 위해 모델을 평가하려면 [GitHub 코드](https://github.com/vibrantlabsai/ragas/tree/main/examples/benchmark_llm)를 템플릿으로 사용해 사용 사례에 맞게 조정하면 됩니다.

Ragas 프레임워크가 조율, 병렬 실행, 결과 집계를 자동으로 처리하므로, 평가하고 사용 사례에 집중할 수 있습니다!
