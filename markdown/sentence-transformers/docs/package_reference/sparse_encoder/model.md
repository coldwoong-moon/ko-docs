<!-- 원문: https://www.sbert.net/docs/package_reference/sparse_encoder/model.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# SparseEncoder

## SparseEncoder

### `SparseEncoder` {#sentence_transformers.sparse_encoder.model.SparseEncoder}

```python
class sentence_transformers.sparse_encoder.model.SparseEncoder(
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
    model_card_data: SparseEncoderModelCardData | None = None,
    backend: Literal['torch', 'onnx', 'openvino'] = 'torch',
    similarity_fn_name: str | SimilarityFunction | None = None,
    max_active_dims: int | None = None,
)
```

기반 클래스: `BaseModel`

텍스트를 희소 임베딩으로 매핑하는 데 사용할 수 있는 SparseEncoder 모델을 불러오거나 생성합니다.

**매개변수**

- **`model_name_or_path`** (`str, optional`): 디스크의 파일 경로이면 해당 경로에서 모델을 불러옵니다. 그렇지 않으면 사전 학습된 SparseEncoder 모델의 다운로드를 시도합니다. 실패하면 해당 이름의 Hugging Face Hub 모델로 모델 구성을 시도합니다. 기본값은 None입니다.
- **`modules`** (`list[nn.Module], optional`): 순차적으로 호출되는 torch 모듈의 리스트입니다. 사용자 지정 SparseEncoder 모델을 처음부터 만드는 데 사용할 수 있습니다. 기본값은 None입니다.
- **`device`** (`str, optional`): 계산에 사용할 장치(`"cuda"`, `"cpu"`, `"mps"`, `"npu"` 등)입니다. None이면 GPU를 사용할 수 있는지 확인합니다. `model_kwargs`를 통해 `device_map`을 제공하면 그것이 장치 배치를 제어하고 이 인수는 무시됩니다. 기본값은 None입니다.
- **`prompts`** (`dict[str, str], optional`): 모델에 사용할 프롬프트의 딕셔너리입니다. 키는 프롬프트 이름이고 값은 프롬프트 텍스트입니다. 프롬프트 텍스트는 인코딩할 모든 텍스트 앞에 붙습니다. 예: `{"query": "query: ", "passage": "passage: "}`. 모델에 저장된 프롬프트가 있으면 직접 만든 프롬프트를 전달해 재정의하거나, `{"query": "", "document": ""}`를 전달해 비활성화할 수 있습니다. 기본값은 None입니다.
- **`default_prompt_name`** (`str, optional`): 기본으로 사용할 프롬프트의 이름입니다. 설정하지 않으면 프롬프트를 적용하지 않습니다. 기본값은 None입니다.
- **`cache_folder`** (`str, optional`): 모델을 저장할 경로입니다. `SENTENCE_TRANSFORMERS_HOME` 환경 변수로 설정할 수도 있습니다. 기본값은 None입니다.
- **`trust_remote_code`** (`bool, optional`): Hub의 자체 모델링 파일에 정의된 사용자 지정 모델을 허용할지 여부입니다. Hub에 있는 코드를 로컬 머신에서 실행하므로, 신뢰할 수 있고 코드를 읽어 본 저장소에 대해서만 `True`로 설정하세요. 기본값은 False입니다.
- **`revision`** (`str, optional`): 사용할 특정 모델 버전입니다. Hugging Face에 저장된 모델의 브랜치 이름, 태그 이름 또는 커밋 ID일 수 있습니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 확인할지 여부입니다(즉, 모델 다운로드를 시도하지 않습니다). 기본값은 False입니다.
- **`token`** (`bool or str, optional`): 더 높은 Hub 속도 제한과, 계정이 읽을 수 있는 비공개 또는 접근 제한(gated) 모델에 대한 접근을 위한 Hugging Face 인증 토큰입니다. 기본값은 None이며, 이 경우 `HF_TOKEN` 또는 `hf auth login`으로 저장된 자격 증명을 사용할 수 있으면 사용합니다.
- **`use_kernels`** (`bool, optional`): 모델과 장치가 지원하는 기본 백본 커널을 활성화합니다. torch 백엔드와 호환되는 커널 의존성이 필요합니다. 기본값은 False입니다.
- **`kernel_config`** (`KernelConfig, optional`): 백본 커널 매핑을 재정의합니다. 설정을 제공하면 커널도 활성화됩니다. 이 설정은 런타임에만 적용됩니다. 기본값은 None입니다.
- **`model_kwargs`** (`dict[str, Any], optional`): `AutoModel.from_pretrained`를 통해 기반 Hugging Face Transformers 모델에 전달되는 키워드 인수입니다. 특히 유용한 옵션은 다음과 같습니다.

    - `torch_dtype`: 기본 `torch.dtype`을 재정의하고 특정 dtype으로 모델을 불러옵니다. `torch.float16`, `torch.bfloat16`, `torch.float32`이거나, 모델의 `config.json`에 있는 dtype을 사용하는 `"auto"`일 수 있습니다.
    - `attn_implementation`: 사용할 어텐션 구현입니다. 예를 들어 `"eager"`, `"sdpa"`, `"flash_attention_2"`가 있습니다. `pip install kernels`를 실행하면 `flash_attn`을 설치하지 않아도 `"flash_attention_2"`가 작동합니다. 이것이 가장 빠른 옵션인 경우가 많습니다. 사용할 수 있으면(torch>=2.1.1) 기본값은 `"sdpa"`입니다.
    - `device_map`: 모델을 여러 장치에 배치하는 방식을 제어합니다. 예를 들어 모델 병렬 처리에는 `"auto"`를 사용하고, 백본을 GPU 하나에 직접 불러오려면 `"cuda:1"`과 같은 단일 장치를 사용합니다(한 프로세스에서 여러 모델을 서빙할 때 유용합니다). 설정하면 `device` 인수보다 우선합니다.
    - `provider`: `backend="onnx"`의 경우 ONNX 실행 제공자(예: `"CUDAExecutionProvider"`)입니다.
    - `file_name`: `backend="onnx"` 또는 `"openvino"`의 경우 불러올 파일 이름입니다(예: 최적화되거나 양자화된 모델).
    - `export`: `backend="onnx"` 또는 `"openvino"`의 경우 모델을 해당 백엔드 형식으로 내보낼지 여부입니다. 내보낸 파일이 없으면 자동으로 설정되기도 합니다.

      자세한 내용은 [PreTrainedModel.from_pretrained](https://huggingface.co/docs/transformers/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 문서를 참고하세요. 기본값은 None입니다.

- **`processor_kwargs`** (`dict[str, Any], optional`): `AutoProcessor.from_pretrained`를 통해 Hugging Face Transformers 프로세서/토크나이저에 전달되는 키워드 인수입니다. 자세한 내용은 [AutoTokenizer.from_pretrained](https://huggingface.co/docs/transformers/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained) 문서를 참고하세요. 기본값은 None입니다.
- **`config_kwargs`** (`dict[str, Any], optional`): `AutoConfig.from_pretrained`를 통해 Hugging Face Transformers 설정에 전달되는 키워드 인수입니다. 자세한 내용은 [AutoConfig.from_pretrained](https://huggingface.co/docs/transformers/en/model_doc/auto#transformers.AutoConfig.from_pretrained) 문서를 참고하세요. 기본값은 None입니다.
- **`model_card_data`** (`SparseEncoderModelCardData, optional`): 모델에 대한 정보를 담은 모델 카드 데이터 객체입니다. 모델을 저장할 때 모델 카드를 생성하는 데 사용됩니다. 설정하지 않으면 기본 모델 카드 데이터 객체가 생성됩니다. 기본값은 None입니다.
- **`backend`** (`str, optional`): 추론에 사용할 백엔드입니다. `"torch"`(기본값), `"onnx"`, `"openvino"`일 수 있습니다. 기본값은 `"torch"`입니다.
- **`similarity_fn_name`** (`str or SimilarityFunction, optional`): 사용할 유사도 함수의 이름입니다. 유효한 옵션은 `"cosine"`, `"dot"`, `"euclidean"`, `"manhattan"`입니다. 설정하지 않으면 `similarity()` 또는 `similarity_pairwise()`가 처음 호출될 때 자동으로 `"cosine"`으로 설정됩니다. 기본값은 None입니다.
- **`max_active_dims`** (`int, optional`): 활성(0이 아닌) 출력 차원의 최대 수입니다. 인코딩할 때 재정의할 수 있으며 모델과 함께 저장되고 불러와집니다. 기본값은 None입니다(모델의 기본값 사용).

**예제**

```python
from sentence_transformers import SparseEncoder

# Load a pre-trained SparseEncoder model
model = SparseEncoder('naver/splade-cocondenser-ensembledistil')

# Encode some texts
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]
embeddings = model.encode(sentences)
print(embeddings.shape)
# (3, 30522)

# Get the similarity scores between all sentences
similarities = model.similarity(embeddings, embeddings)
print(similarities)
# tensor([[   35.629,     9.154,     0.098],
#         [    9.154,    27.478,     0.019],
#         [    0.098,     0.019,    29.553]])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L34-L1490)

#### `activation_checkpointing_enable` {#sentence_transformers.sparse_encoder.model.SparseEncoder.activation_checkpointing_enable}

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

#### `active_adapters` {#sentence_transformers.sparse_encoder.model.SparseEncoder.active_adapters}

```python
active_adapters() -> list[str]
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

모델의 현재 활성 어댑터를 가져옵니다. 다중 어댑터 추론(추론을 위해 여러 어댑터를 결합)의 경우, 사용자가 그에 맞게 처리할 수 있도록 모든 활성 어댑터의 리스트를 반환합니다.

(다중 어댑터 추론을 지원하지 않는) 이전 PEFT 버전에서는 `module.active_adapter`가 단일 문자열을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L113-L125)

#### `add_adapter` {#sentence_transformers.sparse_encoder.model.SparseEncoder.add_adapter}

```python
add_adapter(*args, **kwargs) -> None
```

학습을 위해 현재 모델에 새 어댑터를 추가합니다. 어댑터 이름을 전달하지 않으면 PEFT 라이브러리의 관례를 따르도록 어댑터에 기본 이름이 할당됩니다(PEFT에서는 기본 어댑터 이름으로 "default"를 사용합니다).

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter
- **`**kwargs`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L64-L82)

#### `clear_placement_cache` {#sentence_transformers.sparse_encoder.model.SparseEncoder.clear_placement_cache}

```python
clear_placement_cache() -> None
```

캐시된 Accelerate 훅을 지우고, 다음 추론에서 보조 정렬을 다시 수행합니다.

기존 모델에 Accelerate 훅을 연결하거나 교체하거나 제거한 뒤 호출하세요. 첫 추론 호출 이후에 추가된 모듈도 준비합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1811-L1818)

#### `compile` {#sentence_transformers.sparse_encoder.model.SparseEncoder.compile}

```python
compile(*args, **kwargs) -> None
```

추론 속도를 높이기 위해 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 모델의 순전파를 컴파일합니다.

모든 인수는 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 전달됩니다. 추론(예: `encode()` 또는 `predict()`)은 모델을 호출해 순전파를 실행하므로, 모델을 컴파일하면 이러한 호출이 빨라집니다.

!!! tip

    시퀀스 길이가 가변적인 입력에는 `dynamic=True`를 전달하세요. 그러면 컴파일된 커널 하나로 모든 길이를 처리합니다. 명시적으로 `dynamic=False`를 지정하면 새로운 시퀀스 길이가 나올 때마다 모델을 다시 컴파일하므로 상당한 오버헤드가 추가됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L645-L658)

#### `config` {#sentence_transformers.sparse_encoder.model.SparseEncoder.config}

```python
@property
config: PretrainedConfig | None
```

기반 모델의 transformers `PretrainedConfig`입니다.

여러 통합(특히 Deepspeed와 `transformers.Trainer`)은 `model.config.hidden_size`를 직접 읽습니다. `BaseModel`은 `PreTrainedModel`이 아니라 `nn.Sequential`이므로, 이 위임이 없으면 해당 통합은 `AttributeError: 'SentenceTransformer' object has no attribute 'config'`로 비정상 종료됩니다.

`transformers_model`의 설정을 반환하며, 기반 transformers 모델을 찾을 수 없으면(예: StaticEmbedding만으로 이루어진 구성) `None`을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2180-L2192)

#### `cpu` {#sentence_transformers.sparse_encoder.model.SparseEncoder.cpu}

```python
cpu() -> Self
```

모델을 CPU로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1786-L1790)

#### `cuda` {#sentence_transformers.sparse_encoder.model.SparseEncoder.cuda}

```python
cuda(device: int | torch.device | None = None) -> Self
```

모델을 CUDA 장치로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1792-L1796)

#### `decode` {#sentence_transformers.sparse_encoder.model.SparseEncoder.decode}

```python
decode(
    embeddings: torch.Tensor,
    top_k: int | None = None,
) -> list[tuple[str, float]] | list[list[tuple[str, float]]]
```

희소 임베딩을 가중치 내림차순으로 정렬된 (token, weight) 쌍으로 디코딩합니다.

**매개변수**

- **`embeddings`** (`torch.Tensor`): 희소 임베딩 텐서입니다. 단일 임베딩이면 형상이 `(vocab_size,)`, 배치이면 `(batch_size, vocab_size)`입니다.
- **`top_k`** (`int, optional`): 샘플마다 반환할, 가중치가 가장 높은 토큰의 최대 수입니다. `None`이면 0이 아닌 모든 토큰을 반환합니다. 양수여야 합니다. 기본값은 `None`입니다.

**반환값**

- (`list[tuple[str, float]] | list[list[tuple[str, float]]]`): 입력이 1차원이면 `(token, weight)` 튜플의 리스트입니다. 입력이 2차원이면 `(token, weight)` 튜플 리스트의 리스트(샘플마다 하나)입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1389-L1460)

#### `delete_adapter` {#sentence_transformers.sparse_encoder.model.SparseEncoder.delete_adapter}

```python
delete_adapter(*args, **kwargs) -> None
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

기반 모델에서 어댑터의 LoRA 레이어를 삭제합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter
- **`**kwargs`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L149-L164)

#### `device` {#sentence_transformers.sparse_encoder.model.SparseEncoder.device}

```python
@property
device: torch.device
```

실행 장치를 반환합니다. 없으면 모델 텐서의 장치, 그다음 CPU 순으로 대체합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1848-L1870)

#### `disable_adapters` {#sentence_transformers.sparse_encoder.model.SparseEncoder.disable_adapters}

```python
disable_adapters() -> None
```

모델에 연결된 모든 어댑터를 비활성화합니다. 그러면 기반 모델만으로 추론합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L99-L104)

#### `dtype` {#sentence_transformers.sparse_encoder.model.SparseEncoder.dtype}

```python
@property
dtype: torch.dtype | None
```

`torch.dtype`: 모듈의 dtype입니다(모든 모듈 매개변수의 dtype이 같다고 가정합니다).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2218-L2225)

#### `enable_adapters` {#sentence_transformers.sparse_encoder.model.SparseEncoder.enable_adapters}

```python
enable_adapters() -> None
```

모델에 연결된 어댑터를 활성화합니다. 모델은 `self.active_adapter()`를 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L106-L111)

#### `encode` {#sentence_transformers.sparse_encoder.model.SparseEncoder.encode}

```python
encode(
    inputs: list[TextInput] | TextInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    convert_to_tensor: bool = True,
    convert_to_sparse_tensor: bool = True,
    save_to_cpu: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    max_active_dims: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs: Any,
) -> list[Tensor] | Tensor
```

희소 문장 임베딩을 계산합니다.

!!! tip

    `encode()`, `encode_query()`, `encode_document()` 중 무엇을 사용해야 할지 확실하지 않다면, 쿼리와 문서/구절의 구분이 명확한 정보 검색 작업에는 `encode_query()`와 `encode_document()`를 사용하고, 그 밖의 모든 작업에는 `encode()`를 사용하는 것이 가장 좋습니다.

    `encode()`는 가장 일반적인 메서드로 정보 검색을 포함한 모든 작업에 사용할 수 있으며, 모델이 미리 정의된 프롬프트나 작업 유형으로 학습되지 않았다면 세 메서드 모두 동일한 임베딩을 반환한다는 점에 유의하세요.

!!! tip

    `batch_size`를 조정하면 처리 속도를 크게 개선할 수 있습니다. 최적값은 하드웨어, 모델 크기, 정밀도, 입력 길이에 따라 다릅니다. 데이터의 작은 부분 집합에서 몇 가지 배치 크기를 벤치마크해 최적값을 찾으세요.

**매개변수**

- **`inputs`** (`Union[str, List[str]]`): 임베딩할 텍스트입니다.
- **`prompt_name`** (`str, optional`): 인코딩에 사용할 프롬프트의 이름입니다. 생성자에서 설정하거나 모델 설정에서 불러온 `prompts` 딕셔너리의 키여야 합니다. 예를 들어 `prompt_name`이 "query"이고 `prompts`가 {"query": "query: ", ...}이면, 문장이 프롬프트 뒤에 붙으므로 "What is the capital of France?"라는 문장은 "query: What is the capital of France?"로 인코딩됩니다. `prompt`도 설정되어 있으면 이 인수는 무시됩니다. 기본값은 None입니다.
- **`prompt`** (`str, optional`): 인코딩에 사용할 프롬프트입니다. 예를 들어 프롬프트가 "query: "이면, 문장이 프롬프트 뒤에 붙으므로 "What is the capital of France?"라는 문장은 "query: What is the capital of France?"로 인코딩됩니다. `prompt`가 설정되어 있으면 `prompt_name`은 무시됩니다. 기본값은 None입니다.
- **`batch_size`** (`int, optional`): 계산에 사용되는 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): 인코딩할 때 진행 표시줄을 출력할지 여부입니다. 기본값은 None이며, 이 경우 로거의 유효 레벨이 INFO 또는 DEBUG이면 진행 표시줄이 표시됩니다.
- **`convert_to_tensor`** (`bool, optional`): 출력이 쌓아 올린 단일 텐서여야 하는지(True), 개별 텐서의 리스트여야 하는지(False) 여부입니다. 희소 텐서는 슬라이싱하기 어려울 수 있으므로, 이 옵션으로 텐서의 리스트를 대신 출력할 수 있습니다. 기본값은 True입니다.
- **`convert_to_sparse_tensor`** (`bool, optional`): 출력이 희소(COO) 텐서 형식이어야 하는지 여부입니다. 기본값은 True입니다.
- **`save_to_cpu`** (`bool, optional`): 출력을 cpu로 옮길지, 계산된 장치에 그대로 둘지 여부입니다. 기본값은 False입니다.
- **`device`** (`str, torch.device, list, or None, optional`): 계산에 사용할 장치입니다. 다음 중 하나일 수 있습니다.

    - 단일 프로세스 인코딩을 위한 단일 장치 문자열(예: "cuda:0", "cpu")
    - 여러 프로세스에 인코딩을 분산하기 위한 장치 문자열의 리스트(예: ["cuda:0", "cuda:1"], ["cpu", "cpu", "cpu", "cpu"])
    - 모델의 현재 장치를 사용하는 None

      단일 장치를 지정하면 `device_map`이나 Accelerate 훅이 배치를 제어하지 않는 한 모델이 그 장치로 이동합니다. 목록을 제공하면 다중 프로세스 인코딩을 사용합니다. 기본값은 None입니다.

- **`max_active_dims`** (`int, optional`): 모델 출력에서 활성(0이 아닌) 차원의 최대 수입니다. `None`이면 모델 설정의 값을 사용합니다. 기본값은 None입니다. 모델 설정에서도 None이면 활성 차원 수에 제한이 없으며, 모델이 (아직) 높은 희소성을 갖도록 파인튜닝되지 않았다면 느리거나 메모리를 많이 사용할 수 있습니다.
- **`pool`** (`dict, optional`): 다중 프로세스 인코딩을 위해 `start_multi_process_pool()`로 만든 풀입니다. 제공하면 인코딩을 여러 프로세스에 분산합니다. 데이터세트가 크고 여러 GPU를 사용할 수 있을 때 권장합니다. 기본값은 None입니다.
- **`chunk_size`** (`int, optional`): 다중 프로세스 인코딩의 청크 크기입니다. 멀티프로세싱을 사용할 때만, 즉 `pool`이 None이 아니거나 `device`가 리스트일 때만 사용합니다. None이면 적절한 기본값을 계산합니다. 기본값은 None입니다.
- **`**kwargs`**: 모델의 `preprocess`와 `forward`에 전달되는 추가 키워드 인수입니다. 그중 주목할 만한 것은 `processing_kwargs`로, 기반 [`Transformer`](../base/modules.md#sentence_transformers.base.modules.Transformer)에 설정된 프로세서 kwargs를 이 호출에 한해 재정의할 수 있습니다(예: `processing_kwargs={"text": {"max_length": 256, "truncation": True}}`). 사용할 수 있는 구조는 [`Transformer.preprocess`](../base/modules.md#sentence_transformers.base.modules.Transformer.preprocess)를 참고하세요.

**반환값**

- (`Union[list[Tensor], Tensor]`): 기본적으로 형상이 [num_inputs, output_dimension]인 2차원 torch 희소 텐서가 반환됩니다. 문자열 입력을 하나만 제공하면 출력은 형상이 [output_dimension]인 1차원 텐서입니다. `convert_to_tensor`가 False이면 대신 개별 텐서의 리스트가 반환됩니다.

**예제**

```python
from sentence_transformers import SparseEncoder

# Load a pre-trained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Encode some texts
sentences = [
    "The weather is lovely today.",
    "It's so sunny outside!",
    "He drove to the stadium.",
]
embeddings = model.encode(sentences)
print(embeddings.shape)
# (3, 30522)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L594-L765)

#### `encode_document` {#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_document}

```python
encode_document(
    inputs: list[TextInput] | TextInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    convert_to_tensor: bool = True,
    convert_to_sparse_tensor: bool = True,
    save_to_cpu: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    max_active_dims: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs: Any,
) -> list[Tensor] | Tensor
```

문서/구절 표현에 특별히 최적화된 임베딩을 계산합니다.

이 메서드는 `encode()`의 특화된 버전으로, 정확히 다음 두 가지가 다릅니다.

1. `prompt_name`이나 `prompt`를 제공하지 않으면 다음 후보 중 처음으로 사용할 수 있는 프롬프트를 사용합니다: `"document"`, `"passage"`, `"corpus"`(이 순서로 확인합니다).
2. `task`를 "document"로 설정합니다. 모델에 [`Router`](../base/modules.md#sentence_transformers.base.modules.Router) 모듈이 있으면 "document" 작업 유형을 사용해 입력을 적절한 하위 모듈로 라우팅합니다.

!!! tip

    `batch_size`를 조정하면 처리 속도를 크게 개선할 수 있습니다. 최적값은 하드웨어, 모델 크기, 정밀도, 입력 길이에 따라 다릅니다. 데이터의 작은 부분 집합에서 몇 가지 배치 크기를 벤치마크해 최적값을 찾으세요.

그 밖의 모든 매개변수는 `encode()`와 동일합니다. 전체 매개변수 문서는 `encode()`를 참고하세요.

**예제**

```python
from sentence_transformers import SparseEncoder

# Load a pre-trained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Encode some texts
sentences = [
    "This research paper discusses the effects of climate change on marine life.",
    "The article explores the history of artificial intelligence development.",
    "This document contains technical specifications for the new product line.",
]
embeddings = model.encode_document(sentences)
print(embeddings.shape)
# (3, 30522)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L444-L518)

#### `encode_query` {#sentence_transformers.sparse_encoder.model.SparseEncoder.encode_query}

```python
encode_query(
    inputs: list[TextInput] | TextInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    convert_to_tensor: bool = True,
    convert_to_sparse_tensor: bool = True,
    save_to_cpu: bool = False,
    device: str | torch.device | list[str | torch.device] | None = None,
    max_active_dims: int | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs: Any,
) -> list[Tensor] | Tensor
```

쿼리 표현에 특별히 최적화된 임베딩을 계산합니다.

이 메서드는 `encode()`의 특화된 버전으로, 정확히 다음 두 가지가 다릅니다.

1. `prompt_name`이나 `prompt`를 제공하지 않으면 모델의 `prompts` 딕셔너리에 있는 `"query"` 프롬프트를 사용합니다. 이 프롬프트의 기본값은 빈 문자열이며, 그래서 `default_prompt_name`으로 대체되지 않습니다.
2. `task`를 "query"로 설정합니다. 모델에 [`Router`](../base/modules.md#sentence_transformers.base.modules.Router) 모듈이 있으면 "query" 작업 유형을 사용해 입력을 적절한 하위 모듈로 라우팅합니다.

!!! tip

    `batch_size`를 조정하면 처리 속도를 크게 개선할 수 있습니다. 최적값은 하드웨어, 모델 크기, 정밀도, 입력 길이에 따라 다릅니다. 데이터의 작은 부분 집합에서 몇 가지 배치 크기를 벤치마크해 최적값을 찾으세요.

그 밖의 모든 매개변수는 `encode()`와 동일합니다. 전체 매개변수 문서는 `encode()`를 참고하세요.

**예제**

```python
from sentence_transformers import SparseEncoder

# Load a pre-trained SparseEncoder model
model = SparseEncoder("naver/splade-cocondenser-ensembledistil")

# Encode some texts
queries = [
    "What are the effects of climate change?",
    "History of artificial intelligence",
    "Technical specifications product XYZ",
]
embeddings = model.encode_query(queries)
print(embeddings.shape)
# (3, 30522)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L297-L368)

#### `evaluate` {#sentence_transformers.sparse_encoder.model.SparseEncoder.evaluate}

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

#### `get_adapter_state_dict` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_adapter_state_dict}

```python
get_adapter_state_dict(*args, **kwargs) -> dict
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

지정된 adapter_name 어댑터의 가중치 텐서만 담은 어댑터 state dict를 가져옵니다. adapter_name을 전달하지 않으면 활성 어댑터를 사용합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict
- **`**kwargs`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L130-L147)

#### `get_backend` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_backend}

```python
get_backend() -> Literal['torch', 'onnx', 'openvino']
```

추론에 사용되는 백엔드를 반환합니다. "torch", "onnx", "openvino" 중 하나일 수 있습니다.

**반환값**

- (`str`): 추론에 사용되는 백엔드입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L444-L450)

#### `get_device_name` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_device_name}

```python
get_device_name() -> str
```

기본 장치를 선택하며, Neuron이나 HPU가 감지되면 CPU를 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L216-L219)

#### `get_embedding_dimension` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_embedding_dimension}

```python
get_embedding_dimension() -> int | None
```

`SparseEncoder.encode()` 출력의 차원 수를 반환합니다.

[`SentenceTransformer`](../sentence_transformer/model.md#sentence_transformers.sentence_transformer.model.SentenceTransformer)와 달리 희소 인코더는 `truncate_dim`을 지원하지 않으므로, 파이프라인의 마지막 모듈에서 나온 원래 출력 차원을 반환합니다.

**반환값**

- (`int or None`): `encode` 출력의 차원 수입니다. 알 수 없으면 `None`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L976-L999)

#### `get_max_seq_length` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_max_seq_length}

```python
get_max_seq_length() -> int | None
```

대신 `max_seq_length` 프로퍼티를 사용하세요.

모델의 첫 번째 모듈이 받을 수 있는 최대 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 모델이 받을 수 있는 최대 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L521-L532)

#### `get_model_kwargs` {#sentence_transformers.sparse_encoder.model.SparseEncoder.get_model_kwargs}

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

#### `gradient_checkpointing_enable` {#sentence_transformers.sparse_encoder.model.SparseEncoder.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(
    gradient_checkpointing_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> None
```

이전 인수 이름을 사용하는, `activation_checkpointing_enable()`의 별칭입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1695-L1701)

#### `intersection` {#sentence_transformers.sparse_encoder.model.SparseEncoder.intersection}

```python
@staticmethod
intersection(embeddings_1: torch.Tensor, embeddings_2: torch.Tensor) -> Tensor
```

요소별 곱셈으로 두 희소 임베딩의 교집합을 계산합니다.

각 차원에서 결과는 두 임베딩의 최소 기여도를 유지하며, 두 입력이 모두 양수인 차원(즉 공유하는 활성 차원)만 남깁니다. `decode()`와 함께 사용하면 토큰 수준의 일치 확인과 해석에 유용합니다.

**매개변수**

- **`embeddings_1`** (`torch.Tensor`): 형상이 `(vocab_size,)`인 첫 번째 임베딩 텐서입니다.
- **`embeddings_2`** (`torch.Tensor`): 형상이 `(vocab_size,)` 또는 `(batch_size, vocab_size)`인 두 번째 임베딩 텐서입니다.

**반환값**

- (`torch.Tensor`): `embeddings_2`와 형상이 같은 희소 교집합 텐서입니다.

**예제**

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
query_emb = model.encode_query("What is AI?")
doc_emb = model.encode_document("Artificial intelligence is a branch of computer science.")
shared = model.intersection(query_emb, doc_emb)
print(model.decode(shared, top_k=5))
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1324-L1387)

#### `is_singular_input` {#sentence_transformers.sparse_encoder.model.SparseEncoder.is_singular_input}

```python
is_singular_input(inputs: Any) -> bool
```

입력이 단일 예제인지 예제의 배치인지 확인합니다.

리스트는 배치 축이지만 예외가 하나 있습니다. 대화(role/content 메시지 딕셔너리의 리스트)는 단일 예제이며, 이는 채팅 템플릿이 메시지 리스트를 읽는 방식과 일치합니다. 단일 메시지의 배치는 `[[msg]]`처럼 한 턴짜리 대화로 전달할 수 있습니다.

**매개변수**

- **`inputs`**: 확인할 입력입니다.

**반환값**

- (`bool`): 입력이 단일 예제이면 True, 배치이면 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L727-L755)

#### `load_adapter` {#sentence_transformers.sparse_encoder.model.SparseEncoder.load_adapter}

```python
load_adapter(*args, **kwargs) -> None
```

파일 또는 원격 Hub 폴더에서 어댑터 가중치를 불러옵니다. 어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter
- **`**kwargs`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L46-L62)

#### `max_seq_length` {#sentence_transformers.sparse_encoder.model.SparseEncoder.max_seq_length}

```python
@property
max_seq_length: int
```

모델의 최대 입력 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`int`): 최대 입력 시퀀스 길이입니다.

**예제**

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
print(model.max_seq_length)
# => 512
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1235-L1251)

#### `merge` {#sentence_transformers.sparse_encoder.model.SparseEncoder.merge}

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

#### `modalities` {#sentence_transformers.sparse_encoder.model.SparseEncoder.modalities}

```python
@property
modalities: list[Modality]
```

이 모델이 지원하는 모달리티의 리스트를 반환합니다. 예: `["text"]` 또는 `["text", "image", "message"]`.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L453-L455)

#### `preprocess` {#sentence_transformers.sparse_encoder.model.SparseEncoder.preprocess}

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

#### `processor` {#sentence_transformers.sparse_encoder.model.SparseEncoder.processor}

```python
@property
processor: Any
```

이 모델이 사용하는 프로세서를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2132-L2136)

#### `push_to_hub` {#sentence_transformers.sparse_encoder.model.SparseEncoder.push_to_hub}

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

#### `save_pretrained` {#sentence_transformers.sparse_encoder.model.SparseEncoder.save_pretrained}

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

#### `set_adapter` {#sentence_transformers.sparse_encoder.model.SparseEncoder.set_adapter}

```python
set_adapter(*args, **kwargs) -> None
```

모델이 특정 어댑터를 사용하도록 강제하고 다른 어댑터를 비활성화해 해당 어댑터를 설정합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter
- **`**kwargs`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L84-L97)

#### `set_pooling_include_prompt` {#sentence_transformers.sparse_encoder.model.SparseEncoder.set_pooling_include_prompt}

```python
set_pooling_include_prompt(include_prompt: bool) -> None
```

모델에 풀링 레이어가 있으면 그 레이어의 `include_prompt` 어트리뷰트를 설정합니다.

이는 풀링 전략에서 프롬프트를 제외해야 하는 모델, 예를 들어 [`Pooling`](../sentence_transformer/modules.md#sentence_transformers.sentence_transformer.modules.Pooling) 레이어가 있는 CSR 모델에 유용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L877-L887)

#### `similarity` {#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity}

```python
similarity(
    embeddings1: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    embeddings2: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
) -> Tensor
```

두 임베딩 모음 사이의 유사도를 계산합니다. 출력은 첫 번째 매개변수의 모든 임베딩과 두 번째 매개변수의 모든 임베딩 사이의 유사도 점수를 담은 행렬입니다. 이는 각 임베딩 쌍 사이의 유사도를 계산하는 `similarity_pairwise`와 다릅니다. 이 메서드는 fp32 정밀도의 임베딩만 지원하며 양자화된 임베딩은 처리하지 않습니다.

**매개변수**

- **`embeddings1`** (`Union[Tensor, ndarray]`): 형상이 [num_embeddings_1, embedding_dim] 또는 [embedding_dim]인 numpy 배열이나 torch 텐서입니다.
- **`embeddings2`** (`Union[Tensor, ndarray]`): 형상이 [num_embeddings_2, embedding_dim] 또는 [embedding_dim]인 numpy 배열이나 torch 텐서입니다.

**반환값**

- (`Tensor`): 유사도 점수를 담은, 형상이 [num_embeddings_1, num_embeddings_2]인 torch 텐서입니다.

**예제**

```text
.. code-block:: python

   >>> model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
   >>> sentences = [
   ...     "The weather is so nice!",
   ...     "It's so sunny outside.",
   ...     "He's driving to the movie theater.",
   ...     "She's going to the cinema.",
   ... ]
   >>> embeddings = model.encode(sentences)
   >>> model.similarity(embeddings, embeddings)
   tensor([[   30.953,    12.871,     0.000,     0.011],
           [   12.871,    27.505,     0.580,     0.578],
           [    0.000,     0.580,    36.068,    15.301],
           [    0.011,     0.578,    15.301,    39.466]])
   >>> model.similarity_fn_name
   "dot"
   >>> model.similarity_fn_name = "cosine"
   >>> model.similarity(embeddings, embeddings)
   tensor([[    1.000,     0.441,     0.000,     0.000],
           [    0.441,     1.000,     0.018,     0.018],
           [    0.000,     0.018,     1.000,     0.406],
           [    0.000,     0.018,     0.406,     1.000]])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L889-L934)

#### `similarity_fn_name` {#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity_fn_name}

```python
@property
similarity_fn_name: Literal['cosine', 'dot', 'euclidean', 'manhattan']
```

`SparseEncoder.similarity()`와 `SparseEncoder.similarity_pairwise()`가 사용하는 유사도 함수의 이름을 반환합니다.

**반환값**

- (`Literal["cosine", "dot", "euclidean", "manhattan"]`): 유사도 함수의 이름입니다. 명시적으로 설정하지 않았다면 처음 접근할 때 기본값인 "dot"으로 설정됩니다.

**예제**

```python
>>> model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
>>> model.similarity_fn_name
'dot'
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L842-L856)

#### `similarity_pairwise` {#sentence_transformers.sparse_encoder.model.SparseEncoder.similarity_pairwise}

```python
similarity_pairwise(
    embeddings1: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
    embeddings2: Tensor | np.ndarray | list[Tensor] | list[np.ndarray],
) -> Tensor
```

두 임베딩 모음 사이의 유사도를 계산합니다. 출력은 각 임베딩 쌍 사이의 유사도 점수를 담은 벡터입니다. 이 메서드는 fp32 정밀도의 임베딩만 지원하며 양자화된 임베딩은 처리하지 않습니다.

**매개변수**

- **`embeddings1`** (`Union[Tensor, ndarray]`): 형상이 [num_embeddings, embedding_dim] 또는 [embedding_dim]인 numpy 배열이나 torch 텐서입니다.
- **`embeddings2`** (`Union[Tensor, ndarray]`): 형상이 [num_embeddings, embedding_dim] 또는 [embedding_dim]인 numpy 배열이나 torch 텐서입니다.

**반환값**

- (`Tensor`): 쌍별 유사도 점수를 담은, 형상이 [num_embeddings]인 torch 텐서입니다.

**예제**

```text
.. code-block:: python

   >>> model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
   >>> sentences = [
   ...     "The weather is so nice!",
   ...     "It's so sunny outside.",
   ...     "He's driving to the movie theater.",
   ...     "She's going to the cinema.",
   ... ]
   >>> embeddings = model.encode(sentences, convert_to_sparse_tensor=False)
   >>> model.similarity_pairwise(embeddings[::2], embeddings[1::2])
   tensor([12.871, 15.301])
   >>> model.similarity_fn_name
   "dot"
   >>> model.similarity_fn_name = "cosine"
   >>> model.similarity_pairwise(embeddings[::2], embeddings[1::2])
   tensor([0.441, 0.406])
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L936-L974)

#### `sparsity` {#sentence_transformers.sparse_encoder.model.SparseEncoder.sparsity}

```python
@staticmethod
sparsity(embeddings: torch.Tensor) -> dict[str, float]
```

주어진 임베딩의 희소성 통계를 계산합니다. 활성(0이 아닌) 차원의 평균 수와 평균 희소성 비율이 포함됩니다.

단일 임베딩(1차원)이면 해당 임베딩의 값 그대로입니다. 임베딩의 배치(2차원)이면 배치 전체에 대해 평균을 냅니다.

**매개변수**

- **`embeddings`** (`torch.Tensor`): 분석할 임베딩입니다. 1차원 또는 2차원 텐서여야 합니다.

**반환값**

- (`dict[str, float]`): `"active_dims"`(평균 활성 차원 수)와 `"sparsity_ratio"`(평균 희소성 비율)를 담은 딕셔너리입니다.

**예제**

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-cocondenser-ensembledistil")
embeddings = model.encode(["The weather is so nice!", "It's so sunny outside."])
stats = model.sparsity(embeddings)
print(stats)
# => {'active_dims': 44.0, 'sparsity_ratio': 0.9985584020614624}
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1173-L1232)

#### `splade_pooling_chunk_size` {#sentence_transformers.sparse_encoder.model.SparseEncoder.splade_pooling_chunk_size}

```python
@property
splade_pooling_chunk_size: int | None
```

SpladePooling 모듈이 있으면 그 청크 크기를 반환합니다.

이 청크 크기는 시퀀스 길이 차원을 따른 크기(즉 청크당 토큰 수)입니다. None이면 전체 시퀀스를 한 번에 처리합니다. 더 작은 청크를 사용하면 메모리 사용량이 줄지만 학습과 추론 속도가 느려질 수 있습니다. 기본값은 None입니다.

이 프로퍼티는 SPLADE 아키텍처 모델에서만 의미가 있습니다. CSR 아키텍처 모델(Transformer + Pooling + SparseAutoEncoder)에서는 None을 반환합니다.

**반환값**

- (`int or None`): 청크 크기입니다. SpladePooling을 찾을 수 없거나 chunk_size가 설정되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1293-L1311)

#### `start_multi_process_pool` {#sentence_transformers.sparse_encoder.model.SparseEncoder.start_multi_process_pool}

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

#### `stop_multi_process_pool` {#sentence_transformers.sparse_encoder.model.SparseEncoder.stop_multi_process_pool}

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

#### `supports` {#sentence_transformers.sparse_encoder.model.SparseEncoder.supports}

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

#### `to` {#sentence_transformers.sparse_encoder.model.SparseEncoder.to}

```python
to(*args: Any, **kwargs: Any) -> Self
```

[`torch.nn.Module.to()`](https://pytorch.org/docs/stable/generated/torch.nn.Module.to.html)가 하는 것처럼 매개변수와 버퍼를 옮기거나 형 변환합니다.

이 경고는 accelerate가 백본 자체의 `to`에 패치하는 경고와 같은 것으로, 이 호출 아래의 `nn.Module._apply` 재귀는 그 경고에 도달하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1771-L1784)

#### `tokenize` {#sentence_transformers.sparse_encoder.model.SparseEncoder.tokenize}

```python
tokenize(
    texts: list[str] | list[dict] | list[tuple[str, str]],
    **kwargs,
) -> dict[str, Tensor]
```

`tokenize`는 사용 중단되었습니다. 대신 `preprocess`를 사용하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L718-L725)

#### `tokenizer` {#sentence_transformers.sparse_encoder.model.SparseEncoder.tokenizer}

```python
@property
tokenizer: Any
```

이 모델이 사용하는 토크나이저를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2113-L2117)

#### `transformers_model` {#sentence_transformers.sparse_encoder.model.SparseEncoder.transformers_model}

```python
@property
transformers_model: PreTrainedModel | None
```

기반 transformers PreTrainedModel 인스턴스가 있으면 가져오는 프로퍼티입니다. 모델에 기반 transformers 모델이 여러 개 있을 수 있지만, 이 프로퍼티는 모듈 계층에서 처음 발견한 것을 반환한다는 점에 유의하세요.

**반환값**

- (`PreTrainedModel or None`): 기반 transformers 모델이며, 찾을 수 없으면 None입니다.

**예제**

```python
from sentence_transformers import SparseEncoder

model = SparseEncoder("naver/splade-v3")

# You can now access the underlying transformers model
transformers_model = model.transformers_model
print(type(transformers_model))
# => <class 'transformers.models.bert.modeling_bert.BertForMaskedLM'>
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model.py#L1262-L1283)


## SparseEncoderModelCardData

### `SparseEncoderModelCardData` {#sentence_transformers.sparse_encoder.model_card.SparseEncoderModelCardData}

```python
class sentence_transformers.sparse_encoder.model_card.SparseEncoderModelCardData(
    language: str | list[str] | None = list(),
    license: str | None = None,
    model_name: str | None = None,
    model_id: str | None = None,
    train_datasets: list[dict[str, str]] = list(),
    eval_datasets: list[dict[str, str]] = list(),
    task_name: str | None = None,
    tags: list[str] = lambda: ['sentence-transformers', 'sparse-encoder', 'sparse'](),
    local_files_only: bool = False,
    generate_widget_examples: bool = True,
)
```

기반 클래스: `BaseModelCardData`

모델 카드에 사용되는 데이터를 저장하는 데이터 클래스입니다.

**매개변수**

- **`language`** (`Optional[Union[str, List[str]]]`): 모델의 언어로, 문자열 또는 리스트입니다. 예: "en" 또는 ["en", "de", "nl"]
- **`license`** (`Optional[str]`): 모델의 라이선스입니다. 예: "apache-2.0", "mit", "cc-by-nc-sa-4.0"
- **`model_name`** (`Optional[str]`): 보기 좋은 모델 이름입니다. 예: "SparseEncoder based on answerdotai/ModernBERT-base".
- **`model_id`** (`Optional[str]`): 모델을 Hub에 푸시할 때의 모델 ID입니다. 예: "tomaarsen/se-mpnet-base-ms-marco".
- **`train_datasets`** (`List[Dict[str, str]]`): 학습 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}, {"name": "STSB"}]
- **`eval_datasets`** (`List[Dict[str, str]]`): 평가 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"id": "mteb/stsbenchmark-sts"}]
- **`task_name`** (`str`): 사람이 읽을 수 있는 형태로 적은, 모델이 학습된 작업입니다. 예: "semantic search and sparse retrieval".
- **`tags`** (`Optional[List[str]]`): 모델의 태그 리스트입니다. 예: ["sentence-transformers", "sparse-encoder"].
- **`local_files_only`** (`bool`): True이면 Hub에서 데이터세트나 기반 모델 정보를 찾으려고 하지 않습니다. 기본값은 False입니다.
- **`generate_widget_examples`** (`bool`): True이면 평가 또는 학습 데이터세트에서 위젯 예제를 생성하고 유사도를 계산합니다. 기본값은 True입니다.

!!! tip

    탄소 배출량을 자동으로 추적해 모델 카드에 포함하려면 [codecarbon](https://github.com/mlco2/codecarbon)을 설치하세요.

예제:

```text
.. code-block:: python

   >>> model = SparseEncoder(
   ...     "microsoft/mpnet-base",
   ...     model_card_data=SparseEncoderModelCardData(
   ...         model_id="tomaarsen/se-mpnet-base-allnli",
   ...         train_datasets=[{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}],
   ...         eval_datasets=[{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}],
   ...         license="apache-2.0",
   ...         language="en",
   ...     ),
   ... )
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sparse_encoder/model_card.py#L24-L154)
