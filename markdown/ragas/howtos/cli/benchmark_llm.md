<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/benchmark_llm/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# LLM 벤치마킹 빠른 시작

`benchmark_llm` 템플릿은 할인 계산 작업에서 여러 LLM 모델을 벤치마크하고 비교합니다.

## 프로젝트 만들기

```sh
ragas quickstart benchmark_llm
cd benchmark_llm
```

## 의존성 설치하기

```sh
uv sync
```

## API 키 설정하기

```sh
export OPENAI_API_KEY="your-openai-key"
# Or other provider keys as needed
```

## 평가 실행하기

```sh
uv run python evals.py
```

특정 모델을 벤치마크하려면 다음과 같이 합니다.

```sh
uv run python evals.py --model gpt-4o
uv run python evals.py --model gpt-3.5-turbo
```

## 프로젝트 구조

```
benchmark_llm/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── prompt.py              # Prompt implementation
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/
    │   └── discount_benchmark.csv  # Customer profiles and expected discounts
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 구조화된 출력 작업에서 LLM 성능을 벤치마크합니다.

- **작업**: 프로필을 바탕으로 고객 할인율을 계산합니다
- **모델**: GPT-4, GPT-3.5, Claude, Gemini 등을 비교합니다
- **출력 형식**: 할인율이 담긴 JSON입니다
- **지표**: 할인 정확도입니다(correct/incorrect)

## 코드 이해하기

### 프롬프트(`prompt.py`)

고객 프로필에서 할인을 계산합니다.

```python
from prompt import run_prompt

profile = "Premium customer, 5 years tenure, $50k annual spend"
result = await run_prompt(profile, model="gpt-4o")
# Returns: {"discount_percentage": 15}
```

### 평가(`evals.py`)

모델 정확도를 벤치마크합니다.

```python
@discrete_metric(name="discount_accuracy", allowed_values=["correct", "incorrect"])
def discount_accuracy(prediction: str, expected_discount):
    parsed_json = json.loads(prediction)
    predicted_discount = parsed_json.get("discount_percentage")

    if predicted_discount == int(expected_discount):
        return MetricResult(value="correct", ...)
    else:
        return MetricResult(value="incorrect", ...)
```

## 테스트 데이터

템플릿에는 다음이 담긴 `evals/datasets/discount_benchmark.csv`가 포함되어 있습니다.

- 고객 프로필(이용 기간, 지출, 등급 등)
- 기대 할인율
- 할인 계산을 위한 비즈니스 규칙

## 여러 모델 벤치마크하기

여러 모델에 같은 평가를 실행합니다.

```sh
# GPT-4
uv run python evals.py --model gpt-4o

# GPT-3.5
uv run python evals.py --model gpt-3.5-turbo

# Claude
uv run python evals.py --model claude-3-5-sonnet-20241022

# Compare results
```

## 사용자 지정

### 자신의 작업 추가하기

다른 역량을 벤치마크하도록 프롬프트를 수정합니다.

```python
# Code generation
prompt = "Generate Python code to {task}"

# Summarization
prompt = "Summarize this text in 50 words: {text}"

# Classification
prompt = "Classify this email as spam/not-spam: {email}"
```

### 비용과 지연 시간 비교하기

추가 지표를 추적합니다.

```python
import time

start = time.time()
response = await run_prompt(profile, model=model_name)
latency = time.time() - start

# Log cost and latency alongside accuracy
```

## 결과 분석하기

모델 성능을 비교합니다.

```python
import pandas as pd

gpt4_results = pd.read_csv("evals/experiments/gpt4_benchmark.csv")
gpt35_results = pd.read_csv("evals/experiments/gpt35_benchmark.csv")

print(f"GPT-4 Accuracy: {(gpt4_results['discount_accuracy'] == 'correct').mean():.1%}")
print(
    f"GPT-3.5 Accuracy: {(gpt35_results['discount_accuracy'] == 'correct').mean():.1%}"
)
```

## 다음 단계

- [심사자 정렬](judge_alignment.md) - 심사자 정렬을 측정합니다
- [프롬프트 평가](prompt_evals.md) - 여러 프롬프트를 비교합니다
