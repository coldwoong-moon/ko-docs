<!-- 원문: https://www.sbert.net/examples/sparse_encoder/evaluation/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Sparse Encoder 평가

이 디렉터리에는 다양한 지표와 평가기 클래스로 Sparse Encoder 모델을 평가하는 방법을 보여 주는 예제가 있습니다.

이 평가 스크립트들은 Python 스크립트를 실행하기만 하면 됩니다. 각 스크립트는 다음을 수행합니다.

1. 사전 학습된 희소 인코더 모델을 불러옵니다.
1. 평가 데이터세트를 준비합니다.
1. 적절한 평가기를 설정합니다.
1. 평가를 실행합니다.
1. 결과를 보고합니다.

| 평가기 | 평가 스크립트 |
|---|---|
| [`SparseInformationRetrievalEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseInformationRetrievalEvaluator) | [sparse_retrieval_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_retrieval_evaluator.py) |
| [`SparseNanoBEIREvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseNanoBEIREvaluator) | [sparse_nanobeir_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_nanobeir_evaluator.py) |
| [`SparseEmbeddingSimilarityEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseEmbeddingSimilarityEvaluator) | [sparse_similarity_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_similarity_evaluator.py) |
| [`SparseBinaryClassificationEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseBinaryClassificationEvaluator) | [sparse_classification_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_classification_evaluator.py) |
| [`SparseTripletEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTripletEvaluator) | [sparse_triplet_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_triplet_evaluator.py) |
| [`SparseRerankingEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseRerankingEvaluator) | [sparse_reranking_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_reranking_evaluator.py) |
| [`SparseTranslationEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseTranslationEvaluator) | [sparse_translation_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_translation_evaluator.py) |
| [`SparseMSEEvaluator`](https://www.sbert.net/docs/package_reference/sparse_encoder/evaluation.html#sentence_transformers.sparse_encoder.evaluation.SparseMSEEvaluator) | [sparse_mse_evaluator.py](https://github.com/huggingface/sentence-transformers/blob/main/examples/sparse_encoder/evaluation/sparse_mse_evaluator.py) |


## 검색 평가 예제

이 스크립트는 정보 검색 작업에서 희소 인코더를 평가하는 방법을 보여 줍니다([`sparse_retrieval_evaluator.py`](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/evaluation/sparse_retrieval_evaluator.py)).

```python
import logging
import random

from datasets import load_dataset

from sentence_transformers import SparseEncoder
from sentence_transformers.sparse_encoder.evaluation import SparseInformationRetrievalEvaluator

logging.basicConfig(format="%(asctime)s - %(message)s", level=logging.INFO)
logging.getLogger("httpx").setLevel(logging.WARNING)

# Load a model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Load the NFcorpus IR dataset (https://huggingface.co/datasets/BeIR/nfcorpus, https://huggingface.co/datasets/BeIR/nfcorpus-qrels)
corpus = load_dataset("BeIR/nfcorpus", "corpus", split="corpus")
queries = load_dataset("BeIR/nfcorpus", "queries", split="queries")
relevant_docs_data = load_dataset("BeIR/nfcorpus-qrels", split="test")

# For this dataset, we want to concatenate the title and texts for the corpus
corpus = corpus.map(lambda x: {"text": x["title"] + " " + x["text"]}, remove_columns=["title"])

# Shrink the corpus size heavily to only the relevant documents + 1,000 random documents
required_corpus_ids = set(map(str, relevant_docs_data["corpus-id"]))
required_corpus_ids |= set(random.sample(corpus["_id"], k=1000))
corpus = corpus.filter(lambda x: x["_id"] in required_corpus_ids)

# Convert the datasets to dictionaries
corpus = dict(zip(corpus["_id"], corpus["text"]))  # Our corpus (cid => document)
queries = dict(zip(queries["_id"], queries["text"]))  # Our queries (qid => question)
relevant_docs = {}  # Query ID to relevant documents (qid => set([relevant_cids])
for qid, corpus_ids in zip(relevant_docs_data["query-id"], relevant_docs_data["corpus-id"]):
    qid = str(qid)
    corpus_ids = str(corpus_ids)
    if qid not in relevant_docs:
        relevant_docs[qid] = set()
    relevant_docs[qid].add(corpus_ids)

# Given queries, a corpus and a mapping with relevant documents, the SparseInformationRetrievalEvaluator computes different IR metrics.
ir_evaluator = SparseInformationRetrievalEvaluator(
    queries=queries,
    corpus=corpus,
    relevant_docs=relevant_docs,
    name="BeIR-nfcorpus-subset-test",
    show_progress_bar=True,
    batch_size=16,
)

# Run evaluation
results = ir_evaluator(model)
"""
Queries: 323
Corpus: 3269

Score-Function: dot
Accuracy@1: 50.77%
Accuracy@3: 64.40%
Accuracy@5: 66.87%
Accuracy@10: 71.83%
Precision@1: 50.77%
Precision@3: 40.45%
Precision@5: 34.06%
Precision@10: 25.98%
Recall@1: 6.27%
Recall@3: 11.69%
Recall@5: 13.74%
Recall@10: 17.23%
MRR@10: 0.5814
NDCG@10: 0.3621
MAP@100: 0.1838
Model Query Sparsity: Active Dimensions: 40.0, Sparsity Ratio: 0.9987
Model Corpus Sparsity: Active Dimensions: 206.2, Sparsity Ratio: 0.9932
"""
# Print the results
print(f"Primary metric: {ir_evaluator.primary_metric}")
# => Primary metric: BeIR-nfcorpus-subset-test_dot_ndcg@10
print(f"Primary metric value: {results[ir_evaluator.primary_metric]:.4f}")
# => Primary metric value: 0.3621
```
