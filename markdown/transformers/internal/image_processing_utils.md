<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/image_processing_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 프로세서 유틸리티

이 페이지는 이미지 프로세서가 사용하는 모든 유틸리티 함수, 주로 이미지를 처리하는 데 사용하는 함수형 변환을 나열합니다.

대부분은 라이브러리에 있는 이미지 프로세서의 코드를 살펴볼 때만 유용합니다.

## 이미지 변환


### `transformers.image_transforms.center_crop` {#transformers.image_transforms.center_crop}

```python
transformers.image_transforms.center_crop(
    image: np.ndarray,
    size: tuple[int, int],
    data_format: str | ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L448)

중앙 자르기로 `image`를 지정한 `size`로 자릅니다. 이미지가 너무 작아 지정한 크기로 자를 수 없으면 패딩됩니다(따라서 반환되는 결과의 크기는 항상 `size`임).

**매개변수:**

- **`image`** (`np.ndarray`):

    자를 이미지입니다.

- **`size`** (`tuple[int, int]`):

    잘라낸 이미지의 목표 크기입니다.

- **`data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.
        설정하지 않으면 입력 이미지에서 추론한 형식을 사용합니다.

- **`input_data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.
        설정하지 않으면 입력 이미지에서 추론한 형식을 사용합니다.

**반환값:** `np.ndarray`

잘라낸 이미지.


### `transformers.image_transforms.center_to_corners_format` {#transformers.image_transforms.center_to_corners_format}

```python
transformers.image_transforms.center_to_corners_format(
    bboxes_center: TensorType,
) -> TensorType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L553)

바운딩 박스를 중심 형식에서 모서리 형식으로 변환합니다.

중심 형식: 박스 중심의 좌표와 너비, 높이 차원을 포함합니다(center_x, center_y, width, height). 모서리 형식: 박스의 왼쪽 위와 오른쪽 아래 모서리의 좌표를 포함합니다(top_left_x, top_left_y, bottom_right_x, bottom_right_y).


### `transformers.image_transforms.corners_to_center_format` {#transformers.image_transforms.corners_to_center_format}

```python
transformers.image_transforms.corners_to_center_format(
    bboxes_corners: TensorType,
) -> TensorType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L596)

바운딩 박스를 모서리 형식에서 중심 형식으로 변환합니다.

모서리 형식: 박스의 왼쪽 위와 오른쪽 아래 모서리의 좌표를 포함합니다(top_left_x, top_left_y, bottom_right_x, bottom_right_y). 중심 형식: 박스 중심의 좌표와 너비, 높이 차원을 포함합니다(center_x, center_y, width, height).


### `transformers.image_transforms.id_to_rgb` {#transformers.image_transforms.id_to_rgb}

```python
transformers.image_transforms.id_to_rgb(id_map)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L643)

고유 ID를 RGB 색상으로 변환합니다.


### `transformers.image_transforms.normalize` {#transformers.image_transforms.normalize}

```python
transformers.image_transforms.normalize(
    image: np.ndarray,
    mean: float | Collection[float],
    std: float | Collection[float],
    data_format: ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L387)

`mean`과 `std`로 지정한 평균과 표준편차로 `image`를 정규화합니다.

image = (image - mean) / std

**매개변수:**

- **`image`** (`np.ndarray`):

    정규화할 이미지입니다.

- **`mean`** (`float` 또는 `Collection[float]`):

    정규화에 사용할 평균입니다.

- **`std`** (`float` 또는 `Collection[float]`):

    정규화에 사용할 표준편차입니다.

- **`data_format`** (`ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력에서 추론한 형식을 사용합니다.

- **`input_data_format`** (`ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력에서 추론한 형식을 사용합니다.


### `transformers.image_transforms.pad` {#transformers.image_transforms.pad}

```python
transformers.image_transforms.pad(
    image: np.ndarray,
    padding: int | tuple[int, int] | Iterable[tuple[int, int]],
    mode: PaddingMode = PaddingMode.CONSTANT,
    constant_values: float | Iterable[float] = 0.0,
    data_format: str | ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L673)

지정한 (height, width) `padding`과 `mode`로 `image`를 패딩합니다.

**매개변수:**

- **`image`** (`np.ndarray`):

    패딩할 이미지입니다.

- **`padding`** (`int` 또는 `tuple[int, int]` 또는 `Iterable[tuple[int, int]]`):

    높이, 너비 축의 가장자리에 적용할 패딩입니다. 다음 세 가지 형식 중 하나일 수 있습니다.

    - `((before_height, after_height), (before_width, after_width))`: 축마다 고유한 패딩 너비.
    - `((before, after),)`: 높이와 너비에 같은 앞뒤 패딩을 적용합니다.
    - `(pad,)` 또는 int: 모든 축에서 before = after = 패딩 너비임을 뜻하는 축약형입니다.

- **`mode`** (`PaddingMode`):

    사용할 패딩 모드입니다. 다음 중 하나일 수 있습니다.

    - `"constant"`: 상수 값으로 패딩합니다.
    - `"reflect"`: 각 축을 따라 벡터의 첫 번째 값과 마지막 값을 기준으로 반사한 벡터로 패딩합니다.
    - `"replicate"`: 각 축을 따라 배열 가장자리의 마지막 값을 복제해 패딩합니다.
    - `"symmetric"`: 배열의 가장자리를 기준으로 반사한 벡터로 패딩합니다.

- **`constant_values`** (`float` 또는 `Iterable[float]`, *선택*):

    `mode`가 `"constant"`인 경우 패딩에 사용할 값입니다.

- **`data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.
        설정하지 않으면 입력 이미지와 같은 형식을 사용합니다.

- **`input_data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.
        설정하지 않으면 입력 이미지에서 추론한 형식을 사용합니다.

**반환값:** `np.ndarray`

패딩된 이미지.


### `transformers.image_transforms.rgb_to_id` {#transformers.image_transforms.rgb_to_id}

```python
transformers.image_transforms.rgb_to_id(color)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L632)

RGB 색상을 고유 ID로 변환합니다.


### `transformers.image_transforms.rescale` {#transformers.image_transforms.rescale}

```python
transformers.image_transforms.rescale(
    image: np.ndarray,
    scale: float,
    data_format: ChannelDimension | None = None,
    dtype: np.dtype = np.float32,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L92)

`image`의 스케일을 `scale`만큼 조정합니다.

**매개변수:**

- **`image`** (`np.ndarray`):

    스케일을 조정할 이미지입니다.

- **`scale`** (`float`):

    이미지의 스케일을 조정하는 데 사용할 스케일입니다.

- **`data_format`** (`ChannelDimension`, *선택*):

    이미지의 채널 차원 형식입니다. 제공하지 않으면 입력 이미지와 같습니다.

- **`dtype`** (`np.dtype`, *선택*, 기본값 `np.float32`):

    출력 이미지의 dtype입니다. 기본값은 `np.float32`입니다. 특징 추출기와의 하위 호환성을 위해 사용합니다.

- **`input_data_format`** (`ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 제공하지 않으면 입력 이미지에서 추론합니다.

**반환값:** `np.ndarray`

스케일이 조정된 이미지.


### `transformers.image_transforms.resize` {#transformers.image_transforms.resize}

```python
transformers.image_transforms.resize(
    image: np.ndarray,
    size: tuple[int, int],
    resample: Optional['PILImageResampling'] = None,
    reducing_gap: int | None = None,
    data_format: ChannelDimension | None = None,
    return_numpy: bool = True,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L316)

PIL 라이브러리를 사용해 `image`의 크기를 `size`로 지정한 `(height, width)`로 조정합니다.

**매개변수:**

- **`image`** (`np.ndarray`):

    크기를 조정할 이미지입니다.

- **`size`** (`tuple[int, int]`):

    이미지의 크기를 조정하는 데 사용할 크기입니다.

- **`resample`** (`int`, *선택*, 기본값 `PILImageResampling.BILINEAR`):

    리샘플링에 사용할 필터입니다.

- **`reducing_gap`** (`int`, *선택*):

    이미지의 크기를 두 단계로 조정해 최적화를 적용합니다. `reducing_gap`이 클수록 결과가 정상적인 리샘플링에 가까워집니다. 자세한 내용은 해당 Pillow 문서를 참고하세요.

- **`data_format`** (`ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력에서 추론한 형식을 사용합니다.

- **`return_numpy`** (`bool`, *선택*, 기본값 `True`):

    크기가 조정된 이미지를 numpy 배열로 반환할지 여부입니다. False이면 `PIL.Image.Image` 객체를 반환합니다.

- **`input_data_format`** (`ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력에서 추론한 형식을 사용합니다.

**반환값:** `np.ndarray`

크기가 조정된 이미지.


### `transformers.image_transforms.to_pil_image` {#transformers.image_transforms.to_pil_image}

```python
transformers.image_transforms.to_pil_image(
    image: Union[np.ndarray, 'PIL.Image.Image', 'torch.Tensor'],
    do_rescale: bool | None = None,
    image_mode: str | None = None,
    input_data_format: str | ChannelDimension | None = None,
) -> 'PIL.Image.Image'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_transforms.py#L157)

`image`를 PIL Image로 변환합니다. 필요하면 선택적으로 스케일을 조정하고 채널 차원을 마지막 축으로 되돌립니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `numpy.ndarray` 또는 `torch.Tensor`):

    `PIL.Image` 형식으로 변환할 이미지입니다.

- **`do_rescale`** (`bool`, *선택*):

    (픽셀 값을 0과 255 사이의 정수로 만들기 위해) 스케일링 계수를 적용할지 여부입니다. 이미지 타입이 부동소수점 타입이고 `int`로 형 변환하면 정밀도가 손실되는 경우 기본값은 `True`이고, 그렇지 않으면 `False`입니다.

- **`image_mode`** (`str`, *선택*):

    PIL 이미지에 사용할 모드입니다. 설정하지 않으면 입력 이미지 타입의 기본 모드를 사용합니다.

- **`input_data_format`** (`ChannelDimension`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력에서 추론한 형식을 사용합니다.

**반환값:** `PIL.Image.Image`

변환된 이미지.


## ImageProcessingMixin


### `transformers.image_processing_utils.ImageProcessingMixin` {#transformers.image_processing_utils.ImageProcessingMixin}

```python
class transformers.image_processing_utils.ImageProcessingMixin(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L61)

순차 데이터 및 이미지 특징 추출기에 저장/불러오기 기능을 제공하는 이미지 프로세서 믹스인입니다.

#### `from_pretrained` {#transformers.image_processing_utils.ImageProcessingMixin.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    **kwargs,
) -> ImageProcessorType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L85)

이미지 프로세서에서 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 인스턴스를 생성합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 image_processor의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.save_pretrained) 메서드로 저장한 이미지 프로세서 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
    - 저장된 이미지 프로세서 JSON *파일*의 경로. 예: `./my_model_directory/preprocessor_config.json`.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 이미지 프로세서를 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    이미지 프로세서 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}.` 프록시는 요청마다 사용됩니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`return_unused_kwargs`** (`bool`, *선택*, 기본값 `False`):

    `False`이면 이 함수는 최종 이미지 프로세서 객체만 반환합니다. `True`이면 `Tuple(image_processor, unused_kwargs)`를 반환합니다. 여기서 *unused_kwargs*는 키가 이미지 프로세서 어트리뷰트가 아닌 키/값 쌍, 즉 `kwargs` 중 `image_processor`를 업데이트하는 데 사용되지 않아 무시되는 부분으로 이루어진 딕셔너리입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    kwargs에서 키가 이미지 프로세서 어트리뷰트인 값은 불러온 값을 재정의하는 데 사용됩니다. 키가 이미지 프로세서 어트리뷰트가 *아닌* 키/값 쌍의 동작은 `return_unused_kwargs` 키워드 매개변수로 제어합니다.

**반환값:**

[`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 이미지 프로세서.

**예제:**

```python
# We can't instantiate directly the base class *ImageProcessingMixin* so let's show the examples on a
# derived class: *CLIPImageProcessor*
image_processor = CLIPImageProcessor.from_pretrained(
    "openai/clip-vit-base-patch32"
)  # Download image_processing_config from huggingface.co and cache.
image_processor = CLIPImageProcessor.from_pretrained(
    "./test/saved_model/"
)  # E.g. image processor (or model) was saved using *save_pretrained('./test/saved_model/')*
image_processor = CLIPImageProcessor.from_pretrained("./test/saved_model/preprocessor_config.json")
image_processor = CLIPImageProcessor.from_pretrained(
    "openai/clip-vit-base-patch32", do_normalize=False, foo=False
)
assert image_processor.do_normalize is False
image_processor, unused_kwargs = CLIPImageProcessor.from_pretrained(
    "openai/clip-vit-base-patch32", do_normalize=False, foo=False, return_unused_kwargs=True
)
assert image_processor.do_normalize is False
assert unused_kwargs == {"foo": False}
```

#### `save_pretrained` {#transformers.image_processing_utils.ImageProcessingMixin.save_pretrained}

```python
save_pretrained(save_directory: str | os.PathLike, push_to_hub: bool = False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L190)

이미지 프로세서 객체를 `save_directory` 디렉터리에 저장해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.from_pretrained) 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    이미지 프로세서 JSON 파일을 저장할 디렉터리입니다(없으면 생성됩니다).

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.

#### `get_image_processor_dict` {#transformers.image_processing_utils.ImageProcessingMixin.get_image_processor_dict}

```python
get_image_processor_dict(
    pretrained_model_name_or_path: str | os.PathLike,
    **kwargs,
) -> tuple[dict[str, Any], dict[str, Any]]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L239)

`pretrained_model_name_or_path`에서 매개변수 딕셔너리를 구합니다. 이 딕셔너리는 `from_dict`로 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 이미지 프로세서를 인스턴스화하는 데 사용합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    매개변수 딕셔너리를 가져올 사전 학습된 체크포인트의 식별자입니다.

- **`subfolder`** (`str`, *선택*, 기본값 `""`):

    관련 파일이 huggingface.co 모델 저장소의 하위 폴더에 있는 경우 여기에 폴더 이름을 지정할 수 있습니다.

- **`image_processor_filename`** (`str`, *선택*, 기본값 `"config.json"`):

    모델 디렉터리에서 이미지 프로세서 설정으로 사용할 파일의 이름입니다.

**반환값:** `tuple[Dict, Dict]`

이미지 프로세서 객체를 인스턴스화하는 데 사용할 딕셔너리.

#### `from_dict` {#transformers.image_processing_utils.ImageProcessingMixin.from_dict}

```python
from_dict(image_processor_dict: dict[str, Any], **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L367)

파이썬 매개변수 딕셔너리에서 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 인스턴스를 생성합니다.

**매개변수:**

- **`image_processor_dict`** (`dict[str, Any]`):

    이미지 프로세서 객체를 인스턴스화하는 데 사용할 딕셔너리입니다. 이러한 딕셔너리는 [`to_dict`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.to_dict) 메서드를 활용해 사전 학습된 체크포인트에서 가져올 수 있습니다.

- **`kwargs`** (`dict[str, Any]`):

    이미지 프로세서 객체를 초기화할 추가 매개변수입니다.

**반환값:** [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin)

해당 매개변수로 인스턴스화한 이미지 프로세서 객체.

#### `to_dict` {#transformers.image_processing_utils.ImageProcessingMixin.to_dict}

```python
to_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L408)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다.

**반환값:** `dict[str, Any]`

이 이미지 프로세서 인스턴스를 구성하는 모든 어트리뷰트의 딕셔너리.

#### `from_json_file` {#transformers.image_processing_utils.ImageProcessingMixin.from_json_file}

```python
from_json_file(json_file: str | os.PathLike)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L421)

매개변수 JSON 파일의 경로에서 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 이미지 프로세서를 인스턴스화합니다.

**매개변수:**

- **`json_file`** (`str` 또는 `os.PathLike`):

    매개변수가 들어 있는 JSON 파일의 경로입니다.

**반환값:** [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin) 유형의 이미지 프로세서

해당 JSON 파일에서 인스턴스화한 image_processor 객체.

#### `to_json_string` {#transformers.image_processing_utils.ImageProcessingMixin.to_json_string}

```python
to_json_string() -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L439)

이 인스턴스를 JSON 문자열로 직렬화합니다.

**반환값:** `str`

이 feature_extractor 인스턴스를 구성하는 모든 어트리뷰트가 JSON 형식으로 담긴 문자열.

#### `to_json_file` {#transformers.image_processing_utils.ImageProcessingMixin.to_json_file}

```python
to_json_file(json_file_path: str | os.PathLike)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L454)

이 인스턴스를 JSON 파일에 저장합니다.

**매개변수:**

- **`json_file_path`** (`str` 또는 `os.PathLike`):

    이 image_processor 인스턴스의 매개변수를 저장할 JSON 파일의 경로입니다.

#### `register_for_auto_class` {#transformers.image_processing_utils.ImageProcessingMixin.register_for_auto_class}

```python
register_for_auto_class(auto_class='AutoImageProcessor')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L469)

이 클래스를 지정한 자동 클래스에 등록합니다. 라이브러리에 있는 이미지 프로세서는 이미 `AutoImageProcessor `에 매핑되어 있으므로 사용자 정의 이미지 프로세서에만 사용해야 합니다.

**매개변수:**

- **`auto_class`** (`str` 또는 `type`, *선택*, 기본값 `"AutoImageProcessor "`):

    이 새 이미지 프로세서를 등록할 자동 클래스입니다.

#### `fetch_images` {#transformers.image_processing_utils.ImageProcessingMixin.fetch_images}

```python
fetch_images(image_url_or_urls: str | list[str] | list[list[str]])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_base.py#L490)

URL 하나 또는 리스트를 해당하는 `PIL.Image` 객체로 변환합니다.

URL 하나를 전달하면 단일 객체를 반환합니다. 리스트를 전달하면 객체의 리스트를 반환합니다.

#### `push_to_hub` {#transformers.image_processing_utils.ImageProcessingMixin.push_to_hub}

```python
push_to_hub(
    repo_id: str,
    *,
    commit_message: str | None = None,
    commit_description: str | None = None,
    private: bool | None = None,
    token: bool | str | None = None,
    revision: str | None = None,
    create_pr: bool = False,
    max_shard_size: int | str | None = '50GB',
    tags: list[str] | None = None,
) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/utils/hub.py#L822)

이미지 프로세서 파일을 🤗 모델 허브에 업로드합니다.

**매개변수:**

- **`repo_id`** (`str`):

    이미지 프로세서를 푸시할 저장소의 이름입니다. 특정 조직에 푸시할 때는 조직 이름을 포함해야 합니다.

- **`commit_message`** (`str`, *선택*):

    푸시할 때 사용할 커밋 메시지입니다. 기본값은 `"Upload image processor"`입니다.

- **`commit_description`** (`str`, *선택*):

    생성될 커밋의 설명입니다.

- **`private`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`token`** (`bool` 또는 `str`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`(기본값)이면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*):

    업로드한 파일을 푸시할 브랜치입니다.

- **`create_pr`** (`bool`, *선택*, 기본값 `False`):

    업로드한 파일로 PR을 생성할지, 아니면 직접 커밋할지 여부입니다.

- **`max_shard_size`** (`int` 또는 `str`, *선택*, 기본값 `"50GB"`):

    모델에만 적용됩니다. 샤딩하기 전 체크포인트의 최대 크기입니다. 그러면 각 체크포인트 샤드는 이 크기보다 작아집니다. 문자열로 표현할 때는 숫자 뒤에 단위를 붙여야 합니다(예: `"5MB"`).

- **`tags`** (`list[str]`, *선택*):

    허브에 푸시할 태그의 리스트입니다.

**예제:**

```python
from transformers import AutoImageProcessor

image processor = AutoImageProcessor.from_pretrained("google-bert/bert-base-cased")

# Push the image processor to your namespace with the name "my-finetuned-bert".
image processor.push_to_hub("my-finetuned-bert")

# Push the image processor to an organization with the name "my-finetuned-bert".
image processor.push_to_hub("huggingface/my-finetuned-bert")
```
