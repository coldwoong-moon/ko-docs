<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/zero_shot_object_detection | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 제로샷 객체 탐지

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/zero_shot_object_detection.ipynb)

전통적으로 [객체 탐지](object_detection.md)에 사용하는 모델은 학습을 위해 레이블이 지정된 이미지 데이터세트가 필요하며, 학습 데이터에 있는 클래스 집합만 탐지할 수 있습니다.

제로샷 객체 탐지는 클래스에 대한 사전 학습이나 지식 없이 이미지에서 객체와 그 클래스를 탐지하는 컴퓨터 비전 작업입니다. 제로샷 객체 탐지 모델은 이미지와 후보 클래스 리스트를 입력으로 받아, 객체가 탐지된 위치의 경계 상자와 레이블을 출력합니다.

!!! note

    Hugging Face에는 이런 [개방형 어휘 제로샷 객체 탐지기](https://huggingface.co/models?pipeline_tag=zero-shot-object-detection)가 많이 있습니다.


이 가이드에서는 이런 모델을 다음과 같은 용도로 사용하는 방법을 알아봅니다.

- 텍스트 프롬프트를 기반으로 객체 탐지
- 배치 객체 탐지
- 이미지 유도 객체 탐지

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install -q transformers
```

## 제로샷 객체 탐지 파이프라인

모델로 추론을 시험해 보는 가장 간단한 방법은 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)에서 사용하는 것입니다. [Hugging Face Hub의 체크포인트](https://huggingface.co/models?pipeline_tag=zero-shot-object-detection)에서 제로샷 객체 탐지용 파이프라인을 인스턴스화합니다.

```python
>>> from transformers import pipeline

>>> # Use any checkpoint from the hf.co/models?pipeline_tag=zero-shot-object-detection
>>> checkpoint = "iSEE-Laboratory/llmdet_large"
>>> detector = pipeline(model=checkpoint, task="zero-shot-object-detection")
```

다음으로 객체를 탐지할 이미지를 고릅니다. 여기서는 [NASA](https://www.nasa.gov/multimedia/imagegallery/index.html) Great Images 데이터세트에 있는 우주 비행사 Eileen Collins의 이미지를 사용합니다.

```py
>>> from transformers.image_utils import load_image

>>> url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_1.png"
>>> image = load_image(url)
>>> image
```


![Astronaut Eileen Collins](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_1.png)


이미지와 찾을 후보 객체 레이블을 파이프라인에 전달합니다.
여기서는 이미지를 직접 전달하지만, 이미지의 로컬 경로나 이미지 URL도 사용할 수 있습니다. 이미지에서 찾으려는 모든 항목의 텍스트 설명도 전달합니다.

```py
>>> predictions = detector(
...     image,
...     candidate_labels=["human face", "rocket", "nasa badge", "star-spangled banner"],
...     threshold=0.45,
... )
>>> predictions
[{'score': 0.8409242033958435,
  'label': 'human face',
  'box': {'xmin': 179, 'ymin': 74, 'xmax': 272, 'ymax': 179}},
 {'score': 0.7380027770996094,
  'label': 'rocket',
  'box': {'xmin': 353, 'ymin': 0, 'xmax': 466, 'ymax': 284}},
 {'score': 0.5850900411605835,
  'label': 'star-spangled banner',
  'box': {'xmin': 0, 'ymin': 0, 'xmax': 96, 'ymax': 511}},
 {'score': 0.5697067975997925,
  'label': 'human face',
  'box': {'xmin': 18, 'ymin': 15, 'xmax': 366, 'ymax': 511}},
 {'score': 0.47813931107521057,
  'label': 'star-spangled banner',
  'box': {'xmin': 353, 'ymin': 0, 'xmax': 459, 'ymax': 274}},
 {'score': 0.46597740054130554,
  'label': 'nasa badge',
  'box': {'xmin': 353, 'ymin': 0, 'xmax': 462, 'ymax': 279}},
 {'score': 0.4585932493209839,
  'label': 'nasa badge',
  'box': {'xmin': 132, 'ymin': 348, 'xmax': 208, 'ymax': 423}}]
```

예측을 시각화해 보겠습니다.

```py
>>> from PIL import ImageDraw

>>> draw = ImageDraw.Draw(image)

>>> for prediction in predictions:
...     box = prediction["box"]
...     label = prediction["label"]
...     score = prediction["score"]

...     xmin, ymin, xmax, ymax = box.values()
...     draw.rectangle((xmin, ymin, xmax, ymax), outline="red", width=1)
...     draw.text((xmin, ymin), f"{label}: {round(score,2)}", fill="white")

>>> image
```


![Visualized predictions on NASA image](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_2.png)


## 수동으로 텍스트 프롬프트 제로샷 객체 탐지하기

제로샷 객체 탐지 파이프라인을 사용하는 방법을 살펴보았으니, 이제 같은 결과를 수동으로 재현해 보겠습니다.

먼저 [Hugging Face Hub의 체크포인트](https://hf.co/iSEE-Laboratory/llmdet_large)에서 모델과 관련 프로세서를 불러옵니다.
여기서는 앞에서와 같은 체크포인트를 사용합니다.

```py
>>> from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection

>>> model = AutoModelForZeroShotObjectDetection.from_pretrained(checkpoint, device_map="auto")
>>> processor = AutoProcessor.from_pretrained(checkpoint)
```

변화를 주기 위해 다른 이미지를 사용해 보겠습니다.

```py
>>> url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_3.png"
>>> image = load_image(url)
>>> image
```


![Beach photo](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_3.png)


프로세서를 사용해 모델의 입력을 준비합니다.

```py
>>> text_labels = ["hat", "book", "sunglasses", "camera"]
>>> inputs = processor(text=text_labels, images=image, return_tensors="pt").to(model.device)
```

입력을 모델에 전달하고, 후처리하고, 결과를 시각화합니다. 이미지 프로세서가 이미지를 모델에 넣기 전에 크기를 조정했으므로, `post_process_object_detection` 메서드를 사용해 예측한 경계 상자가 원본 이미지를 기준으로 올바른 좌표를 갖게 해야 합니다.

```py
>>> import torch

>>> with torch.inference_mode():
...     outputs = model(**inputs)

>>> results = processor.post_process_grounded_object_detection(
...    outputs, threshold=0.50, target_sizes=[(image.height, image.width)], text_labels=text_labels,
... )[0]

>>> draw = ImageDraw.Draw(image)

>>> scores = results["scores"]
>>> text_labels = results["text_labels"]
>>> boxes = results["boxes"]

>>> for box, score, text_label in zip(boxes, scores, text_labels):
...     xmin, ymin, xmax, ymax = box
...     draw.rectangle((xmin, ymin, xmax, ymax), outline="red", width=1)
...     draw.text((xmin, ymin), f"{text_label}: {round(score.item(),2)}", fill="white")

>>> image
```


![Beach photo with detected objects](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_4.png)


## 배치 처리

여러 이미지에서 서로 다른(또는 같은) 객체를 검색하기 위해 이미지와 텍스트 쿼리 집합을 여러 개 전달할 수 있습니다.
우주 비행사 이미지와 해변 이미지를 함께 사용해 보겠습니다.
배치 처리에서는 텍스트 쿼리를 중첩 리스트로, 이미지를 PIL 이미지, PyTorch 텐서 또는 NumPy 배열의 리스트로 프로세서에 전달해야 합니다.

```py
>>> url1 = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_1.png"
>>> url2 = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_3.png"
>>> images = [load_image(url1), load_image(url2)]
>>> text_queries = [
...     ["human face", "rocket", "nasa badge", "star-spangled banner"],
...     ["hat", "book", "sunglasses", "camera", "can"],
... ]
>>> inputs = processor(text=text_queries, images=images, return_tensors="pt", padding=True)
```

앞에서는 후처리할 때 단일 이미지의 크기를 텐서로 전달했지만, 튜플을 전달할 수도 있고 이미지가 여러 개라면 튜플의 리스트를 전달할 수도 있습니다. 두 예에 대한 예측을 만들고 두 번째 예(`image_idx = 1`)를 시각화해 보겠습니다.

```py
>>> with torch.no_grad():
>>>     outputs = model(**inputs)

>>> target_sizes = [(image.height, image.width) for image in images]
>>> results = processor.post_process_grounded_object_detection(
...     outputs, threshold=0.3, target_sizes=target_sizes, text_labels=text_labels,
... )
```

결과를 시각화해 보겠습니다.

```py
>>> image_idx = 1
>>> draw = ImageDraw.Draw(images[image_idx])

>>> scores = results[image_idx]["scores"].tolist()
>>> text_labels = results[image_idx]["text_labels"]
>>> boxes = results[image_idx]["boxes"].tolist()

>>> for box, score, text_label in zip(boxes, scores, text_labels):
>>>     xmin, ymin, xmax, ymax = box
>>>     draw.rectangle((xmin, ymin, xmax, ymax), outline="red", width=1)
>>>     draw.text((xmin, ymin), f"{text_label}: {round(score,2)}", fill="white")

>>> images[image_idx]
```


![Beach photo with detected objects](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_4.png)


## 이미지 유도 객체 탐지

텍스트 쿼리를 사용한 제로샷 객체 탐지 외에도 [OWL-ViT](https://huggingface.co/collections/ariG23498/owlvit-689b0d0872a7634a6ea17ae7)와 [OWLv2](https://huggingface.co/collections/ariG23498/owlv2-689b0d27bd7d96ba3c7f7530) 같은 모델은 이미지 유도 객체 탐지를 제공합니다. 즉, 이미지 쿼리를 사용해 대상 이미지에서 비슷한 객체를 찾을 수 있습니다.

```py
>>> from transformers import AutoProcessor, AutoModelForZeroShotObjectDetection

>>> checkpoint = "google/owlv2-base-patch16-ensemble"
>>> model = AutoModelForZeroShotObjectDetection.from_pretrained(checkpoint, device_map="auto")
>>> processor = AutoProcessor.from_pretrained(checkpoint)
```

텍스트 쿼리와 달리 예제 이미지는 하나만 허용됩니다.

소파 위에 고양이 두 마리가 있는 이미지를 대상 이미지로, 고양이 한 마리가 있는 이미지를 쿼리로 사용해 보겠습니다.

```py
>>> url = "http://images.cocodataset.org/val2017/000000039769.jpg"
>>> image_target = load_image(url)

>>> query_url = "http://images.cocodataset.org/val2017/000000524280.jpg"
>>> query_image = load_image(query_url)
```

이미지를 간단히 살펴보겠습니다.

```py
>>> import matplotlib.pyplot as plt

>>> fig, ax = plt.subplots(1, 2)
>>> ax[0].imshow(image_target)
>>> ax[1].imshow(query_image)
>>> fig.show()
```


![Cats](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_5.png)


전처리 단계에서는 이제 텍스트 쿼리 대신 `query_images`를 사용해야 합니다.

```py
>>> inputs = processor(images=image_target, query_images=query_image, return_tensors="pt")
```

예측할 때는 입력을 모델에 전달하는 대신 [`image_guided_detection`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/owlvit#transformers.OwlViTForObjectDetection.image_guided_detection)에 전달하세요. 이제 레이블이 없다는 점을 제외하고 앞에서와 같이 예측을 그립니다.

```py
>>> with torch.no_grad():
...     outputs = model.image_guided_detection(**inputs)
...     target_sizes = torch.tensor([image_target.size[::-1]])
...     results = processor.post_process_image_guided_detection(outputs=outputs, target_sizes=target_sizes)[0]

>>> draw = ImageDraw.Draw(image_target)

>>> scores = results["scores"].tolist()
>>> boxes = results["boxes"].tolist()

>>> for box, score in zip(boxes, scores):
...     xmin, ymin, xmax, ymax = box
...     draw.rectangle((xmin, ymin, xmax, ymax), outline="white", width=4)

>>> image_target
```


![Cats with bounding boxes](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/zero-sh-obj-detection_6.png)
