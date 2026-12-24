<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/token_pooling/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 토큰 풀링 인식 학습

토큰 풀링은 비슷한 토큰 벡터를 병합해 다중 벡터 검색 인덱스를 더 작게 만듭니다. 풀링 인식 학습은 이 벡터들이 병합될 때 유용한 정보를 보존하도록 인코더를 가르쳐, 압축된 표현이 검색에 계속 효과적이도록 돕습니다.

방법과 실험에 관한 더 자세한 설명은 [토큰 풀링 인식 학습 블로그 글](https://huggingface.co/blog/token-pooling)을 참고하세요.

## 토큰 풀링

`HierarchicalTokenPooling`은 Ward 클러스터링으로 비슷한 토큰 임베딩을 묶고 각 군집을 정규화된 평균으로 대체합니다. 각 벡터의 차원을 줄이는 [마트료시카 절단](../matryoshka/README.md)과 달리 풀링은 벡터의 수를 줄입니다. 기본적으로 쿼리는 풀링하지 않습니다. 인코더는 여전히 전체 백본을 실행하며, 저장하고 점수를 계산할 문서 벡터가 줄어드는 데서 절감 효과가 나옵니다.

### 풀링 예산 선택하기

`HierarchicalTokenPooling`은 세 가지 제어 방법을 제공합니다.

| 제어 | 효과 | 사용할 때 |
| --- | --- | --- |
| `max_tokens=16` | 보호된 토큰을 포함해 최대 16개의 벡터를 유지합니다.<br>더 짧은 문서는 기존 벡터를 유지합니다. | 문서별 상한이 필요할 때. |
| `pool_factor=4` | 각 문서 벡터의 약 4분의 1을<br>유지합니다. | 문서 길이에 비례하는<br>압축이 필요할 때. |
| `distance_threshold` | 공통 Ward 거리 임계값까지 병합합니다.<br>벡터 수는 임베딩의 기하 구조에 따라 달라집니다. | 적응형 압축이 필요할 때.<br>평균 벡터 예산에 맞게 보정하세요. |

한 번에 하나의 제어 방법만 설정하세요. 기본적으로 첫 번째 토큰은 병합되지 않도록 보호되며, 모든 출력 벡터는 정규화됩니다. 짧은 문서 때문에 평균 벡터 수가 고정 상한보다 낮아질 수 있습니다.

### 적응형 풀링 보정하기

적응형 풀링은 임베딩의 기하 구조에 따라 벡터를 배분하며, 풀링 인식 학습 없이도 유용할 수 있습니다. 거리 임계값을 직접 고르는 대신, `calibration_documents`에 있는 대표 샘플을 사용해 목표 평균 벡터 수에 맞게 보정하세요.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("lightonai/LateOn")
calibration_embeddings = model.encode_document(calibration_documents)
threshold = HierarchicalTokenPooling.calibrate_distance_threshold(calibration_embeddings, target_tokens=16)
pooling = HierarchicalTokenPooling(distance_threshold=threshold)

# Apply pooling, targeting an average of 16 vectors per document
document_embeddings = model.encode_document(documents_to_index, token_pooling=pooling)
```

보정에는 문서 임베딩만 필요합니다. 개별 문서의 벡터는 16개보다 많거나 적을 수 있으며, 다른 말뭉치에서는 평균이 달라질 수 있습니다. 목표에 압축이 필요하지 않으면 보정은 `None`을 반환합니다.

??? note "고정 상한의 저장량과 맞추기"

    공정하게 비교하려면 최댓값보다 낮을 수 있는, 고정 상한의 실제 평균 개수를 목표로 하세요.

    ```python
    fixed_embeddings = HierarchicalTokenPooling(max_tokens=16).pool(calibration_embeddings)
    target_tokens = sum(map(len, fixed_embeddings)) / len(fixed_embeddings)
    threshold = HierarchicalTokenPooling.calibrate_distance_threshold(calibration_embeddings, target_tokens=target_tokens)
    pooling = HierarchicalTokenPooling(distance_threshold=threshold)
    ```

    아래의 보정된 결과는 상한 64, 32, 16에서 각 말뭉치의 평균 개수와 일치합니다.


## 학습

[training_cached_contrastive.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/token_pooling/training_cached_contrastive.py)는 일반 검색 손실과 각 문서 벡터의 약 4분의 1을 사용하는 손실을 평균합니다.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.losses import (
    CachedMultiVectorMultipleNegativesRankingLoss,
    MultiVectorTokenPoolingLoss,
)
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("answerdotai/ModernBERT-base")
pooling = HierarchicalTokenPooling(pool_factor=4)
loss = CachedMultiVectorMultipleNegativesRankingLoss(model, mini_batch_size=64)
loss = MultiVectorTokenPoolingLoss(
    model,
    loss,
    token_poolings=[None, pooling],
    weights=[0.5, 0.5],
)
```

`CachedMultiVectorMultipleNegativesRankingLoss`는 각 쿼리가 관련 문서의 점수를 네거티브보다 높게 매기도록 가르칩니다. 그레이디언트 캐싱은 각 쿼리를 학습 예 256개 전체의 문서와 비교하면서 한 번에 입력 64개를 처리합니다.

[`MultiVectorTokenPoolingLoss`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectortokenpoolingloss)는 이 목표를 `token_poolings`의 각 항목에 적용합니다. 여기서 `None`은 원래 임베딩을 사용하고 `pooling`은 계수 4 변형을 제공합니다. 가중치로 두 손실을 평균합니다. 변형들은 인코더의 임베딩을 재사용하므로, 풀러마다 별도의 인코더 패스 없이 클러스터링과 점수 계산 작업만 추가됩니다.

입력 임베딩을 통한 그레이디언트를 보존한다면 사용자 지정 `BaseTokenPooling` 구현을 사용할 수 있습니다. `HierarchicalTokenPooling`은 스트레이트 스루 추정기를 사용해 Ward의 이산적인 할당을 미분하지 않고 군집 구성원에게 그레이디언트를 되돌려 보냅니다.

호환되는 `kernels` 패키지가 설치되어 있으면 학습 및 평가 스크립트가 커널을 자동으로 활성화합니다. 지원되는 하드웨어에서 MaxSim 점수 계산과 Ward 클러스터링을 가속하려면 `pip install "sentence-transformers[kernels]"`로 선택적 의존성을 설치하세요. 특히 [Ward 클러스터링 커널](https://huggingface.co/kernels/sentence-transformers/ward-clustering)은 속도를 크게 높일 수 있습니다.

스크립트는 새로운 128차원 투영을 갖춘 `answerdotai/ModernBERT-base`에서 시작합니다. 짧은 쿼리는 컨텍스트가 반영된 쿼리 벡터를 추가로 제공하도록 최소 32개의 토큰 위치로 확장됩니다. 기존 검색 모델을 파인튜닝하거나 계수 4 풀러를 배포 설정으로 바꿀 수도 있습니다.

조건을 맞춰 비교하려면 두 변형을 모두 실행하세요.

```bash
python -m examples.multi_vector_encoder.training.token_pooling.training_cached_contrastive --baseline
python -m examples.multi_vector_encoder.training.token_pooling.training_cached_contrastive
```

`--baseline`은 손실만 바꾸고 초기화, 데이터, 최적화 설정은 똑같이 유지합니다. 학습 중에 MS MARCO NanoBEIR 평가가 검증 손실과 함께 풀링하지 않은 검색과 계수 4 검색을 추적합니다. 구성을 바꾸려면 스크립트를 수정하세요. 스크립트는 최종 인코더를 저장하고 `hf auth login` 자격 증명을 사용해 Hub 업로드를 시도합니다.

## 학습된 모델 사용하기

문서를 인코딩할 때 풀러를 전달하세요.

```python
from sentence_transformers import MultiVectorEncoder
from sentence_transformers.multi_vector_encoder.modules import HierarchicalTokenPooling

model = MultiVectorEncoder("tomaarsen/mve-ModernBERT-base-token-pooling")
pooling = HierarchicalTokenPooling(pool_factor=4)

queries = ["Which planet is known as the Red Planet?"]
documents = [
    "Venus is often called Earth's twin because of its similar size and proximity.",
    "Mars, known for its reddish appearance, is often referred to as the Red Planet.",
    "Jupiter, the largest planet in our solar system, has a prominent red spot.",
]

query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents, token_pooling=pooling)

print([len(embedding) for embedding in document_embeddings])
# [5, 6, 5]
print(model.similarity(query_embeddings, document_embeddings))
# tensor([[16.0037, 25.9879, 22.8159]], device='cuda:0')

# For comparison, the same model without token pooling:
# [18, 21, 19]
# tensor([[16.6115, 27.6060, 24.1766]], device='cuda:0')
```

풀링하면 순위를 유지하면서 전체 벡터가 58개에서 16개로 줄어듭니다. Mars의 점수가 가장 높고 Jupiter와 Venus가 그 뒤를 잇습니다. 쿼리 임베딩은 변하지 않습니다.

추론할 때 풀링 설정을 바꿀 수 있습니다. 반복해서 사용하려면 `MultiVectorEncoder` 생성자에 `token_pooling=pooling`을 전달해 런타임 기본값으로 만드세요. 풀러의 `tasks`가 어떤 입력을 압축할지 제어합니다.

## 평가 결과

[evaluate_token_pooling.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/token_pooling/evaluate_token_pooling.py)는 풀링하지 않은 검색, 벡터 상한 64, 32, 16, 8, 4, 풀링 계수 2~6을 사용해 NanoBEIR 데이터세트 13개 전체에서 아무 다중 벡터 모델이나 평가합니다. 설정을 수정해 배포 예산에 맞는 값을 찾아보세요.

```bash
python -m examples.multi_vector_encoder.training.token_pooling.evaluate_token_pooling tomaarsen/mve-ModernBERT-base-token-pooling
python -m examples.multi_vector_encoder.training.token_pooling.evaluate_token_pooling tomaarsen/mve-ModernBERT-base-token-pooling-baseline
```

아래 두 모델은 같은 MS MARCO 트리플렛 120,000개로 시드 42를 사용해 학습했으며, 손실만 다릅니다. 점수는 FP32 추론으로 얻은 평균 nDCG@10(%)입니다. 평균 벡터 수는 차원과 정밀도를 바꾸지 않은 상태에서 평가 말뭉치 전체의 문서 벡터 평균 개수입니다.

| 추론 시 풀링 | 평균 벡터 수 | 일반 모델 | 풀링 인식 모델 | 향상(점) |
| --- | ---: | ---: | ---: | ---: |
| 풀링 안 함 | 193.22 | 51.84 | 52.39 | +0.55 |
| `pool_factor=2` | 96.86 | 50.10 | 51.74 | +1.64 |
| `pool_factor=3` | 64.74 | 49.70 | 51.45 | +1.76 |
| `pool_factor=4` | 48.68 | 49.03 | 51.23 | +2.20 |
| `pool_factor=5` | 39.04 | 48.13 | 50.28 | +2.15 |
| `pool_factor=6` | 32.62 | 47.07 | 49.85 | +2.78 |
| `max_tokens=64` | 54.76 | 49.27 | 50.89 | +1.63 |
| `max_tokens=32` | 29.58 | 48.25 | 50.12 | +1.87 |
| `max_tokens=16` | 15.60 | 46.61 | 49.26 | +2.65 |
| `max_tokens=8` | 7.99 | 43.12 | 46.61 | +3.48 |
| `max_tokens=4` | 4.00 | 37.22 | 43.00 | +5.78 |
| `distance_threshold`(보정됨) | 54.76 | 50.10 | 51.24 | +1.14 |
| `distance_threshold`(보정됨) | 29.58 | 48.38 | 50.96 | +2.58 |
| `distance_threshold`(보정됨) | 15.60 | 47.23 | 49.63 | +2.41 |

<img src="../../../../../../sentence-transformers/docs/img/mve_token_pooling_results.png.webp" alt="Ordinary versus pooling-aware training with proportional token pooling" width="800">

학습에 사용한 `pool_factor=4`에서 풀링 인식 학습은 풀링하지 않은 검색에 비해 문서 벡터를 4분의 1로 줄이면서 nDCG@10을 49.03에서 51.23으로 높입니다. 각 모델 자체의 풀링하지 않은 평균 nDCG@10을 기준으로 측정한 점수 유지율은 94.6%에서 97.8%로 올라갑니다.

향상 효과는 다른 설정에도 이어집니다. 문서당 벡터 29.58개의 적응형 풀링은 벡터를 84.7% 적게 저장하면서 풀링 인식 모델의 풀링하지 않은 점수의 97.3%를 유지합니다. 보정된 각 임계값은 말뭉치 전체에서 공유되며, 해당하는 고정 상한의 평균 저장량과 일치합니다.

`MultiVectorTokenPoolingLoss` 손실 래퍼는 어떤 다중 벡터 손실이든 감쌀 수 있으므로, 이 모델들은 더 강력한 학습 레시피를 적용할 여지가 있는 예시용 모델입니다.

## 압축 기법 결합하기

인덱스를 더 작게 만들려면 다음 순서로 옵션을 고려하세요.

1. [Fast-PLAID](https://github.com/lightonai/fast-plaid) 등을 사용한 4비트, 2비트 또는 1비트 양자화.
2. 토큰 풀링. 선택적으로 풀링 인식 파인튜닝을 함께 사용합니다.
3. 각 벡터의 차원을 줄이는 [마트료시카 토큰 임베딩](../matryoshka/README.md). 선택적으로 파인튜닝을 함께 사용합니다.

차원이 128보다 큰 모델에서는 마트료시카 절단과 파인튜닝을 더 먼저 고려하세요. `MultiVectorMatryoshkaLoss`를 `MultiVectorTokenPoolingLoss`로 감싸면 인코더 임베딩을 재사용하면서 더 작은 차원과 더 적은 벡터를 모두 대상으로 학습할 수 있습니다. 최종 조합은 반드시 사용하는 검색 엔진과 말뭉치에서 평가하세요.

## 참고 자료

- [Learn to Pool](https://stefan-jo.github.io/learn-to-pool)
- [LightOn의 풀링 정규화 연구](https://huggingface.co/blog/lightonai/lateon-hpool-regularization)
- [MultiVectorTokenPoolingLoss API](https://www.sbert.net/docs/package_reference/multi_vector_encoder/losses.html#multivectortokenpoolingloss)

## 함께 보기

- [마트료시카 학습](../matryoshka/README.md)
- [Fast-PLAID(인덱스 양자화)](https://github.com/lightonai/fast-plaid)
