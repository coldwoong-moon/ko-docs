<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/nli/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자연어 추론

두 문장(전제와 가설)이 주어졌을 때, 자연어 추론(NLI)은 전제가 가설을 함의하는지, 둘이 모순인지, 중립인지를 판단하는 작업입니다. 흔히 사용하는 NLI 데이터세트로는 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)가 있습니다.

[Conneau et al.](https://huggingface.co/papers/1705.02364)은 문장 임베딩 방법을 학습할 때 NLI 데이터가 매우 유용할 수 있음을 보여 주었습니다. 저희도 [Sentence-BERT 논문](https://huggingface.co/papers/1908.10084)에서 이를 확인했으며, 문장 임베딩 방법의 첫 번째 파인튜닝 단계로 NLI를 자주 사용합니다.

NLI로 학습하려면 다음 예제 파일을 참고하세요.

1. **[training_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/nli/training_nli.py)**:
    이 예제는 원래의 \[Sentence Transformers 논문](https://huggingface.co/papers/1908.10084)에서 설명한 대로 [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)를 사용합니다.

1. **[training_nli_v2.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/nli/training_nli_v2.py)**:
    원래의 SBERT 논문에서 사용한 [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)는 최적의 성능을 내지 못합니다. 더 나은 손실은 쌍이나 트리플렛을 제공하는 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)입니다. 이 스크립트에서는 (anchor, entailment_sentence, contradiction_sentence) 형식의 트리플렛을 제공합니다. NLI 데이터에는 이런 트리플렛이 있습니다. [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)는 [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)보다 성능이 훨씬 높고 더 직관적입니다. [Making Monolingual Sentence Embeddings Multilingual using Knowledge Distillation](https://huggingface.co/papers/2004.09813) 논문의 패러프레이즈 모델을 학습하는 데 이 손실을 사용했습니다.

1. **[training_nli_v3.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/nli/training_nli_v3.py)**
    [GISTEmbed](https://huggingface.co/papers/2402.16829) 논문에 따라, 가이드 모델을 사용해 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)의 배치 내 네거티브 선택을 수정할 수 있습니다. 가이드 모델이 후보 네거티브 쌍을 너무 유사하다고 판단하면 학습 중에 그 쌍을 무시합니다. 실제로 [`GISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.GISTEmbedLoss)는 가이드 모델로 추론하는 약간의 학습 오버헤드가 드는 대신 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)보다 더 강한 학습 신호를 내는 경향이 있습니다.

1. **[training_nli_angle.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/nli/training_nli_angle.py)**
    이 예제는 [AllNLI의 트리플렛 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/triplet)에 [`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.AnglELoss)를 사용합니다. 각 예는 (premise, entailment, contradiction)으로 이루어지며, 함의 문장은 포지티브로, 모순 문장은 어려운 네거티브로 취급합니다. 내부적으로 [`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.AnglELoss)는 이 트리플렛(더 일반적으로는 (anchor, positive, negative_1, ..., negative_n) 형식의 n-튜플)을 쌍별 비교로 변환해, 앵커-포지티브 쌍의 순위가 앵커-네거티브 쌍보다 높아지게 합니다.


이 작업에 [`CrossEncoder`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder) 모델을 학습하고 사용할 수도 있습니다. 자세한 내용은 [Cross Encoder > 학습 예제 > 자연어 추론](../../../cross_encoder/training/nli/README.md)을 참고하세요.


## 데이터

[SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)를 결합해 [AllNLI](https://huggingface.co/datasets/sentence-transformers/all-nli)라고 부르는 데이터세트를 만듭니다. 이 두 데이터세트에는 문장 쌍과 함의(entailment), 중립(neutral), 모순(contradiction) 세 레이블 중 하나가 있습니다.

| 문장 A(전제) | 문장 B(가설) | 레이블 |
| --- | --- | --- |
| A soccer game with multiple males playing. | Some men are playing a sport. | entailment |
| An older and younger man smiling. | Two men are smiling and laughing at the cats playing on the floor. | neutral |
| A man inspects the uniform of a figure in some East Asian country. | The man is sleeping. | contradiction |

AllNLI는 여러 손실 함수와 호환되도록 몇 가지 하위 집합으로 구성했습니다. 예를 들어 [AllNLI의 트리플렛 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/triplet)을 참고하세요.

## SoftmaxLoss

[Conneau et al.](https://huggingface.co/papers/1705.02364)은 [샴 네트워크](https://en.wikipedia.org/wiki/Siamese_neural_network) 위에 소프트맥스 분류기를 올려 의미 있는 문장 표현을 학습하는 방법을 설명했습니다. [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)를 사용하면 이를 구현할 수 있습니다.


<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/SBERT_SoftmaxLoss.png" alt="SBERT SoftmaxLoss" width="250"/>

두 문장을 SentenceTransformer 모델에 통과시켜 문장 임베딩 *u*와 *v*를 얻습니다. 그런 다음 *u*, *v*, *|u-v|*를 연결해 하나의 긴 벡터를 만듭니다. 이 벡터를 소프트맥스 분류기에 전달하면 세 클래스(함의, 중립, 모순)를 예측합니다.

이 구성은 나중에 다양한 작업에 사용할 수 있는 문장 임베딩을 학습합니다.

## MultipleNegativesRankingLoss

[`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.SoftmaxLoss)를 NLI 데이터와 함께 사용했을 때 (비교적) 좋은 문장 임베딩이 만들어지는 것은 다소 우연에 가깝습니다. [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)가 훨씬 더 직관적이며 훨씬 더 나은 문장 표현을 만듭니다.


MultipleNegativesRankingLoss의 학습 데이터는 문장 쌍 [(a<sub>1</sub>, b<sub>1</sub>), ..., (a<sub>n</sub>, b<sub>n</sub>)]으로 이루어지며, i != j일 때 (a<sub>i</sub>, b<sub>i</sub>)는 유사한 문장이고 (a<sub>i</sub>, b<sub>j</sub>)는 유사하지 않은 문장이라고 가정합니다. 이 손실은 (a<sub>i</sub>, b<sub>i</sub>) 사이의 거리를 최소화하는 동시에 모든 i != j에 대해 (a<sub>i</sub>, b<sub>j</sub>) 사이의 거리를 최대화합니다. 예를 들어 다음 그림을 보세요.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/MultipleNegativeRankingLoss.png" alt="SBERT MultipleNegativeRankingLoss" width="350"/>

(a<sub>1</sub>, b<sub>1</sub>) 사이의 거리는 줄어들고, (a<sub>1</sub>, b<sub>2...5</sub>) 사이의 거리는 늘어납니다. a<sub>2</sub>, ..., a<sub>5</sub>에도 똑같이 적용됩니다.

NLI에 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 사용하는 것은 비교적 쉽습니다. *함의* 레이블이 있는 문장을 포지티브 쌍으로 정의하면 됩니다. 예를 들어 (*"A soccer game with multiple males playing."*, *"Some men are playing a sport."*) 같은 쌍이 있고, 이 쌍들이 벡터 공간에서 가까워지기를 원합니다. [AllNLI의 쌍 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair)은 이 형식으로 준비되어 있습니다.


### 어려운 네거티브를 사용하는 MultipleNegativesRankingLoss

쌍 대신 트리플렛 [(a<sub>1</sub>, b<sub>1</sub>, c<sub>1</sub>), ..., (a<sub>n</sub>, b<sub>n</sub>, c<sub>n</sub>)]을 제공하면 MultipleNegativesRankingLoss를 더 개선할 수 있습니다. c<sub>i</sub>의 샘플은 이른바 어려운 네거티브입니다. 어휘 수준에서는 a<sub>i</sub>, b<sub>i</sub>와 유사하지만 의미 수준에서는 뜻이 다르므로 벡터 공간에서 a<sub>i</sub>와 가까우면 안 됩니다.

NLI 데이터에서는 모순 레이블을 사용해 어려운 네거티브가 있는 이런 트리플렛을 만들 수 있습니다. 트리플렛은 다음과 같습니다.
("*A soccer game with multiple males playing."*, *"Some men are playing a sport."*, *"A group of men playing a baseball game."*). *"A soccer game with multiple males playing."* 문장과 *"Some men are playing a sport."* 문장은 벡터 공간에서 가깝고, *"A soccer game with multiple males playing."* 문장과 "*A group of men playing a baseball game."* 문장은 거리가 더 멀기를 원합니다. [AllNLI의 트리플렛 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/triplet)은 이 형식으로 준비되어 있습니다.

### GISTEmbedLoss

[이 예제](#multiplenegativesrankingloss)에 나온 배치 내 네거티브 샘플링에 약간의 결함이 있다는 점을 고려하면 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.MultipleNegativesRankingLoss)를 더 확장할 수 있습니다. 특히 (a<sub>1</sub>, b<sub>2</sub>), ..., (a<sub>1</sub>, b<sub>n</sub>) 쌍을 자동으로 네거티브라고 가정하지만, 이것이 반드시 참인 것은 아닙니다.

이를 해결하기 위해 [`GISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#sentence_transformers.sentence_transformer.losses.GISTEmbedLoss)는 Sentence Transformer 모델을 사용해 배치 내 네거티브 샘플 선택을 안내합니다. 특히 가이드 모델이 (a<sub>1</sub>, b<sub>n</sub>)의 유사도가 (a<sub>1</sub>, b<sub>1</sub>)보다 크다고 판단하면 (a<sub>1</sub>, b<sub>n</sub>) 쌍을 거짓 네거티브로 간주해 학습 과정에서 무시합니다. 본질적으로 모델에 더 품질 높은 학습 데이터를 제공하는 결과가 됩니다.
