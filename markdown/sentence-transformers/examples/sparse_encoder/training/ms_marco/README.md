<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/ms_marco/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MS MARCO

[MS MARCO Passage Ranking](https://github.com/microsoft/MSMARCO-Passage-Ranking)은 정보 검색용 모델을 학습하기 위한 대규모 데이터세트입니다. Bing 검색 엔진의 실제 검색 쿼리 약 50만 개와 그 쿼리에 답하는 관련 텍스트 단락으로 이루어집니다.

이 페이지에서는 이 데이터세트로 Sparse Encoder 모델, 더 정확히는 Splade 모델을 **학습**해, 쿼리(핵심어, 구, 질문)가 주어졌을 때 텍스트 단락을 검색하는 데 사용하는 방법을 보여 줍니다.

이 모델들의 사용법이 궁금하다면 [응용 - 검색과 재순위화](../../applications/retrieve_rerank/README.md)를 참고하세요.

직접 모델을 학습하지 않고 바로 사용할 수 있는 **사전 학습된 모델**이 있습니다. 자세한 내용은 [사전 학습된 모델](../../../../docs/sparse_encoder/pretrained_models.md)을 참고하세요.

이 페이지에서는 MS MARCO 데이터세트로 **Splade 모델을 학습**하는 한 가지 전략을 설명합니다.

## SparseMultipleNegativesRankingLoss

**학습 코드: [train_splade_msmarco_mnrl.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/ms_marco/train_splade_msmarco_mnrl.py)**

[`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)를 사용할 때는 트리플렛 `(query, positive_passage, negative_passage)`를 제공합니다. 여기서 `positive_passage`는 쿼리와 관련된 단락이고 `negative_passage`는 쿼리와 관련 없는 단락입니다. 말뭉치의 모든 쿼리, 포지티브 단락, 네거티브 단락의 임베딩을 계산한 다음, 다음 목표를 최적화합니다. `(query, positive_passage)` 쌍은 벡터 공간에서 가까워야 하고 `(query, negative_passage)`는 벡터 공간에서 멀어야 합니다.

학습을 더 개선하기 위해 **배치 내 네거티브**를 사용합니다.


![MultipleNegativesRankingLoss](https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/MultipleNegativeRankingLoss.png)

모든 `queries`, `positive_passages`, `negative_passages`를 벡터 공간에 임베딩합니다. 일치하는 `(query_i, positive_passage_i)`는 가까워야 하고, `query`와 배치의 다른 모든 트리플렛에 있는 다른 모든 (포지티브/네거티브) 단락 사이의 거리는 멀어야 합니다. 배치 크기가 64이면 쿼리 하나를 64+64=128개의 단락과 비교하며, 그중 단 하나의 단락만 가깝고 나머지 127개는 벡터 공간에서 멀어야 합니다.

**학습을 개선**하는 한 가지 방법은 **어려운 네거티브**라고도 하는 아주 좋은 네거티브를 고르는 것입니다. 이 네거티브는 포지티브 단락과 매우 비슷해 보이지만 쿼리와는 관련이 없어야 합니다.

어려운 네거티브는 다음과 같이 찾습니다. 기존 검색 시스템(예: 어휘 검색 및 다른 바이 인코더 검색 시스템)을 사용해 각 쿼리와 가장 관련 있는 단락을 찾습니다. 그런 다음 강력한 [cross-encoder/ms-marco-MiniLM-L6-v2](https://huggingface.co/cross-encoder/ms-marco-MiniLM-L6-v2) [Cross-Encoder](../../../cross_encoder/applications/README.md)를 사용해, 찾은 `(query, passage)` 쌍의 점수를 계산합니다. 이런 쌍 1억 6천만 개의 점수를 [MS MARCO Mined Triplet 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/ms-marco-mined-triplets-6644d6f1ff58c5103fe65f23)에서 제공합니다.

[`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)를 사용할 때는 트리플렛 `(query, positive_passage, negative_passage)`의 `negative_passage`가 실제로 쿼리와 관련이 없도록 해야 합니다. 안타깝게도 MS MARCO 데이터세트는 **중복이 매우 심하며**, 쿼리당 평균 한 개의 단락만 관련 있다고 표시되어 있어도 실제로는 사람이 관련 있다고 여길 단락이 많이 들어 있습니다. 이런 단락이 **네거티브로 전달되지 않도록** 해야 합니다. 이를 위해 관련 단락과 마이닝한 어려운 네거티브의 CrossEncoder 점수 사이에 일정한 임계값을 보장합니다. 기본적으로 임계값은 3으로 설정합니다. `(query, positive_passage)`가 CrossEncoder에서 9점을 받으면 CrossEncoder 점수가 6점 미만인 네거티브만 고려합니다. 이 임계값 덕분에 트리플렛에 실제 네거티브를 사용하게 됩니다.


이 데이터는 [MS MARCO Mined Triplet 데이터세트 컬렉션](https://huggingface.co/collections/sentence-transformers/ms-marco-mined-triplets-6644d6f1ff58c5103fe65f23)의 아무 데이터세트로 이동해 `triplet-hard` 하위 집합을 사용하면 찾을 수 있습니다. 모든 데이터세트를 합치면 1억 7,570만 개의 트리플렛입니다. 원본 데이터는 [여기](https://huggingface.co/datasets/sentence-transformers/msmarco-hard-negatives)에서 찾을 수 있습니다. 이 예제에서는 원래의 [triplet](https://huggingface.co/datasets/sentence-transformers/msmarco/viewer/triplets) 데이터세트를 그대로 사용했습니다.

```python
from datasets import load_dataset

dataset_size = 100_000  # We only use the first 100k samples for training
print("The dataset has not been fully stored as texts on disk yet. We will do this now.")
corpus = load_dataset("sentence-transformers/msmarco", "corpus", split="train")
corpus = dict(zip(corpus["passage_id"], corpus["passage"]))
queries = load_dataset("sentence-transformers/msmarco", "queries", split="train")
queries = dict(zip(queries["query_id"], queries["query"]))
dataset = load_dataset("sentence-transformers/msmarco", "triplets", split="train")
dataset = dataset.select(range(dataset_size))

def id_to_text_map(batch):
    return {
        "query": [queries[qid] for qid in batch["query_id"]],
        "positive": [corpus[pid] for pid in batch["positive_id"]],
        "negative": [corpus[pid] for pid in batch["negative_id"]],
    }

dataset = dataset.map(id_to_text_map, batched=True, remove_columns=["query_id", "positive_id", "negative_id"])
dataset = dataset.train_test_split(test_size=10_000)
train_dataset = dataset["train"]
eval_dataset = dataset["test"]
```
