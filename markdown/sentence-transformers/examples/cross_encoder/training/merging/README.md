<!-- 원문: https://www.sbert.net/examples/cross_encoder/training/merging/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 병합

모델 병합은 추가 학습 없이 호환되는 모델들의 가중치를 하나의 모델로 결합합니다. 공통 베이스 모델을 파인튜닝한 모델이 여러 개 있고 그 능력을 결합하고 싶을 때나, 모델과 이를 더 파인튜닝한 체크포인트 사이를 보간하고 싶을 때 유용할 수 있습니다.

Sentence Transformers는 [mergekit](https://github.com/arcee-ai/mergekit)의 인메모리 API를 사용해 가중치를 병합합니다. 결과는 입력과 아키텍처가 같으며, 다른 Cross Encoder와 똑같이 사용하고 학습하고 저장할 수 있습니다.

병합하면 일부 작업은 좋아지지만 다른 작업은 나빠질 수 있습니다. 병합 방법을 선택하기 전에, 관심 있는 작업에서 개별 입력과 병합된 모델을 평가하세요.

## 설치

`mergekit>=0.1.5`가 포함된 `merge` 추가 의존성을 설치하세요.

```bash
pip install "sentence-transformers[merge]"
```

## 두 리랭커 병합하기

이 예제는 BGE의 다국어 리랭커와 이를 한국어로 파인튜닝한 모델을 같은 가중치로 결합합니다.

```python
from sentence_transformers import CrossEncoder

merged = CrossEncoder.merge(
    models=[
        "BAAI/bge-reranker-v2-m3",
        "dragonkue/bge-reranker-v2-m3-ko",
    ],
    method="linear",
    parameters={"weight": [0.5, 0.5]},
)
merged.save_pretrained("merged-reranker-linear")

scores = merged.predict([
    ("What is model merging?", "Combining the weights of compatible models."),
    ("What is model merging?", "Pizza is great with cheese."),
])
print(scores)
```

실행 가능한 스크립트는 [model_merging.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/cross_encoder/training/merging/model_merging.py)를 참고하세요.

## 병합 방법 선택하기

`method`로 mergekit 방법을 선택하고 `parameters`로 옵션을 전달합니다. 설명, 매개변수, 기본값은 [mergekit의 방법 문서](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md)를 참고하세요.

기준선으로 `linear`부터 시작하세요. 모델이 두 개이면 `slerp`를, 호환되는 공통 베이스 체크포인트가 있으면 `ties`, `dare_linear`, `dare_ties`를 비교해 볼 수도 있습니다. 매개변수와 베이스 모델을 전달하는 방법은 [공통 모델 병합 가이드](../../../sentence_transformer/training/merging/README.md#choosing-a-merge-method)에 나와 있습니다.

지원되는 방법 이름, 인수, 반환 값은 [`CrossEncoder.merge`](https://www.sbert.net/docs/package_reference/cross_encoder/model.html#sentence_transformers.cross_encoder.model.CrossEncoder.merge)를 참고하세요.


## 입력 선택과 평가

모델들은 아키텍처, 토크나이저, 모듈 설정, 분류 헤드가 호환되어야 합니다. 분류 작업에서는 출력 레이블의 의미와 순서가 같아야 합니다. 같은 리랭커를 파인튜닝한 모델들이 좋은 출발점입니다.

출력은 첫 번째 입력에서 설정과 전처리를 물려받습니다. 지원하려는 언어를 포함해 대표성 있는 재순위화 데이터에서 두 부모 모델과 병합된 모델을 비교하세요. 특정 언어로 파인튜닝한 모델과 병합하면 한 언어의 성능은 좋아지지만 다른 언어의 성능은 떨어질 수 있습니다.

병합은 기본적으로 CPU에서 float32로 실행되며 입력 모델과 결과를 메모리에 유지합니다. 자세한 내용은 [메모리와 정밀도](../../../sentence_transformer/training/merging/README.md#memory-and-precision)를 참고하세요.

## NanoBEIR 결과

아래 평가에는 한국어 파인튜닝 예제와 다른 쌍, 즉 50/50 선형 병합으로 결합한 BGE-reranker-large와 BGE-reranker-v2-m3를 사용합니다. 표에는 `CrossEncoderNanoBEIREvaluator`가 사용하는 데이터세트 11개가 있습니다. ArguAna와 Touche2020은 제외됩니다. 각 모델은 쿼리-문서 쌍당 512토큰 한도로, 같은 BM25 상위 100개 후보와 모든 관련 문서를 재순위화했습니다. 점수는 nDCG@10에 100을 곱한 값이며 데이터세트 전체에서 같은 비중으로 평균했습니다.

| 모델 | 데이터세트 11개 전체 | MS MARCO | 다른 데이터세트 10개 |
| --- | ---: | ---: | ---: |
| [BGE-reranker-large](https://huggingface.co/BAAI/bge-reranker-large) | 67.05 | **70.83** | 66.67 |
| [BGE-reranker-v2-m3](https://huggingface.co/BAAI/bge-reranker-v2-m3) | 69.29 | 68.67 | 69.35 |
| [50/50 병합](https://huggingface.co/cross-encoder/merged-bge-reranker-large) | **69.81** | 70.28 | **69.76** |

병합 모델은 평균적으로 BGE-reranker-v2-m3보다 0.52점 높았지만 Quora에서는 4.24점 낮았습니다. 후보를 선택한 뒤에 평가한 데이터세트 7개에서는 더 강한 부모 모델의 평균보다 겨우 0.08점 높았습니다.

### 공개된 병합 모델 사용하기

`CrossEncoder`로 [cross-encoder/merged-bge-reranker-large](https://huggingface.co/cross-encoder/merged-bge-reranker-large)를 직접 불러오세요.

```python
from sentence_transformers import CrossEncoder

merged = CrossEncoder("cross-encoder/merged-bge-reranker-large")
```

[모델 카드](https://huggingface.co/cross-encoder/merged-bge-reranker-large#evaluation)에는 데이터세트별 결과와 모델 생성 스크립트가 있습니다. 이 쌍을 병합하려면 먼저 M3의 위치 임베딩을 BGE-reranker-large에 맞게 잘라야 합니다. 공개된 병합 모델은 512토큰 입력을 지원하며, M3의 원래 한도는 8192토큰입니다.

## 병합 모델 평가하기

일치하는 입력 한도를 사용해 각 부모 모델과 병합된 모델에서 같은 평가기를 실행하세요. 기본 `CrossEncoderNanoBEIREvaluator`는 위에서 설명한 데이터세트 11개 프로토콜을 사용합니다.

```python
from sentence_transformers.cross_encoder.evaluation import CrossEncoderNanoBEIREvaluator

evaluator = CrossEncoderNanoBEIREvaluator(rerank_k=100, batch_size=16)
results = evaluator(merged)
print(results[evaluator.primary_metric])
```

## 다른 모델 유형

네 가지 모델 유형 모두에서 같은 API를 사용할 수 있습니다.

- [Sentence Transformer 병합](../../../sentence_transformer/training/merging/README.md): 밀집 임베딩 예제와 NanoBEIR 결과가 있습니다.
- [Sparse Encoder 병합](../../../sparse_encoder/training/merging/README.md): SPLADE 예제와 NanoBEIR 결과가 있습니다.
- [Multi-Vector Encoder 병합](../../../multi_vector_encoder/training/merging/README.md): 토큰 투영 레이어를 포함합니다.
