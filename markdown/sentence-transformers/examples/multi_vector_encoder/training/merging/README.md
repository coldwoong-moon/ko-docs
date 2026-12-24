<!-- 원문: https://www.sbert.net/examples/multi_vector_encoder/training/merging/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 병합

모델 병합은 추가 학습 없이 호환되는 모델들의 가중치를 하나의 모델로 결합합니다. 공통 베이스 모델을 파인튜닝한 모델이 여러 개 있고 그 능력을 결합하고 싶을 때나, 모델과 이를 더 파인튜닝한 체크포인트 사이를 보간하고 싶을 때 유용할 수 있습니다.

Sentence Transformers는 [mergekit](https://github.com/arcee-ai/mergekit)의 인메모리 API를 사용해 가중치를 병합합니다. 결과는 입력과 아키텍처가 같으며, 다른 Multi-Vector Encoder와 똑같이 사용하고 학습하고 저장할 수 있습니다.

병합하면 일부 작업은 좋아지지만 다른 작업은 나빠질 수 있습니다. 병합 방법을 선택하기 전에, 관심 있는 작업에서 개별 입력과 병합된 모델을 평가하세요.

## 설치

`mergekit>=0.1.5`가 포함된 `merge` 추가 의존성을 설치하세요.

```bash
pip install "sentence-transformers[merge]"
```

## 두 LateOn 모델 병합하기

LateOn과 LateOn-regularized는 호환되는 아키텍처, 토크나이저, 쿼리/문서 길이 설정을 공유합니다.

```python
from sentence_transformers import MultiVectorEncoder

merged = MultiVectorEncoder.merge(
    models=["lightonai/LateOn", "lightonai/LateOn-regularized"],
    method="linear",
    parameters={"weight": [0.6, 0.4]},
)
merged.save_pretrained("merged-lateon")

queries = merged.encode_query(["What is model merging?"])
documents = merged.encode_document(["Model merging combines fine-tuned weights."])
print(merged.similarity(queries, documents))
```

실행 가능한 스크립트는 [model_merging.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/multi_vector_encoder/training/merging/model_merging.py)를 참고하세요.

## 병합 방법 선택하기

`method`로 mergekit 방법을 선택하고 `parameters`로 옵션을 전달합니다. 설명, 매개변수, 기본값은 [mergekit의 방법 문서](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md)를 참고하세요.

기준선으로 `linear`부터 시작하세요. 모델이 두 개이면 `slerp`를, 호환되는 공통 베이스 체크포인트가 있으면 `ties`, `dare_linear`, `dare_ties`를 비교해 볼 수도 있습니다. 매개변수와 베이스 모델을 전달하는 방법은 [공통 모델 병합 가이드](../../../sentence_transformer/training/merging/README.md#choosing-a-merge-method)에 나와 있습니다.

지원되는 방법 이름, 인수, 반환 값은 [`MultiVectorEncoder.merge`](https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.merge)를 참고하세요.


## 입력 선택과 평가

트랜스포머 가중치가 일치하는 것만으로는 충분하지 않습니다. 투영 레이어, 토크나이저, 그리고 쿼리/문서 길이와 쿼리 확장 설정을 포함한 모듈 설정도 호환되어야 합니다. 토큰 임베딩 차원이 다른 모델은 이 API로 병합할 수 없습니다.

출력은 첫 번째 입력에서 설정, 프롬프트, 프로세서를 물려받습니다. 같은 쿼리 및 문서 처리 설정을 사용해 대표성 있는 검색 데이터에서 개별 모델과 병합 모델을 비교하세요.

병합은 기본적으로 CPU에서 float32로 실행되며 입력과 결과를 메모리에 유지합니다. 자세한 내용은 [메모리와 정밀도](../../../sentence_transformer/training/merging/README.md#memory-and-precision)를 참고하세요.

## NanoBEIR 결과

아래 평가에서는 첫 예제의 LateOn을 GLInt로 바꾸고 50/50 선형 병합을 사용합니다. 표에는 [NanoBEIR](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en) 데이터세트 13개가 모두 있습니다. 점수는 nDCG@10에 100을 곱한 값이며 데이터세트 전체에서 같은 비중으로 평균했습니다. 세 모델 모두 같은 프롬프트와 길이 한도를 사용했습니다. 쿼리는 32토큰, 문서는 8192토큰이며, 부모 모델들의 문서 한도를 300토큰에서 늘린 것입니다.

| 모델 | 데이터세트 13개 전체 | MS MARCO | 다른 데이터세트 12개 |
| --- | ---: | ---: | ---: |
| [GLInt](https://huggingface.co/chungimungi/GLInt) | 69.96 | 72.85 | 69.71 |
| [LateOn-regularized](https://huggingface.co/lightonai/LateOn-regularized) | 69.79 | 70.78 | 69.71 |
| [50/50 병합](https://huggingface.co/multi-vector-encoder/merged-GLInt-LateOn) | **70.61** | **73.62** | **70.36** |

병합 모델은 평균적으로 GLInt보다 0.66점 높았고, 데이터세트 13개 중 5개에서 두 부모 모델보다 모두 뛰어났습니다. SciDocs와 SciFact에서는 두 부모 모델보다 점수가 낮았습니다.

### 공개된 병합 모델 사용하기

`MultiVectorEncoder`로 [multi-vector-encoder/merged-GLInt-LateOn](https://huggingface.co/multi-vector-encoder/merged-GLInt-LateOn)을 직접 불러오세요.

```python
from sentence_transformers import MultiVectorEncoder

merged = MultiVectorEncoder("multi-vector-encoder/merged-GLInt-LateOn")
```

[모델 카드](https://huggingface.co/multi-vector-encoder/merged-GLInt-LateOn#evaluation)에는 데이터세트별 결과와 모델 생성 스크립트가 있습니다. 스크립트는 병합하기 전에 부모 모델들의 특수 토큰 설정을 맞추고 문서 한도를 8192토큰으로 설정합니다.

## 병합 모델 평가하기

일치하는 프롬프트, 길이 한도, 쿼리 확장 설정을 사용해 각 부모 모델과 병합된 모델에서 같은 평가기를 실행하세요. 기본 `MultiVectorNanoBEIREvaluator`는 NanoBEIR 데이터세트 13개를 모두 다룹니다.

```python
from sentence_transformers.multi_vector_encoder.evaluation import MultiVectorNanoBEIREvaluator

evaluator = MultiVectorNanoBEIREvaluator(batch_size=4, corpus_chunk_size=128)
results = evaluator(merged)
print(results[evaluator.primary_metric])
```

## 다른 모델 유형

네 가지 모델 유형 모두에서 같은 API를 사용할 수 있습니다.

- [Sentence Transformer 병합](../../../sentence_transformer/training/merging/README.md): 밀집 임베딩 예제와 NanoBEIR 결과가 있습니다.
- [Cross Encoder 병합](../../../cross_encoder/training/merging/README.md): 분류 헤드를 포함합니다.
- [Sparse Encoder 병합](../../../sparse_encoder/training/merging/README.md): SPLADE 예제와 NanoBEIR 결과가 있습니다.
