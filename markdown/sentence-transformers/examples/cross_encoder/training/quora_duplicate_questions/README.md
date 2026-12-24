<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/quora_duplicate_questions/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Quora 중복 질문

이 폴더에는 **정보 검색**용으로 SentenceTransformers를 학습하는 방법을 보여 주는 스크립트가 있습니다. 간단한 예로 [Quora 중복 질문 데이터세트](https://huggingface.co/datasets/sentence-transformers/quora-duplicates)를 사용합니다. 이 데이터세트에는 50만 개가 넘는 문장과, 두 질문이 중복인지 아닌지를 표시한 40만 개가 넘는 쌍별 주석이 있습니다.

이 데이터세트로 학습한 모델은 중복 질문을 마이닝하는 데 사용할 수 있습니다. 즉, 많은 문장(이 경우 질문)이 주어졌을 때 중복인 모든 쌍을 찾아냅니다. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델은 텍스트 쌍에서만 동작하므로, [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델로 먼저 걸러낸 뒤에 배치하는 것이 가장 좋습니다. Sentence Transformers로 수십만 개의 문장에서 중복 질문/패러프레이즈를 마이닝하는 예는 [Sentence Transformer > 사용법 > 패러프레이즈 마이닝](../../../sentence_transformer/applications/paraphrase-mining/README.md)을 참고하세요.

처음에 걸러낸 다음에는 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 사용해 예를 들어 상위 100개 후보를 상위 10개로 재순위화할 수 있습니다. [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder)는 쌍에 있는 문장 전체에 어텐션을 적용할 수 있으므로 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer)보다 더 나은 점수를 낼 수 있습니다.


Quora 중복 질문 데이터세트로 CrossEncoder를 학습하려면 다음 예제 파일을 참고하세요.

- **[training_quora_duplicate_questions.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/quora_duplicate_questions/training_quora_duplicate_questions.py)**:
    이 예제는 [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)를 사용해 같은 질문에는 높은 점수를, 다른 질문에는 낮은 점수를 주도록 CrossEncoder 모델을 학습합니다.


이 작업에 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Sentence Transformer > 학습 예제 > Quora 중복 질문](../../../sentence_transformer/training/quora_duplicate_questions/README.md)을 참고하세요.


## 학습

유용한 모델을 파인튜닝하려면 올바른 손실 함수를 고르는 것이 매우 중요합니다. [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.BinaryCrossEntropyLoss)는 출력 클래스가 하나뿐인, 즉 점수 하나만 출력하는 모든 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 학습하는 데 여전히 매우 견고한 손실입니다.


<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/CrossEncoder.png" alt="CrossEncoder architecture" width="250"/>

각 질문 쌍에서 질문 A와 질문 B를 BERT 기반 모델에 통과시킨 다음, 분류기 헤드가 BERT 기반 모델의 중간 표현을 유사도 점수로 변환합니다. 이 손실에서는 로짓(출력, 원시 예측이라고도 함)과 정답 유사도 점수(중복이면 1, 아니면 0)를 받아 모델이 얼마나 잘했는지를 나타내는 손실을 계산하는 [`torch.nn.BCEWithLogitsLoss`](https://pytorch.org/docs/stable/generated/torch.nn.BCEWithLogitsLoss.html)를 적용합니다. 그런 다음 이 손실을 최소화해 모델 성능을 높입니다.


## 추론

다음과 같이 [중복 질문 탐지용으로 사전 학습된 CrossEncoder 모델](../../../../docs/cross_encoder/pretrained_models.md#quora-duplicate-questions) 중 아무것이나 사용해 추론을 수행할 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder('cross-encoder/quora-distilroberta-base')
scores = model.predict([
    ('What do apples consist of?', 'What are in Apple devices?'),
    ('How do I get good at programming?', 'How to become a good programmer?')
])
print(scores)
# [0.00056, 0.97536]
```
