<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 프로세서

이미지 프로세서는 (선택적으로) 이미지를 불러오고, 비전 모델의 입력 특징을 준비하고, 모델의 출력을 후처리하는 일을 맡습니다. 여기에는 크기 조정, 정규화, PyTorch 및 Numpy 텐서로의 변환 같은 변환이 포함됩니다. 로짓을 분할 마스크로 변환하는 것처럼 모델별 후처리도 포함될 수 있습니다.

이미지 프로세서는 백엔드 기반 아키텍처를 사용합니다. 클래스 계층은 다음과 같습니다.

- [`BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor): 추상 기본 클래스입니다(하위 호환성만을 위한 것이므로 직접 인스턴스화하지 마세요).
    - [`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend): **기본** [torchvision 기반](https://pytorch.org/vision/stable/index.html) 백엔드입니다. GPU로 가속되며 PIL 백엔드보다 훨씬 빠릅니다. 모든 모델은 이 클래스를 상속하는 `<Model>ImageProcessor` 클래스를 제공합니다.
    - [`PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend): PIL/NumPy 대체 백엔드입니다. 이식성이 있고 CPU 전용입니다. 오래된 모델에서만 `<Model>ImageProcessorPil` 클래스를 통해 사용할 수 있으며, 원래 구현과 수치적으로 정확히 일치해야 할 때 유용합니다.

두 백엔드는 같은 API를 제공합니다. 불러온 프로세서가 어떤 백엔드를 사용하는지 확인하려면 `backend` 어트리뷰트를 사용하세요(예: `processor.backend == "torchvision"`).

백엔드를 선택하려면 [`AutoImageProcessor.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor.from_pretrained)에 `backend`를 전달하세요. `backend`를 생략하면(기본값) torchvision이 설치되어 있을 때는 torchvision을, 그렇지 않으면 PIL을 사용합니다. Lanczos 보간을 사용하는 몇몇 모델(Chameleon, Flava, Idefics3, SmolVLM)은 예외로, torchvision < 0.27일 때 기본적으로 PIL을 사용합니다. torchvision은 0.27부터만 텐서에 대한 Lanczos를 지원하므로, torchvision < 0.27에서 이 모델들에 `backend="torchvision"`을 강제하면 BICUBIC 보간으로 대체됩니다.

```python
from transformers import AutoImageProcessor

# Default: picks torchvision if available, otherwise pil
processor = AutoImageProcessor.from_pretrained("facebook/detr-resnet-50")

# Explicitly request torchvision
processor = AutoImageProcessor.from_pretrained("facebook/detr-resnet-50", backend="torchvision")

# Explicitly request PIL
processor = AutoImageProcessor.from_pretrained("facebook/detr-resnet-50", backend="pil")
```

torchvision 백엔드를 사용할 때는 `device` 인수를 설정해 처리를 수행할 장치를 지정할 수 있습니다. 기본적으로 입력이 텐서이면 입력과 같은 장치에서, 그렇지 않으면 CPU에서 처리합니다.

```python
import torch
from torchvision.io import read_image
from transformers import DetrImageProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

images = read_image("image.jpg")
processor = DetrImageProcessor.from_pretrained("facebook/detr-resnet-50")
images_processed = processor(images, return_tensors="pt", device=device)
```

다음은 `DETR` 및 `RT-DETR` 모델에서 torchvision 백엔드와 PIL 백엔드의 속도를 비교하고, 전체 추론 시간에 미치는 영향을 보여 줍니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_detr_fast_padded.png)


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_detr_fast_batched_compiled.png)


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_rt_detr_fast_single.png)


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_rt_detr_fast_batched.png)


이 벤치마크는 NVIDIA A10G Tensor Core GPU를 사용하는 [AWS EC2 g5.2xlarge 인스턴스](https://aws.amazon.com/ec2/instance-types/g5/)에서 실행했습니다.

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


## BaseImageProcessor


### `transformers.image_processing_utils.BaseImageProcessor` {#transformers.image_processing_utils.BaseImageProcessor}

```python
class transformers.image_processing_utils.BaseImageProcessor(
    **kwargs: Unpack[ImagesKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L60)

상속 기반 백엔드 아키텍처를 사용하는 이미지 프로세서의 기본 클래스입니다.

이 클래스는 전처리 파이프라인, 즉 kwargs 검증, 입력 준비, 백엔드의 `_preprocess` 메서드로의 디스패치를 정의합니다. 백엔드 서브클래스(`TorchvisionBackend`, `PilBackend`)는 이 클래스를 상속해 실제 이미지 연산(크기 조정, 자르기, 스케일 조정, 정규화 등)을 구현합니다. 모델별 이미지 프로세서는 알맞은 백엔드 클래스를 상속합니다.

#### 아키텍처 개요

클래스 계층은 다음과 같습니다.

```text
BaseImageProcessor (this class)
├── TorchvisionBackend    (GPU-accelerated, torch.Tensor)
│   └── ModelImageProcessor (e.g. LlavaNextImageProcessor)
└── PilBackend            (portable CPU, np.ndarray)
    └── ModelImageProcessorPil (e.g. CLIPImageProcessorPil)
```

전처리 흐름은 다음과 같습니다.

```text
__call__() → preprocess() → _preprocess_image_like_inputs() → _prepare_image_like_inputs()
                                                               (calls process_image per image)
                                                             → _preprocess()
                                                               (batch operations: resize, crop, etc.)
```

- `process_image`: 백엔드가 구현합니다. 단일 원시 입력(PIL, NumPy 또는 Tensor)을 백엔드의 작업 형식(torch.Tensor 또는 np.ndarray)으로 변환하고, RGB 변환과 채널 순서 변경을 처리합니다.
- `_preprocess`: 백엔드가 구현합니다. 실제 배치 처리(크기 조정, 중앙 자르기, 스케일 조정, 정규화, 패딩)를 수행하고 `BatchFeature`를 반환합니다.

#### 기본 구현

표준 연산(크기 조정, 중앙 자르기, 스케일 조정, 정규화)만 필요한 프로세서라면 백엔드를 상속하고 클래스 어트리뷰트를 정의합니다.

```python
from transformers.image_processing_backends import PilBackend

class MyImageProcessorPil(PilBackend):
    resample = PILImageResampling.BILINEAR
    image_mean = IMAGENET_DEFAULT_MEAN
    image_std = IMAGENET_DEFAULT_STD
    size = {"height": 224, "width": 224}
    do_resize = True
    do_rescale = True
    do_normalize = True
```

백엔드의 `_preprocess` 메서드가 표준 파이프라인을 자동으로 처리합니다.

#### 사용자 정의 처리

사용자 정의 로직(예: 패치 기반 처리, 여러 입력 유형)이 필요한 프로세서라면 모델별 프로세서에서 `_preprocess`를 재정의합니다. `_preprocess` 메서드는 이미 준비된 이미지(채널 우선 순서의 백엔드 형식으로 변환됨)를 받아 실제 처리를 수행합니다.

```python
class MyImageProcessor(TorchvisionBackend):
    def _preprocess(self, images, do_resize, size, do_normalize, image_mean, image_std, **kwargs):
        # Group images by shape for efficient batched operations
        grouped_images, grouped_images_index = group_images_by_shape(images)
        processed_groups = {}
        for shape, stacked_images in grouped_images.items():
            if do_resize:
                stacked_images = self.resize(stacked_images, size=size)
            if do_normalize:
                stacked_images = self.normalize(stacked_images, mean=image_mean, std=image_std)
            processed_groups[shape] = stacked_images
        processed_images = reorder_images(processed_groups, grouped_images_index)
        return BatchFeature(data={"pixel_values": processed_images})
```

여러 입력 유형(예: 이미지 + 분할 맵)을 처리하는 프로세서라면 `_preprocess_image_like_inputs`를 재정의합니다.

```python
def _preprocess_image_like_inputs(
    self,
    images: ImageInput,
    segmentation_maps: ImageInput | None = None,
    **kwargs,
) -> BatchFeature:
    images = self._prepare_image_like_inputs(images, **kwargs)
    batch_feature = self._preprocess(images, **kwargs)

    if segmentation_maps is not None:
        maps = self._prepare_image_like_inputs(segmentation_maps, **kwargs)
        batch_feature["labels"] = self._preprocess(maps, **kwargs).pixel_values

    return batch_feature
```

#### 백엔드 동작 확장하기

특정 백엔드의 연산을 사용자 정의하려면 백엔드의 서브클래스를 만들고 메서드를 재정의합니다.

```python
from transformers.image_processing_backends import TorchvisionBackend, PilBackend

class MyTorchvisionProcessor(TorchvisionBackend):
    def resize(self, image, size, **kwargs):
        # Custom resize logic for torchvision
        return super().resize(image, size, **kwargs)

class MyPilProcessor(PilBackend):
    def resize(self, image, size, **kwargs):
        # Custom resize logic for PIL
        return super().resize(image, size, **kwargs)
```

#### 사용자 정의 매개변수

`ImagesKwargs`에 없는 매개변수를 추가하려면 사용자 정의 kwargs 클래스를 만들고 `valid_kwargs`로 설정합니다.

```python
class MyImageProcessorKwargs(ImagesKwargs):
    custom_param: int | None = None

class MyImageProcessor(TorchvisionBackend):
    valid_kwargs = MyImageProcessorKwargs
    custom_param = 10  # default value
```

#### 주요 참고 사항

- 백엔드는 클래스 수준에서 선택합니다. `TorchvisionBackend` 또는 `PilBackend`를 상속합니다.
- 백엔드는 이미지를 `torch.Tensor`(Torchvision) 또는 `np.ndarray`(PIL)로 받으며, 항상 채널 우선입니다.
- 백엔드와 관계없이 처리 중에는 모든 이미지의 채널 차원이 맨 앞에 있습니다.
- 사용자가 제공하지 않은 인수는 클래스 어트리뷰트 값을 기본값으로 사용합니다.
- 백엔드 클래스는 백엔드별 로직(크기 조정, 정규화 등)을 캡슐화하며 재정의할 수 있습니다.

#### `process_image` {#transformers.image_processing_utils.BaseImageProcessor.process_image}

```python
process_image(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L219)

단일 원시 이미지를 백엔드의 작업 형식으로 처리합니다.

백엔드 서브클래스(`TorchvisionBackend`, `PilBackend`)가 구현합니다. 원시 입력(PIL Image, NumPy 배열 또는 torch Tensor)을 백엔드의 내부 형식(Torchvision은 `torch.Tensor`, PIL은 `np.ndarray`)으로 변환하고, RGB 변환을 처리하며 채널 우선 순서를 보장합니다.

#### `preprocess` {#transformers.image_processing_utils.BaseImageProcessor.preprocess}

```python
preprocess(
    images: ImageInput,
    *args,
    image_like_kwargs: dict[str, Any] | None = None,
    **kwargs: Unpack[ImagesKwargs],
) -> BatchFeature
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L394)

이미지 하나 또는 이미지 배치를 전처리합니다.

#### `rescale` {#transformers.image_processing_utils.BaseImageProcessor.rescale}

```python
rescale(
    image: np.ndarray,
    scale: float,
    data_format: str | ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L436)

스케일 계수로 이미지의 스케일을 조정합니다. image = image * scale.

**매개변수:**

- **`image`** (`np.ndarray`):

    스케일을 조정할 이미지입니다.

- **`scale`** (`float`):

    픽셀 값의 스케일을 조정할 스케일링 계수입니다.

- **`data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지의 채널 차원 형식을 사용합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.

- **`input_data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지에서 채널 차원 형식을 추론합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.

**반환값:** `np.ndarray`

스케일이 조정된 이미지.

#### `normalize` {#transformers.image_processing_utils.BaseImageProcessor.normalize}

```python
normalize(
    image: np.ndarray,
    mean: float | Iterable[float],
    std: float | Iterable[float],
    data_format: str | ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L469)

이미지를 정규화합니다. image = (image - image_mean) / image_std.

**매개변수:**

- **`image`** (`np.ndarray`):

    정규화할 이미지입니다.

- **`mean`** (`float` 또는 `Iterable[float]`):

    정규화에 사용할 이미지 평균입니다.

- **`std`** (`float` 또는 `Iterable[float]`):

    정규화에 사용할 이미지 표준편차입니다.

- **`data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지의 채널 차원 형식을 사용합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.

- **`input_data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지에서 채널 차원 형식을 추론합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.

**반환값:** `np.ndarray`

정규화된 이미지.

#### `center_crop` {#transformers.image_processing_utils.BaseImageProcessor.center_crop}

```python
center_crop(
    image: np.ndarray,
    size: dict[str, int],
    data_format: str | ChannelDimension | None = None,
    input_data_format: str | ChannelDimension | None = None,
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_utils.py#L506)

이미지를 `(size["height"], size["width"])`로 중앙 자르기합니다. 입력 크기가 어느 한 변이라도 `crop_size`보다 작으면 이미지를 0으로 패딩한 다음 중앙 자르기합니다.

**매개변수:**

- **`image`** (`np.ndarray`):

    중앙 자르기할 이미지입니다.

- **`size`** (`dict[str, int]`):

    출력 이미지의 크기입니다.

- **`data_format`** (`str` 또는 `ChannelDimension`, *선택*):

    출력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지의 채널 차원 형식을 사용합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.

- **`input_data_format`** (`ChannelDimension` 또는 `str`, *선택*):

    입력 이미지의 채널 차원 형식입니다. 설정하지 않으면 입력 이미지에서 채널 차원 형식을 추론합니다. 다음 중 하나일 수 있습니다.

    - `"channels_first"` 또는 `ChannelDimension.FIRST`: (num_channels, height, width) 형식의 이미지.
    - `"channels_last"` 또는 `ChannelDimension.LAST`: (height, width, num_channels) 형식의 이미지.


## TorchvisionBackend


### `transformers.image_processing_backends.TorchvisionBackend` {#transformers.image_processing_backends.TorchvisionBackend}

```python
class transformers.image_processing_backends.TorchvisionBackend(
    **kwargs: Unpack[ImagesKwargs],
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L86)

GPU 가속 배치 이미지 처리를 위한 Torchvision 백엔드입니다.

#### `fetch_images` {#transformers.image_processing_backends.TorchvisionBackend.fetch_images}

```python
fetch_images(image_url_or_urls: str | list[str] | list[list[str]])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L100)

URL/경로 하나 또는 리스트를 `torch.Tensor` 객체로 변환합니다.

이미 유효한 이미지 객체(텐서, numpy 배열, PIL Image)는 변경 없이 그대로 전달되므로 이미지를 미리 불러온 호출자는 영향을 받지 않습니다.

#### `process_image` {#transformers.image_processing_backends.TorchvisionBackend.process_image}

```python
process_image(
    image: ImageInput,
    do_convert_rgb: bool | None = None,
    input_data_format: str | ChannelDimension | None = None,
    device: Optional['torch.device'] = None,
    **kwargs: Unpack[ImagesKwargs],
) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L116)

torchvision 백엔드용으로 단일 이미지를 처리합니다.

#### `convert_to_rgb` {#transformers.image_processing_backends.TorchvisionBackend.convert_to_rgb}

```python
convert_to_rgb(
    image: 'torch.Tensor',
    input_data_format: str | ChannelDimension | None = None,
) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L156)

이미지를 RGB 형식으로 변환합니다.

#### `pad` {#transformers.image_processing_backends.TorchvisionBackend.pad}

```python
pad(
    images: list['torch.Tensor'],
    pad_size: SizeDict = None,
    fill_value: int | None = 0,
    padding_mode: str | None = 'constant',
    return_mask: bool = False,
    disable_grouping: bool | None = False,
    is_nested: bool | None = False,
    **kwargs,
) -> Union[tuple['torch.Tensor', 'torch.Tensor'], 'torch.Tensor']
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L184)

Torchvision의 배치 연산으로 이미지를 패딩합니다.

#### `resize` {#transformers.image_processing_backends.TorchvisionBackend.resize}

```python
resize(
    image: 'torch.Tensor',
    size: SizeDict,
    resample: 'PILImageResampling | tvF.InterpolationMode | int | None' = None,
    antialias: bool = True,
    **kwargs,
) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L234)

Torchvision으로 이미지의 크기를 조정합니다.

#### `rescale` {#transformers.image_processing_backends.TorchvisionBackend.rescale}

```python
rescale(image: 'torch.Tensor', scale: float, **kwargs) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L308)

Torchvision으로 스케일 계수만큼 이미지의 스케일을 조정합니다.

#### `normalize` {#transformers.image_processing_backends.TorchvisionBackend.normalize}

```python
normalize(
    image: 'torch.Tensor',
    mean: float | Iterable[float],
    std: float | Iterable[float],
    inplace: bool = False,
    **kwargs,
) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L317)

Torchvision으로 이미지를 정규화합니다.

#### `rescale_and_normalize` {#transformers.image_processing_backends.TorchvisionBackend.rescale_and_normalize}

```python
rescale_and_normalize(
    images: 'torch.Tensor',
    do_rescale: bool,
    rescale_factor: float,
    do_normalize: bool,
    image_mean: float | list[float],
    image_std: float | list[float],
) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L345)

Torchvision으로 이미지의 스케일을 조정하고 정규화합니다(효율을 위해 하나로 결합됨).

#### `center_crop` {#transformers.image_processing_backends.TorchvisionBackend.center_crop}

```python
center_crop(image: 'torch.Tensor', size: SizeDict, **kwargs) -> 'torch.Tensor'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L375)

Torchvision으로 이미지를 중앙 자르기합니다.


## PilBackend


### `transformers.image_processing_backends.PilBackend` {#transformers.image_processing_backends.PilBackend}

```python
class transformers.image_processing_backends.PilBackend(**kwargs: Unpack[ImagesKwargs])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L452)

이식성 있는 CPU 전용 이미지 처리를 위한 PIL/NumPy 백엔드입니다.

#### `process_image` {#transformers.image_processing_backends.PilBackend.process_image}

```python
process_image(
    image: ImageInput,
    do_convert_rgb: bool | None = None,
    input_data_format: str | ChannelDimension | None = None,
    **kwargs: Unpack[ImagesKwargs],
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L466)

PIL 백엔드용으로 단일 이미지를 처리합니다.

#### `convert_to_rgb` {#transformers.image_processing_backends.PilBackend.convert_to_rgb}

```python
convert_to_rgb(
    image: np.ndarray,
    input_data_format: str | ChannelDimension | None = None,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L503)

이미지를 RGB 형식으로 변환합니다.

#### `pad` {#transformers.image_processing_backends.PilBackend.pad}

```python
pad(
    images: list[np.ndarray],
    pad_size: SizeDict = None,
    fill_value: int | None = 0,
    padding_mode: str | None = 'constant',
    return_mask: bool = False,
    **kwargs,
) -> tuple[list[np.ndarray], list[np.ndarray]] | list[np.ndarray]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L511)

NumPy로 이미지를 지정한 크기까지 패딩합니다.

#### `resize` {#transformers.image_processing_backends.PilBackend.resize}

```python
resize(
    image: np.ndarray,
    size: SizeDict,
    resample: 'PILImageResampling | None' = None,
    reducing_gap: int | None = None,
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L562)

PIL/NumPy로 이미지의 크기를 조정합니다.

#### `rescale` {#transformers.image_processing_backends.PilBackend.rescale}

```python
rescale(image: np.ndarray, scale: float, **kwargs) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L613)

NumPy로 스케일 계수만큼 이미지의 스케일을 조정합니다.

#### `normalize` {#transformers.image_processing_backends.PilBackend.normalize}

```python
normalize(
    image: np.ndarray,
    mean: float | Iterable[float],
    std: float | Iterable[float],
    **kwargs,
) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L627)

NumPy로 이미지를 정규화합니다.

#### `center_crop` {#transformers.image_processing_backends.PilBackend.center_crop}

```python
center_crop(image: np.ndarray, size: SizeDict, **kwargs) -> np.ndarray
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/image_processing_backends.py#L643)

NumPy로 이미지를 중앙 자르기합니다.
