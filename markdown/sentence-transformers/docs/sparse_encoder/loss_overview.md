<!-- 원문: https://www.sbert.net/docs/sparse_encoder/loss_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실 개요

!!! warning

    [`SparseEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder)를 학습하려면 아키텍처에 따라 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SpladeLoss), [`CachedSpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CachedSpladeLoss), [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.CSRLoss) 중 하나가 필요합니다. 이들은 주 손실 함수 위에 희소성 정규화를 추가하는 래퍼 손실이며, 주 손실 함수는 매개변수로 제공해야 합니다. 독립적으로 사용할 수 있는 손실은 [`SparseMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sentence_transformers.sparse_encoder.losses.SparseMSELoss)뿐입니다. 이 손실은 교사의 희소 임베딩을 직접 복사해 희소성을 보장하는 임베딩 수준의 증류를 수행합니다.


## 희소 전용 손실 함수

### SPLADE 손실

[`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#spladeloss)는 SPLADE(Sparse Lexical and Expansion) 모델에 특화된 손실 함수를 구현합니다. 효과와 효율의 균형을 맞추기 위해 주 손실 함수를 정규화 항과 결합합니다.

1. 주 손실: <a href="#loss-table">손실 표</a>와 <a href="#distillation">증류</a>의 모든 손실을 지원하며, [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss), [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss), [`SparseDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsedistillkldivloss)를 흔히 사용합니다.
2. 정규화 손실: 희소성을 제어하는 데 [`FlopsLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#flopsloss)를 사용하지만 사용자 정의 정규화기도 지원합니다.
    - `query_regularizer`와 `document_regularizer`를 원하는 사용자 정의 정규화 손실로 설정할 수 있습니다.
    - `query_regularizer_threshold`와 `document_regularizer_threshold`를 설정해 쿼리와 문서의 희소성 엄격도를 따로 제어할 수 있습니다. 임베딩의 활성(0이 아닌) 차원 수가 임계값보다 적으면 정규화 손실을 0으로 설정합니다.

#### 캐시된 SPLADE 손실

[`CachedSpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#cachedspladeloss)는 <a href="https://huggingface.co/papers/2101.06983">GradCache</a>를 채택한 SPLADE 손실의 변형으로, GPU 메모리를 더 쓰지 않고도 훨씬 큰 배치 크기를 사용할 수 있게 합니다. 손실 그레이디언트를 미니배치로 계산하고 캐시해 이를 달성합니다.

배치 내 네거티브를 사용하는 주 손실, 주로 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss)는 배치 크기가 커지면 네거티브가 많아지고 학습 신호가 강해지므로 큰 이점을 얻습니다.

### CSR 손실

[`SparseAutoEncoder`](https://www.sbert.net/docs/package_reference/sparse_encoder/modules.html#sparseautoencoder) 모듈을 사용한다면 [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#csrloss)(Contrastive Sparse Representation Loss)를 사용해야 합니다. 이 손실은 두 구성 요소를 결합합니다.

1. 주 손실: <a href="#loss-table">손실 표</a>와 <a href="#distillation">증류</a>의 모든 손실을 지원하며, CSR 논문에서는 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss)를 사용합니다.
2. 재구성 손실: 희소 표현이 원래의 밀집 임베딩을 충실하게 재구성할 수 있도록 [`CSRReconstructionLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#csrreconstructionloss)를 사용합니다.

## 손실 표

손실 함수는 파인튜닝한 모델의 성능에 매우 중요한 역할을 합니다. 아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 이 표가 데이터 형식에 맞춰 손실 함수의 선택 범위를 좁히는 데 도움이 되기를 바랍니다.

!!! note

    한 학습 데이터 형식을 다른 형식으로 변환해, 상황에 맞는 손실 함수를 더 많이 사용할 수 있는 경우가 많습니다. 예를 들어 `class` 레이블이 있는 `(input_A, input_B) pairs`는 같은 클래스나 다른 클래스의 입력을 샘플링해 `(anchor, positive, negative) triplets`로 변환할 수 있습니다.


**범례:** `★`로 표시한 손실 함수는 흔히 권장되는 기본 선택지입니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `(anchor, positive) pairs` | `none` | [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss) ★ |
| `(input_A, input_B) pairs` | `float similarity score between 0 and 1` | [`SparseCoSENTLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsecosentloss)<br>[`SparseAnglELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparseangleloss)<br>[`SparseCosineSimilarityLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsecosinesimilarityloss) |
| `(anchor, positive, negative) triplets` | `none` | [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss) ★<br>[`SparseTripletLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsetripletloss) |
| `(anchor, positive, negative_1, ..., negative_n)` | `none` | [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss) ★ |

## 증류
이 손실 함수들은 한 모델의 지식을 다른 모델로 증류할 때 사용하도록 특별히 설계되었습니다. 희소 임베딩 모델을 학습할 때 상당히 흔히 사용합니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `input` | `model embeddings` | [`SparseMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemseloss) |
| `(input_1, input_2, ..., input_N)` | `model embeddings` | [`SparseMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemseloss) |
| `(query, document_one, document_two)` | `gold_sim(query, document_one) - gold_sim(query, document_two)` | [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss) |
| `(query, positive, negative_1, ..., negative_n)` | `[gold_sim(query, positive) - gold_sim(query, negative_i) for i in 1..n]` | [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss) |
| `(query, positive, negative)` | `[gold_sim(query, positive), gold_sim(query, negative)]` | [`SparseDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsedistillkldivloss)<br>[`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss) |
| `(query, positive, negative_1, ..., negative_n) ` | `[gold_sim(query, positive), gold_sim(query, negative_i)...] ` | [`SparseDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsedistillkldivloss)<br>[`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss) |

## 자주 사용하는 손실 함수

실제로 모든 손실 함수가 똑같이 자주 쓰이지는 않습니다. 가장 흔한 시나리오는 다음과 같습니다.

* 레이블이 없는 `(anchor, positive) pairs`: 최고 성능의 임베딩 모델을 학습하는 데는 [`SparseMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemultiplenegativesrankingloss)(InfoNCE 또는 배치 내 네거티브 손실이라고도 함)를 흔히 사용합니다. 이런 데이터는 비교적 저렴하게 얻을 수 있는 경우가 많고, 모델의 성능도 대체로 매우 좋습니다. 여기서 다루는 희소 검색 작업에서 이 형식은 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#spladeloss), [`CachedSpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#cachedspladeloss), [`CSRLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#csrloss)와 잘 맞으며, 모두 일반적으로 InfoNCE를 기반 손실 함수로 사용합니다.

* `(query, positive, negative_1, ..., negative_n)` 형식: 네거티브가 여러 개인 이 구조는 [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss)로 구성한 [`SpladeLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#spladeloss)에서 특히 효과적이며, 교사 모델이 유사도 점수를 제공하는 지식 증류 시나리오에서 더욱 그렇습니다. 가장 강력한 모델은 [`SparseDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsedistillkldivloss)나 [`SparseMarginMSELoss`](https://www.sbert.net/docs/package_reference/sparse_encoder/losses.html#sparsemarginmseloss) 같은 증류 손실로 학습합니다.

## 사용자 정의 손실 함수

고급 사용자는 자신만의 손실 함수를 만들어 학습할 수 있습니다. 사용자 정의 손실 함수의 요구 사항은 몇 가지뿐입니다.

- [`torch.nn.Module`](https://pytorch.org/docs/stable/generated/torch.nn.Module.html)의 서브클래스여야 합니다.
- 생성자의 첫 번째 인수가 `model`이어야 합니다.
- `sentence_features`와 `labels`를 받는 `forward` 메서드를 구현해야 합니다. 전자는 토큰화된 배치의 리스트로, 열마다 요소가 하나씩 있습니다. 이 토큰화된 배치를 학습 중인 `model`에 직접 전달해 임베딩을 생성할 수 있습니다. 후자는 선택적인 레이블 텐서입니다. 메서드는 단일 손실 값을 반환하거나, 합산해 최종 손실 값을 만들 손실 구성 요소의 딕셔너리(구성 요소 이름과 손실 값)를 반환해야 합니다. 딕셔너리를 반환하면 합산된 손실과 함께 개별 구성 요소도 따로 기록되므로, 손실의 개별 구성 요소를 모니터링할 수 있습니다.

자동 모델 카드 생성을 완전히 지원하려면 다음도 구현하는 것이 좋습니다.

- 손실 매개변수의 딕셔너리를 반환하는 `get_config_dict` 메서드
- 이 손실로 학습한 모든 모델에서 작업이 인용되도록 하는 `citation` 프로퍼티

손실 함수가 일반적으로 어떻게 구현되는지 감을 잡으려면 기존 손실 함수를 살펴보세요.
