<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/judge_alignment/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 심사자 정렬 빠른 시작

`judge_alignment` 템플릿은 심사자로서의 LLM이 사람의 평가 기준에 얼마나 잘 맞는지 측정합니다.

## 프로젝트 만들기

```sh
ragas quickstart judge_alignment
cd judge_alignment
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
judge_alignment/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test datasets
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 LLM 심사자의 정렬을 평가합니다.

- **시나리오**: 이미 존재하는 응답을 LLM 심사자가 평가합니다
- **사람 레이블**: 정답 pass/fail 레이블입니다
- **LLM 심사자**: 채점 기준으로 같은 응답을 평가합니다
- **정렬 지표**: 사람과 LLM 판단 사이의 일치도입니다

## 코드 이해하기

### 심사자 지표(`evals.py`)

비교할 두 가지 심사자 구현입니다.

```python
# Baseline judge (simple prompt)
accuracy_metric = DiscreteMetric(
    name="accuracy",
    prompt="Check if response contains points from grading notes...",
    allowed_values=["pass", "fail"],
)

# Improved judge (enhanced with abbreviation guide)
accuracy_metric_v2 = DiscreteMetric(
    name="accuracy",
    prompt="""Evaluate if response covers ALL key concepts...

    ABBREVIATION GUIDE:
    • Financial: val=valuation, post-$=post-money, rev=revenue...
    • Business: mkt=market, reg=regulation...
    """,
    allowed_values=["pass", "fail"],
)
```

### 평가

사람의 판단과의 정렬을 테스트합니다.

```python
@discrete_metric(name="alignment", allowed_values=["aligned", "misaligned"])
def alignment_metric(llm_judgment: str, human_judgment: str):
    # Compares LLM judge output with human label
    return "aligned" if llm_judgment == human_judgment else "misaligned"
```

## 테스트 데이터

데이터셋에는 다음이 포함됩니다.

- 미리 평가된 응답
- 사람의 pass/fail 레이블
- 기대 사항이 담긴 채점 노트
- 다양한 약어와 비즈니스 용어

## 사용 사례

### 심사자 버전 비교하기

두 심사자로 실험을 실행합니다.

```python
# Test baseline judge
results_v1 = await run_with_judge(accuracy_metric)

# Test improved judge
results_v2 = await run_with_judge(accuracy_metric_v2)

# Compare alignment rates
```

### 심사자 품질 개선하기

정렬을 개선하기 위해 심사자 프롬프트를 반복 개선합니다.

1. 어긋나는 패턴을 식별합니다
2. 더 명확한 기준으로 심사자 프롬프트를 업데이트합니다
3. 정렬을 재평가합니다
4. 만족스러울 때까지 반복합니다

## 다음 단계

- [프롬프트 평가](prompt_evals.md) - 여러 프롬프트를 비교합니다
- [LLM 벤치마킹](benchmark_llm.md) - 여러 모델을 비교합니다
