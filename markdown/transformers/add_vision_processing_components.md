<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/add_vision_processing_components | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비전 처리 구성 요소 추가하기

비전 모델을 추가하려면 표준 [모듈식](modular_transformers.md) 접근 방식에 더해 이미지 또는 비디오 처리 구성 요소가 필요합니다. 이미지 전용 모델에는 이미지 프로세서가, 비디오 모델에는 비디오 프로세서가 필요하며, 둘 다 [`AutoImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor)와 [`AutoVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor) 진입점을 통해 접근할 수 있습니다.

!!! note

    모델링과 설정 단계는 먼저 [모듈식](modular_transformers.md) 가이드를 따르세요.


## 이미지 프로세서

모델이 이미지를 소비하면 이미지 프로세서를 만드세요. [torchvision](https://docs.pytorch.org/vision/stable/index.html) 백엔드가 기본값이며 GPU 가속을 지원합니다. torchvision을 사용할 수 없을 때는 [PIL](https://pillow.readthedocs.io/en/stable/index.html)이 폴백입니다.

두 이미지 프로세서 클래스는 전처리 로직은 같지만 백엔드가 다릅니다. 생성자 시그니처와 기본값은 동일해야 합니다. [`AutoImageProcessor.from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor.from_pretrained)는 불러올 때 백엔드를 선택하고 torchvision을 사용할 수 없으면 PIL로 폴백합니다. 시그니처가 일치하지 않으면 저장된 같은 설정이 환경마다 다르게 동작합니다.

### torchvision

[`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)를 상속하는 클래스가 있는 `image_processing_<model_name>.py`를 만드세요. 프로세서에 표준 [ImagesKwargs] 외의 사용자 지정 매개변수가 필요하면 kwargs 클래스를 정의하세요.

```py
from ...image_processing_backends import TorchvisionBackend
from ...image_utils import OPENAI_CLIP_MEAN, OPENAI_CLIP_STD, PILImageResampling
from ...processing_utils import ImagesKwargs, Unpack
from ...utils import auto_docstring

class MyModelImageProcessorKwargs(ImagesKwargs, total=False):
    tile_size: int  # any model-specific kwargs

@auto_docstring
class MyModelImageProcessor(TorchvisionBackend):
    resample = PILImageResampling.BICUBIC
    image_mean = OPENAI_CLIP_MEAN
    image_std = OPENAI_CLIP_STD
    size = {"shortest_edge": 224}
    do_resize = True
    do_rescale = True
    do_normalize = True
    do_convert_rgb = True

    def __init__(self, **kwargs: Unpack[MyModelImageProcessorKwargs]):
        super().__init__(**kwargs)
```

!!! tip

    참고 구현은 [`LlavaOnevisionImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llava_onevision#transformers.LlavaOnevisionImageProcessor)를 살펴보세요.


### PIL

[`PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend)를 상속하는 클래스가 있는 `image_processing_pil_<model_name>.py`를 만드세요. torchvision이 설치되어 있지 않으면 실패할 수 있으므로, torchvision 파일에서 kwargs 클래스를 임포트하지 말고 여기에 복제하세요. 둘이 동기화되도록 `# Adapted from` 주석을 추가하세요. 사용자 지정 매개변수가 없는 프로세서에는 [`ImagesKwargs`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ImagesKwargs)를 직접 사용하세요.

```py
from ...image_processing_backends import PilBackend
from ...image_utils import OPENAI_CLIP_MEAN, OPENAI_CLIP_STD, PILImageResampling
from ...processing_utils import ImagesKwargs, Unpack
from ...utils import auto_docstring

# Adapted from transformers.models.my_model.image_processing_my_model.MyModelImageProcessorKwargs
class MyModelImageProcessorKwargs(ImagesKwargs, total=False):
    tile_size: int  # any model-specific kwargs

@auto_docstring
class MyModelImageProcessorPil(PilBackend):
    resample = PILImageResampling.BICUBIC
    image_mean = OPENAI_CLIP_MEAN
    image_std = OPENAI_CLIP_STD
    size = {"shortest_edge": 224}
    do_resize = True
    do_rescale = True
    do_normalize = True
    do_convert_rgb = True

    def __init__(self, **kwargs: Unpack[MyModelImageProcessorKwargs]):
        super().__init__(**kwargs)
```

!!! tip

    참고 구현은 [`LlavaOnevisionImageProcessorPil`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llava_onevision#transformers.LlavaOnevisionImageProcessorPil)을 살펴보세요.


### 후처리 메서드 추가하기

후처리 메서드는 프로세서 클래스에 직접 추가하세요. 후처리 메서드는 모델 출력(`outputs`)과 해당 후처리 메서드에 필요한 추가 인수로 호출됩니다.

```py
class MyModelImageProcessor(TorchvisionBackend):
    ...

    def post_process_my_task(self, outputs, ...):
        ...
```

후처리기는 단순한 객체의 리스트(`list[str]` 또는 `list[torch.Tensor]`)나 복잡한 객체의 리스트(`list[MyTaskPostProcessorOutput]` 또는 `list[dict]`)를 반환합니다. 후처리기 출력은 `src/transformers/image_processing_outputs.py`에 정의되어 있으며 [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)를 상속합니다.

```py
class MyTaskPostProcessorOutput(BatchFeature):
    predictions: torch.Tensor
    scores: torch.Tensor
```

## 비디오 프로세서

모델이 비디오나 샘플링된 비디오 프레임을 소비하면 비디오 프로세서를 추가하세요.

모델 디렉터리에 `video_processing_<model_name>.py`를 만드세요. [`BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)는 [`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)를 상속하며 디코딩, 프레임 샘플링, 크기 조정, 스케일 조정, 정규화, 저장, 불러오기 동작을 공통으로 제공합니다.

클래스 어트리뷰트는 기본 전처리 값입니다. 사용자는 초기화할 때나 호출할 때 재정의할 수 있습니다. 가능하면 `size`, `crop_size`, `do_resize`, `do_sample_frames`, `num_frames`, `fps`처럼 [`VideosKwargs`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.VideosKwargs)와 같은 이름을 사용하세요.

비디오 프로세서에 표준 [`VideosKwargs`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.VideosKwargs) 외의 사용자 지정 매개변수가 필요하면 kwargs 클래스를 정의하세요. 이를 `valid_kwargs`로 설정하고, 런타임 검증과 자동 생성되는 독스트링 모두를 위해 `__init__`에 어노테이션으로 사용하세요.

```py
from ...processing_utils import Unpack, VideosKwargs
from ...utils import auto_docstring
from ...video_processing_utils import BaseVideoProcessor

class MyModelVideoProcessorKwargs(VideosKwargs, total=False):
    min_frames: int
    max_frames: int

@auto_docstring
class MyModelVideoProcessor(BaseVideoProcessor):
    size = {"shortest_edge": 224}
    crop_size = {"height": 224, "width": 224}
    do_resize = True
    do_center_crop = True
    do_normalize = True
    do_sample_frames = True
    num_frames = 16
    model_input_names = ["pixel_values_videos"]
    valid_kwargs = MyModelVideoProcessorKwargs

    def __init__(self, **kwargs: Unpack[MyModelVideoProcessorKwargs]):
        super().__init__(**kwargs)
```

기본 균등 샘플러로 표현할 수 없는 샘플링 규칙이 모델에 필요할 때만 [`sample_frames`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor.sample_frames)를 재정의하세요. 예를 들어 일부 모델은 최소 또는 최대 프레임 수를 강제하거나 모델별 제약에 따라 샘플링합니다.

모델의 forward 메서드가 이전 입력 이름을 기대하면 `preprocess`를 재정의하고 기본 구현을 호출한 뒤 키 이름을 바꾸세요.

```py
class MyModelVideoProcessor(BaseVideoProcessor):
    model_input_names = ["pixel_values"]

    def preprocess(self, videos, **kwargs):
        batch = super().preprocess(videos, **kwargs)
        batch["pixel_values"] = batch.pop("pixel_values_videos")
        return batch
```

변환 스크립트에서 비디오 프로세서를 인스턴스화하고 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor.save_pretrained)를 호출해 체크포인트와 함께 저장하세요. [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)이 비디오 프로세서를 감싸면 대신 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin.save_pretrained)를 호출하세요. 전처리 설정 파일을 직접 만들거나 편집하지 마세요.

!!! tip

    참고 구현은 [`Qwen3VLVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/qwen3_vl#transformers.Qwen3VLVideoProcessor)를 살펴보세요.


## 클래스 등록하기

파일 맨 아래의 `__all__`에 새 클래스를 추가한 다음, 다음 명령으로 `__init__.py`를 다시 생성하세요.

```bash
python utils/check_inits.py --fix_and_overwrite
```

`Auto` 클래스가 불러올 수 있도록 새 클래스를 모델 설정에 매핑하세요. 생성된 자동 매핑 파일의 맨 위에는 경고가 있습니다. 직접 편집하지 마세요. 모델 설정을 추가하거나 업데이트한 다음 실행하세요.

```bash
python utils/check_auto.py --fix_and_overwrite
```

매핑이 생성되면 `src/transformers/models/auto/auto_mappings.py`의 관련 매핑에 모델 유형이 있는지 확인하세요.

- [`AutoImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor)는 `IMAGE_PROCESSOR_MAPPING_NAMES`
- [`AutoVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor)는 `VIDEO_PROCESSOR_MAPPING_NAMES`

## 테스트

모델 테스트 디렉터리에 각 비전 처리 구성 요소의 테스트를 추가하세요. 공유 테스트 믹스인을 사용하고 모델별 초기화 kwargs를 제공하세요. 이미지 테스트는 공유 테스터를 통해 프로세서 백엔드를 자동으로 찾고, 비디오 테스트는 프로세서 클래스와 픽스처를 명시적으로 설정합니다.

### 이미지 프로세서 테스트

이미지 프로세서 테스트는 `tests/models/<model_name>/test_image_processing_<model_name>.py`에 있습니다. `ImageProcessingTester`를 상속하는 테스터와, `ImageProcessingTestMixin` 및 `unittest.TestCase`를 상속하는 테스트 클래스를 정의하세요.

이미지 처리 테스터는 프로세서 초기화 인수와 테스트용 무작위 입력을 만드는 매개변수 같은 기본 테스트 어트리뷰트를 정의합니다. 이미지 프로세서의 기본값과 달라야 하는 인수만 재정의하세요. 예를 들어 보통 테스트를 빠르게 유지하기 위해 더 작은 이미지 크기로 테스트합니다. 이미지 프로세서 클래스는 `IMAGE_PROCESSOR_MAPPING_NAMES`에서 자동으로 추론됩니다.

테스트 클래스에 `image_processor_tester_class`를 설정하세요. 믹스인이 `self.image_processor_tester`를 만들며, 필요한 테스트 메서드 대부분을 이미 다룹니다.

```py
import unittest

from transformers.testing_utils import require_torch, require_vision
from ...test_image_processing_common import ImageProcessingTestMixin, ImageProcessingTester


class MyModelImageProcessingTester(ImageProcessingTester):
    def __init__(self, **kwargs):
        # Random test inputs kwargs
        kwargs.setdefault("batch_size", 2)          # default: 7     
        kwargs.setdefault("num_channels", 4)        # default: 3
        kwargs.setdefault("min_resolution", 20)     # default: 30
        kwargs.setdefault("max_resolution", 100)    # default: 400

        # Image processor init kwargs
        kwargs.setdefault("size", {"shortest_edge": 20})
        kwargs.setdefault("crop_size", {"height": 18, "width": 18})

        super().__init__(**kwargs)


@require_torch
@require_vision
class MyModelImageProcessingTest(ImageProcessingTestMixin, unittest.TestCase):
    image_processor_tester_class = MyModelImageProcessingTester

    def test_inherits_from_mixin(self):
        # Always iterate over all image processing classes
        for image_processing_class in self.image_processing_classes.values():
            # self.image_processor_dict contains the default processor init kwargs
            # including overrides from the tester.
            image_processor = image_processing_class(**self.image_processor_dict)
            self.assertIsInstance(image_processor, ImageProcessingMixin)
```

사용자 지정 크기 조정 규칙이나 모델별 kwargs처럼 믹스인이 추론할 수 없는 동작에는 집중된 테스트를 추가하세요.

후처리 테스트 믹스인은 `tests/test_image_processing_common.py`에 있으며 `ImageProcessingTestMixin`에 더해 추가합니다.

```py
class MyModelImageProcessingTest(ImageProcessingTestMixin, MyTaskPostProcessTestMixin, unittest.TestCase):
    image_processor_tester_class = MyModelImageProcessingTester
```

테스트는 모델에 올바른 믹스인이 사용되는지 자동으로 검증합니다. 새 작업의 믹스인은 `tests/test_image_processing_common.py`에 추가해야 합니다.

### 비디오 프로세서 테스트

비디오 프로세서 테스트는 보통 `tests/models/<model_name>/test_video_processing_<model_name>.py`에 있으며 `VideoProcessingTestMixin`을 상속합니다. `fast_video_processing_class`를 설정하고 `video_processor_dict`를 정의하세요. 모델이 `pixel_values_videos`가 아닌 키를 사용하면 `input_name`을 재정의하세요.

```py
from transformers.testing_utils import require_torch, require_vision
from transformers.utils import is_torchvision_available
from ...test_video_processing_common import VideoProcessingTestMixin

@require_torch
@require_vision
class MyModelVideoProcessingTest(VideoProcessingTestMixin, unittest.TestCase):
    fast_video_processing_class = MyModelVideoProcessor if is_torchvision_available() else None
    input_name = "pixel_values_videos"

    @property
    def video_processor_dict(self):
        return {"size": {"shortest_edge": 224}, "num_frames": 16}
```

프레임 샘플링, 메타데이터 처리, 디코딩된 비디오 입력, 프레임 리스트 입력, 출력 형상에 집중된 비디오 테스트를 추가하세요. 프로세서가 `pixel_values_videos`의 이름을 바꾸면 바뀐 키가 반환되는지 단언하세요.

모델에 이미지 또는 비디오 프로세서를 감싸는 [`ProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/processors#transformers.ProcessorMixin)도 있다면 `tests/models/<model_name>/test_processing_<model_name>.py`를 추가하고 `ProcessorTesterMixin`을 상속하세요. `processor_class`를 설정하고, 인수 없이 생성할 수 없는 구성 요소에 대해 `_setup_<component>()` 클래스 메서드를 재정의하세요. `_setup_test_attributes()`를 사용해 공통 프로세서 테스트가 쓰는 자리표시자 토큰을 노출하세요.

```py
from ...test_processing_common import ProcessorTesterMixin

class MyModelProcessorTest(ProcessorTesterMixin, unittest.TestCase):
    processor_class = MyModelProcessor

    @classmethod
    def _setup_image_processor(cls):
        return cls._get_component_class_from_processor("image_processor")(size={"shortest_edge": 224})

    @classmethod
    def _setup_video_processor(cls):
        return cls._get_component_class_from_processor("video_processor")(num_frames=2)

    @classmethod
    def _setup_test_attributes(cls, processor):
        cls.image_token = getattr(processor, "image_token", "")
        cls.video_token = getattr(processor, "video_token", "")
```

## 다음 단계

- `@auto_docstring`으로 일관된 독스트링을 자동 생성하려면 [독스트링 자동 생성](auto_docstring.md) 가이드를 읽어 보세요.
- 사용자에게 제공되는 전처리 동작은 [이미지 프로세서](image_processors.md)와 [비디오 프로세서](video_processors.md) 가이드를 읽어 보세요.
