<!-- 원문: https://www.sbert.net/docs/package_reference/base/modules.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모듈

`sentence_transformers.base.modules`는 모델을 처음부터 만드는 데 사용할 수 있는 여러 구성 요소, 즉 모듈을 정의합니다.

## 공통 모듈

### `Transformer` {#sentence_transformers.base.modules.Transformer}

```python
class sentence_transformers.base.modules.Transformer(
    model_name_or_path: str,
    *,
    transformer_task: TransformerTask = 'feature-extraction',
    model_kwargs: dict[str, Any] | None = None,
    processor_kwargs: dict[str, Any] | None = None,
    config_kwargs: dict[str, Any] | None = None,
    processing_kwargs: ProcessingKwargs | None = None,
    backend: Literal['torch', 'onnx', 'openvino'] = 'torch',
    modality_config: ModalityConfig | None = None,
    module_output_name: str | None = None,
    unpad_inputs: bool | None = None,
    query_length: int | None = None,
    document_length: int | None = None,
    query_expansion: QueryExpansionConfig | None = None,
    max_seq_length: int | None = None,
    do_lower_case: bool = False,
    tokenizer_name_or_path: str | None = None,
)
```

기반 클래스: `InputModule`

불러오기, 전처리, 추론을 처리하는 Hugging Face AutoModel 래퍼입니다.

모델 설정과 지정된 `transformer_task`에 따라 적절한 모델 클래스(예: BERT, RoBERTa, CLIP, Whisper)를 불러옵니다. 기반 모델에 따라 텍스트, 이미지, 오디오, 비디오 모달리티를 지원합니다. 이 모듈은 일반적으로 [`SentenceTransformer`](../sentence_transformer/model.md#sentence_transformers.sentence_transformer.model.SentenceTransformer), [`SparseEncoder`](../sparse_encoder/model.md#sentence_transformers.sparse_encoder.model.SparseEncoder), [`CrossEncoder`](../cross_encoder/model.md#sentence_transformers.cross_encoder.model.CrossEncoder) 파이프라인의 첫 번째 모듈입니다.

**매개변수**

- **`model_name_or_path`** (`str`): Hugging Face 모델 이름 또는 로컬 모델 디렉터리의 경로입니다.
- **`transformer_task`** (`str, optional`): 어떤 `AutoModel` 계열 클래스를 불러올지 결정하는 작업입니다. 지원되는 값은 다음과 같습니다.

    - `"feature-extraction"`(기본값): [`AutoModel`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModel). 예를 들어 [`SentenceTransformer`](../sentence_transformer/model.md#sentence_transformers.sentence_transformer.model.SentenceTransformer)에서 사용됩니다.
    - `"sequence-classification"`: [`AutoModelForSequenceClassification`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForSequenceClassification). 예를 들어 [`CrossEncoder`](../cross_encoder/model.md#sentence_transformers.cross_encoder.model.CrossEncoder)에서 사용됩니다.
    - `"text-generation"`: [`AutoModelForCausalLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForCausalLM). 예를 들어 생성형 [`CrossEncoder`](../cross_encoder/model.md#sentence_transformers.cross_encoder.model.CrossEncoder) 모델에서 사용됩니다. `tokenizer`의 padding_side를 "left"로 설정합니다.
    - `"any-to-any"`: [`AutoModelForMultimodalLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForMultimodalLM). 예를 들어 멀티모달 생성형 [`CrossEncoder`](../cross_encoder/model.md#sentence_transformers.cross_encoder.model.CrossEncoder) 모델에서 사용됩니다(transformers v5 이상 필요). `tokenizer`의 padding_side를 "left"로 설정합니다.
    - `"fill-mask"`: [`AutoModelForMaskedLM`](https://huggingface.co/docs/transformers/main/en/model_doc/auto#transformers.AutoModelForMaskedLM). 예를 들어 [`SparseEncoder`](../sparse_encoder/model.md#sentence_transformers.sparse_encoder.model.SparseEncoder)에서 사용됩니다.

      기본값은 `"feature-extraction"`입니다.

- **`model_kwargs`** (`dict[str, Any], optional`): 모델을 불러올 때 `AutoModel.from_pretrained`에 전달되는 키워드 인수입니다. 특히 유용한 옵션은 다음과 같습니다.

    - `torch_dtype`: 기본 `torch.dtype`을 재정의하고 특정 dtype으로 모델을 불러옵니다. `torch.float16`, `torch.bfloat16`, `torch.float32`이거나, 모델의 `config.json`에 있는 dtype을 사용하는 `"auto"`일 수 있습니다.
    - `attn_implementation`: 사용할 어텐션 구현입니다. 예를 들어 `"eager"`, `"sdpa"`, `"flash_attention_2"`가 있습니다. `pip install kernels`를 실행하면 `flash_attn`을 설치하지 않아도 `"flash_attention_2"`가 작동합니다. 이것이 가장 빠른 옵션인 경우가 많습니다. 사용할 수 있으면(torch>=2.1.1) 기본값은 `"sdpa"`입니다.
    - `device_map`: 모델을 여러 장치에 배치하는 방식을 제어합니다. 예를 들어 모델 병렬 처리에는 `"auto"`를 사용하고, 백본을 GPU 하나에 직접 불러오려면 `"cuda:1"`과 같은 단일 장치를 사용합니다.
    - `provider`: `backend="onnx"`의 경우 ONNX 실행 제공자(예: `"CUDAExecutionProvider"`)입니다.
    - `file_name`: `backend="onnx"` 또는 `"openvino"`의 경우 불러올 파일 이름입니다(예: 최적화되거나 양자화된 모델).
    - `export`: `backend="onnx"` 또는 `"openvino"`의 경우 모델을 해당 백엔드 형식으로 내보낼지 여부입니다. 내보낸 파일이 없으면 자동으로 설정되기도 합니다.

      자세한 내용은 [PreTrainedModel.from_pretrained](https://huggingface.co/docs/transformers/en/main_classes/model#transformers.PreTrainedModel.from_pretrained) 문서를 참고하세요. 기본값은 None입니다.

- **`processor_kwargs`** (`dict[str, Any], optional`): 프로세서/토크나이저를 불러올 때 `AutoProcessor.from_pretrained`에 전달되는 키워드 인수입니다. 자세한 내용은 [AutoTokenizer.from_pretrained](https://huggingface.co/docs/transformers/en/model_doc/auto#transformers.AutoTokenizer.from_pretrained) 문서를 참고하세요. 기본값은 None입니다.
- **`config_kwargs`** (`dict[str, Any], optional`): 설정을 불러올 때 `AutoConfig.from_pretrained`에 전달되는 키워드 인수입니다. 자세한 내용은 [AutoConfig.from_pretrained](https://huggingface.co/docs/transformers/en/model_doc/auto#transformers.AutoConfig.from_pretrained) 문서를 참고하세요. 기본값은 None입니다. 이 kwargs에서 `use_cache`로 명시적으로 재정의하지 않는 한, 불러온 설정과 그 하위 설정에서 KV 캐싱이 비활성화됩니다.
- **`processing_kwargs`** (`dict[str, dict[str, Any]], optional`): 전처리 중에 프로세서를 *호출*할 때 적용되는 키워드 인수입니다. 중첩 딕셔너리이며, 키는 모달리티 이름(`"text"`, `"audio"`, `"image"`, `"video"`), 모든 모달리티가 공유하는 kwargs를 위한 `"common"`, 또는 `apply_chat_template`에 전달되는 kwargs(예: `{"add_generation_prompt": True}`)를 위한 `"chat_template"`입니다. 모달리티 kwargs와 common kwargs는 내장 기본값을 재정의합니다. `text.logits_to_keep`은 대신 인과(causal) 모델에 전달됩니다(기본값은 1, 모든 토큰 로짓은 0). `"chat_template"` 딕셔너리는 Sentence Transformers 플래그인 `"restore_suffix"`(기본값 `True`)도 받습니다. 채팅 템플릿이 내용 뒤에 덧붙이는 고정 토큰(예: 어시스턴트 프리필)이 절단으로 제거되면 이를 복원하므로, 마지막 토큰 위치를 읽는 모델이 계속 작동합니다. 모델 설정 파일에 저장되고 그 파일에서 불러옵니다. 기본값은 None입니다.
- **`backend`** (`str, optional`): 모델 추론에 사용되는 백엔드입니다. `"torch"`(기본값), `"onnx"`, `"openvino"`일 수 있습니다. 기본값은 `"torch"`입니다.
- **`modality_config`** (`dict, optional`): 모달리티 이름을 메서드와 출력 이름의 딕셔너리에 매핑하는 사용자 지정 모달리티 설정입니다. 제공하는 경우 `module_output_name`도 설정해야 합니다. `"message"` 모달리티 항목에는 채팅 템플릿 입력의 형식을 제어하는 `"format"` 키(`"structured"`, `"flat"`, `"auto"`)를 포함할 수 있습니다. 기본값은 None입니다.
- **`module_output_name`** (`str, optional`): 이 모듈이 생성하는 출력 특징의 이름입니다(예: `"token_embeddings"`, `"scores"`). `modality_config`를 제공하면 필수입니다. 기본값은 None입니다.
- **`unpad_inputs`** (`bool, optional`): 플래시 어텐션의 가변 길이 함수를 사용한 더 빠른 추론을 위해 텍스트 전용 입력을 패딩 없이 연결할지 여부를 제어합니다. 텍스트가 아닌 입력(이미지, 오디오, 비디오)은 항상 일반적인 방식으로 패딩됩니다. `None`(기본값)이면 모든 전제 조건(가변 길이를 지원하는 플래시 어텐션, `"torch"` 백엔드, `"feature-extraction"` 또는 `"fill-mask"` 작업)이 충족될 때 언패딩이 자동으로 활성화됩니다. 패딩을 강제하려면 `False`로 설정하세요. 이는 패딩 없는 입력을 지원하지 않는 아키텍처(예: `qwen2_vl`)에 필요합니다. 언패딩을 명시적으로 요청하려면 `True`로 설정하세요. 전제 조건이 충족되지 않으면 경고가 기록됩니다. 기본값은 None입니다.
- **`query_length`** (`int, optional`): `task="query"`가 `preprocess()`에 도달할 때(예: `encode_query()`를 통해) 적용되는 작업별 텍스트 최대 길이입니다. 내용의 상한(절단)으로만 작용합니다. `None`(기본값)이면 토크나이저의 `model_max_length`로 대체됩니다. ColBERT 스타일 검색에서 쿼리의 상한을 문서보다 짧게 제한하는 데 사용됩니다. 패딩 목표가 아닙니다. 쿼리 확장은 `query_expansion["length"]`로 자체 패딩 목표를 지정하며, 이 값이 이 매개변수를 재정의합니다(더 작은 `query_length`를 사용하면 확장이 할당될 때 예외가 발생합니다).
- **`document_length`** (`int, optional`): `task="document"`가 `preprocess()`에 도달할 때 적용되는 작업별 텍스트 최대 길이입니다. `None`(기본값)이면 토크나이저의 `model_max_length`로 대체됩니다.
- **`query_expansion`** (`QueryExpansionConfig, optional`): ColBERT 스타일의 쿼리 확장 설정입니다. `QueryExpansionConfig`를 참고하세요. `None`(기본값)은 확장하지 않음을 뜻합니다. 설정하면 모든 `task="query"` 배치가 전처리 중에 확장되므로, 하위 단계에 `MultiVectorMask`가 있을 때만 설정하세요(밀집/희소/크로스 인코더 파이프라인에서는 `None`으로 두세요).
- **`max_seq_length`** (`int, optional`): 이 값보다 긴 입력을 모두 절단합니다. 대신 `processor_kwargs`를 통해 `model_max_length`를 설정하는 것이 좋습니다. 기본값은 None입니다.
- **`do_lower_case`** (`bool, optional`): true이면 입력을 소문자로 변환합니다(모델이 대소문자를 구분하는지와는 무관합니다). 필요한 경우는 드뭅니다. 기본값은 False입니다.
- **`tokenizer_name_or_path`** (`str, optional`): 토크나이저의 이름 또는 경로입니다. None이면 `model_name_or_path`가 사용됩니다. 사용 중단되었습니다. 기본값은 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/transformer.py#L688-L2872)

#### `modalities` {#sentence_transformers.base.modules.Transformer.modalities}

```python
@property
modalities: list[Modality]
```

지원되는 입력 모달리티의 리스트입니다(예: `"text"`, `"image"`, `("image", "text")`).

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/transformer.py#L1216-L1218)

#### `preprocess` {#sentence_transformers.base.modules.Transformer.preprocess}

```python
preprocess(
    inputs: Sequence[SingleInput | PairInput],
    prompt: str | None = None,
    processing_kwargs: ProcessingKwargs | None = None,
    **kwargs,
) -> dict[str, Any]
```

입력을 모델이 바로 사용할 수 있는 특징으로 전처리합니다.

**매개변수**

- **`inputs`**: 입력의 리스트입니다. 문자열, 모달리티 키가 있는 딕셔너리, PIL 이미지 또는 오디오/비디오용 numpy/torch 배열을 포함할 수 있습니다.
- **`prompt`**: 텍스트 입력 앞에 붙이거나 시스템 메시지로 주입할 선택적 프롬프트입니다.
- **`processing_kwargs`**: `processing_kwargs` 생성자 인수로 모듈에 설정된 프로세서 kwargs를 호출별로 재정의합니다. 같은 중첩 구조(모달리티 키와 `"common"`, `"chat_template"`)를 사용합니다. 호출별 값은 인스턴스 수준 kwargs 위에 모달리티별로 얕게 병합되므로, 모달리티 딕셔너리 전체를 교체하지 않고도 개별 설정(예: `max_length`만)을 재정의할 수 있습니다. 기본값은 None입니다.
- **`**kwargs`**: 프롬프트 길이 계산에 전달되는 추가 키워드 인수입니다(예: `task`). 텍스트 입력에 `prompt`가 제공된 경우에만 사용됩니다.

**반환값**

- 전처리된 텐서가 담긴 딕셔너리입니다. 입력 유형을 나타내는 `modality` 키가 있으며, 선택적으로 프롬프트를 고려한 풀링을 위한 `prompt_length` 키가 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/transformer.py#L1274-L1524)

#### `max_seq_length` {#sentence_transformers.base.modules.Transformer.max_seq_length}

```python
@property
max_seq_length: int | None
```

최대 입력 시퀀스 길이입니다. 가능하면 토크나이저에서 읽고, 그렇지 않으면 모델 설정의 `max_position_embeddings`로 대체합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/transformer.py#L1183-L1197)

#### `get_embedding_dimension` {#sentence_transformers.base.modules.Transformer.get_embedding_dimension}

```python
get_embedding_dimension() -> int
```

transformer 모델에서 출력 임베딩 차원을 가져옵니다.

**반환값**

- (`int`): 모델 임베딩의 은닉 차원 크기입니다.

**예외**

- **`ValueError`**: 모델 설정에서 임베딩 차원을 결정할 수 없는 경우.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/transformer.py#L1727-L1783)

### `Dense` {#sentence_transformers.base.modules.Dense}

```python
class sentence_transformers.base.modules.Dense(
    in_features: int,
    out_features: int,
    bias: bool = True,
    activation_function: Callable[[Tensor], Tensor] | None = nn.Tanh(),
    init_weight: Tensor | None = None,
    init_bias: Tensor | None = None,
    module_input_name: str = 'sentence_embedding',
    module_output_name: str | None = None,
    use_residual: bool = False,
)
```

기반 클래스: `Module`

선택적 활성화 함수와 함께 선형 변환을 적용합니다.

임베딩을 순방향 레이어(`nn.Linear` + 활성화)에 통과시킵니다. 차원 축소나 임베딩을 다른 공간으로 투영하는 데 유용합니다.

**매개변수**

- **`in_features`**: 입력 차원의 크기입니다.
- **`out_features`**: 출력 차원의 크기입니다.
- **`bias`**: 선형 레이어에 편향 벡터를 포함할지 여부입니다.
- **`activation_function`**: 선형 레이어 뒤에 적용되는 활성화 함수입니다. `None`이면 `nn.Identity()`를 사용합니다. 기본값은 `nn.Tanh()`입니다. 모델을 저장할 예정이라면 `torch.nn.Module`(예: `nn.GELU()`)을 사용하세요. 일반 함수는 저장할 때 경고를 발생시킵니다.
- **`init_weight`**: 선형 레이어 가중치 행렬의 초깃값입니다.
- **`init_bias`**: 선형 레이어 편향 벡터의 초깃값입니다.
- **`module_input_name`**: 입력을 읽어 올 특징 딕셔너리의 키입니다. 기본값은 `"sentence_embedding"`입니다.
- **`module_output_name`**: 출력을 저장할 특징 딕셔너리의 키입니다. `None`이면 `module_input_name`과 같은 키를 사용합니다.
- **`use_residual`**: True이면 입력에서 투영된 출력으로 잔차 연결을 추가합니다. `in_features != out_features`이면 잔차는 별도의 `nn.Linear(in_features, out_features, bias=False)`로 투영됩니다. 기본값은 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/dense.py#L22-L176)

### `Router` {#sentence_transformers.base.modules.Router}

```python
class sentence_transformers.base.modules.Router(
    sub_modules: dict[str, list[Module]],
    default_route: str | None = None,
    allow_empty_key: bool = True,
    route_mappings: dict[tuple[str | None, str | tuple[str, ...] | None], str] | None = None,
)
```

기반 클래스: `InputModule`

[`sentence_transformers.base.modules.Module`](#sentence_transformers.base.modules.Module)의 서브클래스이며, Sentence Transformers 라이브러리의 모든 입력 모듈, 즉 입력을 처리하는 데 사용되고 선택적으로 순전파에서 처리도 수행하는 모듈의 기반 클래스입니다.

이 클래스는 모듈의 설정과 가중치를 불러오고 저장하는 메서드와 입력 처리 메서드를 포함해 모든 입력 모듈에 공통 인터페이스를 제공합니다. 모듈의 순전파를 수행하는 메서드도 제공합니다.

두 개의 추상 메서드가 [`Module`](#sentence_transformers.base.modules.Module)에서 상속되며, 서브클래스에서 구현해야 합니다.

- [`sentence_transformers.base.modules.Module.forward()`](#sentence_transformers.base.modules.Module.forward): 모듈의 순전파입니다.
- [`sentence_transformers.base.modules.Module.save()`](#sentence_transformers.base.modules.Module.save): 모듈을 디스크에 저장합니다.

또한 서브클래스는 다음을 재정의해야 합니다.

- [`sentence_transformers.base.modules.InputModule.preprocess()`](#sentence_transformers.base.modules.InputModule.preprocess): 입력을 전처리하고 전처리된 특징의 딕셔너리를 반환합니다.

선택적으로 다음을 재정의해야 할 수도 있습니다.

- [`sentence_transformers.base.modules.InputModule.modalities`](#sentence_transformers.base.modules.InputModule.modalities): 지원되는 입력 모달리티의 리스트입니다. 기본값은 `["text"]`입니다. 텍스트가 아닌 모달리티(예: `["text", "image"]`)를 지원함을 알리려면 재정의하세요.
- [`sentence_transformers.base.modules.Module.load()`](#sentence_transformers.base.modules.Module.load): 디스크에서 모듈을 불러옵니다.

모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 유틸리티 메서드가 제공됩니다.

- [`sentence_transformers.base.modules.Module.load_config()`](#sentence_transformers.base.modules.Module.load_config): JSON 파일에서 모듈의 설정을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_file_path()`](#sentence_transformers.base.modules.Module.load_file_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 파일을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_dir_path()`](#sentence_transformers.base.modules.Module.load_dir_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 디렉터리를 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_torch_weights()`](#sentence_transformers.base.modules.Module.load_torch_weights): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 PyTorch 가중치를 불러옵니다.
- [`sentence_transformers.base.modules.Module.save_config()`](#sentence_transformers.base.modules.Module.save_config): 모듈의 설정을 JSON 파일에 저장합니다.
- [`sentence_transformers.base.modules.Module.save_torch_weights()`](#sentence_transformers.base.modules.Module.save_torch_weights): 모듈의 PyTorch 가중치를 저장합니다.
- [`sentence_transformers.base.modules.InputModule.save_tokenizer()`](#sentence_transformers.base.modules.InputModule.save_tokenizer): 모듈이 사용하는 토크나이저를 저장합니다.
- [`sentence_transformers.base.modules.Module.get_config_dict()`](#sentence_transformers.base.modules.Module.get_config_dict): 모듈의 설정을 딕셔너리로 가져옵니다.

그리고 모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 클래스 변수가 정의되어 있습니다.

- [`sentence_transformers.base.modules.Module.config_file_name`](#sentence_transformers.base.modules.Module.config_file_name): 모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다.
- [`sentence_transformers.base.modules.Module.config_keys`](#sentence_transformers.base.modules.Module.config_keys): 모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다.
- [`sentence_transformers.base.modules.InputModule.save_in_root`](#sentence_transformers.base.modules.InputModule.save_in_root): 모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.
- [`sentence_transformers.base.modules.InputModule.tokenizer`](#sentence_transformers.base.modules.InputModule.tokenizer): 모듈이 사용하는 토크나이저입니다.

이 모델을 사용하면 다음을 기준으로 입력을 서로 다른 처리 모듈로 동적으로 라우팅하는 유연한 SentenceTransformer 모델을 만들 수 있습니다.

1. 비대칭 검색 모델을 위한 작업 유형(예: "query" 또는 "document")
2. 크로스모달 또는 멀티모달 모델을 위한 모달리티(예: "text", "image", ("text", "image"))
3. 복잡한 라우팅 시나리오를 위한 둘의 조합

팁:

- `model.encode()`의 `task` 인수로 사용할 경로를 지정합니다.
- `model.encode_query()`와 `model.encode_document()`는 `task="query"`와 `task="document"`의 편리한 축약형입니다.
- 모달리티는 입력 데이터(텍스트 문자열, PIL 이미지 등)에서 자동으로 추론됩니다.
- `model.encode()`(및 그 변형)에 `modality`를 명시적으로 전달하면 자동 추론을 재정의할 수 있습니다.

경로 우선순위:

1. 정확히 일치: `(task, modality)`. 예: `("query", "text")`
2. 모달리티에 관계없이 작업 일치: `(task, None)`. 예: `("query", None)`
3. 작업에 관계없이 모달리티 일치: `(None, modality)`. 예: `(None, "image")`
4. 모두 일치: `(None, None)`
5. `sub_modules`에서 작업 이름으로 직접 조회
6. `sub_modules`에서 모달리티 이름으로 직접 조회
7. 설정되어 있으면 `default_route`로 대체

아래 예제에서는 `Router` 모델을 사용해 쿼리와 문서에 서로 다른 인코더를 쓰는 비대칭 모델을 만듭니다. 이 예제에서 "query" 경로는 효율적이고(예: SparseStaticEmbedding 사용), "document" 경로는 더 복잡한 모델(예: Transformers 모듈)을 사용합니다. 이렇게 하면 강력한 문서 인코더를 사용하면서도 쿼리를 효율적으로 인코딩할 수 있지만, 조합이 여기에 한정되지는 않습니다.

**예제**

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.base.modules import Router, Normalize

# Use a regular SentenceTransformer for the document embeddings, and a static embedding model for the query embeddings
document_embedder = SentenceTransformer("mixedbread-ai/mxbai-embed-large-v1")
query_embedder = SentenceTransformer("sentence-transformers/static-retrieval-mrl-en-v1")
router = Router.for_query_document(
    query_modules=list(query_embedder.children()),
    document_modules=list(document_embedder.children()),
)
normalize = Normalize()

# Create an asymmetric model with different encoders for queries and documents
model = SentenceTransformer(
    modules=[router, normalize],
)

# ... requires more training to align the vector spaces

# Use the query & document routes
query_embedding = model.encode_query("What is the capital of France?")
document_embedding = model.encode_document("Paris is the capital of France.")
```

```python
from sentence_transformers.sparse_encoder.modules import Router, SparseStaticEmbedding, SpladePooling, Transformer
from sentence_transformers.sparse_encoder import SparseEncoder

# Load an asymmetric model with different encoders for queries and documents
doc_encoder = Transformer("opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill", transformer_task="fill-mask")
router = Router.for_query_document(
    query_modules=[
        SparseStaticEmbedding.from_json(
            "opensearch-project/opensearch-neural-sparse-encoding-doc-v3-distill",
            tokenizer=doc_encoder.tokenizer,
            frozen=True,
        ),
    ],
    document_modules=[
        doc_encoder,
        SpladePooling(pooling_strategy="max", activation_function="log1p_relu"),
    ],
)

model = SparseEncoder(modules=[router], similarity_fn_name="dot")

query = "What's the weather in ny now?"
document = "Currently New York is rainy."

query_embed = model.encode_query(query)
document_embed = model.encode_document(document)

sim = model.similarity(query_embed, document_embed)
print(f"Similarity: {sim}")

# Visualize top tokens for each text
top_k = 10
print(f"Top tokens {top_k} for each text:")

decoded_query = model.decode(query_embed, top_k=top_k)
decoded_document = model.decode(document_embed)

for i in range(min(top_k, len(decoded_query))):
    query_token, query_score = decoded_query[i]
    doc_score = next((score for token, score in decoded_document if token == query_token), 0)
    if doc_score != 0:
        print(f"Token: {query_token}, Query score: {query_score:.4f}, Document score: {doc_score:.4f}")

'''
Similarity: tensor([[11.1105]], device='cuda:0')
Top tokens 10 for each text:
Token: ny, Query score: 5.7729, Document score: 0.8049
Token: weather, Query score: 4.5684, Document score: 0.9710
Token: now, Query score: 3.5895, Document score: 0.4720
Token: ?, Query score: 3.3313, Document score: 0.0286
Token: what, Query score: 2.7699, Document score: 0.0787
Token: in, Query score: 0.4989, Document score: 0.0417
'''
```

멀티모달 예제:

```python
from PIL import Image
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import Dense, Pooling, Router, Transformer

# Create separate encoders for different modalities
text_encoder = Transformer("sentence-transformers/all-MiniLM-L6-v2")
# Project to 768 dims to match image encoder
text_dense = Dense(text_encoder.get_embedding_dimension(), 768, module_input_name="token_embeddings")
image_encoder = Transformer(
    "ModernVBERT/modernvbert",
    model_kwargs={"trust_remote_code": True},
    processor_kwargs={"trust_remote_code": True},
    config_kwargs={"trust_remote_code": True},
)
pooling = Pooling(text_encoder.get_embedding_dimension())

# Route based on modality
router = Router(
    sub_modules={
        "text": [text_encoder, text_dense],
        "image": [image_encoder],
    },
    route_mappings={
        (None, "text"): "text",  # Any task with text goes to text encoder
        (None, ("text", "image")): "image",  # Any task with text-image together goes to image encoder
    },
)

model = SentenceTransformer(modules=[router, pooling])

# Modality is automatically inferred
text_embedding = model.encode("A photo of a cat")
multimodal_embedding = model.encode({"text": "A photo of a <image>", "image": Image.open("cat.jpg")})

# Compute the similarity. It'll be poor as the model hasn't yet been trained
similarity = model.similarity(text_embedding, multimodal_embedding)
```

비대칭 + 멀티모달 하이브리드 예제:

```python
from sentence_transformers import SentenceTransformer
from sentence_transformers.sentence_transformer.modules import Router

# Different encoders for query text, document text, and images
router = Router(
    sub_modules={
        "query_text": [query_text_modules],
        "doc_text": [document_text_modules],
        "image": [image_modules],
    },
    route_mappings={
        ("query", "text"): "query_text",        # Query text uses efficient encoder
        ("document", "text"): "doc_text",       # Document text uses powerful encoder
        (None, ("text", "image")): "image",     # Any text-image together goes to image encoder
    },
)

model = SentenceTransformer(modules=[router])

# Explicit task + automatic modality inference
query_embedding = model.encode_query("Find images of cats")
doc_embedding = model.encode_document("Article about cats")
multimodal_embedding = model.encode({"text": "A photo of a cat", "image": Image.open("cat.jpg")})
```

!!! note

    [`Router`](#sentence_transformers.base.modules.Router) 모듈로 모델을 학습할 때는 [`SentenceTransformerTrainingArguments`](../sentence_transformer/training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments) 또는 [`SparseEncoderTrainingArguments`](../sparse_encoder/training_args.md#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)의 `router_mapping` 인수를 사용해 학습 데이터세트의 열을 올바른 경로("query" 또는 "document")에 매핑해야 합니다. 예를 들어 학습 데이터세트에 `["question", "positive", "negative"]` 열이 있다면 다음 매핑을 사용할 수 있습니다.

    ```python
    args = SparseEncoderTrainingArguments(
        ...,
        router_mapping={
            "question": "query",
            "positive": "document",
            "negative": "document",
        }
    )
    ```

    또한 경로마다 다른 학습률을 사용하는 것이 일반적입니다. 이를 위해서는 [`SentenceTransformerTrainingArguments`](../sentence_transformer/training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments) 또는 [`SparseEncoderTrainingArguments`](../sparse_encoder/training_args.md#sentence_transformers.sparse_encoder.training_args.SparseEncoderTrainingArguments)의 `learning_rate_mapping` 인수를 사용해 매개변수 패턴을 학습률에 매핑해야 합니다. 예를 들어 SparseStaticEmbedding 모듈에는 학습률 `1e-3`을, 모델의 나머지 부분에는 `2e-5`를 사용하려면 다음과 같이 할 수 있습니다.

    ```python
    args = SparseEncoderTrainingArguments(
        ...,
        learning_rate=2e-5,
        learning_rate_mapping={
            r"SparseStaticEmbedding\.*": 1e-3,
        }
    )
    ```

**매개변수**

- **`sub_modules`**: 경로 키를 모듈 리스트에 매핑한 것입니다. 각 키는 특정 경로 이름(예: "text_query", "text_document", "image", "multimodal")에 해당합니다. 각 경로에는 해당 경로가 선택되었을 때 순차적으로 적용될 모듈의 리스트가 들어 있습니다.
- **`default_route`**: 작업 유형이나 모달리티를 지정하지 않은 경우 사용할 기본 경로입니다. None이면 작업 유형을 지정하지 않았을 때 예외가 발생합니다. `allow_empty_key`가 True이면 sub_modules의 첫 번째 키가 기본 경로로 사용됩니다. 기본값은 None입니다.
- **`allow_empty_key`**: True이면 `default_route`가 None일 때 기본 경로를 `sub_modules`의 첫 번째 키로 설정할 수 있습니다. 기본값은 True입니다.
- **`route_mappings`**: (작업, 모달리티) 튜플을 sub_modules의 경로 키에 매핑하는 선택적 딕셔너리입니다. 이를 통해 작업과 모달리티의 조합에 기반한 정교한 라우팅 로직을 구현할 수 있습니다.

    - 모두 일치하는 규칙을 만들려면 작업이나 모달리티에 `None`을 와일드카드로 사용하세요.
    - 모달리티는 문자열(예: `"text"`, `"image"`) 또는 튜플(예: `("text", "image")`)일 수 있습니다.
    - 경로는 우선순위에 따라 결정됩니다(위의 **경로 결정 우선순위** 참고).
    - 매핑된 모든 경로는 `sub_modules`에 존재해야 합니다(초기화할 때 검증됩니다).

      매핑 예제:

    ```text
    {
        # Exact matches (highest priority)
        ("query", "text"): "efficient_text_encoder",
        ("document", "text"): "powerful_text_encoder",

        # Task with any modality
        ("query", None): "query_encoder",  # All query tasks

        # Any task with specific modality
        (None, "image"): "image_encoder",  # All image inputs
        (None, ("text", "image")): "multimodal_encoder",  # Multimodal inputs

        # Catch-all (lowest priority)
        (None, None): "default_encoder",
    }
    ```

      제공하지 않으면 라우터는 작업이나 모달리티를 `sub_modules`의 경로 키로 사용해 직접 조회를 시도한 다음, `default_route`로 대체합니다.


[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/router.py#L30-L760)

#### `for_query_document` {#sentence_transformers.base.modules.Router.for_query_document}

```python
@classmethod
for_query_document(
    query_modules: list[Module],
    document_modules: list[Module],
    default_route: str | None = 'document',
    allow_empty_key: bool = True,
) -> Self
```

쿼리 모듈과 문서 모듈에 특화된 Router 모델을 만들어, `model.encode_query`와 `model.encode_document`로 편리하게 사용할 수 있게 합니다.

**매개변수**

- **`query_modules`**: "query" 작업 유형에 적용할 모듈의 리스트입니다.
- **`document_modules`**: "document" 작업 유형에 적용할 모듈의 리스트입니다.
- **`default_route`**: 작업 유형을 지정하지 않은 경우 사용할 기본 경로입니다. None이면 작업 유형을 지정하지 않았을 때 예외가 발생합니다. `allow_empty_key`가 True이면 sub_modules의 첫 번째 키가 기본 경로로 사용됩니다. 기본값은 "document"입니다.
- **`allow_empty_key`**: True이면 `default_route`가 None일 때 기본 경로를 `sub_modules`의 첫 번째 키로 설정할 수 있습니다. 기본값은 True입니다.

**반환값**

- (`Router`): 지정된 쿼리 모듈과 문서 모듈을 갖춘 Router 모델의 인스턴스입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/router.py#L430-L458)

## 기반 모듈

### `Module` {#sentence_transformers.base.modules.Module}

```python
class sentence_transformers.base.modules.Module(*args, **kwargs)
```

기반 클래스: `ABC`, `torch.nn.Module`

Sentence Transformers 라이브러리에 있는 모든 모듈의 기반 클래스입니다.

이 클래스는 모듈의 설정과 가중치를 불러오고 저장하는 메서드를 포함해 모든 모듈에 공통 인터페이스를 제공합니다. 모듈의 순전파를 수행하는 메서드도 제공합니다.

이 클래스에는 두 개의 추상 메서드가 정의되어 있으며, 서브클래스에서 구현해야 합니다.

- [`sentence_transformers.base.modules.Module.forward()`](#sentence_transformers.base.modules.Module.forward): 모듈의 순전파입니다.
- [`sentence_transformers.base.modules.Module.save()`](#sentence_transformers.base.modules.Module.save): 모듈을 디스크에 저장합니다.

선택적으로 다음을 재정의해야 할 수도 있습니다.

- [`sentence_transformers.base.modules.Module.load()`](#sentence_transformers.base.modules.Module.load): 디스크에서 모듈을 불러옵니다.

모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 유틸리티 메서드가 제공됩니다.

- [`sentence_transformers.base.modules.Module.load_config()`](#sentence_transformers.base.modules.Module.load_config): JSON 파일에서 모듈의 설정을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_file_path()`](#sentence_transformers.base.modules.Module.load_file_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 파일을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_dir_path()`](#sentence_transformers.base.modules.Module.load_dir_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 디렉터리를 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_torch_weights()`](#sentence_transformers.base.modules.Module.load_torch_weights): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 PyTorch 가중치를 불러옵니다.
- [`sentence_transformers.base.modules.Module.save_config()`](#sentence_transformers.base.modules.Module.save_config): 모듈의 설정을 JSON 파일에 저장합니다.
- [`sentence_transformers.base.modules.Module.save_torch_weights()`](#sentence_transformers.base.modules.Module.save_torch_weights): 모듈의 PyTorch 가중치를 저장합니다.
- [`sentence_transformers.base.modules.Module.get_config_dict()`](#sentence_transformers.base.modules.Module.get_config_dict): 모듈의 설정을 딕셔너리로 가져옵니다.

그리고 모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 클래스 변수가 정의되어 있습니다.

- [`sentence_transformers.base.modules.Module.config_file_name`](#sentence_transformers.base.modules.Module.config_file_name): 모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다.
- [`sentence_transformers.base.modules.Module.config_keys`](#sentence_transformers.base.modules.Module.config_keys): 모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다.
- [`sentence_transformers.base.modules.Module.save_in_root`](#sentence_transformers.base.modules.Module.save_in_root): 모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L25-L477)

#### `config_file_name` {#sentence_transformers.base.modules.Module.config_file_name}

```python
config_file_name: str = 'config.json'
```

모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다. 이 파일은 사전 학습된 모델에서 모듈을 불러올 때 모듈을 초기화하는 데 사용됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L58-L58)

#### `config_keys` {#sentence_transformers.base.modules.Module.config_keys}

```python
config_keys: list[str] = []
```

모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다. 이 키는 모델을 디스크에 저장할 때 모듈의 설정을 저장하는 데 사용됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L63-L63)

#### `save_in_root` {#sentence_transformers.base.modules.Module.save_in_root}

```python
save_in_root: bool = False
```

모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L73-L73)

#### `forward` {#sentence_transformers.base.modules.Module.forward}

```python
@abstractmethod
forward(
    features: dict[str, torch.Tensor | Any],
    **kwargs,
) -> dict[str, torch.Tensor | Any]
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

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L86-L111)

#### `get_config_dict` {#sentence_transformers.base.modules.Module.get_config_dict}

```python
get_config_dict() -> dict[str, Any]
```

모듈의 설정 매개변수 딕셔너리를 반환합니다.

이 매개변수는 모델을 디스크에 저장할 때 모듈의 설정을 저장하는 데 사용되고, 사전 학습된 모델에서 모듈을 불러올 때 모듈을 초기화하는 데 다시 사용됩니다. 딕셔너리에 사용되는 키는 `config_keys` 클래스 변수에 정의되어 있습니다.

**반환값**

- (`dict[str, Any]`): 모듈의 설정 매개변수 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L113-L124)

#### `load` {#sentence_transformers.base.modules.Module.load}

```python
@classmethod
load(
    model_name_or_path: str,
    subfolder: str = '',
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
    init_defaults: dict[str, Any] | None = None,
    **kwargs,
) -> Self
```

모델 체크포인트에서 이 모듈을 불러옵니다. 체크포인트는 로컬 디렉터리이거나 Hugging Face의 모델 ID일 수 있습니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 디렉터리의 경로 또는 Hugging Face에 있는 모델의 이름입니다.
- **`subfolder`** (`str, optional`): 모델 디렉터리 안에서 불러올 하위 폴더입니다. 예: `"1_Pooling"`. 기본값은 `""`입니다.
- **`token`** (`bool | str | None, optional`): Hugging Face에서 불러올 때 인증에 사용할 토큰입니다. None이면 `hf auth login`으로 저장된 토큰이나 `HF_TOKEN` 환경 변수를 사용하려고 시도합니다. 기본값은 None입니다.
- **`cache_folder`** (`str | None, optional`): 모델 파일을 캐싱하는 데 사용할 폴더입니다. None이면 Hugging Face의 기본 캐시 폴더인 `~/.cache/huggingface`를 사용합니다. 기본값은 None입니다.
- **`revision`** (`str | None, optional`): 불러올 모델의 리비전입니다. None이면 최신 리비전을 사용합니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 불러올지 여부입니다. 기본값은 False입니다.
- **`init_defaults`** (`dict[str, Any] | None, optional`): 모델을 불러올 때 그 모델이 주입하는 추가 `__init__` 기본값입니다(`BaseModel._get_module_init_defaults` 참고). 저장된 설정에서 생략된 키만 채우며, 항상 저장된 설정이 우선합니다. 기본값은 None입니다.
- **`**kwargs`**: 재정의된 `load` 메서드에서 사용하는 추가 모듈별 인수입니다. 예: `trust_remote_code`, `model_kwargs`, `processor_kwargs`, `config_kwargs`, `backend` 등.

**반환값**

- (`Self`): 불러온 모듈입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L126-L173)

#### `load_config` {#sentence_transformers.base.modules.Module.load_config}

```python
@classmethod
load_config(
    model_name_or_path: str,
    subfolder: str = '',
    config_filename: str | None = None,
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> dict[str, Any]
```

모델 체크포인트에서 모듈의 설정을 불러옵니다. 체크포인트는 로컬 디렉터리이거나 Hugging Face의 모델 ID일 수 있습니다. 설정은 모듈을 초기화하는 데 사용되는 매개변수가 담긴 JSON 파일에서 불러옵니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 디렉터리의 경로 또는 Hugging Face에 있는 모델의 이름입니다.
- **`subfolder`** (`str, optional`): 모델 디렉터리 안에서 불러올 하위 폴더입니다. 예: `"1_Pooling"`. 기본값은 `""`입니다.
- **`config_filename`** (`str | None, optional`): 불러올 설정 파일의 이름입니다. None이면 `config_file_name` 클래스 변수에 정의된 기본 설정 파일 이름을 사용합니다. 기본값은 None입니다.
- **`token`** (`bool | str | None, optional`): Hugging Face에서 불러올 때 인증에 사용할 토큰입니다. None이면 `hf auth login`으로 저장된 토큰이나 `HF_TOKEN` 환경 변수를 사용하려고 시도합니다. 기본값은 None입니다.
- **`cache_folder`** (`str | None, optional`): 모델 파일을 캐싱하는 데 사용할 폴더입니다. None이면 Hugging Face의 기본 캐시 폴더인 `~/.cache/huggingface`를 사용합니다. 기본값은 None입니다.
- **`revision`** (`str | None, optional`): 불러올 모델의 리비전입니다. None이면 최신 리비전을 사용합니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 불러올지 여부입니다. 기본값은 False입니다.

**반환값**

- (`dict[str, Any]`): 모듈의 설정 매개변수 딕셔너리입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L175-L230)

#### `load_file_path` {#sentence_transformers.base.modules.Module.load_file_path}

```python
@staticmethod
load_file_path(
    model_name_or_path: str,
    filename: str,
    subfolder: str = '',
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> str | None
```

모델 체크포인트에서 파일을 불러오는 유틸리티 함수입니다. 체크포인트는 로컬 디렉터리이거나 Hugging Face의 모델 ID일 수 있습니다. 파일은 모델 디렉터리 안의 지정된 하위 폴더에서 불러옵니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 디렉터리의 경로 또는 Hugging Face에 있는 모델의 이름입니다.
- **`filename`** (`str`): 불러올 파일의 이름입니다.
- **`subfolder`** (`str, optional`): 모델 디렉터리 안에서 불러올 하위 폴더입니다. 예: `"1_Pooling"`. 기본값은 `""`입니다.
- **`token`** (`bool | str | None, optional`): Hugging Face에서 불러올 때 인증에 사용할 토큰입니다. None이면 `hf auth login`으로 저장된 토큰이나 `HF_TOKEN` 환경 변수를 사용하려고 시도합니다. 기본값은 None입니다.
- **`cache_folder`** (`str | None, optional`): 모델 파일을 캐싱하는 데 사용할 폴더입니다. None이면 Hugging Face의 기본 캐시 폴더인 `~/.cache/huggingface`를 사용합니다. 기본값은 None입니다.
- **`revision`** (`str | None, optional`): 불러올 모델의 리비전입니다. None이면 최신 리비전을 사용합니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 불러올지 여부입니다. 기본값은 False입니다.

**반환값**

- (`str | None`): 불러온 파일의 경로이며, 파일을 찾지 못했으면 None입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L232-L271)

#### `load_dir_path` {#sentence_transformers.base.modules.Module.load_dir_path}

```python
@staticmethod
load_dir_path(
    model_name_or_path: str,
    subfolder: str = '',
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> str | None
```

모델 체크포인트에서 디렉터리를 불러오는 유틸리티 함수입니다. 체크포인트는 로컬 디렉터리이거나 Hugging Face의 모델 ID일 수 있습니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 디렉터리의 경로 또는 Hugging Face에 있는 모델의 이름입니다.
- **`subfolder`** (`str, optional`): 모델 디렉터리 안에서 불러올 하위 폴더입니다. 예: `"1_Pooling"`. 기본값은 `""`입니다.
- **`token`** (`bool | str | None, optional`): Hugging Face에서 불러올 때 인증에 사용할 토큰입니다. None이면 `hf auth login`으로 저장된 토큰이나 `HF_TOKEN` 환경 변수를 사용하려고 시도합니다. 기본값은 None입니다.
- **`cache_folder`** (`str | None, optional`): 모델 파일을 캐싱하는 데 사용할 폴더입니다. None이면 Hugging Face의 기본 캐시 폴더인 `~/.cache/huggingface`를 사용합니다. 기본값은 None입니다.
- **`revision`** (`str | None, optional`): 불러올 모델의 리비전입니다. None이면 최신 리비전을 사용합니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 불러올지 여부입니다. 기본값은 False입니다.

**반환값**

- (`str | None`): 불러온 디렉터리의 경로입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L273-L308)

#### `load_torch_weights` {#sentence_transformers.base.modules.Module.load_torch_weights}

```python
@classmethod
load_torch_weights(
    model_name_or_path: str,
    subfolder: str = '',
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
    model: Self | None = None,
)
```

체크포인트에서 모델의 PyTorch 가중치를 불러오는 유틸리티 함수입니다. 체크포인트는 로컬 디렉터리이거나 Hugging Face의 모델 ID일 수 있습니다. 가중치는 `model.safetensors` 파일과 `pytorch_model.bin` 파일 중 사용할 수 있는 것에서 불러옵니다. 이 메서드는 가중치를 모델에 불러오거나 가중치를 state 딕셔너리로 반환합니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 디렉터리의 경로 또는 Hugging Face에 있는 모델의 이름입니다.
- **`subfolder`** (`str, optional`): 모델 디렉터리 안에서 불러올 하위 폴더입니다. 예: `"2_Dense"`. 기본값은 `""`입니다.
- **`token`** (`bool | str | None, optional`): Hugging Face에서 불러올 때 인증에 사용할 토큰입니다. None이면 `hf auth login`으로 저장된 토큰이나 `HF_TOKEN` 환경 변수를 사용하려고 시도합니다. 기본값은 None입니다.
- **`cache_folder`** (`str | None, optional`): 모델 파일을 캐싱하는 데 사용할 폴더입니다. None이면 Hugging Face의 기본 캐시 폴더인 `~/.cache/huggingface`를 사용합니다. 기본값은 None입니다.
- **`revision`** (`str | None, optional`): 불러올 모델의 리비전입니다. None이면 최신 리비전을 사용합니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 불러올지 여부입니다. 기본값은 False입니다.
- **`model`** (`Self | None, optional`): 가중치를 불러올 모델입니다. None이면 가중치를 state 딕셔너리로 반환합니다. 기본값은 None입니다.

**예외**

- **`ValueError`**: `subfolder`의 모델 체크포인트에서 `model.safetensors` 파일과 `pytorch_model.bin` 파일을 모두 찾을 수 없는 경우.

**반환값**

- (`Self | dict[str, torch.Tensor]`): `model` 인수의 값에 따라, 가중치를 불러온 모델 또는 state 딕셔너리로 된 가중치입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L310-L387)

#### `on_model_ready` {#sentence_transformers.base.modules.Module.on_model_ready}

```python
on_model_ready(model: BaseModel) -> None
```

모든 모듈, 토크나이저나 프로세서, 이전 형식 체크포인트에 대한 수정이 모두 갖추어져 소유 모델이 완전히 구성되었을 때 한 번 호출되는 훅입니다. 모델에 의존하는 상태를 결정하려면 재정의하세요. 예를 들어 [`MultiVectorMask`](../multi_vector_encoder/modules.md#sentence_transformers.multi_vector_encoder.modules.MultiVectorMask)는 여기서 모델의 토크나이저를 기준으로 스킵리스트 단어를 확정합니다. 기본 구현은 아무 작업도 하지 않습니다.

이 훅은 모델이 구성되는 동안 실행되므로, 이미 만들어진 모델에 추가된 모듈(예: `model.append(module)`)은 훅 호출을 받지 않습니다. 이 경우 직접 호출하거나 모듈의 모델 의존 상태를 직접 설정하세요. 저장한 뒤 다시 불러올 때도 훅이 실행되므로, 저장과 불러오기를 거친 뒤에도 상태가 다시 갖추어집니다.

**매개변수**

- **`model`**: 이 모듈이 속한, 완전히 구성된 모델입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L389-L403)

#### `save` {#sentence_transformers.base.modules.Module.save}

```python
@abstractmethod
save(output_path: str, *args, safe_serialization: bool = True, **kwargs) -> None
```

모듈을 디스크에 저장합니다. 서브클래스는 모듈의 구체적인 동작을 구현하기 위해 이 메서드를 재정의해야 합니다.

**매개변수**

- **`output_path`** (`str`): 모듈을 저장할 디렉터리의 경로입니다.
- **`*args`**: save 메서드에 추가 정보를 전달하는 데 사용할 수 있는 추가 인수입니다.
- **`safe_serialization`** (`bool, optional`): 모델 가중치를 저장할 때 safetensors 형식을 사용할지 여부입니다. 기본값은 True입니다.
- **`**kwargs`**: save 메서드에 추가 정보를 전달하는 데 사용할 수 있는 추가 키워드 인수입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L405-L416)

#### `save_config` {#sentence_transformers.base.modules.Module.save_config}

```python
save_config(output_path: str, filename: str | None = None) -> None
```

모듈의 설정을 JSON 파일에 저장합니다.

**매개변수**

- **`output_path`** (`str`): 설정 파일을 저장할 디렉터리의 경로입니다.
- **`filename`** (`str | None, optional`): 설정 파일의 이름입니다. None이면 `config_file_name` 클래스 변수에 정의된 기본 설정 파일 이름을 사용합니다. 기본값은 None입니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L418-L433)

#### `save_torch_weights` {#sentence_transformers.base.modules.Module.save_torch_weights}

```python
save_torch_weights(output_path: str, safe_serialization: bool = True) -> None
```

모듈의 PyTorch 가중치를 디스크에 저장합니다.

**매개변수**

- **`output_path`** (`str`): 가중치를 저장할 디렉터리의 경로입니다.
- **`safe_serialization`** (`bool, optional`): 모델 가중치를 저장할 때 safetensors 형식을 사용할지 여부입니다. 기본값은 True입니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/module.py#L435-L450)

### `InputModule` {#sentence_transformers.base.modules.InputModule}

```python
class sentence_transformers.base.modules.InputModule(*args, **kwargs)
```

기반 클래스: `Module`

[`sentence_transformers.base.modules.Module`](#sentence_transformers.base.modules.Module)의 서브클래스이며, Sentence Transformers 라이브러리의 모든 입력 모듈, 즉 입력을 처리하는 데 사용되고 선택적으로 순전파에서 처리도 수행하는 모듈의 기반 클래스입니다.

이 클래스는 모듈의 설정과 가중치를 불러오고 저장하는 메서드와 입력 처리 메서드를 포함해 모든 입력 모듈에 공통 인터페이스를 제공합니다. 모듈의 순전파를 수행하는 메서드도 제공합니다.

두 개의 추상 메서드가 [`Module`](#sentence_transformers.base.modules.Module)에서 상속되며, 서브클래스에서 구현해야 합니다.

- [`sentence_transformers.base.modules.Module.forward()`](#sentence_transformers.base.modules.Module.forward): 모듈의 순전파입니다.
- [`sentence_transformers.base.modules.Module.save()`](#sentence_transformers.base.modules.Module.save): 모듈을 디스크에 저장합니다.

또한 서브클래스는 다음을 재정의해야 합니다.

- [`sentence_transformers.base.modules.InputModule.preprocess()`](#sentence_transformers.base.modules.InputModule.preprocess): 입력을 전처리하고 전처리된 특징의 딕셔너리를 반환합니다.

선택적으로 다음을 재정의해야 할 수도 있습니다.

- [`sentence_transformers.base.modules.InputModule.modalities`](#sentence_transformers.base.modules.InputModule.modalities): 지원되는 입력 모달리티의 리스트입니다. 기본값은 `["text"]`입니다. 텍스트가 아닌 모달리티(예: `["text", "image"]`)를 지원함을 알리려면 재정의하세요.
- [`sentence_transformers.base.modules.Module.load()`](#sentence_transformers.base.modules.Module.load): 디스크에서 모듈을 불러옵니다.

모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 유틸리티 메서드가 제공됩니다.

- [`sentence_transformers.base.modules.Module.load_config()`](#sentence_transformers.base.modules.Module.load_config): JSON 파일에서 모듈의 설정을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_file_path()`](#sentence_transformers.base.modules.Module.load_file_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 파일을 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_dir_path()`](#sentence_transformers.base.modules.Module.load_dir_path): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 디렉터리에서 디렉터리를 불러옵니다.
- [`sentence_transformers.base.modules.Module.load_torch_weights()`](#sentence_transformers.base.modules.Module.load_torch_weights): 모듈이 로컬에 저장되어 있든 Hugging Face에 저장되어 있든 관계없이 모듈의 PyTorch 가중치를 불러옵니다.
- [`sentence_transformers.base.modules.Module.save_config()`](#sentence_transformers.base.modules.Module.save_config): 모듈의 설정을 JSON 파일에 저장합니다.
- [`sentence_transformers.base.modules.Module.save_torch_weights()`](#sentence_transformers.base.modules.Module.save_torch_weights): 모듈의 PyTorch 가중치를 저장합니다.
- [`sentence_transformers.base.modules.InputModule.save_tokenizer()`](#sentence_transformers.base.modules.InputModule.save_tokenizer): 모듈이 사용하는 토크나이저를 저장합니다.
- [`sentence_transformers.base.modules.Module.get_config_dict()`](#sentence_transformers.base.modules.Module.get_config_dict): 모듈의 설정을 딕셔너리로 가져옵니다.

그리고 모듈을 불러오고 저장하는 것을 돕기 위해 다음과 같은 여러 클래스 변수가 정의되어 있습니다.

- [`sentence_transformers.base.modules.Module.config_file_name`](#sentence_transformers.base.modules.Module.config_file_name): 모듈의 설정을 저장하는 데 사용되는 설정 파일의 이름입니다.
- [`sentence_transformers.base.modules.Module.config_keys`](#sentence_transformers.base.modules.Module.config_keys): 모듈의 설정을 저장하는 데 사용되는 키의 리스트입니다.
- [`sentence_transformers.base.modules.InputModule.save_in_root`](#sentence_transformers.base.modules.InputModule.save_in_root): 모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.
- [`sentence_transformers.base.modules.InputModule.tokenizer`](#sentence_transformers.base.modules.InputModule.tokenizer): 모듈이 사용하는 토크나이저입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L18-L149)

#### `save_in_root` {#sentence_transformers.base.modules.InputModule.save_in_root}

```python
save_in_root: bool = True
```

모듈의 설정을 모델의 루트 디렉터리에 저장할지, 아니면 모듈 이름을 딴 하위 디렉터리에 저장할지 여부입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L62-L62)

#### `tokenizer` {#sentence_transformers.base.modules.InputModule.tokenizer}

```python
tokenizer: PreTrainedTokenizerBase | Tokenizer
```

입력 텍스트를 토큰화하는 데 사용되는 토크나이저입니다. `transformers.PreTrainedTokenizerBase` 서브클래스이거나 `tokenizers` 라이브러리의 Tokenizer일 수 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L63-L63)

#### `modalities` {#sentence_transformers.base.modules.InputModule.modalities}

```python
@property
modalities: list[Modality]
```

지원되는 입력 모달리티의 리스트입니다. 기본값은 `["text"]`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L71-L73)

#### `preprocess` {#sentence_transformers.base.modules.InputModule.preprocess}

```python
preprocess(
    inputs: Sequence[SingleInput | PairInput],
    prompt: str | None = None,
    **kwargs,
) -> dict[str, torch.Tensor | Any]
```

입력 텍스트를 전처리하고 전처리된 특징의 딕셔너리를 반환합니다.

**매개변수**

- **`inputs`** (`Sequence[SingleInput | PairInput]`): 전처리할 입력의 리스트입니다.
- **`prompt`** (`str | None`): 텍스트 입력 앞에 붙일 선택적 프롬프트입니다.
- **`**kwargs`**: 전처리를 위한 추가 키워드 인수입니다. 예: `task`.

**반환값**

- (`dict[str, torch.Tensor | Any]`): 전처리된 특징이 담긴 딕셔너리입니다. 예: `{"input_ids": ..., "attention_mask": ...}`. 모듈의 forward 메서드가 기대하는 키에 따라 달라집니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L80-L109)

#### `tokenize` {#sentence_transformers.base.modules.InputModule.tokenize}

```python
tokenize(texts: list[str], **kwargs) -> dict[str, torch.Tensor | Any]
```

`tokenize`는 사용 중단되었습니다. 대신 `preprocess`를 사용하세요.

입력 텍스트를 토큰화하고 토큰화된 특징의 딕셔너리를 반환합니다.

**매개변수**

- **`texts`** (`list[str]`): 토큰화할 입력 텍스트의 리스트입니다.
- **`**kwargs`**: 토큰화를 위한 추가 키워드 인수입니다. 예: `task`.

**반환값**

- (`dict[str, torch.Tensor | Any]`): 토큰화된 특징이 담긴 딕셔너리입니다. 예: `{"input_ids": ..., "attention_mask": ...}`

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L111-L129)

#### `save_tokenizer` {#sentence_transformers.base.modules.InputModule.save_tokenizer}

```python
save_tokenizer(output_path: str, **kwargs) -> None
```

지정된 출력 경로에 토크나이저를 저장합니다.

**매개변수**

- **`output_path`** (`str`): 토크나이저를 저장할 경로입니다.
- **`**kwargs`**: 토크나이저 저장을 위한 추가 키워드 인수입니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/modules/input_module.py#L131-L149)
