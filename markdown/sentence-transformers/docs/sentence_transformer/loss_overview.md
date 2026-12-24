<!-- 원문: https://www.sbert.net/docs/sentence_transformer/loss_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실 개요

## 손실 표

손실 함수는 파인튜닝한 모델의 성능에 매우 중요한 역할을 합니다. 아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 이 표가 데이터 형식에 맞춰 손실 함수의 선택 범위를 좁히는 데 도움이 되기를 바랍니다.

!!! note

    한 학습 데이터 형식을 다른 형식으로 변환해, 상황에 맞는 손실 함수를 더 많이 사용할 수 있는 경우가 많습니다. 예를 들어 `class` 레이블이 있는 `(input_A, input_B) pairs`는 같은 클래스나 다른 클래스의 입력을 샘플링해 `(anchor, positive, negative) triplets`로 변환할 수 있습니다.


**범례:** `★`로 표시한 손실 함수는 흔히 권장되는 기본 선택지입니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `single inputs` | `class` | [`BatchAllTripletLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#batchalltripletloss)<br>[`BatchHardSoftMarginTripletLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#batchhardsoftmargintripletloss)<br>[`BatchHardTripletLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#batchhardtripletloss)<br>[`BatchSemiHardTripletLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#batchsemihardtripletloss) |
| `single inputs` | `none` | [`ContrastiveTensionLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#contrastivetensionloss)<br>[`DenoisingAutoEncoderLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#denoisingautoencoderloss) |
| `(anchor, anchor) pairs` | `none` | [`ContrastiveTensionLossInBatchNegatives`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#contrastivetensionlossinbatchnegatives) |
| `(damaged_input, original_input) pairs` | `none` | [`DenoisingAutoEncoderLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#denoisingautoencoderloss) |
| `(input_A, input_B) pairs` | `class` | [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#softmaxloss) |
| `(input_A, input_B) pairs` | `class probabilities` | [`SoftmaxLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#softmaxloss) |
| `(anchor, positive) pairs` | `none` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#multiplenegativesrankingloss) ★<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedmultiplenegativesrankingloss) ★<br>[`MegaBatchMarginLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#megabatchmarginloss)<br>[`GISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#gistembedloss)<br>[`CachedGISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedgistembedloss) |
| `(anchor, positive/negative) pairs` | `1 if positive, 0 if negative` | [`ContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#contrastiveloss)<br>[`OnlineContrastiveLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#onlinecontrastiveloss) |
| `(input_A, input_B) pairs` | `float similarity score between 0 and 1` | [`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cosentloss)<br>[`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#angleloss)<br>[`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cosinesimilarityloss) |
| `(anchor, positive, negative) triplets` | `none` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#multiplenegativesrankingloss) ★<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedmultiplenegativesrankingloss) ★<br>[`TripletLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#tripletloss)<br>[`CachedGISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedgistembedloss)<br>[`GISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#gistembedloss) |
| `(anchor, positive, negative_1, ..., negative_n)` | `none` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#multiplenegativesrankingloss) ★<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedmultiplenegativesrankingloss) ★<br>[`CachedGISTEmbedLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedgistembedloss) |

## 손실 수정자

이 손실 함수들은 *손실 수정자*로 볼 수 있습니다. 표준 손실 함수 위에서 동작하지만, 학습한 임베딩 모델에 유용한 특성을 불어넣기 위해 그 손실 함수를 다른 방식으로 적용합니다.

예를 들어 [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshkaloss)로 학습한 모델은 성능 손실이 눈에 띄지 않게 크기를 잘라 낼 수 있는 임베딩을 생성합니다(전체 설명은 [🪆 마트료시카 임베딩 모델 소개](https://huggingface.co/blog/matryoshka) 블로그 글 참고). [`AdaptiveLayerLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#adaptivelayerloss)로 학습한 모델은 더 빠른 추론을 위해 모델 계층을 제거해도 여전히 좋은 성능을 냅니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `any` | `any` | [`MatryoshkaLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshkaloss)<br>[`AdaptiveLayerLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#adaptivelayerloss)<br>[`Matryoshka2dLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#matryoshka2dloss) |

## 정규화

이 손실들은 학습 중에 임베딩 공간을 정규화해, 학습된 임베딩이 특정 특성을 갖도록 유도합니다. 대체로 어떤 데이터세트 구성에도 적용할 수 있습니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `any` | `none` | [`GlobalOrthogonalRegularizationLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#globalorthogonalregularizationloss) |

## 증류
이 손실 함수들은 한 모델의 지식을 다른 모델로 증류할 때 사용하도록 특별히 설계되었습니다.
예를 들어 작은 모델이 더 크고 강력한 모델처럼 동작하도록 파인튜닝하거나, 모델이 다국어를 지원하도록 파인튜닝할 때 사용합니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `input` | `teacher embeddings` | [`EmbedDistillLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#embeddistillloss)<br>[`MSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#mseloss) |
| `(input_1, input_2, ..., input_N)` | `teacher embeddings`(열 전체에 브로드캐스트) | [`EmbedDistillLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#embeddistillloss)<br>[`MSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#mseloss) |
| `(input_1, input_2, ..., input_N)` | `per-column teacher embeddings`(입력 열마다 하나) | [`EmbedDistillLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#embeddistillloss)<br>[`MSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#mseloss) |
| `(query, document_one, document_two)` | `gold_sim(query, document_one) - gold_sim(query, document_two)` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#marginmseloss) |
| `(query, positive, negative_1, ..., negative_n)` | `[gold_sim(query, positive) - gold_sim(query, negative_i) for i in 1..n]` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#marginmseloss) |
| `(query, positive, negative)` | `[gold_sim(query, positive), gold_sim(query, negative)]` | [`DistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#distillkldivloss)<br>[`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#marginmseloss) |
| `(query, positive, negative_1, ..., negative_n) ` | `[gold_sim(query, positive), gold_sim(query, negative_i)...] ` | [`DistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#distillkldivloss)<br>[`MarginMSELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#marginmseloss) |

## 자주 사용하는 손실 함수
실제로 모든 손실 함수가 똑같이 자주 쓰이지는 않습니다. 가장 흔한 시나리오는 다음과 같습니다.

* 레이블이 없는 `(anchor, positive) pairs`: 최고 성능의 임베딩 모델을 학습하는 데는 [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#multiplenegativesrankingloss)(InfoNCE 또는 배치 내 네거티브 손실이라고도 함)를 흔히 사용합니다. 이런 데이터는 비교적 저렴하게 얻을 수 있는 경우가 많고, 모델의 성능도 대체로 매우 좋습니다. 배치 크기를 키워 더 좋은 성능을 얻기 위해 [`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cachedmultiplenegativesrankingloss)를 자주 사용합니다.
* `float similarity score`가 있는 `(input_A, input_B) pairs`: 전통적으로 [`CosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cosinesimilarityloss)를 많이 사용하지만, 최근에는 그대로 바꿔 쓸 수 있고 성능이 더 좋은 [`CoSENTLoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#cosentloss)와 [`AnglELoss`](https://www.sbert.net/docs/package_reference/sentence_transformer/losses.html#angleloss)를 사용합니다.

## 사용자 정의 손실 함수

고급 사용자는 자신만의 손실 함수를 만들어 학습할 수 있습니다. 사용자 정의 손실 함수의 요구 사항은 몇 가지뿐입니다.

- [`torch.nn.Module`](https://pytorch.org/docs/stable/generated/torch.nn.Module.html)의 서브클래스여야 합니다.
- 생성자의 첫 번째 인수가 `model`이어야 합니다.
- `sentence_features`와 `labels`를 받는 `forward` 메서드를 구현해야 합니다. 전자는 토큰화된 배치의 리스트로, 열마다 요소가 하나씩 있습니다. 이 토큰화된 배치를 학습 중인 `model`에 직접 전달해 임베딩을 생성할 수 있습니다. 후자는 선택적인 레이블 텐서입니다. 메서드는 단일 손실 값을 반환하거나, 합산해 최종 손실 값을 만들 손실 구성 요소의 딕셔너리(구성 요소 이름과 손실 값)를 반환해야 합니다. 딕셔너리를 반환하면 합산된 손실과 함께 개별 구성 요소도 따로 기록되므로, 손실의 개별 구성 요소를 모니터링할 수 있습니다.

자동 모델 카드 생성을 완전히 지원하려면 다음도 구현하는 것이 좋습니다.

- 손실 매개변수의 딕셔너리를 반환하는 `get_config_dict` 메서드
- 이 손실로 학습한 모든 모델에서 작업이 인용되도록 하는 `citation` 프로퍼티

손실 함수가 일반적으로 어떻게 구현되는지 감을 잡으려면 기존 손실 함수를 살펴보세요.
