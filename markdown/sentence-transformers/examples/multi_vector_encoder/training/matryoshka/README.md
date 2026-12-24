<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/matryoshka/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마트료시카 토큰 임베딩

다중 벡터 검색 인덱스에서 각 토큰 임베딩을 128차원에서 32차원으로 줄이면 벡터 저장 공간이 4분의 1로 줄지만, 모델의 검색 성능을 뒷받침하는 정보도 버려질 수 있습니다. [마트료시카 표현 학습](https://huggingface.co/papers/2205.13147)은 앞쪽 차원이 그 자체로도 유용하도록 가르쳐, 인코더 하나로 여러 임베딩 너비에서 검색할 수 있게 합니다. 원래 연구는 단일 벡터 임베딩에 초점을 맞추지만, 같은 원리가 다중 벡터 인코더에도 적용되며 특히 기본 차원이 클 때 그렇습니다.

절단은 ([토큰 풀링](../token_pooling/README.md)과 달리) 토큰당 임베딩 하나를 유지하면서 모든 쿼리 벡터와 문서 벡터의 차원을 줄입니다. 인코더는 여전히 전체 백본을 실행하며, 더 작은 표현 덕분에 임베딩 저장 공간과 MaxSim 점수 계산에 사용하는 내적의 차원이 줄어듭니다.

제 경험으로는 벡터 저장 공간을 비슷하게 줄일 때 토큰 풀링이 검색 품질을 더 잘 보존하므로, 차원 축소보다 먼저 시도해 보세요. 다만 토큰 임베딩의 차원이 128보다 훨씬 크다면 마트료시카 절단이 유용한 출발점이 될 수 있습니다.

## 학습

일반 검색 학습은 전체 임베딩을 최적화하므로 유용한 정보가 모든 차원에 퍼질 수 있습니다. 따라서 마지막 차원들을 단순히 버리면 관련 문서를 네거티브와 구별하는 데 필요한 정보가 사라질 수 있습니다. [`MultiVectorMatryoshkaLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormatryoshkaloss)는 학습 중에 여러 임베딩 너비에서 검색 손실을 평가해 이 문제를 해결합니다. MaxSim 점수를 계산하기 전에 각 쿼리 토큰 벡터와 문서 토큰 벡터를 자르고 정규화합니다.

[training_cached_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/matryoshka/training_cached_contrastive.py)에서는 같은 배치가 128, 64, 32차원의 손실에 모두 기여하므로 인코더가 세 너비를 함께 지원하도록 학습됩니다.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.losses import (
    CachedMultiVectorMultipleNegativesRankingLoss,
    MultiVectorMatryoshkaLoss,
)

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
loss = CachedMultiVectorMultipleNegativesRankingLoss(model, mini_batch_size=8)
loss = MultiVectorMatryoshkaLoss(
    model,
    loss,
    matryoshka_dims=[128, 64, 32],
    matryoshka_weights=[1 / 3] * 3,
)
```

`CachedMultiVectorMultipleNegativesRankingLoss`는 각 쿼리가 배치의 네거티브 문서보다 관련 문서의 점수를 높게 매기도록 가르치는 검색 목표를 제공합니다. 그레이디언트 캐싱 덕분에 각 쿼리를 여전히 학습 예 256개 전체의 문서와 비교하면서도 인코더가 한 번에 입력 8개만 처리할 수 있어, 네거티브 수를 줄이지 않고 학습 메모리를 줄입니다.

`MultiVectorMatryoshkaLoss`는 이 목표를 감싸 선택한 각 임베딩 너비에 적용하며, 너비마다 인코더 패스를 추가하지 않고 토큰 임베딩을 재사용합니다. 추가되는 학습 작업은 너비마다 자르고 정규화하고 검색 손실을 계산하는 것뿐입니다. 가중치가 `1/3`로 같으면 최종 손실은 단순히 128, 64, 32차원 손실의 평균입니다. 모델의 전체 임베딩 너비와 사용하려는 더 짧은 너비를 포함하도록 `matryoshka_dims`를 설정하세요.

예제 스크립트는 새로운 128차원 토큰 투영을 갖춘 `answerdotai/ModernBERT-base`를 사용해 MS MARCO 트리플렛으로 검색을 학습하지만, 같은 래퍼로 기존 검색 모델을 파인튜닝할 수도 있습니다. `query_expansion={"strategy": "min", "length": 32}`로 설정하면 짧은 쿼리를 최소 32개의 토큰 위치로 확장해 컨텍스트가 반영된 쿼리 벡터를 추가로 제공하며, 더 긴 쿼리는 학습 토큰 상한까지 원래 길이를 유지합니다.

`--baseline` 플래그를 사용하거나 사용하지 않고 학습 스크립트를 실행해 마트료시카 손실의 효과를 비교할 수 있습니다.

```bash
python -m examples.multi_vector_encoder.training.matryoshka.training_cached_contrastive --baseline
python -m examples.multi_vector_encoder.training.matryoshka.training_cached_contrastive
```

두 명령은 초기화, 데이터, 최적화 설정이 같으며 `--baseline`은 손실만 바꿉니다. 작은 MS MARCO NanoBEIR 평가가 따로 떼어 둔 검증 손실과 함께 전체 차원 검색과 32차원 검색을 추적하므로, 더 짧은 앞부분이 검색을 학습하고 있는지 확인하는 데 도움이 됩니다. 모델, 차원, 학습 설정은 스크립트에서 직접 바꿀 수 있으며, 손실을 비교할 때는 두 실행의 조건을 똑같이 유지하세요. 스크립트는 인코더를 `models/<run_name>/final`에 저장하고 `hf auth login` 자격 증명을 사용해 Hub 업로드를 시도합니다.

## 마트료시카 방식 절단 적용하기

Hub의 예제 모델이나 직접 저장한 인코더의 경로를 사용해, 쿼리와 문서를 인코딩할 때 임베딩 너비를 선택하세요.

```python
from sentence_transformers import MultiVectorEncoder

model = MultiVectorEncoder("tomaarsen/mve-ModernBERT-base-matryoshka")
query_embeddings = model.encode_query(["How can I make a retrieval index smaller?"], truncate_dim=32)
document_embeddings = model.encode_document(
    [
        "Matryoshka training preserves useful information in shorter prefixes of token embeddings.",
        "Paris is the capital of France.",
    ],
    truncate_dim=32,
)
print([embedding.shape for embedding in query_embeddings], [embedding.shape for embedding in document_embeddings])
# [torch.Size([32, 32])] [torch.Size([18, 32]), torch.Size([9, 32])]
scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[19.2205, 10.5936]], device='cuda:0')
```

`encode`, `encode_query` 또는 `encode_document`에 `truncate_dim=32`를 전달하면 각 토큰 임베딩의 처음 32개 좌표를 유지하고 그 결과 벡터를 다시 정규화합니다. 단위 길이 벡터를 자르면 일반적으로 길이가 바뀌고, 그러면 내적의 척도도 바뀌므로 이 정규화가 중요합니다. MaxSim이 서로 대응하는 좌표를 비교하도록 문서 인덱스와 들어오는 쿼리에 같은 너비를 사용하세요.

`MultiVectorEncoder`를 `truncate_dim=32`로 초기화해 기본적으로 그 너비를 사용할 수도 있습니다. encode 호출에 명시한 `truncate_dim`은 모델 기본값을 재정의하며, 모델을 저장하면 이후 불러올 때도 기본값이 유지됩니다.

## 평가 결과

[evaluate_matryoshka.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/matryoshka/evaluate_matryoshka.py)는 NanoBEIR 데이터세트 13개 전체에서 전체 임베딩을 96, 64, 32, 16차원과 비교합니다. 아무 다중 벡터 임베딩 모델에서나 실행하면 배포하려는 너비에서 품질이 얼마나 유지되는지 알 수 있으며, 모델과 사용 사례에 맞게 차원과 평가 설정을 수정할 수 있습니다. 예를 들어 다음과 같이 마트료시카 모델을 기준선과 비교할 수 있습니다.

```bash
python -m examples.multi_vector_encoder.training.matryoshka.evaluate_matryoshka tomaarsen/mve-ModernBERT-base-matryoshka
python -m examples.multi_vector_encoder.training.matryoshka.evaluate_matryoshka tomaarsen/mve-ModernBERT-base-matryoshka-baseline
```

아래 비교는 MS MARCO 트리플렛 30,000개로 시드 42를 사용해 같은 조건에서 학습한 최종 체크포인트를 사용합니다. 점수는 NanoBEIR 데이터세트 13개의 평균 nDCG@10(%)이며, 저장 공간은 수치 정밀도를 바꾸지 않고 다른 인덱스 구조를 제외한 상태로 측정했습니다.

| 차원 | 벡터 저장 공간 | 일반 모델 | 마트료시카 모델 | 향상(점) |
| --- | --- | --- | --- | --- |
| 128 | 100.0% | 48.45 | 48.95 | +0.50 |
| 96 | 75.0% | 47.00 | 47.69 | +0.68 |
| 64 | 50.0% | 45.46 | 47.11 | +1.66 |
| 32 | 25.0% | 37.38 | 43.44 | +6.06 |
| 16 | 12.5% | 18.76 | 28.48 | +9.71 |

<img src="../../../../../../sentence-transformers/docs/img/mve_matryoshka_results.png.webp" alt="Quality versus embedding storage" width="800">

32차원에서 마트료시카는 벡터 저장 공간의 4분의 1만 사용하면서 검색 성능을 37.38에서 43.44로 높입니다. 이는 모델의 전체 너비 nDCG@10의 88.7%를 유지하는 것으로, 기준선은 77.2%입니다. 각 유지율은 해당 모델 자체의 전체 너비 점수를 기준으로 측정했습니다. 학습은 128, 64, 32차원을 다루었으며, 16차원과 96차원의 평가는 명시적으로 학습하지 않은 너비로 모델이 얼마나 잘 일반화하는지 보여 줍니다.

## 압축 기법 결합하기

인덱스를 더 작게 만들려면 다음 순서로 옵션을 고려하세요.

1. [Fast-PLAID](https://github.com/lightonai/fast-plaid) 등을 사용한 4비트, 2비트 또는 1비트 양자화.
2. 문서 벡터의 수를 줄이는 [토큰 풀링](../token_pooling/README.md). 선택적으로 풀링 인식 파인튜닝을 함께 사용합니다.
3. 각 벡터의 차원을 줄이는 마트료시카 절단. 선택적으로 파인튜닝을 함께 사용합니다.

차원이 128보다 훨씬 큰 모델에서는 마트료시카 절단과 파인튜닝을 더 먼저 고려하세요. `MultiVectorMatryoshkaLoss`를 `MultiVectorTokenPoolingLoss`로 감싸면 인코더 임베딩을 재사용하면서 더 작은 차원과 더 적은 벡터를 모두 대상으로 학습할 수 있습니다. 최종 조합은 사용하는 검색 엔진과 말뭉치에서 평가하세요.

## 참고 자료

- [마트료시카 표현 학습](https://huggingface.co/papers/2205.13147)
- [MultiVectorMatryoshkaLoss API](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectormatryoshkaloss)

## 함께 보기

- [토큰 풀링](../token_pooling/README.md)
- [밀집 마트료시카 임베딩](../../../sentence_transformer/training/matryoshka/README.md)
- [Fast-PLAID](https://github.com/lightonai/fast-plaid)
