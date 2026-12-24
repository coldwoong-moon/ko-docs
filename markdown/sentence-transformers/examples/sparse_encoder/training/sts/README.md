<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/sts/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의미적 텍스트 유사도

의미적 텍스트 유사도(STS)는 두 텍스트의 유사도에 점수를 매깁니다. 이 예제에서는 [stsb](https://huggingface.co/datasets/sentence-transformers/stsb) 데이터세트를 학습 데이터로 사용해 희소 인코더 모델을 파인튜닝합니다. STS 데이터로 SparseEncoder를 튜닝하는 방법, 특히 splade 모델을 파인튜닝하는 방법은 다음 예제 스크립트를 참고하세요.

- **[train_splade_stsbenchmark.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/sts/train_splade_stsbenchmark.py)** - 사전 학습된 splade 모델(예: [`splade-cocondenser-ensembledistil`](https://huggingface.co/naver/splade-cocondenser-ensembledistil))을 사용해, 이미 사전 학습된 splade 모델을 이 특정 작업에서 더 좋은 결과를 얻도록 파인튜닝하는 방법을 보여 주는 예제입니다.

## 학습 데이터

STS에는 유사도를 나타내는 점수가 함께 표시된 문장 쌍이 있습니다. 원래 STSbenchmark 데이터세트의 점수 범위는 0~5입니다. [손실 개요](../../../../docs/sparse_encoder/loss_overview.md)에서 볼 수 있듯이 [`SparseCosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseCosineSimilarityLoss)에는 0~1 범위의 점수가 필요하므로, [stsb](https://huggingface.co/datasets/sentence-transformers/stsb)에서는 점수가 이 범위로 정규화되어 있습니다.


다음은 학습 데이터를 단순화한 것입니다.

```python
from datasets import Dataset

sentence1_list = ["My first sentence", "Another pair"]
sentence2_list = ["My second sentence", "Unrelated sentence"]
labels_list = [0.8, 0.3]
train_dataset = Dataset.from_dict({
    "sentence1": sentence1_list,
    "sentence2": sentence2_list,
    "label": labels_list,
})
# => Dataset({
#     features: ['sentence1', 'sentence2', 'label'],
#     num_rows: 2
# })
print(train_dataset[0])
# => {'sentence1': 'My first sentence', 'sentence2': 'My second sentence', 'label': 0.8}
print(train_dataset[1])
# => {'sentence1': 'Another pair', 'sentence2': 'Unrelated sentence', 'label': 0.3}
```

앞에서 언급한 스크립트에서는 [stsb](https://huggingface.co/datasets/sentence-transformers/stsb) 데이터세트를 직접 불러옵니다.

```python
from datasets import load_dataset

train_dataset = load_dataset("sentence-transformers/stsb", split="train")
# => Dataset({
#     features: ['sentence1', 'sentence2', 'score'],
#     num_rows: 5749
# })
```

## 손실 함수

손실 함수로 [`SparseCosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseCosineSimilarityLoss)를 사용합니다.


각 문장 쌍에서 문장 A와 문장 B를 희소 인코더 모델에 통과시켜 희소 임베딩 *u*와 *v*를 얻습니다. 이 임베딩들의 유사도를 코사인 유사도로 계산하고, 그 결과를 정답 유사도 점수와 비교합니다. 두 문장은 별개의 두 모델이 아니라 같은 모델에 입력된다는 점에 유의하세요. 특히 유사한 텍스트의 코사인 유사도는 최대화하고 유사하지 않은 텍스트의 코사인 유사도는 최소화합니다. 이를 통해 모델을 파인튜닝해 문장의 유사성을 인식하게 할 수 있습니다.

자세한 내용은 [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://huggingface.co/papers/1908.10084)를 참고하세요.
