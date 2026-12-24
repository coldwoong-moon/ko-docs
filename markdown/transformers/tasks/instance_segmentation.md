<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/instance_segmentation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 인스턴스 분할

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/instance_segmentation.ipynb)

인스턴스 분할은 이미지에서 객체를 탐지하고 각 객체를 픽셀 수준에서 분할하는 컴퓨터 비전 작업입니다. 경계 상자를 출력하는 객체 탐지와 달리, 인스턴스 분할은 탐지한 모든 객체에 대해 정밀한 마스크를 만들어 객체가 겹쳐 있어도 개별 인스턴스를 구별할 수 있게 합니다.

이 가이드에서는 다음을 수행하는 방법을 알아봅니다.

1. Hugging Face Hub에서 인스턴스 분할 데이터세트를 불러옵니다.
2. Transformers [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 사용해 트랜스포머 기반 인스턴스 분할 모델인 [RF-DETR-Seg](https://huggingface.co/Roboflow/rf-detr-seg-medium)를 파인튜닝합니다.
3. 평균 IoU로 모델을 평가합니다.
4. 추론을 실행하고 예측을 시각화합니다.

건물 인스턴스 마스크 주석이 달린 위성 이미지 약 9,600장이 있는 [satellite-building-segmentation](https://huggingface.co/datasets/merve/satellite-building-segmentation) 데이터세트를 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/image-segmentation)를 확인하는 것이 좋습니다.


시작하기 전에 필요한 라이브러리를 모두 설치하세요.

```bash
pip install -Uq "transformers>=5.9" datasets torchvision
```

모델을 커뮤니티와 공유하는 것이 좋습니다. 학습이 끝났을 때 Hub에 업로드할 수 있도록 Hugging Face 계정에 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()  # doctest: +SKIP
```

## 데이터세트 불러오기

[satellite-building-segmentation](https://huggingface.co/datasets/merve/satellite-building-segmentation) 데이터세트는 네이티브 Hugging Face Datasets 형식이므로 `load_dataset`으로 직접 불러오면 됩니다. 각 행에는 다음이 있습니다.

- `image`: 위성 이미지(PIL)
- `image_id`: 이미지의 고유 식별자
- `width` / `height`: 이미지 크기
- `objects`: `id`, `category`, `bbox`, `area`, `segmentation`(다각형 좌표), `iscrowd`가 있는 인스턴스별 주석의 딕셔너리

```py
>>> from datasets import load_dataset

>>> MODEL_ID = "Roboflow/rf-detr-seg-medium"
>>> DATASET_ID = "merve/satellite-building-segmentation"

>>> ds = load_dataset(DATASET_ID)
>>> train_ds = ds["train"]
>>> valid_ds = ds["validation"]
>>> print(f"Train: {len(train_ds)} images, Valid: {len(valid_ds)} images")
Train: 6764 images, Valid: 1934 images

```

예 하나를 살펴봅니다. 각 레코드에는 `image`, `image_id`, 그리고 인스턴스별 주석이 담긴 `objects` 딕셔너리가 있습니다. 각 인스턴스에는 `[x, y, width, height]` 형식의 `bbox`와 다각형 좌표가 있는 `segmentation` 필드가 있습니다.

```py
>>> sample = train_ds[0]
>>> print(f"Image ID: {sample['image_id']}")
Image ID: 0
>>> print(f"Image size: {sample['image'].size}")
Image size: (512, 512)
>>> print(f"Number of instances: {len(sample['objects']['id'])}")
Number of instances: 7
>>> print(f"\nObjects keys: {list(sample['objects'].keys())}")
<BLANKLINE>
Objects keys: ['id', 'area', 'bbox', 'segmentation', 'category', 'iscrowd']
>>> print(f"First bbox: {sample['objects']['bbox'][0]}")
First bbox: [80.0, 0.0, 51.0, 51.5]
>>> print(f"First category: {sample['objects']['category'][0]}")
First category: 0

```

예를 정답 마스크와 함께 시각화합니다.

```py
>>> import numpy as np
>>> import matplotlib.pyplot as plt
>>> from PIL import Image, ImageDraw

>>> sample = train_ds[0]
>>> image = sample["image"].convert("RGB")

>>> fig, axes = plt.subplots(1, 2, figsize=(14, 6))
>>> _ = axes[0].imshow(image)
>>> _ = axes[0].set_title("Original image")
>>> _ = axes[0].axis("off")

>>> overlay = image.copy()
>>> draw = ImageDraw.Draw(overlay, "RGBA")
>>> objects = sample["objects"]
>>> for seg in objects["segmentation"]:
...     for poly in seg:
...         coords = list(zip(poly[0::2], poly[1::2]))
...         color = tuple(np.random.randint(50, 255, 3)) + (100,)
...         draw.polygon(coords, fill=color, outline="red")

>>> _ = axes[1].imshow(overlay)
>>> _ = axes[1].set_title(f"Ground truth ({len(objects['id'])} buildings)")
>>> _ = axes[1].axis("off")
>>> plt.tight_layout()
>>> plt.show()
```

![Dataset Sample](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/satellite-dataset.png)

## 모델과 이미지 프로세서 불러오기

[`AutoImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor)와 [`AutoModelForInstanceSegmentation`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForInstanceSegmentation)을 사용해 RF-DETR-Seg 모델을 불러옵니다. 모델을 불러올 때 `id2label`과 `label2id` 매핑을 전달해 단일 "building" 클래스에 맞게 분류 헤드를 설정하세요. 사전 학습된 모델은 COCO(91개 클래스)로 학습되었으므로, `ignore_mismatched_sizes=True`로 설정해 올바른 출력 수로 분류 헤드를 다시 초기화합니다.

이미지 프로세서는 모든 전처리를 처리합니다. 종횡비를 유지하면서 이미지 크기를 조정하고, ImageNet 통계로 정규화하고, 균일한 크기로 패딩합니다. 그리고 인스턴스 분할에 결정적으로 중요한 작업으로, 다각형 주석을 이진 마스크로 변환하고, 그 마스크의 크기를 조정하고, 경계 상자를 모델이 기대하는 `[0, 1]` 범위의 `[cx, cy, w, h]` 형식으로 정규화합니다.

```py
>>> from transformers import AutoImageProcessor, AutoModelForInstanceSegmentation

>>> id2label = {0: "building"}
>>> label2id = {"building": 0}

>>> image_processor = AutoImageProcessor.from_pretrained(MODEL_ID)
>>> model = AutoModelForInstanceSegmentation.from_pretrained(
...     MODEL_ID,
...     id2label=id2label,
...     label2id=label2id,
...     ignore_mismatched_sizes=True,
... )
```

## 데이터 전처리하기

모델을 파인튜닝하려면 모델이 기대하는 형식에 맞게 데이터를 전처리해야 합니다. `return_segmentation_masks=True`로 이미지와 COCO 형식 주석을 전달하면 `RfDetrImageProcessor`가 힘든 일을 모두 처리합니다.

1. 다각형 분할을 이진 마스크로 래스터화합니다
2. 이미지, 경계 상자, 마스크의 크기를 모델의 입력 크기로 조정합니다
3. ImageNet 평균/표준 편차로 픽셀 값을 정규화합니다
4. 경계 상자를 `[x, y, w, h]`에서 정규화된 `[cx, cy, w, h]`로 변환합니다
5. 이미지를 균일한 크기로 패딩하고 `pixel_mask`를 만듭니다

이 변환은 데이터세트의 `objects` 열에서 이미지 프로세서가 기대하는 COCO 방식 주석 딕셔너리를 다시 구성합니다.

`with_transform`을 사용해 전처리를 지연 적용(샘플을 불러올 때 즉석에서 적용)하면 처리된 전체 데이터세트를 메모리에 저장하지 않아도 됩니다.

```py
>>> from functools import partial
>>> from typing import Any


>>> def transform_batch(examples: dict[str, Any], image_processor) -> dict[str, Any]:
...     """Convert HF dataset rows into COCO-style dicts and pass to the processor."""
...     images, targets = [], []
...     for image, img_id, objects in zip(
...         examples["image"], examples["image_id"], examples["objects"]
...     ):
...         if not objects["id"]:
...             continue
...         annotations = [
...             {
...                 "id": ann_id,
...                 "image_id": img_id,
...                 "category_id": cat,
...                 "bbox": bbox,
...                 "area": area,
...                 "segmentation": seg,
...                 "iscrowd": crowd,
...             }
...             for ann_id, cat, bbox, area, seg, crowd in zip(
...                 objects["id"],
...                 objects["category"],
...                 objects["bbox"],
...                 objects["area"],
...                 objects["segmentation"],
...                 objects["iscrowd"],
...             )
...         ]
...         images.append(image.convert("RGB"))
...         targets.append({"image_id": img_id, "annotations": annotations})
...
...     if not images:
...         return {}
...     return image_processor(
...         images=images, annotations=targets, return_segmentation_masks=True, return_tensors="pt"
...     )


>>> transform = partial(transform_batch, image_processor=image_processor)
>>> train_ds = train_ds.shuffle(seed=42).with_transform(transform)
>>> valid_ds = valid_ds.with_transform(transform)
```

전처리된 예를 확인합니다. `pixel_values`(정규화된 이미지 텐서), `pixel_mask`(실제 픽셀과 패딩을 구분), `labels`(`class_labels`, 정규화된 중심 형식의 `boxes`, 이진 `masks`가 있는 딕셔너리)가 있습니다.

```py
>>> example = train_ds[0]
>>> print(f"pixel_values shape: {example['pixel_values'].shape}")
pixel_values shape: torch.Size([3, 432, 432])
>>> print(f"pixel_mask shape: {example['pixel_mask'].shape}")
pixel_mask shape: torch.Size([432, 432])
>>> print(f"labels keys: {list(example['labels'].keys())}")
labels keys: ['size', 'image_id', 'class_labels', 'boxes', 'area', 'iscrowd', 'orig_size', 'masks']
>>> print(f"  class_labels: {example['labels']['class_labels']}")
  class_labels: tensor([0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0,
        0, 0])
>>> print(f"  boxes shape: {example['labels']['boxes'].shape}")
  boxes shape: torch.Size([26, 4])
>>> print(f"  masks shape: {example['labels']['masks'].shape}")
  masks shape: torch.Size([26, 432, 432])

```

## 데이터 콜레이터

이미지마다 객체 인스턴스의 수가 다르므로 레이블은 길이가 가변적인 딕셔너리이며 하나의 텐서로 쌓을 수 없습니다. `pixel_values`와 `pixel_mask`는 평소처럼 쌓고 `labels`는 이미지별 딕셔너리의 리스트로 유지하는 사용자 지정 콜레이트 함수를 정의하세요.

```py
>>> import torch


>>> def collate_fn(batch: list[dict[str, Any]]) -> dict[str, Any]:
...     out = {
...         "pixel_values": torch.stack([x["pixel_values"] for x in batch]),
...         "labels": [x["labels"] for x in batch],
...     }
...     if "pixel_mask" in batch[0]:
...         out["pixel_mask"] = torch.stack([x["pixel_mask"] for x in batch])
...     return out
```

## 평가 지표 정의하기

학습 중에 분할 품질을 추적하기 위해 평가 에포크마다 *합집합 기반 평균 IoU*를 계산합니다. 각 이미지에 대해 다음을 수행합니다.

1. 예측한 모든 인스턴스 마스크를 하나의 이진 "건물" 맵으로 병합합니다(각 쿼리의 마스크 로짓을 `sigmoid > 0.5`로 이진화)
2. 모든 정답 인스턴스 마스크를 하나의 이진 맵으로 병합합니다
3. 두 맵 사이의 IoU(Intersection-over-Union)를 계산합니다

RF-DETR-Seg의 쿼리 마스크는 클래스 점수 임계값으로 걸러지지 않으므로, 이 지표는 클래스 점수를 무시하고 쿼리별 마스크 로짓의 합집합을 직접 구합니다. 매칭되지 않은 쿼리는 거의 비어 있는 마스크를 만들므로 합집합을 오염시키지 않습니다.

이렇게 하면 "모델이 건물을 얼마나 잘 덮는가"를 나타내는 이미지별 지표가 나오며, 이를 전체 검증 세트에 걸쳐 평균합니다.

!!! tip

    인스턴스 분할 벤치마크(예: COCO)는 보통 마스크 mAP(mean average precision)를 보고합니다. 이 지표는 여러 IoU 임계값에 걸쳐 예측한 각 인스턴스 마스크를 정답과 비교해 점수를 매기므로, 개별 객체를 올바르게 분리하면 높은 점수를 줍니다. 여기서 사용하는 합집합 기반 평균 IoU는 더 간단하고 빠른 대용 지표입니다. 인스턴스별 품질이 아니라 전체 픽셀 커버리지를 측정하므로 학습 중에 진행 상황을 추적하기에 편리합니다. 인스턴스를 고려한 표준 평가를 하려면 대신 `torchmetrics`의 [`MeanAveragePrecision(iou_type="segm")`](https://lightning.ai/docs/torchmetrics/stable/detection/mean_average_precision.html) 등으로 마스크 mAP를 계산하세요.


트레이너를 서브클래싱하는 대신 이를 `compute_metrics` 함수로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달하세요. `eval_do_concat_batches=False`(아래 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 설정)이면 표준 평가 패스에서 나온 예측과 레이블이 배치별 출력의 리스트로 `compute_metrics`에 전달되므로, 지표가 그 예측을 재사용하고 검증 세트에 대한 두 번째 순전파가 필요하지 않습니다. 모델 출력 튜플에서 인덱스 `3`에 `pred_masks`가 있습니다.

```py
>>> import torch.nn.functional as F


>>> @torch.no_grad()
... def compute_mean_iou(pred_masks, gt_masks, target_size):
...     """Union-based IoU: merge all instances per image, then compute IoU."""
...     pred_masks = F.interpolate(pred_masks[None], size=target_size, mode="bilinear", align_corners=False)[0]
...     pred_union = (pred_masks.sigmoid() > 0.5).any(dim=0)
...
...     gt_union = gt_masks.any(dim=0).bool()
...
...     intersection = (pred_union & gt_union).sum().float()
...     union = (pred_union | gt_union).sum().float()
...     return (intersection / union.clamp(min=1)).item()


>>> @torch.no_grad()
... def compute_metrics(evaluation_results):
...     predictions, targets = evaluation_results.predictions, evaluation_results.label_ids
...     ious = []
...     for pred_batch, target_batch in zip(predictions, targets):
...         batch_masks = pred_batch[3]
...         for i, gt_label in enumerate(target_batch):
...             gt_masks = torch.as_tensor(gt_label["masks"])
...             if gt_masks.numel() == 0:
...                 continue
...             target_size = gt_masks.shape[-2:]
...             pred_masks = torch.as_tensor(batch_masks[i])
...             ious.append(compute_mean_iou(pred_masks, gt_masks, target_size))
...
...     mean_iou = sum(ious) / len(ious) if ious else 0.0
...     return {"mean_iou": mean_iou}
```

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 반환된 키 앞에 자동으로 `eval_`을 붙이므로, 아래에서 체크포인트를 선택하는 데 사용하는 `eval_mean_iou` 지표가 만들어집니다.

## 학습하기

데이터, 모델, 지표가 준비되었으니 학습을 설정합니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 관한 몇 가지 중요한 참고 사항은 다음과 같습니다.

- `remove_unused_columns=False`: 기본 동작은 변환이 실행되기 전에 열을 제거하므로 필요합니다.
- `eval_do_concat_batches=False`: 인스턴스 분할 레이블은 길이가 가변적인 딕셔너리이므로 여러 배치에 걸쳐 연결할 수 없습니다. 이렇게 하면 예측도 배치별로 묶여 유지되므로 `compute_metrics`가 예측을 해당 레이블과 짝지을 수 있습니다.
- `metric_for_best_model="eval_mean_iou"`: 손실만이 아니라 분할 품질로 최상의 체크포인트를 선택합니다.
- `fp16=True`: 혼합 정밀도 학습은 최신 GPU에서 학습 속도를 크게 높입니다.

```py
>>> from transformers import Trainer, TrainingArguments

>>> training_args = TrainingArguments(
...     output_dir="rf-detr-seg-satellite-buildings",
...     num_train_epochs=10,
...     per_device_train_batch_size=16,
...     per_device_eval_batch_size=16,
...     learning_rate=1e-4,
...     weight_decay=1e-4,
...     lr_scheduler_type="cosine",
...     warmup_steps=0.1,
...     fp16=True,
...     dataloader_num_workers=4,
...     eval_strategy="epoch",
...     save_strategy="epoch",
...     save_total_limit=2,
...     load_best_model_at_end=True,
...     metric_for_best_model="eval_mean_iou",
...     greater_is_better=True,
...     remove_unused_columns=False,
...     eval_do_concat_batches=False,
...     push_to_hub=False,
... )

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=train_ds,
...     eval_dataset=valid_ds,
...     processing_class=image_processor,
...     data_collator=collate_fn,
...     compute_metrics=compute_metrics,
... )

>>> trainer.train()  # doctest: +SKIP
```

학습 인수에서 `push_to_hub=True`로 설정하면 학습 체크포인트가 Hugging Face Hub로 푸시됩니다. 학습이 끝나면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드를 호출해 최종 모델도 Hub로 푸시하세요.

```py
>>> trainer.push_to_hub(  # doctest: +SKIP
...     dataset=DATASET_ID,
...     tags=["instance-segmentation", "rf-detr-seg", "vision", "satellite", "building"],
... )
```

## 추론

이제 파인튜닝한 모델이 있으니 새 위성 이미지에 대한 추론에 사용하세요. 워크플로는 다음과 같습니다.

1. 이미지 프로세서로 이미지를 전처리합니다
2. 모델로 순전파를 실행합니다
3. `post_process_instance_segmentation`으로 출력을 후처리해 픽셀 수준 마스크를 얻습니다

후처리 단계는 점수 임계값과 마스크 이진화를 적용해 원시 쿼리 출력(로짓 + 저해상도 마스크)을 전체 해상도의 인스턴스 분할 맵으로 변환합니다.

```py
>>> from datasets import load_dataset

>>> test_ds = load_dataset(DATASET_ID, split="test")
>>> sample = test_ds[0]
>>> image = sample["image"].convert("RGB")

>>> device = next(model.parameters()).device
>>> inputs = image_processor(images=image, return_tensors="pt").to(device)

>>> with torch.no_grad():
...     outputs = model(**inputs)

>>> results = image_processor.post_process_instance_segmentation(
...     outputs, threshold=0.5, target_sizes=[(image.height, image.width)]
... )[0]

>>> print(f"Detected {len(results['segments_info'])} buildings")
Detected 0 buildings
>>> for seg_info in results["segments_info"][:5]:
...     print(f"  Building (score: {seg_info['score']:.3f})")
```

예측을 시각화합니다. 분할 맵은 각 픽셀에 세그먼트 ID를 할당합니다(배경은 -1). 탐지된 각 건물 위에 무작위 색상을 겹쳐 표시합니다.

```py
>>> fig, axes = plt.subplots(1, 2, figsize=(14, 6))

>>> _ = axes[0].imshow(image)
>>> _ = axes[0].set_title("Input satellite image")
>>> _ = axes[0].axis("off")

>>> seg_map = results["segmentation"].cpu().numpy()
>>> overlay = np.array(image).copy()
>>> for seg_info in results["segments_info"]:
...     mask = seg_map == seg_info["id"]
...     color = np.random.randint(0, 255, 3)
...     overlay[mask] = (overlay[mask] * 0.4 + color * 0.6).astype(np.uint8)

>>> _ = axes[1].imshow(overlay)
>>> _ = axes[1].set_title(f"Predicted masks ({len(results['segments_info'])} buildings)")
>>> _ = axes[1].axis("off")
>>> plt.tight_layout()
>>> plt.show()
```

![Fine-tuning Result](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/finetuned-results.png)
