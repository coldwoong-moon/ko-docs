<!-- 원문: https://bge-model.com/API/evaluation/mteb/searcher.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 검색기

### `MTEBEvalDenseRetriever` {#FlagEmbedding.evaluation.mteb.searcher.MTEBEvalDenseRetriever}

```python
class FlagEmbedding.evaluation.mteb.searcher.MTEBEvalDenseRetriever(embedder, **kwargs)
```

기반 클래스: `EvalDenseRetriever`

MTEB 밀집 검색을 위한 :class:EvalRetriever의 자식 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mteb/searcher.py#L7-L101)

### `MTEBEvalReranker` {#FlagEmbedding.evaluation.mteb.searcher.MTEBEvalReranker}

```python
class FlagEmbedding.evaluation.mteb.searcher.MTEBEvalReranker(reranker, **kwargs)
```

기반 클래스: `EvalReranker`

MTEB의 리랭커를 위한 :class:EvalReranker의 자식 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mteb/searcher.py#L103-L108)
