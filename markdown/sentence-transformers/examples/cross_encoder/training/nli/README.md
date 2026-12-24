<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/nli/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자연어 추론

두 문장(전제와 가설)이 주어졌을 때, 자연어 추론(NLI)은 전제가 가설을 함의하는지, 둘이 모순인지, 중립인지를 판단하는 작업입니다. 흔히 사용하는 NLI 데이터세트로는 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)가 있습니다.

NLI로 CrossEncoder를 학습하려면 다음 예제 파일을 참고하세요.

- **[training_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/nli/training_nli.py)**:
    이 예제는 [`CrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CrossEntropyLoss)를 사용해 "contradiction", "entailment", "neutral" 중 올바른 클래스의 로짓을 가장 높게 예측하도록 CrossEncoder 모델을 학습합니다.


이 작업에 [`SentenceTransformer`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Sentence Transformer > 학습 예제 > 자연어 추론](../../../sentence_transformer/training/nli/README.md)을 참고하세요.


## 데이터

[SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)를 결합해 [AllNLI](https://huggingface.co/datasets/sentence-transformers/all-nli)라고 부르는 데이터세트를 만듭니다. 이 두 데이터세트에는 문장 쌍과 함의(entailment), 중립(neutral), 모순(contradiction) 세 레이블 중 하나가 있습니다.

| 문장 A(전제) | 문장 B(가설) | 레이블 |
| --- | --- | --- |
| A soccer game with multiple males playing. | Some men are playing a sport. | entailment |
| An older and younger man smiling. | Two men are smiling and laughing at the cats playing on the floor. | neutral |
| A man inspects the uniform of a figure in some East Asian country. | The man is sleeping. | contradiction |

AllNLI는 여러 손실 함수와 호환되도록 몇 가지 하위 집합으로 구성했습니다. 예를 들어 [AllNLI의 pair-class 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair-class)을 참고하세요.

## CrossEntropyLoss

[`CrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#sentence_transformers.cross_encoder.losses.CrossEntropyLoss)는 1) 토큰화된 텍스트 쌍을 모델에 통과시키고 2) 로짓에 선택적인 활성화 함수를 적용한 뒤에 나온 로짓(출력, 원시 예측이라고도 함)에 일반적인 [`torch.nn.CrossEntropyLoss`](https://pytorch.org/docs/stable/generated/torch.nn.CrossEntropyLoss.html)를 적용하는 매우 기본적인 손실입니다. CrossEncoder 모델이 둘 이상의 클래스를 예측해야 할 때 아주 흔히 사용합니다.


## 추론

다음과 같이 [NLI용으로 사전 학습된 CrossEncoder 모델](../../../../docs/cross_encoder/pretrained_models.md#nli) 중 아무것이나 사용해 추론을 수행할 수 있습니다.

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/nli-deberta-v3-base")
scores = model.predict([
    ("A man is eating pizza", "A man eats something"),
    ("A black race car starts up in front of a crowd of people.", "A man is driving down a lonely road."),
])

# Convert scores to labels
label_mapping = ["contradiction", "entailment", "neutral"]
labels = [label_mapping[score_max] for score_max in scores.argmax(axis=1)]
# => ['entailment', 'contradiction']
```
