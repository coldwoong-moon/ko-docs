<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/quora_duplicate_questions/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Quora 중복 질문

이 폴더에는 **정보 검색**용으로 SentenceTransformers를 학습하는 방법을 보여 주는 스크립트가 있습니다. 간단한 예로 [Quora 중복 질문 데이터세트](https://huggingface.co/datasets/sentence-transformers/quora-duplicates)를 사용합니다. 이 데이터세트에는 50만 개가 넘는 문장과, 두 질문이 중복인지 아닌지를 표시한 40만 개가 넘는 쌍별 주석이 있습니다.

이 데이터세트로 학습한 모델은 중복 질문을 마이닝하는 데 사용할 수 있습니다. 즉, 많은 문장(이 경우 질문)이 주어졌을 때 중복인 모든 쌍을 찾아냅니다. Sentence Transformers로 중복 질문/패러프레이즈를 마이닝하는 예는 [패러프레이즈 마이닝](../../applications/paraphrase-mining/README.md)을 참고하세요. 이 접근 방식은 수십만 개의 문장까지 확장할 수 있습니다.

이 작업에 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Cross Encoder > 학습 예제 > Quora 중복 질문](../../../cross_encoder/training/quora_duplicate_questions/README.md)을 참고하세요.


## 학습

유용한 모델을 파인튜닝하려면 올바른 손실 함수를 고르는 것이 매우 중요합니다. 이 작업에는 [`OnlineContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.OnlineContrastiveLoss)와 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss) 두 손실 함수가 특히 적합합니다.


### 대조 손실

전체 학습 예제는 [training_online_contrastive_loss.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/quora_duplicate_questions/training_online_contrastive_loss.py)를 참고하세요.

Quora 중복 데이터세트에는 질문 쌍과 레이블(중복이면 1, 다르면 0)로 이루어진 [pair-class 하위 집합](https://huggingface.co/datasets/sentence-transformers/quora-duplicates/viewer/pair-class)이 있습니다.

[손실 개요](../../../../docs/sentence_transformer/loss_overview.md)에서 볼 수 있듯이 이 데이터에는 [`ContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.ContrastiveLoss)를 사용할 수 있습니다. 레이블이 1인 유사한 쌍은 벡터 공간에서 가까워지도록 끌어당기고, 유사하지 않은데 정의된 마진보다 가까운 쌍은 벡터 공간에서 멀어지도록 밀어냅니다.

개선된 버전은 [`OnlineContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.OnlineContrastiveLoss)입니다. 이 손실은 어떤 네거티브 쌍의 거리가 가장 먼 포지티브 쌍보다 짧은지, 어떤 포지티브 쌍의 거리가 네거티브 쌍의 가장 짧은 거리보다 긴지를 찾습니다. 즉, 배치에서 어려운 사례를 자동으로 탐지하고 그 사례에 대해서만 손실을 계산합니다.


이 손실은 다음과 같이 사용할 수 있습니다.

```python
from datasets import load_dataset
from sentence_transformers.sentence_transformer.losses import OnlineContrastiveLoss

train_dataset = load_dataset("sentence-transformers/quora-duplicates", "pair-class", split="train")
# => Dataset({
#     features: ['sentence1', 'sentence2', 'label'],
#     num_rows: 404290
# })
print(train_dataset[0])
# => {'sentence1': 'What is the step by step guide to invest in share market in india?', 'sentence2': 'What is the step by step guide to invest in share market?', 'label': 0}
train_loss = OnlineContrastiveLoss(model=model, margin=0.5)
```

## MultipleNegativesRankingLoss

전체 예제는 [training_multiple_negatives_ranking_loss.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/quora_duplicate_questions/training_multiple_negatives_ranking_loss.py)를 참고하세요.

[`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)는 정보 검색/시맨틱 검색에 특히 적합합니다. 포지티브 쌍만 필요하다는 것이 큰 장점입니다. 즉, 중복 질문의 예만 있으면 됩니다. 이 손실의 작동 방식에 관한 자세한 내용은 [NLI > MultipleNegativesRankingLoss](../nli/README.md#multiplenegativesrankingloss)를 참고하세요.


이 손실은 사용하기 쉽고 하이퍼파라미터를 조정할 필요가 없습니다.

```python
from datasets import load_dataset
from sentence_transformers.sentence_transformer.losses import MultipleNegativesRankingLoss

train_dataset = load_dataset("sentence-transformers/quora-duplicates", "pair", split="train")
# => Dataset({
#     features: ['anchor', 'positive'],
#     num_rows: 149263
# })
print(train_dataset[0])
# => {'anchor': 'Astrology: I am a Capricorn Sun Cap moon and cap rising...what does that say about me?', 'positive': "I'm a triple Capricorn (Sun, Moon and ascendant in Capricorn) What does this say about me?"}
train_loss = MultipleNegativesRankingLoss(model)
```

'is_duplicate'는 대칭 관계이므로 (anchor, positive)뿐만 아니라 (positive, anchor)도 학습 샘플 집합에 사용할 수 있습니다.

```python
from datasets import concatenate_datasets

train_dataset = concatenate_datasets([
    train_dataset,
    train_dataset.rename_columns({"anchor": "positive", "positive": "anchor"})
])
# Dataset({
#     features: ['anchor', 'positive'],
#     num_rows: 298526
# })
```

!!! note

    배치 크기를 늘리면 작업이 더 어려워지므로 보통 더 좋은 결과를 얻습니다. 10개의 질문 집합보다 100개의 질문 집합에서 올바른 중복 질문을 찾기가 더 어렵습니다. 따라서 학습 배치 크기를 가능한 한 크게 설정하는 것이 좋습니다. 저는 32GB GPU 메모리에서 배치 크기 350으로 학습했습니다.

!!! note

    [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)는 j != i인 *(a_i, b_j)*가 실제로 네거티브, 즉 중복이 아닌 질문 쌍일 때만 제대로 동작합니다. 드물게 이 가정이 틀리는 경우가 있습니다. 하지만 대부분의 경우 임의의 두 질문을 샘플링하면 중복이 아닙니다. 데이터세트가 이 속성을 만족하지 못하면 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)가 잘 동작하지 않을 수 있습니다.


### 다중 작업 학습

[`ContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.ContrastiveLoss)는 쌍 분류, 즉 두 쌍이 주어졌을 때 중복인지 아닌지를 판단하는 데 잘 동작합니다. 네거티브 쌍을 벡터 공간에서 멀리 밀어내므로 중복 쌍과 중복이 아닌 쌍을 잘 구별할 수 있습니다.

반면 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)는 주로 가능한 많은 후보 집합 중에서 포지티브 쌍 사이의 거리를 줄입니다. 하지만 중복이 아닌 질문 사이의 거리가 그다지 크지 않으므로, 쌍 분류에는 이 손실이 그리 잘 동작하지 않습니다.


[training_multi_task_learning.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/quora_duplicate_questions/training_multi_task_learning.py)에서 두 손실을 모두 사용해 네트워크를 학습하는 방법을 보여 줍니다. 핵심 코드는 두 손실을 정의하고 fit 메서드에 전달하는 것입니다.

```python
from datasets import load_dataset
from sentence_transformers.sentence_transformer.losses import ContrastiveLoss, MultipleNegativesRankingLoss
from sentence_transformers import SentenceTransformerTrainer, SentenceTransformer

model_name = "sentence-transformers/stsb-distilbert-base"
# Loading in fp32 is preferred for training if your memory can handle it
model = SentenceTransformer(model_name, model_kwargs={"torch_dtype": "float32"})

# https://huggingface.co/datasets/sentence-transformers/quora-duplicates
mnrl_dataset = load_dataset(
    "sentence-transformers/quora-duplicates", "triplet", split="train"
)  # The "pair" subset also works
mnrl_train_dataset = mnrl_dataset.select(range(100000))
mnrl_eval_dataset = mnrl_dataset.select(range(100000, 101000))

mnrl_train_loss = MultipleNegativesRankingLoss(model=model)

# https://huggingface.co/datasets/sentence-transformers/quora-duplicates
cl_dataset = load_dataset("sentence-transformers/quora-duplicates", "pair-class", split="train")
cl_train_dataset = cl_dataset.select(range(100000))
cl_eval_dataset = cl_dataset.select(range(100000, 101000))

cl_train_loss = ContrastiveLoss(model=model, margin=0.5)

# Create the trainer & start training
trainer = SentenceTransformerTrainer(
    model=model,
    train_dataset={
        "mnrl": mnrl_train_dataset,
        "cl": cl_train_dataset,
    },
    eval_dataset={
        "mnrl": mnrl_eval_dataset,
        "cl": cl_eval_dataset,
    },
    loss={
        "mnrl": mnrl_train_loss,
        "cl": cl_train_loss,
    },
)
trainer.train()
```

## 사전 학습된 모델

현재 Quora 중복 질문으로 학습한 다음 모델을 사용할 수 있습니다.

- [sentence-transformers/distilbert-base-nli-stsb-quora-ranking](https://huggingface.co/sentence-transformers/distilbert-base-nli-stsb-quora-ranking): [sentence-transformers/distilbert-base-nli-stsb-mean-tokens](https://huggingface.co/sentence-transformers/distilbert-base-nli-stsb-mean-tokens) 모델을 확장해 Quora 중복 질문 데이터세트에서 *OnlineContrastiveLoss*와 *MultipleNegativesRankingLoss*로 학습했습니다. 코드는 [training_multi_task_learning.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/quora_duplicate_questions/training_multi_task_learning.py)를 참고하세요.
- [sentence-transformers/distilbert-multilingual-nli-stsb-quora-ranking](https://huggingface.co/sentence-transformers/distilbert-multilingual-nli-stsb-quora-ranking): *sentence-transformers/distilbert-base-nli-stsb-quora-ranking*을 다국어로 확장한 모델입니다. 50개 언어의 병렬 데이터로 학습했습니다.

사전 학습된 모델은 다음과 같이 불러와 사용할 수 있습니다.

```python
from sentence_transformers import SentenceTransformer

model = SentenceTransformer("sentence-transformers/distilbert-base-nli-stsb-quora-ranking")
```
