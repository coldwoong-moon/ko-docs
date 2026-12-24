<!-- 원문: https://arize.com/docs/phoenix/tracing/how-to-tracing/importing-and-exporting-traces/exporting-annotated-spans | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# 주석이 달린 스팬 내보내기

스팬 주석은 애플리케이션을 개선하는 데 매우 유용한 기반이 될 수 있습니다. Phoenix 클라이언트는 스팬과 관련 주석을 가져오는 유용한 방법을 제공합니다.

이 정보는 다음 용도로 사용할 수 있습니다.

* 새 LLM 심사자 구축

* 새 데이터셋의 기반 마련

* 애플리케이션 개선 아이디어 발굴

### 스팬 가져오기

```python
from phoenix.client import Client

client = Client()

spans = client.spans.get_spans_dataframe(
    project_identifier="default",  # you can also pass a project id
)
```

특정 주석이 있는 스팬만 원하면 주석 이름, 점수, 레이블로 필터링하는 쿼리를 전달할 수 있습니다.

```python
from phoenix.client import Client
from phoenix.client.types.spans import SpanQuery

client = Client()
query = SpanQuery().where("annotations['correctness']")

spans = client.spans.get_spans_dataframe(
    query=query,
    project_identifier="default",  # you can also pass a project id
)
```

쿼리는 주석 점수와 레이블로도 필터링할 수 있습니다.

```python
from phoenix.client import Client
from phoenix.client.types.spans import SpanQuery

client = Client()
query = SpanQuery().where("annotations['correctness'].score == 1")
# query = SpanQuery().where("annotations['correctness'].label == 'correct'")

spans = client.spans.get_spans_dataframe(
    query=query,
    project_identifier="default",  # you can also pass a project id
)
```

**트레이스 수준** 주석(개별 스팬이 아니라 트레이스에 첨부된 주석)으로 스팬을
필터링하려면 `annotations` 대신 `trace_annotations`를 사용하세요. 스팬이 속한
트레이스에 일치하는 주석이 있으면 그 스팬이
반환됩니다.

```python
from phoenix.client import Client
from phoenix.client.types.spans import SpanQuery

client = Client()
query = SpanQuery().where("trace_annotations['quality'].score >= 0.5")
# query = SpanQuery().where("trace_annotations['quality'].label == 'good'")

spans = client.spans.get_spans_dataframe(
    query=query,
    project_identifier="default",  # you can also pass a project id
)
```

이 스팬 데이터프레임을 사용해 관련 주석을 가져올 수 있습니다.

```python
annotations = client.spans.get_span_annotations_dataframe(
    spans_dataframe=spans,
    project_identifier="default",
)
```

입력 데이터프레임 대신 ID 목록을 전달할 수도 있습니다.

```python
annotations = client.spans.get_span_annotations_dataframe(
    span_ids=list(spans.index),
    project_identifier="default",
)
```

주석 데이터프레임과 스팬 데이터프레임을 쉽게 조인해 주석마다 한 행인 데이터프레임을 만들고, 이를 사용해 주석을 분석할 수 있습니다!

```python
annotations.join(spans, how="left")
```

## 다음 단계

- [프로젝트 평가자](../../../evaluation/project-evaluators/overview.md): 프로젝트에 새 스팬, 트레이스, 세션이 도착할 때 평가합니다.
- [스팬 쿼리하기](extract-data-from-spans.md): Phoenix에서 스팬을 가져오는 더 많은 방법입니다.
