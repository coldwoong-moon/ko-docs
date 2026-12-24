<!-- 원문: https://docs.ragas.io/en/stable/howtos/cli/improve_rag/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 개선 빠른 시작

`improve_rag` 템플릿은 실제 평가 데이터를 사용해 여러 RAG 접근 방식을 비교하는 방법을 보여 줍니다. 단순(단일 검색) 및 에이전트(다단계 검색) RAG 모드가 포함되어 있습니다.

## 프로젝트 만들기

```sh
# Using uvx (no installation required)
uvx ragas quickstart improve_rag
cd improve_rag

# Or with ragas installed
ragas quickstart improve_rag
cd improve_rag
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

```sh
export OPENAI_API_KEY="your-openai-key"
```

## 평가 실행하기

### 단순 RAG 모드(기본값)

```sh
uv run python evals.py
```

### 에이전트 RAG 모드

```sh
uv run python evals.py --agentic
```

!!! note "에이전트 모드 요구 사항"
    에이전트 모드에는 `openai-agents` 패키지가 필요합니다. 다음과 같이 설치하세요.
    ```sh
    pip install openai-agents
    ```

## 선택 사항: MLflow 추적

LLM 호출을 자세히 추적하려면 실행 전에 MLflow를 시작하세요.

```sh
mlflow ui --port 5000
```

그런 다음 평가를 실행합니다. 서버가 실행 중이면 추적이 자동으로 MLflow에 전송됩니다.

## 프로젝트 구조

```
improve_rag/
├── README.md              # Project documentation
├── pyproject.toml         # Project configuration
├── rag.py                 # RAG implementation (naive & agentic)
├── evals.py               # Evaluation workflow
├── __init__.py            # Python package marker
└── evals/
    ├── datasets/          # Test datasets (hf_doc_qa_eval.csv)
    ├── experiments/       # Evaluation results
    └── logs/              # Evaluation logs
```

## RAG 모드 이해하기

### 단순 RAG

단순 접근 방식은 검색 단계를 한 번 수행합니다.

1. **쿼리** → BM25가 상위 k개 문서를 검색합니다
2. **컨텍스트** → 검색된 문서가 컨텍스트를 이룹니다
3. **생성** → LLM이 컨텍스트에서 응답을 생성합니다

```python
rag = RAG(llm_client=client, retriever=retriever, mode="naive")
result = await rag.query("What is the Diffusers library?")
```

**장점:**

- 단순하고 빠름
- 예측 가능한 지연 시간
- 더 낮은 비용(LLM 호출 한 번)

**단점:**

- 다른 용어를 사용하는 관련 문서를 놓칠 수 있음
- 쿼리를 다듬지 않음
- 단일 검색 전략으로 제한됨

### 에이전트 RAG

에이전트 방식은 에이전트가 검색을 제어하게 합니다.

1. **쿼리** → 에이전트가 질문을 분석합니다
2. **검색** → 에이전트가 무엇을 검색할지 결정합니다(여러 번 검색 가능)
3. **다듬기** → 에이전트가 결과를 바탕으로 검색을 다듬을 수 있습니다
4. **생성** → 에이전트가 최종 답변을 종합합니다

```python
rag = RAG(llm_client=client, retriever=retriever, mode="agentic")
result = await rag.query("What command uploads an ESPnet model?")
```

**장점:**

- 여러 검색 전략을 시도할 수 있음
- 특정 기술 정보를 찾는 데 더 뛰어남
- 초기 결과를 바탕으로 검색을 조정함

**단점:**

- 더 긴 지연 시간(LLM 호출 여러 번)
- 더 높은 비용
- 예측하기 더 어려운 동작

## 평가 데이터셋

템플릿에는 HuggingFace 문서에 관한 질문이 담긴 `hf_doc_qa_eval.csv`가 포함되어 있습니다.

| 필드 | 설명 |
|-------|-------------|
| `question` | HuggingFace 도구에 관한 기술 질문 |
| `expected_answer` | 정답 |

질문의 예:

- "What is the default checkpoint used by the sentiment analysis pipeline?"(감성 분석 파이프라인이 사용하는 기본 체크포인트는 무엇인가요?)
- "What command is used to upload an ESPnet model?"(ESPnet 모델을 업로드하는 데 어떤 명령을 사용하나요?)
- "What is the purpose of the Diffusers library?"(Diffusers 라이브러리의 목적은 무엇인가요?)

## 코드 이해하기

### RAG 구현(`rag.py`)

#### BM25Retriever

문서 검색에 BM25(Best Matching 25) 알고리즘을 사용합니다.

```python
class BM25Retriever:
    def __init__(self, dataset_name="m-ric/huggingface_doc"):
        # Loads HuggingFace documentation
        # Splits into chunks for better retrieval
        # Creates BM25 index

    def retrieve(self, query: str, top_k: int = 3):
        # Returns top-k most relevant documents
```

#### RAG 클래스

두 모드를 위한 통합 인터페이스입니다.

```python
class RAG:
    def __init__(self, llm_client, retriever, mode="naive"):
        self.mode = mode
        if mode == "agentic":
            self._setup_agent()

    async def query(self, question: str, top_k: int = 3):
        if self.mode == "naive":
            return await self._naive_query(question, top_k)
        else:
            return await self._agentic_query(question, top_k)
```

### 평가 스크립트(`evals.py`)

정확성 지표는 모델 응답을 기대 답변과 비교합니다.

```python
correctness_metric = DiscreteMetric(
    name="correctness",
    prompt="""Compare the model response to the expected answer...
    Return 'pass' if correct, 'fail' if incorrect.""",
    allowed_values=["pass", "fail"],
)
```

## 사용자 지정

### 지식 기반 변경하기

HuggingFace 문서를 자신의 문서로 바꿉니다.

```python
class CustomRetriever:
    def __init__(self, documents: list[str]):
        from langchain_community.retrievers import BM25Retriever

        self.retriever = BM25Retriever.from_texts(documents)

    def retrieve(self, query: str, top_k: int = 3):
        self.retriever.k = top_k
        return self.retriever.invoke(query)
```

### 다른 모델 사용하기

`evals.py`에서 모델을 변경합니다.

```python
# Use GPT-4 for better accuracy
rag = RAG(llm_client=client, retriever=retriever, model="gpt-4o")

# Or use a different provider
from anthropic import Anthropic

client = Anthropic()
# Note: Would need to modify rag.py for non-OpenAI clients
```

### 사용자 지정 지표 추가하기

추가 측면을 평가합니다.

```python
from ragas.metrics import NumericalMetric

completeness = NumericalMetric(
    name="completeness",
    prompt="""How complete is the response (1-5)?
    Question: {question}
    Expected: {expected_answer}
    Response: {response}
    Score:""",
    allowed_values=(1, 5),
)

# Add to experiment
result = {
    **row,
    "correctness": correctness_score.value,
    "completeness": completeness.score(...).value,
}
```

### 에이전트 동작 수정하기

`rag.py`에서 에이전트 검색 전략을 사용자 지정합니다.

```python
def _setup_agent(self):
    @function_tool
    def retrieve(query: str) -> str:
        """Custom tool description..."""
        docs = self.retriever.retrieve(query, self.default_k)
        return "\n\n".join([doc.page_content for doc in docs])

    self._agent = Agent(
        name="Custom RAG Assistant",
        instructions="Your custom instructions...",
        tools=[retrieve],
    )
```

## 결과 비교하기

두 모드를 모두 실행하고 비교합니다.

```sh
# Run naive mode
uv run python evals.py
# Results saved to experiments/YYYYMMDD-HHMMSS_naiverag.csv

# Run agentic mode
uv run python evals.py --agentic
# Results saved to experiments/YYYYMMDD-HHMMSS_agenticrag.csv
```

결과를 분석합니다.

```python
import pandas as pd

naive = pd.read_csv("evals/experiments/..._naiverag.csv")
agentic = pd.read_csv("evals/experiments/..._agenticrag.csv")

print(f"Naive pass rate: {(naive['correctness_score'] == 'pass').mean():.1%}")
print(f"Agentic pass rate: {(agentic['correctness_score'] == 'pass').mean():.1%}")
```

## 문제 해결

### MLflow 경고

추적 실패에 관한 MLflow 경고가 보이면 다음 중 하나를 하세요.

1. MLflow를 시작합니다: `mlflow ui --port 5000`
2. 또는 무시합니다. 추적이 없어도 평가는 동작합니다

### 에이전트 모드가 동작하지 않음

에이전트 패키지가 있는지 확인하세요.

```sh
pip install openai-agents
```

### 첫 실행이 느림

첫 실행에서는 HuggingFace 문서 데이터셋(약 300MB)을 다운로드합니다. 이후 실행에서는 캐시된 데이터를 사용합니다.

## 다음 단계

- [RAG 평가 안내서](rag_eval.md) - 더 간단한 평가 설정입니다
- [사용자 지정 지표](https://docs.ragas.io/en/stable/howtos/customizations/metrics/_write_your_own_metric/) - 자신만의 지표를 작성합니다
- [RAG를 평가하고 개선하기](../applications/evaluate-and-improve-rag.md) - 운영 환경의 RAG 평가입니다
