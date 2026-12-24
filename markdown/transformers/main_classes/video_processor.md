<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비디오 프로세서

**비디오 프로세서**는 비디오 모델의 입력 특징을 준비하고 모델의 출력을 후처리하는 유틸리티입니다. 크기 조정, 정규화, PyTorch로의 변환 같은 변환을 제공합니다. 변환과 함께 `VideoProcessor` 클래스는 로컬 경로나 URL의 비디오 디코딩([`torchcodec`](https://pypi.org/project/torchcodec/) 필요)과 모델별 전략에 따른 프레임 샘플링도 처리합니다.

비디오 프로세서는 비전 대규모 언어 모델(VLM)이 이미지와 다른 별도의 인수 집합으로 비디오를 처리할 수 있게 하여 이미지 프로세서의 기능을 확장합니다. 원시 비디오 데이터와 모델 사이의 다리 역할을 하며, 입력 특징이 VLM에 최적화되도록 보장합니다.

비디오 프로세서 설정은 `video_preprocessor_config.json`에 저장됩니다. 오래된 체크포인트는 `preprocessor_config.json`에 저장하고 있을 수 있습니다. 다시 불러올 때 사용자 정의 백엔드를 등록하는 방법은 [저장하고 다시 불러오기](#save-and-reload)를 참고하세요.

## 사용 예제

다음은 [`llava-hf/llava-onevision-qwen2-0.5b-ov-hf`](https://huggingface.co/llava-hf/llava-onevision-qwen2-0.5b-ov-hf) 모델의 비디오 프로세서를 불러오는 예제입니다.

```python
from transformers import AutoVideoProcessor

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf")
```

전처리는 입력 텐서의 장치에서 실행되며, 다른 입력의 경우 CPU에서 실행됩니다. 전처리하기 전에 비디오를 다른 장치로 옮기려면 `device`를 설정하세요. 이 설정은 백엔드를 변경하지 않습니다. 가속기를 사용할 때는 `torch.compile`로 torchvision 전처리를 컴파일할 수도 있습니다.

```python
import torch
from transformers.video_utils import load_video
from transformers import AutoVideoProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

video = load_video("video.mp4")
processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
processor = torch.compile(processor)
processed_video = processor(video, return_tensors="pt")
```

## 비디오 프로세서 백엔드

내장 비디오 프로세서는 배치 단위의 크기 조정, 재조정, 정규화에 [torchvision](https://pytorch.org/vision/stable/index.html)을 사용합니다. 사용하려면 PyTorch와 torchvision을 설치하세요. 이미지 프로세서와 달리 내장 비디오 프로세서는 PIL 백엔드를 제공하지 않습니다.

[`AutoVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor)는 기본적으로 `torchvision` 백엔드를 선택합니다. 명시적으로 요청할 수도 있으며, 불러온 프로세서의 `backend` 어트리뷰트를 확인할 수 있습니다.

```python
from transformers import AutoVideoProcessor

model_id = "llava-hf/llava-onevision-qwen2-0.5b-ov-hf"
video_processor = AutoVideoProcessor.from_pretrained(model_id, backend="torchvision")
print(video_processor.backend)
# torchvision
```

`backend` 인수는 비디오 디코더가 아니라 전처리 구현을 선택합니다. 디코딩과 프레임 샘플링은 [샘플링 동작](#sampling-behavior)을 참고하세요.

### 사용자 정의 백엔드

[`BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)는 torchvision 기반 전처리를 제공합니다. torchvision을 사용하지 않는 구현을 만들려면 [`VideoProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.VideoProcessorMixin)의 서브클래스를 만들고, 모델이 기대하는 입력을 담은 [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)를 반환하도록 `preprocess`를 재정의하면 됩니다.

사용자 정의 클래스는 [`AutoVideoProcessor.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor.register)로 등록하고, `video_processor_classes`를 사용해 백엔드 이름을 클래스에 매핑합니다. 아래 예제는 LLaVA-OneVision 체크포인트에 필요한 전처리를 갖춘 `NewCustomVideoProcessor`가 정의되어 있다고 가정합니다.

```python
from transformers import LlavaOnevisionConfig

AutoVideoProcessor.register(
    LlavaOnevisionConfig,
    video_processor_classes={"custom": NewCustomVideoProcessor},
    exist_ok=True,
)
custom_processor = AutoVideoProcessor.from_pretrained(model_id, backend="custom")
```

`LlavaOnevisionConfig`는 이미 등록되어 있으므로 `exist_ok=True`를 사용합니다. 제공한 항목은 백엔드 매핑에 병합됩니다. 이름이 일치하는 항목은 대체되고, `torchvision`처럼 제공하지 않은 항목은 유지됩니다.

### 저장하고 다시 불러오기

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.VideoProcessorMixin.save_pretrained)는 전처리 설정을 저장하며, [`AutoVideoProcessor.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoVideoProcessor.register)로 추가한 백엔드 매핑은 저장하지 않습니다. 같은 Python 프로세스에서는 `backend="custom"`으로 저장된 프로세서를 다시 불러오세요.

```python
custom_processor.save_pretrained("./saved-video-processor")
custom_processor = AutoVideoProcessor.from_pretrained("./saved-video-processor", backend="custom")
```

사용자 정의 등록은 현재 Python 프로세스에 적용됩니다. 새 프로세스에서는 불러오기 전에 사용자 정의 클래스를 정의하거나 임포트하고 다시 등록하세요.

## 샘플링 동작

비디오 프로세서는 주어진 모델에 가장 적합한 기법으로 비디오 프레임을 샘플링할 수도 있습니다. 샘플링 동작은 `do_sample_frames` 인수로 제어하며, `num_frames`나 `fps`(비디오를 샘플링할 속도) 같은 모델별 매개변수로 설정할 수 있습니다. 입력 비디오가 로컬 경로나 URL(`str`)로 주어지면 프로세서가 자동으로 디코딩합니다. 샘플링된 프레임 인덱스, 원래 크기, 길이, fps 등 디코딩된 비디오의 메타데이터를 얻으려면 프로세서에 `return_metadata=True`를 전달하세요.

!!! warning

    - `num_frames`를 지정해도 출력에 정확히 그 수만큼의 프레임이 포함된다고 보장되지는 않습니다. 모델에 따라 샘플러가 최소 또는 최대 프레임 제한을 적용할 수 있습니다.

    - 기본 디코더는 [`torchcodec`](https://pypi.org/project/torchcodec/)이며, 설치되어 있어야 합니다.


```python
import torch
from transformers import AutoVideoProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
processed_video_inputs = processor(videos=["video_path.mp4"], return_metadata=True, do_sample_frames=True, return_tensors="pt")
video_metadata = processed_video_inputs["video_metadata"]

# See how many frames the original video had and what was the original FPS
print(video_metadata.total_num_frames, video_metadata.fps)
```

이미 디코딩된 비디오 배열을 전달하면서도 모델별 프레임 샘플링을 활성화하려면 video_metadata를 제공하는 것을 강력히 권장합니다. 그러면 샘플러가 원래 비디오의 길이와 FPS를 알 수 있습니다. 메타데이터는 `VideoMetadata` 객체나 일반 딕셔너리로 전달할 수 있습니다.

```python
import torch
from transformers import AutoVideoProcessor
from transformers.video_utils import VideoMetadata

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf", device=device)
decoded_video = torch.randint(0, 255, size=(100, 3, 1280, 1280)) # short video of 100 frames
video_metadata = VideoMetadata(
    total_num_frames=100,
    fps=24,
    duration=4.1, # in seconds
)
processed_video_inputs = processor(videos=[decoded_video], video_metadata=video_metadata, do_sample_frames=True, num_frames=10, return_tensors="pt")
print(processed_video_inputs.pixel_values_videos.shape)
[10, 3, 384, 384]
```

## VideoProcessorMixin

[`video_processing_utils.VideoProcessorMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.VideoProcessorMixin)


## BaseVideoProcessor

[`video_processing_utils.BaseVideoProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor)
