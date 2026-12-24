<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/quora_duplicate_questions/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Quora 중복 질문

이 폴더에는 **정보 검색**용으로 Sparse Encoder를 학습하는 방법을 보여 주는 스크립트가 있습니다. 간단한 예로 [Quora 중복 질문 데이터세트](https://huggingface.co/datasets/sentence-transformers/quora-duplicates)를 사용합니다. 이 데이터세트에는 50만 개가 넘는 문장과, 두 질문이 중복인지 아닌지를 표시한 40만 개가 넘는 쌍별 주석이 있습니다.

이 데이터세트로 학습한 모델은 중복 질문을 마이닝하는 데 사용할 수 있습니다. 즉, 많은 문장(이 경우 질문)이 주어졌을 때 희소 벡터 유사도를 사용해 중복인 모든 쌍을 찾아냅니다.

## 학습

유용한 희소 인코더 모델을 파인튜닝하려면 올바른 손실 함수를 고르는 것이 매우 중요합니다. 이 작업에는 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss) 손실 함수가 좋은 출발점입니다.


이 손실을 활용해 이 데이터세트로 splade 모델을 학습하는 전체 예제는 **[training_splade_quora.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/quora_duplicate_questions/training_splade_quora.py)**를 참고하세요.

[`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)는 희소 인코더를 사용하는 정보 검색/시맨틱 검색에 특히 적합합니다. 포지티브 쌍만 필요하다는 것이 큰 장점입니다. 즉, 중복 질문의 예만 있으면 됩니다.


이 손실은 사용하기 쉽고 하이퍼파라미터를 조정할 필요가 없습니다.

```python
from datasets import load_dataset
from sentence_transformers.sparse_encoder.losses import SparseMultipleNegativesRankingLoss, SpladeLoss
# Assume 'model' is your SparseEncoder model

full_dataset = load_dataset("sentence-transformers/quora-duplicates", "triplet", split="train").select(
    range(100000)
)
dataset_dict = full_dataset.train_test_split(test_size=1_000, seed=12)
train_dataset = dataset_dict["train"]
eval_dataset = dataset_dict["test"]
# => Dataset({
#     features: ['anchor', 'positive', 'negative],
#     num_rows: 99000
# })

loss = SpladeLoss(
    model=model,
    loss=SparseMultipleNegativesRankingLoss(model=model),
    query_regularizer_weight=query_regularizer_weight,  # Weight for query loss
    document_regularizer_weight=document_regularizer_weight,  # Weight for document loss
)
```

!!! note

    배치 크기를 늘리면 작업이 더 어려워지므로 보통 더 좋은 결과를 얻습니다. 10개의 질문 집합보다 100개의 질문 집합에서 올바른 중복 질문을 찾기가 더 어렵습니다. 따라서 학습 배치 크기를 가능한 한 크게 설정하는 것이 좋습니다. 희소 모델에서는 역전파 중에 희소 표현이 밀집 상태이므로, 그레이디언트 누적에 필요한 메모리 때문에 배치 크기가 제한될 수도 있습니다.

!!! note

    [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)는 j != i인 *(a_i, b_j)*가 실제로 네거티브, 즉 중복이 아닌 질문 쌍일 때만 제대로 동작합니다. 드물게 이 가정이 틀리는 경우가 있습니다. 하지만 대부분의 경우 임의의 두 질문을 샘플링하면 중복이 아닙니다. 데이터세트가 이 속성을 만족하지 못하면 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)가 잘 동작하지 않을 수 있습니다.
