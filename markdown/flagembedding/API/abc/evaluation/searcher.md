<!-- 원문: https://bge-model.com/API/abc/evaluation/searcher.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 검색기

## EvalRetriever

### `EvalRetriever` {#FlagEmbedding.abc.evaluation.EvalRetriever}

```python
class FlagEmbedding.abc.evaluation.EvalRetriever(
    embedder: AbsEmbedder,
    search_top_k: int = 1000,
    overwrite: bool = False,
)
```

기반 클래스: `ABC`

리트리버의 기반 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/searcher.py#L18-L68)

## EvalDenseRetriever

### `EvalDenseRetriever` {#FlagEmbedding.abc.evaluation.EvalDenseRetriever}

```python
class FlagEmbedding.abc.evaluation.EvalDenseRetriever(
    embedder: AbsEmbedder,
    search_top_k: int = 1000,
    overwrite: bool = False,
)
```

기반 클래스: `EvalRetriever`

밀집 검색을 위한 :class:EvalRetriever의 자식 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/searcher.py#L71-L157)

## EvalReranker

### `EvalReranker` {#FlagEmbedding.abc.evaluation.EvalReranker}

```python
class FlagEmbedding.abc.evaluation.EvalReranker(
    reranker: AbsReranker,
    rerank_top_k: int = 100,
)
```

평가할 때 쓰는 리랭커 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/searcher.py#L160-L248)
