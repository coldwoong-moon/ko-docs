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

[`image_processing_utils.ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin)

## BatchFeature

[`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature)

## BaseImageProcessor

[`image_processing_utils.BaseImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.BaseImageProcessor)

## TorchvisionBackend

[`image_processing_backends.TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)

## PilBackend

[`image_processing_backends.PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend)
