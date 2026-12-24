<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/object_detection | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 객체 탐지

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/object_detection.ipynb)

객체 탐지는 이미지에서 인스턴스(예: 사람, 건물, 자동차)를 탐지하는 컴퓨터 비전 작업입니다. 객체 탐지 모델은 이미지를 입력으로 받아 탐지한 객체의 경계 상자 좌표와 관련 레이블을 출력합니다. 이미지에는 객체가 여러 개 있을 수 있으며 객체마다 자체 경계 상자와 레이블이 있습니다(예: 자동차와 건물). 또한 각 객체는 이미지의 여러 부분에 있을 수 있습니다(예: 이미지에 자동차가 여러 대 있을 수 있음).
이 작업은 자율 주행에서 보행자, 도로 표지판, 신호등 같은 것을 탐지하는 데 흔히 사용됩니다.
그 밖의 응용으로는 이미지에서 객체 수 세기, 이미지 검색 등이 있습니다.

이 가이드에서는 다음을 수행하는 방법을 알아봅니다.

1. [mobile-ui-design](https://huggingface.co/datasets/merve/mobile-ui-design)
    데이터세트로 [RF-DETR](https://huggingface.co/Roboflow/rf-detr-medium)을 파인튜닝해 모바일 앱 스크린샷에서 UI 요소를 탐지합니다.
2. 파인튜닝한 모델을 추론에 사용합니다.

!!! tip

    이 작업과 호환되는 모든 아키텍처와 체크포인트를 보려면 [작업 페이지](https://huggingface.co/tasks/object-detection)를 확인하는 것이 좋습니다


시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install -q datasets transformers accelerate timm trackio torchmetrics pycocotools
```

🤗 Datasets로 Hugging Face Hub에서 데이터세트를 불러오고 🤗 Transformers로 모델을 학습합니다.

모델을 커뮤니티와 공유하는 것이 좋습니다. Hub에 업로드하려면 Hugging Face 계정에 로그인하세요.
메시지가 표시되면 토큰을 입력해 로그인하세요.

```py
>>> from huggingface_hub import notebook_login

>>> notebook_login()
```

전역 상수, 즉 모델 이름과 이미지 크기를 정의합니다. 이 튜토리얼에서는 RF-DETR을 사용하지만 Transformers의 다른 객체 탐지 모델을 선택해도 됩니다.

```py
>>> MODEL_NAME = "Roboflow/rf-detr-medium"
```

## mobile-ui-design 데이터세트 불러오기

[mobile-ui-design 데이터세트](https://huggingface.co/datasets/merve/mobile-ui-design)에는 텍스트, 이미지, 사각형, 그룹 같은 UI 요소를 탐지하기 위한 주석이 있는 모바일 앱 스크린샷이 있습니다.

먼저 데이터세트를 불러오고 범주 레이블을 추출합니다. 데이터세트는 이미 분할되어 있습니다.

```py
>>> from datasets import load_dataset

>>> ds = load_dataset("merve/mobile-ui-design")

>>> CATEGORIES = sorted(set(
...     cat for split in ds.values() for example in split for cat in example["objects"]["category"]
... ))
>>> label2id = {label: i for i, label in enumerate(CATEGORIES)}
>>> id2label = {i: label for label, i in label2id.items()}
>>> print(f"Categories ({len(CATEGORIES)}): {CATEGORIES}")
Categories (4): ['group', 'image', 'rectangle', 'text']
```

데이터세트는 문자열 범주 이름과 COCO 형식 `(x, y, w, h)`의 경계 상자를 사용합니다. 학습하기 전에 범주를 정수 ID로 변환하고, 면적을 계산하고, 퇴화된 경계 상자를 걸러 내세요.

```py
>>> def prepare_example(example, idx):
...     objects = example["objects"]
...     in_bboxes = objects["bbox"]
...     categories = objects["category"]
...     img_w, img_h = example["width"], example["height"]
...     bboxes, cats, areas, ids = [], [], [], []
...     for i, (bbox, cat) in enumerate(zip(in_bboxes, categories)):
...         x, y, w, h = bbox
...         if w <= 0 or h <= 0:
...             continue
...         x = max(0.0, min(x, img_w))
...         y = max(0.0, min(y, img_h))
...         w = min(w, img_w - x)
...         h = min(h, img_h - y)
...         if w <= 0 or h <= 0:
...             continue
...         bboxes.append([x, y, w, h])
...         cats.append(label2id[cat])
...         areas.append(w * h)
...         ids.append(i)
...     return {
...         "image_id": idx, "image": example["image"],
...         "width": example["width"], "height": example["height"],
...         "objects": {"id": ids, "bbox": bboxes, "category": cats, "area": areas},
...     }

>>> ds_prepared = ds["train"].map(prepare_example, with_indices=True, remove_columns=ds["train"].column_names)
>>> ds_prepared = ds_prepared.filter(lambda x: len(x["objects"]["bbox"]) > 0)

>>> split = ds_prepared.train_test_split(test_size=0.15, seed=1337)
>>> train_ds = split["train"]
>>> val_ds = split["test"]
>>> print(f"Train: {len(train_ds)}, Validation: {len(val_ds)}")
Train: 6669, Validation: 1177
```

## 데이터 전처리하기

[`AutoImageProcessor`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoImageProcessor)는 이미지 데이터를 처리해 모델이 학습에 사용할 수 있는 `pixel_values`, `pixel_mask`, `labels`를 만듭니다. 이미지 프로세서는 크기 조정, 패딩, 정규화를 처리합니다. 여기에 더해 일반화 성능을 높이기 위해 선택적으로 무작위 데이터 증강([아래](#data-augmentation) 참고)을 추가할 수 있습니다.

```py
>>> import numpy as np
>>> from functools import partial
>>> from transformers import AutoImageProcessor

>>> image_processor = AutoImageProcessor.from_pretrained(MODEL_NAME)
```

`image_processor`는 COCO 형식 `{'image_id': int, 'annotations': list[Dict]}`의 주석을 기대합니다. 각 예의 주석을 이 형식으로 만들고 나머지는 프로세서가 처리하게 하세요.

```py
>>> def format_image_annotations_as_coco(image_id, categories, areas, bboxes):
...     annotations = []
...     for category, area, bbox in zip(categories, areas, bboxes):
...         annotations.append({
...             "image_id": image_id,
...             "category_id": category,
...             "iscrowd": 0,
...             "area": area,
...             "bbox": list(bbox),
...         })
...     return {"image_id": image_id, "annotations": annotations}

>>> def transform_batch(examples, image_processor):
...     images = []
...     annotations = []
...     for image_id, image, objects in zip(examples["image_id"], examples["image"], examples["objects"]):
...         images.append(np.array(image.convert("RGB")))
...         formatted = format_image_annotations_as_coco(
...             image_id, objects["category"], objects["area"], objects["bbox"]
...         )
...         annotations.append(formatted)
...     result = image_processor(images=images, annotations=annotations, return_tensors="pt")
...     result.pop("pixel_mask", None)
...     return result

>>> transform_fn = partial(transform_batch, image_processor=image_processor)
>>> train_ds = train_ds.with_transform(transform_fn)
>>> val_ds = val_ds.with_transform(transform_fn)
```

### 데이터 증강

위의 변환은 이미지의 크기를 조정하고 정규화하기만 합니다. **학습** 분할에 무작위 증강을 적용하면 보통 일반화 성능이 좋아지지만, 평가가 결정적으로 유지되도록 검증 분할에는 증강을 적용하지 않아야 합니다. 이미지와 경계 상자를 함께 증강하는 [Albumentations](https://albumentations.ai/)를 흔히 사용합니다. 상자가 이미지와 일관되게 변환되도록 `bbox_params`로 파이프라인을 정의한 다음, 증강된 상자에서 면적을 다시 계산하세요.

```py
>>> import albumentations as A

>>> train_augment = A.Compose(
...     [
...         A.Perspective(p=0.1),
...         A.HorizontalFlip(p=0.5),
...         A.RandomBrightnessContrast(p=0.5),
...         A.HueSaturationValue(p=0.1),
...     ],
...     bbox_params=A.BboxParams(format="coco", label_fields=["category"], clip=True, min_area=25),
... )

>>> def augment_and_transform_batch(examples, image_processor, transform):
...     images = []
...     annotations = []
...     for image_id, image, objects in zip(examples["image_id"], examples["image"], examples["objects"]):
...         image = np.array(image.convert("RGB"))
...         output = transform(image=image, bboxes=objects["bbox"], category=objects["category"])
...         images.append(output["image"])
...         areas = [w * h for (_, _, w, h) in output["bboxes"]]
...         formatted = format_image_annotations_as_coco(
...             image_id, output["category"], areas, output["bboxes"]
...         )
...         annotations.append(formatted)
...     result = image_processor(images=images, annotations=annotations, return_tensors="pt")
...     result.pop("pixel_mask", None)
...     return result
```

증강 변환은 학습 분할에만 적용하고, 검증에는 일반 `transform_fn`을 유지합니다.

```py
>>> train_augment_fn = partial(augment_and_transform_batch, image_processor=image_processor, transform=train_augment)
>>> train_ds = train_ds.with_transform(train_augment_fn)
>>> val_ds = val_ds.with_transform(transform_fn)
```

이미지를 배치로 묶는 사용자 지정 `collate_fn`을 만듭니다.

```py
>>> import torch

>>> def collate_fn(batch):
...     data = {}
...     data["pixel_values"] = torch.stack([x["pixel_values"] for x in batch])
...     data["labels"] = [x["labels"] for x in batch]
...     if "pixel_mask" in batch[0]:
...         data["pixel_mask"] = torch.stack([x["pixel_mask"] for x in batch])
...     return data

```

## mAP를 계산하는 함수 준비하기

객체 탐지 모델은 일반적으로 [COCO 방식 지표](https://cocodataset.org/#detection-eval) 모음으로 평가합니다. `torchmetrics`를 사용해 `mAP`(평균 정밀도의 평균)와 `mAR`(평균 재현율의 평균) 지표를 계산하고, 평가할 때 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 사용할 수 있도록 `compute_metrics` 함수로 감쌉니다.

학습에 사용하는 상자의 중간 형식은 `YOLO`(정규화됨)이지만, 상자 면적을 올바르게 처리하기 위해 `Pascal VOC`(절대 좌표) 형식의 상자로 지표를 계산합니다. 경계 상자를 `Pascal VOC` 형식으로 변환하는 함수를 정의합니다.

```py
>>> from transformers.image_transforms import center_to_corners_format

>>> def convert_bbox_yolo_to_pascal(boxes, image_size):
...     """
...     Convert bounding boxes from YOLO format (x_center, y_center, width, height) in range [0, 1]
...     to Pascal VOC format (x_min, y_min, x_max, y_max) in absolute coordinates.

...     Args:
...         boxes (torch.Tensor): Bounding boxes in YOLO format
...         image_size (tuple[int, int]): Image size in format (height, width)

...     Returns:
...         torch.Tensor: Bounding boxes in Pascal VOC format (x_min, y_min, x_max, y_max)
...     """
...     # convert center to corners format
...     boxes = center_to_corners_format(boxes)

...     # convert to absolute coordinates
...     height, width = image_size
...     boxes = boxes * torch.tensor([[width, height, width, height]])

...     return boxes
```

그런 다음 `compute_metrics` 함수에서 평가 루프 결과의 `predicted` 및 `target` 경계 상자, 점수, 레이블을 모아 점수 계산 함수에 전달합니다.

```py
>>> import numpy as np
>>> from dataclasses import dataclass
>>> from torchmetrics.detection.mean_ap import MeanAveragePrecision


>>> @dataclass
>>> class ModelOutput:
...     logits: torch.Tensor
...     pred_boxes: torch.Tensor


>>> def _get_orig_size(image_target):
...     """Robust orig_size extraction - Trainer serialization can truncate to 1 element."""
...     orig = np.atleast_1d(np.asarray(image_target["orig_size"])).flatten()
...     if len(orig) >= 2:
...         return (int(orig[0]), int(orig[1]))
...     return (int(orig[0]), int(orig[0]))

>>> @torch.no_grad()
>>> def compute_metrics(evaluation_results, image_processor, threshold=0.0, id2label=None):
...     predictions, targets = evaluation_results.predictions, evaluation_results.label_ids
...     image_sizes = []
...     post_processed_targets = []
...     post_processed_predictions = []
...
...     for batch in targets:
...         batch_sizes = []
...         for image_target in batch:
...             h, w = _get_orig_size(image_target)
...             batch_sizes.append([h, w])
...             boxes = torch.tensor(image_target["boxes"])
...             boxes = convert_bbox_yolo_to_pascal(boxes, (h, w))
...             labels = torch.tensor(image_target["class_labels"])
...             post_processed_targets.append({"boxes": boxes, "labels": labels})
...         image_sizes.append(torch.tensor(batch_sizes))
...
...     for batch, target_sizes in zip(predictions, image_sizes):
...         batch_logits, batch_boxes = batch[1], batch[2]
...         output = ModelOutput(logits=torch.tensor(batch_logits), pred_boxes=torch.tensor(batch_boxes))
...         post_processed_output = image_processor.post_process_object_detection(
...             output, threshold=threshold, target_sizes=target_sizes
...         )
...         post_processed_predictions.extend(post_processed_output)
...
...     metric = MeanAveragePrecision(box_format="xyxy", class_metrics=True)
...     metric.update(post_processed_predictions, post_processed_targets)
...     metrics = metric.compute()
...
...     classes = metrics.pop("classes")
...     map_per_class = metrics.pop("map_per_class")
...     mar_100_per_class = metrics.pop("mar_100_per_class")
...     for class_id, class_map, class_mar in zip(classes, map_per_class, mar_100_per_class):
...         class_name = id2label[class_id.item()] if id2label is not None else class_id.item()
...         metrics[f"map_{class_name}"] = class_map
...         metrics[f"mar_100_{class_name}"] = class_mar
...
...     metrics = {k: round(v.item(), 4) for k, v in metrics.items()}
...     return metrics

>>> eval_compute_metrics_fn = partial(
...     compute_metrics, image_processor=image_processor, id2label=id2label, threshold=0.0
... )
```

## 탐지 모델 학습하기

앞 절에서 힘든 일은 대부분 끝냈으므로, 이제 모델을 학습할 준비가 되었습니다!
이 데이터세트의 이미지는 크기를 조정한 뒤에도 여전히 매우 큽니다. 따라서 이 모델을 파인튜닝하려면 GPU가 최소 한 개 필요합니다.

학습은 다음 단계로 이루어집니다.

1. 전처리에 사용한 것과 같은 체크포인트로 [`AutoModelForObjectDetection`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForObjectDetection)을 사용해 모델을 불러옵니다.
2. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 학습 하이퍼파라미터를 정의합니다.
3. 모델, 데이터세트, 이미지 프로세서, 데이터 콜레이터와 함께 학습 인수를 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달합니다.
4. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출해 모델을 파인튜닝합니다.

전처리에 사용한 것과 같은 체크포인트에서 모델을 불러올 때는 앞에서 데이터세트의 메타데이터로 만든 `label2id`와 `id2label` 매핑을 전달하는 것을 잊지 마세요. 또한 기존 분류 헤드를 새 헤드로 교체하도록 `ignore_mismatched_sizes=True`를 지정합니다.

```py
>>> from transformers import AutoModelForObjectDetection

>>> model = AutoModelForObjectDetection.from_pretrained(
...     MODEL_NAME,
...     id2label=id2label,
...     label2id=label2id,
...     ignore_mismatched_sizes=True,
... )
```

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `output_dir`로 모델을 저장할 위치를 지정한 다음, 하이퍼파라미터를 적절히 설정하세요. `num_train_epochs=5`이면 A100 GPU에서 학습하는 데 약 35분이 걸리며, 더 좋은 결과를 얻으려면 에포크 수를 늘리세요.

중요한 참고 사항은 다음과 같습니다.

- 사용하지 않는 열을 제거하면 이미지 열이 삭제되므로 제거하지 마세요. 이미지 열이 없으면
    `pixel_values`를 만들 수 없습니다. 따라서 `remove_unused_columns`를 `False`로 설정하세요.
- 올바른 평가 결과를 얻으려면 `eval_do_concat_batches=False`로 설정하세요. 이미지마다 타깃 상자의 수가 다르므로, 배치를 연결하면 어떤 상자가 어느 이미지에 속하는지 알 수 없게 됩니다.

Hub로 푸시해 모델을 공유하려면 `push_to_hub`를 `True`로 설정하세요(모델을 업로드하려면 Hugging Face에 로그인해야 합니다).

```py
>>> from transformers import TrainingArguments

>>> training_args = TrainingArguments(
...     output_dir="rf_detr_finetuned_mobile_ui",
...     num_train_epochs=5,
...     bf16=True,
...     per_device_train_batch_size=8,
...     dataloader_num_workers=4,
...     learning_rate=5e-5,
...     lr_scheduler_type="cosine",
...     weight_decay=1e-4,
...     max_grad_norm=0.01,
...     metric_for_best_model="eval_map",
...     greater_is_better=True,
...     load_best_model_at_end=True,
...     eval_strategy="epoch",
...     save_strategy="epoch",
...     save_total_limit=2,
...     remove_unused_columns=False,
...     report_to="trackio",
...     run_name="mobile-ui-detection",
...     eval_do_concat_batches=False,
...     push_to_hub=True,
... )
```

마지막으로 모든 것을 모아 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출합니다.

```py
>>> from transformers import Trainer

>>> trainer = Trainer(
...     model=model,
...     args=training_args,
...     train_dataset=train_ds,
...     eval_dataset=val_ds,
...     processing_class=image_processor,
...     data_collator=collate_fn,
...     compute_metrics=eval_compute_metrics_fn,
... )

>>> trainer.train()
```


  <progress value='2085' max='2085' style='width:300px; height:20px; vertical-align: middle;'></progress>
  [2085/2085 38:39, 에포크 5/5]


| Epoch | Training Loss | Validation Loss | Map | Map 50 | Map 75 | Map Small | Map Medium | Map Large | Mar 1 | Mar 10 | Mar 100 | Mar Small | Mar Medium | Mar Large | Map Group | Mar 100 Group | Map Image | Mar 100 Image | Map Rectangle | Mar 100 Rectangle | Map Text | Mar 100 Text |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | No log | 9.9234 | 0.1303 | 0.2236 | 0.1478 | 0.0909 | 0.2030 | 0.2524 | 0.0421 | 0.2520 | 0.4683 | 0.3113 | 0.5607 | 0.6782 | 0.1244 | 0.5122 | 0.0958 | 0.5035 | 0.1285 | 0.4328 | 0.1725 | 0.4413 |
| 2 | No log | 9.8472 | 0.1893 | 0.3017 | 0.2124 | 0.1347 | 0.2789 | 0.3038 | 0.0549 | 0.2961 | 0.5140 | 0.3433 | 0.5941 | 0.7406 | 0.1305 | 0.5423 | 0.1979 | 0.5578 | 0.1964 | 0.4648 | 0.2324 | 0.4437 |
| 3 | No log | 9.6401 | 0.2275 | 0.3547 | 0.2657 | 0.1698 | 0.3336 | 0.3892 | 0.0611 | 0.3204 | 0.5270 | 0.3625 | 0.6143 | 0.7496 | 0.1602 | 0.5684 | 0.2617 | 0.5763 | 0.2249 | 0.4684 | 0.2631 | 0.4692 |
| 4 | No log | 9.5770 | 0.2733 | 0.4068 | 0.3133 | 0.2100 | 0.3867 | 0.4343 | 0.0668 | 0.3456 | 0.5593 | 0.3875 | 0.6393 | 0.7725 | 0.2013 | 0.5941 | 0.3158 | 0.6065 | 0.2733 | 0.4998 | 0.3028 | 0.4756 |
| 5 | 10.3700 | 11.0500 | 0.2827 | 0.4193 | 0.2913 | 0.2021 | 0.2814 | 0.3763 | 0.0609 | 0.3403 | 0.5668 | 0.4138 | 0.5669 | 0.7317 | 0.2092 | 0.5979 | 0.3334 | 0.6295 | 0.2793 | 0.5245 | 0.3089 | 0.5151 |


`training_args`에서 `push_to_hub`를 `True`로 설정했다면 학습 체크포인트가 Hugging Face Hub로 푸시됩니다. 학습이 끝나면 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub) 메서드를 호출해 최종 모델도 Hub로 푸시하세요.

```py
>>> trainer.push_to_hub()
```

## 평가

```py
>>> from pprint import pprint

>>> metrics = trainer.evaluate(eval_dataset=val_ds, metric_key_prefix="test")
>>> pprint(metrics)
{'test_loss': 11.05,
 'test_map': 0.2827,
 'test_map_50': 0.4193,
 'test_map_75': 0.2913,
 'test_map_group': 0.2092,
 'test_map_image': 0.3334,
 'test_map_large': 0.3763,
 'test_map_medium': 0.2814,
 'test_map_rectangle': 0.2793,
 'test_map_small': 0.2021,
 'test_map_text': 0.3089,
 'test_mar_1': 0.0609,
 'test_mar_10': 0.3403,
 'test_mar_100': 0.5668,
 'test_mar_100_group': 0.5979,
 'test_mar_100_image': 0.6295,
 'test_mar_100_rectangle': 0.5245,
 'test_mar_100_text': 0.5151,
 'test_mar_large': 0.7317,
 'test_mar_medium': 0.5669,
 'test_mar_small': 0.4138}
```

에포크 수를 늘리거나 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 다른 하이퍼파라미터를 조정하면 이 결과를 더 개선할 수 있습니다. 한번 시도해 보세요!

## 추론

이제 모델을 파인튜닝하고 평가하고 Hugging Face Hub에 업로드했으니 추론에 사용할 수 있습니다.

```py
>>> import torch
>>> from PIL import Image, ImageDraw
>>> from transformers import AutoImageProcessor, AutoModelForObjectDetection
>>> from datasets import load_dataset

>>> ds = load_dataset("merve/mobile-ui-design", split="train")
>>> image = ds[5]["image"].convert("RGB")
```

Hugging Face Hub에서 모델과 이미지 프로세서를 불러옵니다(이 세션에서 이미 학습한 것을 사용하려면 건너뛰세요).

```py
>>> model_repo = "merve/rf_detr_finetuned_mobile_ui"

>>> image_processor = AutoImageProcessor.from_pretrained(model_repo)
>>> model = AutoModelForObjectDetection.from_pretrained(model_repo)
>>> model.eval()
```

그리고 경계 상자를 탐지합니다.

```py
>>> with torch.no_grad():
...     inputs = image_processor(images=[image], return_tensors="pt")
...     outputs = model(**inputs)
...     target_sizes = torch.tensor([[image.size[1], image.size[0]]])
...     results = image_processor.post_process_object_detection(outputs, threshold=0.5, target_sizes=target_sizes)[0]

>>> for score, label, box in zip(results["scores"], results["labels"], results["boxes"]):
...     box = [round(i, 2) for i in box.tolist()]
...     print(
...         f"Detected {model.config.id2label[label.item()]} with confidence "
...         f"{round(score.item(), 3)} at location {box}"
...     )
Detected text with confidence 0.727 at location [324.02, 340.55, 339.52, 359.12]
Detected rectangle with confidence 0.717 at location [39.97, 705.14, 335.93, 753.54]
Detected text with confidence 0.702 at location [199.94, 473.66, 213.41, 490.6]
Detected text with confidence 0.678 at location [153.14, 474.81, 165.33, 491.0]
Detected text with confidence 0.675 at location [262.67, 718.28, 281.44, 740.81]
Detected rectangle with confidence 0.655 at location [143.57, 242.51, 214.32, 274.26]
Detected text with confidence 0.653 at location [298.68, 637.77, 345.68, 656.26]
```

결과를 그려 보겠습니다.

```py
>>> draw = ImageDraw.Draw(image)

>>> colors = {"group": "blue", "image": "green", "rectangle": "red", "text": "orange"}
>>> for score, label, box in zip(results["scores"], results["labels"], results["boxes"]):
...     box = [round(i, 2) for i in box.tolist()]
...     x, y, x2, y2 = tuple(box)
...     label_name = model.config.id2label[label.item()]
...     color = colors.get(label_name, "red")
...     draw.rectangle((x, y, x2, y2), outline=color, width=2)
...     draw.text((x, y), f"{label_name} {score:.2f}", fill=color)

>>> image
```


![Object detection result on a cart screen](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/mobile_ui_result_5.png)


![Object detection result on a followers screen](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/mobile_ui_result_50.png)
