<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/search_engines.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 검색 엔진
`sentence_transformers.sparse_encoder.search_engines`는 생성된 희소 임베딩을 벡터 데이터베이스 및 검색 엔진과 통합하는 데 유용한 여러 함수를 정의합니다.


#### `semantic_search_qdrant` {#sentence_transformers.sparse_encoder.search_engines.semantic_search_qdrant}

```python
semantic_search_qdrant(
    query_embeddings: torch.Tensor,
    corpus_embeddings: torch.Tensor | None = None,
    corpus_index: tuple[QdrantClient, str] | None = None,
    top_k: int = 10,
    output_index: bool = False,
    **kwargs: Any,
) -> tuple[list[list[dict[str, int | float]]], float] | tuple[list[list[dict[str, int | float]]], float, tuple[QdrantClient, str]]
```

Qdrant에서 희소 임베딩을 사용해 시맨틱 검색을 수행합니다.

**매개변수**

- **`query_embeddings`**: 쿼리 임베딩을 담은 PyTorch COO 희소 텐서입니다.
- **`corpus_embeddings`**: 말뭉치 임베딩을 담은 PyTorch COO 희소 텐서입니다. corpus_index가 None일 때만 사용합니다.
- **`corpus_index`**: (QdrantClient, collection_name) 튜플입니다. 제공하면 이 기존 인덱스를 검색에 사용합니다.
- **`top_k`**: 가져올 상위 결과의 수입니다.
- **`output_index`**: Qdrant 클라이언트와 컬렉션 이름을 반환할지 여부입니다.

**반환값**

- 다음을 담은 튜플입니다. - [[{"corpus_id": int, "score": float}, ...], ...] 형식의 검색 결과 리스트 - 검색에 걸린 시간 - (선택) output_index가 True이면 (QdrantClient, collection_name) 튜플

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/search_engines.py#L35-L165)

#### `semantic_search_elasticsearch` {#sentence_transformers.sparse_encoder.search_engines.semantic_search_elasticsearch}

```python
semantic_search_elasticsearch(
    query_embeddings_decoded: list[list[tuple[str, float]]],
    corpus_embeddings_decoded: list[list[tuple[str, float]]] | None = None,
    corpus_index: tuple[Elasticsearch, str] | None = None,
    top_k: int = 10,
    output_index: bool = False,
    **kwargs: Any,
) -> tuple[list[list[dict[str, int | float]]], float] | tuple[list[list[dict[str, int | float]]], float, tuple[Elasticsearch, str]]
```

Elasticsearch에서 희소 임베딩을 사용해 시맨틱 검색을 수행합니다.

**매개변수**

- **`query_embeddings_decoded`**: \[[("token": value), ...], ...] 형식의 쿼리 임베딩 리스트입니다. 예: SparseEncoder 모델에서 이 형식을 얻으려면 다음과 같이 합니다.

    ```python
    model = SparseEncoder('my-sparse-model')
    query_texts = ["your query text"]
    query_embeddings = model.encode(query_texts)
    query_embeddings_decoded = model.decode(query_embeddings)
    ```

- **`corpus_embeddings_decoded`**: [[("token": value), ...], ...] 형식의 말뭉치 임베딩 리스트입니다. corpus_index가 None일 때만 사용합니다. 쿼리 임베딩과 같은 디코딩 메서드로 얻을 수 있습니다.
- **`corpus_index`**: (Elasticsearch, collection_name) 튜플입니다. 제공하면 이 기존 인덱스를 검색에 사용합니다.
- **`top_k`**: 가져올 상위 결과의 수입니다.
- **`output_index`**: Elasticsearch 클라이언트와 컬렉션 이름을 반환할지 여부입니다.

**반환값**

- 다음을 담은 튜플입니다. - [[{"corpus_id": int, "score": float}, ...], ...] 형식의 검색 결과 리스트 - 검색에 걸린 시간 - (선택) output_index가 True이면 (Elasticsearch, collection_name) 튜플

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/search_engines.py#L168-L301)

#### `semantic_search_seismic` {#sentence_transformers.sparse_encoder.search_engines.semantic_search_seismic}

```python
semantic_search_seismic(
    query_embeddings_decoded: list[list[tuple[str, float]]],
    corpus_embeddings_decoded: list[list[tuple[str, float]]] | None = None,
    corpus_index: SeismicIndex | None = None,
    top_k: int = 10,
    output_index: bool = False,
    index_kwargs: dict[str, Any] | None = None,
    search_kwargs: dict[str, Any] | None = None,
) -> tuple[list[list[dict[str, int | float]]], float] | tuple[list[list[dict[str, int | float]]], float, SeismicIndex]
```

Seismic에서 희소 임베딩을 사용해 시맨틱 검색을 수행합니다.

**매개변수**

- **`query_embeddings_decoded`**: \[[("token": value), ...], ...] 형식의 쿼리 임베딩 리스트입니다. 예: SparseEncoder 모델에서 이 형식을 얻으려면 다음과 같이 합니다.

    ```python
    model = SparseEncoder('my-sparse-model')
    query_texts = ["your query text"]
    query_embeddings = model.encode(query_texts)
    query_embeddings_decoded = model.decode(query_embeddings)
    ```

- **`corpus_embeddings_decoded`**: [[("token": value), ...], ...] 형식의 말뭉치 임베딩 리스트입니다. corpus_index가 None일 때만 사용합니다. 쿼리 임베딩과 같은 디코딩 메서드로 얻을 수 있습니다.
- **`corpus_index`**: 기존 SeismicIndex입니다. 제공하면 이 기존 인덱스를 검색에 사용합니다.
- **`top_k`**: 가져올 상위 결과의 수입니다.
- **`output_index`**: SeismicIndex를 반환할지 여부입니다.
- **`index_kwargs`**: build_from_dataset에 전달하는 SeismicIndex의 추가 인수로, centroid_fraction, min_cluster_size, summary_energy, nknn, knn_path, batched_indexing, num_threads 등이 있습니다.
- **`search_kwargs`**: batch_search에 전달하는 SeismicIndex의 추가 인수로, query_cut, heap_factor, n_knn, sorted, num_threads 등이 있습니다. 참고: query_cut과 heap_factor를 제공하지 않으면 기본값으로 설정합니다.

**반환값**

- 다음을 담은 튜플입니다. - [[{"corpus_id": int, "score": float}, ...], ...] 형식의 검색 결과 리스트 - 검색에 걸린 시간 - (선택) output_index가 True이면 SeismicIndex

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/search_engines.py#L304-L429)

#### `semantic_search_opensearch` {#sentence_transformers.sparse_encoder.search_engines.semantic_search_opensearch}

```python
semantic_search_opensearch(
    query_embeddings_decoded: list[list[tuple[str, float]]],
    corpus_embeddings_decoded: list[list[tuple[str, float]]] | None = None,
    corpus_index: tuple[OpenSearch, str] | None = None,
    top_k: int = 10,
    output_index: bool = False,
    **kwargs: Any,
) -> tuple[list[list[dict[str, int | float]]], float] | tuple[list[list[dict[str, int | float]]], float, tuple[OpenSearch, str]]
```

OpenSearch에서 희소 임베딩을 사용해 시맨틱 검색을 수행합니다.

**매개변수**

- **`query_embeddings_decoded`**: \[[("token": value), ...], ...] 형식의 쿼리 임베딩 리스트입니다. 예: SparseEncoder 모델에서 이 형식을 얻으려면 다음과 같이 합니다.

    ```python
    model = SparseEncoder('my-sparse-model')
    query_texts = ["your query text"]
    query_embeddings = model.encode(query_texts)
    query_embeddings_decoded = model.decode(query_embeddings)
    ```

- **`corpus_embeddings_decoded`**: [[("token": value), ...], ...] 형식의 말뭉치 임베딩 리스트입니다. corpus_index가 None일 때만 사용합니다. 쿼리 임베딩과 같은 디코딩 메서드로 얻을 수 있습니다.
- **`corpus_index`**: (OpenSearch, collection_name) 튜플입니다. 제공하면 이 기존 인덱스를 검색에 사용합니다.
- **`top_k`**: 가져올 상위 결과의 수입니다.
- **`output_index`**: OpenSearch 클라이언트와 컬렉션 이름을 반환할지 여부입니다.
- **`vocab`**: 토큰을 토큰 ID로 변환하는 딕셔너리입니다.

**반환값**

- 다음을 담은 튜플입니다. - [[{"corpus_id": int, "score": float}, ...], ...] 형식의 검색 결과 리스트 - 검색에 걸린 시간 - (선택) output_index가 True이면 (OpenSearch, collection_name) 튜플

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/search_engines.py#L432-L556)
