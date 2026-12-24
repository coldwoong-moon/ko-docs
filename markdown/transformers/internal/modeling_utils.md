<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/modeling_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 사용자 정의 레이어와 유틸리티

이 페이지는 라이브러리가 사용하는 모든 사용자 정의 레이어와 모델링을 위해 제공하는 유틸리티 함수 및 클래스를 나열합니다.

대부분은 라이브러리에 있는 모델의 코드를 살펴볼 때만 유용합니다.

## WeightRenaming


### `transformers.GroupWeightRename` {#transformers.GroupWeightRename}

```python
class transformers.GroupWeightRename(
    source_patterns: list[str],
    target_patterns: list[str],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L1201)

첫 번째("가드") 소스 패턴에 의해 지연 활성화되는, 짝지어진 WeightRenaming 변환의 리스트를 적용합니다. 두 이름 변경이 중간 이름을 공유할 때(예: `norm0→norm1`과 `norm1→norm2`) 사용하면, 이미 변환된 체크포인트(`norm1`과 `norm2`는 있지만 `norm0`은 없음)를 불러올 때 이름 변경이 잘못 다시 적용되지 않습니다.

참고: 이미 변환된 체크포인트에 없는 패턴이 먼저 오도록 `source_patterns`의 순서를 정하세요. 상태 딕셔너리는 정렬된 키 순서로 순회하므로, 가드 패턴은 종속 패턴보다 사전순으로 작아야 합니다. 그렇지 않으면 종속 패턴은 첫 번째 패스에서 건너뛰어지고 다시 시도되지 않습니다.


## WeightConverter


### `transformers.WeightConverter` {#transformers.WeightConverter}

```python
class transformers.WeightConverter(
    source_patterns: str | list[str],
    target_patterns: str | list[str],
    operations: list[ConversionOps],
    force_cpu: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L1374)


### 변환 연산


#### `transformers.ConversionOps` {#transformers.ConversionOps}

```python
class transformers.ConversionOps()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L81)

가중치 변환 연산의 기본 클래스입니다.


#### `transformers.Chunk` {#transformers.Chunk}

```python
class transformers.Chunk(dim: int = 0, num_shards_attribute: str | None = None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L116)

텐서를 `dim`을 따라 같은 크기의 청크로 분할합니다. 또한 `num_shards_attribute`는 텐서를 몇 개로 나눌지 알기 위해 읽는 설정 필드입니다. 임의 개수의 텐서를 이어 붙일 때 유용합니다.


#### `transformers.Concatenate` {#transformers.Concatenate}

```python
class transformers.Concatenate(dim: int = 0, num_shards_attribute: str | None = None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L187)

텐서를 `dim`을 따라 이어 붙입니다. 또한 임의 개수의 텐서를 이어 붙이는 경우, `num_shards_attribute`는 반대 연산을 사용할 때 텐서를 몇 개 다시 만들지 알기 위해 읽는 설정 필드입니다.


#### `transformers.MergeModulelist` {#transformers.MergeModulelist}

```python
class transformers.MergeModulelist(dim: int = 0)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L259)

텐서 리스트를 첫 번째 차원을 따라 단일 텐서로 병합합니다. EP나 TP에서는 무엇을 하는지 정확히 알고 있어야 하므로 이를 명시적으로 정의합니다!


#### `transformers.SplitModulelist` {#transformers.SplitModulelist}

```python
class transformers.SplitModulelist(dim: int = 0)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L310)

그룹별 명시적 분할 크기를 사용하는 `MergeModulelist`의 역연산입니다.


#### `transformers.PermuteForRope` {#transformers.PermuteForRope}

```python
class transformers.PermuteForRope(
    subconfig_key: str | None = None,
    permute_layer_names: list[str] | None = None,
    inverse: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L465)

복소수 RoPE 가중치를 분리된 sin/cos 형식으로 변환하는 데 필요한 순열을 적용합니다.


#### `transformers.VisionFuseAndPermuteForRope` {#transformers.VisionFuseAndPermuteForRope}

```python
class transformers.VisionFuseAndPermuteForRope(
    dim: int = 0,
    permute_layer_names: list[str] | None = None,
    inverse: bool = True,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L537)

결합된 QKV에서 복소수 RoPE 가중치를 분리된 sin/cos 형식으로 변환하는 데 필요한 순열을 적용합니다. `PermuteForRope() + Concatenate()`를 호출하는 것과 같지만, 청크로 나눈 텐서의 일부에만 `Permute`를 호출할 수 있게 합니다.

참고: 이 변환은 `config.vision_config`를 확인하므로 멀티모달 모델의 비전 백본에만 적용됩니다.


#### `transformers.VisionUnfuseAndPermuteForRope` {#transformers.VisionUnfuseAndPermuteForRope}

```python
class transformers.VisionUnfuseAndPermuteForRope(
    dim: int = 0,
    permute_layer_names: list[str] | None = None,
    inverse: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/core_model_loading.py#L591)

결합된 QKV에서 복소수 RoPE 가중치를 분리된 sin/cos 형식으로 변환하는 데 필요한 순열을 적용합니다. `Chunk() + PermuteForRope()`를 호출하는 것과 같지만, 청크로 나눈 텐서의 일부에만 `Permute`를 호출할 수 있게 합니다.

참고: 이 변환은 `config.vision_config`를 확인하므로 멀티모달 모델의 비전 백본에만 적용됩니다.


## 레이어


### `transformers.GradientCheckpointingLayer` {#transformers.GradientCheckpointingLayer}

```python
class transformers.GradientCheckpointingLayer()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_layers.py#L55)

그래디언트 체크포인팅을 사용하는 레이어의 기본 클래스입니다.

이 클래스는 레이어에 그래디언트 체크포인팅 기능을 제공합니다. 기본적으로 그래디언트 체크포인팅은 비활성화되어 있습니다(`gradient_checkpointing = False`). `model.set_gradient_checkpointing()`을 호출하면 `gradient_checkpointing = True`로 설정하고 `_gradient_checkpointing_func`에 체크포인팅 함수를 할당해 그래디언트 체크포인팅을 활성화합니다.

!!! important

    `use_reentrant=True`로 그래디언트 체크포인팅을 사용할 때 그래디언트를 올바르게 전파하려면, 그래디언트가 필요한 입력(예: 은닉 상태)을 키워드 인수가 아니라 위치 인수(`*args`)로 전달해야 합니다.

**예제:**

```python
>>> # Correct - hidden_states passed as positional arg
>>> out = self.layer(hidden_states, attention_mask=attention_mask)

>>> # Incorrect - hidden_states passed as keyword arg
>>> out = self.layer(hidden_states=hidden_states, attention_mask=attention_mask)
```


## 어텐션 함수


### `transformers.AttentionInterface` {#transformers.AttentionInterface}

```python
class transformers.AttentionInterface()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_utils.py#L5315)

허용된 어텐션 함수를 추적하는 딕셔너리 형태의 객체입니다. `register()`를 호출해 새 어텐션 함수를 쉽게 추가할 수 있습니다. 모델이 `sdpa`와 같은 기존 어텐션 함수를 로컬에서 덮어써야 하는 경우, `modeling_<model>.py` 안에 이 클래스의 새 인스턴스를 선언하고 그 인스턴스에 함수를 선언해야 합니다.

#### `register` {#transformers.AttentionInterface.register}

```python
register(key: str, value: Callable)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L1290)


## 어텐션 마스크 함수


### `transformers.AttentionMaskInterface` {#transformers.AttentionMaskInterface}

```python
class transformers.AttentionMaskInterface()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/masking_utils.py#L717)

#### `register` {#transformers.AttentionMaskInterface.register}

```python
register(key: str, value: Callable)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/generic.py#L1290)


## 회전 위치 임베딩 함수


### `transformers.dynamic_rope_update` {#transformers.dynamic_rope_update}

```python
transformers.dynamic_rope_update(rope_forward)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/modeling_rope_utils.py#L34)

모델이 동적 RoPE(즉 순방향 패스에서 주파수를 다시 계산할 수 있는 RoPE 구현)를 사용하는 경우 순방향 패스에서 RoPE 매개변수를 업데이트하는 데코레이터 함수입니다.

**매개변수:**

- **`rope_forward`** (Callable):

    RoPE 구현의 순방향 패스입니다.

**반환값:**

데코레이터가 적용된 순방향 패스.


## PyTorch 사용자 정의 모듈


### `transformers.pytorch_utils.Conv1D` {#transformers.pytorch_utils.Conv1D}

```python
class transformers.pytorch_utils.Conv1D(nf, nx)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pytorch_utils.py#L95)

Radford 등이 OpenAI GPT를 위해 정의한 1D 컨볼루션 레이어입니다(GPT-2에서도 사용).

기본적으로 선형 레이어처럼 작동하지만 가중치가 전치되어 있습니다.

**매개변수:**

- **`nf`** (`int`):

    출력 특징의 수입니다.

- **`nx`** (`int`):

    입력 특징의 수입니다.


## PyTorch 도우미 함수


### `transformers.pytorch_utils.apply_chunking_to_forward` {#transformers.pytorch_utils.apply_chunking_to_forward}

```python
transformers.pytorch_utils.apply_chunking_to_forward(
    forward_fn: Callable[..., torch.Tensor],
    chunk_size: int,
    chunk_dim: int,
    *input_tensors,
) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pytorch_utils.py#L124)

이 함수는 `input_tensors`를 `chunk_dim` 차원을 따라 `chunk_size` 크기의 더 작은 입력 텐서 부분으로 나눕니다. 그런 다음 메모리를 절약하기 위해 각 청크에 독립적으로 `forward_fn` 레이어를 적용합니다.

`forward_fn`이 `chunk_dim`에 대해 독립적이면 이 함수는 `input_tensors`에 `forward_fn`을 직접 적용한 것과 같은 결과를 냅니다.

**매개변수:**

- **`forward_fn`** (`Callable[..., torch.Tensor]`):

    모델의 forward 함수입니다.

- **`chunk_size`** (`int`):

    청크로 나눈 텐서의 청크 크기입니다. `num_chunks = len(input_tensors[0]) / chunk_size`.

- **`chunk_dim`** (`int`):

    `input_tensors`를 청크로 나눌 차원입니다.

- **`input_tensors`** (`tuple[torch.Tensor]`):

    청크로 나눌 `forward_fn`의 입력 텐서입니다.

**반환값:** `torch.Tensor`

`forward_fn`을 적용했을 때와 형상이 같은 텐서`.

**예제:**

```python
# rename the usual forward() fn to forward_chunk()
def forward_chunk(self, hidden_states):
    hidden_states = self.decoder(hidden_states)
    return hidden_states

# implement a chunked forward function
def forward(self, hidden_states):
    return apply_chunking_to_forward(self.forward_chunk, self.chunk_size_lm_head, self.seq_len_dim, hidden_states)
```


### `transformers.pytorch_utils.prune_linear_layer` {#transformers.pytorch_utils.prune_linear_layer}

```python
transformers.pytorch_utils.prune_linear_layer(
    layer: nn.Linear,
    index: torch.LongTensor,
    dim: int = 0,
) -> nn.Linear
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pytorch_utils.py#L61)

선형 레이어를 가지치기해 index에 있는 항목만 유지합니다.

헤드를 제거하는 데 사용합니다.

**매개변수:**

- **`layer`** (`torch.nn.Linear`):

    가지치기할 레이어입니다.

- **`index`** (`torch.LongTensor`):

    레이어에 유지할 인덱스입니다.

- **`dim`** (`int`, *선택*, 기본값 0):

    인덱스를 유지할 차원입니다.

**반환값:** `torch.nn.Linear`

`requires_grad=True`인 새 레이어로 만든 가지치기된 레이어.
