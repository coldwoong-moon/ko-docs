<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/agent_evals/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 에이전트 평가 빠른 시작

`agent_evals` 템플릿은 수학 문제를 푸는 AI 에이전트를 정확성 지표로 평가하는 설정을 제공합니다.

## 프로젝트 만들기

```sh
ragas quickstart agent_evals
cd agent_evals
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
agent_evals/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── agent.py               # Math solving agent implementation
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test datasets
    ├── experiments/       # Evaluation results
    └── logs/              # Execution logs
```

## 평가 대상

이 템플릿은 수식을 푸는 AI 에이전트의 능력을 평가합니다.

- **에이전트**: 도구를 사용해 수학 문제를 단계별로 풉니다
- **테스트 케이스**: `(2 + 3) * (6 - 2)`, `100 / 5 + 3 * 2` 같은 수식입니다
- **지표**: 이진 정확성입니다(맞으면 1.0, 틀리면 0.0)

## 코드 이해하기

### 에이전트(`agent.py`)

계산기 도구가 있는 수학 풀이 에이전트를 구현합니다.

```python
from agent import get_default_agent

math_agent = get_default_agent()
result = math_agent.solve("15 - 3 / 4")
```

### 평가(`evals.py`)

다양한 수학 문제로 에이전트를 테스트합니다.

```python
@numeric_metric(name="correctness", allowed_values=(0.0, 1.0))
def correctness_metric(prediction: float, actual: float):
    result = 1.0 if abs(prediction - actual) < 1e-5 else 0.0
    return MetricResult(
        value=result, reason=f"Prediction: {prediction}, Actual: {actual}"
    )
```

## 다음 단계

- [LlamaIndex 에이전트 평가](llamaIndex_agent_evals.md) - LlamaIndex 에이전트를 평가합니다
- [사용자 지정 지표](https://docs.ragas.io/en/stable/howtos/customizations/metrics/_write_your_own_metric/) - 자신만의 지표를 작성합니다
