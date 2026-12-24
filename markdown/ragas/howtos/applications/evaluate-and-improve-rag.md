<!-- 원문: https://docs.ragas.io/en/stable/howtos/applications/evaluate-and-improve-rag/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# RAG 앱을 평가하고 개선하는 방법

이 안내서에서는 Ragas를 사용해 RAG(검색 증강 생성) 앱을 평가하고 반복적으로 개선하는 방법을 알아봅니다.

## 달성할 내용
- 평가 데이터셋 설정하기
- RAG 성능을 측정하는 지표 수립하기
- 재사용 가능한 평가 파이프라인 만들기
- 오류를 분석하고 RAG 앱을 체계적으로 개선하기
- RAG 평가에 Ragas를 활용하는 방법 배우기

## RAG 시스템 설정하고 실행하기

[Hugging Face 문서 데이터셋](https://huggingface.co/datasets/m-ric/huggingface_doc)에서 관련 문서를 검색하고 LLM으로 답변을 생성하는 간단한 RAG 시스템을 만들어 두었습니다. 이 데이터셋에는 많은 Hugging Face 패키지의 문서 페이지가 마크다운으로 저장되어 있어 RAG 역량을 테스트하기 위한 풍부한 지식 기반이 됩니다.

전체 구현은 다음에서 볼 수 있습니다: [ragas_examples/improve_rag/](https://github.com/vibrantlabsai/ragas/blob/main/examples/ragas_examples/improve_rag/)

```mermaid
flowchart LR
    A[User Query] --> B[Retrieve Documents<br/>BM25]
    B --> C[Generate Response<br/>OpenAI]
    C --> D[Return Answer]
```

실행하려면 의존성을 설치합니다.

```bash
uv pip install "ragas-examples[improverag]"
```

그런 다음 RAG 앱을 실행합니다.

```python
import os
import asyncio
from openai import AsyncOpenAI
from ragas_examples.improve_rag.rag import RAG, BM25Retriever

# Set up OpenAI client
os.environ["OPENAI_API_KEY"] = "<your_key>"
openai_client = AsyncOpenAI()

# Create retriever and RAG system
retriever = BM25Retriever()
rag = RAG(openai_client, retriever)

# Query the system
question = "What architecture is the `tokenizers-linux-x64-musl` binary designed for?"
result = asyncio.run(rag.query(question))
print(f"Answer: {result['answer']}")
```
??? note "출력"
    ```python
    Answer: It's built for the x86_64 architecture (specifically the x86_64-unknown-linux-musl target — 64-bit Linux with musl libc).
    ```

??? example "RAG 구현 이해하기"
    위 코드는 핵심 RAG 패턴을 보여 주는 간단한 `RAG` 클래스를 사용합니다. 동작 방식은 다음과 같습니다.

    ```python
    # examples/ragas_examples/improve_rag/rag.py
    from typing import Any, Dict, Optional
    from openai import AsyncOpenAI


    class RAG:
        """Simple RAG system for document retrieval and answer generation."""

        def __init__(
            self,
            llm_client: AsyncOpenAI,
            retriever: BM25Retriever,
            system_prompt=None,
            model="gpt-4o-mini",
            default_k=3,
        ):
            self.llm_client = llm_client
            self.retriever = retriever
            self.model = model
            self.default_k = default_k
            self.system_prompt = (
                system_prompt
                or "Answer only based on documents. Be concise.\n\nQuestion: {query}\nDocuments:\n{context}\nAnswer:"
            )

        async def query(self, question: str, top_k: Optional[int] = None) -> Dict[str, Any]:
            """Query the RAG system."""
            if top_k is None:
                top_k = self.default_k

            return await self._naive_query(question, top_k)

        async def _naive_query(self, question: str, top_k: int) -> Dict[str, Any]:
            """Handle naive RAG: retrieve once, then generate."""
            # 1. Retrieve documents using BM25
            docs = self.retriever.retrieve(question, top_k)

            if not docs:
                return {
                    "answer": "No relevant documents found.",
                    "retrieved_documents": [],
                    "num_retrieved": 0,
                }

            # 2. Build context from retrieved documents
            context = "\n\n".join(
                [f"Document {i}:\n{doc.page_content}" for i, doc in enumerate(docs, 1)]
            )
            prompt = self.system_prompt.format(query=question, context=context)

            # 3. Generate response using OpenAI with retrieved context
            response = await self.llm_client.chat.completions.create(
                model=self.model, messages=[{"role": "user", "content": prompt}]
            )

            return {
                "answer": response.choices[0].message.content.strip(),
                "retrieved_documents": [
                    {
                        "content": doc.page_content,
                        "metadata": doc.metadata,
                        "document_id": i,
                    }
                    for i, doc in enumerate(docs)
                ],
                "num_retrieved": len(docs),
            }
    ```

    이는 필수적인 RAG 패턴을 보여 줍니다: **관련 문서 검색 → 프롬프트에 주입 → 답변 생성**.

## 평가 데이터셋 만들기

Hugging Face 문서에 관한 질문과 답변의 데이터셋인 [huggingface_doc_qa_eval](https://huggingface.co/datasets/m-ric/huggingface_doc_qa_eval)을 사용합니다.

다음은 데이터셋의 샘플 행 몇 개입니다.

| Question | Expected Answer |
|----------|----------------|
| What architecture is the `tokenizers-linux-x64-musl` binary designed for? | x86_64-unknown-linux-musl |
| What is the purpose of the BLIP-Diffusion model? | The BLIP-Diffusion model is designed for controllable text-to-image generation and editing. |
| What is the purpose of the /healthcheck endpoint in the Datasets server API? | Ensure the app is running |

평가 스크립트는 [여기](https://raw.githubusercontent.com/vibrantlabsai/ragas/main/examples/ragas_examples/improve_rag/datasets/hf_doc_qa_eval.csv)에서 데이터셋을 다운로드해 Ragas Dataset 형식으로 변환합니다.

```python
# examples/ragas_examples/improve_rag/evals.py
import urllib.request
from pathlib import Path
from ragas import Dataset
import pandas as pd


def download_and_save_dataset() -> Path:
    dataset_path = Path("datasets/hf_doc_qa_eval.csv")
    dataset_path.parent.mkdir(exist_ok=True)

    if not dataset_path.exists():
        github_url = "https://raw.githubusercontent.com/vibrantlabsai/ragas/main/examples/ragas_examples/improve_rag/datasets/hf_doc_qa_eval.csv"
        urllib.request.urlretrieve(github_url, dataset_path)

    return dataset_path


def create_ragas_dataset(dataset_path: Path) -> Dataset:
    dataset = Dataset(name="hf_doc_qa_eval", backend="local/csv", root_dir=".")
    df = pd.read_csv(dataset_path)

    for _, row in df.iterrows():
        dataset.append(
            {"question": row["question"], "expected_answer": row["expected_answer"]}
        )

    dataset.save()
    return dataset
```

데이터셋을 다루는 방법은 [핵심 개념 - 데이터셋](../../concepts/datasets.md)에서 더 알아보세요.

## RAG 평가를 위한 지표 설정하기

평가 데이터셋이 준비되었으니 이제 RAG 성능을 측정할 지표가 필요합니다. 핵심 사용 사례를 직접 측정하는 단순하고 초점이 분명한 지표로 시작하세요. 지표에 대한 자세한 내용은 [핵심 개념 - 지표](../../concepts/metrics/index.md)에서 확인할 수 있습니다.

여기서는 RAG 응답이 기대 답변의 핵심 정보를 담고 있고 제공된 컨텍스트를 바탕으로 사실적으로 정확한지 평가하는 `correctness` 이산 지표를 사용합니다.

```python
# examples/ragas_examples/improve_rag/evals.py
from ragas.metrics import DiscreteMetric

# Define correctness metric
correctness_metric = DiscreteMetric(
    name="correctness",
    prompt="""Compare the model response to the expected answer and determine if it's correct.
    
Consider the response correct if it:
1. Contains the key information from the expected answer
2. Is factually accurate based on the provided context
3. Adequately addresses the question asked

Return 'pass' if the response is correct, 'fail' if it's incorrect.

Question: {question}
Expected Answer: {expected_answer}
Model Response: {response}

Evaluation:""",
    allowed_values=["pass", "fail"],
)
```

평가 지표가 생겼으니 이제 데이터셋 전체에 체계적으로 실행해야 합니다. 바로 여기에서 Ragas 실험이 등장합니다.

## 평가 실험 만들기

실험 함수는 각 데이터 샘플에 대해 RAG 시스템을 실행하고 정확성 지표로 응답을 평가합니다. 실험에 대한 자세한 내용은 [핵심 개념 - 실험](../../concepts/experimentation.md)에서 확인할 수 있습니다.

실험 함수는 질문, 기대 컨텍스트, 기대 답변이 담긴 데이터셋 행을 받아 다음을 수행합니다.

1. 질문으로 RAG 시스템에 쿼리합니다
2. 정확성 지표로 응답을 평가합니다
3. 점수와 이유가 포함된 상세한 결과를 반환합니다

```python
# examples/ragas_examples/improve_rag/evals.py
import asyncio
from typing import Dict, Any
from ragas import experiment


@experiment()
async def evaluate_rag(row: Dict[str, Any], rag: RAG, llm) -> Dict[str, Any]:
    """
    Run RAG evaluation on a single row.

    Args:
        row: Dictionary containing question and expected_answer
        rag: Pre-initialized RAG instance
        llm: Pre-initialized LLM client for evaluation

    Returns:
        Dictionary with evaluation results
    """
    question = row["question"]

    # Query the RAG system
    rag_response = await rag.query(question, top_k=4)
    model_response = rag_response.get("answer", "")

    # Evaluate correctness asynchronously
    score = await correctness_metric.ascore(
        question=question,
        expected_answer=row["expected_answer"],
        response=model_response,
        llm=llm,
    )

    # Return evaluation results
    result = {
        **row,
        "model_response": model_response,
        "correctness_score": score.value,
        "correctness_reason": score.reason,
        "mlflow_trace_id": rag_response.get(
            "mlflow_trace_id", "N/A"
        ),  # MLflow trace ID for debugging (explained later)
        "retrieved_documents": [
            doc.get("content", "")[:200] + "..."
            if len(doc.get("content", "")) > 200
            else doc.get("content", "")
            for doc in rag_response.get("retrieved_documents", [])
        ],
    }

    return result
```

데이터셋, 지표, 실험 함수가 준비되었으니 이제 RAG 시스템의 성능을 평가할 수 있습니다.

## 첫 RAG 실험 실행하기

## MLflow 서버 시작하기

평가를 실행하기 전에 MLflow 서버를 시작해야 합니다. RAG 시스템은 디버깅과 분석을 위해 추적을 MLFlow에 자동으로 기록합니다.

```bash
# Start MLflow server (required - in a separate terminal)
uv run mlflow ui --backend-store-uri sqlite:///mlflow.db --port 5000
```

MLflow UI는 [http://127.0.0.1:5000](http://127.0.0.1:5000)에서 볼 수 있습니다.

## 첫 RAG 실험 실행하기

이제 전체 평가 파이프라인을 실행해 RAG 시스템의 기준선 성능 지표를 얻어 보겠습니다.

```python
# Import required components
import asyncio
from datetime import datetime
from ragas_examples.improve_rag.evals import (
    evaluate_rag,
    download_and_save_dataset,
    create_ragas_dataset,
    get_openai_client,
    get_llm_client,
)
from ragas_examples.improve_rag.rag import RAG, BM25Retriever


async def run_evaluation():
    # Download and prepare dataset
    dataset_path = download_and_save_dataset()
    dataset = create_ragas_dataset(dataset_path)

    # Initialize RAG components
    openai_client = get_openai_client()
    retriever = BM25Retriever()
    rag = RAG(
        llm_client=openai_client, retriever=retriever, model="gpt-5-mini", mode="naive"
    )
    llm = get_llm_client()

    # Run evaluation experiment
    exp_name = f"{datetime.now().strftime('%Y%m%d-%H%M%S')}_naiverag"
    results = await evaluate_rag.arun(dataset, name=exp_name, rag=rag, llm=llm)

    # Print results
    if results:
        pass_count = sum(
            1 for result in results if result.get("correctness_score") == "pass"
        )
        total_count = len(results)
        pass_rate = (pass_count / total_count) * 100 if total_count > 0 else 0
        print(f"Results: {pass_count}/{total_count} passed ({pass_rate:.1f}%)")

    return results


# Run the evaluation
results = await run_evaluation()
print(results)
```

이 명령은 데이터셋을 다운로드하고, BM25 검색기를 초기화하고, 각 샘플에 대해 평가 실험을 실행하고, 분석을 위해 상세한 결과를 `experiments/` 디렉터리에 CSV 파일로 저장합니다.


??? note "출력"
    ```python
    Results: 43/66 passed (65.2%)
    Evaluation completed successfully!

    Detailed results:
    Experiment(name=20250924-212541_naiverag,  len=66)
    ```

통과율 65.2%로 이제 기준선이 생겼습니다. `experiments/`에 있는 상세한 결과 CSV에는 오류 분석과 체계적인 개선에 필요한 모든 데이터가 들어 있습니다.

### MLflow에서 추적 보기

실험 결과 CSV에는 각 평가에 대한 `mlflow_trace_id`와 `mlflow_trace_url`이 모두 포함되어 있어 상세한 실행 추적을 분석할 수 있습니다. 추적은 실패가 검색, 생성, 평가 단계 중 정확히 어디에서 발생하는지 이해하는 데 도움이 됩니다.

RAG 시스템은 (앞에서 시작한) MLflow 서버에 추적을 자동으로 기록하며, [http://127.0.0.1:5000](http://127.0.0.1:5000)에서 볼 수 있습니다.

이를 통해 다음을 할 수 있습니다.

1. **CSV로 결과 분석하기**: 응답, 지표 점수, 이유를 봅니다
2. **추적으로 깊이 파고들기**: 결과의 `mlflow_trace_url`을 클릭하면 해당 평가의 MLflow UI 상세 실행 추적으로 바로 이동합니다

!!! tip "전문가 팁: 디버깅할 때 추적 URL 클릭하기"
    각 평가 결과에는 MLflow UI의 추적으로 바로 가는 클릭 가능한 링크인 `mlflow_trace_url`이 포함됩니다. 직접 탐색하거나 추적 ID를 복사할 필요가 없습니다. 클릭하면 상세한 실행 추적으로 바로 이동합니다!

![MLflow tracing interface showing RAG evaluation traces](../../../../ragas/_static/imgs/howto_improve_rag_mlflow.png.webp)

## 오류와 실패 유형 분석하기

평가를 실행한 뒤 `experiments/` 디렉터리의 결과 CSV 파일을 살펴보고 실패한 사례의 패턴을 식별하세요. 각 행에는 MLflow UI에서 상세한 실행 추적을 볼 수 있는 `mlflow_trace_id`/`mlflow_trace_url`이 포함되어 있습니다. 앱을 개선할 수 있도록 각 실패 사례에 주석을 달아 패턴을 이해하세요.

### 평가에서 나온 실제 실패 패턴 분석:

이 예제에서 핵심 문제는 **검색 실패**입니다. BM25 검색기가 답변이 담긴 문서를 찾지 못하고 있습니다. 모델은 문서에 정보가 없으면 없다고 말하라는 지침을 올바르게 따르지만, 잘못된 문서가 검색되고 있습니다.

**문서 검색이 부실한 예**
BM25 검색기가 답변이 담긴 관련 문서를 검색하지 못합니다.

| 질문 | 기대 답변 | 모델 응답 | 근본 원인 |
|----------|----------------|----------------|------------|
| "What is the default repository type for create_repo?" | `model` | "The provided documents do not state the default repository type..." | **BM25가 create_repo 세부 정보가 있는 문서를 놓침** |
| "What is the purpose of the BLIP-Diffusion model?" | "controllable text-to-image generation and editing" | "The provided documents do not mention BLIP‑Diffusion..." | **BM25가 BLIP-Diffusion 문서를 검색하지 못함** |
| "What is the name of the new Hugging Face library for hosting scikit-learn models?" | `Skops` | "The provided documents do not mention or name any new Hugging Face library..." | **BM25가 Skops 문서를 놓침** |

이 분석을 보면 검색이 주요 병목임을 알 수 있습니다. 대상을 정한 개선을 구현해 보겠습니다.

## RAG 앱 개선하기

검색이 주요 병목으로 파악되었으므로 두 가지 방법으로 시스템을 개선할 수 있습니다.

**전통적인 접근 방식**은 더 나은 청킹, 하이브리드 검색, 벡터 임베딩에 초점을 맞춥니다. 그러나 BM25 검색이 단일 쿼리로는 관련 문서를 일관되게 놓치고 있으므로, 여기서는 대신 **에이전트 방식**을 살펴보겠습니다.

**에이전트 RAG**는 하나의 정적 쿼리에 의존하는 대신, 여러 검색어를 시도하고 충분한 컨텍스트를 찾았는지 판단하면서 AI가 검색 전략을 반복적으로 다듬게 합니다.

### 에이전트 RAG 구현

```mermaid
flowchart LR
    A[User Query] --> B[AI Agent<br/>OpenAI]
    B --> C[BM25 Tool]
    C --> B
    B --> D[Final Answer]
```

샘플 쿼리로 에이전트 RAG 앱을 실행합니다.

```python
# Switch to agentic mode
rag_agentic = RAG(openai_client, retriever, mode="agentic")

question = "What architecture is the `tokenizers-linux-x64-musl` binary designed for?"
result = await rag_agentic.query(question)
print(f"Answer: {result['answer']}")
```

??? note "출력"
    ```python
    Answer: It targets x86_64 — i.e. the x86_64-unknown-linux-musl target triple.
    ```

??? example "에이전트 RAG 구현 이해하기"
    에이전트 RAG 모드는 OpenAI Agents SDK를 사용해 BM25 검색 도구가 있는 AI 에이전트를 만듭니다.

    ```python
    # Key components from the RAG class when mode="agentic"
    from agents import Agent, Runner, function_tool


    def _setup_agent(self):
        """Setup agent for agentic mode."""

        @function_tool
        def retrieve(query: str) -> str:
            """Search documents using BM25 retriever for a given query."""
            docs = self.retriever.retrieve(query, self.default_k)
            if not docs:
                return "No documents found."
            return "\n\n".join(
                [f"Doc {i}: {doc.page_content}" for i, doc in enumerate(docs, 1)]
            )

        self._agent = Agent(
            name="RAG Assistant",
            model=self.model,
            instructions="Use short keywords to search. Try 2-3 different searches. Only answer based on documents. Be concise.",
            tools=[retrieve],
        )


    async def _agentic_query(self, question: str, top_k: int) -> Dict[str, Any]:
        """Handle agentic mode: agent controls retrieval strategy."""
        result = await Runner.run(self._agent, input=question)
        print(result.answer)
    ```

    검색을 한 번만 호출하는 단순(naive) 모드와 달리, 에이전트는 충분한 컨텍스트를 찾을 때까지 여러 키워드 조합을 시도하면서 언제 어떻게 검색할지 자율적으로 결정합니다.

## 실험을 다시 실행하고 결과 비교하기

이제 에이전트 RAG 방식을 평가해 보겠습니다.

```python
# Import required components
import asyncio
from datetime import datetime
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

from ragas_examples.improve_rag.evals import (
    evaluate_rag,
    download_and_save_dataset,
    create_ragas_dataset,
    get_openai_client,
    get_llm_client,
)
from ragas_examples.improve_rag.rag import RAG, BM25Retriever


async def run_agentic_evaluation():
    # Download and prepare dataset
    dataset_path = download_and_save_dataset()
    dataset = create_ragas_dataset(dataset_path)

    # Initialize RAG components with agentic mode
    openai_client = get_openai_client()
    retriever = BM25Retriever()
    rag = RAG(
        llm_client=openai_client,
        retriever=retriever,
        model="gpt-5-mini",
        mode="agentic",
    )
    llm = get_llm_client()

    # Run evaluation experiment
    exp_name = f"{datetime.now().strftime('%Y%m%d-%H%M%S')}_agenticrag"
    results = await evaluate_rag.arun(dataset, name=exp_name, rag=rag, llm=llm)

    # Print results
    if results:
        pass_count = sum(
            1 for result in results if result.get("correctness_score") == "pass"
        )
        total_count = len(results)
        pass_rate = (pass_count / total_count) * 100 if total_count > 0 else 0
        print(f"Results: {pass_count}/{total_count} passed ({pass_rate:.1f}%)")

    return results


# Run the agentic evaluation
results = await run_agentic_evaluation()
print("\nDetailed results:")
print(results)
```

??? note "에이전트 RAG 평가 출력"
    ```python
    Results: 58/66 passed (87.9%)
    ```

훌륭합니다! 65.2%(단순)에서 87.9%(에이전트)로 상당히 개선되었습니다. 에이전트 RAG 방식으로 22.7퍼센트포인트가 개선된 것입니다!

### 성능 비교

에이전트 RAG 방식은 단순 RAG 기준선보다 크게 개선된 모습을 보여 줍니다.

| 접근 방식 | 정확성 | 개선 |
|----------|-----------|-------------|
| **단순 RAG** | 65.2% | - |
| **에이전트 RAG** | **87.9%** | **+22.7%** |


## 이 루프를 자신의 RAG 시스템에 적용하기

어떤 RAG 시스템이든 개선하려면 다음과 같은 체계적인 접근 방식을 따르세요.

1. **평가 데이터셋 만들기**: 시스템의 실제 쿼리를 사용하거나 LLM으로 합성 데이터를 생성하세요.

2. **지표 정의하기**: 사용 사례에 맞는 단순한 지표를 선택하세요. 초점을 분명히 유지하세요.

3. **기준선 평가 실행하기**: 현재 성능을 측정하고 오류 패턴을 분석해 체계적인 실패를 식별하세요.

4. **대상을 정한 개선 구현하기**: 오류 분석을 바탕으로 검색(청킹, 하이브리드 검색)이나 생성(프롬프트, 모델)을 개선하거나 에이전트 방식을 시도하세요.

5. **비교하고 반복하기**: 개선 사항을 기준선과 비교해 테스트하세요. 정확도가 비즈니스 요구 사항을 충족할 때까지 한 번에 하나씩 변경하세요.

Ragas 프레임워크가 조율과 결과 집계를 자동으로 처리하므로, 평가 인프라를 만드는 대신 분석과 개선에 집중할 수 있습니다.
