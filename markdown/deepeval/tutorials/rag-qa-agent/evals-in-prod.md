<!-- 원문: https://deepeval.com/tutorials/rag-qa-agent/evals-in-prod | DeepEval 4.3.7 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 배포

이 섹션에서는 RAG QA 에이전트의 CI/CD 워크플로를 설정합니다. 또한 RAG 에이전트의 `@observe` 데코레이터에 지표를 추가하고 스팬을 만들어 온라인 평가를 수행하고 내부 구성 요소를 디버깅할 수 있는 완전한 가시성을 얻는 방법도 살펴보겠습니다.

## 추적 설정하기

`deepeval`은 LLM 앱의 어느 지점에서든 지표를 적용해 모든 [LLM 상호작용](../../docs/evaluation-test-cases.md#what-is-an-llm-interaction)을 평가할 수 있는 `@observe` 데코레이터를 제공하며,
이를 통해 LLM 애플리케이션의 내부 구성 요소를 디버깅할 수 있는 완전한 가시성을 얻습니다. [추적에 대해 자세히 알아보려면 여기를 참고하세요](../../docs/evaluation-llm-tracing.md).

개발 단계에서 RAG 에이전트의 여러 구성 요소에 이 `@observe` 데코레이터를 추가했습니다. 이제 지표를 추가하고 스팬을 만들겠습니다. 방법은 다음과 같습니다.

```python
from langchain.vectorstores import FAISS
from langchain.embeddings import OpenAIEmbeddings
from langchain.text_splitter import RecursiveCharacterTextSplitter
from deepeval.metrics import (
    ContextualRelevancyMetric,
    ContextualRecallMetric,
    ContextualPrecisionMetric,
    GEval,
)
from deepeval.dataset import EvaluationDataset
from deepeval.tracing import observe, update_current_span
from deepeval.test_case import LLMTestCase, SingleTurnParams
import tempfile

class RAGAgent:
    def __init__(...):
        ...

    def _load_vector_store(self):
        ...

    @observe(metrics=[ContextualRelevancyMetric(), ContextualRecallMetric(), ContextualPrecisionMetric()], name="Retriever")
    def retrieve(self, query: str):
        docs = self.vector_store.similarity_search(query, k=self.k)
        context = [doc.page_content for doc in docs]
        update_current_span(
            test_case=LLMTestCase(
                input=query,
                actual_output="...",
                expected_output="...",
                retrieval_context=context
            )
        )
        return context

    @observe(metrics=[GEval(...), GEval(...)], name="Generator") # Use same metrics as before
    def generate(
        self,
        query: str,
        retrieved_docs: list,
        llm_model=None,
        prompt_template: str = None
    ): # Changed prompt template, model used
        context = "\n".join(retrieved_docs)
        model = llm_model or OpenAI(model_name="gpt-4")
        prompt = prompt_template or (
            "You are an AI assistant designed for factual retrieval. Using the context below, extract only the information needed to answer the user's query. Respond in strictly valid JSON using the schema below.\n\nResponse schema:\n{\n  \"answer\": \"string — a precise, factual answer found in the context\",\n  \"citations\": [\n    \"string — exact quotes or summaries from the context that support the answer\"\n  ]\n}\n\nRules:\n- Do not fabricate any information or cite anything not present in the context.\n- Do not include explanations or formatting — only return valid JSON.\n- Use complete sentences in the answer.\n- Limit the answer to the scope of the context.\n- If no answer is found in the context, return:\n{\n  \"answer\": \"No relevant information available.\",\n  \"citations\": []\n}\n\nContext:\n{context}\n\nQuery:\n{query}"
        )
        prompt = prompt.format(context=context, query=query)
        answer = model(prompt)
        update_current_span(
            test_case=LLMTestCase(
                input=query,
                actual_output=answer,
                retrieval_context=retrieved_docs
            )
        )
        return answer

    @observe(type="agent")
    def answer(
        self,
        query: str,
        llm_model=None,
        prompt_template: str = None
    ):
        retrieved_docs = self.retrieve(query)
        generated_answer = self.generate(query, retrieved_docs, llm_model, prompt_template)
        return generated_answer, retrieved_docs
```

## 데이터셋 사용하기

이전 섹션에서 데이터셋을 만들어 클라우드에 저장하는 방법을 살펴보았습니다. 이제 그 데이터셋을 가져와 CI/CD에서 RAG 에이전트를 평가하는 데 사용할 수 있습니다.

클라우드에서 데이터셋을 가져오는 방법은 다음과 같습니다.

```python
from deepeval.dataset import EvaluationDataset

dataset = EvaluationDataset()
dataset.pull(alias="QA Agent Dataset")
```

## CI/CD 통합하기

CI/CD에서 `assert_test`와 함께 `pytest`를 사용해 RAG 에이전트를 추적하고 평가할 수 있습니다. 이를 위한 테스트 파일을 작성하는 방법은 다음과 같습니다.

```python title="test_rag_qa_agent.py"
import pytest

from deepeval.dataset import EvaluationDataset
from qa_agent import RAGAgent # import your RAG agent here
from deepeval import assert_test

dataset = EvaluationDataset()
dataset.pull(alias="QA Agent Dataset")

agent = RAGAgent() # Initialize with your best config

@pytest.mark.parametrize("golden", dataset.goldens)
def test_meeting_summarizer_components(golden):
    agent.answer(golden.input)  # captures trace
    assert_test(golden=golden)  # evaluates spans
```

```bash
poetry run deepeval test run test_rag_qa_agent.py
```

마지막으로, 이 테스트를 GitHub Actions에 통합해 푸시할 때마다 자동화된 품질 검사를 수행하게 하겠습니다.

```yaml
name: RAG QA Agent DeepEval Tests

on:
  push:
    branches: [main]
  pull_request:
    branches: [main]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout Code
        uses: actions/checkout@v2

      - name: Set up Python
        uses: actions/setup-python@v4
        with:
          python-version: "3.10"

      - name: Install Poetry
        run: |
          curl -sSL https://install.python-poetry.org | python3 -
          echo "$HOME/.local/bin" >> $GITHUB_PATH

      - name: Install Dependencies
        run: poetry install --no-root

      - name: Run DeepEval Unit Tests
        env:
          OPENAI_API_KEY: ${{ secrets.OPENAI_API_KEY }} # Add your OPENAI_API_KEY
          CONFIDENT_API_KEY: ${{ secrets.CONFIDENT_API_KEY }} # Add your CONFIDENT_API_KEY
        run: poetry run deepeval test run test_rag_qa_agent.py
```

이것으로 끝입니다! 이제 개발 워크플로에 자동화된 평가가 통합된, 신뢰할 수 있고 운영 준비를 마친 RAG QA 에이전트가 생겼습니다.

!!! tip "다음 단계"
    CI 모음은 데이터셋에 있는 질문만 다룹니다. 이미 운영 중이라면 [Confident AI](https://www.confident-ai.com/products/llm-observability)가 RAG QA 에이전트가 잘못된 문서를 검색하거나 충실하지 않게 답한 운영 추적을 잡아내고, 실패 모드로 묶고, 이 모음의 다음 실행을 위한 골든으로 바꿔 줍니다. **무료로 시작할 수 있습니다.** *(신용카드 필요 없음)* 연결하려면 [Confident AI 설정 단계](../tutorial-setup.md#setting-up-confident-ai)를 따르세요.
