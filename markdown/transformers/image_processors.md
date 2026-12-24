<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/image_processors | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 프로세서

이미지 프로세서는 이미지를 픽셀 값, 즉 이미지의 색상과 크기를 나타내는 텐서로 변환합니다. 픽셀 값은 비전 모델의 입력입니다. 사전 학습된 모델이 올바른 입력을 받도록, 이미지 프로세서는 다음 연산을 수행해 모델이 사전 학습한 이미지와 똑같은 형태로 만들 수 있습니다.

- 이미지 중앙 자르기 또는 크기 조정
- 픽셀 값 정규화 또는 스케일 재조정

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.from_pretrained)로 Hugging Face [Hub](https://hf.co)나 로컬 디렉터리에 있는 비전 모델의 이미지 프로세서 설정(이미지 크기, 정규화와 스케일 재조정 여부 등)을 불러옵니다. 각 사전 학습된 모델의 설정은 [preprocessor_config.json](https://huggingface.co/google/vit-base-patch16-224/blob/main/preprocessor_config.json) 파일에 저장됩니다.

이미지 프로세서가 멀티모달 프로세서의 일부이면 설정은 대신 `processor_config.json` 안에 중첩됩니다. 자세한 내용은 [프로세서 저장하고 불러오기](processors.md#save-and-load-a-processor)를 참고하세요.

```py
from transformers import AutoImageProcessor

image_processor = AutoImageProcessor.from_pretrained("google/vit-base-patch16-224")
```

이미지를 이미지 프로세서에 전달해 픽셀 값으로 변환하고, PyTorch 텐서를 반환하려면 `return_tensors="pt"`로 설정합니다. 이미지가 텐서로는 어떤 모습인지 확인하려면 입력을 출력해 보세요.

```py
from PIL import Image
import requests

url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/image_processor_example.png"
image = Image.open(requests.get(url, stream=True).raw).convert("RGB")
inputs = image_processor(image, return_tensors="pt")
```

이 가이드에서는 이미지 프로세서 클래스와 비전 모델용 이미지를 전처리하는 방법을 다룹니다.

## 이미지 프로세서 클래스

이미지 프로세서는 두 가지 백엔드가 있는 백엔드 기반 아키텍처를 사용합니다.

- [`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend): [torchvision 기반](https://pytorch.org/vision/stable/index.html)의 기본 구현입니다. GPU로 가속되며 [torch.Tensor](https://pytorch.org/docs/stable/tensors.html) 입력 배치에서 PIL 백엔드보다 최대 33배 빠릅니다. 모든 모델이 이 백엔드를 지원하며, 최신 모델은 이 백엔드만 지원합니다.
- [`PilBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.PilBackend): PIL/NumPy 대안입니다. 이식성이 좋고 CPU에서만 실행됩니다. 오래된 모델에서만 사용할 수 있으며, 원래 구현의 수치 출력을 정확히 재현할 때 유용합니다.

불러온 프로세서의 활성 백엔드는 `backend` 어트리뷰트로 확인할 수 있습니다(예: `processor.backend == "torchvision"`). 각 이미지 프로세서는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.from_pretrained)와 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin.save_pretrained) 메서드를 제공하는 [`ImageProcessingMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_utils.ImageProcessingMixin)을 서브클래싱합니다.

이미지 프로세서를 불러오는 방법은 [`AutoImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor)를 사용하는 방법과 모델별 클래스에서 직접 불러오는 방법, 두 가지입니다.


=== "AutoImageProcessor"

    [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) API는 이미지 프로세서가 연결된 모델을 직접 지정하지 않고 이미지 프로세서를 불러오는 편리한 방법을 제공합니다.

    백엔드를 선택하려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor.from_pretrained)에 `backend` 인수를 사용합니다. `backend`를 생략하면(기본값) torchvision이 설치되어 있을 때는 torchvision을, 그렇지 않으면 PIL을 선택합니다. `backend="pil"`은 오래된 모델에서만 지원되며, 최신 모델은 torchvision 백엔드만 제공합니다.

    모델의 학습 전처리에 가장 가깝게 맞추려면 모델의 문서나 학습 코드에 지정된 백엔드를 사용하세요. 학습 파이프라인이 PIL을 사용하고 모델이 두 백엔드를 모두 지원한다면 `backend="pil"`을 전달합니다. 백엔드를 전환하면 크기를 조정한 픽셀 값이 바뀔 수 있으며, Pillow나 torchvision을 업데이트해도 바뀔 수 있습니다. 재현 가능하게 전처리하려면 백엔드와 이미지 라이브러리 버전을 고정하세요.

    !!! note

        일부 오래된 모델(Chameleon, Flava, Idefics3, SmolVLM)은 Lanczos 보간을 사용합니다. 이런 모델의 기본 백엔드는 torchvision 버전에 따라 다릅니다. torchvision > 0.27에서는 Lanczos가 기본으로 지원되므로 이런 모델도 기본적으로 torchvision을 사용합니다. 더 오래된 torchvision 버전은 BICUBIC으로 대체하므로, 원래 출력을 유지하기 위해 기본값이 PIL입니다. 기본값을 재정의하려면 `backend="torchvision"`을 명시적으로 전달하세요.


    ```py
    from transformers import AutoImageProcessor

    # Default: picks torchvision if available, otherwise pil
    image_processor = AutoImageProcessor.from_pretrained("google/vit-base-patch16-224")

    # Explicitly request the torchvision backend
    image_processor = AutoImageProcessor.from_pretrained("google/vit-base-patch16-224", backend="torchvision")

    # Explicitly request the PIL backend (only for models that support it)
    image_processor = AutoImageProcessor.from_pretrained("google/vit-base-patch16-224", backend="pil")
    ```

=== "model-specific image processor"

    각 이미지 프로세서는 특정 사전 학습된 비전 모델과 연결되어 있으며, 설정에는 모델이 기대하는 크기와 정규화 매개변수가 들어 있습니다.

    모델별 클래스에서 torchvision 백엔드 프로세서를 직접 불러옵니다.

    ```py
    from transformers import ViTImageProcessor

    image_processor = ViTImageProcessor.from_pretrained("google/vit-base-patch16-224")
    ```

    지원하는 모델에서는 이름 끝에 `Pil`이 붙은 클래스로 PIL 백엔드를 불러올 수 있습니다. 원래 구현과 수치가 정확히 일치해야 할 때 유용합니다.

    ```py
    from transformers import ViTImageProcessorPil

    image_processor = ViTImageProcessorPil.from_pretrained("google/vit-base-patch16-224")
    ```


## Torchvision 백엔드 프로세서

[`TorchvisionBackend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/image_processor#transformers.image_processing_backends.TorchvisionBackend)는 **기본** 백엔드입니다. [torchvision](https://pytorch.org/get-started/locally/#mac-installation)이 설치되어 있는지 확인한 다음 `backend="torchvision"`으로 불러옵니다(사용할 수 있으면 torchvision이 자동으로 선택되므로 `backend`를 생략해도 됨).

```py
from transformers import AutoImageProcessor

processor = AutoImageProcessor.from_pretrained("facebook/detr-resnet-50", backend="torchvision")
```

처리를 수행할 디바이스는 `device` 인수로 제어합니다. 입력이 텐서이면 기본적으로 입력과 같은 디바이스에서 처리하고, 그렇지 않으면 CPU에서 처리합니다. 아래 예제는 가속기에서 처리를 실행합니다.

```py
import torch
from torchvision.io import read_image
from transformers import DetrImageProcessor

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"

images = read_image("image.jpg")
processor = DetrImageProcessor.from_pretrained("facebook/detr-resnet-50")
images_processed = processor(images, return_tensors="pt", device=device)
```

??? note "벤치마크"

    이 벤치마크는 NVIDIA A10G Tensor Core GPU가 있는 [AWS EC2 g5.2xlarge](https://aws.amazon.com/ec2/instance-types/g5/) 인스턴스에서 얻었습니다.


    ![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_detr_fast_padded.png)


    ![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_detr_fast_batched_compiled.png)


    ![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_rt_detr_fast_single.png)


    ![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/benchmark_results_full_pipeline_rt_detr_fast_batched.png)


## 동적 해상도

대부분의 이미지 프로세서는 모든 이미지를 하나의 고정된 해상도로 조정합니다. 동적 해상도를 사용하면 일부 모델이 원래 종횡비를 유지하고 전처리된 데이터의 양이 이미지에 따라 늘어나게 할 수 있습니다. 그러면 세밀한 사진이 작은 아이콘보다 더 많은 패치를 받아, 모델이 살펴볼 것이 있는 곳에 계산을 사용합니다.

이미지를 나누는 방식은 모델마다 다릅니다. 일부 모델은 `min_patches`와 `max_patches` 같은 매개변수로 제한되는 가변 개수의 고정 크기 패치로 이미지를 자릅니다. 다른 모델은 미리 정의된 종횡비 목록에서 고르거나 픽셀 예산에서 도출한, 이미지에 가장 잘 맞는 해상도로 크기를 조정합니다.

매개변수, 기본값, 출력 형상은 모델의 문서 페이지를 참고하세요.

## 전처리

Transformers의 비전 모델은 픽셀 값의 PyTorch 텐서를 입력으로 기대합니다. 이미지 프로세서는 이미지를 배치 크기, 채널 수, 높이, 너비로 표현되는 픽셀 값으로 변환합니다. 이를 위해 이미지의 크기를 조정하고(중앙 자르기) 픽셀 값을 정규화하고 모델이 기대하는 값으로 스케일을 재조정합니다.

이미지 전처리는 *이미지 증강*과 다릅니다. 이미지 증강은 새 학습 예시를 만들거나 과적합을 방지하기 위해 이미지를 변경합니다(밝기, 색상, 회전 등). 이미지 전처리는 사전 학습된 모델이 기대하는 입력 형식에 맞추기 위해 이미지를 변경합니다.

일반적으로 이미지를 (성능을 높이기 위해) 증강한 다음 전처리해 모델에 전달합니다. 증강에는 어떤 라이브러리([Albumentations](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/image_classification_albumentations.ipynb), [Kornia](https://colab.research.google.com/github/huggingface/notebooks/blob/main/examples/image_classification_kornia.ipynb))든 사용할 수 있으며, 전처리에는 이미지 프로세서를 사용합니다.

이 가이드에서는 증강에 torchvision의 [transforms](https://pytorch.org/vision/stable/transforms.html) 모듈을 사용합니다.

먼저 [food101](https://hf.co/datasets/ethz/food101) 데이터세트의 작은 샘플을 불러옵니다.

```py
from datasets import load_dataset

dataset = load_dataset("ethz/food101", split="train[:100]")
```

[transforms](https://pytorch.org/vision/stable/transforms.html) 모듈의 [Compose](https://pytorch.org/vision/master/generated/torchvision.transforms.Compose.html) API를 사용해 [RandomResizedCrop](https://pytorch.org/vision/main/generated/torchvision.transforms.RandomResizedCrop.html)과 [ColorJitter](https://pytorch.org/vision/main/generated/torchvision.transforms.ColorJitter.html)를 연결합니다. 이 변환은 이미지를 무작위로 자르고 크기를 조정하며 이미지의 색상을 무작위로 조정합니다.

무작위로 자를 이미지 크기는 이미지 프로세서에서 가져올 수 있습니다. 일부 모델은 정확한 높이와 너비를 기대하고, 다른 모델은 `shortest_edge`만 필요합니다.

```py
from torchvision.transforms import RandomResizedCrop, ColorJitter, Compose

size = (
    image_processor.size["shortest_edge"]
    if "shortest_edge" in image_processor.size
    else (image_processor.size["height"], image_processor.size["width"])
)
_transforms = Compose([RandomResizedCrop(size), ColorJitter(brightness=0.5, hue=0.5)])
```

이미지에 변환을 적용하고 RGB 형식으로 바꿉니다. 그런 다음 증강된 이미지를 이미지 프로세서에 전달해 픽셀 값을 반환합니다.

증강 단계에서 [RandomResizedCrop](https://pytorch.org/vision/main/generated/torchvision.transforms.RandomResizedCrop.html)이 이미 이미지 크기를 조정했으므로 `do_resize` 매개변수를 `False`로 설정합니다. 이미지를 증강하지 않으면 이미지 프로세서가 자동으로 크기를 조정하고 `image_mean`과 `image_std` 값으로 정규화합니다. 이 값은 전처리기 설정 파일에 있습니다.

```py
def transforms(examples):
    images = [_transforms(img.convert("RGB")) for img in examples["image"]]
    examples["pixel_values"] = image_processor(images, do_resize=False, return_tensors="pt")["pixel_values"]
    return examples
```

`set_transform`을 사용해 결합된 증강 및 전처리 함수를 전체 데이터세트에 즉석에서 적용합니다.

```py
dataset.set_transform(transforms)
```

이미지가 어떻게 증강되고 전처리되었는지 보려면 픽셀 값을 다시 이미지로 변환합니다.

```py
import numpy as np
import matplotlib.pyplot as plt

img = dataset[0]["pixel_values"]
plt.imshow(img.permute(1, 2, 0))
```


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/vision-preprocess-tutorial.png)

*전*


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/preprocessed_image.png)

*후*


객체 탐지나 분할 같은 다른 비전 작업을 위해, 이미지 프로세서에는 모델의 원시 출력을 경계 상자나 분할 맵 같은 의미 있는 예측으로 변환하는 후처리 메서드가 있습니다.

### 패딩

[DETR](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/detr) 같은 일부 모델은 학습 중에 [스케일 증강](https://paperswithcode.com/method/image-scale-augmentation)을 적용하므로 배치의 이미지 크기가 서로 다를 수 있습니다. 크기가 다른 이미지는 배치로 묶을 수 없습니다.

이를 해결하려면 특수 패딩 토큰 `0`으로 이미지를 패딩하세요. [pad](https://github.com/huggingface/transformers/blob/9578c2597e2d88b6f0b304b5a05864fd613ddcc1/src/transformers/models/detr/image_processing_detr.py#L1151) 메서드로 이미지를 패딩하고, 배치로 묶을 사용자 정의 콜레이트 함수를 정의합니다.

```py
def collate_fn(batch):
    pixel_values = [item["pixel_values"] for item in batch]
    encoding = image_processor.pad(pixel_values, return_tensors="pt")
    labels = [item["labels"] for item in batch]
    batch = {}
    batch["pixel_values"] = encoding["pixel_values"]
    batch["pixel_mask"] = encoding["pixel_mask"]
    batch["labels"] = labels
    return batch
```
