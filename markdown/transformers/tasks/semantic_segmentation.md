<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/semantic_segmentation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 분할

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/semantic_segmentation.ipynb)

[YouTube](https://www.youtube.com/watch?v=dKE8SIt9C-w)

이미지 분할 모델은 이미지에서 서로 다른 관심 영역에 해당하는 부분을 분리합니다. 이런 모델은 각 픽셀에 레이블을 할당하는 방식으로 동작합니다. 분할에는 시맨틱 분할, 인스턴스 분할, 파놉틱 분할 등 여러 유형이 있습니다.

이 가이드에서는 다음을 다룹니다.

1. [다양한 유형의 분할을 살펴봅니다](#types-of-segmentation).
2. [시맨틱 분할의 처음부터 끝까지 전체 파인튜닝 예제를 진행합니다](#fine-tuning-a-model-for-segmentation).

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```py
# uncomment to install the necessary libraries
!pip install -q datasets transformers evaluate accelerate trackio
```

모델을 업로드하고 커뮤니티와 공유할 수 있도록 Hugging Face 계정에 로그인하는 것이 좋습니다. 메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

## 분할 유형

시맨틱 분할은 이미지의 모든 픽셀 하나하나에 레이블이나 클래스를 할당합니다. 시맨틱 분할 모델의 출력을 살펴보겠습니다. 이미지에서 만나는 객체의 모든 인스턴스에 같은 클래스를 할당합니다. 예를 들어 모든 고양이는 "cat-1", "cat-2"가 아니라 "cat"으로 레이블이 지정됩니다.
transformers의 이미지 분할 파이프라인을 사용하면 시맨틱 분할 모델로 빠르게 추론할 수 있습니다. 예제 이미지를 살펴보겠습니다.

```python
from transformers import pipeline
from PIL import Image
import requests

url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/segmentation_input.jpg"
image = Image.open(requests.get(url, stream=True).raw)
image
```


![Segmentation Input](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/segmentation_input.jpg)


[nvidia/segformer-b1-finetuned-cityscapes-1024-1024](https://huggingface.co/nvidia/segformer-b1-finetuned-cityscapes-1024-1024)를 사용합니다.

```python
semantic_segmentation = pipeline("image-segmentation", "nvidia/segformer-b1-finetuned-cityscapes-1024-1024")
results = semantic_segmentation(image)
results
```

분할 파이프라인의 출력에는 예측한 모든 클래스의 마스크가 있습니다.

```bash
[{'score': None,
  'label': 'road',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'sidewalk',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'building',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'wall',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'pole',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'traffic sign',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'vegetation',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'terrain',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'sky',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': None,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>}]
```

car 클래스의 마스크를 살펴보면 모든 자동차가 같은 마스크로 분류되었음을 알 수 있습니다.

```python
results[-1]["mask"]
```


![Semantic Segmentation Output](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/semantic_segmentation_output.png)


인스턴스 분할의 목표는 모든 픽셀을 분류하는 것이 아니라 주어진 이미지에서 **객체의 모든 인스턴스**에 대한 마스크를 예측하는 것입니다. 객체 탐지와 매우 비슷하게 동작하는데, 인스턴스마다 경계 상자가 있는 대신 분할 마스크가 있습니다. 여기서는 [facebook/mask2former-swin-large-cityscapes-instance](https://huggingface.co/facebook/mask2former-swin-large-cityscapes-instance)를 사용합니다.

```python
instance_segmentation = pipeline("image-segmentation", "facebook/mask2former-swin-large-cityscapes-instance")
results = instance_segmentation(image)
results
```

아래에서 볼 수 있듯이 여러 대의 자동차가 분류되어 있으며, car 인스턴스와 person 인스턴스에 속한 픽셀 외의 픽셀은 분류되지 않습니다.

```bash
[{'score': 0.999944,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999945,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999652,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.903529,
  'label': 'person',
  'mask': <PIL.Image.Image image mode=L size=612x415>}]
```

아래에서 자동차 마스크 중 하나를 확인합니다.

```python
results[2]["mask"]
```


![Semantic Segmentation Output](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/instance_segmentation_output.png)


파놉틱 분할은 시맨틱 분할과 인스턴스 분할을 결합한 것으로, 모든 픽셀을 클래스와 그 클래스의 인스턴스로 분류하며 한 클래스의 인스턴스마다 마스크가 여러 개 있습니다. 여기서는 [facebook/mask2former-swin-large-cityscapes-panoptic](https://huggingface.co/facebook/mask2former-swin-large-cityscapes-panoptic)을 사용할 수 있습니다.

```python
panoptic_segmentation = pipeline("image-segmentation", "facebook/mask2former-swin-large-cityscapes-panoptic")
results = panoptic_segmentation(image)
results
```

아래에서 볼 수 있듯이 클래스가 더 많습니다. 나중에 모든 픽셀이 클래스 중 하나로 분류되었음을 그림으로 보여 드리겠습니다.

```bash
[{'score': 0.999981,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999958,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.99997,
  'label': 'vegetation',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999575,
  'label': 'pole',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999958,
  'label': 'building',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999634,
  'label': 'road',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.996092,
  'label': 'sidewalk',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.999221,
  'label': 'car',
  'mask': <PIL.Image.Image image mode=L size=612x415>},
 {'score': 0.99987,
  'label': 'sky',
  'mask': <PIL.Image.Image image mode=L size=612x415>}]
```

모든 분할 유형을 나란히 비교해 보겠습니다.


![Segmentation Maps Compared](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/segmentation-comparison.png)


모든 분할 유형을 살펴보았으니, 이제 시맨틱 분할을 위한 모델 파인튜닝을 자세히 알아보겠습니다.

시맨틱 분할의 일반적인 실제 응용으로는 보행자와 중요한 교통 정보를 식별하도록 자율 주행 자동차를 학습시키는 일, 의료 영상에서 세포와 이상을 식별하는 일, 위성 영상으로 환경 변화를 모니터링하는 일 등이 있습니다.

## 분할을 위한 모델 파인튜닝하기

이제 다음을 수행합니다.

1. [SceneParse150](https://huggingface.co/datasets/merve/scene_parse_150) 데이터세트로 [SegFormer](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/segformer#segformer)를 파인튜닝합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/image-segmentation)를 확인하는 것이 좋습니다


### SceneParse150 데이터세트 불러오기

먼저 🤗 Datasets 라이브러리에서 SceneParse150 데이터세트의 더 작은 하위 집합을 불러옵니다. 이렇게 하면 전체 데이터세트로 학습하는 데 더 많은 시간을 쓰기 전에 실험하면서 모든 것이 잘 동작하는지 확인할 수 있습니다.

```py
>>> from datasets import load_dataset

>>> ds = load_dataset("merve/scene_parse_150", split="train[:50]")
```

`train_test_split` 메서드로 데이터세트의 `train` 분할을 학습 세트와 테스트 세트로 나눕니다.

```py
>>> ds = ds.train_test_split(test_size=0.2)
>>> train_ds = ds["train"]
>>> test_ds = ds["test"]
```

그런 다음 예를 하나 살펴봅니다.

```py
>>> train_ds[0]
{'image': <PIL.JpegImagePlugin.JpegImageFile image mode=RGB size=512x683 at 0x7F9B0C201F90>,
 'annotation': <PIL.PngImagePlugin.PngImageFile image mode=L size=512x683 at 0x7F9B0C201DD0>,
 'scene_category': 368}

# view the image
>>> train_ds[0]["image"]
```

- `image`: 장면의 PIL 이미지.
- `annotation`: 분할 맵의 PIL 이미지이며, 모델의 타깃이기도 합니다.
- `scene_category`: "kitchen"이나 "office"처럼 이미지 장면을 설명하는 범주 ID. 이 가이드에서는 둘 다 PIL 이미지인 `image`와 `annotation`만 필요합니다.

나중에 모델을 설정할 때 유용한, 레이블 ID를 레이블 클래스에 매핑하는 딕셔너리도 만들어야 합니다. Hub에서 매핑을 내려받아 `id2label`과 `label2id` 딕셔너리를 만드세요.

```py
>>> import json
>>> from pathlib import Path
>>> from huggingface_hub import hf_hub_download

>>> repo_id = "huggingface/label-files"
>>> filename = "ade20k-id2label.json"
>>> id2label = json.loads(Path(hf_hub_download(repo_id, filename, repo_type="dataset")).read_text())
>>> id2label = {int(k): v for k, v in id2label.items()}
>>> label2id = {v: k for k, v in id2label.items()}
>>> num_labels = len(id2label)
```

### 전처리

다음 단계로 모델에 맞게 이미지와 주석을 준비할 SegFormer 이미지 프로세서를 불러옵니다. 이 데이터세트를 포함한 일부 데이터세트는 0번 인덱스를 배경 클래스로 사용합니다. 하지만 배경 클래스는 실제로 150개 클래스에 포함되지 않으므로, `do_reduce_labels=True`로 설정해 모든 레이블에서 1을 빼야 합니다. 0번 인덱스는 SegFormer의 손실 함수가 무시하도록 `255`로 대체됩니다.

```py
>>> from transformers import AutoImageProcessor

>>> checkpoint = "nvidia/mit-b0"
>>> image_processor = AutoImageProcessor.from_pretrained(checkpoint, do_reduce_labels=True)
```

모델이 과적합에 더 강해지도록 이미지 데이터세트에 데이터 증강을 적용하는 것이 일반적입니다. 이 가이드에서는 [torchvision](https://pytorch.org/vision/stable/index.html)의 [`ColorJitter`](https://pytorch.org/vision/stable/generated/torchvision.transforms.ColorJitter.html) 함수를 사용해 이미지의 색상 속성을 무작위로 바꾸지만, 원하는 이미지 라이브러리를 사용해도 됩니다.

```py
>>> from torchvision.transforms import ColorJitter

>>> jitter = ColorJitter(brightness=0.25, contrast=0.25, saturation=0.25, hue=0.1)
```

이제 모델에 맞게 이미지와 주석을 준비하는 두 개의 전처리 함수를 만듭니다. 이 함수들은 이미지를 `pixel_values`로, 주석을 `labels`로 변환합니다. 학습 세트에서는 이미지를 이미지 프로세서에 제공하기 전에 `jitter`를 적용합니다. 테스트 중에는 데이터 증강을 적용하지 않으므로, 테스트 세트에서는 이미지 프로세서가 `images`를 자르고 정규화하고 `labels`는 자르기만 합니다.

```py
>>> def train_transforms(example_batch):
...     images = [jitter(x) for x in example_batch["image"]]
...     labels = [x for x in example_batch["annotation"]]
...     inputs = image_processor(images, labels)
...     return inputs


>>> def val_transforms(example_batch):
...     images = [x for x in example_batch["image"]]
...     labels = [x for x in example_batch["annotation"]]
...     inputs = image_processor(images, labels)
...     return inputs
```

전체 데이터세트에 `jitter`를 적용하려면 🤗 Datasets의 `set_transform` 함수를 사용하세요. 변환이 즉석에서 적용되므로 더 빠르고 디스크 공간을 덜 차지합니다.

```py
>>> train_ds.set_transform(train_transforms)
>>> test_ds.set_transform(val_transforms)
```

### 평가

학습 중에 지표를 포함하면 모델의 성능을 평가하는 데 도움이 되는 경우가 많습니다. 🤗 [Evaluate](https://huggingface.co/docs/evaluate/index) 라이브러리로 평가 방법을 빠르게 불러올 수 있습니다. 이 작업에서는 [평균 IoU(mean Intersection over Union)](https://huggingface.co/spaces/evaluate-metric/accuracy) 지표를 불러옵니다(지표를 불러오고 계산하는 방법에 관한 자세한 내용은 🤗 Evaluate [빠른 둘러보기](https://huggingface.co/docs/evaluate/a_quick_tour) 참고).

```py
>>> import evaluate

>>> metric = evaluate.load("mean_iou")
```

그런 다음 지표를 `compute`하는 함수를 만듭니다. `compute`를 호출하기 전에 먼저 예측을 로짓으로 변환한 다음 레이블의 크기에 맞게 형상을 바꾸어야 합니다.

```py
>>> import numpy as np
>>> import torch
>>> from torch import nn

>>> def compute_metrics(eval_pred):
...     with torch.no_grad():
...         logits, labels = eval_pred
...         logits_tensor = torch.from_numpy(logits)
...         logits_tensor = nn.functional.interpolate(
...             logits_tensor,
...             size=labels.shape[-2:],
...             mode="bilinear",
...             align_corners=False,
...         ).argmax(dim=1)

...         pred_labels = logits_tensor.detach().cpu().numpy()
...         metrics = metric.compute(
...             predictions=pred_labels,
...             references=labels,
...             num_labels=num_labels,
...             ignore_index=255,
...             reduce_labels=False,
...         )
...         for key, value in metrics.items():
...             if isinstance(value, np.ndarray):
...                 metrics[key] = value.tolist()
...         return metrics
```

이제 `compute_metrics` 함수가 준비되었으며, 학습을 설정할 때 다시 사용합니다.

### 학습

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)로 모델을 파인튜닝하는 데 익숙하지 않다면 [여기](../training.md)의 기본 튜토리얼을 살펴보세요!


이제 모델 학습을 시작할 준비가 되었습니다! [`AutoModelForSemanticSegmentation`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForSemanticSegmentation)으로 SegFormer를 불러오고, 레이블 ID와 레이블 클래스 사이의 매핑을 모델에 전달합니다.

```py
>>> from transformers import AutoModelForSemanticSegmentation, TrainingArguments, Trainer

>>> model = AutoModelForSemanticSegmentation.from_pretrained(checkpoint, id2label=id2label, label2id=label2id)
```

이제 세 단계만 남았습니다.

1. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다. 사용하지 않는 열을 제거하면 `image` 열이 삭제되므로 제거하지 않는 것이 중요합니다. `image` 열이 없으면 `pixel_values`를 만들 수 없습니다. 이 동작을 막으려면 `remove_unused_columns=False`로 설정하세요! 그 밖의 필수 매개변수는 모델을 저장할 위치를 지정하는 `output_dir`뿐입니다. `push_to_hub=True`로 설정하면 이 모델을 Hub로 푸시합니다(모델을 업로드하려면 Hugging Face에 로그인해야 합니다). 각 에포크가 끝날 때마다 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 IoU 지표를 평가하고 학습 체크포인트를 저장합니다.
2. 모델, 데이터세트, 토크나이저, 데이터 콜레이터, `compute_metrics` 함수와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
3. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

```py
>>> training_args = TrainingArguments(
...     output_dir="segformer-b0-scene-parse-150",
...     learning_rate=6e-5,
...     num_train_epochs=50,
...     per_device_train_batch_size=2,
...     per_device_eval_batch_size=2,
...     save_total_limit=3,
...     eval_strategy="steps",
...     save_strategy="steps",
...     save_steps=20,
...     eval_steps=20,
...     logging_steps=1,
...     report_to="trackio",
...     run_name="scene-parse-150",
...     eval_accumulation_steps=5,
...     remove_unused_columns=False,
...     push_to_hub=True,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=train_ds,
...     eval_dataset=test_ds,
...     compute_metrics=compute_metrics,
... )

>>> trainer.train()
```

학습이 끝나면 누구나 모델을 사용할 수 있도록 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드로 Hub에 모델을 공유하세요.

```py
>>> trainer.push_to_hub()
```

### 추론

좋습니다. 이제 모델을 파인튜닝했으니 추론에 사용할 수 있습니다!

데이터세트를 다시 불러오고 추론할 이미지를 불러옵니다.

```py
>>> from datasets import load_dataset

>>> ds = load_dataset("merve/scene_parse_150", split="train[:50]")
>>> ds = ds.train_test_split(test_size=0.2)
>>> test_ds = ds["test"]
>>> image = ds["test"][0]["image"]
>>> image
```


![Image of bedroom](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/semantic-seg-image.png)


이제 파이프라인 없이 추론하는 방법을 살펴보겠습니다. 이미지 프로세서로 이미지를 처리하고 `pixel_values`를 GPU에 올립니다.

```py
>>> from accelerate import Accelerator
>>> device = Accelerator().device
>>> encoding = image_processor(image, return_tensors="pt")
>>> pixel_values = encoding.pixel_values.to(device)
```

입력을 모델에 전달하고 `logits`를 반환합니다.

```py
>>> outputs = model(pixel_values=pixel_values)
>>> logits = outputs.logits.cpu()
```

다음으로 로짓을 원래 이미지 크기로 다시 조정합니다.

```py
>>> upsampled_logits = nn.functional.interpolate(
...     logits,
...     size=image.size[::-1],
...     mode="bilinear",
...     align_corners=False,
... )

>>> pred_seg = upsampled_logits.argmax(dim=1)[0]
```

결과를 시각화하려면 각 클래스를 RGB 값에 매핑하는 [데이터세트 색상 팔레트](https://github.com/tensorflow/models/blob/3f1ca33afe3c1631b733ea7e40c294273b9e406d/research/deeplab/utils/get_dataset_colormap.py#L51)를 `ade_palette()`로 불러옵니다.

```py
def ade_palette():
  return np.asarray([
      [0, 0, 0],
      [120, 120, 120],
      [180, 120, 120],
      [6, 230, 230],
      [80, 50, 50],
      [4, 200, 3],
      [120, 120, 80],
      [140, 140, 140],
      [204, 5, 255],
      [230, 230, 230],
      [4, 250, 7],
      [224, 5, 255],
      [235, 255, 7],
      [150, 5, 61],
      [120, 120, 70],
      [8, 255, 51],
      [255, 6, 82],
      [143, 255, 140],
      [204, 255, 4],
      [255, 51, 7],
      [204, 70, 3],
      [0, 102, 200],
      [61, 230, 250],
      [255, 6, 51],
      [11, 102, 255],
      [255, 7, 71],
      [255, 9, 224],
      [9, 7, 230],
      [220, 220, 220],
      [255, 9, 92],
      [112, 9, 255],
      [8, 255, 214],
      [7, 255, 224],
      [255, 184, 6],
      [10, 255, 71],
      [255, 41, 10],
      [7, 255, 255],
      [224, 255, 8],
      [102, 8, 255],
      [255, 61, 6],
      [255, 194, 7],
      [255, 122, 8],
      [0, 255, 20],
      [255, 8, 41],
      [255, 5, 153],
      [6, 51, 255],
      [235, 12, 255],
      [160, 150, 20],
      [0, 163, 255],
      [140, 140, 140],
      [250, 10, 15],
      [20, 255, 0],
      [31, 255, 0],
      [255, 31, 0],
      [255, 224, 0],
      [153, 255, 0],
      [0, 0, 255],
      [255, 71, 0],
      [0, 235, 255],
      [0, 173, 255],
      [31, 0, 255],
      [11, 200, 200],
      [255, 82, 0],
      [0, 255, 245],
      [0, 61, 255],
      [0, 255, 112],
      [0, 255, 133],
      [255, 0, 0],
      [255, 163, 0],
      [255, 102, 0],
      [194, 255, 0],
      [0, 143, 255],
      [51, 255, 0],
      [0, 82, 255],
      [0, 255, 41],
      [0, 255, 173],
      [10, 0, 255],
      [173, 255, 0],
      [0, 255, 153],
      [255, 92, 0],
      [255, 0, 255],
      [255, 0, 245],
      [255, 0, 102],
      [255, 173, 0],
      [255, 0, 20],
      [255, 184, 184],
      [0, 31, 255],
      [0, 255, 61],
      [0, 71, 255],
      [255, 0, 204],
      [0, 255, 194],
      [0, 255, 82],
      [0, 10, 255],
      [0, 112, 255],
      [51, 0, 255],
      [0, 194, 255],
      [0, 122, 255],
      [0, 255, 163],
      [255, 153, 0],
      [0, 255, 10],
      [255, 112, 0],
      [143, 255, 0],
      [82, 0, 255],
      [163, 255, 0],
      [255, 235, 0],
      [8, 184, 170],
      [133, 0, 255],
      [0, 255, 92],
      [184, 0, 255],
      [255, 0, 31],
      [0, 184, 255],
      [0, 214, 255],
      [255, 0, 112],
      [92, 255, 0],
      [0, 224, 255],
      [112, 224, 255],
      [70, 184, 160],
      [163, 0, 255],
      [153, 0, 255],
      [71, 255, 0],
      [255, 0, 163],
      [255, 204, 0],
      [255, 0, 143],
      [0, 255, 235],
      [133, 255, 0],
      [255, 0, 235],
      [245, 0, 255],
      [255, 0, 122],
      [255, 245, 0],
      [10, 190, 212],
      [214, 255, 0],
      [0, 204, 255],
      [20, 0, 255],
      [255, 255, 0],
      [0, 153, 255],
      [0, 41, 255],
      [0, 255, 204],
      [41, 0, 255],
      [41, 255, 0],
      [173, 0, 255],
      [0, 245, 255],
      [71, 0, 255],
      [122, 0, 255],
      [0, 255, 184],
      [0, 92, 255],
      [184, 255, 0],
      [0, 133, 255],
      [255, 214, 0],
      [25, 194, 194],
      [102, 255, 0],
      [92, 0, 255],
  ])
```

그런 다음 이미지와 예측한 분할 맵을 결합해 그릴 수 있습니다.

```py
>>> import matplotlib.pyplot as plt
>>> import numpy as np

>>> color_seg = np.zeros((pred_seg.shape[0], pred_seg.shape[1], 3), dtype=np.uint8)
>>> palette = np.array(ade_palette())
>>> for label, color in enumerate(palette):
...     color_seg[pred_seg == label, :] = color
>>> color_seg = color_seg[..., ::-1]  # convert to BGR

>>> img = np.array(image) * 0.5 + color_seg * 0.5  # plot the image with the segmentation map
>>> img = img.astype(np.uint8)

>>> plt.figure(figsize=(15, 10))
>>> plt.imshow(img)
>>> plt.show()
```


![Image of bedroom overlaid with segmentation map](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/semantic-seg-preds.png)
