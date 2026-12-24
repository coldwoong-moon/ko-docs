<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/modules.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈

`sentence_transformers.multi_vector_encoder.modules`는 다중 벡터 모델에 특화된 구성 요소를 정의합니다. `sentence_transformers.base.modules`의 공유 백본([Base > 모듈](../base/modules.md) 참고)과 결합하면 표준 ColBERT 방식의 스택인 ``Transformer`` -> ``Dense`` -> ``MultiVectorMask`` -> ``Normalize``를 이룹니다.

[학습 개요](../../multi_vector_encoder/training_overview.md)도 참고하세요.

## MultiVectorMask

### `MultiVectorMask` {#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask}

```python
class sentence_transformers.multi_vector_encoder.modules.MultiVectorMask(
    skiplist_words: list[str] | None = None,
    *,
    skiplist_tasks: str | list[str] | None = None,
    keep_only_token_ids: list[int] | None = None,
)
```

기반 클래스: `Module`

후기 상호작용(ColBERT 방식) 모델을 위해 `features["attention_mask"]`를 행별 *점수 계산* 마스크로 덮어쓰는 모듈입니다.

[`MultiVectorEncoder`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder)의 모듈 시퀀스 끝에 두세요. 순전파 kwargs의 `task`와 `features["query_expansion_positions"]`(쿼리 확장이 켜져 있을 때 전처리 과정에서 [`Transformer`](../base/modules.md#sentence_transformers.base.modules.Transformer)가 설정하는 `(B, T)` 마스크)를 읽어 다음과 같이 결정합니다.

- 실제 토큰(토크나이저의 `attention_mask`)은 점수에 포함됩니다. `task="query"`이고 전처리할 때 쿼리 확장이 활성화되어 있었다면 확장 위치도 포함됩니다. 이것이 ColBERT의 기법입니다. 확장 위치는 Transformer의 어텐션이 보지 못했더라도 MaxSim에 기여합니다.
- `skiplist_tasks`에 나열된 태스크(기본적으로 문서만이며, "태스크 없음"은 문서로 간주)에서는 ID가 스킵리스트에 있는 토큰을 제외합니다.
- 쿼리가 아닌 모든 태스크에서 `keep_only_token_ids`가 설정되어 있으면 마스크를 해당 ID로 추가로 제한합니다(일반적으로 ColPali 방식 이미지 문서의 이미지 패치 토큰 id이며, 텍스트 접두사 토큰 임베딩을 0으로 만들어 인덱스 저장 공간을 대략 절반으로 줄입니다).
- 배치에 `input_ids`가 없으면(예: 텍스트가 없는 원시 이미지 텐서) `attention_mask`를 바꾸지 않고 그대로 사용합니다.

`attention_mask` 키를 재사용하므로 하위 소비자(encode(), 손실, 그리고 하이브리드 구성의 [`Pooling`](../sentence_transformer/modules.md#sentence_transformers.sentence_transformer.modules.Pooling)처럼 `attention_mask`를 따르는 향후의 모든 모듈)가 별도 조치 없이 동작합니다.

**매개변수**

- **`skiplist_words`**: 점수 계산에서 제외할 토큰입니다. 기본값은 `[]`(스킵리스트 없음)입니다. 구두점을 건너뛰는 원래 PyLate / Stanford-NLP ColBERT의 동작에 맞추려면 `list(string.punctuation)`을 전달하거나, 다른 사용자 정의 리스트를 전달하세요. 나열된 토큰은 `skiplist_tasks` 쪽(기본적으로 문서)에서 전혀 일치하지 않게 됩니다. 이는 영어 산문에는 알맞지만 코드처럼 기호가 많은 검색에는 맞지 않는, 도메인에 따른 선택입니다. 레거시 PyLate / Stanford-NLP 로더는 기존에 저장된 체크포인트가 종전 동작을 유지하도록 `string.punctuation`을 자동으로 적용합니다. 생성할 때 설정하세요. 이미 만들어진 모델에서 변경하려면 모델의 토크나이저로 `resolve_with_tokenizer()`도 호출해야 합니다.
- **`skiplist_tasks`**: 스킵리스트를 적용할 태스크 이름입니다. 문자열 하나는 요소가 하나인 리스트로 간주합니다. 기본값은 `["document"]`(ColBERT 방식: 문서 토큰만 제외)이며, 태스크 없이 인코딩한 입력은 `"document"`로 간주합니다. 쿼리 쪽의 스킵리스트 토큰도 점수 계산에서 제외하는 변형에는 `["query", "document"]`를 사용하세요.
- **`keep_only_token_ids`**: 문서 점수 계산에 남길 토큰 ID의 허용 목록입니다. 기본값은 `None`입니다(허용 목록 없음: 스킵리스트에 없는 모든 실제 토큰을 채점합니다). colpali-engine의 `mask_non_image_embeddings=True` 동작을 재현하려면 모델의 이미지 패치 토큰 id로 설정하세요(`processor.tokenizer.convert_tokens_to_ids(processor.image_token)`이며, `image_token_id`와 달리 ColPali 계열과 ColQwen2 계열 모두에서 동작합니다). 이 경우 이미지 패치 임베딩만 MaxSim에 기여하므로 문서 인덱스 크기가 대략 절반으로 줄어듭니다. 허용 목록은 스킵리스트에 더해 적용됩니다. 효과가 있으려면 `input_ids`가 있어야 합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/multi_vector_mask.py#L18-L155)


## BaseTokenPooling

### `BaseTokenPooling` {#sentence_transformers.multi_vector_encoder.modules.BaseTokenPooling}

```python
class sentence_transformers.multi_vector_encoder.modules.BaseTokenPooling(
    *,
    tasks: str | list[str] | None = None,
)
```

기반 클래스: `Module`, `ABC`

토큰 풀링 전략의 추상 기반 클래스입니다. 서브클래스는 `pool_one()`(샘플별 풀링)을 구현하고, 저장과 로드를 위해 `config_keys`를 설정합니다.

**매개변수**

- **`tasks`**: 이 풀링을 적용할 태스크 이름입니다. 문자열 하나는 요소가 하나인 리스트로 간주합니다. 다른 태스크로 인코딩한 입력은 바뀌지 않고 그대로 통과합니다. 기본값은 `["document"]`(ColBERT 방식: 문서 인덱스만 압축)입니다. CRISP 방식의 고정 k 클러스터링처럼 쿼리도 압축하는 전략에는 `["query", "document"]`를 사용하세요. 태스크 없이 인코딩한 입력은 `"document"`로 간주합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L69-L207)

#### `pool` {#sentence_transformers.multi_vector_encoder.modules.BaseTokenPooling.pool}

```python
pool(
    embeddings: list[Tensor] | Tensor,
    *,
    task: str | None = None,
    attention_mask: Tensor | None = None,
    padding_side: str = 'right',
) -> list[Tensor] | Tensor
```

2차원 텐서의 리스트 또는 패딩된 3차원 텐서에 풀링 전략을 적용합니다.

**매개변수**

- **`embeddings`**: `(t_i, D)` 텐서의 리스트 또는 패딩된 3차원 `(B, T, D)` 텐서입니다.
- **`task`**: 임베딩을 인코딩한 태스크입니다. `tasks`에 없으면 입력을 바꾸지 않고 그대로 반환합니다. `None`(기본값)은 `"document"`로 간주하므로, 문서를 단독으로 압축할 때는 추가 인수가 필요 없습니다. [`encode()`](model.md#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode)는 호출별 풀링을 위해 자신의 `task`를 여기에 전달합니다.
- **`attention_mask`**: 3차원인 경우에 사용하는 선택적 `(B, T)` 불리언 마스크입니다. 패딩이 0 값이 아니면 필수입니다(0 값이면 `padding_side`로 입력 경계를 감지하지만, 내용 영역의 경계에 있는 실제 토큰의 임베딩이 정확히 0이면 그 토큰은 잘려 나갑니다).
- **`padding_side`**:

      `"left"` 또는 `"right"`입니다. 마스크를 전달하지 않았을 때 입력 경계를 감지하는 데 사용하며, 입력이 3차원이었다면 출력을 다시 패딩할 때 항상 사용합니다.


**반환값**

- 입력이 리스트였으면 `(num_out, D)` 텐서의 리스트입니다. 입력이 3차원이었으면 (`padding_side` 쪽으로) 패딩된 3차원 텐서입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L142-L195)

#### `forward` {#sentence_transformers.multi_vector_encoder.modules.BaseTokenPooling.forward}

```python
forward(features: dict[str, Tensor], task: str | None = None) -> dict[str, Tensor]
```

모듈의 순전파입니다. 모듈의 구체적인 동작을 구현하려면 서브클래스에서 이 메서드를 재정의해야 합니다.

forward 메서드는 특성 딕셔너리를 입력으로 받아 특성 딕셔너리를 출력으로 반환합니다. `features` 딕셔너리는 한 모듈에서 다음 모듈로 전달되므로, `features` 딕셔너리의 키는 모델 파이프라인에서 모듈이 놓인 위치에 따라 달라집니다. `features` 딕셔너리에 흔히 들어 있는 키는 다음과 같습니다.

- `input_ids`: 입력 텍스트에 있는 토큰의 입력 ID입니다.
- `attention_mask`: 입력 토큰의 어텐션 마스크입니다.
- `token_type_ids`: 입력 토큰의 토큰 유형 ID입니다.
- `token_embeddings`: 입력 토큰의 토큰 임베딩입니다.
- `sentence_embedding`: 입력 텍스트의 문장 임베딩, 즉 풀링된 토큰 임베딩입니다.

선택적으로 `forward` 메서드는 `model.encode`에서 이 모듈로 추가 정보를 전달하는 데 사용할 수 있는 추가 키워드 인수(`**kwargs`)를 받을 수 있습니다.

**매개변수**

- **`features`** (`dict[str, torch.Tensor | Any]`): 모듈이 처리할 특성 딕셔너리입니다.
- **`**kwargs`**: `model.encode`에서 추가 정보를 전달하는 데 사용할 수 있는 추가 키워드 인수입니다.

**반환값**

- (`dict[str, torch.Tensor | Any]`): 모듈이 처리한 뒤의 특성 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L94-L120)


## HierarchicalTokenPooling

### `HierarchicalTokenPooling` {#sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling}

```python
class sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling(
    pool_factor: float = 1.0,
    *,
    max_tokens: int | None = None,
    distance_threshold: float | None = None,
    num_protected_tokens: int = 1,
    normalize_embeddings: bool = True,
    tasks: str | list[str] | None = None,
    use_kernels: bool | None = None,
    kernel_config: KernelConfig | None = None,
)
```

기반 클래스: `BaseTokenPooling`

코사인 유사도에 대한 와드(Ward) 연결 계층적 클러스터링입니다. 처음 `num_protected_tokens`개의 토큰(일반적으로 `[CLS]`)을 클러스터링에서 제외하고, 나머지를 `num_tokens // pool_factor`개의 그룹으로 묶은 다음, 각 클러스터를 그 평균으로 대체합니다. 기본적으로 모든 출력 토큰은 L2 정규화됩니다.

학습 중에는 스트레이트 스루 추정기가 출력 정규화 전에 클러스터 평균을 통해 각 클러스터 구성원에 전체 그래디언트를 전달하며, 클러스터 크기로 나누지 않습니다.

L2 정규화된 임베딩을 가정합니다(파이프라인에서 [`Normalize`](../sentence_transformer/modules.md#sentence_transformers.sentence_transformer.modules.Normalize) 뒤에 두세요).

선택적 패키지인 `fastcluster`를 설치하면 클러스터링 단계가 빨라집니다. 출력은 scipy의 출력과 같지만, 거리가 정확히 같은 경우에는 두 라이브러리가 동점을 다르게 처리할 수 있습니다.

참조 클러스터링과 커널 클러스터링 어느 쪽에서든 문서는 배치 풀링 경로를 공유합니다. 배치는 임시 작업 메모리 약 128 MiB(추정치)를 목표로 합니다. 문서 하나가 이 예산을 넘을 수도 있습니다. 유지되는 출력과 학습 그래프는 메모리 사용량을 더 늘립니다.

참조 구현과의 호환성: `normalize_embeddings=False`이면 이 구현은 압축형 와드(condensed-Ward) 수정 이후의 PyLate(PyLate > 1.3.4)와 일치합니다. 이미 릴리스된 PyLate <= 1.3.4(정사각 행렬 `linkage`의 특이 동작, 보호 토큰을 끝에 다시 덧붙임)나 colpali-engine의 `HierarchicalTokenPooler`(다른 linkage 입력, 클러스터 평균을 단위 노름으로 다시 정규화, 보호 토큰 개념 없음)는 의도적으로 재현하지 않으므로, 그러한 도구로 풀링한 인덱스를 바이트 단위까지 똑같이 재현할 수는 없습니다. colpali-engine에 가장 가까운 구성을 원하면 `num_protected_tokens=0`과 `normalize_embeddings=True`를 전달하세요.

**매개변수**

- **`pool_factor`**: 각 문서 토큰의 대략 `1 / pool_factor`를 유지합니다. 소수 값을 사용하면(예: `1.5`는 3분의 2를 유지) 정수 배율 사이의 압축 단계도 가능합니다. `1.0`(기본값)이면 배율 기반 클러스터링을 비활성화합니다. 출력 정규화가 활성화되어 있으면 이 경우에도 적용됩니다. 기본값이 아닌 배율은 `max_tokens`, `distance_threshold`와 함께 사용할 수 없습니다.
- **`max_tokens`**: 보호 토큰을 포함한 최대 출력 토큰 수입니다. 더 짧은 문서는 클러스터링하지 않습니다. 기본값은 None입니다.
- **`distance_threshold`**: 각 문서의 와드 트리를 이 거리에서 자릅니다. 토큰 수는 문서의 임베딩 기하 구조에 따라 달라집니다. `max_tokens` 및 기본값이 아닌 `pool_factor`와 함께 사용할 수 없습니다. 대표적인 문서 임베딩에서 평균 토큰 예산에 맞는 임계값을 고르려면 `calibrate_distance_threshold()`를 사용하세요. 기본값은 None입니다.
- **`num_protected_tokens`**: 풀링에서 제외할 앞쪽 토큰의 수입니다(일반적으로 `[CLS]`). 기본값은 1입니다. colpali-engine에는 보호 토큰 개념이 없으므로 그 구성에 맞출 때는 `0`을 사용하세요.
- **`normalize_embeddings`**: 보호 토큰을 포함한 모든 출력 토큰을 L2 정규화하며, 병합된 토큰이 없을 때도 적용합니다. float16과 bfloat16은 float32로 계산한 뒤 입력 dtype으로 다시 캐스팅합니다. 기본값은 True입니다. 이 설정이 없는 저장된 구성은 기존 인덱스와의 호환성을 유지하기 위해 False로 로드합니다.
- **`tasks`**: 이 풀링을 적용할 태스크 이름입니다. 기본값은 `["document"]`입니다(문서만 압축).
- **`use_kernels`**: 기본 와드 커널을 활성화합니다. 기본값은 None이며, MultiVectorEncoder와 함께 사용하면 모델의 설정을 상속하고 단독으로 사용하면 참조 클러스터링으로 시작합니다. 상속한 설정은 풀러에 그대로 남습니다. 모델의 커널을 사용하지 않으려면 False로 설정하세요.
- **`kernel_config`**: 선택적 와드 커널 매핑입니다. 구성을 제공하면 커널이 활성화되고 모델의 와드 구성을 재정의합니다. 커널 설정은 런타임에만 적용됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L279-L594)

#### `calibrate_distance_threshold` {#sentence_transformers.multi_vector_encoder.modules.HierarchicalTokenPooling.calibrate_distance_threshold}

```python
@staticmethod
calibrate_distance_threshold(
    embeddings: Iterable[Tensor],
    *,
    target_tokens: float,
    num_protected_tokens: int = 1,
) -> float | None
```

평균 문서 토큰 예산에 맞는 와드 거리 임계값을 선택합니다.

보정에 사용한 데이터의 평균은 최대 `target_tokens`입니다. 개별 문서나 다른 말뭉치에서의 평균은 목표를 넘을 수 있습니다.

**매개변수**

- **`embeddings`**: 인덱스에 사용하는 것과 같은 인코더와 전처리로 얻은, 패딩되지 않은 대표적인 `(num_tokens, dim)` 문서 임베딩입니다. 입력은 L2 정규화되어 있어야 합니다.
- **`target_tokens`**: 보호 토큰을 포함해 원하는 평균 출력 토큰 수입니다. 예산이 입력 평균 이상이면 None을 반환합니다.
- **`num_protected_tokens`**: 클러스터링에서 제외할 앞쪽 토큰의 수입니다. 기본값은 1입니다. 반환된 임계값으로 풀링 모듈을 초기화할 때 같은 값을 사용하세요.

**반환값**

- `HierarchicalTokenPooling(distance_threshold=...)`을 초기화하는 데 쓸 임계값입니다. 요청한 예산에 압축이 필요하지 않으면 None입니다.

예제:

```python
threshold = HierarchicalTokenPooling.calibrate_distance_threshold(document_embeddings, target_tokens=16)
pooling = HierarchicalTokenPooling(distance_threshold=threshold)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L538-L594)


## LambdaTokenPooling

### `LambdaTokenPooling` {#sentence_transformers.multi_vector_encoder.modules.LambdaTokenPooling}

```python
class sentence_transformers.multi_vector_encoder.modules.LambdaTokenPooling(
    pool_fn: Callable[[Tensor], Tensor],
    *,
    tasks: str | list[str] | None = None,
)
```

기반 클래스: `BaseTokenPooling`

샘플별로 적용하는, 사용자가 제공한 풀링 함수입니다.

저장된 체크포인트에 내장할 수 없으며(Python 콜러블은 직렬화할 수 없습니다), `pool_fn`이 람다나 중첩 함수이면 `MultiVectorEncoder.encode()`의 다중 프로세스 경로(`pool=` 인수)를 거쳐 온전히 전달되지 않습니다. 실험할 때는 파이프라인 안에서 사용하고, 임시 압축에는 단독으로 또는 호출별로 사용하세요.

**매개변수**

- **`pool_fn`**: `(num_tokens, dim)` 텐서를 받아 `(num_out, dim)` 텐서를 반환하는 콜러블입니다. 배치의 문서마다 한 번씩 적용됩니다.

예제:

```python
def halve(emb: Tensor) -> Tensor:
    # Average consecutive pairs of tokens, dropping the tail if odd.
    n = emb.size(0)
    return emb[: n - n % 2].view(n // 2, 2, -1).mean(dim=1)

pooling = LambdaTokenPooling(pool_fn=halve)
pooled = pooling.pool(document_embeddings)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/modules/token_pooling.py#L597-L632)
