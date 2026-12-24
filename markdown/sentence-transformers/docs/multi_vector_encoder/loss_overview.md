<!-- 원문: https://www.sbert.net/docs/multi_vector_encoder/loss_overview.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 손실 개요

모든 다중 벡터 손실은 양쪽을 토큰 수준 임베딩으로 임베딩하고 손실 안에서 후기 상호작용으로 점수를 계산합니다. 점수 계산 방식은 교체할 수 있습니다. 순위 손실과 KD 손실은 기본값이 ColBERT 방식 MaxSim([`colbert_scores()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.colbert_scores))인 `similarity_fct=` 키워드 인수를 받으며, [`XTRScores`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.XTRScores)(KD 손실에는 [`XTRKDScores`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.XTRKDScores))를 전달해 XTR 방식의 전역 top-k 점수 계산으로 전환할 수 있습니다. [`MultiVectorMarginMSELoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMarginMSELoss)는 대신 짝지어진 쌍의 점수를 쌍별 `similarity_fct`(기본값은 [`colbert_scores_pairwise()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.colbert_scores_pairwise), XTR에는 [`xtr_scores_pairwise()`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/scoring.html#sentence_transformers.multi_vector_encoder.scoring.xtr_scores_pairwise))로 계산합니다.


## 손실 표

손실 함수는 파인튜닝한 모델의 성능에 매우 중요한 역할을 합니다. 아쉽게도 "모든 경우에 맞는" 손실 함수는 없습니다. 이 표가 데이터 형식에 맞춰 손실 함수의 선택 범위를 좁히는 데 도움이 되기를 바랍니다.

!!! note

    학습 데이터 형식은 다른 형식으로 변환할 수 있는 경우가 많으며, 그러면 상황에 맞게 사용할 수 있는 손실 함수가 늘어납니다. 예를 들어 첫 단계 검색기로 어려운 네거티브를 마이닝해 `(anchor, positive) pairs`를 `(anchor, positive, negative) triplets`로 확장할 수 있습니다.


**범례:** `★`로 표시한 손실 함수는 흔히 권장되는 기본 선택지입니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `(anchor, positive) pairs` | `none` | [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormultiplenegativesrankingloss) ★<br>[`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#cachedmultivectormultiplenegativesrankingloss) ★ |
| `(anchor, positive, negative) triplets` | `none` | [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormultiplenegativesrankingloss) ★<br>[`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#cachedmultivectormultiplenegativesrankingloss) ★ |
| `(anchor, positive, negative_1, ..., negative_n)` | `none` | [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormultiplenegativesrankingloss) ★<br>[`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#cachedmultivectormultiplenegativesrankingloss) ★ |

[`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.CachedMultiVectorMultipleNegativesRankingLoss)는 [GradCache](https://huggingface.co/papers/2101.06983)를 도입한 것으로, [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#sentence_transformers.multi_vector_encoder.losses.MultiVectorMultipleNegativesRankingLoss)를 그대로 대체할 수 있습니다. 임베딩 기울기를 미니배치 단위로 계산하고 캐시하므로 GPU 메모리를 추가하지 않고도 훨씬 큰 유효 배치 크기를 사용할 수 있습니다. 배치 내 네거티브 손실은 배치 크기가 클수록 네거티브가 많아지고 학습 신호가 강해지므로 큰 이점을 얻습니다.


## 증류

이 손실 함수들은 한 모델의 지식을 다른 모델로 증류할 때 사용하도록 특별히 설계되었습니다. 가장 강력한 후기 상호작용 모델(예: ColBERTv2, GTE-ModernColBERT)은 강력한 크로스 인코더 교사에서 증류해 학습합니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `(query, positive, negative)` | `gold_sim(query, positive) - gold_sim(query, negative)` | [`MultiVectorMarginMSELoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormarginmseloss) |
| `(query, positive, negative_1, ..., negative_n)` | `[gold_sim(query, positive) - gold_sim(query, negative_i) for i in 1..n]` | [`MultiVectorMarginMSELoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormarginmseloss) |
| `(query, positive, negative)` | `[gold_sim(query, positive), gold_sim(query, negative)]` | [`MultiVectorMarginMSELoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormarginmseloss) |
| `(query, doc_1, ..., doc_n)` | `[gold_sim(query, doc_i) for i in 1..n]` | [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectordistillkldivloss) ★<br>[`MultiVectorMarginMSELoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormarginmseloss) |

쿼리 / 문서 텍스트가 외부에 저장된 n-way KD 형식(예: [lightonai/ms-marco-en-bge](https://huggingface.co/datasets/lightonai/ms-marco-en-bge))에는 [`resolve_ids()`](https://www.sbert.net/docs/package_reference/util/dataset.html#sentence_transformers.util.dataset.resolve_ids)를 사용해 쿼리와 문서 데이터세트에서 ID를 즉석에서 해석할 수 있습니다.


## 손실 수정자

이 손실 함수들은 *손실 수정자*로 볼 수 있습니다. 표준 검색 손실 위에서 동작하며, 표준 손실을 여러 방식으로 적용해 학습된 임베딩 모델에 유용한 성질을 불어넣습니다. 인덱스를 압축하려면 `MultiVectorTokenPoolingLoss`로 문서 벡터 수를 줄이도록 학습하거나, `MultiVectorMatryoshkaLoss`로 임베딩 차원을 줄이도록 학습하거나, 둘을 겹쳐 두 가지 모두를 위해 학습할 수 있습니다.

| 입력 | 레이블 | 적합한 손실 함수 |
|---|---|---|
| `any` | `any` | [`MultiVectorTokenPoolingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectortokenpoolingloss)<br>[`MultiVectorMatryoshkaLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormatryoshkaloss) |

학습 비교, 측정 결과, 추론은 [토큰 풀링](../../examples/multi_vector_encoder/training/token_pooling/README.md)과 [마트료시카](../../examples/multi_vector_encoder/training/matryoshka/README.md) 예제를 참고하세요.

## 자주 사용하는 손실 함수

실제로 모든 손실 함수가 똑같이 자주 쓰이지는 않습니다. 가장 흔한 시나리오는 다음과 같습니다.

* 레이블이 없는 `(anchor, positive) pairs`: [`MultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormultiplenegativesrankingloss)(InfoNCE 또는 배치 내 네거티브 손실이라고도 함)는 데이터를 얻는 비용이 적고 일반적으로 성능이 매우 좋으며, 특히 마이닝한 어려운 네거티브와 결합할 때 그렇습니다. [`CachedMultiVectorMultipleNegativesRankingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#cachedmultivectormultiplenegativesrankingloss)는 이를 매우 큰 유효 배치 크기로 확장합니다.
* 교사 점수가 있는 `(query, doc_1, ..., doc_n)`: [`MultiVectorDistillKLDivLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectordistillkldivloss)는 가장 강력한 후기 상호작용 모델의 바탕이 되는 n-way 지식 증류 방식을 구현합니다.

## 사용자 정의 손실 함수

고급 사용자는 자신만의 손실 함수를 만들어 학습할 수 있습니다. 사용자 정의 손실 함수의 요구 사항은 몇 가지뿐입니다.

- [`torch.nn.Module`](https://pytorch.org/docs/stable/generated/torch.nn.Module.html)의 서브클래스여야 합니다.
- 생성자의 첫 번째 인수가 `model`이어야 합니다.
- `sentence_features`와 `labels`를 받는 `forward` 메서드를 구현해야 합니다. 전자는 토큰화된 배치의 리스트로, 열마다 요소가 하나씩 있습니다. 이 토큰화된 배치는 학습 중인 `model`에 직접 넣어 토큰 수준 임베딩을 생성할 수 있습니다(모델 출력에서 `token_embeddings`와 점수 계산용 `attention_mask`를 읽음). 후자는 레이블의 선택적 텐서입니다. 이 메서드는 하나의 손실 값을 반환하거나, 합산해 최종 손실 값을 만들 손실 구성 요소의 딕셔너리(구성 요소 이름과 손실 값의 대응)를 반환해야 합니다. 딕셔너리를 반환하면 합산된 손실 외에 개별 구성 요소도 따로 로깅되므로 손실의 각 구성 요소를 모니터링할 수 있습니다.

자동 모델 카드 생성을 완전히 지원하려면 다음도 구현하는 것이 좋습니다.

- 손실 매개변수의 딕셔너리를 반환하는 `get_config_dict` 메서드
- 이 손실로 학습한 모든 모델에서 작업이 인용되도록 하는 `citation` 프로퍼티

손실 함수가 일반적으로 어떻게 구현되는지 감을 잡으려면 기존 손실 함수를 살펴보세요.
