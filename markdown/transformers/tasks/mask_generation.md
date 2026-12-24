<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/mask_generation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 마스크 생성

마스크 생성은 이미지에 대해 의미론적으로 의미 있는 마스크를 생성하는 작업입니다.
이 작업은 [이미지 분할](semantic_segmentation.md)과 매우 비슷하지만 차이점이 많습니다. 이미지 분할 모델은 레이블이 지정된 데이터세트로 학습되며 학습 중에 본 클래스로 제한됩니다. 이미지가 주어지면 마스크 집합과 해당 클래스를 반환합니다.

마스크 생성 모델은 대량의 데이터로 학습되며 두 가지 모드로 동작합니다.

- 프롬프트 모드: 이 모드에서 모델은 이미지와 프롬프트를 입력으로 받습니다. 프롬프트는 이미지에서 객체 안에 있는 2D 점 위치(XY 좌표)이거나 객체를 둘러싼 경계 상자일 수 있습니다. 프롬프트 모드에서 모델은 프롬프트가 가리키는 객체의 마스크만
    반환합니다.
- 전체 분할(Segment Everything) 모드: 전체 분할에서는 이미지가 주어지면 모델이 이미지의 모든 마스크를 생성합니다. 이를 위해 점 격자를 생성해 이미지에 겹쳐 놓고 추론합니다.
- 비디오 추론: 모델은 비디오와, 비디오 프레임의 점 또는 상자 프롬프트를 받아 비디오 전체에 걸쳐 추적합니다. 비디오 추론 방법에 관한 자세한 내용은 [SAM 2 문서](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/sam2)를 참고하세요.

마스크 생성 작업은 [Segment Anything Model(SAM)](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/sam)과 [Segment Anything Model 2(SAM2)](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/sam2)가 지원하며, 비디오 추론은 [Segment Anything Model 2(SAM2)](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/sam2)가 지원합니다. SAM은 Vision Transformer 기반 이미지 인코더, 프롬프트 인코더, 양방향 트랜스포머 마스크 디코더로 이루어진 강력한 모델입니다. 이미지와 프롬프트를 인코딩하면 디코더가 이 임베딩을 받아 유효한 마스크를 생성합니다. 한편 SAM 2는 마스크를 추적하는 메모리 모듈을 추가해 SAM을 확장합니다.


![SAM Architecture](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sam.png)


SAM은 데이터 커버리지가 넓어 분할을 위한 강력한 파운데이션 모델 역할을 합니다. 이미지 100만 장과 마스크 11억 개가 있는 데이터세트인 [SA-1B](https://ai.meta.com/datasets/segment-anything/)로 학습되었습니다.

이 가이드에서는 다음을 수행하는 방법을 알아봅니다.

- 배치로 묶어 전체 분할 모드로 추론하기
- 점 프롬프트 모드로 추론하기
- 상자 프롬프트 모드로 추론하기

먼저 `transformers`를 설치합니다.

```bash
pip install -q transformers
```

## 마스크 생성 파이프라인

마스크 생성 모델로 추론하는 가장 쉬운 방법은 `mask-generation` 파이프라인을 사용하는 것입니다.

```python
>>> from transformers import pipeline

>>> checkpoint = "facebook/sam2-hiera-base-plus"
>>> mask_generator = pipeline(model=checkpoint, task="mask-generation")
```

이미지를 살펴보겠습니다.

```python
from PIL import Image
import requests

img_url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg"
image = Image.open(requests.get(img_url, stream=True).raw).convert("RGB")
```


![Example Image](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg)


전체를 분할해 보겠습니다. `points-per-batch`는 전체 분할 모드에서 점의 병렬 추론을 활성화합니다. 추론은 더 빨라지지만 메모리를 더 많이 사용합니다. 또한 SAM은 이미지가 아니라 점에 대해서만 배치 처리를 지원합니다. `pred_iou_thresh`는 IoU 신뢰도 임계값으로, 이 임계값을 넘는 마스크만 반환됩니다.

```python
masks = mask_generator(image, points_per_batch=128, pred_iou_thresh=0.88)
```

`masks`는 다음과 같습니다.

```bash
{'masks': [tensor([[False, False, False,  ...,  True,  True,  True],
          [False, False, False,  ...,  True,  True,  True],
          [False, False, False,  ...,  True,  True,  True],
          ...,
          [False, False, False,  ..., False, False, False], .. 
 'scores': tensor([0.9874, 0.9793, 0.9780, 0.9776, ... 0.9016])}
```

다음과 같이 시각화할 수 있습니다.

```python
import matplotlib.pyplot as plt

plt.imshow(image, cmap='gray')

for i, mask in enumerate(masks["masks"]):
    plt.imshow(mask, cmap='viridis', alpha=0.1, vmin=0, vmax=1)

plt.axis('off')
plt.show()
```

아래는 회색조 원본 이미지에 다채로운 맵을 겹친 모습입니다. 매우 인상적입니다.


![Visualized](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee_segmented.png)


## 모델 추론

### 점 프롬프트

파이프라인 없이 모델을 사용할 수도 있습니다. 이렇게 하려면 모델과 프로세서를 초기화하세요.

```python
from transformers import SamModel, SamProcessor
from accelerate import Accelerator
import torch
device = Accelerator().device
model = SamModel.from_pretrained("facebook/sam-vit-base").to(device)
processor = SamProcessor.from_pretrained("facebook/sam-vit-base")
```

점 프롬프트를 사용하려면 입력 점을 프로세서에 전달한 다음, 프로세서 출력을 모델에 전달해 추론합니다. 모델 출력을 후처리하려면 출력을 프로세서 출력의 `original_sizes` 및 `reshaped_input_sizes`와 함께 전달하세요. 프로세서가 이미지의 크기를 조정하므로 출력을 원래 크기로 외삽해야 하기 때문에 이 값들이 필요합니다.

```python
input_points = [[[2592, 1728]]] # point location of the bee

inputs = processor(image, input_points=input_points, return_tensors="pt").to(device)
with torch.no_grad():
    outputs = model(**inputs)
masks = processor.image_processor.post_process_masks(
    outputs.pred_masks.cpu(), inputs["original_sizes"].cpu(), inputs["reshaped_input_sizes"].cpu()
)
```

`masks` 출력에 있는 세 개의 마스크를 시각화할 수 있습니다.

```python
import matplotlib.pyplot as plt
import numpy as np

fig, axes = plt.subplots(1, 4, figsize=(15, 5))

axes[0].imshow(image)
axes[0].set_title('Original Image')
mask_list = [masks[0][0][0].numpy(), masks[0][0][1].numpy(), masks[0][0][2].numpy()]

for i, mask in enumerate(mask_list, start=1):
    overlayed_image = np.array(image).copy()

    overlayed_image[:,:,0] = np.where(mask == 1, 255, overlayed_image[:,:,0])
    overlayed_image[:,:,1] = np.where(mask == 1, 0, overlayed_image[:,:,1])
    overlayed_image[:,:,2] = np.where(mask == 1, 0, overlayed_image[:,:,2])

    axes[i].imshow(overlayed_image)
    axes[i].set_title(f'Mask {i}')
for ax in axes:
    ax.axis('off')

plt.show()
```


![Visualized](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/masks.png)


### 상자 프롬프트

점 프롬프트와 비슷한 방식으로 상자 프롬프트도 사용할 수 있습니다. 입력 상자를 `[x_min, y_min, x_max, y_max]` 형식의 리스트로 이미지와 함께 `processor`에 전달하면 됩니다. 프로세서 출력을 받아 모델에 직접 전달한 다음, 출력을 다시 후처리합니다.

```python
# bounding box around the bee
box = [2350, 1600, 2850, 2100]

inputs = processor(
        image,
        input_boxes=[[[box]]],
        return_tensors="pt"
    ).to(model.device)

with torch.no_grad():
    outputs = model(**inputs)

mask = processor.image_processor.post_process_masks(
    outputs.pred_masks.cpu(),
    inputs["original_sizes"].cpu(),
    inputs["reshaped_input_sizes"].cpu(),
)[0][0][0].numpy()
```

아래와 같이 벌을 둘러싼 경계 상자를 시각화할 수 있습니다.

```python
import matplotlib.patches as patches

fig, ax = plt.subplots()
ax.imshow(image)

rectangle = patches.Rectangle((2350, 1600), 500, 500, linewidth=2, edgecolor='r', facecolor='none')
ax.add_patch(rectangle)
ax.axis("off")
plt.show()
```


![Visualized Bbox](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/bbox.png)


아래에서 추론 출력을 볼 수 있습니다.

```python
fig, ax = plt.subplots()
ax.imshow(image)
ax.imshow(mask, cmap='viridis', alpha=0.4)

ax.axis("off")
plt.show()
```


![Visualized Inference](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/box_inference.png)


## 마스크 생성을 위한 파인튜닝

이미지 매팅을 위해 MicroMat 데이터세트의 일부로 SAM2.1을 파인튜닝합니다. DICE 손실을 사용하려면 [monai](https://github.com/Project-MONAI/MONAI) 라이브러리를, 학습 중에 마스크를 로깅하려면 [trackio](https://huggingface.co/docs/trackio/index)를 설치해야 합니다.

```bash
pip install -q datasets monai trackio
``` 
이제 데이터세트를 불러와 살펴봅니다.

```python
from datasets import load_dataset

dataset = load_dataset("merve/MicroMat-mini", split="train")
dataset
# Dataset({
#    features: ['image', 'mask', 'prompt', 'image_id', 'object_id', 'sample_idx', 'granularity', 
# 'image_path', 'mask_path', 'prompt_path'],  num_rows: 94
#})
```

이미지, 마스크, 프롬프트 열이 필요합니다. 학습 세트와 테스트 세트로 나눕니다.

```python
dataset = dataset.train_test_split(test_size=0.1)
train_ds = dataset["train"]
val_ds = dataset["test"]
```

샘플을 하나 살펴보겠습니다.

```python
train_ds[0]
```

```json
 {'image': <PIL.PngImagePlugin.PngImageFile image mode=RGB size=2040x1356>,
 'mask': <PIL.PngImagePlugin.PngImageFile image mode=L size=2040x1356>,
 'prompt': '{"point": [[137, 1165, 1], [77, 1273, 0], [58, 1351, 0]], "bbox": [0, 701, 251, 1356]}',
 'image_id': '0034',
 'object_id': '34',
 'sample_idx': 1,
 'granularity': 'fine',
 'image_path': '/content/MicroMat-mini/img/0034.png',
 'mask_path': '/content/MicroMat-mini/mask/0034_34.png',
 'prompt_path': '/content/MicroMat-mini/prompt/0034_34.json'}
```

프롬프트는 딕셔너리의 문자열이므로 아래와 같이 경계 상자를 얻을 수 있습니다.

```python
import json

json.loads(train_ds["prompt"][0])["bbox"]
# [0, 701, 251, 1356]
```

예제 이미지, 프롬프트, 마스크를 시각화합니다.

```python
import matplotlib.pyplot as plt
import numpy as np

def show_mask(mask, ax):
    color = np.array([0.12, 0.56, 1.0, 0.6])
    mask = np.array(mask)
    h, w = mask.shape
    mask_image = mask.reshape(h, w, 1) * color.reshape(1, 1, 4)
    ax.imshow(mask_image)
    x0, y0, x1, y1 = eval(train_ds["prompt"][0])["bbox"]
    ax.add_patch(
        plt.Rectangle((x0, y0), x1 - x0, y1 - y0,
                      fill=False, edgecolor="lime", linewidth=2))

example = train_ds[0]
image = np.array(example["image"])
ground_truth_mask = np.array(example["mask"])

fig, ax = plt.subplots()
ax.imshow(image)
show_mask(ground_truth_mask, ax)
ax.set_title("Ground truth mask")
ax.set_axis_off()

plt.show() 
```

이제 데이터를 불러오기 위한 데이터세트를 정의합니다. SAMDataset은 데이터세트를 감싸고 각 샘플을 SAM 프로세서가 기대하는 형식으로 만듭니다. 따라서 원시 이미지와 마스크 대신, 학습할 준비가 된 처리된 이미지, 경계 상자, 정답 마스크를 얻습니다.

기본적으로 프로세서는 이미지의 크기를 조정하므로 이미지와 마스크 외에 원래 크기도 반환합니다. 마스크의 값이 [0, 255]이므로 이진화도 해야 합니다.

```python
from torch.utils.data import Dataset
import torch

class SAMDataset(Dataset):
  def __init__(self, dataset, processor):
    self.dataset = dataset
    self.processor = processor

  def __len__(self):
    return len(self.dataset)

  def __getitem__(self, idx):
    item = self.dataset[idx]
    image = item["image"]
    prompt = eval(item["prompt"])["bbox"]
    inputs = self.processor(image, input_boxes=[[prompt]], return_tensors="pt")
    inputs["ground_truth_mask"] = (np.array(item["mask"]) > 0).astype(np.float32)
    inputs["original_image_size"] = torch.tensor(image.size[::-1])


    return inputs
```

프로세서를 초기화하고 이를 사용해 데이터세트를 초기화합니다.

```python
from transformers import Sam2Processor

processor = Sam2Processor.from_pretrained("facebook/sam2.1-hiera-small")
train_dataset = SAMDataset(dataset=train_ds, processor=processor)
``` 

크기가 다양한 정답 마스크를 형상이 같은 마스크의 배치로 바꾸는 데이터 콜레이터를 정의해야 합니다. 최근접 이웃 보간으로 형상을 바꿉니다. 배치의 나머지 요소도 배치 텐서로 만듭니다. 마스크의 크기가 모두 같다면 이 단계를 건너뛰어도 됩니다.

```python
import torch.nn.functional as F

def collate_fn(batch, target_hw=(256, 256)):

    pixel_values = torch.cat([item["pixel_values"] for item in batch], dim=0)
    original_sizes = torch.stack([item["original_sizes"] for item in batch])
    input_boxes = torch.cat([item["input_boxes"] for item in batch], dim=0)
    ground_truth_masks = torch.cat([
        F.interpolate(
            torch.as_tensor(x["ground_truth_mask"]).unsqueeze(0).unsqueeze(0).float(),
            size=(256, 256),
            mode="nearest"
        )
        for x in batch
    ], dim=0).long()

    return {
        "pixel_values": pixel_values,
        "original_sizes": original_sizes,
        "input_boxes": input_boxes,
        "ground_truth_mask": ground_truth_masks,
        "original_image_size": torch.stack([item["original_image_size"] for item in batch]),
    }

from torch.utils.data import DataLoader
train_dataloader = DataLoader(
    train_dataset,
    batch_size=4,
    shuffle=True,
    collate_fn=collate_fn,
)
```

데이터 로더가 무엇을 산출하는지 살펴보겠습니다.

```python
batch = next(iter(train_dataloader))
for k,v in batch.items():
  print(k,v.shape)

# pixel_values torch.Size([4, 3, 1024, 1024])
# original_sizes torch.Size([4, 1, 2])
# input_boxes torch.Size([4, 1, 4])
# ground_truth_mask torch.Size([4, 1, 256, 256])
#original_image_size torch.Size([4, 2])
```

이제 모델을 불러오고, 마스크 디코더만 학습하도록 비전 인코더와 프롬프트 인코더를 동결합니다.

```python
from transformers import Sam2Model

model = Sam2Model.from_pretrained("facebook/sam2.1-hiera-small")

for name, param in model.named_parameters():
  if name.startswith("vision_encoder") or name.startswith("prompt_encoder"):
    param.requires_grad_(False)
``` 

이제 옵티마이저와 손실 함수를 정의합니다.

```python 
from torch.optim import Adam
import monai

optimizer = Adam(model.mask_decoder.parameters(), lr=1e-5, weight_decay=0)
seg_loss = monai.losses.DiceCELoss(sigmoid=True, squared_pred=True, reduction='mean')
```

학습하기 전에 모델의 성능이 어떤지 살펴보겠습니다.

```python
import matplotlib.pyplot as plt

item = val_ds[1]
img = item["image"]
bbox = json.loads(item["prompt"])["bbox"]
inputs = processor(images=img, input_boxes=[[bbox]], return_tensors="pt").to(model.device)

with torch.no_grad():
  outputs = model(**inputs)

masks = processor.post_process_masks(outputs.pred_masks.cpu(), inputs["original_sizes"])[0]
preds = masks.squeeze(0)
mask = (preds[0] > 0).cpu().numpy()

overlay = np.asarray(img, dtype=np.uint8).copy()
overlay[mask] = 0.55 * overlay[mask] + 0.45 * np.array([0, 255, 0], dtype=np.float32)

plt.imshow(overlay)
plt.axis("off")
plt.show()
```

![SAM2 result after training](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sam2_before_training.png)

학습 도중에 모델이 개선되는 모습을 모니터링할 수 있도록 예측을 trackio에 로깅해야 합니다.

```python
from PIL import Image
import trackio
import json


@torch.no_grad()
def predict_fn(img, bbox):

  inputs = processor(images=img, input_boxes=[[bbox]], return_tensors="pt").to(model.device)

  with torch.no_grad():
      outputs = model(**inputs)

  masks = processor.post_process_masks(outputs.pred_masks.cpu(), inputs["original_sizes"])[0]
  return masks

def log_eval_masks_trackio(dataset, indices, step, predict_fn,  project=None, sample_cap=8):
    logs = {"eval/step": int(step)}
    for idx in indices[:sample_cap]:
        item = dataset[idx] 
        img = item["image"]
        bbox = json.loads(item["prompt"])["bbox"]
        preds = predict_fn(img, bbox)
        preds = preds.squeeze(0)
        mask = (preds[0] > 0).cpu().numpy()  

        overlay = np.asarray(img, dtype=np.uint8).copy()
        overlay[mask] = 0.55 * overlay[mask] + 0.45 * np.array([0, 255, 0], dtype=np.float32)
        logs[f"{idx}/overlay"] = trackio.Image(overlay, caption="overlay")

    trackio.log(logs)
```

이제 학습 루프를 작성하고 학습합니다!

trackio로 손실과 평가 마스크를 어떻게 로깅하는지 눈여겨보세요.

```python
from tqdm import tqdm
from statistics import mean
import trackio
import torch

num_epochs = 30

device = torch.accelerator.current_accelerator().type if torch.accelerator.is_available() else "cpu"
model.to(device)

model.train()
trackio.init(project="mask-eval")
for epoch in range(num_epochs):
    epoch_losses = []
    for batch in tqdm(train_dataloader):
      outputs = model(pixel_values=batch["pixel_values"].to(device),
                      input_boxes=batch["input_boxes"].to(device),
                      multimask_output=False)

      predicted_masks = outputs.pred_masks.squeeze(1)
      ground_truth_masks = batch["ground_truth_mask"].float().to(device)
      loss = seg_loss(predicted_masks, ground_truth_masks)

      optimizer.zero_grad()
      loss.backward()

      optimizer.step()
      epoch_losses.append(loss.item())

    log_eval_masks_trackio(dataset=val_ds, indices=[0, 3, 6, 9], step=epoch, predict_fn=predict_fn, project="mask-eval")
    print(f'Epoch: {epoch}')
    print(f'Mean loss: {mean(epoch_losses)}')
    trackio.log({"loss": mean(epoch_losses)})

trackio.finish()
```

학습된 모델을 시험해 보겠습니다.

```python
import matplotlib.pyplot as plt

item = val_ds[1]
img = item["image"]
bbox = json.loads(item["prompt"])["bbox"]

inputs = processor(images=img, input_boxes=[[bbox]], return_tensors="pt").to(model.device)

with torch.no_grad():
  outputs = model(**inputs)

preds = processor.post_process_masks(outputs.pred_masks.cpu(), inputs["original_sizes"])[0]

preds = preds.squeeze(0)
mask = (preds[0] > 0).cpu().numpy()

overlay = np.asarray(img, dtype=np.uint8).copy()
overlay[mask] = 0.55 * overlay[mask] + 0.45 * np.array([0, 255, 0], dtype=np.float32)

plt.imshow(overlay)
plt.axis("off")
plt.show()
```

작은 데이터세트로 20 에포크만 학습했는데도 크게 개선되었습니다!

![SAM2 result after training](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/sam2_after_training.png)
