<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 프로세서

## 멀티모달 프로세서

멀티모달 모델에는 여러 모달리티(텍스트, 비전, 오디오 중)를 묶은 데이터를 인코딩하거나 디코딩하는 객체가 필요합니다. 프로세서라는 객체가 이를 처리하며, 프로세서는 토크나이저(텍스트 모달리티), 이미지 프로세서(비전), 특징 추출기(오디오) 같은 처리 객체를 두 개 이상 묶습니다.

이러한 프로세서는 저장 및 불러오기 기능을 구현하는 다음 기본 클래스를 상속합니다.


### `transformers.ProcessorMixin` {#transformers.ProcessorMixin}

```python
class transformers.ProcessorMixin(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L672)

모든 프로세서 클래스에 저장/불러오기 기능을 제공하는 믹스인입니다.

[]()

#### `__call__`

```python
__call__(
    images: ImageInput | None = None,
    text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    videos: VideoInput | None = None,
    audio: AudioInput | None = None,
    **kwargs: Unpack[ProcessingKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L739)

#### `prepare_inputs_layout` {#transformers.ProcessorMixin.prepare_inputs_layout}

```python
prepare_inputs_layout(
    images: ImageInput | None = None,
    text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    videos: VideoInput | None = None,
    audio: AudioInput | None = None,
    **kwargs: Unpack[ProcessingKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L805)

처리하기 전에 입력을 정규화하고 미리 가져옵니다. 멀티모달 프로세서를 위해 텍스트를 리스트로 감싸고, URL이 제공되면 원격 이미지와 오디오를 가져오며, 오디오가 올바르게 배치되었는지 확인합니다. 정규화된 `(images, text, videos, audio)` 튜플을 반환합니다.

#### `validate_inputs` {#transformers.ProcessorMixin.validate_inputs}

```python
validate_inputs(
    images: ImageInput | None = None,
    text: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None = None,
    videos: VideoInput | None = None,
    audio: AudioInput | None = None,
    **kwargs: Unpack[ProcessingKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L834)

하나 이상의 입력이 제공되었고 사용 중단된 키워드 인수가 사용되지 않았는지 검증합니다. 그렇지 않으면 ``ValueError``를 발생시킵니다.

프로세서에 입력 인수에 대한 추가 검증이 필요할 때 재정의하세요.

#### `get_text_with_replacements` {#transformers.ProcessorMixin.get_text_with_replacements}

```python
get_text_with_replacements(
    text: list[str],
    images_replacements: list[str] = [],
    videos_replacements: list[str] = [],
    audio_replacements: list[str] = [],
) -> tuple[list[str], list[dict[str, Any]]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L958)

텍스트 문자열 배치에서 멀티모달 자리표시자 토큰을 확장된 표현으로 바꾸고, 수정된 텍스트를 오프셋 메타데이터와 함께 반환합니다.

이 메서드는 멀티모달 입력에 대한 핵심 텍스트 측 전처리 단계입니다. 배치의 각 텍스트에서 특수 토큰(이미지, 비디오, 오디오)을 스캔하고, `self.replace_image_token` / `self.replace_video_token` / `self.replace_audio_token`이 미리 계산한 대체 문자열로 순서대로 바꿉니다. 대체 문자열은 각 모달리티의 리스트에서 순차적으로 소비되므로, 예를 들어 ``self.image_token``의 i번째 출현은 ``images_replacements[i]``로 바뀝니다.

자리표시자 토큰이 있는 새 멀티모달 프로세서를 추가하려면 올바른 `self.image_token`을 정의해야 합니다. 이는 입력 텍스트에 포함되는 것과 같은 토큰이며, 자리표시자로도 사용되고 여러 번 반복됩니다. 그런 다음 `self.replace_image_token`을 재정의해 인덱스 `i`의 이미지에 맞는 대체 문자열을 반환해야 합니다. 지원되는 다른 모든 모달리티도 마찬가지입니다.

**매개변수:**

- **`text`** (`list[str]`):

    멀티모달 자리표시자 토큰을 포함할 수 있는 원시 텍스트 문자열의 배치입니다. 제자리에서 수정되어 반환됩니다.

- **`images_replacements`** (`list[str]`, *선택*, 기본값 `[]`):

    배치 전체에 나타나는 순서대로 나열한 각 이미지의 확장된 대체 문자열입니다. `self._process_images`가 생성합니다.

- **`videos_replacements`** (`list[str]`, *선택*, 기본값 `[]`):

    각 비디오의 확장된 대체 문자열입니다. `self._process_videos`가 생성합니다.

- **`audio_replacements`** (`list[str]`, *선택*, 기본값 `[]`):

    각 오디오 입력의 확장된 대체 문자열입니다. `self._process_audio`가 생성합니다.

**반환값:** `tuple[list[str], list[dict[str, Any]]]`

다음으로 이루어진 튜플:

- 모든 자리표시자 토큰이 확장된 수정된 `text` 배치.
- `batch_replacement_offsets`: 배치 항목마다 하나의 항목이 있으며, 각각은 다음 키가 있는 딕셔너리의 리스트입니다.

    - `"type"` (`str`): 모달리티 이름, `"image"`, `"video"` 또는 `"audio"`
    - `"span"` (`tuple[int, int]`): 자리표시자 토큰의 원래 `(start, end)` 문자 오프셋
    - `"new_span"` (`tuple[int, int]`): 확장된 문자열에서 자리표시자의 `(start, end)` 오프셋
    - `"text"` (`str`): 일치한 원래 자리표시자 토큰 문자열
    - `"replacement"` (`str`): 자리표시자를 대체한 문자열

#### `create_mm_token_type_ids` {#transformers.ProcessorMixin.create_mm_token_type_ids}

```python
create_mm_token_type_ids(input_ids: list) -> list[list[int]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L1063)

token_id 시퀀스의 배치에 대해 토큰별 모달리티 유형 ID를 만듭니다.

각 위치에는 어느 모달리티에 속하는지 나타내는 정수가 할당됩니다. 일반 텍스트는 ``0``, 이미지 토큰은 ``1``, 비디오 토큰은 ``2``, 오디오 토큰은 ``3``입니다. 소속은 ``self.image_token_ids``, ``self.video_token_ids``, ``self.audio_token_ids``와 비교해 결정합니다.

**매개변수:**

- **`input_ids`** (`list[list[int]]`):

    토큰 ID 시퀀스의 배치입니다. 패딩되지 않은(가변 길이) 것일 수 있으므로 텐서나 균일한 형상의 배열이 아니라 일반 파이썬 리스트의 리스트를 기대합니다.

**반환값:** `list[list[int]]`

``input_ids``와 구조가 같은 리스트. 각 정수는 해당 토큰의 모달리티 유형 ID입니다.

#### `apply_chat_template` {#transformers.ProcessorMixin.apply_chat_template}

```python
apply_chat_template(
    conversation: list[dict[str, str]] | list[list[dict[str, str]]],
    chat_template: str | None = None,
    tools: list[dict] | None = None,
    documents: list[dict[str, str]] | None = None,
    add_generation_prompt: bool = False,
    continue_final_message: bool | str = False,
    return_assistant_tokens_mask: bool = False,
    tokenize: bool = False,
    return_tensors: str | TensorType | None = 'auto',
    return_dict: bool = False,
    load_audio_from_video: bool = False,
    processor_kwargs: dict | None = None,
    sanitize_control_tokens: bool | None = None,
    **kwargs,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L2422)

토크나이저의 `apply_chat_template` 메서드와 비슷하게, 이 메서드는 입력 대화에 Jinja 템플릿을 적용해 토큰화할 수 있는 단일 문자열로 바꿉니다.

입력은 다음 형식이어야 하며, 각 메시지의 content는 텍스트와 선택적으로 이미지 또는 비디오 입력으로 이루어진 리스트입니다. 이미지, 비디오, URL 또는 로컬 경로를 제공할 수도 있으며, `return_dict=True`일 때 이를 사용해 `pixel_values`를 구성합니다. 제공하지 않으면 형식이 지정된 텍스트만, 선택적으로 토큰화된 텍스트만 얻습니다.

conversation = [ { "role": "user", "content": [ {"type": "image", "url": "https://www.ilankelman.org/stopsigns/australia.jpg"}, {"type": "text", "text": "Please describe this image in detail."}, ], }, ]

**매개변수:**

- **`conversation`** (`Union[list[Dict, [str, str]], list[list[dict[str, str]]]]`):

    형식을 지정할 대화입니다.

- **`chat_template`** (`Optional[str]`, *선택*):

    대화의 형식을 지정하는 데 사용할 Jinja 템플릿입니다. 제공하지 않으면 토크나이저의 채팅 템플릿을 사용합니다.

- **`sanitize_control_tokens`** (`bool`, *선택*):

    대화, 도구, 문서, 그리고 `**kwargs`로 전달된 템플릿 변수에서 발견된 제어 토큰을 일반 텍스트로 인코딩하여, 사용자 입력이 제어 토큰이나 mm 자리표시자를 쓸 수 없게 할지 여부입니다. 토크나이저의 `apply_chat_template`을 참고하세요. `tokenize=True`가 필요합니다. 출력을 토큰화하고 `return_assistant_tokens_mask`를 설정하지 않은 경우 기본값은 `tokenizer.sanitize_control_tokens`입니다.


### 처리 kwargs

프로세서의 `__call__` 메서드는 모달리티별로 구성된 키워드 인수를 받습니다. 다음 TypedDict 클래스는 각 모달리티에서 사용할 수 있는 키워드 인수를 정의합니다. 모델별 프로세서는 이를 서브클래싱해 필드를 추가하거나 재정의할 수 있습니다.


#### `transformers.ProcessingKwargs` {#transformers.ProcessingKwargs}

```python
class transformers.ProcessingKwargs(
    text_kwargs: TextKwargs,
    images_kwargs: ImagesKwargs,
    videos_kwargs: VideosKwargs,
    audio_kwargs: AudioKwargs,
    return_mm_token_type_ids: bool,
    return_text_replacement_offsets: bool,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L462)

프로세서에 kwargs를 전달하기 위한 기본 클래스입니다.

모델에 기본 클래스에 없는 특정 kwargs나 기존 키의 기본값이 있는 경우, 입력을 처리하는 데 필요한 추가 타입 지정 키를 제공하기 위해 `ProcessingKwargs`를 상속하는 자체 `ModelProcessorKwargs` 클래스를 가져야 합니다.

타입 힌트가 올바르게 이루어지도록 새 키는 다음과 같이 정의해야 합니다.

```python
class ModelProcessorKwargs(ProcessingKwargs, total=False):
    my_kwarg: float

class ModelProcessor(ProcessorMixin):
    valid_processor_kwargs = ModelProcessorKwargs

    @auto_docstring
    def __call__(self, images: ImageInput | None = None, ..., **kwargs: Unpack[ModelProcessorKwargs]):
        my_kwarg = kwargs.get("my_kwarg")
```


#### `transformers.TextKwargs` {#transformers.TextKwargs}

```python
class transformers.TextKwargs(
    text_pair: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None,
    text_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None,
    text_pair_target: TextInput | PreTokenizedInput | list[TextInput] | list[PreTokenizedInput] | None,
    add_special_tokens: bool | None,
    padding: Annotated[bool | str | PaddingStrategy | None, padding_validator()],
    truncation: Annotated[bool | str | TruncationStrategy | None, truncation_validator()],
    max_length: Annotated[int | None, positive_int()],
    stride: Annotated[int | None, positive_int()],
    is_split_into_words: bool | None,
    pad_to_multiple_of: Annotated[int | None, positive_int()],
    return_token_type_ids: bool | None,
    return_attention_mask: bool | None,
    return_overflowing_tokens: bool | None,
    return_special_tokens_mask: bool | None,
    return_offsets_mapping: bool | None,
    return_length: bool | None,
    verbose: bool | None,
    padding_side: Literal['left', 'right'] | None,
    return_mm_token_type_ids: bool | None,
    return_text_replacement_offsets: bool | None,
    sanitize_control_tokens: bool | None,
    return_tensors: Annotated[str | TensorType | None, tensor_type_validator()],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L183)

텍스트 처리를 위한 키워드 인수입니다. 더 자세한 문서는 관련된 tokenization_utils_base 메서드와 docstring을 확인하세요.

**어트리뷰트:**

add_special_tokens (`bool`, *선택*) 시퀀스를 인코딩할 때 특수 토큰을 추가할지 여부입니다.

padding (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*) 패딩을 활성화하고 제어합니다.

- **`truncation`** (`bool`, `str` 또는 [`TruncationStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/tokenization_utils#transformers.tokenization_utils_base.TruncationStrategy), *선택*):

    잘라내기를 활성화하고 제어합니다.

- **`max_length`** (`int`, *선택*):

    잘라내기/패딩 매개변수 중 하나가 사용할 최대 길이를 제어합니다.

- **`stride`** (`int`, *선택*):

    설정하면 초과 토큰에 잘린 시퀀스의 끝부분 토큰 일부가 포함됩니다.

- **`is_split_into_words`** (`bool`, *선택*):

    입력이 이미 미리 토큰화되어 있는지 여부입니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

- **`return_token_type_ids`** (`bool`, *선택*):

    토큰 유형 ID를 반환할지 여부입니다.

- **`return_attention_mask`** (`bool`, *선택*):

    어텐션 마스크를 반환할지 여부입니다.

- **`return_overflowing_tokens`** (`bool`, *선택*):

    초과 토큰 시퀀스를 반환할지 여부입니다.

- **`return_special_tokens_mask`** (`bool`, *선택*):

    특수 토큰 마스크 정보를 반환할지 여부입니다.

- **`return_offsets_mapping`** (`bool`, *선택*):

    각 토큰의 `(char_start, char_end)`를 반환할지 여부입니다.

- **`return_length`** (`bool`, *선택*):

    인코딩된 입력의 길이를 반환할지 여부입니다.

- **`verbose`** (`bool`, *선택*):

    추가 정보와 경고를 출력할지 여부입니다.

- **`padding_side`** (`str`, *선택*):

    패딩을 적용할 쪽입니다.

- **`return_mm_token_type_ids`** (`bool`, *선택*):

    사용 중단되었습니다. 대신 [`ProcessingKwargs.return_mm_token_type_ids`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessingKwargs.return_mm_token_type_ids)를 사용하세요. mm 자리표시자 토큰의 위치를 나타내는 멀티모달 토큰 유형 id를 반환할지 여부입니다.

- **`return_text_replacement_offsets`** (`bool`, *선택*):

    사용 중단되었습니다. 대신 [`ProcessingKwargs.return_text_replacement_offsets`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessingKwargs.return_text_replacement_offsets)를 사용하세요. 각 mm 자리표시자와 그 대체 문자열의 문자 오프셋을 반환할지 여부입니다.

- **`sanitize_control_tokens`** (`bool`, *선택*):

    텍스트가 `mark_control_tokens`로 표시되었는지 여부입니다. 표시된 제어 토큰은 일반 텍스트로 인코딩되며 mm 자리표시자로 확장되지 않습니다. `apply_chat_template(..., sanitize_control_tokens=True)`가 설정합니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.


#### `transformers.ImagesKwargs` {#transformers.ImagesKwargs}

```python
class transformers.ImagesKwargs(
    do_convert_rgb: bool | None,
    do_resize: bool | None,
    size: Annotated[int | list[int] | tuple[int, ...] | dict[str, int] | None, image_size_validator()],
    default_to_square: bool | None,
    crop_size: Annotated[int | list[int] | tuple[int, ...] | dict[str, int] | None, image_size_validator()],
    resample: Annotated[Union['PILImageResampling', int] | None, resampling_validator()],
    do_rescale: bool | None,
    rescale_factor: float | None,
    do_normalize: bool | None,
    image_mean: float | list[float] | tuple[float, ...] | None,
    image_std: float | list[float] | tuple[float, ...] | None,
    do_pad: bool | None,
    pad_size: Annotated[int | list[int] | tuple[int, ...] | dict[str, int] | None, image_size_validator()],
    do_center_crop: bool | None,
    data_format: str | ChannelDimension | None,
    input_data_format: str | ChannelDimension | None,
    device: Annotated[Union[str, 'torch.device'] | None, device_validator()],
    return_tensors: Annotated[str | TensorType | None, tensor_type_validator()],
    disable_grouping: bool | None,
    image_seq_length: int | None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L258)

이미지 처리를 위한 키워드 인수입니다. 더 자세한 문서는 해당하는 ImageProcessor 클래스의 메서드와 docstring을 확인하세요.

**어트리뷰트:**

- **`do_convert_rgb`** (`bool`):

    이미지를 RGB 형식으로 변환할지 여부입니다.

- **`do_resize`** (`bool`, *선택*):

    이미지의 크기를 조정할지 여부입니다.

- **`size`** (`dict[str, int]`, *선택*):

    지원되는 크기 딕셔너리 중 하나를 사용해 크기를 조정합니다. 픽셀 면적 경계에는 `{"min_pixels": int, "max_pixels": int}`를 사용합니다.

- **`default_to_square`** (`bool`, *선택*, 기본값 `self.default_to_square`):

    size가 int인 경우 크기를 조정할 때 기본적으로 정사각형으로 만들지 여부입니다.

- **`crop_size`** (`dict[str, int]`, *선택*):

    중앙 자르기를 적용할 때 원하는 출력 크기입니다.

- **`resample`** (`PILImageResampling`, *선택*):

    이미지의 크기를 조정할 때 사용할 리샘플링 필터입니다.

- **`do_rescale`** (`bool`, *선택*):

    지정한 스케일 `rescale_factor`로 이미지의 스케일을 조정할지 여부입니다.

- **`rescale_factor`** (`int` 또는 `float`, *선택*):

    이미지의 스케일을 조정할 때 사용할 스케일 계수입니다.

- **`do_normalize`** (`bool`, *선택*):

    이미지를 정규화할지 여부입니다.

- **`image_mean`** (`float` 또는 `list[float] or tuple[float, float, float]`, *선택*):

    이미지를 정규화할 때 사용할 평균입니다.

- **`image_std`** (`float` 또는 `list[float] or tuple[float, float, float]`, *선택*):

    이미지를 정규화할 때 사용할 표준편차입니다.

- **`do_pad`** (`bool`, *선택*):

    배치의 이미지를 패딩할지 여부입니다.

- **`pad_size`** (`dict[str, int]`, *선택*):

    이미지를 패딩할 크기 `{"height": int, "width" int}`입니다.

- **`do_center_crop`** (`bool`, *선택*):

    이미지를 중앙 자르기할지 여부입니다.

- **`data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    출력 이미지의 채널 차원 형식입니다.

- **`input_data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    입력 이미지의 채널 차원 형식입니다.

- **`device`** (`Union[str, torch.Tensor]`, *선택*):

    처리에 사용할 장치(예: "cpu", "cuda")로, torchvision 백엔드에만 해당합니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.

- **`disable_grouping`** (`bool`, *선택*):

    처리할 때 이미지를 형상별로 묶을지 여부로, torchvision 백엔드에만 해당합니다.

- **`image_seq_length`** (`int`, *선택*):

    입력의 각 이미지에 사용할 이미지 토큰 수입니다. 하위 호환성을 위해 추가되었지만, 앞으로의 모델에서는 프로세서 어트리뷰트로 설정해야 합니다.


#### `transformers.VideosKwargs` {#transformers.VideosKwargs}

```python
class transformers.VideosKwargs(
    do_convert_rgb: bool | None,
    do_resize: bool | None,
    size: Annotated[int | list[int] | tuple[int, ...] | dict[str, int] | None, image_size_validator()],
    default_to_square: bool | None,
    resample: Annotated[Union['PILImageResampling', int] | None, resampling_validator()],
    do_rescale: bool | None,
    rescale_factor: float | None,
    do_normalize: bool | None,
    image_mean: float | list[float] | tuple[float, ...] | None,
    image_std: float | list[float] | tuple[float, ...] | None,
    do_center_crop: bool | None,
    do_pad: bool | None,
    crop_size: Annotated[int | list[int] | tuple[int, ...] | dict[str, int] | None, image_size_validator()],
    data_format: str | ChannelDimension | None,
    input_data_format: str | ChannelDimension | None,
    device: Annotated[Union[str, 'torch.device'] | None, device_validator()],
    do_sample_frames: bool | None,
    video_metadata: Annotated[VideoMetadataType | None, video_metadata_validator()],
    fps: Annotated[int | float | None, positive_any_number()],
    num_frames: Annotated[int | None, positive_int()],
    return_metadata: bool | None,
    return_tensors: Annotated[str | TensorType | None, tensor_type_validator()],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L332)

비디오 처리를 위한 키워드 인수입니다.

**어트리뷰트:**

- **`do_convert_rgb`** (`bool`):

    비디오를 RGB 형식으로 변환할지 여부입니다.

- **`do_resize`** (`bool`):

    비디오의 크기를 조정할지 여부입니다.

- **`size`** (`dict[str, int]`, *선택*):

    입력의 짧은 쪽을 `size["shortest_edge"]`로 크기 조정합니다.

- **`default_to_square`** (`bool`, *선택*, 기본값 `self.default_to_square`):

    size가 int인 경우 크기를 조정할 때 기본적으로 정사각형으로 만들지 여부입니다.

- **`resample`** (`PILImageResampling`, *선택*):

    비디오의 크기를 조정할 때 사용할 리샘플링 필터입니다.

- **`do_rescale`** (`bool`, *선택*):

    지정한 스케일 `rescale_factor`로 비디오의 스케일을 조정할지 여부입니다.

- **`rescale_factor`** (`int` 또는 `float`, *선택*):

    비디오의 스케일을 조정할 때 사용할 스케일 계수입니다.

- **`do_normalize`** (`bool`, *선택*):

    비디오를 정규화할지 여부입니다.

- **`image_mean`** (`float` 또는 `list[float] or tuple[float, float, float]`, *선택*):

    비디오를 정규화할 때 사용할 평균입니다.

- **`image_std`** (`float` 또는 `list[float] or tuple[float, float, float]`, *선택*):

    비디오를 정규화할 때 사용할 표준편차입니다.

- **`do_center_crop`** (`bool`, *선택*):

    비디오를 중앙 자르기할지 여부입니다.

- **`do_pad`** (`bool`, *선택*):

    배치의 이미지를 패딩할지 여부입니다.

- **`do_sample_frames`** (`bool`, *선택*):

    처리하기 전에 비디오에서 프레임을 샘플링할지, 아니면 비디오 전체를 처리할지 여부입니다.

- **`video_metadata`** (`Union[VideoMetadata, dict]`, *선택*):

    총 재생 시간, fps, 전체 프레임 수에 대한 정보를 담은 비디오의 메타데이터입니다.

- **`num_frames`** (`int`, *선택*):

    `do_sample_frames=True`일 때 샘플링할 최대 프레임 수입니다.

- **`fps`** (`int` 또는 `float`, *선택*):

    `do_sample_frames=True`일 때 초당 샘플링할 목표 프레임 수입니다.

- **`crop_size`** (`dict[str, int]`, *선택*):

    중앙 자르기를 적용할 때 원하는 출력 크기입니다.

- **`data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    출력 비디오의 채널 차원 형식입니다.

- **`input_data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    입력 비디오의 채널 차원 형식입니다.

- **`device`** (`Union[str, torch.Tensor]`, *선택*):

    처리에 사용할 장치(예: "cpu", "cuda")로, 빠른 이미지 처리에만 해당합니다.

- **`return_metadata`** (`bool`, *선택*):

    비디오 메타데이터를 반환할지 여부입니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.


#### `transformers.AudioKwargs` {#transformers.AudioKwargs}

```python
class transformers.AudioKwargs(
    sampling_rate: Annotated[int | None, positive_int()],
    raw_speech: Union['np.ndarray', list[float], list['np.ndarray'], list[list[float]]] | None,
    padding: Annotated[bool | str | PaddingStrategy | None, padding_validator()],
    max_length: Annotated[int | None, positive_int()],
    truncation: Annotated[bool | str | TruncationStrategy | None, truncation_validator()],
    pad_to_multiple_of: Annotated[int | None, positive_int()],
    return_attention_mask: bool | None,
    device: Annotated[Union[str, 'torch.device'] | None, device_validator()],
    return_tensors: Annotated[str | TensorType | None, tensor_type_validator()],
    load_audio_backend: str | None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/processing_utils.py#L409)

오디오 처리를 위한 키워드 인수입니다.

**어트리뷰트:**

- **`sampling_rate`** (`int`, *선택*):

    `raw_speech` 입력을 샘플링한 샘플링 레이트입니다.

- **`raw_speech`** (`np.ndarray`, `list[float]`, `list[np.ndarray]`, `list[list[float]]`):

    패딩할 시퀀스 또는 시퀀스 배치입니다. 각 시퀀스는 numpy 배열, float 값의 리스트, numpy 배열의 리스트 또는 float 값 리스트의 리스트일 수 있습니다. 스테레오가 아니라 모노 채널 오디오, 즉 타임스텝마다 단일 float이어야 합니다.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`truncation`** (`bool`, *선택*):

    *max_length*보다 긴 입력 시퀀스를 *max_length*로 자르도록 잘라내기를 활성화합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

- **`return_attention_mask`** (`bool`, *선택*):

    [`__call__`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/audio-spectrogram-transformer#transformers.ASTFeatureExtractor.__call__)이 `attention_mask`를 반환해야 하는지 여부입니다.

- **`device`** (`str` 또는 `torch.device`, *선택*):

    오디오 특징을 계산할 장치(예: "cpu", "cuda")로, torch로 계산하는 특징 추출기에만 해당합니다.

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 특정 프레임워크의 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: NumPy `np.ndarray` 객체를 반환합니다.

- **`load_audio_backend`** (`str`, *선택*):

    `apply_chat_template`에서 URL/경로로 참조한 오디오를 디코딩/리샘플링하기 위해 `load_audio`가 사용하는 백엔드입니다. `"auto"`, `"torchcodec"`, `"soundfile"`, `"torchaudio"` 중 하나입니다(`"librosa"`는 `"soundfile"`의 사용 중단된 별칭).
