<!-- 원문: https://www.sbert.net/examples/sentence_transformer/training/merging/README.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 병합

모델 병합은 추가 학습 없이 호환되는 모델들의 가중치를 하나의 모델로 결합합니다. 공통 베이스 모델을 파인튜닝한 모델이 여러 개 있고 그 능력을 결합하고 싶을 때나, 모델과 이를 더 파인튜닝한 체크포인트 사이를 보간하고 싶을 때 유용할 수 있습니다.

Sentence Transformers는 [mergekit](https://github.com/arcee-ai/mergekit)의 인메모리 API를 사용해 가중치를 병합합니다. 결과는 입력과 아키텍처가 같으며, 다른 Sentence Transformer와 똑같이 사용하고 학습하고 저장할 수 있습니다.

병합하면 일부 작업은 좋아지지만 다른 작업은 나빠질 수 있습니다. 병합 방법을 선택하기 전에, 관심 있는 작업에서 개별 입력과 병합된 모델을 평가하세요.

## 설치

`mergekit>=0.1.5`가 포함된 `merge` 추가 의존성을 설치하세요.

```bash
pip install "sentence-transformers[merge]"
```

## 두 모델 병합하기

다음 예제는 호환되는 두 MiniLM 모델의 가중 평균을 구합니다. 가중치에 따라 첫 번째 모델이 60%, 두 번째 모델이 40% 기여합니다.

```python
from sentence_transformers import SentenceTransformer

inputs = [
    "sentence-transformers/all-MiniLM-L6-v2",
    "sentence-transformers/multi-qa-MiniLM-L6-cos-v1",
]
merged = SentenceTransformer.merge(
    models=inputs,
    method="linear",
    parameters={"weight": [0.6, 0.4]},
)
merged.save_pretrained("merged-MiniLM-L6")

embeddings = merged.encode(["What is model merging?", "Combining compatible model weights."])
print(merged.similarity(embeddings, embeddings))
```

`models`는 Hugging Face 모델 ID, 로컬 경로, 이미 불러온 모델 인스턴스를 받습니다. 반환된 모델은 평가 모드이며 입력 모델은 변경되지 않습니다. 설정, 프롬프트, 프로세서는 첫 번째 입력에서 물려받습니다.

Linear, SLERP, TIES를 사용하는 실행 가능한 예제는 [model_merging.py](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/examples/sentence_transformer/training/merging/model_merging.py)를 참고하세요.

## 병합 방법 선택하기

Sentence Transformers는 mergekit의 병합 방법을 래핑합니다. 방법과 그 매개변수, 기본값에 관한 설명은 [mergekit의 방법 문서](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md)를 참고하세요. `method`로 방법을 선택하고 `parameters`로 옵션을 전달합니다.

평가 데이터에서 비교해 볼 만한 몇 가지 출발점은 다음과 같습니다.

- `linear`: 위에 나온 가중 평균입니다. 유용한 첫 기준선입니다.
- `slerp`: 두 모델 사이를 보간하는 다른 방법입니다.
- `ties`, `dare_linear`, `dare_ties`: 호환되는 공통 베이스 체크포인트가 있을 때 시도해 볼 만한 옵션입니다.

예를 들어 SLERP를 사용하려면 다음과 같이 합니다.

```python
slerp_merged = SentenceTransformer.merge(
    inputs,
    method="slerp",
    parameters={"t": 0.5},
)
```

베이스가 필요한 방법에서는 `base_model`로 전달하세요. 입력들이 파인튜닝된 공통 체크포인트가 이상적입니다. 다음과 같이 입력 중 하나를 베이스 모델로 사용할 수도 있습니다.

```python
ties_merged = SentenceTransformer.merge(
    inputs,
    method="ties",
    base_model=inputs[0],
    parameters={"density": 0.7},
)
```

[작업 벡터(task vector) 방법](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md#task-vector-methods)에서 `base_model`은 기준 역할을 하며, 변화량을 결합하는 입력에서 제외됩니다. 따라서 입력별 매개변수 리스트는 베이스가 아닌 입력만 원래 순서대로 다룹니다.

이 래퍼는 이 매개변수를 받는 방법에 `weight=1.0`을, SLERP에 `t=0.5`를 제공합니다. 그 밖의 기본값은 mergekit에서 가져옵니다. 지원되는 방법 이름, 인수, 반환 값은 [`SentenceTransformer.merge`](https://www.sbert.net/docs/package_reference/sentence_transformer/model.html#sentence_transformers.sentence_transformer.model.SentenceTransformer.merge)를 참고하세요. 이 메서드는 네 가지 모델 유형 모두에서 사용할 수 있습니다.


## 호환되는 입력

아키텍처, 모듈 설정, 토크나이저 어휘, 텐서 형상, 묶인 가중치(tied weights)가 일치하는 모델을 사용하세요. 임베딩 차원만 일치하는 것으로는 충분하지 않습니다. 예를 들어 풀링 전략이 다른 모델은 이 API로 병합할 수 없습니다.

유효성 검사는 이런 구조적 요구 사항을 확인하지만, 공통 학습 계보나 토크나이저 전처리 규칙은 확인하지 않습니다. 입력은 공통 조상을 파인튜닝한 모델이어야 하며, 토큰화와 프롬프트 규칙이 작업에 적합해야 합니다. 양자화된 모델은 지원하지 않습니다.

PEFT 어댑터가 연결된 모델도 거부됩니다. `merge`를 호출하기 전에 어댑터를 베이스 가중치에 병합하고 언로드하세요.

## 메모리와 정밀도

병합은 기본적으로 CPU에서 float32로 실행됩니다. 모든 입력 모델, 선택적인 별도 베이스, 병합 결과가 임시 작업 텐서와 함께 메모리에 유지됩니다. 큰 모델을 병합할 때는 이 점을 고려하세요.

`device="cuda"`를 사용하면 GPU에서 모델을 병합하고 반환하며, 나중에 `merged.to("cuda")`로 결과를 옮길 수도 있습니다. float32로 병합을 계산하고 결과를 더 작은 dtype으로 저장하려면 `out_dtype`을 설정하세요.

```python
merged = SentenceTransformer.merge(
    inputs,
    parameters={"weight": [0.6, 0.4]},
    dtype="float32",
    out_dtype="bfloat16",
)
```

`dtype`은 병합 방법에 전달되는 부동소수점 입력을 제어합니다. `out_dtype`은 그 후 병합된 텐서를 변환합니다. 방법별 내부 계산은 다른 정밀도를 사용할 수 있습니다.

## NanoBEIR 결과

위의 MiniLM 예제는 API를 보여 주기 위한 것입니다. 아래 평가에는 다른 쌍, 즉 50/50 선형 병합으로 결합한 두 MPNet 모델을 사용했습니다. 표에는 [NanoBEIR](https://huggingface.co/datasets/sentence-transformers/NanoBEIR-en) 데이터세트 13개가 모두 있습니다. 점수는 nDCG@10에 100을 곱한 값이며 데이터세트 전체에서 같은 비중으로 평균했습니다. 세 모델 모두 입력 한도를 512토큰으로 두고 평가했습니다.

| 모델 | 데이터세트 13개 전체 | MS MARCO | 다른 데이터세트 12개 |
| --- | ---: | ---: | ---: |
| [all-mpnet-base-v2](https://huggingface.co/sentence-transformers/all-mpnet-base-v2) | 57.49 | 63.45 | 56.99 |
| [multi-qa-mpnet-base-cos-v1](https://huggingface.co/sentence-transformers/multi-qa-mpnet-base-cos-v1) | 57.12 | **65.41** | 56.42 |
| [50/50 병합](https://huggingface.co/sentence-transformers/merged-mpnet-base) | **58.23** | 60.99 | **58.01** |

병합 모델은 평균적으로 all-mpnet-base-v2보다 0.75점 높았고, 데이터세트 13개 중 5개에서 두 부모 모델보다 모두 뛰어났습니다. MS MARCO 점수는 어느 부모 모델보다도 낮았습니다.

### 공개된 병합 모델 사용하기

`SentenceTransformer`로 [sentence-transformers/merged-mpnet-base](https://huggingface.co/sentence-transformers/merged-mpnet-base)를 직접 불러오세요.

```python
from sentence_transformers import SentenceTransformer

merged = SentenceTransformer("sentence-transformers/merged-mpnet-base")
```

[모델 카드](https://huggingface.co/sentence-transformers/merged-mpnet-base#evaluation)에는 데이터세트별 결과와 모델 생성 스크립트가 있습니다. 50/50 병합을 직접 재현하려면 다음과 같이 하세요.

```python
models = [
    SentenceTransformer("sentence-transformers/all-mpnet-base-v2"),
    SentenceTransformer("sentence-transformers/multi-qa-mpnet-base-cos-v1"),
]
for model in models:
    model.max_seq_length = 512
merged = SentenceTransformer.merge(models, method="linear", parameters={"weight": [0.5, 0.5]})
merged.similarity_fn_name = "cosine"
merged.save_pretrained("merged-mpnet-base")
```

## 병합 모델 평가하기

일치하는 프롬프트와 입력 한도를 사용해 각 부모 모델과 병합된 모델에서 같은 평가기를 실행하세요. 기본 `NanoBEIREvaluator`는 NanoBEIR 데이터세트 13개를 모두 다룹니다.

```python
from sentence_transformers.sentence_transformer.evaluation import NanoBEIREvaluator

evaluator = NanoBEIREvaluator(batch_size=32)
results = evaluator(merged)
print(results[evaluator.primary_metric])
```

## 다른 모델 유형

네 가지 모델 유형 모두에서 같은 API를 사용할 수 있습니다.

- [Cross Encoder 병합](../../../cross_encoder/training/merging/README.md): 분류 헤드를 포함합니다.
- [Sparse Encoder 병합](../../../sparse_encoder/training/merging/README.md): SPLADE 예제와 NanoBEIR 결과가 있습니다.
- [Multi-Vector Encoder 병합](../../../multi_vector_encoder/training/merging/README.md): 토큰 투영 레이어를 포함합니다.
