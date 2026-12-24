<!-- 원문: https://docs.ragas.io/en/stable/tutorials/rag/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 간단한 RAG 시스템 평가하기

이 튜토리얼에서는 RAG(검색 증강 생성) 시스템을 평가하는 간단한 평가 파이프라인을 작성합니다. 이 튜토리얼을 마치면 평가 주도 개발로 RAG 시스템을 평가하고 반복 개선하는 방법을 알게 됩니다.

```mermaid
flowchart LR
    A["Query<br/>'What is Ragas 0.3?'"] --> B[Retrieval System]
    
    C[Document Corpus<br/> Ragas 0.3 Docs📄] --> B
    
    B --> D[LLM + Prompt]
    A --> D
    
    D --> E[Final Answer]
```

먼저 말뭉치에서 관련 문서를 검색하고 LLM으로 답변을 생성하는 간단한 RAG 시스템을 작성합니다.

```bash
python -m ragas_examples.rag_eval.rag
```


다음으로 RAG 시스템을 위한 샘플 쿼리와 기대 출력을 몇 개 작성합니다. 그런 다음 이를 CSV 파일로 변환합니다.

```python
import pandas as pd

samples = [
    {
        "query": "What is Ragas 0.3?",
        "grading_notes": "- Ragas 0.3 is a library for evaluating LLM applications.",
    },
    {
        "query": "How to install Ragas?",
        "grading_notes": "- install from source  - install from pip using ragas[examples]",
    },
    {
        "query": "What are the main features of Ragas?",
        "grading_notes": "organised around - experiments - datasets - metrics.",
    },
]
pd.DataFrame(samples).to_csv("datasets/test_dataset.csv", index=False)
```

RAG 시스템의 성능을 평가하기 위해, RAG 시스템의 출력을 채점 기준과 비교하고 그 결과에 따라 pass/fail을 출력하는 LLM 기반 지표를 정의합니다.

```python
from ragas.metrics import DiscreteMetric

my_metric = DiscreteMetric(
    name="correctness",
    prompt="Check if the response contains points mentioned from the grading notes and return 'pass' or 'fail'.\nResponse: {response} Grading Notes: {grading_notes}",
    allowed_values=["pass", "fail"],
)
```

다음으로 테스트 데이터셋에서 RAG 시스템을 실행하고, 지표로 평가하고, 결과를 CSV 파일에 저장하는 실험 루프를 작성합니다.

```python
@experiment()
async def run_experiment(row):
    response = rag_client.query(row["query"])

    score = my_metric.score(
        llm=llm,
        response=response.get("answer", " "),
        grading_notes=row["grading_notes"],
    )

    experiment_view = {
        **row,
        "response": response.get("answer", ""),
        "score": score.value,
        "log_file": response.get("logs", " "),
    }
    return experiment_view
```

이제 RAG 파이프라인을 변경할 때마다 실험을 실행해 RAG의 성능에 어떤 영향을 주는지 확인할 수 있습니다.

## 예제를 처음부터 끝까지 실행하기

1. OpenAI API 키를 설정합니다
```bash
export OPENAI_API_KEY="your_openai_api_key"
```
2. 평가를 실행합니다
```bash
python -m ragas_examples.rag_eval.evals
```

짜잔! Ragas로 첫 평가를 성공적으로 실행했습니다. 이제 `experiments/experiment_name.csv` 파일을 열어 결과를 살펴볼 수 있습니다.
