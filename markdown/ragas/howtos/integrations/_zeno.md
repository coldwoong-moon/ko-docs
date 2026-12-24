<!-- 원문: https://docs.ragas.io/en/stable/howtos/integrations/_zeno/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Zeno
## Zeno로 Ragas 결과 시각화하기

[Zeno](https://zenoml.com) 평가 플랫폼을 사용해 Ragas 평가의 결과를 쉽게 시각화하고 탐색할 수 있습니다.

> 이 튜토리얼의 결과가 어떤 모습인지 [여기](https://hub.zenoml.com/project/b35c83b8-0b22-4b9c-aedb-80964011d7a7/ragas%20FICA%20eval)에서 확인하세요

먼저 `zeno-client` 패키지를 설치합니다.

```bash
pip install zeno-client
```

다음으로 [hub.zenoml.com](https://hub.zenoml.com)에서 계정을 만들고 [계정 페이지](https://hub.zenoml.com/account)에서 API 키를 생성합니다.

이제 [시작하기](https://docs.ragas.io/en/stable/getstarted/evaluation/) 안내서에서 멈춘 곳부터 평가를 이어 갈 수 있습니다.


```python
import os

import pandas as pd
from datasets import load_dataset
from zeno_client import ZenoClient, ZenoMetric

from ragas import evaluate
from ragas.metrics import (
    answer_relevancy,
    context_precision,
    context_recall,
    faithfulness,
)
```


```python
# Set API keys
os.environ["OPENAI_API_KEY"] = "your-openai-api-key"
os.environ["ZENO_API_KEY"] = "your-zeno-api-key"
```


```python
fiqa_eval = load_dataset("vibrantlabsai/fiqa", "ragas_eval")
result = evaluate(
    fiqa_eval["baseline"],
    metrics=[
        context_precision,
        faithfulness,
        answer_relevancy,
        context_recall,
    ],
)

df = result.to_pandas()
df.head()
```

이제 데이터와 결과가 담긴 `df`를 가져와 Zeno에 업로드할 수 있습니다.

먼저 사용자 지정 RAG 뷰 명세와 평가하려는 지표 열로 프로젝트를 만듭니다.


```python
client = ZenoClient(os.environ["ZENO_API_KEY"])

project = client.create_project(
    name="Ragas FICA eval",
    description="Evaluation of RAG model using Ragas on the FICA dataset",
    view={
        "data": {
            "type": "vstack",
            "keys": {
                "question": {"type": "markdown"},
                "texts": {
                    "type": "list",
                    "elements": {"type": "markdown"},
                    "border": True,
                    "pad": True,
                },
            },
        },
        "label": {
            "type": "markdown",
        },
        "output": {
            "type": "vstack",
            "keys": {
                "answer": {"type": "markdown"},
                "ground_truth": {
                    "type": "list",
                    "elements": {"type": "markdown"},
                    "border": True,
                    "pad": True,
                },
            },
        },
        "size": "large",
    },
    metrics=[
        ZenoMetric(
            name="context_precision", type="mean", columns=["context_precision"]
        ),
        ZenoMetric(name="faithfulness", type="mean", columns=["faithfulness"]),
        ZenoMetric(name="answer_relevancy", type="mean", columns=["answer_relevancy"]),
        ZenoMetric(name="context_recall", type="mean", columns=["context_recall"]),
    ],
)
```

다음으로 질문과 정답이 담긴 기본 데이터셋을 업로드합니다.


```python
data_df = pd.DataFrame(
    {
        "data": df.apply(
            lambda x: {"question": x["question"], "texts": list(x["contexts"])}, axis=1
        ),
        "label": df["ground_truth"].apply(lambda x: "\n".join(x)),
    }
)
data_df["id"] = data_df.index

project.upload_dataset(
    data_df, id_column="id", data_column="data", label_column="label"
)
```

마지막으로 RAG 출력과 Ragas 지표를 업로드합니다.

비교하고 반복할 때는 몇 개의 모델에 대해서든 실행할 수 있습니다.


```python
output_df = df[
    [
        "context_precision",
        "faithfulness",
        "answer_relevancy",
        "context_recall",
    ]
].copy()

output_df["output"] = df.apply(
    lambda x: {"answer": x["answer"], "ground_truth": list(x["ground_truth"])}, axis=1
)
output_df["id"] = output_df.index

project.upload_system(
    output_df, name="Base System", id_column="id", output_column="output"
)
```

질문이 있으면 [Discord](https://discord.gg/km62pDKAkE)나 [hello@zenoml.com](mailto:hello@zenoml.com)으로 Zeno 팀에 연락하세요!
