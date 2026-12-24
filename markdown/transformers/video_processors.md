<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/video_processors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 비디오 프로세서

**비디오 프로세서**는 비디오 모델의 입력 특징을 준비하고 출력을 후처리하는 유틸리티입니다. 크기 조정, 정규화, PyTorch로의 변환 같은 변환을 제공합니다.

비디오 프로세서는 모델이 이미지와는 다른 인수 집합으로 비디오를 처리할 수 있게 해 이미지 프로세서의 기능을 확장합니다. 원시 비디오 데이터와 모델 사이의 다리 역할을 하며, 입력 특징이 VLM에 맞게 최적화되도록 합니다.

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/video_processor#transformers.video_processing_utils.BaseVideoProcessor.from_pretrained)로 Hugging Face [Hub](https://hf.co)나 로컬 디렉터리에 있는 비디오 모델의 비디오 프로세서 설정(이미지 크기, 정규화와 스케일 재조정 여부 등)을 불러옵니다. 각 사전 학습된 모델의 설정은 [video_preprocessor_config.json] 파일에 저장되어야 하지만, 오래된 모델은 설정이 [preprocessor_config.json](https://huggingface.co/llava-hf/llava-onevision-qwen2-0.5b-ov-hf/blob/main/preprocessor_config.json) 파일에 저장되어 있을 수 있습니다. 후자는 덜 선호되며 앞으로 제거될 예정입니다.

비디오 프로세서가 멀티모달 프로세서의 일부이면 설정은 대신 `processor_config.json` 안에 중첩됩니다. 자세한 내용은 [프로세서 저장하고 불러오기](processors.md#save-and-load-a-processor)를 참고하세요.

## 사용 예

다음은 [`llava-hf/llava-onevision-qwen2-0.5b-ov-hf`](https://huggingface.co/llava-hf/llava-onevision-qwen2-0.5b-ov-hf) 모델로 비디오 프로세서를 불러오는 예입니다.

```python
from transformers import AutoVideoProcessor

processor = AutoVideoProcessor.from_pretrained("llava-hf/llava-onevision-qwen2-0.5b-ov-hf")
```

현재 비디오에 기본 이미지 프로세서를 사용하면 각 프레임을 개별 이미지로 취급하고 프레임별로 변환을 적용해 비디오 데이터를 처리합니다. 동작은 하지만 매우 효율적이지는 않습니다. `AutoVideoProcessor`를 사용하면 [torchvision](https://pytorch.org/vision/stable/index.html) 라이브러리를 활용하는 **빠른 비디오 프로세서**를 사용할 수 있습니다. 빠른 프로세서는 각 비디오나 프레임을 반복하지 않고 비디오 배치 전체를 한 번에 처리합니다. 이 업데이트는 GPU 가속을 도입하며, 특히 높은 처리량이 필요한 작업의 처리 속도를 크게 높입니다.

빠른 비디오 프로세서는 모든 모델에서 사용할 수 있으며 `AutoVideoProcessor`를 초기화하면 기본으로 불러옵니다. 빠른 비디오 프로세서를 사용할 때는 `device` 인수로 처리할 디바이스를 지정할 수도 있습니다. 기본적으로 입력이 텐서이면 입력과 같은 디바이스에서, 그렇지 않으면 CPU에서 처리합니다. 가속기를 디바이스로 사용할 때는 프로세서를 컴파일해 속도를 더 높일 수 있습니다.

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

## 프레임 샘플링

비디오 프로세서는 비디오를 디코딩하고 모델이 실제로 볼 프레임을 고릅니다. `do_sample_frames=True`로 설정해 샘플링을 켠 다음 두 가지 방법 중 하나로 프레임을 고르세요.

- `num_frames`는 비디오 전체에 균일하게 퍼진 고정된 개수를 요청합니다.
- `fps`는 초당 프레임 수로 비율을 요청합니다.

경로나 URL을 전달하면 프로세서가 기본 디코더인 [torchcodec](https://meta-pytorch.org/torchcodec/stable/index.html)으로 비디오를 디코딩합니다. torchcodec을 사용할 수 없고 오래된 torchvision 버전을 사용 중이면 torchvision 디코딩으로 대체됩니다.

샘플링된 프레임 인덱스, 원래 크기, 재생 시간, fps를 함께 받으려면 `return_metadata=True`를 추가합니다.

```python
from transformers import AutoVideoProcessor

processor = AutoVideoProcessor.from_pretrained("Qwen/Qwen3-VL-4B-Instruct")
inputs = processor(videos=["video.mp4"], do_sample_frames=True, fps=1, return_metadata=True, return_tensors="pt")

print(inputs.pixel_values_videos.shape, inputs.video_grid_thw)
print(inputs["video_metadata"][0].total_num_frames)
```

샘플링 기본값은 모델마다 다르며, `num_frames`나 `fps` 요청은 보장이 아니라 출발점입니다. Qwen3-VL은 `fps=2`로 샘플링하고 결과를 `min_frames=4`와 `max_frames=768` 사이로 제한하므로, 1초짜리 클립에서도 4개 프레임이 나오고 긴 녹화본은 실제 프레임 수보다 훨씬 적게 제한됩니다.

`temporal_patch_size`가 있는 모델에는 두 번째 제약이 추가됩니다. 시간 축을 따라 프레임을 그 수만큼씩 패치로 묶으며, 개수가 나누어떨어질 때까지 마지막 프레임을 반복합니다.

이미 디코딩된 비디오 배열을 전달하면서 모델별 샘플링을 원한다면 `video_metadata`도 제공하세요. 이것이 없으면 샘플러가 원래 재생 시간이나 fps를 알 수 없으므로, `fps`로 샘플링할 때 경고를 내보내고 비디오가 24 fps로 녹화되었다고 가정합니다.

```python
import torch
from transformers import AutoVideoProcessor
from transformers.video_utils import VideoMetadata

processor = AutoVideoProcessor.from_pretrained("Qwen/Qwen3-VL-4B-Instruct")
video = torch.randint(0, 255, size=(100, 3, 1280, 1280))  # short video of 100 frames
video_metadata = VideoMetadata(total_num_frames=100, fps=24, duration=4.1)

inputs = processor(
    videos=[video], video_metadata=[video_metadata], do_sample_frames=True, num_frames=16, return_tensors="pt"
)
```
