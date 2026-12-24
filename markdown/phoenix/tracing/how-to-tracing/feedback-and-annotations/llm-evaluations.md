<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/feedback-and-annotations/llm-evaluations | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 평가 결과 기록하기

자동화된 주석의 한 형태로 볼 수 있는 평가는 Phoenix 안에 주석으로 기록됩니다.
"HUMAN" 소스에서 오는 대신 "CODE"(휴리스틱이라고도 함) 또는 "LLM" 종류입니다.

평가에는 이름(예: "Q\&A Correctness")이 있어야 하며, DataFrame에는 스팬이나 문서 같은 평가 대상의 식별자(아래에서 자세히 설명)와 `score`, `label`, `explanation` 열 중 하나의 값이 있어야 합니다. 선택적으로 `metadata` 열도 제공할 수 있습니다.

## Phoenix에 연결하기

Phoenix 클라이언트를 초기화해 Phoenix 인스턴스에 연결합니다.

```python
from phoenix.client import Client

# Initialize client - automatically reads from environment variables:
# PHOENIX_ENDPOINT, and PHOENIX_API_KEY if authentication is enabled
client = Client()

# Or explicitly configure for your Phoenix instance:
# client = Client(base_url="https://your-phoenix-instance.com", api_key="your-api-key")
```

## 스팬 평가

스팬 평가의 데이터프레임은 아래 표와 비슷합니다. `span_id`가 인덱스나 열로 있어야 합니다. 수집되면 Phoenix는 `span_id`를 사용해 평가를 대상 스팬과 연결합니다.

| span\_id     | label     | score | explanation             |
| :------------ | :--------- | :----- | :----------------------- |
| 5B8EF798A381 | correct   | 1     | "this is correct ..."   |
| E19B7EC3GG02 | incorrect | 0     | "this is incorrect ..." |

다음과 같이 평가 데이터프레임을 Phoenix로 보낼 수 있습니다.

평가의 이름과 종류는 `annotation_name`, `annotator_kind` 매개변수로 제공하거나, 데이터프레임에서 같은 이름의 열로 제공할 수 있습니다.

```python
from phoenix.client import Client

Client().spans.log_span_annotations_dataframe(
    dataframe=qa_correctness_eval_df,
    annotation_name="Q&A Correctness",
    annotator_kind="LLM",
)
```

## 문서 평가

문서 평가의 데이터프레임은 아래 표와 비슷합니다. `span_id`와 `document_position`이 인덱스나 열로 있어야 합니다. `document_position`은 스팬의 검색된 문서 목록에서 문서의 (0부터 시작하는) 인덱스입니다. 수집되면 Phoenix는 `span_id`와 `document_position`을 사용해 평가를 대상 스팬 및 문서와 연결합니다.

| span\_id     | document\_position | label      | score | explanation   |
| :------------ | :------------------ | :---------- | :----- | :------------- |
| 5B8EF798A381 | 0                  | relevant   | 1     | "this is ..." |
| 5B8EF798A381 | 1                  | irrelevant | 0     | "this is ..." |
| E19B7EC3GG02 | 0                  | relevant   | 1     | "this is ..." |

다음과 같이 평가 데이터프레임을 Phoenix로 보낼 수 있습니다. 여기서는 이름을 "Relevance"로 지정합니다.

```python
from phoenix.client import Client

Client().spans.log_document_annotations_dataframe(
    dataframe=retrieval_relevance_eval_df,
    annotation_name="Relevance",
    annotator_kind="LLM",
)
```

## 여러 평가 DataFrame 기록하기

새 클라이언트에서는 별도의 함수 호출로 여러 평가 집합을 기록할 수 있습니다.

```python
client.spans.log_span_annotations_dataframe(
    dataframe=qa_correctness_eval_df,
    annotation_name="Q&A Correctness",
    annotator_kind="LLM",
)
client.spans.log_document_annotations_dataframe(
    dataframe=retrieval_relevance_eval_df,
    annotation_name="Relevance",
    annotator_kind="LLM",
)
client.spans.log_span_annotations_dataframe(
    dataframe=faithfulness_eval_df,
    annotation_name="Faithfulness",
    annotator_kind="LLM",
)
# ... continue with additional evaluations as needed
```

또는 `annotation_name`과 `annotator_kind`를 열로 지정하면 데이터프레임을 세로로 이어 붙여 한 번에 모두 업로드할 수 있습니다.

```python
import pandas as pd

qa_correctness_eval_df["annotation_name"] = "QA Correctness"
qa_correctness_eval_df["annotator_kind"] = "LLM"

faithfulness_eval_df["annotation_name"] = "Faithfulness"
faithfulness_eval_df["annotator_kind"] = "LLM"

annotations_df = pd.concat([qa_correctness_eval_df, faithfulness_eval_df], ignore_index=True)

px_client.spans.log_span_annotations_dataframe(dataframe=annotations_df)
```

## 다음 단계

- [실험](../../../datasets-and-experiments/overview-datasets.md): 데이터셋을 만들고 그 데이터셋에서 애플리케이션의 버전을 비교합니다.
- [주석 개념](../../concepts-tracing/annotations-concepts.md): 주석자 종류, 소스, 주석 설정을 다룹니다.
