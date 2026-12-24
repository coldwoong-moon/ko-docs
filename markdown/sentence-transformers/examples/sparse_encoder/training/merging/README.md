<!-- 원문: https://www.sbert.net/examples/sparse_encoder/training/merging/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 병합

모델 병합은 추가 학습 없이 호환되는 모델들의 가중치를 하나의 모델로 결합합니다. 공통 베이스 모델을 파인튜닝한 모델이 여러 개 있고 그 능력을 결합하고 싶을 때나, 모델과 이를 더 파인튜닝한 체크포인트 사이를 보간하고 싶을 때 유용할 수 있습니다.

Sentence Transformers는 [mergekit](https://github.com/arcee-ai/mergekit)의 인메모리 API를 사용해 가중치를 병합합니다. 결과는 입력과 아키텍처가 같으며, 다른 Sparse Encoder와 똑같이 사용하고 학습하고 저장할 수 있습니다.

병합하면 일부 작업은 좋아지지만 다른 작업은 나빠질 수 있습니다. 병합 방법을 선택하기 전에, 관심 있는 작업에서 개별 입력과 병합된 모델을 평가하세요.

## 설치

`mergekit>=0.1.5`가 포함된 `merge` 추가 의존성을 설치하세요.

```bash
pip install "sentence-transformers[merge]"
```

## 두 SPLADE 모델 병합하기

앙상블로 증류한 SPLADE co-condenser 모델과 자기 증류한 SPLADE co-condenser 모델은 호환되는 아키텍처와 토크나이저를 공유합니다.

```python
from sentence_transformers import SparseEncoder

merged = SparseEncoder.merge(
    models=[
        "naver/splade-cocondenser-ensembledistil",
        "naver/splade-cocondenser-selfdistil",
    ],
    method="linear",
    parameters={"weight": [0.5, 0.5]},
)
merged.save_pretrained("merged-splade-linear")

queries = merged.encode_query(["What is model merging?"])
documents = merged.encode_document(["Model merging combines compatible model weights."])
print(merged.similarity(queries, documents))
```

실행 가능한 스크립트는 [model_merging.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sparse_encoder/training/merging/model_merging.py)를 참고하세요.

## 병합 방법 선택하기

`method`로 mergekit 방법을 선택하고 `parameters`로 옵션을 전달합니다. 설명, 매개변수, 기본값은 [mergekit의 방법 문서](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md)를 참고하세요.

기준선으로 `linear`부터 시작하세요. 모델이 두 개이면 `slerp`를, 호환되는 공통 베이스 체크포인트가 있으면 `ties`, `dare_linear`, `dare_ties`를 비교해 볼 수도 있습니다. 이런 [작업 벡터 방법](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md#task-vector-methods)에서 위의 co-condenser 모델들은 `Luyu/co-condenser-marco`를 공통 사전 학습 베이스로 사용할 수 있습니다. 매개변수와 베이스 모델을 전달하는 방법은 [공통 모델 병합 가이드](../../../sentence_transformer/training/merging/README.md#choosing-a-merge-method)에 나와 있습니다.

지원되는 방법 이름, 인수, 반환 값은 [`SparseEncoder.merge`](https://www.sbert.net/docs/package_reference/sparse_encoder/model.html#sentence_transformers.sparse_encoder.model.SparseEncoder.merge)를 참고하세요.


## 호환되는 입력

어휘 ID, 모델 아키텍처, 풀링 설정이 호환되어야 합니다. 결과는 첫 번째 입력의 풀링 설정과 토크나이저를 유지합니다.

병합은 기본적으로 CPU에서 float32로 실행되며 입력과 결과를 메모리에 유지합니다. 자세한 내용은 [메모리와 정밀도](../../../sentence_transformer/training/merging/README.md#memory-and-precision)를 참고하세요.

## NanoBEIR 결과

아래 평가에서는 위의 co-condenser 예제를 바탕으로 SPLADE-v3를 각 모델과 50/50 선형 병합으로 결합합니다. 표는 [NanoBEIR](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en) 데이터세트 13개 전체에서 부모 모델 세 개와 병합 모델 두 개를 비교합니다. 점수는 nDCG@10에 100을 곱한 값이며 데이터세트 전체에서 같은 비중으로 평균했습니다.

| 모델 | 데이터세트 13개 전체 | MS MARCO | 다른 데이터세트 12개 |
| --- | ---: | ---: | ---: |
| [EnsembleDistil](https://huggingface.co/naver/splade-cocondenser-ensembledistil) | 62.18 | 67.80 | 61.71 |
| [SelfDistil](https://huggingface.co/naver/splade-cocondenser-selfdistil) | 62.70 | 65.92 | 62.43 |
| [SPLADE-v3](https://huggingface.co/naver/splade-v3) | 63.36 | **70.01** | 62.81 |
| SPLADE-v3 + EnsembleDistil | 63.84 | 69.69 | 63.35 |
| [SPLADE-v3 + SelfDistil](https://huggingface.co/sparse-encoder/merged-SPLADE-v3-selfdistil) | **64.01** | 67.46 | **63.72** |

SPLADE-v3 + SelfDistil 병합은 평균적으로 SPLADE-v3보다 0.65점 높았고, 데이터세트 13개 중 8개에서 두 부모 모델보다 모두 뛰어났습니다. MS MARCO 점수는 2.55점 떨어졌습니다. SPLADE-v3 + EnsembleDistil 병합은 평균 향상 폭이 더 작았지만 MS MARCO 손실도 더 작았습니다.

### 공개된 병합 모델 사용하기

SPLADE-v3 + SelfDistil 체크포인트는 [sparse-encoder/merged-SPLADE-v3-selfdistil](https://huggingface.co/sparse-encoder/merged-SPLADE-v3-selfdistil)로 제공됩니다. `SparseEncoder`로 직접 불러오세요.

```python
from sentence_transformers import SparseEncoder

merged = SparseEncoder("sparse-encoder/merged-SPLADE-v3-selfdistil")
```

[모델 카드](https://huggingface.co/sparse-encoder/merged-SPLADE-v3-selfdistil#evaluation)에는 데이터세트별 결과와 모델 생성 스크립트가 있습니다. 50/50 병합을 직접 재현하려면 다음과 같이 하세요.

```python
merged = SparseEncoder.merge(
    ["naver/splade-v3", "naver/splade-cocondenser-selfdistil"],
    method="linear",
    parameters={"weight": [0.5, 0.5]},
)
merged.save_pretrained("merged-SPLADE-v3-selfdistil")
```

## 병합 모델 평가하기

일치하는 프롬프트와 입력 한도를 사용해 각 부모 모델과 병합된 모델에서 같은 평가기를 실행하세요. 기본 `SparseNanoBEIREvaluator`는 NanoBEIR 데이터세트 13개를 모두 다룹니다.

```python
from sentence_transformers.sparse_encoder.evaluation import SparseNanoBEIREvaluator

evaluator = SparseNanoBEIREvaluator(batch_size=8)
results = evaluator(merged)
print(results[evaluator.primary_metric])
```

희소성과 검색 비용도 비교하세요. 병합하면 활성 어휘 차원의 수가 달라질 수 있으므로, 검색 품질이 좋아지더라도 인덱스 크기와 검색 속도에 영향을 줄 수 있습니다.

## 다른 모델 유형

네 가지 모델 유형 모두에서 같은 API를 사용할 수 있습니다.

- [Sentence Transformer 병합](../../../sentence_transformer/training/merging/README.md): 밀집 임베딩 예제와 NanoBEIR 결과가 있습니다.
- [Cross Encoder 병합](../../../cross_encoder/training/merging/README.md): 분류 헤드를 포함합니다.
- [Multi-Vector Encoder 병합](../../../multi_vector_encoder/training/merging/README.md): 토큰 투영 레이어를 포함합니다.
