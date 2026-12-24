<!-- 원문: https://www.sbert.net/docs/package_reference/cross_encoder/model.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# CrossEncoder

## CrossEncoder

Cross Encoder에 대한 소개는 [Cross-Encoder](../../cross_encoder/usage/usage.md)를 참고하세요.


### `CrossEncoder` {#sentence_transformers.cross_encoder.model.CrossEncoder}

```python
class sentence_transformers.cross_encoder.model.CrossEncoder(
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
    model_kwargs: dict | None = None,
    processor_kwargs: dict | None = None,
    config_kwargs: dict | None = None,
    use_kernels: bool = False,
    kernel_config: KernelConfig | None = None,
    model_card_data: CrossEncoderModelCardData | None = None,
    backend: Literal['torch', 'onnx', 'openvino'] = 'torch',
    num_labels: int | None = None,
    max_length: int | None = None,
    activation_fn: Callable | None = None,
    keep_in_fp32_modules: list[str] | None = None,
)
```

기반 클래스: `BaseModel`, `FitMixin`

문장 쌍을 입력으로 받아 점수나 레이블을 출력하는 CrossEncoder 모델을 불러오거나 생성합니다.

CrossEncoder는 문장 임베딩을 생성하지 않습니다. 대신 두 문장을 트랜스포머로 함께 처리하고 점수(회귀)나 클래스 확률(분류)을 출력합니다. 따라서 재순위화나 의미적 텍스트 유사도 같은 쌍별 작업에서 더 정확하지만, 개별 문장의 임베딩을 미리 계산할 수는 없습니다.

**매개변수**

- **`model_name_or_path`** (`str, optional`): 디스크의 파일 경로이면 해당 경로에서 모델을 불러옵니다. 그렇지 않으면 사전 학습된 CrossEncoder 모델의 다운로드를 시도합니다. 실패하면 해당 이름의 Hugging Face Hub 모델로 모델 구성을 시도합니다. 기본값은 None입니다.
- **`modules`** (`list[nn.Module], optional`): 순차적으로 호출되는 torch 모듈의 리스트입니다. 사용자 지정 CrossEncoder 모델을 처음부터 만드는 데 사용할 수 있습니다. 기본값은 None입니다.
- **`device`** (`str, optional`): 계산에 사용할 장치(`"cuda"`, `"cpu"`, `"mps"`, `"npu"`, `"neuron"` 등)입니다. None이면 GPU를 사용할 수 있는지 확인합니다. `model_kwargs`를 통해 `device_map`을 제공하면 그것이 장치 배치를 제어하고 이 인수는 무시됩니다. 기본값은 None입니다.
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
- **`config_kwargs`** (`dict[str, Any], optional`): `AutoConfig.from_pretrained`를 통해 Hugging Face Transformers 설정에 전달되는 키워드 인수입니다. 자세한 내용은 [AutoConfig.from_pretrained](https://huggingface.co/docs/transformers/en/model_doc/auto#transformers.AutoConfig.from_pretrained) 문서를 참고하세요. 예를 들어 이 매개변수로 `classifier_dropout`이나 `num_labels`를 설정할 수 있습니다. 기본값은 None입니다.
- **`model_card_data`** (`CrossEncoderModelCardData, optional`): 모델에 대한 정보를 담은 모델 카드 데이터 객체입니다. 모델을 저장할 때 모델 카드를 생성하는 데 사용됩니다. 설정하지 않으면 기본 모델 카드 데이터 객체가 생성됩니다. 기본값은 None입니다.
- **`backend`** (`str, optional`): 추론에 사용할 백엔드입니다. `"torch"`(기본값), `"onnx"`, `"openvino"`일 수 있습니다. 기본값은 `"torch"`입니다.
- **`num_labels`** (`int, optional`): 분류기의 레이블 수입니다. 1이면 CrossEncoder는 연속 점수를 출력하는 회귀 모델입니다. 1보다 크면 여러 점수를 출력하며, 소프트맥스를 적용해 각 클래스의 확률 점수를 얻을 수 있습니다. 기본값은 None입니다.
- **`max_length`** (`int, optional`): 입력 시퀀스의 최대 길이입니다. 더 긴 시퀀스는 잘립니다. None이면 모델의 최대 길이를 사용합니다. 기본값은 None입니다.
- **`activation_fn`** (`Callable, optional`): `predict()` 중에 모델의 로짓 위에 적용하는 활성화 함수입니다. None이면 `num_labels=1`일 때 `nn.Sigmoid()`를, 그렇지 않으면 `nn.Identity()`를 사용합니다. 모델을 저장할 예정이면 `torch.nn.Module`(예: `nn.Identity()`)을 사용하세요. 일반 함수를 사용하면 저장할 때 경고가 발생합니다. 기본값은 None입니다.
- **`keep_in_fp32_modules`** (`list[str], optional`): autocast 상태를 포함해 항상 fp32로 계산하고 반환할 일반 선형 레이어의 경로입니다. 매개변수의 저장 방식은 변경되지 않습니다. None이면 저장된 선택을 상속하며, 저장된 선택이 없는 모델에서는 아무것도 선택하지 않습니다. 저장된 선택을 비활성화하려면 []를 전달하세요. 이 기능은 실험적입니다. API와 동작이 변경될 수 있으며 향후 릴리스에서 제거될 수 있습니다. [`set_keep_in_fp32_modules()`](#sentence_transformers.cross_encoder.model.CrossEncoder.set_keep_in_fp32_modules)를 참고하세요.

**예제**

```python
from sentence_transformers import CrossEncoder

# Load a pre-trained CrossEncoder model
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

# Predict scores for sentence pairs
pairs = [
    ("How many people live in Berlin?", "Berlin had a population of 3,520,031 in 2019."),
    ("How many people live in Berlin?", "Berlin is well known for its museums."),
]
scores = model.predict(pairs)
print(scores)
# [ 8.40307   -4.3200774]

# Rank documents by relevance to a query
results = model.rank(
    "How many people live in Berlin?",
    ["Berlin had a population of 3,520,031 in 2019.", "Berlin is well known for its museums."],
)
print(results)
# [{'corpus_id': 0, 'score': 8.403070449829102}, {'corpus_id': 1, 'score': -4.320077419281006}]
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model.py#L46-L918)

#### `activation_checkpointing_enable` {#sentence_transformers.cross_encoder.model.CrossEncoder.activation_checkpointing_enable}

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

#### `active_adapters` {#sentence_transformers.cross_encoder.model.CrossEncoder.active_adapters}

```python
active_adapters() -> list[str]
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

모델의 현재 활성 어댑터를 가져옵니다. 다중 어댑터 추론(추론을 위해 여러 어댑터를 결합)의 경우, 사용자가 그에 맞게 처리할 수 있도록 모든 활성 어댑터의 리스트를 반환합니다.

(다중 어댑터 추론을 지원하지 않는) 이전 PEFT 버전에서는 `module.active_adapter`가 단일 문자열을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L113-L125)

#### `add_adapter` {#sentence_transformers.cross_encoder.model.CrossEncoder.add_adapter}

```python
add_adapter(*args, **kwargs) -> None
```

학습을 위해 현재 모델에 새 어댑터를 추가합니다. 어댑터 이름을 전달하지 않으면 PEFT 라이브러리의 관례를 따르도록 어댑터에 기본 이름이 할당됩니다(PEFT에서는 기본 어댑터 이름으로 "default"를 사용합니다).

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter
- **`**kwargs`**: 기반 AutoModel의 `add_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.add_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L64-L82)

#### `clear_placement_cache` {#sentence_transformers.cross_encoder.model.CrossEncoder.clear_placement_cache}

```python
clear_placement_cache() -> None
```

캐시된 Accelerate 훅을 지우고, 다음 추론에서 보조 정렬을 다시 수행합니다.

기존 모델에 Accelerate 훅을 연결하거나 교체하거나 제거한 뒤 호출하세요. 첫 추론 호출 이후에 추가된 모듈도 준비합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1811-L1818)

#### `compile` {#sentence_transformers.cross_encoder.model.CrossEncoder.compile}

```python
compile(*args, **kwargs) -> None
```

추론 속도를 높이기 위해 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 모델의 순전파를 컴파일합니다.

모든 인수는 [`torch.compile()`](https://pytorch.org/docs/stable/generated/torch.compile.html)로 전달됩니다. 추론(예: `encode()` 또는 `predict()`)은 모델을 호출해 순전파를 실행하므로, 모델을 컴파일하면 이러한 호출이 빨라집니다.

!!! tip

    시퀀스 길이가 가변적인 입력에는 `dynamic=True`를 전달하세요. 그러면 컴파일된 커널 하나로 모든 길이를 처리합니다. 명시적으로 `dynamic=False`를 지정하면 새로운 시퀀스 길이가 나올 때마다 모델을 다시 컴파일하므로 상당한 오버헤드가 추가됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L645-L658)

#### `config` {#sentence_transformers.cross_encoder.model.CrossEncoder.config}

```python
@property
config: PretrainedConfig | None
```

기반 모델의 transformers `PretrainedConfig`입니다.

여러 통합(특히 Deepspeed와 `transformers.Trainer`)은 `model.config.hidden_size`를 직접 읽습니다. `BaseModel`은 `PreTrainedModel`이 아니라 `nn.Sequential`이므로, 이 위임이 없으면 해당 통합은 `AttributeError: 'SentenceTransformer' object has no attribute 'config'`로 비정상 종료됩니다.

`transformers_model`의 설정을 반환하며, 기반 transformers 모델을 찾을 수 없으면(예: StaticEmbedding만으로 이루어진 구성) `None`을 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2180-L2192)

#### `cpu` {#sentence_transformers.cross_encoder.model.CrossEncoder.cpu}

```python
cpu() -> Self
```

모델을 CPU로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1786-L1790)

#### `cuda` {#sentence_transformers.cross_encoder.model.CrossEncoder.cuda}

```python
cuda(device: int | torch.device | None = None) -> Self
```

모델을 CUDA 장치로 옮기고 저장된 장치 맵을 재정의합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1792-L1796)

#### `delete_adapter` {#sentence_transformers.cross_encoder.model.CrossEncoder.delete_adapter}

```python
delete_adapter(*args, **kwargs) -> None
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

기반 모델에서 어댑터의 LoRA 레이어를 삭제합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter
- **`**kwargs`**: 기반 AutoModel의 `delete_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.delete_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L149-L164)

#### `device` {#sentence_transformers.cross_encoder.model.CrossEncoder.device}

```python
@property
device: torch.device
```

실행 장치를 반환합니다. 없으면 모델 텐서의 장치, 그다음 CPU 순으로 대체합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1848-L1870)

#### `disable_adapters` {#sentence_transformers.cross_encoder.model.CrossEncoder.disable_adapters}

```python
disable_adapters() -> None
```

모델에 연결된 모든 어댑터를 비활성화합니다. 그러면 기반 모델만으로 추론합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L99-L104)

#### `dtype` {#sentence_transformers.cross_encoder.model.CrossEncoder.dtype}

```python
@property
dtype: torch.dtype | None
```

`torch.dtype`: 모듈의 dtype입니다(모든 모듈 매개변수의 dtype이 같다고 가정합니다).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2218-L2225)

#### `enable_adapters` {#sentence_transformers.cross_encoder.model.CrossEncoder.enable_adapters}

```python
enable_adapters() -> None
```

모델에 연결된 어댑터를 활성화합니다. 모델은 `self.active_adapter()`를 사용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L106-L111)

#### `evaluate` {#sentence_transformers.cross_encoder.model.CrossEncoder.evaluate}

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

#### `fit` {#sentence_transformers.cross_encoder.model.CrossEncoder.fit}

```python
fit(
    train_dataloader: DataLoader,
    evaluator: BaseEvaluator | None = None,
    epochs: int = 1,
    loss_fct=None,
    activation_fct=nn.Identity(),
    scheduler: str = 'WarmupLinear',
    warmup_steps: int = 10000,
    optimizer_class: type[Optimizer] = torch.optim.AdamW,
    optimizer_params: dict[str, object] = {'lr': 2e-05},
    weight_decay: float = 0.01,
    evaluation_steps: int = 0,
    output_path: str | None = None,
    save_best_model: bool = True,
    max_grad_norm: float = 1,
    use_amp: bool = False,
    callback: Callable[[float, int, int], None] | None = None,
    show_progress_bar: bool = True,
) -> None
```

Sentence Transformers v4.0 이전의 사용 중단된 학습 메서드이며, 대신 [`CrossEncoderTrainer`](trainer.md#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)를 사용하는 것이 좋습니다. 이 메서드는 내부적으로 [`CrossEncoderTrainer`](trainer.md#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)를 사용하지만 Trainer 자체만큼의 유연성은 제공하지 않습니다.

이 학습 방식은 DataLoader와 손실 함수를 사용해 모델을 학습합니다.

이 메서드는 v4.0에서도 v4.0 이전과 동등한 결과를 내야 하지만, 기존 학습 스크립트에 문제가 발생하면 대신 [`CrossEncoder.old_fit`](#sentence_transformers.cross_encoder.model.CrossEncoder.old_fit)을 사용할 수 있습니다. 이 메서드는 v4.0 이전의 예전 학습 방식을 사용합니다.

**매개변수**

- **`train_dataloader`**: InputExample 인스턴스를 담은 DataLoader입니다.
- **`evaluator`**: 평가기(sentence_transformers.cross_encoder.evaluation)는 학습 중에 따로 떼어 둔 개발 데이터로 모델 성능을 평가합니다. 디스크에 저장할 최고의 모델을 결정하는 데 사용됩니다.
- **`epochs`**: 학습 에포크 수입니다.
- **`loss_fct`**: 학습에 사용할 손실 함수입니다. None이면 self.config.num_labels == 1일 때 BinaryCrossEntropy()를, 그렇지 않으면 CrossEntropyLoss()를 사용합니다. 기본값은 None입니다.
- **`activation_fct`**: 모델의 로짓 출력 위에 적용하는 활성화 함수입니다.
- **`scheduler`**: 학습률 스케줄러입니다. 사용 가능한 스케줄러: constantlr, warmupconstant, warmuplinear, warmupcosine, warmupcosinewithhardrestarts
- **`warmup_steps`**: 동작은 스케줄러에 따라 다릅니다. WarmupLinear(기본값)의 경우 학습률이 0에서 최대 학습률까지 증가합니다. 이 학습 스텝 수가 지나면 학습률은 다시 0까지 선형으로 감소합니다.
- **`optimizer_class`**: 옵티마이저입니다.
- **`optimizer_params`**: 옵티마이저 매개변수입니다.
- **`weight_decay`**: 모델 매개변수의 가중치 감쇠입니다.
- **`evaluation_steps`**: 0보다 크면 이 학습 스텝 수마다 평가기를 사용해 모델을 평가합니다.
- **`output_path`**: 모델과 평가 파일의 저장 경로입니다.
- **`save_best_model`**: true이면 (평가기 기준) 최고의 모델을 output_path에 저장합니다.
- **`max_grad_norm`**: 그래디언트 정규화에 사용됩니다.
- **`use_amp`**: 자동 혼합 정밀도(Automatic Mixed Precision, AMP)를 사용합니다. Pytorch >= 1.6.0에서만 사용할 수 있습니다.
- **`callback`**: 각 평가 후에 호출되는 콜백 함수입니다. 다음 세 매개변수를 이 순서대로 받아야 합니다: `score`, `epoch`, `steps`
- **`show_progress_bar`**: True이면 tqdm 진행 표시줄을 출력합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/fit_mixin.py#L177-L368)

#### `get_adapter_state_dict` {#sentence_transformers.cross_encoder.model.CrossEncoder.get_adapter_state_dict}

```python
get_adapter_state_dict(*args, **kwargs) -> dict
```

어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

지정된 adapter_name 어댑터의 가중치 텐서만 담은 어댑터 state dict를 가져옵니다. adapter_name을 전달하지 않으면 활성 어댑터를 사용합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict
- **`**kwargs`**: 기반 AutoModel의 `get_adapter_state_dict` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.get_adapter_state_dict

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L130-L147)

#### `get_backend` {#sentence_transformers.cross_encoder.model.CrossEncoder.get_backend}

```python
get_backend() -> Literal['torch', 'onnx', 'openvino']
```

추론에 사용되는 백엔드를 반환합니다. "torch", "onnx", "openvino" 중 하나일 수 있습니다.

**반환값**

- (`str`): 추론에 사용되는 백엔드입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L444-L450)

#### `get_device_name` {#sentence_transformers.cross_encoder.model.CrossEncoder.get_device_name}

```python
get_device_name() -> str
```

모델 로딩과 다중 프로세스 풀에 사용할 기본 장치를 선택합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1843-L1845)

#### `get_max_seq_length` {#sentence_transformers.cross_encoder.model.CrossEncoder.get_max_seq_length}

```python
get_max_seq_length() -> int | None
```

대신 `max_seq_length` 프로퍼티를 사용하세요.

모델의 첫 번째 모듈이 받을 수 있는 최대 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 모델이 받을 수 있는 최대 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L521-L532)

#### `get_model_kwargs` {#sentence_transformers.cross_encoder.model.CrossEncoder.get_model_kwargs}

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

#### `gradient_checkpointing_enable` {#sentence_transformers.cross_encoder.model.CrossEncoder.gradient_checkpointing_enable}

```python
gradient_checkpointing_enable(
    gradient_checkpointing_kwargs: dict[str, Any] | None = None,
    **kwargs,
) -> None
```

이전 인수 이름을 사용하는, `activation_checkpointing_enable()`의 별칭입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1695-L1701)

#### `is_singular_input` {#sentence_transformers.cross_encoder.model.CrossEncoder.is_singular_input}

```python
is_singular_input(inputs: PairInput | Sequence[PairInput]) -> TypeIs[PairInput]
```

입력이 단일 예제인지 예제의 배치인지 확인합니다. 타입 검사기가 `predict()`의 분기에서 타입을 좁힐 수 있도록 `TypeIs`로 선언되었습니다.

**매개변수**

- **`inputs`**: 확인할 입력입니다.

**반환값**

- (`bool`): 입력이 단일 예제이면 True, 배치이면 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model.py#L837-L863)

#### `load_adapter` {#sentence_transformers.cross_encoder.model.CrossEncoder.load_adapter}

```python
load_adapter(*args, **kwargs) -> None
```

파일 또는 원격 Hub 폴더에서 어댑터 가중치를 불러옵니다. 어댑터와 PEFT 방법이 익숙하지 않다면 PEFT 공식 문서에서 자세히 읽어 보시기 바랍니다: https://huggingface.co/docs/peft

어댑터 가중치를 불러오려면 백엔드로 peft가 필요하며, 기반 모델이 PEFT와 호환되어야 합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter
- **`**kwargs`**: 기반 AutoModel의 `load_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.load_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L46-L62)

#### `max_seq_length` {#sentence_transformers.cross_encoder.model.CrossEncoder.max_seq_length}

```python
@property
max_seq_length: int | None
```

모델의 최대 입력 시퀀스 길이를 반환합니다. 더 긴 입력은 잘립니다.

**반환값**

- (`Optional[int]`): 최대 입력 시퀀스 길이이며, 정의되지 않았으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2139-L2146)

#### `merge` {#sentence_transformers.cross_encoder.model.CrossEncoder.merge}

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

#### `modalities` {#sentence_transformers.cross_encoder.model.CrossEncoder.modalities}

```python
@property
modalities: list[Modality]
```

이 모델이 지원하는 모달리티의 리스트를 반환합니다. 예: `["text"]` 또는 `["text", "image", "message"]`.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L453-L455)

#### `old_fit` {#sentence_transformers.cross_encoder.model.CrossEncoder.old_fit}

```python
old_fit(
    train_dataloader: DataLoader,
    evaluator: BaseEvaluator | None = None,
    epochs: int = 1,
    loss_fct=None,
    activation_fct=nn.Identity(),
    scheduler: str = 'WarmupLinear',
    warmup_steps: int = 10000,
    optimizer_class: type[Optimizer] = torch.optim.AdamW,
    optimizer_params: dict[str, object] = {'lr': 2e-05},
    weight_decay: float = 0.01,
    evaluation_steps: int = 0,
    output_path: str | None = None,
    save_best_model: bool = True,
    max_grad_norm: float = 1,
    use_amp: bool = False,
    callback: Callable[[float, int, int], None] | None = None,
    show_progress_bar: bool = True,
) -> None
```

Sentence Transformers v4.0 이전의 사용 중단된 학습 메서드이며, 대신 [`CrossEncoderTrainer`](trainer.md#sentence_transformers.cross_encoder.trainer.CrossEncoderTrainer)를 사용하는 것이 좋습니다. 이 메서드는 v4.0으로 업그레이드한 뒤 기존 학습 스크립트에 문제가 발생하는 경우에만 사용해야 합니다.

이 학습 방식은 DataLoader와 손실 함수를 사용해 모델을 학습합니다.

**매개변수**

- **`train_dataloader`**: InputExample 인스턴스를 담은 DataLoader입니다.
- **`evaluator`**: 평가기(sentence_transformers.cross_encoder.evaluation)는 학습 중에 따로 떼어 둔 개발 데이터로 모델 성능을 평가합니다. 디스크에 저장할 최고의 모델을 결정하는 데 사용됩니다.
- **`epochs`**: 학습 에포크 수입니다.
- **`loss_fct`**: 학습에 사용할 손실 함수입니다. None이면 self.config.num_labels == 1일 때 BinaryCrossEntropy()를, 그렇지 않으면 CrossEntropyLoss()를 사용합니다. 기본값은 None입니다.
- **`activation_fct`**: 모델의 로짓 출력 위에 적용하는 활성화 함수입니다.
- **`scheduler`**: 학습률 스케줄러입니다. 사용 가능한 스케줄러: constantlr, warmupconstant, warmuplinear, warmupcosine, warmupcosinewithhardrestarts
- **`warmup_steps`**: 동작은 스케줄러에 따라 다릅니다. WarmupLinear(기본값)의 경우 학습률이 0에서 최대 학습률까지 증가합니다. 이 학습 스텝 수가 지나면 학습률은 다시 0까지 선형으로 감소합니다.
- **`optimizer_class`**: 옵티마이저입니다.
- **`optimizer_params`**: 옵티마이저 매개변수입니다.
- **`weight_decay`**: 모델 매개변수의 가중치 감쇠입니다.
- **`evaluation_steps`**: 0보다 크면 이 학습 스텝 수마다 평가기를 사용해 모델을 평가합니다.
- **`output_path`**: 모델과 평가 파일의 저장 경로입니다.
- **`save_best_model`**: true이면 (평가기 기준) 최고의 모델을 output_path에 저장합니다.
- **`max_grad_norm`**: 그래디언트 정규화에 사용됩니다.
- **`use_amp`**: 자동 혼합 정밀도(Automatic Mixed Precision, AMP)를 사용합니다. Pytorch >= 1.6.0에서만 사용할 수 있습니다.
- **`callback`**: 각 평가 후에 호출되는 콜백 함수입니다. 다음 세 매개변수를 이 순서대로 받아야 합니다: `score`, `epoch`, `steps`
- **`show_progress_bar`**: True이면 tqdm 진행 표시줄을 출력합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/fit_mixin.py#L416-L569)

#### `predict` {#sentence_transformers.cross_encoder.model.CrossEncoder.predict}

```python
predict(
    inputs: Sequence[PairInput] | PairInput,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    activation_fn: Callable | None = None,
    apply_softmax: bool | None = False,
    convert_to_numpy: bool = True,
    convert_to_tensor: bool = False,
    device: str | list[str | torch.device] | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
    **kwargs,
) -> list[torch.Tensor] | np.ndarray | torch.Tensor
```

주어진 입력 쌍에 대해 CrossEncoder로 예측을 수행합니다.

!!! tip

    `batch_size`를 조정하면 처리 속도를 크게 개선할 수 있습니다. 최적값은 하드웨어, 모델 크기, 정밀도, 입력 길이에 따라 다릅니다. 데이터의 작은 부분 집합에서 몇 가지 배치 크기를 벤치마크해 최적값을 찾으세요.

**매개변수**

- **`inputs`** (`Union[List[PairInput], PairInput]`): 입력 쌍의 리스트 또는 입력 쌍 하나이며, 각 요소는 문자열, 이미지 또는 멀티모달 딕셔너리일 수 있습니다.
- **`prompt_name`** (`Optional[str], optional`): 인코딩에 사용할 프롬프트의 이름입니다.
- **`prompt`** (`Optional[str], optional`): 인코딩에 사용할 프롬프트입니다.
- **`batch_size`** (`int, optional`): 인코딩의 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): 진행 표시줄을 출력합니다. 기본값은 None입니다.
- **`activation_fn`** (`callable, optional`): CrossEncoder의 로짓 출력에 적용하는 활성화 함수입니다. None이면 `model.activation_fn`을 사용하며, 그 기본값은 num_labels=1이면 [`torch.nn.Sigmoid`](https://pytorch.org/docs/stable/generated/torch.nn.Sigmoid.html), 그렇지 않으면 [`torch.nn.Identity`](https://pytorch.org/docs/stable/generated/torch.nn.Identity.html)입니다. 기본값은 None입니다.
- **`apply_softmax`** (`bool, optional`): True로 설정하고 `model.num_labels > 1`이면, 각 샘플에서 클래스별 점수의 합이 1이 되도록 로짓 출력에 소프트맥스를 적용합니다. 기본값은 False입니다.
- **`convert_to_numpy`** (`bool, optional`): 출력이 numpy 벡터의 리스트여야 하는지 여부입니다. False이면 PyTorch 텐서의 리스트를 출력합니다. 기본값은 True입니다.
- **`convert_to_tensor`** (`bool, optional`): 출력이 하나의 큰 텐서여야 하는지 여부입니다. `convert_to_numpy`보다 우선합니다. 기본값은 False입니다.
- **`device`** (`Union[str, List[str]], optional`): 계산에 사용할 장치입니다. 단일 장치 문자열(예: "cuda:0", "cpu")이면 `device_map`이나 Accelerate 훅이 배치를 제어하지 않는 한 모델이 그 장치로 옮겨지고, 장치의 리스트(예: ["cuda:0", "cuda:1"])이면 자동으로 멀티프로세싱을 사용합니다. None이면 모델의 현재 장치를 사용합니다. 기본값은 None입니다.
- **`pool`** (`Dict[str, Any], optional`): `start_multi_process_pool()`로 만든 워커 풀입니다. 제공하면 멀티프로세싱을 사용합니다. None이고 `device`가 리스트이면 풀이 자동으로 생성됩니다. 기본값은 None입니다.
- **`chunk_size`** (`int, optional`): 멀티프로세싱의 청크 크기입니다. None이면 적절한 기본값을 계산합니다. `pool`이 None이 아니거나 `device`가 리스트일 때만 사용합니다. 기본값은 None입니다.
- **`**kwargs`**: 모델의 `preprocess`와 `forward`에 전달되는 추가 키워드 인수입니다. 그중 주목할 만한 것은 `processing_kwargs`로, 기반 [`Transformer`](../base/modules.md#sentence_transformers.base.modules.Transformer)에 설정된 프로세서 kwargs를 이 호출에 한해 재정의할 수 있습니다(예: `processing_kwargs={"text": {"max_length": 256, "truncation": True}}`). 사용할 수 있는 구조는 [`Transformer.preprocess`](../base/modules.md#sentence_transformers.base.modules.Transformer.preprocess)를 참고하세요.

**반환값**

- (`Union[List[torch.Tensor], np.ndarray, torch.Tensor]`): 전달된 입력 쌍에 대한 예측입니다. 반환 형은 `convert_to_numpy`와 `convert_to_tensor` 매개변수에 따라 다릅니다. `convert_to_tensor`가 True이면 출력은 [`torch.Tensor`](https://pytorch.org/docs/stable/generated/torch.Tensor.html)입니다. `convert_to_numpy`가 True이면 출력은 `numpy.ndarray`입니다. 그렇지 않으면 출력은 [`torch.Tensor`](https://pytorch.org/docs/stable/generated/torch.Tensor.html) 값의 리스트입니다.

**예제**

```python
from sentence_transformers import CrossEncoder

model = CrossEncoder("cross-encoder/stsb-roberta-base")
sentences = [["I love cats", "Cats are amazing"], ["I prefer dogs", "Dogs are loyal"]]
model.predict(sentences)
# => array([0.6912767, 0.4303499], dtype=float32)

# Using multiprocessing with automatic pool
scores = model.predict(sentences, device=["cuda:0", "cuda:1"])

# Using multiprocessing with manual pool
pool = model.start_multi_process_pool()
scores = model.predict(sentences, pool=pool)
model.stop_multi_process_pool(pool)
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model.py#L531-L668)

#### `preprocess` {#sentence_transformers.cross_encoder.model.CrossEncoder.preprocess}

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

#### `processor` {#sentence_transformers.cross_encoder.model.CrossEncoder.processor}

```python
@property
processor: Any
```

이 모델이 사용하는 프로세서를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2132-L2136)

#### `push_to_hub` {#sentence_transformers.cross_encoder.model.CrossEncoder.push_to_hub}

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

#### `rank` {#sentence_transformers.cross_encoder.model.CrossEncoder.rank}

```python
rank(
    query: PairableInput,
    documents: Sequence[PairableInput],
    top_k: int | None = None,
    return_documents: bool = False,
    prompt_name: str | None = None,
    prompt: str | None = None,
    batch_size: int = 32,
    show_progress_bar: bool | None = None,
    activation_fn: Callable | None = None,
    device: str | list[str | torch.device] | None = None,
    pool: dict[Literal['input', 'output', 'processes'], Any] | None = None,
    chunk_size: int | None = None,
) -> list[dict[Literal['corpus_id', 'score', 'text'], int | float | str]]
```

주어진 쿼리와 문서에 대해 CrossEncoder로 순위를 매깁니다. 문서 인덱스와 점수를 담은 정렬된 리스트를 반환합니다.

!!! tip

    `batch_size`를 조정하면 처리 속도를 크게 개선할 수 있습니다. 최적값은 하드웨어, 모델 크기, 정밀도, 입력 길이에 따라 다릅니다. 데이터의 작은 부분 집합에서 몇 가지 배치 크기를 벤치마크해 최적값을 찾으세요.

**매개변수**

- **`query`** (`PairableInput`): 단일 쿼리입니다. 예를 들어 문자열, 이미지 또는 멀티모달 딕셔너리입니다.
- **`documents`** (`List[PairableInput]`): 문서의 리스트입니다. 예를 들어 문자열, 이미지 또는 멀티모달 딕셔너리의 리스트입니다.
- **`top_k`** (`Optional[int], optional`): 상위 k개 문서를 반환합니다. None이면 모든 문서를 반환합니다. 기본값은 None입니다.
- **`return_documents`** (`bool, optional`): True이면 문서도 함께 반환합니다. False이면 인덱스와 점수만 반환합니다. 기본값은 False입니다.
- **`prompt_name`** (`Optional[str], optional`): 인코딩에 사용할 프롬프트의 이름입니다.
- **`prompt`** (`Optional[str], optional`): 인코딩에 사용할 프롬프트입니다.
- **`batch_size`** (`int, optional`): 인코딩의 배치 크기입니다. 기본값은 32입니다.
- **`show_progress_bar`** (`bool, optional`): 진행 표시줄을 출력합니다. 기본값은 None입니다.
- **`activation_fn`** (`[type], optional`): CrossEncoder의 로짓 출력에 적용하는 활성화 함수입니다. None이면 num_labels=1일 때 nn.Sigmoid()를, 그렇지 않으면 nn.Identity를 사용합니다. 기본값은 None입니다.
- **`device`** (`Union[str, List[str]], optional`): 계산에 사용할 장치입니다. 단일 장치 문자열(예: "cuda:0", "cpu")이면 `device_map`이나 Accelerate 훅이 배치를 제어하지 않는 한 모델이 그 장치로 옮겨지고, 장치의 리스트(예: ["cuda:0", "cuda:1"])이면 자동으로 멀티프로세싱을 사용합니다. None이면 모델의 현재 장치를 사용합니다. 기본값은 None입니다.
- **`pool`** (`Dict[str, Any], optional`): `start_multi_process_pool()`로 만든 워커 풀입니다. 제공하면 멀티프로세싱을 사용합니다. None이고 `device`가 리스트이면 풀이 자동으로 생성됩니다. 기본값은 None입니다.
- **`chunk_size`** (`int, optional`): 멀티프로세싱의 청크 크기입니다. None이면 적절한 기본값을 계산합니다. `pool`이 None이 아니거나 `device`가 리스트일 때만 사용합니다. 기본값은 None입니다.

**반환값**

- (`List[Dict[Literal["corpus_id", "score", "text"], Union[int, float, str]]]`): 문서의 "corpus_id"와 "score", 그리고 선택적으로 "text"를 담은 정렬된 리스트입니다.

**예제**

```python
from sentence_transformers import CrossEncoder
model = CrossEncoder("cross-encoder/ms-marco-MiniLM-L6-v2")

query = "Who wrote 'To Kill a Mockingbird'?"
documents = [
    "'To Kill a Mockingbird' is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature.",
    "The novel 'Moby-Dick' was written by Herman Melville and first published in 1851. It is considered a masterpiece of American literature and deals with complex themes of obsession, revenge, and the conflict between good and evil.",
    "Harper Lee, an American novelist widely known for her novel 'To Kill a Mockingbird', was born in 1926 in Monroeville, Alabama. She received the Pulitzer Prize for Fiction in 1961.",
    "Jane Austen was an English novelist known primarily for her six major novels, which interpret, critique and comment upon the British landed gentry at the end of the 18th century.",
    "The 'Harry Potter' series, which consists of seven fantasy novels written by British author J.K. Rowling, is among the most popular and critically acclaimed books of the modern era.",
    "'The Great Gatsby', a novel written by American author F. Scott Fitzgerald, was published in 1925. The story is set in the Jazz Age and follows the life of millionaire Jay Gatsby and his pursuit of Daisy Buchanan."
]

model.rank(query, documents, return_documents=True)
```

```text
[{'corpus_id': 0,
'score': 10.678577423095703,
'text': "'To Kill a Mockingbird' is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature."},
{'corpus_id': 2,
'score': 9.761673927307129,
'text': "Harper Lee, an American novelist widely known for her novel 'To Kill a Mockingbird', was born in 1926 in Monroeville, Alabama. She received the Pulitzer Prize for Fiction in 1961."},
{'corpus_id': 1,
'score': -3.3099513053894043,
'text': "The novel 'Moby-Dick' was written by Herman Melville and first published in 1851. It is considered a masterpiece of American literature and deals with complex themes of obsession, revenge, and the conflict between good and evil."},
{'corpus_id': 5,
'score': -4.898908615112305,
'text': "'The Great Gatsby', a novel written by American author F. Scott Fitzgerald, was published in 1925. The story is set in the Jazz Age and follows the life of millionaire Jay Gatsby and his pursuit of Daisy Buchanan."},
{'corpus_id': 4,
'score': -5.0829620361328125,
'text': "The 'Harry Potter' series, which consists of seven fantasy novels written by British author J.K. Rowling, is among the most popular and critically acclaimed books of the modern era."},
{'corpus_id': 3,
'score': -6.478001594543457,
'text': 'Jane Austen was an English novelist known primarily for her six major novels, which interpret, critique and comment upon the British landed gentry at the end of the 18th century.'}]
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model.py#L722-L835)

#### `save_pretrained` {#sentence_transformers.cross_encoder.model.CrossEncoder.save_pretrained}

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

#### `save_to_hub` {#sentence_transformers.cross_encoder.model.CrossEncoder.save_to_hub}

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

#### `set_adapter` {#sentence_transformers.cross_encoder.model.CrossEncoder.set_adapter}

```python
set_adapter(*args, **kwargs) -> None
```

모델이 특정 어댑터를 사용하도록 강제하고 다른 어댑터를 비활성화해 해당 어댑터를 설정합니다.

**매개변수**

- **`*args`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 위치 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter
- **`**kwargs`**: 기반 AutoModel의 `set_adapter` 함수에 전달할 키워드 인수입니다. 자세한 내용은 transformers 문서에서 확인할 수 있습니다: https://huggingface.co/docs/transformers/main/en/main_classes/peft#transformers.integrations.PeftAdapterMixin.set_adapter

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/peft_mixin.py#L84-L97)

#### `set_keep_in_fp32_modules` {#sentence_transformers.cross_encoder.model.CrossEncoder.set_keep_in_fp32_modules}

```python
set_keep_in_fp32_modules(module_names: list[str]) -> None
```

autocast가 활성화되어 있어도 선택한 선형 레이어를 fp32로 실행합니다.

선택한 레이어는 추론과 학습 중에 fp32 출력을 반환하지만, 저장된 가중치는 원래 dtype을 유지합니다. torch 백엔드가 필요합니다.

선택은 모델과 함께 저장되고 불러올 때 복원됩니다. Accelerate의 장치 배치 훅과 오프로딩 훅은 유지됩니다.

!!! note "참고"

    이 기능은 실험적입니다. API와 동작이 변경될 수 있으며 향후 릴리스에서 제거될 수 있습니다.

**매개변수**

- **`module_names`**: `named_modules()`에서 얻은 `torch.nn.Linear` 레이어의 경로입니다. 예: `"2.linear"` 또는 `"0.model.classifier"`. 이전 선택을 대체합니다. 이전에 선택한 레이어의 fp32 계산을 비활성화하려면 빈 리스트를 전달하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model.py#L235-L287)

#### `start_multi_process_pool` {#sentence_transformers.cross_encoder.model.CrossEncoder.start_multi_process_pool}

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

#### `stop_multi_process_pool` {#sentence_transformers.cross_encoder.model.CrossEncoder.stop_multi_process_pool}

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

#### `supports` {#sentence_transformers.cross_encoder.model.CrossEncoder.supports}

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

#### `to` {#sentence_transformers.cross_encoder.model.CrossEncoder.to}

```python
to(*args: Any, **kwargs: Any) -> Self
```

[`torch.nn.Module.to()`](https://pytorch.org/docs/stable/generated/torch.nn.Module.to.html)가 하는 것처럼 매개변수와 버퍼를 옮기거나 형 변환합니다.

이 경고는 accelerate가 백본 자체의 `to`에 패치하는 경고와 같은 것으로, 이 호출 아래의 `nn.Module._apply` 재귀는 그 경고에 도달하지 않습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L1771-L1784)

#### `tokenize` {#sentence_transformers.cross_encoder.model.CrossEncoder.tokenize}

```python
tokenize(
    texts: list[str] | list[dict] | list[tuple[str, str]],
    **kwargs,
) -> dict[str, Tensor]
```

`tokenize`는 사용 중단되었습니다. 대신 `preprocess`를 사용하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L718-L725)

#### `tokenizer` {#sentence_transformers.cross_encoder.model.CrossEncoder.tokenizer}

```python
@property
tokenizer: Any
```

이 모델이 사용하는 토크나이저를 가져오는 프로퍼티입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/model.py#L2113-L2117)

#### `transformers_model` {#sentence_transformers.cross_encoder.model.CrossEncoder.transformers_model}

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


## CrossEncoderModelCardData


### `CrossEncoderModelCardData` {#sentence_transformers.cross_encoder.model_card.CrossEncoderModelCardData}

```python
class sentence_transformers.cross_encoder.model_card.CrossEncoderModelCardData(
    language: str | list[str] | None = list(),
    license: str | None = None,
    model_name: str | None = None,
    model_id: str | None = None,
    train_datasets: list[dict[str, str]] = list(),
    eval_datasets: list[dict[str, str]] = list(),
    task_name: str | None = None,
    tags: list[str] = lambda: ['sentence-transformers', 'cross-encoder', 'reranker'](),
    local_files_only: bool = False,
    generate_widget_examples: bool = True,
)
```

기반 클래스: `BaseModelCardData`

모델 카드에 사용되는 데이터를 저장하는 데이터 클래스입니다.

**매개변수**

- **`language`** (`Optional[Union[str, List[str]]]`): 모델의 언어로, 문자열 또는 리스트입니다. 예: "en" 또는 ["en", "de", "nl"]
- **`license`** (`Optional[str]`): 모델의 라이선스입니다. 예: "apache-2.0", "mit", "cc-by-nc-sa-4.0"
- **`model_name`** (`Optional[str]`): 보기 좋은 모델 이름입니다. 예: "CrossEncoder based on answerdotai/ModernBERT-base".
- **`model_id`** (`Optional[str]`): 모델을 Hub에 푸시할 때의 모델 ID입니다. 예: "tomaarsen/ce-mpnet-base-ms-marco".
- **`train_datasets`** (`List[Dict[str, str]]`): 학습 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}, {"name": "STSB"}]
- **`eval_datasets`** (`List[Dict[str, str]]`): 평가 데이터세트의 이름과 Hugging Face 데이터세트 ID 중 하나 또는 둘 다를 담은 리스트입니다. 예: [{"name": "SNLI", "id": "stanfordnlp/snli"}, {"id": "mteb/stsbenchmark-sts"}]
- **`task_name`** (`str`): 사람이 읽을 수 있는 형태로 적은, 모델이 학습된 작업입니다. 예: "semantic search and paraphrase mining".
- **`tags`** (`Optional[List[str]]`): 모델의 태그 리스트입니다. 예: ["sentence-transformers", "cross-encoder"].
- **`local_files_only`** (`bool`): True이면 Hub에서 데이터세트나 기반 모델 정보를 찾으려고 하지 않습니다. 기본값은 False입니다.

!!! tip

    탄소 배출량을 자동으로 추적해 모델 카드에 포함하려면 [codecarbon](https://github.com/mlco2/codecarbon)을 설치하세요.

예제:

```text
.. code-block:: python

   >>> model = CrossEncoder(
   ...     "microsoft/mpnet-base",
   ...     model_card_data=CrossEncoderModelCardData(
   ...         model_id="tomaarsen/ce-mpnet-base-allnli",
   ...         train_datasets=[{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}],
   ...         eval_datasets=[{"name": "SNLI", "id": "stanfordnlp/snli"}, {"name": "MultiNLI", "id": "nyu-mll/multi_nli"}],
   ...         license="apache-2.0",
   ...         language="en",
   ...     ),
   ... )
```

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/cross_encoder/model_card.py#L37-L276)
