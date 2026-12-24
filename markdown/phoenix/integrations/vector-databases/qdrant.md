<!-- 원문: https://arize.com/docs/phoenix/integrations/vector-databases/qdrant | Arize Phoenix 23.3.0 | 라이선스: Elastic License 2.0 | 번역 상태: 완료 -->

# Qdrant

Phoenix로 단계별 Qdrant 하이브리드 검색을 추적해 밀집, 희소, RRF 융합 전반의 검색 문제와 선택 문제를 분리합니다.

| 언어 | 추적 대상 | 계측 |
| --- | --- | --- |
| Python | CHAIN 및 RETRIEVER 스팬 | [OpenInference](https://github.com/Arize-ai/openinference) 어트리뷰트를 사용한 [수동 계측](../../tracing/how-to-tracing/setup-tracing/instrument.md) |

[**Qdrant**](https://qdrant.tech/)는 오픈 소스 벡터 검색 엔진입니다. Phoenix와 OpenTelemetry로 단계별 Qdrant 하이브리드 검색을 계측하면 결과가 이상해 보일 때 검색의 어느 단계를 고쳐야 하는지 볼 수 있습니다.

[Qdrant Cloud Inference](https://qdrant.tech/documentation/cloud/inference/)를 통해 밀집 벡터와 희소 벡터로 [AG News](https://huggingface.co/datasets/fancyzhx/ag_news) 문서 200개를 [Qdrant Cloud](https://qdrant.tech/cloud/)에 인덱싱합니다. 그런 다음 하이브리드 검색을 실행하고 트레이스 트리를 Phoenix로 보냅니다. 트리는 Qdrant가 반환한 것과 코드가 유지한 것을 보여 줍니다.

## 하이브리드 검색을 추적하는 이유

하이브리드 검색이 항상 결과의 관련성을 높이는 것은 아닙니다. 밀집 검색과 희소 검색이 서로 보완할 때, 그리고 잘 조정되었을 때만 도움이 됩니다. Qdrant는 융합된 후보 집합을 반환하고 코드가 최종 결과를 선택합니다. 관측성이 없으면 두 단계가 하나의 호출처럼 보입니다.

하이브리드 검색은 두 쿼리를 실행하고 하나의 순위로 병합합니다. 밀집 쿼리는 의미로 문서를 찾습니다. 희소 쿼리는 정확한 단어로 문서를 찾습니다. Qdrant는 [상호 순위 융합(Reciprocal Rank Fusion, RRF)](https://qdrant.tech/documentation/search/hybrid-queries/#reciprocal-rank-fusion-rrf)으로 두 목록을 융합합니다. 문서가 어느 한 목록의 위쪽에 나타나면 순위가 올라갑니다.

융합된 목록이 추적하는 후보 집합입니다.

### 하나의 검색, 두 단계

하이브리드 검색은 보통 하나의 코드 블록으로 실행되는 두 가지 결정을 내립니다.

1. **검색.** Qdrant가 밀집 결과와 희소 결과를 융합하고 후보 집합(`candidate_limit`개 문서)을 반환합니다.
2. **선택.** 코드가 더 작은 일부(`result_limit`개 문서)를 유지하거나 재순위화하고 필터링합니다.

[다이어그램: 단계별 하이브리드 검색이 밀집 결과와 희소 결과를 융합한 다음 선택하는 방식](https://storage.googleapis.com/arize-phoenix-assets/assets/images/docs-diagrams/hybrid-search-fusion.html?theme=light&layout=wide&v=f611e8a1bfcfaaf8)

최종 답변이 틀렸을 때 잘못은 어느 단계에든 있을 수 있습니다. Qdrant가 올바른 문서를 반환하지 못했거나, Qdrant가 반환한 뒤에 선택 로직이 버렸을 수 있습니다. 로그 한 줄이나 Qdrant 호출 하나에서는 두 실패가 똑같아 보입니다.

각 검색은 중첩된 스팬 세 개를 내보냅니다.

```text
search
|- qdrant_hybrid_retrieval
`- select_results
```

`qdrant_hybrid_retrieval`은 Qdrant가 반환한 것을 기록합니다. `select_results`는 코드가 유지한 것을 기록합니다. 두 스팬의 문서 ID를 비교해 고쳐야 할 단계를 찾으세요.

!!! note

    Qdrant의 Query API는 원시 밀집 및 희소 프리페치 후보가 아니라 융합된 최종 결과만 반환합니다. 관찰할 수 있는 단계, 즉 융합된 후보와 최종 선택 결과만 추적할 수 있습니다.

## 하이브리드 검색 추적하기

=== "Python"

    1. **설치**

        Qdrant Cloud Inference가 임베딩을 만들므로 로컬 임베딩 서버가 필요하지 않습니다. [Qdrant Cloud 클러스터를 만들고](https://qdrant.tech/documentation/cloud/create-cluster/) Cloud Inference를 활성화하세요.

        Python 3.11 이상을 설치한 다음 패키지를 설치합니다.

        ```bash
        pip install arize-phoenix-otel datasets qdrant-client
        ```

    2. **Phoenix에 연결**

        별도의 터미널에서 [Phoenix를 시작하세요](../../get-started.md#run-phoenix). 로컬 인스턴스는 `http://localhost:6006`에서 UI를 제공합니다.

        `register`는 스팬을 `PHOENIX_COLLECTOR_ENDPOINT`(기본값 `http://localhost:6006`)로 내보내는 `TracerProvider`를 만듭니다. Phoenix에 인증이 켜져 있다면 `PHOENIX_API_KEY`를 설정하세요. `PHOENIX_PROJECT_NAME`을 설정하지 않으면 스팬은 `qdrant-staged-retrieval` 프로젝트로 갑니다.

        ```python title="app.py"
        import os

        from phoenix.otel import register

        tracer_provider = register(
            project_name=os.environ.get("PHOENIX_PROJECT_NAME", "qdrant-staged-retrieval"),
        )
        tracer = tracer_provider.get_tracer(__name__)
        ```

    3. **앱 실행**

        Qdrant Cloud 클러스터의 URL과 API 키를 환경 변수로 저장합니다.

        ```bash
        export QDRANT_URL="https://your-cluster.cloud.qdrant.io"
        export QDRANT_API_KEY="your-api-key"
        ```

        **상수와 클라이언트를 설정합니다.** 컬렉션과 추론 모델을 정의한 다음 Cloud Inference를 활성화한 Qdrant 클라이언트를 만듭니다. `cloud_inference=True`는 임베딩 생성을 Qdrant Cloud Inference에 위임합니다. 모든 스팬은 [OpenInference](https://github.com/Arize-ai/openinference) 어트리뷰트를 사용하므로 Phoenix가 같은 방식으로 렌더링합니다.

        ```python title="app.py"
        import json

        from openinference.semconv.trace import OpenInferenceSpanKindValues, SpanAttributes
        from qdrant_client import QdrantClient

        COLLECTION = "ag-news-hybrid-tracing"
        EMBEDDING_MODEL = "sentence-transformers/all-MiniLM-L6-v2"
        SPARSE_MODEL = "Qdrant/bm25"
        EMBEDDING_DIMENSION = 384

        client = QdrantClient(
            url=os.environ["QDRANT_URL"],
            api_key=os.environ["QDRANT_API_KEY"],
            cloud_inference=True,
        )
        ```

        **스팬 도우미를 정의합니다.** 작은 컨텍스트 관리자가 상태, 어트리뷰트, 오류 처리를 일관되게 설정하므로 `search`, `qdrant_hybrid_retrieval`, `select_results`가 통일됩니다.

        ```python title="app.py"
        from collections.abc import Iterator
        from contextlib import contextmanager

        from openinference.instrumentation import OITracer
        from opentelemetry.trace import Span, Status, StatusCode
        from opentelemetry.util.types import AttributeValue

        @contextmanager
        def span(tracer: OITracer, name: str, **attributes: AttributeValue | None) -> Iterator[Span]:
            with tracer.start_as_current_span(name) as current:
                for key, value in attributes.items():
                    if value is not None:
                        current.set_attribute(key, value)
                try:
                    yield current
                except Exception as error:
                    current.set_status(Status(StatusCode.ERROR, str(error)))
                    raise
                else:
                    current.set_status(Status(StatusCode.OK))
        ```

        - **상태:** 성공하면 스팬을 `OK`로 표시합니다. 실패하면 예외 메시지와 함께 `ERROR`로 표시합니다.
        - **어트리뷰트:** 스팬이 시작될 때 `SpanAttributes.INPUT_VALUE`, `OUTPUT_VALUE`, 그리고 `search.candidate_limit` 같은 사용자 지정 키를 설정합니다.

        **AG News를 불러옵니다.** 안정적인 ID로 문서 200개를 불러옵니다. 나중에 진단할 수 있도록 `id`를 페이로드에 저장합니다.

        ```python title="app.py"
        from datasets import load_dataset

        def load_documents() -> list[dict[str, str]]:
            dataset = load_dataset("fancyzhx/ag_news", split="train[:200]")
            documents = []
            for index, text in enumerate(dataset["text"]):
                documents.append(
                    {
                        "id": str(index),
                        "text": text,
                    }
                )
            return documents
        ```

        **밀집 벡터와 희소 벡터로 문서를 인덱싱합니다.** 밀집 벡터와 희소 벡터가 있는 컬렉션 하나를 만듭니다. 그런 다음 Qdrant Cloud Inference가 서버 측에서 텍스트를 임베딩하도록 `models.Document`로 업서트합니다. 스팬은 `document.count`를 기록합니다.

        ```python title="app.py"
        from qdrant_client import models

        def index_documents(
            client: QdrantClient, tracer: OITracer, documents: list[dict[str, str]]
        ) -> None:
            with span(
                tracer,
                "index_documents",
                **{
                    SpanAttributes.OPENINFERENCE_SPAN_KIND: OpenInferenceSpanKindValues.CHAIN.value,
                    "document.count": len(documents),
                },
            ):
                if client.collection_exists(COLLECTION):
                    client.delete_collection(COLLECTION)
                client.create_collection(
                    collection_name=COLLECTION,
                    vectors_config={
                        "text-dense": models.VectorParams(
                            size=EMBEDDING_DIMENSION,
                            distance=models.Distance.COSINE,
                        ),
                    },
                    sparse_vectors_config={
                        "text-sparse": models.SparseVectorParams(
                            index=models.SparseIndexParams(on_disk=False),
                        ),
                    },
                )
                client.upsert(
                    collection_name=COLLECTION,
                    points=[
                        models.PointStruct(
                            id=index,
                            vector={
                                "text-dense": models.Document(
                                    text=document["text"],
                                    model=EMBEDDING_MODEL,
                                ),
                                "text-sparse": models.Document(
                                    text=document["text"],
                                    model=SPARSE_MODEL,
                                ),
                            },
                            payload=document,
                        )
                        for index, document in enumerate(documents)
                    ],
                )
        ```

        - **벡터:** `text-dense`(384차원, 코사인)와 `text-sparse`(BM25).
        - **Document API:** `models.Document(text=..., model=...)`가 Cloud Inference를 실행하므로 임베딩 모델을 로컬에 다운로드하지 않습니다.

        **단계별 하이브리드 검색을 실행합니다.** `search` 함수는 중첩된 스팬 세 개를 만듭니다. `qdrant_hybrid_retrieval`은 RRF로 밀집 및 희소 프리페치 결과를 융합합니다. `select_results`는 융합된 목록을 `result_limit`까지 자릅니다.

        ```python title="app.py"
        def search(
            *,
            client: QdrantClient,
            tracer: OITracer,
            query: str,
            candidate_limit: int,
            result_limit: int,
        ) -> dict[str, object]:
            with span(
                tracer,
                "search",
                **{
                    SpanAttributes.OPENINFERENCE_SPAN_KIND: OpenInferenceSpanKindValues.CHAIN.value,
                    SpanAttributes.INPUT_VALUE: query,
                    SpanAttributes.INPUT_MIME_TYPE: "text/plain",
                    "search.candidate_limit": candidate_limit,
                    "search.result_limit": result_limit,
                },
            ) as search_span:
                with span(
                    tracer,
                    "qdrant_hybrid_retrieval",
                    **{
                        SpanAttributes.OPENINFERENCE_SPAN_KIND: OpenInferenceSpanKindValues.RETRIEVER.value,
                        SpanAttributes.INPUT_VALUE: query,
                        SpanAttributes.INPUT_MIME_TYPE: "text/plain",
                        "retrieval.candidate_limit": candidate_limit,
                    },
                ) as retrieval_span:
                    points = client.query_points(
                        collection_name=COLLECTION,
                        prefetch=[
                            models.Prefetch(
                                query=models.Document(text=query, model=EMBEDDING_MODEL),
                                using="text-dense",
                                limit=candidate_limit,
                            ),
                            models.Prefetch(
                                query=models.Document(text=query, model=SPARSE_MODEL),
                                using="text-sparse",
                                limit=candidate_limit,
                            ),
                        ],
                        query=models.FusionQuery(fusion=models.Fusion.RRF),
                        limit=candidate_limit,
                        with_payload=True,
                    ).points
                    candidates = [point.payload for point in points if point.payload is not None]
                    candidate_ids = [document["id"] for document in candidates]
                    retrieval_span.set_attribute(SpanAttributes.OUTPUT_VALUE, json.dumps(candidates))
                    retrieval_span.set_attribute(SpanAttributes.OUTPUT_MIME_TYPE, "application/json")
                    retrieval_span.set_attribute("retrieval.document_ids", candidate_ids)

                with span(
                    tracer,
                    "select_results",
                    **{
                        SpanAttributes.OPENINFERENCE_SPAN_KIND: OpenInferenceSpanKindValues.CHAIN.value,
                        SpanAttributes.INPUT_VALUE: json.dumps(candidates),
                        SpanAttributes.INPUT_MIME_TYPE: "application/json",
                        "selection.result_limit": result_limit,
                    },
                ) as selection_span:
                    results = candidates[:result_limit]
                    result_ids = [document["id"] for document in results]
                    selection_span.set_attribute(SpanAttributes.OUTPUT_VALUE, json.dumps(results))
                    selection_span.set_attribute(SpanAttributes.OUTPUT_MIME_TYPE, "application/json")
                    selection_span.set_attribute("selection.document_ids", result_ids)

                response: dict[str, object] = {
                    "query": query,
                    "candidate_ids": candidate_ids,
                    "result_ids": result_ids,
                }
                search_span.set_attribute(SpanAttributes.OUTPUT_VALUE, json.dumps(response))
                search_span.set_attribute(SpanAttributes.OUTPUT_MIME_TYPE, "application/json")
                return response
        ```

        - **프리페치 + RRF:** 각 `Prefetch`는 한 벡터 유형에서 `candidate_limit`개의 결과를 검색합니다. `Fusion.RRF`는 추가 점수 로직 없이 이를 병합합니다.
        - **`candidate_limit`과 `result_limit`:** `candidate_limit`은 Qdrant가 반환하는 융합 후보의 수를 제어합니다. `result_limit`은 선택 후에 남는 문서의 수를 제어합니다.
        - **스팬 어트리뷰트:** `retrieval.document_ids`와 `selection.document_ids`를 사용하면 Phoenix에서 두 단계를 비교할 수 있습니다. `INPUT_VALUE`와 `OUTPUT_VALUE`는 OpenInference 컨벤션을 따르며 Phoenix 세부 정보 창을 채웁니다.

        **인덱싱하고 검색합니다.** 문서를 인덱싱한 다음 `candidate_limit=12`와 `result_limit=6`으로 `sports` 쿼리를 실행합니다. `tracer_provider.force_flush()`는 스크립트가 종료되기 전에 마지막 스팬을 Phoenix로 보냅니다.

        ```python title="app.py"
        documents = load_documents()
        index_documents(client, tracer, documents)

        response = search(
            client=client,
            tracer=tracer,
            query="sports",
            candidate_limit=12,
            result_limit=6,
        )
        print(json.dumps(response, indent=2))

        tracer_provider.force_flush()
        ```

        블록을 순서대로 한 파일에 넣고 Qdrant 환경 변수를 설정한 상태로 실행합니다.

        ```bash
        python app.py
        ```

        스크립트는 AG News 레코드 200개를 다운로드하고, `ag-news-hybrid-tracing` 컬렉션을 만들고, `sports` 쿼리를 실행합니다. 두 ID 목록이 있는 JSON 객체를 출력합니다.

        ```json
        {
          "query": "sports",
          "candidate_ids": ["99", "33", "157", "..."],
          "result_ids": ["99", "33", "157", "90", "66", "68"]
        }
        ```

        `candidate_ids`에는 융합된 RRF 후보가 있습니다. `result_ids`는 선택 후의 일부입니다.

    4. **트레이스 확인**

        Phoenix에서 `qdrant-staged-retrieval` 프로젝트를 여세요. 각 실행은 루트 스팬 두 개를 만듭니다. `document.count`가 있는 CHAIN 스팬인 `index_documents`와, RETRIEVER 자식(`qdrant_hybrid_retrieval`) 및 CHAIN 자식(`select_results`)이 있는 CHAIN 스팬인 `search`입니다. 읽는 방법은 [관찰하기](#observe)를 참고하세요.

## 관찰하기

Phoenix를 엽니다. 로컬 인스턴스는 `http://localhost:6006`에서 UI를 제공합니다. 스크립트의 모든 스팬은 `qdrant-staged-retrieval` 프로젝트, 또는 `PHOENIX_PROJECT_NAME`이 지정하는 프로젝트에 있습니다.

### 트레이스 찾기

`qdrant-staged-retrieval` 프로젝트를 선택한 다음 **Spans** 뷰를 엽니다.

![루트 search 스팬이 있는 qdrant-staged-retrieval 프로젝트를 보여 주는 Phoenix Spans 뷰](../../../../phoenix/img/phoenix-trace-list.png.webp)

Spans 뷰는 모든 스팬을 이름, 지연 시간, 시작 시간이 있는 행으로 나열합니다. 각 실행은 루트 스팬 두 개를 만듭니다.

- `index_documents`: 인덱싱 단계를 기록합니다.
- `search`: 입력이 `sports`인 검색 트레이스의 루트.

이름(`search`)이나 입력(`sports`)으로 필터링해 이 스팬을 찾으세요.

### 스팬 트리 읽기

루트 `search` 스팬을 선택합니다. Phoenix는 한쪽에 스팬 트리를, 다른 쪽에 세부 정보 창을 표시합니다.

![qdrant_hybrid_retrieval과 select_results 자식이 있는 search 부모를 보여 주는, 펼쳐진 Phoenix 트레이스](../../../../phoenix/img/phoenix-trace-detail.png.webp)

트리는 부모와 자식의 순서와 시간 폭포수를 보여 줍니다.

```text
search                     <- CHAIN, the root
|- qdrant_hybrid_retrieval <- RETRIEVER, the Qdrant call
`- select_results          <- CHAIN, the slice
```

`qdrant_hybrid_retrieval`은 밀집 및 희소 프리페치 쿼리와 RRF 융합을 실행하므로 보통 가장 느린 스팬입니다. `select_results`는 리스트를 자르기만 하므로 지연 시간이 거의 없습니다.

### 스팬의 어트리뷰트 읽기

스팬을 선택하면 세부 정보 창이 열립니다. Phoenix는 코드가 설정한 어트리뷰트를 OpenInference 입력 및 출력과 함께 나열합니다.

먼저 `qdrant_hybrid_retrieval`을 선택합니다. 세부 정보 창에는 `RETRIEVER` 스팬 종류와 다음 어트리뷰트가 표시됩니다.

- `retrieval.document_ids`: RRF 후 Qdrant가 반환한 ID
- `retrieval.candidate_limit`: Qdrant로 보낸 프리페치 및 융합 한도
- `input.value`: 쿼리 텍스트(`sports`)
- `output.value`: 전체 후보 페이로드(JSON)

그런 다음 `select_results`를 선택합니다. 세부 정보 창에는 `CHAIN` 스팬 종류와 다음 어트리뷰트가 표시됩니다.

- `selection.document_ids`: `candidates[:result_limit]` 후에 유지된 ID
- `selection.result_limit`: 자르기 한도
- `input.value`: 선택에 들어간 후보 목록
- `output.value`: 최종 결과 페이로드(JSON)

`select_results`의 입력은 `qdrant_hybrid_retrieval`의 출력과 일치하며, 이것이 두 단계를 하나의 흐름으로 연결합니다.

모든 스팬에는 상태도 있습니다. `OK`는 성공을 의미합니다. `ERROR`는 실패를 의미하고 예외 메시지를 포함하므로 빨간색 `ERROR` 배지를 보면 어떤 스팬이 실패했는지 알 수 있습니다.

### 고쳐야 할 단계 찾기

검색 스팬은 Qdrant가 찾은 것을 보여 줍니다. 선택 스팬은 유지한 것을 보여 줍니다. `sports` 쿼리의 경우는 다음과 같습니다.

- `retrieval.document_ids`에는 RRF 순서로 최대 `candidate_limit`(12)개의 ID가 있습니다.
- `selection.document_ids`에는 최대 `result_limit`(6)개의 ID, 즉 융합된 목록의 처음 여섯 개가 있습니다.

이제 보일 것으로 예상한 문서를 찾으세요.

- `retrieval.document_ids`에는 있지만 `selection.document_ids`에 없다면 `result_limit`을 높이거나 단순히 자르는 대신 재순위화기를 추가하세요.
- 두 목록 모두에 없다면 `candidate_limit`을 높이거나 밀집 쿼리와 희소 쿼리를 조정하세요(다른 임베딩 모델, BM25 매개변수, 융합).

이 설정을 단계별로 조정하려면 Qdrant의 [검색 조정 연재](https://qdrant.tech/blog/tuning-retrieval-which-knob-first/)를 참고하세요.

## 다음 단계

이제 Qdrant 하이브리드 검색을 위한 최소한의 단계별 추적 패턴이 생겼습니다. 다음과 같이 확장하세요.

- 검색과 선택 사이에 재순위화 스팬 추가하기.
- 점수를 `retrieval.scores`로 기록하기.
- 추론 호출을 스팬으로 감싸기.

Qdrant의 검색에 대한 자세한 내용은 [하이브리드 쿼리](https://qdrant.tech/documentation/search/hybrid-queries/)와 [Cloud Inference](https://qdrant.tech/documentation/cloud/inference/)를 참고하세요.

## 관련 문서

- **[LlamaIndex](../agent-frameworks/llamaindex.md)**

- **[Haystack](../agent-frameworks/haystack.md)**
