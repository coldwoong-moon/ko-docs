<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/sts/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의미적 텍스트 유사도

의미적 텍스트 유사도(STS)는 두 텍스트의 유사도에 점수를 매깁니다. 이 예제에서는 [stsb](https://huggingface.co/datasets/sentence-transformers/stsb) 데이터세트를 학습 데이터로 사용해 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 파인튜닝합니다. STS 데이터로 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 튜닝하는 방법은 다음 예제 스크립트를 참고하세요.


- **[training_stsbenchmark.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/sts/training_stsbenchmark.py)** - 사전 학습된 트랜스포머 모델(예: [`distilbert/distilroberta-base`](https://huggingface.co/distilbert/distilroberta-base))에서 CrossEncoder 모델을 만들고 파인튜닝하는 방법을 보여 주는 예제입니다.

이 작업에 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Sentence Transformer > 학습 예제 > 의미적 텍스트 유사도](../../../sentence_transformer/training/sts/README.md)를 참고하세요.


## 학습 데이터

STS에는 유사도를 나타내는 점수가 함께 표시된 문장 쌍이 있습니다. 원래 STSbenchmark 데이터세트의 점수 범위는 0~5입니다. [손실 개요](../../../../docs/cross_encoder/loss_overview.md)에서 볼 수 있듯이 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)에는 0~1 범위의 점수가 필요하므로, [stsb](https://huggingface.co/datasets/sentence-transformers/stsb)에서는 점수를 이 범위로 정규화했습니다.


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

손실 함수로 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 사용합니다.


<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/CrossEncoder.png" alt="CrossEncoder architecture" width="250"/>

각 문장 쌍에서 문장 A와 문장 B를 BERT 기반 모델에 통과시킨 다음, 분류기 헤드가 BERT 기반 모델의 중간 표현을 유사도 점수로 변환합니다. 이 손실에서는 로짓(출력, 원시 예측이라고도 함)과 정답 유사도 점수를 받아 모델이 이 배치에서 얼마나 잘했는지를 나타내는 손실을 계산하는 [`torch.nn.BCEWithLogitsLoss`](https://pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html)를 적용합니다. 이 손실을 최소화해 모델 성능을 높일 수 있습니다.


## 추론

다음과 같이 [STS용으로 사전 학습된 CrossEncoder 모델](../../../../docs/cross_encoder/pretrained_models.md#stsbenchmark) 중 아무것이나 사용해 추론을 수행할 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/stsb-roberta-base")
scores = model.predict([("It's a wonderful day outside.", "It's so sunny today!"), ("It's a wonderful day outside.", "He drove to work earlier.")])
# => array([0.60443085, 0.00240758], dtype=float32)
```
