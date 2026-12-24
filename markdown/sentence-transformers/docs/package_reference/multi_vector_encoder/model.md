<!-- 원문: https://www.sbert.net/docs/package_reference/multi_vector_encoder/model.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# MultiVectorEncoder

## MultiVectorEncoder

### `MultiVectorEncoder` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder}

```python
class sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder(
    model_name_or_path: str | None = None,
    *,
    modules: list[nn.Module] | None = None,
    device: str | None = None,
    prompts: dict[str, str] | None = None,
    default_prompt_name: str | None = None,
    cache_folder: str | None = None,
    trust_remote_code: bool = False,
    revision: str | None = None,
    local_files_only: bool = False,
    token: bool | str | None = None,
    model_kwargs: dict[str, Any] | None = None,
    processor_kwargs: dict[str, Any] | None = None,
    config_kwargs: dict[str, Any] | None = None,
    use_kernels: bool = False,
    kernel_config: KernelConfig | None = None,
    model_card_data: MultiVectorEncoderModelCardData | None = None,
    backend: Literal['torch', 'onnx', 'openvino'] = 'torch',
    similarity_fn_name: str | SimilarityFunction | None = None,
    token_pooling: BaseTokenPooling | None = None,
    truncate_dim: int | None = None,
)
```

기반 클래스: `BaseModel`

다중 벡터 / 후기 상호작용(ColBERT 방식) 임베딩 모델을 로드하거나 만듭니다.

입력마다 단일 벡터를 만드는 [`SentenceTransformer`](../sentence_transformer/model.md#sentence_transformers.sentence_transformer.model.SentenceTransformer)와 달리, `MultiVectorEncoder`는 입력마다 토큰당 하나씩의 벡터로 이루어진 *시퀀스*를 만듭니다. 쿼리와 문서 사이의 점수는 MaxSim 후기 상호작용 연산자로 계산합니다. 쿼리 토큰마다 모든 문서 토큰과의 유사도 중 최댓값을 구한 다음, 이를 쿼리 토큰 전체에 걸쳐 더합니다.

**매개변수**

- **`model_name_or_path`** (`str, optional`): 디스크의 파일 경로이면 그 경로에서 모델을 로드합니다. 그렇지 않으면 사전 학습된 MultiVectorEncoder 모델의 다운로드를 시도합니다. 이것도 실패하면 Hugging Face Hub에서 해당 이름의 모델로 구성을 시도합니다. 기본값은 None입니다.
- **`modules`** (`list[nn.Module], optional`): 순차적으로 호출되는 torch 모듈의 리스트입니다. 사용자 정의 MultiVectorEncoder 모델을 처음부터 만드는 데 사용할 수 있습니다. 기본값은 None입니다.
- **`device`** (`str, optional`): 계산에 사용할 장치입니다(`"cuda"`, `"cpu"`, `"mps"`, `"npu"`, `"neuron"` 등). None이면 GPU를 사용할 수 있는지 확인합니다. 기본값은 None입니다.
- **`prompts`** (`dict[str, str], optional`): 표준 ST 프롬프트 딕셔너리로, 인코딩 메서드가 입력 앞에 붙입니다. ColBERT 방식 모델에는 `{"query": "[Q] ", "document": "[D] "}`(또는 해당 모델의 접두사 토큰)를 제공하세요. 레거시 PyLate / Stanford-NLP 체크포인트는 이를 별도의 `query_prefix` / `document_prefix` 필드로 저장했으며, 로드할 때 자동으로 변환됩니다.
- **`default_prompt_name`** (`str, optional`): 기본으로 사용할 프롬프트의 이름입니다. 설정하지 않으면 프롬프트를 적용하지 않습니다. 기본값은 None입니다.
- **`cache_folder`** (`str, optional`): 모델을 저장할 경로입니다. `SENTENCE_TRANSFORMERS_HOME` 환경 변수로 설정할 수도 있습니다. 기본값은 None입니다.
- **`trust_remote_code`** (`bool, optional`): Hub에서 자체 모델링 파일로 정의된 사용자 정의 모델을 허용할지 여부입니다. 기본값은 False입니다.
- **`revision`** (`str, optional`): 사용할 특정 모델 버전입니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 확인할지 여부입니다. 기본값은 False입니다.
- **`token`** (`bool or str, optional`): 더 높은 Hub 속도 제한과, 계정이 읽을 수 있는 비공개 또는 접근 제한(gated) 모델에 대한 접근을 위한 Hugging Face 인증 토큰입니다. 기본값은 None이며, 이 경우 `HF_TOKEN` 또는 `hf auth login`으로 저장된 자격 증명을 사용할 수 있으면 사용합니다.
- **`model_kwargs`** (`dict[str, Any], optional`): 내부의 Hugging Face Transformers 모델에 전달할 키워드 인수입니다. 기본값은 None입니다.
- **`processor_kwargs`** (`dict[str, Any], optional`): Hugging Face Transformers 프로세서 / 토크나이저에 전달할 키워드 인수입니다. 기본값은 None입니다.
- **`config_kwargs`** (`dict[str, Any], optional`): Hugging Face Transformers 설정에 전달할 키워드 인수입니다. 기본값은 None입니다.
- **`model_card_data`** (`MultiVectorEncoderModelCardData, optional`): 모델 카드 데이터 객체입니다. 기본값은 None입니다.
- **`backend`** (`str, optional`): 추론에 사용할 백엔드입니다. `"torch"`(기본값), `"onnx"`, `"openvino"`일 수 있습니다. 기본값은 `"torch"`입니다.
- **`similarity_fn_name`** (`str or SimilarityFunction, optional`): 유사도 함수의 이름으로, `"maxsim"` 또는 `"meanmaxsim"`(MaxSim을 쿼리의 토큰 수로 나눈 것)입니다. 기본값은 `"maxsim"`입니다.
- **`use_kernels`** (`bool, optional`): 장치가 지원하는 백본, MaxSim, 와드 풀링의 기본 커널을 활성화합니다. torch 백엔드와 호환되는 커널 의존성이 필요합니다. 기본값은 False입니다.
- **`kernel_config`** (`KernelConfig, optional`): 백본, MaxSim, 와드의 커널 매핑을 재정의합니다. 구성을 제공하면 커널도 활성화됩니다. `STMaxSim`과 `STMaxSimPairwise`는 모델 유사도와 기본 손실 점수 계산을 구성합니다. `STWardClustering`은 풀러에 명시적인 커널 설정이 없는 한 계층적 토큰 풀링을 구성합니다. 그 밖의 대상은 Transformers에 전달됩니다. 커널 구성은 런타임에만 적용됩니다. 기본값은 None입니다.
- **`token_pooling`** (`BaseTokenPooling, optional`): 인코딩의 기본 풀링으로, 잘라 내기 전에 적용됩니다. 호출별로 지정한 풀러는 이 기본값을 재정의합니다. 이 기본값은 모델과 함께 저장되지 않습니다. 기본값은 None입니다.
- **`truncate_dim`** (`int, optional`): 인코딩 메서드의 기본 토큰 임베딩 차원입니다. 잘라 낸 벡터는 L2 정규화되며, 호출별 값은 이 기본값을 재정의합니다. None이면 저장된 설정이나 모델의 전체 임베딩 차원을 사용합니다.

!!! note "참고"

    길이 / 확장 / 마스킹을 조절하는 설정(`query_length`, `document_length`, `query_expansion`, `skiplist_words` 등)은 내부 모듈([`Transformer`](../base/modules.md#sentence_transformers.base.modules.Transformer)와 [`MultiVectorMask`](modules.md#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask))에 있습니다. 저장된 체크포인트의 설정에는 이 값들이 담겨 있습니다.

**예제**

```python
from sentence_transformers import MultiVectorEncoder

# 1. Load a pretrained MultiVectorEncoder model
model = MultiVectorEncoder("lightonai/LateOn")

queries = ["What is the capital of France?"]
documents = [
    "Paris is the capital of France.",
    "Berlin is the capital of Germany.",
]

# 2. Encode queries and documents (note the asymmetric encode_query / encode_document split)
query_embeddings = model.encode_query(queries)
document_embeddings = model.encode_document(documents)

# Each entry is a 2D tensor of shape (num_tokens_i, embedding_dim), variable-length per input.
print(query_embeddings[0].shape)
# torch.Size([10, 128])

# 3. Score with MaxSim
scores = model.similarity(query_embeddings, document_embeddings)
print(scores)
# tensor([[9.1129, 8.8769]], device='cuda:0')
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L74-L1736)

#### `activation_checkpointing_enable` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.activation_checkpointing_enable}

```python
activation_checkpointing_enable(
    activation_checkpointing_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> None
```

모델의 활성화 체크포인팅을 활성화합니다.

**매개변수**

- **`activation_checkpointing_kwargs`** (`dict[str, Any], optional`): `torch.utils.checkpoint.checkpoint`에 전달되는 키워드 인수입니다.
- **`**kwargs`**: 기반 모델의 체크포인팅 메서드에 전달되는 추가 옵션입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1667-L1693)

#### `active_adapters` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.active_adapters}

```python
active_adapters() -> list[str]
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

모델의 현재 활성 어댑터를 가져옵니다. 다중 어댑터 추론(추론을 위해 여러 어댑터를 결합)의 경우, 사용자가 그에 맞게 처리할 수 있도록 모든 활성 어댑터의 리스트를 반환합니다.

(다중 어댑터 추론을 지원하지 않는) 이전 PEFT 버전에서는 `module.active_adapter`가 단일 문자열을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L113-L125)

#### `add_adapter` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.add_adapter}

```python
add_adapter(*args, **kwargs) -> None
```

학습을 위해 현재 모델에 새 어댑터를 추가합니다. 어댑터 이름을 전달하지 않으면 PEFT 라이브러리의 관례를 따르도록 어댑터에 기본 이름이 할당됩니다(PEFT에서는 기본 어댑터 이름으로 "default"를 사용합니다).

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter
- **`**kwargs`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L64-L82)

#### `clear_placement_cache` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.clear_placement_cache}

```python
clear_placement_cache() -> None
```

캐시된 Accelerate 훅을 지우고, 다음 추론에서 보조 정렬을 다시 수행합니다.

기존 모델에 Accelerate 훅을 연결하거나 교체하거나 제거한 뒤 호출하세요. 첫 추론 호출 이후에 추가된 모듈도 준비합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1811-L1818)

#### `compile` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.compile}

```python
compile(*args, **kwargs) -> None
```

추론 속도를 높이기 위해 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 모델의 순전파를 컴파일합니다.

모든 인수는 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 전달됩니다. 추론(예: `encode()` 또는 `predict()`)은 모델을 호출해 순전파를 실행하므로, 모델을 컴파일하면 이러한 호출이 빨라집니다.

!!! tip

    시퀀스 길이가 가변적인 입력에는 `dynamic=True`를 전달하세요. 그러면 컴파일된 커널 하나로 모든 길이를 처리합니다. 명시적으로 `dynamic=False`를 지정하면 새로운 시퀀스 길이가 나올 때마다 모델을 다시 컴파일하므로 상당한 오버헤드가 추가됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L645-L658)

#### `config` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.config}

```python
@property
config: PretrainedConfig | None
```

기반 모델의 transformers `PretrainedConfig`입니다.

여러 통합(특히 Deepspeed와 `transformers.Trainer`)은 `model.config.hidden_size`를 직접 읽습니다. `BaseModel`은 `PreTrainedModel`이 아니라 `nn.Sequential`이므로, 이 위임이 없으면 해당 통합은 `AttributeError: 'SentenceTransformer' object has no attribute 'config'`로 비정상 종료됩니다.

`transformers_model`의 설정을 반환하며, 기반 transformers 모델을 찾을 수 없으면(예: StaticEmbedding만으로 이루어진 구성) `None`을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2180-L2192)

#### `cpu` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.cpu}

```python
cpu() -> Self
```

모델을 CPU로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1786-L1790)

#### `cuda` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.cuda}

```python
cuda(device: int | torch.device | None = None) -> Self
```

모델을 CUDA 장치로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1792-L1796)

#### `delete_adapter` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.delete_adapter}

```python
delete_adapter(*args, **kwargs) -> None
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

기반 모델에서 어댑터의 LoRA 레이어를 삭제합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter
- **`**kwargs`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L149-L164)

#### `device` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.device}

```python
@property
device: torch.device
```

실행 장치를 반환합니다. 없으면 모델 텐서의 장치, 그다음 CPU 순으로 대체합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1848-L1870)

#### `disable_adapters` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.disable_adapters}

```python
disable_adapters() -> None
```

모델에 연결된 모든 어댑터를 비활성화합니다. 그러면 기반 모델만으로 추론합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L99-L104)

#### `dtype` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.dtype}

```python
@property
dtype: torch.dtype | None
```

`torch.dtype`: 모듈의 dtype입니다(모든 모듈 매개변수의 dtype이 같다고 가정합니다).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2218-L2225)

#### `enable_adapters` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.enable_adapters}

```python
enable_adapters() -> None
```

모델에 연결된 어댑터를 활성화합니다. 모델은 `self.active_adapter()`를 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L106-L111)

#### `encode` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode}

```python
encode(
    inputs: Sequence[SingleInput] | SingleInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    output_value: Literal['token_embeddings'] | None = 'token_embeddings',
    convert_to_numpy: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    normalize_embeddings: bool = False,
    token_pooling: BaseTokenPooling | None = None,
    truncate_dim: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    task: str | None = None,
    **kwargs: Any,
) -> list[Tensor] | list[np.ndarray] | Tensor | np.ndarray | list[dict[str, Tensor]] | dict[str, Tensor]
```

다중 벡터 토큰 수준 임베딩을 계산합니다.

!!! tip

    검색 태스크에는 `encode_query()`와 `encode_document()`를 우선 사용하세요. 이 메서드들은 `task`를 대신 설정하고 올바른 접두사 / 길이 / 마스킹을 거치도록 합니다. `encode()`는 `task`를 명시적으로 재정의하려는 경우에만 직접 사용하세요.

**매개변수**

- **`inputs`**: 임베딩할 입력입니다. 문자열, 문자열 리스트 또는 멀티모달 입력(딕셔너리, 이미지, 배열)일 수 있습니다.
- **`prompt_name`** (`str, optional`): 인코딩에 사용할 프롬프트의 이름입니다.
- **`prompt`** (`str, optional`): 각 입력 앞에 붙일 프롬프트 문자열입니다. `prompt_name`을 재정의합니다.
- **`batch_size`** (`int, optional`): 순전파의 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): 진행률 표시줄을 표시할지 여부입니다. 기본값은 None(자동)입니다.
- **`output_value`** (`str, optional`):

      `"token_embeddings"`(기본값)는 점수 계산 마스크로 슬라이스한 입력별 토큰 임베딩을 반환합니다. `None`은 대신 입력별 모듈 출력 딕셔너리를 원시 상태로 반환합니다. 여기에는 모든 특성 키(`token_embeddings`, `attention_mask`, 그리고 사용자 정의 모듈이 기록한 추가 키)가 슬라이스되지 않고 각 배치의 가장 긴 입력에 맞춰 패딩된 채로 들어 있습니다. `None`이어도 풀링과 잘라 내기는 적용되지만, `normalize_embeddings`와 변환 옵션은 적용되지 않습니다.

- **`convert_to_numpy`** (`bool, optional`): True이면 `numpy.ndarray`의 리스트를 반환하고, 각 배치를 인코딩하는 대로 CPU로 옮깁니다. 기본값은 False이므로 임베딩이 `device`에 남습니다. 그러면 `similarity()`로 점수를 매길 때 전송이 필요 없으며, 가속기에서는 몇 배의 속도 차이가 납니다. 말뭉치가 너무 커서 장치 메모리에 유지할 수 없을 때 설정하세요. 다중 프로세스 인코딩(`pool` 또는 `device`의 리스트)은 프로세스 경계를 넘기 위해 임베딩을 CPU로 옮기므로 항상 CPU에서 반환합니다.
- **`device`** (`str, torch.device, list, or None`): 계산에 사용할 장치입니다. 단일 장치를 지정하면 `device_map`이나 Accelerate 훅이 배치를 제어하지 않는 한 모델을 그 장치로 옮기고, 리스트를 지정하면 다중 프로세스 인코딩을 사용하며, None이면 모델의 현재 장치를 사용합니다. 기본값은 None입니다.
- **`normalize_embeddings`** (`bool, optional`): 풀링 전에 토큰 임베딩을 L2 정규화할지 여부입니다. 기본값은 False입니다.
- **`token_pooling`** (`BaseTokenPooling, optional`): 순전파 파이프라인 뒤에, 풀러의 `tasks`가 선택한 입력(기본적으로 문서)에 적용하는 풀링입니다. None이면 모델의 기본 풀러를 사용합니다.
- **`truncate_dim`** (`int, optional`): 풀링한 뒤 토큰 임베딩을 잘라 내고 L2 정규화합니다. None이면 모델의 기본 차원을 사용합니다.
- **`pool`** (`dict, optional`): `start_multi_process_pool()`로 만든 다중 프로세스 풀입니다.
- **`chunk_size`** (`int, optional`): 다중 프로세스 인코딩의 청크 크기입니다.
- **`task`** (`str, optional`): `"query"` 또는 `"document"` 중 하나입니다. 접두사 / 길이 / 마스킹 전략을 설정합니다.

**반환값**

- (`list[Tensor] | list[ndarray] | Tensor | ndarray`): 기본적으로 `device`에 있는 `(num_tokens_i, embedding_dim)` 형상(가변 길이)의 입력별 2차원 텐서 리스트이며, `convert_to_numpy=True`이면 numpy 배열의 리스트입니다. `output_value=None`이면 입력별 특성 딕셔너리(각 입력의 실제 `attention_mask` 포함)의 리스트입니다. 문자열 하나를 전달하면 바깥쪽 리스트를 벗겨서 반환합니다(예: 기본 설정에서는 2차원 텐서 하나).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L808-L944)

#### `encode_document` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_document}

```python
encode_document(
    inputs: Sequence[SingleInput] | SingleInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    output_value: Literal['token_embeddings'] | None = 'token_embeddings',
    convert_to_numpy: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    normalize_embeddings: bool = False,
    token_pooling: BaseTokenPooling | None = None,
    truncate_dim: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs: Any,
) -> list[Tensor] | list[np.ndarray] | Tensor | np.ndarray | list[dict[str, Tensor]] | dict[str, Tensor]
```

문서 임베딩을 계산합니다. `"document"` / `"passage"` / `"corpus"` 프롬프트 중 가장 먼저 사용할 수 있는 것을 사용하고 문서 쪽 경로를 거칩니다.

전체 매개변수 설명은 `encode()`를 참고하세요. 이 메서드는 다음 점만 다릅니다.

1. `prompt_name`이나 `prompt`를 제공하지 않으면 모델의 `prompts` 딕셔너리에서 `"document"` / `"passage"` / `"corpus"` 중 가장 먼저 사용할 수 있는 것을 사용합니다.
2. `task`를 `"document"`로 설정합니다. 문서 접두사 토큰이 삽입되고, 최대 시퀀스 길이는 `document_length`이며, 스킵리스트 토큰(예: 구두점)은 출력에서 제외됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L612-L661)

#### `encode_query` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.encode_query}

```python
encode_query(
    inputs: Sequence[SingleInput] | SingleInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    output_value: Literal['token_embeddings'] | None = 'token_embeddings',
    convert_to_numpy: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    normalize_embeddings: bool = False,
    token_pooling: BaseTokenPooling | None = None,
    truncate_dim: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs: Any,
) -> list[Tensor] | list[np.ndarray] | Tensor | np.ndarray | list[dict[str, Tensor]] | dict[str, Tensor]
```

쿼리 임베딩을 계산합니다. "query" 프롬프트를 사용하고 쿼리 쪽 경로를 거칩니다.

전체 매개변수 설명은 `encode()`를 참고하세요. 이 메서드는 다음 점만 다릅니다.

1. `prompt_name`이나 `prompt`를 제공하지 않으면 모델의 `prompts` 딕셔너리에 있는 `"query"` 프롬프트를 사용합니다. 이 프롬프트의 기본값은 빈 문자열이며, 그래서 `default_prompt_name`으로 대체되지 않습니다.
2. `task`를 `"query"`로 설정합니다. 쿼리 접두사 토큰이 삽입되고, 최대 시퀀스 길이는 `query_length`이며, (`query_expansion`이 설정되어 있으면) 입력이 확장 토큰으로 확장됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L427-L472)

#### `evaluate` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.evaluate}

```python
evaluate(
    evaluator: BaseEvaluator,
    output_path: str | None = None,
) -> dict[str, float] | float
```

평가기를 기반으로 모델을 평가합니다.

**매개변수**

- **`evaluator`** (`BaseEvaluator`): 모델을 평가하는 데 사용할 평가기입니다.
- **`output_path`** (`str, optional`): 평가기가 결과를 기록할 수 있는 경로입니다. 기본값은 None입니다.

**반환값**

- 평가 결과입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1652-L1665)

#### `get_adapter_state_dict` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_adapter_state_dict}

```python
get_adapter_state_dict(*args, **kwargs) -> dict
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

지정된 adapter_name 어댑터의 가중치 텐서만 담은 어댑터 state dict를 가져옵니다. adapter_name을 전달하지 않으면 활성 어댑터를 사용합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict
- **`**kwargs`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L130-L147)

#### `get_backend` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_backend}

```python
get_backend() -> Literal['torch', 'onnx', 'openvino']
```

추론에 사용되는 백엔드를 반환합니다. "torch", "onnx", "openvino" 중 하나일 수 있습니다.

**반환값**

- (`str`): 추론에 사용되는 백엔드입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L444-L450)

#### `get_device_name` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_device_name}

```python
get_device_name() -> str
```

모델 로딩과 다중 프로세스 풀에 사용할 기본 장치를 선택합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1843-L1845)

#### `get_embedding_dimension` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_embedding_dimension}

```python
get_embedding_dimension() -> int | None
```

`encode()`가 반환하는 각 토큰 벡터의 차원 수입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L1689-L1694)

#### `get_max_seq_length` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_max_seq_length}

```python
get_max_seq_length() -> int | None
```

대신 `max_seq_length` 프로퍼티를 사용하세요.

모델의 첫 번째 모듈이 받을 수 있는 최대 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 모델이 받을 수 있는 최대 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L521-L532)

#### `get_model_kwargs` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.get_model_kwargs}

```python
get_model_kwargs() -> list[str]
```

`encode`나 `predict` 같은 추론 메서드에서 이 모델에만 해당하는 키워드 인수를 가져옵니다.

**예제**

```python
>>> from sentence_transformers import SentenceTransformer, SparseEncoder
>>> SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2").get_model_kwargs()
[]
>>> SentenceTransformer("jinaai/jina-embeddings-v4", trust_remote_code=True).get_model_kwargs()
['task', 'truncate_dim']
>>> SparseEncoder("opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill").get_model_kwargs()
['task']
```

**반환값**

- (`list[str]`): 순전파에 사용할 키워드 인수의 리스트입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L491-L519)

#### `gradient_checkpointing_enable` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(
    gradient_checkpointing_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> None
```

이전 인수 이름을 사용하는, `activation_checkpointing_enable()`의 별칭입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1695-L1701)

#### `is_singular_input` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.is_singular_input}

```python
is_singular_input(inputs: Any) -> TypeIs[SingleInput]
```

입력이 배치가 아니라 단일 예제인지 확인합니다. 타입 검사기가 `encode()`의 분기에서 타입을 좁힐 수 있도록 `TypeIs`로 다시 선언되었습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L281-L284)

#### `load_adapter` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.load_adapter}

```python
load_adapter(*args, **kwargs) -> None
```

파일 또는 원격 Hub 폴더에서 어댑터 가중치를 불러옵니다. 어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter
- **`**kwargs`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L46-L62)

#### `max_seq_length` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.max_seq_length}

```python
@property
max_seq_length: int | None
```

모델의 최대 입력 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 최대 입력 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2139-L2146)

#### `merge` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.merge}

```python
@classmethod
merge(
    models: Sequence[str | Path | Self],
    method: str = 'linear',
    *,
    base_model: str | Path | Self | None = None,
    parameters: dict[str, Any] | None = None,
    dtype: str | torch.dtype | None = torch.float32,
    out_dtype: str | torch.dtype | None = None,
    device: str | torch.device = 'cpu',
    batch_options: BatchOptions | None = None,
    **load_kwargs: Any,
) -> Self
```

mergekit의 인메모리 API를 사용해 호환되는 모델을 병합합니다.

`merge` 엑스트라로 설치할 수 있는 `mergekit>=0.1.5`가 필요합니다. 선택적인 기반 모델을 포함한 모든 모델은 모듈 설정, 토크나이저 어휘, state 키, 공유(tied) 가중치가 서로 일치해야 합니다. 모델들은 공통 조상을 파인튜닝한 것이어야 합니다. 선택한 방법은 투영 헤드와 분류 헤드를 포함한 모든 부동소수점 텐서에 적용됩니다.

병합하기 전에 호환성을 확인합니다. 예를 들어 풀링 모드, transformer 설정 또는 토큰과 ID의 매핑이 다르면 가중치 형상이 일치하더라도 거부됩니다. 저장된 transformer 메타데이터와 dtype 선언은 다를 수 있고, 첫 번째 모델이 출력의 프롬프트를 제공하므로 모델 수준 프롬프트도 다를 수 있습니다. 그러나 검증에 성공했다고 해서 작업 성능의 향상이 보장되지는 않습니다.

모든 입력 가중치와 병합된 결과는 메모리에 유지됩니다. 입력은 변경되지 않습니다. 설정, 프롬프트, 프로세서는 첫 번째 모델에서 상속되며, 저장할 때 새 모델 카드가 생성됩니다.

**매개변수**

- **`models`**: 둘 이상의 모델 인스턴스, 로컬 경로 또는 Hugging Face 모델 ID입니다.
- **`method`**: 등록된 mergekit 방법입니다. 지원되는 내장 옵션은 `arcee_fusion`, `breadcrumbs`, `breadcrumbs_ties`, `dare_linear`, `dare_ties`, `della`, `della_linear`, `karcher`, `linear`, `model_stock`, `multislerp`, `nearswap`, `nuslerp`, `ram`, `ramplus_tl`, `sce`, `slerp`, `task_arithmetic`, `ties`입니다. 설명과 방법별 매개변수는 [mergekit의 병합 방법 문서](https://github.com/arcee-ai/mergekit/blob/main/docs/merge_methods.md)를 참고하세요. 기본값은 `linear`입니다.
- **`base_model`**: 작업 벡터를 대상으로 하는 방법에 사용할 기준 모델입니다. 입력 중 하나이거나 같은 아키텍처의 별도 모델일 수 있습니다. SLERP는 기본적으로 첫 번째 입력을 기반으로 사용합니다.
- **`parameters`**: 선형 병합용 `{"weight": [0.6, 0.4]}`이나 SLERP용 `{"t": 0.4}` 같은 mergekit 매개변수입니다. weight를 받는 방법에서는 weight의 기본값이 1이고, SLERP의 기본값은 `t=0.5`입니다. 그 밖의 기본값은 mergekit에서 가져옵니다. 입력별 맵은 `models`의 인덱스를 사용합니다. 별도의 기반 모델은 인덱스가 `len(models)`입니다. 작업 벡터 방법의 경우 weight 시퀀스는 기반이 아닌 입력만 원래 순서대로 다룹니다.
- **`dtype`**: 병합 방법에 전달되는 부동소수점 입력의 dtype으로, torch dtype 또는 그 이름입니다. 기본값은 float32입니다. None이면 mergekit이 텐서마다 개별적으로 입력 dtype을 승격합니다. 방법별 내부 계산에서는 다른 정밀도를 사용할 수 있습니다.
- **`out_dtype`**: 병합된 부동소수점 텐서를 변환할 선택적 dtype입니다. None이면 방법의 출력 dtype을 유지합니다. 예를 들어 병합 후에만 변환하려면 dtype을 float32로 유지하고 out_dtype을 float16으로 설정하세요.
- **`device`**: 병합을 수행하고 결과를 반환할 장치입니다. 기본값은 CPU입니다.
- **`batch_options`**: `max_bytes`와 `max_groups`로 텐서 묶기를 제어하는 선택적 `mergekit.merge_methods.BatchOptions`입니다. 총 메모리 사용량을 제한하지는 않습니다. None이면 mergekit의 기본값이 적용됩니다.
- **`**load_kwargs`**: 경로나 ID를 불러올 때 `cls(...)`에 전달되는 인수입니다.

**반환값**

- 평가 모드의 새 모델입니다. 저장하려면 `merged.save_pretrained(path)` 또는 `merged.push_to_hub(repo_id)`를 호출하세요.

예제:

```python
from sentence_transformers import SentenceTransformer

merged = SentenceTransformer.merge(
    models=[
        "sentence-transformers/all-MiniLM-L6-v2",
        "sentence-transformers/multi-qa-MiniLM-L6-cos-v1",
    ],
    parameters={"weight": [0.6, 0.4]},
)
merged.save_pretrained("merged-MiniLM-L6")
embeddings = merged.encode(["Hello, world!"])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L876-L971)

#### `modalities` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.modalities}

```python
@property
modalities: list[Modality]
```

이 모델이 지원하는 모달리티의 리스트를 반환합니다. 예: `["text"]` 또는 `["text", "image", "message"]`.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L453-L455)

#### `preprocess` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.preprocess}

```python
preprocess(
    inputs: Sequence[SingleInput | PairInput],
    prompt: str | None = None,
    **kwargs,
) -> dict[str, Tensor | Any]
```

모델에 사용할 입력을 전처리합니다.

**매개변수**

- **`inputs`** (`Sequence[SingleInput | PairInput]`): 전처리할 입력의 리스트입니다. 각 입력은 문자열, 딕셔너리, 튜플, PIL 이미지, numpy 배열, torch 텐서 또는 지원되는 다른 모달리티일 수 있습니다. 단일 입력을 제공하는 경우 리스트로 감싸야 합니다.
- **`prompt`** (`str, optional`): 텍스트 입력 앞에 붙일 프롬프트 문자열입니다. 기본값은 None입니다. 모델이 `message` 모달리티를 지원하면 프롬프트는 텍스트 앞에 붙는 대신 입력 메시지에 시스템 메시지로 추가됩니다.
- **`**kwargs`**: 입력 모듈의 `preprocess`로 전달됩니다. [`Transformer`](../base/modules.md#sentence_transformers.base.modules.Transformer) 입력 모듈의 경우 특히 `processing_kwargs`가 포함되며, 이는 모듈에 설정된 프로세서 kwargs를 이 호출에 한해 재정의합니다([`Transformer.preprocess`](../base/modules.md#sentence_transformers.base.modules.Transformer.preprocess) 참고).

**반환값**

- (`dict[str, Tensor | Any]`): 전처리된 입력이 담긴 텐서의 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L660-L716)

#### `processor` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.processor}

```python
@property
processor: Any
```

이 모델이 사용하는 프로세서를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2132-L2136)

#### `push_to_hub` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    token: str | None = None,
    private: bool | None = None,
    safe_serialization: bool = True,
    commit_message: str | None = None,
    local_model_path: str | None = None,
    exist_ok: bool = False,
    replace_model_card: bool = False,
    train_datasets: list[str] | None = None,
    revision: str | None = None,
    create_pr: bool = False,
) -> str
```

이 모델의 모든 요소를 HuggingFace Hub 저장소에 업로드하며, 저장소가 없으면 생성합니다.

**매개변수**

- **`repo_id`** (`str`): 사용자 또는 조직을 포함한, Hub에 있는 모델의 저장소 이름입니다.
- **`token`** (`str, optional`): 인증 토큰입니다. 참고: https://huggingface.co/settings/token
- **`private`** (`bool, optional`): 비공개 모델을 호스팅하려면 true로 설정하세요.
- **`safe_serialization`** (`bool, optional`): true이면 safetensors를 사용해 모델을 저장합니다. false이면 전통적인 PyTorch 방식으로 모델을 저장합니다.
- **`commit_message`** (`str, optional`): 푸시할 때 사용할 커밋 메시지입니다.
- **`local_model_path`** (`str, optional`): 로컬에 있는 모델의 경로입니다. 설정하면 이 파일 경로가 업로드됩니다. 그렇지 않으면 현재 모델이 업로드됩니다.
- **`exist_ok`** (`bool, optional`): true이면 기존 저장소에 저장해도 됩니다. false이면 새 저장소에만 저장할 수 있습니다.
- **`replace_model_card`** (`bool, optional`): true이면 허브의 기존 모델 카드를 자동으로 생성된 모델 카드로 교체합니다. false(기본값)이면 저장소에 기존 모델 카드가 있는 경우 그대로 유지합니다.
- **`train_datasets`** (`List[str], optional`): 모델 학습에 사용된 데이터세트입니다. 설정하면 데이터세트가 Hub의 모델 카드에 추가됩니다.
- **`revision`** (`str, optional`): 업로드된 파일을 푸시할 브랜치입니다.
- **`create_pr`** (`bool, optional`): True이면 메인 브랜치에 직접 푸시하는 대신 풀 리퀘스트를 생성합니다.

**반환값**

- (`str`): Hugging Face Hub의 저장소에 있는 모델 커밋의 URL입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1090-L1206)

#### `save_pretrained` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.save_pretrained}

```python
save_pretrained(
    path: str,
    model_name: str | None = None,
    create_model_card: bool = True,
    train_datasets: list[str] | None = None,
    safe_serialization: bool = True,
) -> None
```

나중에 다시 불러올 수 있도록 모델과 설정 파일을 디렉터리에 저장합니다.

**매개변수**

- **`path`** (`str`): 모델을 저장할 디스크 경로입니다.
- **`model_name`** (`str, optional`): 선택적 모델 이름입니다.
- **`create_model_card`** (`bool, optional`): True이면 이 모델에 대한 기본 정보가 담긴 README.md를 생성합니다.
- **`train_datasets`** (`List[str], optional`): 모델 학습에 사용된 데이터세트 이름의 선택적 리스트입니다.
- **`safe_serialization`** (`bool, optional`): True이면 safetensors를 사용해 모델을 저장합니다. False이면 전통적인(그러나 안전하지 않은) PyTorch 방식으로 모델을 저장합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L849-L874)

#### `set_adapter` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.set_adapter}

```python
set_adapter(*args, **kwargs) -> None
```

모델이 특정 어댑터를 사용하도록 강제하고 다른 어댑터를 비활성화해 해당 어댑터를 설정합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter
- **`**kwargs`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L84-L97)

#### `similarity` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity}

```python
similarity(
    embeddings1: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    embeddings2: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    **kwargs: Any,
) -> Tensor
```

이 모델의 `similarity_fn_name`을 사용해 두 다중 벡터 임베딩 모음 사이의 모든 쌍에 대한 점수 행렬을 계산합니다.

**매개변수**

- **`embeddings1`** (`Union[Tensor, ndarray, list]`): 쿼리 임베딩입니다. [num_tokens_i, embedding_dim] 형상의 텐서나 배열의 리스트, 패딩된 [num_embeddings_1, num_tokens, embedding_dim] 형상의 텐서, 또는 하나짜리 배치로 채점되는 단일 [num_tokens, embedding_dim] 형상의 텐서입니다.
- **`embeddings2`** (`Union[Tensor, ndarray, list]`): 같은 형태의 문서 임베딩입니다.
- **`**kwargs`**: 점수 계산 함수인 [`maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim) 또는 [`mean_maxsim()`](../util/similarity.md#sentence_transformers.util.similarity.mean_maxsim)에 전달됩니다. 특히 유용한 옵션은 다음과 같습니다.

    - `device`: 이 장치에서 점수 계산을 실행합니다. 어느 경우든 반환되는 점수는 문서가 있는 장치에 남습니다.
    - `chunk_elements`: 말뭉치를 한 번에 얼마나 채점할지 제한합니다. 예산은 이 함수 자체의 중간 결과에 대한 요소 수이므로, 여기서 조정한 값은 쌍 단위로 채우는 `similarity_pairwise()`에는 그대로 적용되지 않습니다.
    - `length_normalize`: 각 점수를 실제 쿼리 토큰 수로 나눕니다(True는 MeanMaxSim, False는 일반 MaxSim으로 채점).


**반환값**

- (`Tensor`): 점수를 담은 [num_embeddings_1, num_embeddings_2] 형상의 torch 텐서로, 문서가 있는 장치에 있습니다.

예제:

```text
.. code-block:: python

   >>> model = MultiVectorEncoder("lightonai/GTE-ModernColBERT-v1")
   >>> query_embeddings = model.encode_query(["What is the capital of France?"])
   >>> document_embeddings = model.encode_document(["Paris is the capital of France.", "Berlin is the capital of Germany."])
   >>> model.similarity(query_embeddings, document_embeddings)
   tensor([[..., ...]])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L1080-L1119)

#### `similarity_fn_name` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity_fn_name}

```python
@property
similarity_fn_name: Literal['maxsim', 'meanmaxsim']
```

`similarity()`와 `similarity_pairwise()`가 사용하는 유사도 함수입니다. 길이로 정규화한 점수 계산으로 학습한 모델에는 `"meanmaxsim"`으로 설정하세요. 그러면 평가기와 모델 카드가 학습할 때와 같은 방식으로 점수를 매깁니다. 명시적으로 설정하지 않으면 처음 접근할 때 기본값인 `"maxsim"`이 됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L1044-L1050)

#### `similarity_pairwise` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.similarity_pairwise}

```python
similarity_pairwise(
    embeddings1: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    embeddings2: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    **kwargs: Any,
) -> Tensor
```

이 모델의 `similarity_fn_name`을 사용해 짝을 이룬 쿼리 / 문서 쌍 사이의 쌍별 점수 벡터를 계산합니다.

**매개변수**

- **`embeddings1`** (`Union[Tensor, ndarray, list]`): 쿼리 임베딩입니다. [num_tokens_i, embedding_dim] 형상의 텐서나 배열의 리스트, 패딩된 [num_embeddings, num_tokens, embedding_dim] 형상의 텐서, 또는 하나짜리 배치로 채점되는 단일 [num_tokens, embedding_dim] 형상의 텐서입니다.
- **`embeddings2`** (`Union[Tensor, ndarray, list]`): 같은 형태의 문서 임베딩입니다.
- **`**kwargs`**: 점수 계산 함수인 [`maxsim_pairwise()`](../util/similarity.md#sentence_transformers.util.similarity.maxsim_pairwise) 또는 [`mean_maxsim_pairwise()`](../util/similarity.md#sentence_transformers.util.similarity.mean_maxsim_pairwise)에 전달됩니다. 특히 유용한 옵션은 다음과 같습니다.

    - `device`: 이 장치에서 점수 계산을 실행합니다. 어느 경우든 반환되는 점수는 문서가 있는 장치에 남습니다.
    - `chunk_elements`: 한 번에 채점할 쌍의 수를 제한합니다. 예산은 이 함수 자체의 중간 결과에 대한 요소 수이므로(각 쌍에는 패딩된 쿼리도 포함됩니다), `similarity()`에서 조정한 값은 그대로 적용되지 않습니다.
    - `length_normalize`: 각 점수를 실제 쿼리 토큰 수로 나눕니다(True는 MeanMaxSim, False는 일반 MaxSim으로 채점).


**반환값**

- (`Tensor`): 쌍별 점수를 담은 [num_embeddings] 형상의 torch 텐서로, 문서가 있는 장치에 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model.py#L1121-L1153)

#### `start_multi_process_pool` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.start_multi_process_pool}

```python
start_multi_process_pool(
    target_devices: list[str] | None = None,
) -> dict[Literal['input', 'output', 'processes'], Any]
```

여러 독립 프로세스로 추론하기 위한 다중 프로세스 풀을 시작합니다.

여러 GPU 또는 CPU에서 예측하려는 경우 이 메서드를 사용하는 것이 좋습니다. GPU당 프로세스를 하나만 시작하는 것이 좋습니다. 이 메서드는 predict 및 stop_multi_process_pool과 함께 작동합니다.

**매개변수**

- **`target_devices`** (`List[str], optional`): PyTorch 대상 장치입니다. 예: ["cuda:0", "cuda:1", ...], ["npu:0", "npu:1", ...], ["neuron:0", "neuron:1", ...], ["cpu", "cpu", "cpu", "cpu"]. target_devices가 None이면 `get_device_name()`이 장치 유형을 선택합니다. CUDA, NPU, Neuron의 경우 해당 유형의 사용 가능한 모든 장치를 사용합니다. 그 밖의 유형은 CPU 워커 4개를 사용합니다. Neuron 풀에는 모델이 CPU에 로드된 새 프로세스가 필요합니다.

**반환값**

- (`Dict[str, Any]`): 대상 프로세스, 입력 큐, 출력 큐가 담긴 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1872-L1948)

#### `stop_multi_process_pool` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.stop_multi_process_pool}

```python
@staticmethod
stop_multi_process_pool(
    pool: dict[Literal['input', 'output', 'processes'], Any],
) -> None
```

start_multi_process_pool로 시작한 모든 프로세스를 중지합니다.

**매개변수**

- **`pool`** (`Dict[str, object]`): 입력 큐, 출력 큐, 프로세스 리스트가 담긴 딕셔너리입니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1983-L2003)

#### `supports` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.supports}

```python
supports(modality: Modality) -> bool
```

모델이 주어진 모달리티를 지원하는지 확인합니다.

다음 중 하나에 해당하면 모달리티가 지원됩니다.

1. `modalities`에 직접 나열되어 있는 경우(명시적으로 나열된 튜플 모달리티 포함), 또는
2. 모달리티의 튜플(예: `("image", "text")`)로서 각 부분이 개별적으로 지원되고, 여러 모달리티를 단일 입력으로 결합하는 데 사용되는 `"message"` 형식도 모델이 지원하는 경우.

**매개변수**

- **`modality`**: 단일 모달리티 문자열(예: `"text"`, `"image"`) 또는 모달리티 문자열의 튜플(예: `("image", "text")`)입니다.

**반환값**

- (`bool`): 모델이 주어진 모달리티를 지원하는지 여부입니다.

예제:

```text
.. code-block:: python

   >>> from sentence_transformers import SentenceTransformer
   >>> model = SentenceTransformer("sentence-transformers/all-MiniLM-L6-v2")
   >>> model.supports("text")
   True
   >>> model.supports("image")
   False
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L457-L489)

#### `to` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.to}

```python
to(*args: Any, **kwargs: Any) -> Self
```

[`torch.nn.Module.to()`](https://pytorch.org/docs/stable/generated/torch.nn.Module.to.html)가 하는 것처럼 매개변수와 버퍼를 옮기거나 형 변환합니다.

이 경고는 accelerate가 백본 자체의 `to`에 패치하는 경고와 같은 것으로, 이 호출 아래의 `nn.Module._apply` 재귀는 그 경고에 도달하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1771-L1784)

#### `tokenize` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.tokenize}

```python
tokenize(
    texts: list[str] | list[dict] | list[tuple[str, str]],
    **kwargs,
) -> dict[str, Tensor]
```

`tokenize`는 사용 중단되었습니다. 대신 `preprocess`를 사용하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L718-L725)

#### `tokenizer` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.tokenizer}

```python
@property
tokenizer: Any
```

이 모델이 사용하는 토크나이저를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2113-L2117)

#### `transformers_model` {#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder.transformers_model}

```python
@property
transformers_model: PreTrainedModel | None
```

기반 transformers PreTrainedModel 인스턴스가 있으면 가져오는 프로퍼티입니다. 모델에 기반 transformers 모델이 여러 개 있을 수 있지만, 이 프로퍼티는 모듈 계층에서 처음 발견한 것을 반환한다는 점에 유의하세요.

!!! note

    모델을 `backend="onnx"` 또는 `backend="openvino"`로 불러온 경우, 이 프로퍼티는 optimum-intel 및 optimum-onnx 라이브러리의 ORTModelForFeatureExtraction이나 OVModelForFeatureExtraction 인스턴스 등을 반환할 수도 있습니다.

**반환값**

- (`PreTrainedModel or None`): 기반 transformers 모델이며, 찾을 수 없으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2156-L2177)


## MultiVectorEncoderModelCardData

### `MultiVectorEncoderModelCardData` {#sentence_transformers.multi_vector_encoder.model_card.MultiVectorEncoderModelCardData}

```python
class sentence_transformers.multi_vector_encoder.model_card.MultiVectorEncoderModelCardData(
    language: str | list[str] | None = list(),
    license: str | None = None,
    model_name: str | None = None,
    model_id: str | None = None,
    train_datasets: list[dict[str, str]] = list(),
    eval_datasets: list[dict[str, str]] = list(),
    task_name: str | None = None,
    tags: list[str] = lambda: ['sentence-transformers', 'multi-vector', 'colbert', 'late-interaction'](),
    local_files_only: bool = False,
    generate_widget_examples: bool = True,
)
```

기반 클래스: `BaseModelCardData`

[`MultiVectorEncoder`](#sentence_transformers.multi_vector_encoder.model.MultiVectorEncoder) 모델의 모델 카드에 사용되는 데이터를 저장하는 데이터클래스입니다.

**매개변수**

- **`language`** (`Optional[Union[str, List[str]]]`): 모델의 언어로, 문자열 또는 리스트입니다. 예: "en" 또는 ["en", "de", "nl"]
- **`license`** (`Optional[str]`): 모델의 라이선스입니다. 예: "apache-2.0", "mit", "cc-by-nc-sa-4.0"
- **`model_name`** (`Optional[str]`): 모델의 보기 좋은 이름입니다. 예: "MultiVectorEncoder based on answerdotai/ModernBERT-base"
- **`model_id`** (`Optional[str]`): 모델을 Hub에 푸시할 때의 모델 ID입니다. 예: "tomaarsen/mve-modernbert-base-ms-marco"
- **`train_datasets`** (`List[Dict[str, str]]`): 학습 데이터세트의 이름 및/또는 Hugging Face 데이터세트 ID의 리스트입니다. 예: `[{"name": "MS MARCO", "id": "microsoft/ms_marco"}]`
- **`eval_datasets`** (`List[Dict[str, str]]`): 평가 데이터세트의 이름 및/또는 Hugging Face 데이터세트 ID의 리스트입니다.
- **`task_name`** (`str`): 모델이 학습한 태스크를 사람이 읽을 수 있게 나타낸 것입니다. 예: "semantic search with late interaction"
- **`tags`** (`Optional[List[str]]`): 모델의 태그 리스트입니다. 예: `["sentence-transformers", "multi-vector", "colbert", "late-interaction"]`
- **`local_files_only`** (`bool`): True이면 Hub에서 데이터세트나 베이스 모델 정보를 찾으려고 시도하지 않습니다.
- **`generate_widget_examples`** (`bool`): True이면 평가 데이터세트나 학습 데이터세트에서 위젯 예제를 생성합니다.

!!! tip

    탄소 배출량을 자동으로 추적해 모델 카드에 포함하려면 [codecarbon](https://github.com/mlco2/codecarbon)을 설치하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model_card.py#L23-L195)

#### `generate_usage_snippet` {#sentence_transformers.multi_vector_encoder.model_card.MultiVectorEncoderModelCardData.generate_usage_snippet}

```python
generate_usage_snippet() -> str
```

모델 카드에 쓸 Python 사용 예시 코드 조각을 생성합니다.

이 모델의 사용법을 보여 주는 코드 블록(\`\`\` 구분자 포함)을 반환합니다. `run_usage_snippet()`이 `usage_examples`와 `similarities`를 설정한 뒤에 호출됩니다.

서브클래스는 이를 재정의해 다른 모델 유형(예: IR 모델, 크로스 인코더)이나 멀티모달 입력을 위한 코드 조각을 생성할 수 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/multi_vector_encoder/model_card.py#L142-L192)
