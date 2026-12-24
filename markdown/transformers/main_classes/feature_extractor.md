<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 특징 추출기

특징 추출기는 오디오 모델의 입력 특징을 준비하는 일을 맡습니다. 여기에는 오디오 파일을 전처리해 로그-멜 스펙트로그램 특징을 생성하는 것과 같은 시퀀스에서의 특징 추출과 NumPy 및 PyTorch 텐서로의 변환이 포함됩니다.

## FeatureExtractionMixin


### `transformers.feature_extraction_utils.FeatureExtractionMixin` {#transformers.feature_extraction_utils.FeatureExtractionMixin}

```python
class transformers.feature_extraction_utils.FeatureExtractionMixin(**kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L266)

순차 및 오디오 특징 추출기에 저장/불러오기 기능을 제공하는 특징 추출 믹스인입니다.

#### `from_pretrained` {#transformers.feature_extraction_utils.FeatureExtractionMixin.from_pretrained}

```python
from_pretrained(
    pretrained_model_name_or_path: str | os.PathLike,
    cache_dir: str | os.PathLike | None = None,
    force_download: bool = False,
    local_files_only: bool = False,
    token: str | bool | None = None,
    revision: str = 'main',
    **kwargs,
) -> SpecificFeatureExtractorType
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L287)

특징 추출기, *예를 들어* [`SequenceFeatureExtractor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor)의 파생 클래스에서 [`FeatureExtractionMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin) 유형의 인스턴스를 생성합니다.

**매개변수:**

- **`pretrained_model_name_or_path`** (`str` 또는 `os.PathLike`):

    다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 feature_extractor의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.save_pretrained) 메서드로 저장한 특징 추출기 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
    - 저장된 특징 추출기 JSON *파일*의 경로. 예: `./my_model_directory/preprocessor_config.json`.

- **`cache_dir`** (`str` 또는 `os.PathLike`, *선택*):

    표준 캐시를 사용하지 않을 경우, 내려받은 사전 학습된 모델의 특징 추출기를 캐시할 디렉터리 경로입니다.

- **`force_download`** (`bool`, *선택*, 기본값 `False`):

    특징 추출기 파일을 강제로 (다시) 내려받아 캐시된 버전이 있으면 덮어쓸지 여부입니다.

- **`proxies`** (`dict[str, str]`, *선택*):

    프로토콜 또는 엔드포인트별로 사용할 프록시 서버의 딕셔너리입니다. 예: `{'http': 'foo.bar:3128', 'http://hostname': 'foo.bar:4012'}.` 프록시는 요청마다 사용됩니다.

- **`token`** (`str` 또는 `bool`, *선택*):

    원격 파일에 HTTP 베어러 인증으로 사용할 토큰입니다. `True`이거나 지정하지 않으면 `hf auth login`을 실행할 때 생성된 토큰(`~/.huggingface`에 저장됨)을 사용합니다.

- **`revision`** (`str`, *선택*, 기본값 `"main"`):

    사용할 특정 모델 버전입니다. 브랜치 이름, 태그 이름 또는 커밋 id일 수 있습니다. huggingface.co에서는 모델과 기타 아티팩트를 git 기반 시스템으로 저장하므로 `revision`은 git이 허용하는 어떤 식별자든 될 수 있습니다.

    !!! tip

        허브에 올린 풀 리퀘스트를 테스트하려면 `revision="refs/pr/<pr_number>"`를 전달하면 됩니다.


- **`return_unused_kwargs`** (`bool`, *선택*, 기본값 `False`):

    `False`이면 이 함수는 최종 특징 추출기 객체만 반환합니다. `True`이면 `Tuple(feature_extractor, unused_kwargs)`를 반환합니다. 여기서 *unused_kwargs*는 키가 특징 추출기 어트리뷰트가 아닌 키/값 쌍, 즉 `kwargs` 중 `feature_extractor`를 업데이트하는 데 사용되지 않아 무시되는 부분으로 이루어진 딕셔너리입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    kwargs에서 키가 특징 추출기 어트리뷰트인 값은 불러온 값을 재정의하는 데 사용됩니다. 키가 특징 추출기 어트리뷰트가 *아닌* 키/값 쌍의 동작은 `return_unused_kwargs` 키워드 매개변수로 제어합니다.

**반환값:**

[`FeatureExtractionMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin) 유형의 특징 추출기.

**예제:**

```python
# We can't instantiate directly the base class *FeatureExtractionMixin* nor *SequenceFeatureExtractor* so let's show the examples on a
# derived class: *Wav2Vec2FeatureExtractor*
feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained(
    "facebook/wav2vec2-base-960h"
)  # Download feature_extraction_config from huggingface.co and cache.
feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained(
    "./test/saved_model/"
)  # E.g. feature_extractor (or model) was saved using *save_pretrained('./test/saved_model/')*
feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained("./test/saved_model/preprocessor_config.json")
feature_extractor = Wav2Vec2FeatureExtractor.from_pretrained(
    "facebook/wav2vec2-base-960h", return_attention_mask=False, foo=False
)
assert feature_extractor.return_attention_mask is False
feature_extractor, unused_kwargs = Wav2Vec2FeatureExtractor.from_pretrained(
    "facebook/wav2vec2-base-960h", return_attention_mask=False, foo=False, return_unused_kwargs=True
)
assert feature_extractor.return_attention_mask is False
assert unused_kwargs == {"foo": False}
```

#### `save_pretrained` {#transformers.feature_extraction_utils.FeatureExtractionMixin.save_pretrained}

```python
save_pretrained(save_directory: str | os.PathLike, push_to_hub: bool = False, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L390)

feature_extractor 객체를 `save_directory` 디렉터리에 저장해 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.feature_extraction_utils.FeatureExtractionMixin.from_pretrained) 클래스 메서드로 다시 불러올 수 있게 합니다.

**매개변수:**

- **`save_directory`** (`str` 또는 `os.PathLike`):

    특징 추출기 JSON 파일을 저장할 디렉터리입니다(없으면 생성됩니다).

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    저장한 뒤 모델을 Hugging Face 모델 허브에 푸시할지 여부입니다. `repo_id`로 푸시할 저장소를 지정할 수 있습니다(기본값은 사용자 네임스페이스의 `save_directory` 이름입니다).

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.utils.PushToHubMixin.push_to_hub) 메서드에 전달되는 추가 키워드 인수입니다.


## SequenceFeatureExtractor


### `transformers.SequenceFeatureExtractor` {#transformers.SequenceFeatureExtractor}

```python
class transformers.SequenceFeatureExtractor(
    feature_size: int,
    sampling_rate: int,
    padding_value: float,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_sequence_utils.py#L28)

음성 인식을 위한 일반 특징 추출 클래스입니다.

**매개변수:**

- **`feature_size`** (`int`):

    추출된 특징의 특징 차원입니다.

- **`sampling_rate`** (`int`):

    오디오 파일을 디지털화할 샘플링 레이트로, 헤르츠(Hz) 단위입니다.

- **`padding_value`** (`float`):

    패딩 값/벡터를 채우는 데 사용할 값입니다.

#### `pad` {#transformers.SequenceFeatureExtractor.pad}

```python
pad(
    processed_features: BatchFeature | list[BatchFeature] | dict[str, BatchFeature] | dict[str, list[BatchFeature]] | list[dict[str, BatchFeature]],
    padding: bool | str | PaddingStrategy = True,
    max_length: int | None = None,
    truncation: bool = False,
    pad_to_multiple_of: int | None = None,
    return_attention_mask: bool | None = None,
    return_tensors: str | TensorType | None = None,
) -> BatchFeature
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_sequence_utils.py#L51)

입력 값/입력 벡터 또는 입력 값/입력 벡터의 배치를 미리 정의된 길이까지 또는 배치의 최대 시퀀스 길이까지 패딩합니다.

패딩 쪽(왼쪽/오른쪽)과 패딩 값은 특징 추출기 수준에서 정의합니다(`self.padding_side`, `self.padding_value` 사용).

!!! tip

    전달된 `processed_features`가 numpy 배열 또는 PyTorch 텐서의 딕셔너리이면, `return_tensors`로 다른 텐서 유형을 제공하지 않는 한 결과도 같은 유형을 사용합니다. 하지만 PyTorch 텐서의 경우 텐서의 특정 장치 정보는 잃게 됩니다.


**매개변수:**

- **`processed_features`** ([`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature), [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)의 리스트, `dict[str, list[float]]`, `dict[str, list[list[float]]` 또는 `list[dict[str, list[float]]]`):

    처리된 입력입니다. 하나의 입력([`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature) 또는 `dict[str, list[float]]`) 또는 입력 값/벡터의 배치([`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)의 리스트, *dict[str, list[list[float]]]* 또는 *list[dict[str, list[float]]]*)를 나타낼 수 있으므로, 전처리 중에도 PyTorch Dataloader의 collate 함수에서도 이 메서드를 사용할 수 있습니다.

    `list[float]` 대신 텐서(numpy 배열 또는 PyTorch 텐서)를 사용할 수 있습니다. 반환 타입은 위의 참고를 확인하세요.

- **`padding`** (`bool`, `str` 또는 [`PaddingStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.PaddingStrategy), *선택*, 기본값 `True`):

    반환된 시퀀스를 패딩하는 전략을 (모델의 패딩 쪽과 패딩 인덱스에 따라) 다음 중에서 선택합니다.

    - `True` 또는 `'longest'`: 배치에서 가장 긴 시퀀스에 맞춰 패딩합니다(시퀀스가 하나만 제공되면 패딩하지 않음).
    - `'max_length'`: `max_length` 인수로 지정한 최대 길이까지, 또는 이 인수를 제공하지 않으면 모델이 허용하는 최대 입력 길이까지 패딩합니다.
    - `False` 또는 `'do_not_pad'`(기본값): 패딩하지 않습니다(즉 길이가 서로 다른 시퀀스로 이루어진 배치를 출력할 수 있음).

- **`max_length`** (`int`, *선택*):

    반환되는 리스트의 최대 길이이자 선택적으로 패딩 길이입니다(위 참고).

- **`truncation`** (`bool`):

    `max_length`보다 긴 입력 시퀀스를 `max_length`로 자르도록 잘라내기를 활성화합니다.

- **`pad_to_multiple_of`** (`int`, *선택*):

    설정하면 제공한 값의 배수로 시퀀스를 패딩합니다.

    컴퓨팅 성능이 `>= 7.5`(Volta)인 NVIDIA 하드웨어에서 Tensor Core를 사용하거나, 시퀀스 길이가 128의 배수일 때 유리한 TPU에서 특히 유용합니다.

- **`return_attention_mask`** (`bool`, *선택*):

    어텐션 마스크를 반환할지 여부입니다. 기본값으로 두면 해당 feature_extractor의 기본값에 따라 어텐션 마스크를 반환합니다.

    [어텐션 마스크란?](../glossary.md#attention-mask)

- **`return_tensors`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    설정하면 파이썬 정수 리스트 대신 텐서를 반환합니다. 사용할 수 있는 값은 다음과 같습니다.

    - `'pt'`: PyTorch `torch.Tensor` 객체를 반환합니다.
    - `'np'`: Numpy `np.ndarray` 객체를 반환합니다.


## BatchFeature


### `transformers.BatchFeature` {#transformers.BatchFeature}

```python
class transformers.BatchFeature(
    data: dict[str, Any] | None = None,
    tensor_type: None | str | TensorType = None,
    skip_tensor_conversion: list[str] | set[str] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L58)

[`pad`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.SequenceFeatureExtractor.pad)와 특징 추출기별 `__call__` 메서드의 출력을 담습니다.

이 클래스는 파이썬 딕셔너리에서 파생되었으며 딕셔너리로 사용할 수 있습니다.

**매개변수:**

- **`data`** (`dict`, *선택*):

    __call__/pad 메서드가 반환하는 리스트/배열/텐서의 딕셔너리입니다('input_values', 'attention_mask' 등).

- **`tensor_type`** (`Union[None, str, TensorType]`, *선택*):

    초기화할 때 정수 리스트를 PyTorch/Numpy 텐서로 변환하려면 여기에 tensor_type을 지정할 수 있습니다.

- **`skip_tensor_conversion`** (`list[str]` 또는 `set[str]`, *선택*):

    `tensor_type`이 지정되어 있어도 텐서로 변환하지 않을 키의 리스트 또는 집합입니다.

#### `convert_to_tensors` {#transformers.BatchFeature.convert_to_tensors}

```python
convert_to_tensors(
    tensor_type: str | TensorType | None = None,
    skip_tensor_conversion: list[str] | set[str] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L158)

내부 내용을 텐서로 변환합니다.

**매개변수:**

- **`tensor_type`** (`str` 또는 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType), *선택*):

    사용할 텐서의 유형입니다. `str`이면 열거형 [`TensorType`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/file_utils#transformers.utils.TensorType)의 값 중 하나여야 합니다. `None`이면 아무것도 수정하지 않습니다.

- **`skip_tensor_conversion`** (`list[str]` 또는 `set[str]`, *선택*):

    `tensor_type`이 지정되어 있어도 텐서로 변환하지 않을 키의 리스트 또는 집합입니다.

!!! note

    배열과 비슷한 구조가 아닌 값(예: 문자열, 딕셔너리, 문자열 리스트)은 자동으로 건너뛰며 텐서로 변환되지 않습니다. 불규칙 배열(길이가 서로 다른 배열의 리스트)은 여전히 변환을 시도하지만 변환 중에 오류가 발생할 수 있습니다.

#### `to` {#transformers.BatchFeature.to}

```python
to(*args, **kwargs) -> 'BatchFeature'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/feature_extraction_utils.py#L215)

`v.to(*args, **kwargs)`를 호출해 모든 값을 장치로 보냅니다(PyTorch 전용). 다른 `dtypes`로의 형 변환과 `BatchFeature`를 다른 `device`로 보내는 것을 지원해야 합니다.

**매개변수:**

- **`args`** (`Tuple`):

    텐서의 `to(...)` 함수에 전달됩니다.

- **`kwargs`** (`Dict`, *선택*):

    텐서의 `to(...)` 함수에 전달됩니다. 비동기 데이터 전송을 활성화하려면 `kwargs`에 `non_blocking` 플래그를 설정하세요(기본값 `False`).

**반환값:** [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)

수정된 뒤의 같은 인스턴스.


## ImageFeatureExtractionMixin


### `transformers.image_utils.ImageFeatureExtractionMixin` {#transformers.image_utils.ImageFeatureExtractionMixin}

```python
class transformers.image_utils.ImageFeatureExtractionMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L649)

이미지 특징을 준비하는 유틸리티를 담은 믹스인입니다.

#### `to_pil_image` {#transformers.image_utils.ImageFeatureExtractionMixin.to_pil_image}

```python
to_pil_image(image, rescale=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L661)

`image`를 PIL Image로 변환합니다. 필요하면 선택적으로 스케일을 조정하고 채널 차원을 마지막 축으로 되돌립니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `numpy.ndarray` 또는 `torch.Tensor`):

    PIL Image 형식으로 변환할 이미지입니다.

- **`rescale`** (`bool`, *선택*):

    (픽셀 값을 0과 255 사이의 정수로 만들기 위해) 스케일링 계수를 적용할지 여부입니다. 이미지 타입이 부동소수점 타입이면 기본값은 `True`이고, 그렇지 않으면 `False`입니다.

#### `convert_rgb` {#transformers.image_utils.ImageFeatureExtractionMixin.convert_rgb}

```python
convert_rgb(image)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L691)

`PIL.Image.Image`를 RGB 형식으로 변환합니다.

**매개변수:**

- **`image`** (`PIL.Image.Image`):

    변환할 이미지입니다.

#### `rescale` {#transformers.image_utils.ImageFeatureExtractionMixin.rescale}

```python
rescale(image: np.ndarray, scale: float | int) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L705)

numpy 이미지의 스케일을 scale만큼 조정합니다.

#### `to_numpy_array` {#transformers.image_utils.ImageFeatureExtractionMixin.to_numpy_array}

```python
to_numpy_array(image, rescale=None, channel_first=True)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L712)

`image`를 numpy 배열로 변환합니다. 선택적으로 스케일을 조정하고 채널 차원을 첫 번째 차원에 둡니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    NumPy 배열로 변환할 이미지입니다.

- **`rescale`** (`bool`, *선택*):

    (픽셀 값을 0.과 1. 사이의 부동소수점으로 만들기 위해) 스케일링 계수를 적용할지 여부입니다. 이미지가 PIL Image이거나 정수 배열/텐서이면 기본값은 `True`이고, 그렇지 않으면 `False`입니다.

- **`channel_first`** (`bool`, *선택*, 기본값 `True`):

    채널 차원이 맨 앞에 오도록 이미지의 차원을 재배열할지 여부입니다.

#### `expand_dims` {#transformers.image_utils.ImageFeatureExtractionMixin.expand_dims}

```python
expand_dims(image)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L744)

2차원 `image`를 3차원으로 확장합니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    확장할 이미지입니다.

#### `normalize` {#transformers.image_utils.ImageFeatureExtractionMixin.normalize}

```python
normalize(image, mean, std, rescale=False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L764)

`mean`과 `std`로 `image`를 정규화합니다. `image`가 PIL Image이면 NumPy 배열로 변환됩니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    정규화할 이미지입니다.

- **`mean`** (`list[float]` 또는 `np.ndarray` 또는 `torch.Tensor`):

    정규화에 사용할 (채널별) 평균입니다.

- **`std`** (`list[float]` 또는 `np.ndarray` 또는 `torch.Tensor`):

    정규화에 사용할 (채널별) 표준편차입니다.

- **`rescale`** (`bool`, *선택*, 기본값 `False`):

    이미지의 스케일을 0과 1 사이로 조정할지 여부입니다. PIL 이미지를 제공하면 스케일링이 자동으로 이루어집니다.

#### `resize` {#transformers.image_utils.ImageFeatureExtractionMixin.resize}

```python
resize(image, size, resample=None, default_to_square=True, max_size=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L816)

`image`의 크기를 조정합니다. 입력을 강제로 PIL.Image로 변환합니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    크기를 조정할 이미지입니다.

- **`size`** (`int` 또는 `tuple[int, int]`):

    이미지의 크기를 조정하는 데 사용할 크기입니다. `size`가 (h, w)와 같은 시퀀스이면 출력 크기를 이에 맞춥니다.

    `size`가 int이고 `default_to_square`가 `True`이면 이미지의 크기를 (size, size)로 조정합니다. `size`가 int이고 `default_to_square`가 `False`이면 이미지의 짧은 가장자리를 이 숫자에 맞춥니다. 즉 height > width이면 이미지를 (size * height / width, size)로 조정합니다.

- **`resample`** (`int`, *선택*, 기본값 `PILImageResampling.BILINEAR`):

    리샘플링에 사용할 필터입니다.

- **`default_to_square`** (`bool`, *선택*, 기본값 `True`):

    `size`가 단일 int일 때 변환하는 방법입니다. `True`로 설정하면 `size`를 정사각형(`size`,`size`)으로 변환합니다. `False`로 설정하면 가장 짧은 가장자리만 크기를 조정하고 선택적으로 `max_size`를 제공할 수 있도록 지원하여 [`torchvision.transforms.Resize`](https://pytorch.org/vision/stable/transforms.html#torchvision.transforms.Resize)를 재현합니다.

- **`max_size`** (`int`, *선택*, 기본값 `None`):

    크기를 조정한 이미지의 긴 가장자리에 허용되는 최댓값입니다. `size`에 따라 크기를 조정한 뒤 이미지의 긴 가장자리가 `max_size`보다 크면, 긴 가장자리가 `max_size`와 같아지도록 이미지의 크기를 다시 조정합니다. 그 결과 `size`가 무시될 수 있습니다. 즉 짧은 가장자리가 `size`보다 짧을 수 있습니다. `default_to_square`가 `False`인 경우에만 사용합니다.

**반환값:** `image`

크기가 조정된 `PIL.Image.Image`.

#### `center_crop` {#transformers.image_utils.ImageFeatureExtractionMixin.center_crop}

```python
center_crop(image, size)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L883)

중앙 자르기로 `image`를 지정한 크기로 자릅니다. 이미지가 너무 작아 지정한 크기로 자를 수 없으면 패딩됩니다(따라서 반환되는 결과는 요청한 크기임).

**매개변수:**

- **`image`** (형상이 (n_channels, height, width) 또는 (height, width, n_channels)인 `PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    크기를 조정할 이미지입니다.

- **`size`** (`int` 또는 `tuple[int, int]`):

    이미지를 자를 크기입니다.

**반환값:** `new_image`

중앙 자르기한 `PIL.Image.Image` 또는 형상이 (n_channels, height, width)인 `np.ndarray` 또는 `torch.Tensor`.

#### `flip_channel_order` {#transformers.image_utils.ImageFeatureExtractionMixin.flip_channel_order}

```python
flip_channel_order(image)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L958)

`image`의 채널 순서를 RGB에서 BGR로 또는 그 반대로 뒤집습니다. `image`가 PIL Image이면 NumPy 배열로 변환됩니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    색상 채널을 뒤집을 이미지입니다. `np.ndarray` 또는 `torch.Tensor`이면 채널 차원이 맨 앞에 있어야 합니다.

#### `rotate` {#transformers.image_utils.ImageFeatureExtractionMixin.rotate}

```python
rotate(
    image,
    angle,
    resample=None,
    expand=0,
    center=None,
    translate=None,
    fillcolor=None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_utils.py#L975)

`image`를 회전한 사본을 반환합니다. 이 메서드는 `image`를 중심을 기준으로 반시계 방향으로 지정한 각도만큼 회전한 사본을 반환합니다.

**매개변수:**

- **`image`** (`PIL.Image.Image` 또는 `np.ndarray` 또는 `torch.Tensor`):

    회전할 이미지입니다. `np.ndarray` 또는 `torch.Tensor`이면 회전하기 전에 `PIL.Image.Image`로 변환됩니다.

**반환값:** `image`

회전된 `PIL.Image.Image`.
