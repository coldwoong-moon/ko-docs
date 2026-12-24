<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/rag_eval/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 평가 빠른 시작

`rag_eval` 템플릿은 사용자 지정 지표, 데이터셋 관리, 실험 추적을 갖춘 완전한 RAG 평가 설정을 제공합니다.

## 프로젝트 만들기

```sh
# Using uvx (no installation required)
uvx ragas quickstart rag_eval
cd rag_eval

# Or with ragas installed
ragas quickstart rag_eval
cd rag_eval
```

## 의존성 설치하기

```sh
uv sync
```

또는 pip를 사용합니다.

```sh
pip install -e .
```

## API 키 설정하기

=== "OpenAI (Default)"
    ```sh
    export OPENAI_API_KEY="your-openai-key"
    ```

=== "Anthropic Claude"
    ```sh
    export ANTHROPIC_API_KEY="your-anthropic-key"
    ```

    `evals.py`를 업데이트합니다.
    ```python
    from anthropic import Anthropic
    from ragas.llms import llm_factory

    client = Anthropic(api_key=os.environ.get("ANTHROPIC_API_KEY"))
    llm = llm_factory("claude-3-5-sonnet-20241022", provider="anthropic", client=client)
    ```

=== "Google Gemini"
    ```sh
    export GOOGLE_API_KEY="your-google-api-key"
    ```

    `evals.py`를 업데이트합니다.
    ```python
    import google.generativeai as genai
    from ragas.llms import llm_factory

    genai.configure(api_key=os.environ.get("GOOGLE_API_KEY"))
    client = genai.GenerativeModel("gemini-2.0-flash")
    llm = llm_factory("gemini-2.0-flash", provider="google", client=client)
    ```

=== "Local Models (Ollama)"
    ```python
    from openai import OpenAI
    from ragas.llms import llm_factory

    client = OpenAI(api_key="ollama", base_url="http://localhost:11434/v1")
    llm = llm_factory("mistral", provider="openai", client=client)
    ```

## 평가 실행하기

```sh
uv run python evals.py
```

평가는 다음을 수행합니다.

1. `load_dataset()` 함수에서 테스트 데이터를 불러옵니다
2. 테스트 질문으로 RAG 애플리케이션에 쿼리합니다
3. 사용자 지정 지표로 응답을 평가합니다
4. 콘솔에 결과를 표시합니다
5. `evals/experiments/`에 결과를 CSV로 저장합니다

## 프로젝트 구조

```
rag_eval/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── rag.py                 # RAG application implementation
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test data files
    ├── experiments/       # Evaluation results (CSV)
    └── logs/              # Execution logs and traces
```

## 코드 이해하기

### RAG 애플리케이션(`rag.py`)

다음을 갖춘 간단한 RAG 구현입니다.

- **문서 저장소**: 메모리 내 문서 모음
- **키워드 검색**: 문서 검색을 위한 간단한 키워드 매칭
- **응답 생성**: 답변을 생성하는 OpenAI API
- **추적**: 디버깅을 위해 각 쿼리를 기록

```python
from rag import default_rag_client

# Initialize with OpenAI client
rag_client = default_rag_client(llm_client=openai_client, logdir="evals/logs")

# Query the RAG system
response = rag_client.query("What is Ragas?")
print(response["answer"])
```

### 평가 스크립트(`evals.py`)

평가 워크플로는 다음과 같습니다.

1. **데이터셋 불러오기**: 질문과 채점 노트로 테스트 케이스를 만듭니다
2. **지표 정의**: pass/fail 평가를 위한 사용자 지정 `DiscreteMetric`입니다
3. **실험 실행**: 쿼리를 실행하고 응답을 평가합니다
4. **결과 저장**: 분석을 위해 CSV로 저장합니다

```python
from ragas import Dataset, experiment
from ragas.metrics import DiscreteMetric

# Define your metric
my_metric = DiscreteMetric(
    name="correctness",
    prompt="Check if the response contains points from grading notes...",
    allowed_values=["pass", "fail"],
)

# Run experiment
@experiment()
async def run_experiment(row):
    response = rag_client.query(row["question"])
    score = my_metric.score(llm=llm, response=response["answer"], ...)
    return {**row, "response": response["answer"], "score": score.value}
```

## 사용자 지정

### 테스트 케이스 추가하기

`evals.py`의 `load_dataset()` 함수를 편집합니다.

```python
def load_dataset():
    dataset = Dataset(
        name="test_dataset",
        backend="local/csv",
        root_dir="evals",
    )

    data_samples = [
        {
            "question": "What is Ragas?",
            "grading_notes": "- evaluation framework - LLM applications",
        },
        {
            "question": "How do experiments work?",
            "grading_notes": "- track results - compare runs - store metrics",
        },
        # Add more test cases...
    ]

    for sample in data_samples:
        dataset.append(sample)
    dataset.save()
    return dataset
```

### 지표 수정하기

지표 프롬프트를 업데이트해 평가 기준을 변경합니다.

```python
my_metric = DiscreteMetric(
    name="quality",
    prompt="""Evaluate the response quality:

Response: {response}
Expected Points: {grading_notes}

Rate as:
- 'excellent': All points covered with clear explanation
- 'good': Most points covered
- 'poor': Missing key points

Rating:""",
    allowed_values=["excellent", "good", "poor"],
)
```

### 여러 지표 추가하기

서로 다른 평가 측면에 대한 지표를 추가로 만듭니다.

```python
from ragas.metrics import DiscreteMetric, NumericalMetric

correctness = DiscreteMetric(
    name="correctness",
    prompt="Is the response factually correct? {response}",
    allowed_values=["correct", "incorrect"],
)

relevance = NumericalMetric(
    name="relevance",
    prompt="Rate relevance 1-5: {response} for question: {question}",
    allowed_values=(1, 5),
)
```

### 자신의 RAG 시스템 사용하기

예제 RAG를 운영 환경의 시스템으로 바꿉니다.

```python
# In evals.py
from your_rag_module import YourRAGClient

rag_client = YourRAGClient(...)


@experiment()
async def run_experiment(row):
    # Call your RAG system
    response = await rag_client.query(row["question"])

    score = my_metric.score(
        llm=llm,
        response=response,
        grading_notes=row["grading_notes"],
    )

    return {
        **row,
        "response": response,
        "score": score.value,
    }
```

## 결과 보기

결과는 `evals/experiments/`에 CSV 파일로 저장됩니다. 실험을 실행할 때마다 다음이 담긴 새 파일이 만들어집니다.

- 입력 데이터(질문, 채점 노트)
- 모델 응답
- 평가 점수
- 타임스탬프

```python
import pandas as pd

# Load results
results = pd.read_csv("evals/experiments/your_experiment.csv")

# Calculate pass rate
pass_rate = (results["score"] == "pass").mean()
print(f"Pass rate: {pass_rate:.1%}")
```

## 다음 단계

- [RAG 개선 안내서](improve_rag.md) - 단순 RAG와 에이전트 RAG를 비교합니다
- [사용자 지정 지표](https://docs.ragas.io/en/stable/howtos/customizations/metrics/_write_your_own_metric/) - 자신만의 지표를 작성합니다
- [데이터셋](../../concepts/datasets.md) - 데이터셋 관리에 대해 알아봅니다
- [실험](../../concepts/experimentation.md) - 고급 실험 추적을 다룹니다
