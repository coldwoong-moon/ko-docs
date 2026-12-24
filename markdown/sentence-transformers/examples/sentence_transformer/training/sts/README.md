<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/sts/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 의미적 텍스트 유사도

의미적 텍스트 유사도(STS)는 두 텍스트의 유사도에 점수를 매깁니다. 이 예제에서는 [stsb](https://huggingface.co/datasets/sentence-transformers/stsb) 데이터세트를 학습 데이터로 사용해 모델을 파인튜닝합니다. STS 데이터로 SentenceTransformer를 튜닝하는 방법은 다음 예제 스크립트를 참고하세요.

- **[training_stsbenchmark.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/sts/training_stsbenchmark.py)** - 사전 학습된 트랜스포머 모델(예: [`distilbert/distilbert-base-uncased`](https://huggingface.co/distilbert/distilbert-base-uncased))과 풀링 레이어를 함께 사용해 SentenceTransformer 모델을 처음부터 만드는 방법을 보여 주는 예제입니다.
- **[training_stsbenchmark_continue_training.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/sts/training_stsbenchmark_continue_training.py)** - 이전에 만들고 학습한 SentenceTransformer 모델(예: [`sentence-transformers/all-mpnet-base-v2`](https://huggingface.co/sentence-transformers/all-mpnet-base-v2))을 STS 데이터로 이어서 학습하는 방법을 보여 주는 예제입니다.

이 작업에 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Cross Encoder > 학습 예제 > 의미적 텍스트 유사도](../../../cross_encoder/training/sts/README.md)를 참고하세요.


## 학습 데이터

STS에는 유사도를 나타내는 점수가 함께 표시된 문장 쌍이 있습니다. 원래 STSbenchmark 데이터세트의 점수 범위는 0~5입니다. [손실 개요](../../../../docs/sentence_transformer/loss_overview.md)에서 볼 수 있듯이 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)에는 0~1 범위의 점수가 필요하므로, [stsb](https://huggingface.co/datasets/sentence-transformers/stsb)에서는 점수를 이 범위로 정규화했습니다.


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

손실 함수로 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)를 사용합니다.


<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SBERT_Siamese_Network.png" alt="SBERT Siamese Network Architecture" width="250"/>

각 문장 쌍에서 문장 A와 문장 B를 BERT 기반 모델에 통과시켜 임베딩 *u*와 *v*를 얻습니다. 이 임베딩들의 유사도를 코사인 유사도로 계산하고, 그 결과를 정답 유사도 점수와 비교합니다. 두 문장은 별개의 두 모델이 아니라 같은 모델에 입력된다는 점에 유의하세요. 특히 유사한 텍스트의 코사인 유사도는 최대화하고 유사하지 않은 텍스트의 코사인 유사도는 최소화합니다. 이를 통해 모델을 파인튜닝해 문장의 유사성을 인식하게 할 수 있습니다.

자세한 내용은 [Sentence-BERT: Sentence Embeddings using Siamese BERT-Networks](https://huggingface.co/papers/1908.10084)를 참고하세요.

[`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CoSENTLoss)와 [`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.AnglELoss)는 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)의 더 현대적인 변형으로, 0.0~1.0 범위의 유사도 점수가 있는 문장 쌍이라는 같은 데이터 형식을 받습니다. 비공식 실험에 따르면 이 두 손실 함수는 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.CosineSimilarityLoss)보다 더 강력한 모델을 만듭니다.


## Hugging Face Jobs에서 실행하기

`training_stsbenchmark.py`는 [PEP 723](https://peps.python.org/pep-0723/) 헤더에 의존성을 선언하므로, URL에서 바로 [Hugging Face Jobs](https://huggingface.co/docs/hub/jobs)를 사용해 클라우드 GPU에서 실행할 수 있습니다.

```bash
hf jobs uv run --flavor a10g-small -s HF_TOKEN \
  https://raw.githubusercontent.com/huggingface/sentence-transformers/main/examples/sentence_transformer/training/sts/training_stsbenchmark.py
```

실행에는 약 3분이 걸리며, 학습된 모델을 Hub의 사용자 네임스페이스로 푸시합니다. [Cross Encoder](../../../cross_encoder/training/sts/README.md)와 [Sparse Encoder](../../../sparse_encoder/training/sts/README.md)의 STS 예제도 같은 방식으로 실행합니다.
