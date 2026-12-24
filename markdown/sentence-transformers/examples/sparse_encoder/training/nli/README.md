<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/nli/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 자연어 추론

두 문장(전제와 가설)이 주어졌을 때, 자연어 추론(NLI)은 전제가 가설을 함의하는지, 둘이 모순인지, 중립인지를 판단하는 작업입니다. 흔히 사용하는 NLI 데이터세트로는 [SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)가 있습니다.

[Conneau et al.](https://huggingface.co/papers/1705.02364)은 문장 임베딩 방법을 학습할 때 NLI 데이터가 매우 유용할 수 있음을 보여 주었습니다. 저희도 [Sentence-BERT 논문](https://huggingface.co/papers/1908.10084)에서 이를 확인했으며, 희소 인코더 방법의 첫 번째 파인튜닝 단계로 NLI를 자주 사용합니다.

NLI로 학습하려면 다음 예제 파일을 참고하세요.

- **[train_splade_nli.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/nli/train_splade_nli.py)**:
    이 스크립트는 NLI용 SparseEncoder(구체적으로는 naver/splade-cocondenser-ensembledistil 등을 파인튜닝하는 SPLADE 계열 모델)를 학습합니다. [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)를 사용합니다. 이 손실은 SPLADE 방식 모델을 학습하도록 설계되었으며 두 가지 주요 구성 요소를 결합합니다. 1. 관련 있는(예: 함의) 쌍의 유사도 점수가 관련 없는 쌍(배치 내 네거티브)보다 높아지게 하는 순위 손실로, 일반적으로 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss)입니다. 2. 희소 벡터에 있는 학습된 단어 가중치의 희소성을 장려하는 정규화 항(document_regularizer_weight 및 손실의 다른 매개변수로 제어)입니다. 이는 SPLADE 모델의 핵심 특징이며, 매우 효율적이고 효과적인 희소 표현으로 이어집니다.

    스크립트는 AllNLI 데이터세트를 사용하며, 손실의 순위 구성 요소에 쓸 (anchor, positive) 쌍(예: 전제와 함의 가설)을 추출하기 위해 아마도 "pair-score" 또는 "pair" 설정을 사용합니다.


## 데이터

[SNLI](https://huggingface.co/datasets/stanfordnlp/snli)와 [MultiNLI](https://huggingface.co/datasets/nyu-mll/multi_nli)를 결합해 [AllNLI](https://huggingface.co/datasets/sentence-transformers/all-nli)라고 부르는 데이터세트를 만듭니다. 이 두 데이터세트에는 문장 쌍과 함의(entailment), 중립(neutral), 모순(contradiction) 세 레이블 중 하나가 있습니다.

| 문장 A(전제) | 문장 B(가설) | 레이블 |
| --- | --- | --- |
| A soccer game with multiple males playing. | Some men are playing a sport. | entailment |
| An older and younger man smiling. | Two men are smiling and laughing at the cats playing on the floor. | neutral |
| A man inspects the uniform of a figure in some East Asian country. | The man is sleeping. | contradiction |

AllNLI는 여러 손실 함수와 호환되도록 몇 가지 하위 집합으로 구성했습니다. `train_splade_nli.py` 스크립트에서는 일반적으로 순위 손실 구성 요소를 위해 데이터를 (anchor, positive) 쌍으로 처리합니다. 예를 들어 NLI의 함의 쌍을 (anchor, positive) 쌍으로 사용할 수 있습니다.

- [AllNLI의 쌍 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/pair)은 (anchor, positive) 쌍을 직접 제공합니다.
- [AllNLI의 트리플렛 하위 집합](https://huggingface.co/datasets/sentence-transformers/all-nli/viewer/triplet)은 (anchor, positive, negative) 트리플렛을 제공하며, 여기서 네거티브는 어려운 네거티브(모순)입니다. SpladeLoss의 순위 구성 요소는 주로 포지티브 쌍을 사용하지만, 정확한 SparseMultipleNegativesRankingLoss 설정에 따라 어려운 네거티브를 포함할 수도 있습니다.


## SpladeLoss

[`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss)는 train_splade_nli.py에서 사용합니다. SPLADE(Sparse Lexical and Expansion) 모델을 학습하기 위해 특별히 설계되었습니다. [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMultipleNegativesRankingLoss) 같은 순위 손실을 감싸고, 출력 벡터의 희소성을 높이는 정규화 항을 추가합니다.


### 순위 구성 요소: SparseMultipleNegativesRankingLoss

내부의 순위 손실은 문장 쌍 [(a<sub>1</sub>, b<sub>1</sub>), ..., (a<sub>n</sub>, b<sub>n</sub>)]에서 동작합니다. 여기서 (a<sub>i</sub>, b<sub>i</sub>)는 유사한 문장(예: 전제와 그것이 함의하는 가설)이며, i != j인 (a<sub>i</sub>, b<sub>j</sub>)는 유사하지 않은 문장(배치 내 네거티브)으로 취급합니다. 이 손실은 (a<sub>i</sub>, b<sub>i</sub>) 사이의 거리를 최소화(또는 유사도를 최대화)하는 동시에 모든 i != j에 대해 (a<sub>i</sub>, b<sub>j</sub>) 사이의 거리를 최대화(또는 유사도를 최소화)합니다.

<img src="https://raw.githubusercontent.com/huggingface/sentence-transformers/main/docs/img/MultipleNegativeRankingLoss.png" alt="SBERT MultipleNegativeRankingLoss" width="350"/>

이를 NLI 데이터에 사용한다는 것은 함의 쌍을 포지티브 쌍으로 정의한다는 뜻입니다. 예를 들어 (*"A soccer game with multiple males playing."*, *"Some men are playing a sport."*)는 희소 벡터 공간에서 가까워야 합니다.

### 희소성 정규화

`SpladeLoss`의 핵심 부분은 희소 출력 벡터의 단어 가중치에 적용하는 정규화(예: `document_regularizer_weight`를 통한 FLOPS 정규화)입니다. 이는 모델이 표현에 가장 중요한 단어만 선택하도록 장려하여 매우 희소한 벡터를 만들며, 효율적인 검색에 유리합니다.
