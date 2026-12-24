<!-- 원문: https://www.sbert.net/docs/cross_encoder/loss_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실 개요

## 손실 표

손실 함수는 파인튜닝한 Cross Encoder 모델의 성능에 매우 중요한 역할을 합니다. 아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 이 표가 데이터 형식에 맞춰 손실 함수의 선택 범위를 좁히는 데 도움이 되기를 바랍니다.

!!! note

    한 학습 데이터 형식을 다른 형식으로 변환해, 상황에 맞는 손실 함수를 더 많이 사용할 수 있는 경우가 많습니다. 예를 들어 `class` 레이블이 있는 `(input_A, input_B) pairs`는 같은 클래스나 다른 클래스의 입력을 샘플링해 `(anchor, positive, negative) triplets`로 변환할 수 있습니다.

    또한 [`mine_hard_negatives()`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)를 사용하면 `(anchor, positive)`를 다음 형식으로 쉽게 바꿀 수 있습니다.

    - `output_format="triplet"`을 사용한 `(anchor, positive, negative) triplets`
    - `output_format="n-tuple"`을 사용한 `(anchor, positive, negative_1, …, negative_n) tuples`
    - `output_format="labeled-pair"`를 사용한, 네거티브의 레이블이 0이고 포지티브의 레이블이 1인 `(anchor, document, label) labeled pairs`
    - `output_format="labeled-list"`를 사용한, 네거티브의 레이블이 0이고 포지티브의 레이블이 1인 `(anchor, [doc1, doc2, ..., docN], [label1, label2, ..., labelN]) triplets`

    `output_scores=True`로 설정하면 이진 레이블 대신 유사도 점수가 있는 형식으로도 바꿀 수 있습니다.


| 입력 | 레이블 | 모델 출력 레이블 수 | 적합한 손실 함수 |
|---|---|---|---|
| `(input_A, input_B) pairs` | `class` | `num_classes` | [`CrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#crossentropyloss) |
| `(anchor, positive) pairs` | `none` | `1` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#multiplenegativesrankingloss)<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#cachedmultiplenegativesrankingloss) |
| `(anchor, positive/negative) pairs` | `1 if positive, 0 if negative` | `1` | [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#binarycrossentropyloss) |
| `(input_A, input_B) pairs` | `float similarity score between 0 and 1` | `1` | [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#binarycrossentropyloss) |
| `(anchor, positive, negative) triplets` | `none` | `1` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#multiplenegativesrankingloss)<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#cachedmultiplenegativesrankingloss) |
| `(anchor, positive, negative_1, ..., negative_n)` | `none` | `1` | [`MultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#multiplenegativesrankingloss)<br>[`CachedMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#cachedmultiplenegativesrankingloss) |
| `(query, [doc1, doc2, ..., docN])` | `[score1, score2, ..., scoreN]` | `1` | <ol style="margin-bottom: 0;line-height: inherit;"><li>[`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#lambdaloss)</li><li>[`PListMLELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#plistmleloss)</li><li>[`ListNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#listnetloss)</li><li>[`RankNetLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#ranknetloss)</li><li>[`ListMLELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#listmleloss)</li><li>[`ADRMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#adrmseloss)</li></ol> |

## 증류

이 손실 함수들은 한 모델의 지식을 다른 모델로 증류할 때 사용하도록 특별히 설계되었습니다.
예를 들어 작은 모델이 더 크고 강력한 모델처럼 동작하도록 파인튜닝하거나, 모델이 다국어를 지원하도록 파인튜닝할 때 사용합니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `(input_A, input_B) pairs` | `similarity score` | [`MSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#mseloss) |
| `(query, document_one, document_two) triplets` | `gold_sim(query, document_one) - gold_sim(query, document_two)` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#marginmseloss) |
| `(query, positive, negative_1, ..., negative_n)` | `[gold_sim(query, positive) - gold_sim(query, negative_i) for i in 1..n]` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#marginmseloss) |
| `(query, positive, negative)` | `[gold_sim(query, positive), gold_sim(query, negative)]` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#marginmseloss) |
| `(query, positive, negative_1, ..., negative_n) ` | `[gold_sim(query, positive), gold_sim(query, negative_i)...] ` | [`MarginMSELoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#marginmseloss) |

## 자주 사용하는 손실 함수

실제로 모든 손실 함수가 똑같이 자주 쓰이지는 않습니다. 가장 흔한 시나리오는 다음과 같습니다.

- `float similarity score` 또는 `1 if positive, 0 if negative`가 있는 `(input_A, input_B) pairs`: [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#binarycrossentropyloss)는 전통적인 선택지이지만 여전히 이를 능가하기가 매우 어렵습니다.
- 레이블이 없는 `(anchor, positive) pairs`: [`mine_hard_negatives`](https://www.sbert.net/docs/package_reference/util/hard_negatives.html#sentence_transformers.util.hard_negatives.mine_hard_negatives)와 결합
    - <code>output_format="labeled-list"</code>를 사용하면, 순위 학습(learning-to-rank) 작업에는 [`LambdaLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#lambdaloss)를 자주 사용합니다.
    - <code>output_format="labeled-pair"</code>를 사용하면, [`BinaryCrossEntropyLoss`](https://www.sbert.net/docs/package_reference/cross_encoder/losses.html#binarycrossentropyloss)가 여전히 강력한 선택지입니다.

## 사용자 정의 손실 함수

고급 사용자는 자신만의 손실 함수를 만들어 학습할 수 있습니다. 사용자 정의 손실 함수의 요구 사항은 몇 가지뿐입니다.

- [`torch.nn.Module`](https://pytorch.org/docs/stable/generated/torch.nn.Module.html)의 서브클래스여야 합니다.
- 생성자의 첫 번째 인수가 `model`이어야 합니다.
- `inputs`와 `labels`를 받는 `forward` 메서드를 구현해야 합니다. 전자는 배치에 있는 텍스트의 중첩 리스트로, 바깥 리스트의 각 요소가 학습 데이터세트의 열 하나를 나타냅니다. 이 텍스트들을 1) 토큰화하고 2) 모델에 전달할 수 있는 쌍으로 결합해야 합니다. 후자는 데이터세트의 `label`, `labels`, `score`, `scores` 열에서 가져온 선택적인 레이블 텐서(또는 텐서의 리스트)입니다. 메서드는 단일 손실 값을 반환하거나, 합산해 최종 손실 값을 만들 손실 구성 요소의 딕셔너리(구성 요소 이름과 손실 값)를 반환해야 합니다. 딕셔너리를 반환하면 합산된 손실과 함께 개별 구성 요소도 따로 기록되므로, 손실의 개별 구성 요소를 모니터링할 수 있습니다.

자동 모델 카드 생성을 완전히 지원하려면 다음도 구현하는 것이 좋습니다.

- 손실 매개변수의 딕셔너리를 반환하는 `get_config_dict` 메서드
- 이 손실로 학습한 모든 모델에서 작업이 인용되도록 하는 `citation` 프로퍼티

손실 함수가 일반적으로 어떻게 구현되는지 감을 잡으려면 기존 손실 함수를 살펴보세요.
