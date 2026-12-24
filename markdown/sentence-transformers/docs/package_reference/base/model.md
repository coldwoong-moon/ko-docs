<!-- 원문: https://www.sbert.net/docs/package_reference/base/model.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델

## BaseModel

Sentence Transformers 라이브러리에 있는 모든 모델의 기반 클래스입니다.

### `BaseModel` {#sentence_transformers.base.model.BaseModel}

```python
class sentence_transformers.base.model.BaseModel(
    model_name_or_path: str | None = None,
    *,
    modules: list[nn.Module] | OrderedDict[str, nn.Module] | None = None,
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
    model_card_data: CardData | None = None,
    backend: Literal['torch', 'onnx', 'openvino'] = 'torch',
)
```

기반 클래스: `nn.Sequential`, `PeftAdapterMixin`, `ABC`

SentenceTransformer, SparseEncoder, CrossEncoder 모델의 기반 클래스입니다.

이 클래스는 다음에 대한 공통 기능을 제공합니다.

- 모델 불러오기(Hub나 로컬 경로에서 불러오기 또는 새 모델 생성)
- 모델 저장(디스크 및 Hub)
- 장치 관리
- 모듈 아키텍처(순차 구성)
- 설정 관리
- 토크나이저/프로세서 접근

모든 모델은 nn.Sequential을 상속하며, 순전파에서 순차적으로 호출되는 일련의 모듈로 구성됩니다.

BaseModel 인스턴스를 초기화합니다.

**매개변수**

- **`model_name_or_path`** (`str, optional`): 디스크의 파일 경로이면 해당 경로에서 모델을 불러옵니다. 그렇지 않으면 사전 학습된 모델의 다운로드를 시도합니다. 실패하면 해당 이름의 Hugging Face Hub 모델로 모델 구성을 시도합니다. 기본값은 None입니다.
- **`modules`** (`list[nn.Module], optional`): 순차적으로 호출되는 torch 모듈의 리스트입니다. 사용자 지정 모델을 처음부터 만드는 데 사용할 수 있습니다. 기본값은 None입니다.
- **`device`** (`str, optional`): 계산에 사용할 장치(`"cuda"`, `"cpu"`, `"mps"`, `"npu"`, `"neuron"` 등)입니다. None이면 GPU를 사용할 수 있는지 확인합니다. `model_kwargs`를 통해 `device_map`을 제공하면 그것이 장치 배치를 제어하고 이 인수는 무시됩니다. 기본값은 None입니다.
- **`prompts`** (`dict[str, str], optional`): 모델에 사용할 프롬프트의 딕셔너리입니다. 키는 프롬프트 이름이고 값은 프롬프트 텍스트입니다. 프롬프트 텍스트는 추론 중에 모든 텍스트 앞에 붙습니다. 예: `{"query": "query: ", "passage": "passage: "}`. 모델에 저장된 프롬프트가 있으면 직접 만든 프롬프트를 전달해 재정의하거나, `{"query": "", "document": ""}`를 전달해 비활성화할 수 있습니다. 기본값은 None입니다.
- **`default_prompt_name`** (`str, optional`): 기본으로 사용할 프롬프트의 이름입니다. 설정하지 않으면 프롬프트를 적용하지 않습니다. 기본값은 None입니다.
- **`cache_folder`** (`str, optional`): 모델을 저장할 경로입니다. `SENTENCE_TRANSFORMERS_HOME` 환경 변수로 설정할 수도 있습니다. 기본값은 None입니다.
- **`trust_remote_code`** (`bool, optional`): Hub의 자체 모델링 파일에 정의된 사용자 지정 모델을 허용할지 여부입니다. Hub에 있는 코드를 로컬 머신에서 실행하므로, 신뢰할 수 있고 코드를 읽어 본 저장소에 대해서만 `True`로 설정하세요. 기본값은 False입니다.
- **`revision`** (`str, optional`): 사용할 특정 모델 버전입니다. Hugging Face에 저장된 모델의 브랜치 이름, 태그 이름 또는 커밋 ID일 수 있습니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 확인할지 여부입니다(즉, 모델 다운로드를 시도하지 않습니다). 기본값은 False입니다.
- **`token`** (`bool or str, optional`): 더 높은 Hub 속도 제한과, 계정이 읽을 수 있는 비공개 또는 접근 제한(gated) 모델에 대한 접근을 위한 Hugging Face 인증 토큰입니다. 기본값은 None이며, 이 경우 `HF_TOKEN` 또는 `hf auth login`으로 저장된 자격 증명을 사용할 수 있으면 사용합니다.
- **`use_kernels`** (`bool, optional`): 모델과 장치가 지원하는 기본 커널을 활성화합니다. torch 백엔드와 호환되는 커널 의존성이 필요합니다. 기본값은 False입니다.
- **`kernel_config`** (`KernelConfig, optional`): 커널 매핑을 재정의합니다. 설정을 제공하면 커널도 활성화됩니다. 이 설정은 런타임에만 적용됩니다. 기본값은 None입니다.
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
- **`model_card_data`** (`CardData, optional`): 모델에 대한 정보를 담은 모델 카드 데이터 객체입니다. 모델을 저장할 때 모델 카드를 생성하는 데 사용됩니다. 설정하지 않으면 기본 모델 카드 데이터 객체가 생성됩니다. 기본값은 None입니다.
- **`backend`** (`str, optional`): 추론에 사용할 백엔드입니다. `"torch"`(기본값), `"onnx"`, `"openvino"`일 수 있습니다. 기본값은 `"torch"`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L68-L2262)

#### `activation_checkpointing_enable` {#sentence_transformers.base.model.BaseModel.activation_checkpointing_enable}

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

#### `clear_placement_cache` {#sentence_transformers.base.model.BaseModel.clear_placement_cache}

```python
clear_placement_cache() -> None
```

캐시된 Accelerate 훅을 지우고, 다음 추론에서 보조 정렬을 다시 수행합니다.

기존 모델에 Accelerate 훅을 연결하거나 교체하거나 제거한 뒤 호출하세요. 첫 추론 호출 이후에 추가된 모듈도 준비합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1811-L1818)

#### `compile` {#sentence_transformers.base.model.BaseModel.compile}

```python
compile(*args, **kwargs) -> None
```

추론 속도를 높이기 위해 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 모델의 순전파를 컴파일합니다.

모든 인수는 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 전달됩니다. 추론(예: `encode()` 또는 `predict()`)은 모델을 호출해 순전파를 실행하므로, 모델을 컴파일하면 이러한 호출이 빨라집니다.

!!! tip

    시퀀스 길이가 가변적인 입력에는 `dynamic=True`를 전달하세요. 그러면 컴파일된 커널 하나로 모든 길이를 처리합니다. 명시적으로 `dynamic=False`를 지정하면 새로운 시퀀스 길이가 나올 때마다 모델을 다시 컴파일하므로 상당한 오버헤드가 추가됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L645-L658)

#### `config` {#sentence_transformers.base.model.BaseModel.config}

```python
@property
config: PretrainedConfig | None
```

기반 모델의 transformers `PretrainedConfig`입니다.

여러 통합(특히 Deepspeed와 `transformers.Trainer`)은 `model.config.hidden_size`를 직접 읽습니다. `BaseModel`은 `PreTrainedModel`이 아니라 `nn.Sequential`이므로, 이 위임이 없으면 해당 통합은 `AttributeError: 'SentenceTransformer' object has no attribute 'config'`로 비정상 종료됩니다.

`transformers_model`의 설정을 반환하며, 기반 transformers 모델을 찾을 수 없으면(예: StaticEmbedding만으로 이루어진 구성) `None`을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2180-L2192)

#### `cpu` {#sentence_transformers.base.model.BaseModel.cpu}

```python
cpu() -> Self
```

모델을 CPU로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1786-L1790)

#### `cuda` {#sentence_transformers.base.model.BaseModel.cuda}

```python
cuda(device: int | torch.device | None = None) -> Self
```

모델을 CUDA 장치로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1792-L1796)

#### `device` {#sentence_transformers.base.model.BaseModel.device}

```python
@property
device: torch.device
```

실행 장치를 반환합니다. 없으면 모델 텐서의 장치, 그다음 CPU 순으로 대체합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1848-L1870)

#### `dtype` {#sentence_transformers.base.model.BaseModel.dtype}

```python
@property
dtype: torch.dtype | None
```

`torch.dtype`: 모듈의 dtype입니다(모든 모듈 매개변수의 dtype이 같다고 가정합니다).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2218-L2225)

#### `evaluate` {#sentence_transformers.base.model.BaseModel.evaluate}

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

#### `get_backend` {#sentence_transformers.base.model.BaseModel.get_backend}

```python
get_backend() -> Literal['torch', 'onnx', 'openvino']
```

추론에 사용되는 백엔드를 반환합니다. "torch", "onnx", "openvino" 중 하나일 수 있습니다.

**반환값**

- (`str`): 추론에 사용되는 백엔드입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L444-L450)

#### `get_device_name` {#sentence_transformers.base.model.BaseModel.get_device_name}

```python
get_device_name() -> str
```

모델 로딩과 다중 프로세스 풀에 사용할 기본 장치를 선택합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1843-L1845)

#### `get_max_seq_length` {#sentence_transformers.base.model.BaseModel.get_max_seq_length}

```python
get_max_seq_length() -> int | None
```

대신 `max_seq_length` 프로퍼티를 사용하세요.

모델의 첫 번째 모듈이 받을 수 있는 최대 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 모델이 받을 수 있는 최대 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L521-L532)

#### `get_model_kwargs` {#sentence_transformers.base.model.BaseModel.get_model_kwargs}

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

#### `gradient_checkpointing_enable` {#sentence_transformers.base.model.BaseModel.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(
    gradient_checkpointing_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> None
```

이전 인수 이름을 사용하는, `activation_checkpointing_enable()`의 별칭입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1695-L1701)

#### `is_singular_input` {#sentence_transformers.base.model.BaseModel.is_singular_input}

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

#### `max_seq_length` {#sentence_transformers.base.model.BaseModel.max_seq_length}

```python
@property
max_seq_length: int | None
```

모델의 최대 입력 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 최대 입력 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2139-L2146)

#### `merge` {#sentence_transformers.base.model.BaseModel.merge}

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

#### `modalities` {#sentence_transformers.base.model.BaseModel.modalities}

```python
@property
modalities: list[Modality]
```

이 모델이 지원하는 모달리티의 리스트를 반환합니다. 예: `["text"]` 또는 `["text", "image", "message"]`.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L453-L455)

#### `preprocess` {#sentence_transformers.base.model.BaseModel.preprocess}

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
- **`**kwargs`**: 입력 모듈의 `preprocess`로 전달됩니다. [`Transformer`](modules.md#sentence_transformers.base.modules.Transformer) 입력 모듈의 경우 특히 `processing_kwargs`가 포함되며, 이는 모듈에 설정된 프로세서 kwargs를 이 호출에 한해 재정의합니다([`Transformer.preprocess`](modules.md#sentence_transformers.base.modules.Transformer.preprocess) 참고).

**반환값**

- (`dict[str, Tensor | Any]`): 전처리된 입력이 담긴 텐서의 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L660-L716)

#### `processor` {#sentence_transformers.base.model.BaseModel.processor}

```python
@property
processor: Any
```

이 모델이 사용하는 프로세서를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2132-L2136)

#### `push_to_hub` {#sentence_transformers.base.model.BaseModel.push_to_hub}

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

#### `save_pretrained` {#sentence_transformers.base.model.BaseModel.save_pretrained}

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

#### `save_to_hub` {#sentence_transformers.base.model.BaseModel.save_to_hub}

```python
save_to_hub(
    repo_id: str,
    organization: str | None = None,
    token: str | None = None,
    private: bool | None = None,
    safe_serialization: bool = True,
    commit_message: str = 'Add new model.',
    local_model_path: str | None = None,
    exist_ok: bool = False,
    replace_model_card: bool = False,
    train_datasets: list[str] | None = None,
) -> str
```

사용 중단되었습니다. 대신 `push_to_hub`를 사용하세요.

이 모델의 모든 요소를 새 HuggingFace Hub 저장소에 업로드합니다.

**매개변수**

- **`repo_id`** (`str`): 사용자 또는 조직을 포함한, Hub에 있는 모델의 저장소 이름입니다.
- **`organization`** (`str, optional`): 사용 중단되었습니다. 대신 `repo_id`에 조직을 포함하세요(예: `"organization/repo_id"`).
- **`token`** (`str, optional`): 인증 토큰입니다. 참고: https://huggingface.co/settings/token
- **`private`** (`bool, optional`): 비공개 모델을 호스팅하려면 true로 설정하세요.
- **`safe_serialization`** (`bool, optional`): true이면 safetensors를 사용해 모델을 저장합니다. false이면 전통적인 PyTorch 방식으로 모델을 저장합니다.
- **`commit_message`** (`str, optional`): 푸시할 때 사용할 커밋 메시지입니다.
- **`local_model_path`** (`str, optional`): 로컬에 있는 모델의 경로입니다. 설정하면 이 파일 경로가 업로드됩니다. 그렇지 않으면 현재 모델이 업로드됩니다.
- **`exist_ok`** (`bool, optional`): true이면 기존 저장소에 저장해도 됩니다. false이면 새 저장소에만 저장할 수 있습니다.
- **`replace_model_card`** (`bool, optional`): true이면 허브의 기존 모델 카드를 자동으로 생성된 모델 카드로 교체합니다.
- **`train_datasets`** (`List[str], optional`): 모델 학습에 사용된 데이터세트입니다. 설정하면 데이터세트가 Hub의 모델 카드에 추가됩니다.

**반환값**

- (`str`): Hugging Face Hub의 저장소에 있는 모델 커밋의 URL입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1023-L1088)

#### `start_multi_process_pool` {#sentence_transformers.base.model.BaseModel.start_multi_process_pool}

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

#### `stop_multi_process_pool` {#sentence_transformers.base.model.BaseModel.stop_multi_process_pool}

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

#### `supports` {#sentence_transformers.base.model.BaseModel.supports}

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

#### `to` {#sentence_transformers.base.model.BaseModel.to}

```python
to(*args: Any, **kwargs: Any) -> Self
```

[`torch.nn.Module.to()`](https://pytorch.org/docs/stable/generated/torch.nn.Module.to.html)가 하는 것처럼 매개변수와 버퍼를 옮기거나 형 변환합니다.

이 경고는 accelerate가 백본 자체의 `to`에 패치하는 경고와 같은 것으로, 이 호출 아래의 `nn.Module._apply` 재귀는 그 경고에 도달하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1771-L1784)

#### `tokenize` {#sentence_transformers.base.model.BaseModel.tokenize}

```python
tokenize(
    texts: list[str] | list[dict] | list[tuple[str, str]],
    **kwargs,
) -> dict[str, Tensor]
```

`tokenize`는 사용 중단되었습니다. 대신 `preprocess`를 사용하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L718-L725)

#### `tokenizer` {#sentence_transformers.base.model.BaseModel.tokenizer}

```python
@property
tokenizer: Any
```

이 모델이 사용하는 토크나이저를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2113-L2117)

#### `transformers_model` {#sentence_transformers.base.model.BaseModel.transformers_model}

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

## BaseModelCardData

### `BaseModelCardData` {#sentence_transformers.base.model_card.BaseModelCardData}

```python
class sentence_transformers.base.model_card.BaseModelCardData(
    language: str | list[str] | None = list(),
    license: str | None = None,
    model_name: str | None = None,
    model_id: str | None = None,
    train_datasets: list[dict[str, str]] = list(),
    eval_datasets: list[dict[str, str]] = list(),
    task_name: str | None = 'retrieval',
    tags: list[str] = lambda: ['sentence-transformers', 'sentence-similarity', 'feature-extraction'](),
    local_files_only: bool = False,
    generate_widget_examples: bool = True,
)
```

기반 클래스: `CardData`

모델 카드에 사용되는 데이터를 저장하는 데이터 클래스입니다.

**매개변수**

- **`language`** (`Optional[Union[str, List[str]]]`): 모델의 언어로, 문자열 또는 리스트입니다. 예: "en" 또는 ["en", "de", "nl"]
- **`license`** (`Optional[str]`): 모델의 라이선스입니다. 예: "apache-2.0", "mit", "cc-by-nc-sa-4.0"
- **`model_name`** (`Optional[str]`): 보기 좋은 모델 이름입니다.
- **`model_id`** (`Optional[str]`): 모델을 Hub에 푸시할 때의 모델 ID입니다.
- **`train_datasets`** (`List[Dict[str, str]]`): 학습 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}, {"name": "STSB"}]
- **`eval_datasets`** (`List[Dict[str, str]]`): 평가 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"id": "mteb/stsbenchmark-sts"}]
- **`task_name`** (`str`): 사람이 읽을 수 있는 형태로 적은, 모델이 학습된 작업입니다.
- **`tags`** (`Optional[List[str]]`): 모델의 태그 리스트입니다.
- **`local_files_only`** (`bool`): True이면 Hub에서 데이터세트나 기반 모델 정보를 찾으려고 하지 않습니다. 기본값은 False입니다.
- **`generate_widget_examples`** (`bool`): True이면 평가 또는 학습 데이터세트에서 위젯 예제를 생성하고 유사도를 계산합니다. 기본값은 True입니다.

!!! tip

    탄소 배출량을 자동으로 추적해 모델 카드에 포함하려면 [codecarbon](https://github.com/mlco2/codecarbon)을 설치하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model_card.py#L340-L2061)
