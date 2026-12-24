<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/retrievers/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 정보 검색

희소 검색기 모델은 대개 쿼리와 문서를 고차원 희소 벡터로 매핑하는 SPLADE 모델입니다. 쿼리가 주어지면 쿼리의 희소 벡터와 모음에 있는 모든 문서의 희소 벡터 사이의 내적(또는 코사인 유사도)을 계산해 관련 문서를 검색합니다. 이 과정은 흔히 역색인과 추론 속도를 높이는 알고리즘을 사용해 매우 효율적으로 만듭니다.

많은 희소 검색기 모델이 MS MARCO로 학습되며, 이 학습 방법론의 예는 다음에서 찾을 수 있습니다.

- [Sparse Encoder > 학습 예제 > MS MARCO](../ms_marco/README.md)


하지만 특정 데이터세트로 학습하면 가장 좋은 결과를 얻을 가능성이 큽니다. 이 페이지에서는 희소 검색에 초점을 맞춰, 자신의 데이터에 맞게 바꿀 수 있는 예제 학습 스크립트를 소개합니다.

예제 스크립트는 다음과 같습니다.

- **[train_splade_gooaq.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/retrievers/train_splade_gooaq.py)**:

    이 예제는 [GooAQ](https://huggingface.co/datasets/sentence-transformers/gooaq) 같은 데이터세트에서 마이닝한 (query, positive_passage) 쌍 데이터에 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)(내부적으로 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss) 사용)를 사용합니다. 쿼리와 해당 positive_passage의 유사도는 높고, 배치의 다른 단락(배치 내 네거티브)과는 유사하지 않은 SPLADE 모델을 학습하는 것이 목표입니다.

    모델은 [`SparseNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator) 같은 평가기를 통해 적절한 검색 지표(예: nDCG@k, MRR@k)를 사용하여 [MS MARCO](https://huggingface.co/datasets/sentence-transformers/NanoMSMARCO-bm25), [NFCorpus](https://huggingface.co/datasets/sentence-transformers/NanoNFCorpus-bm25), [NQ](https://huggingface.co/datasets/sentence-transformers/NanoNQ-bm25) 같은 데이터세트에서 검색 성능을 평가합니다.


- **[train_splade_nq.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/retrievers/train_splade_nq.py)**:

    이 예제도 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)(마찬가지로 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss) 활용)를 사용하며 [NQ(natural questions)](https://huggingface.co/datasets/sentence-transformers/natural-questions) 데이터세트로 학습합니다. 희소 검색을 위해 질문-답변 데이터로 SPLADE 모델을 학습하는 다른 설정이나 접근 방식을 보여 줍니다.


- **[train_splade_nq_cached.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/retrievers/train_splade_nq_cached.py)**:

    이 예제는 앞의 예제와 비슷하지만 [`CachedSpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CachedSpladeLoss)를 사용해 GPU 메모리 사용량을 늘리지 않고 학습 중에 훨씬 더 큰 배치 크기(예: 16 대신 512)를 사용합니다. [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)는 배치 크기가 커질수록(배치 내 네거티브가 많아질수록) 큰 이점을 얻으므로 검색 성능이 더 좋아집니다.


- **[train_csr_nq.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/retrievers/train_csr_nq.py)**:

    이 예제는 희소 검색기에 [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CSRLoss)(내부적으로 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss) 사용)를 사용합니다. [NQ(natural questions)](https://huggingface.co/datasets/sentence-transformers/natural-questions) 같은 데이터세트의 데이터로 학습합니다. 스크립트는 검색 작업을 위해 SentenceTransformer 모델 위에 SparseAutoEncoder 헤드를 얹은 희소 모델을 학습하는 방법을 보여 줍니다.


## SparseMultipleNegativesRankingLoss (MNRL)

[`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)는 검색용 희소 모델을 학습하는 데 매우 흔히 쓰이는 효과적인 손실입니다. (query, positive_document) 쌍을 받습니다. 배치의 각 쿼리에 대해 해당하는 positive_document를 포지티브로, (배치의 다른 쌍에 있는) 다른 모든 문서를 네거티브(배치 내 네거티브)로 간주합니다. 이 손실의 목표는 쿼리와 해당 positive_document의 유사도 점수(예: 내적)를 최대화하면서 쿼리와 모든 negative_documents의 유사도 점수를 최소화하는 것입니다.

희소 모델에서는 출력 임베딩이 희소하며 유사도는 일반적으로 내적입니다. 유익한 네거티브를 충분히 제공할 수 있을 만큼 배치 크기를 크게 하는 것이 매우 중요합니다.


## 추론과 평가

희소 검색기를 학습한 뒤에는 일반적으로 전체 문서 말뭉치를 희소 벡터로 인코딩해 효율적인 인덱스(예: 역색인)에 저장합니다.

새 쿼리가 주어지면 다음과 같이 합니다.

1. 학습된 희소 검색기로 쿼리를 희소 벡터로 인코딩합니다.
1. 이 쿼리 벡터로 인덱싱된 문서 벡터를 검색해 가장 유사한 상위 k개 문서(내적 점수가 가장 높은 문서)를 찾습니다.

추론은 다음과 같은 모습일 수 있습니다(개념 예제).

```python
from sentence_transformers import SparseEncoder
from sentence_transformers.util import semantic_search

# 1. Load my trained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# 2. Encode a corpus of texts using the SparseEncoder model
corpus = [
    "A man is eating food.",
    "A man is eating a piece of bread.",
    "The girl is carrying a baby.",
    "A man is riding a horse.",
    "A woman is playing violin.",
    "Two men pushed carts through the woods.",
    "A man is riding a white horse on an enclosed ground.",
    "A monkey is playing drums.",
    "A cheetah is running behind its prey.",
]

# Use "convert_to_tensor=True" to keep the tensors on GPU (if available)
corpus_embeddings = model.encode(corpus, convert_to_tensor=True)

# 3. Encode the user queries using the same SparseEncoder model
queries = [
    "A man is eating pasta.",
    "Someone in a gorilla costume is playing a set of drums.",
    "A cheetah chases prey on across a field.",
]
query_embeddings = model.encode(queries, convert_to_tensor=True)

# 4. Use the similarity function to compute the similarity scores between the query and corpus embeddings
top_k = min(5, len(corpus))  # Find at most 5 sentences of the corpus for each query sentence
results = semantic_search(query_embeddings, corpus_embeddings, top_k=top_k, score_function=model.similarity)

# 5. Sort the results and print the top 5 most similar sentences for each query
for query_id, query in enumerate(queries):
    pointwise_scores = model.intersection(query_embeddings[query_id], corpus_embeddings)

    print(f"Query: {query}")
    for res in results[query_id]:
        corpus_id, score = res.values()
        sentence = corpus[corpus_id]

        pointwise_score = model.decode(pointwise_scores[corpus_id], top_k=10)

        token_scores = ", ".join([f'("{token.strip()}", {value:.2f})' for token, value in pointwise_score])

        print(f"Score: {score:.4f} - Sentence: {sentence} - Top influential tokens: {token_scores}")
    print("")

"""
Query: A man is eating pasta.
Score: 21.0064 - Sentence: A man is eating food. - Top influential tokens: ("man", 5.48), ("eating", 3.83), ("eat", 3.15), ("men", 3.12), ("food", 1.78), ("male", 0.87), ("person", 0.62), ("a", 0.39), ("hunger", 0.28), ("meat", 0.27)
Score: 18.2966 - Sentence: A man is eating a piece of bread. - Top influential tokens: ("man", 4.85), ("eating", 3.49), ("eat", 3.02), ("men", 2.74), ("male", 0.68), ("food", 0.66), ("person", 0.58), ("a", 0.51), ("meat", 0.36), ("culture", 0.27)
Score: 10.1537 - Sentence: A man is riding a horse. - Top influential tokens: ("man", 4.85), ("men", 3.11), ("male", 0.68), ("a", 0.60), ("person", 0.59), ("animal", 0.21), ("adam", 0.04), ("sex", 0.03), ("god", 0.02), ("who", 0.01)
Score: 6.5993 - Sentence: A man is riding a white horse on an enclosed ground. - Top influential tokens: ("man", 3.31), ("men", 1.58), ("a", 0.51), ("male", 0.41), ("person", 0.34), ("on", 0.17), ("animal", 0.16), ("wearing", 0.04), ("god", 0.04), ("culture", 0.02)
Score: 5.2185 - Sentence: Two men pushed carts through the woods. - Top influential tokens: ("men", 2.60), ("man", 2.51), ("a", 0.09), ("murder", 0.01), ("said", 0.00)

Query: Someone in a gorilla costume is playing a set of drums.
Score: 16.4688 - Sentence: A monkey is playing drums. - Top influential tokens: ("drums", 4.38), ("drum", 2.27), ("play", 2.16), ("playing", 1.77), ("drummer", 0.80), ("dance", 0.63), ("monkey", 0.55), ("music", 0.48), ("a", 0.40), ("sound", 0.39)
Score: 8.6239 - Sentence: A woman is playing violin. - Top influential tokens: ("play", 2.12), ("playing", 1.79), ("person", 0.67), ("dance", 0.58), ("music", 0.55), ("instrument", 0.52), ("guitar", 0.39), ("a", 0.35), ("wearing", 0.32), ("player", 0.21)
Score: 2.7615 - Sentence: A man is riding a horse. - Top influential tokens: ("person", 0.91), ("a", 0.49), ("man", 0.45), ("animal", 0.37), ("sport", 0.32), ("savage", 0.10), ("billy", 0.06), ("dance", 0.02), ("god", 0.01), ("hunting", 0.01)
Score: 2.4471 - Sentence: A man is eating a piece of bread. - Top influential tokens: ("person", 0.90), ("man", 0.45), ("a", 0.42), ("someone", 0.29), ("animal", 0.08), ("god", 0.07), ("ritual", 0.07), ("culture", 0.07), ("something", 0.05), ("who", 0.03)
Score: 2.3295 - Sentence: A man is riding a white horse on an enclosed ground. - Top influential tokens: ("person", 0.53), ("a", 0.42), ("man", 0.31), ("sport", 0.27), ("animal", 0.27), ("savage", 0.09), ("character", 0.09), ("wearing", 0.07), ("symbol", 0.07), ("hunting", 0.05)

Query: A cheetah chases prey on across a field.
Score: 16.3185 - Sentence: A cheetah is running behind its prey. - Top influential tokens: ("che", 3.80), ("##eta", 3.72), ("prey", 2.77), ("hunting", 0.75), ("behavior", 0.70), ("##h", 0.62), ("movement", 0.45), ("animal", 0.33), ("predator", 0.30), ("chasing", 0.29)
Score: 1.9917 - Sentence: A monkey is playing drums. - Top influential tokens: ("animal", 0.43), ("a", 0.41), ("behavior", 0.28), ("movement", 0.18), ("bird", 0.17), ("dance", 0.16), ("species", 0.07), ("dog", 0.06), ("game", 0.05), ("they", 0.05)
Score: 1.4335 - Sentence: A man is riding a white horse on an enclosed ground. - Top influential tokens: ("a", 0.43), ("animal", 0.35), ("hunting", 0.21), ("movement", 0.17), ("breed", 0.12), ("sport", 0.08), ("bird", 0.04), ("dog", 0.02)
Score: 1.4071 - Sentence: A man is riding a horse. - Top influential tokens: ("a", 0.51), ("animal", 0.48), ("movement", 0.27), ("sport", 0.10), ("hunting", 0.04), ("dance", 0.01)
Score: 1.3531 - Sentence: Two men pushed carts through the woods. - Top influential tokens: ("hunting", 0.49), ("cross", 0.41), ("move", 0.22), ("escape", 0.08), ("a", 0.07), ("across", 0.05), ("obstacle", 0.01), ("deer", 0.01), ("they", 0.01)
"""
```

평가는 일반적으로 벤치마크 데이터세트에서 nDCG@k, MRR@k, Recall@k, Precision@k 같은 표준 정보 검색 지표를 사용해 수행합니다. 이 목적으로 [`SparseInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator)를 사용할 수 있습니다.
