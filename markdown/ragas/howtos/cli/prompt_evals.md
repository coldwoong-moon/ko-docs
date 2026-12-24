<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/prompt_evals/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프롬프트 평가 빠른 시작

`prompt_evals` 템플릿은 감성 분석으로 여러 프롬프트 변형을 평가하고 비교합니다.

## 프로젝트 만들기

```sh
ragas quickstart prompt_evals
cd prompt_evals
```

## 의존성 설치하기

```sh
uv sync
```

## API 키 설정하기

```sh
export OPENAI_API_KEY="your-openai-key"
```

## 평가 실행하기

```sh
uv run python evals.py
```

## 프로젝트 구조

```
prompt_evals/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── prompt.py              # Prompt implementation
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test datasets
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 감성 분류를 위한 프롬프트의 효과를 평가합니다.

- **작업**: 감성 분석(긍정/부정)
- **테스트 케이스**: 기대 감성 레이블이 있는 영화 리뷰
- **지표**: 이진 정확도(pass/fail)

## 코드 이해하기

### 프롬프트(`prompt.py`)

감성 분석 프롬프트를 구현합니다.

```python
from prompt import run_prompt

sentiment = run_prompt("I loved the movie! It was fantastic.")
# Returns: "positive" or "negative"
```

### 평가(`evals.py`)

프롬프트 정확도를 테스트합니다.

```python
@discrete_metric(name="accuracy", allowed_values=["pass", "fail"])
def my_metric(prediction: str, actual: str):
    return (
        MetricResult(value="pass", reason="")
        if prediction == actual
        else MetricResult(value="fail", reason="")
    )
```

## 테스트 데이터

데이터셋에는 영화 리뷰가 포함되어 있습니다.

```python
dataset_dict = [
    {"text": "I loved the movie! It was fantastic.", "label": "positive"},
    {"text": "The movie was terrible and boring.", "label": "negative"},
    # More examples...
]
```

## 사용자 지정

### 여러 프롬프트 테스트하기

변형을 테스트하려면 `prompt.py`를 수정합니다.

```python
# Version 1: Simple
prompt = f"Is this positive or negative: {text}"

# Version 2: With examples
prompt = f"""Classify sentiment:
Examples:
- "Great movie" -> positive
- "Boring film" -> negative

Text: {text}
Sentiment:"""

# Compare results across versions
```

### 지표 더 추가하기

추가 측면을 평가합니다.

```python
from ragas.metrics import NumericalMetric

confidence = NumericalMetric(
    name="confidence",
    prompt="Rate confidence 1-5 in this classification: {prediction}",
    allowed_values=(1, 5),
)
```

## 다음 단계

- [심사자 정렬](judge_alignment.md) - 심사자로서의 LLM의 정렬을 측정합니다
- [LLM 벤치마킹](benchmark_llm.md) - 여러 모델을 비교합니다
