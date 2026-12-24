<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/zero_shot_image_classification | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 제로샷 이미지 분류

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/zero_shot_image_classification.ipynb)

제로샷 이미지 분류는 특정 범주의 레이블이 지정된 예가 있는 데이터로 명시적으로 학습하지 않은 모델을 사용해 이미지를 여러 범주로 분류하는 작업입니다.

전통적으로 이미지 분류를 하려면 레이블이 지정된 특정 이미지 집합으로 모델을 학습해야 하며, 이 모델은 특정 이미지 특징을 레이블에 "매핑"하는 방법을 학습합니다. 새로운 레이블 집합을 도입하는 분류 작업에 이런 모델을 사용해야 할 때는 모델을 "재보정"하기 위해 파인튜닝이 필요합니다.

이와 달리 제로샷 또는 개방형 어휘 이미지 분류 모델은 일반적으로 이미지와 관련 설명으로 이루어진 대규모 데이터세트로 학습된 멀티모달 모델입니다. 이런 모델은 제로샷 이미지 분류를 포함한 많은 후속 작업에 사용할 수 있는 정렬된 비전-언어 표현을 학습합니다.

이는 이미지 분류에 대한 더 유연한 접근 방식으로, 모델이 추가 학습 데이터 없이도 본 적 없는 새로운 범주로 일반화할 수 있게 하고, 사용자가 대상 객체를 자유 형식의 텍스트로 설명해 이미지를 쿼리할 수 있게 합니다.

이 가이드에서는 다음을 수행하는 방법을 알아봅니다.

* 제로샷 이미지 분류 파이프라인 만들기
* 수동으로 제로샷 이미지 분류 추론 실행하기

시작하기 전에 필요한 라이브러리가 모두 설치되어 있는지 확인하세요.

```bash
pip install -q "transformers[torch]" pillow
```

## 제로샷 이미지 분류 파이프라인

제로샷 이미지 분류를 지원하는 모델로 추론을 시험해 보는 가장 간단한 방법은 해당 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)을 사용하는 것입니다.
[Hugging Face Hub의 체크포인트](https://huggingface.co/models?pipeline_tag=zero-shot-image-classification&sort=downloads)에서 파이프라인을 인스턴스화합니다.

```python
>>> from transformers import pipeline

>>> checkpoint = "openai/clip-vit-large-patch14"
>>> detector = pipeline(model=checkpoint, task="zero-shot-image-classification")
```

다음으로 분류할 이미지를 고릅니다.

```py
>>> from PIL import Image
>>> import requests

>>> url = "https://unsplash.com/photos/g8oS8-82DxI/download?ixid=MnwxMjA3fDB8MXx0b3BpY3x8SnBnNktpZGwtSGt8fHx8fDJ8fDE2NzgxMDYwODc&force=true&w=640"
>>> image = Image.open(requests.get(url, stream=True).raw)

>>> image
```


![Photo of an owl](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/owl.jpg)


이미지와 후보 객체 레이블을 파이프라인에 전달합니다. 여기서는 이미지를 직접 전달하지만, 이미지의 로컬 경로나 이미지 URL도 사용할 수 있습니다.
후보 레이블은 이 예제처럼 간단한 단어일 수도 있고 더 설명적일 수도 있습니다.

```py
>>> predictions = detector(image, candidate_labels=["fox", "bear", "seagull", "owl"])
>>> predictions
[{'score': 0.9996670484542847, 'label': 'owl'},
 {'score': 0.000199399160919711, 'label': 'seagull'},
 {'score': 7.392891711788252e-05, 'label': 'fox'},
 {'score': 5.96074532950297e-05, 'label': 'bear'}]
```

## 수동으로 제로샷 이미지 분류하기

제로샷 이미지 분류 파이프라인을 사용하는 방법을 살펴보았으니, 이제 제로샷 이미지 분류를 수동으로 실행하는 방법을 살펴보겠습니다.

먼저 [Hugging Face Hub의 체크포인트](https://huggingface.co/models?pipeline_tag=zero-shot-image-classification&sort=downloads)에서 모델과 관련 프로세서를 불러옵니다.
여기서는 앞에서와 같은 체크포인트를 사용합니다.

```py
>>> from transformers import AutoProcessor, AutoModelForZeroShotImageClassification

>>> model = AutoModelForZeroShotImageClassification.from_pretrained(checkpoint)
>>> processor = AutoProcessor.from_pretrained(checkpoint)
```

변화를 주기 위해 다른 이미지를 사용해 보겠습니다.

```py
>>> from PIL import Image
>>> import requests

>>> url = "https://unsplash.com/photos/xBRQfR2bqNI/download?ixid=MnwxMjA3fDB8MXxhbGx8fHx8fHx8fHwxNjc4Mzg4ODEx&force=true&w=640"
>>> image = Image.open(requests.get(url, stream=True).raw)

>>> image
```


![Photo of a car](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/car.jpg)


프로세서를 사용해 모델의 입력을 준비합니다. 프로세서는 크기 조정과 정규화로 모델에 맞게 이미지를 준비하는 이미지 프로세서와 텍스트 입력을 처리하는 토크나이저를 결합한 것입니다.

```py
>>> candidate_labels = ["tree", "car", "bike", "cat"]
# follows the pipeline prompt template to get same results
>>> candidate_labels = [f'This is a photo of {label}.' for label in candidate_labels]
>>> inputs = processor(images=image, text=candidate_labels, return_tensors="pt", padding=True)
```

입력을 모델에 전달하고 결과를 후처리합니다.

```py
>>> import torch

>>> with torch.no_grad():
...     outputs = model(**inputs)

>>> logits = outputs.logits_per_image[0]
>>> probs = logits.softmax(dim=-1).numpy()
>>> scores = probs.tolist()

>>> result = [
...     {"score": score, "label": candidate_label}
...     for score, candidate_label in sorted(zip(probs, candidate_labels), key=lambda x: -x[0])
... ]

>>> result
[{'score': 0.998572, 'label': 'car'},
 {'score': 0.0010570387, 'label': 'bike'},
 {'score': 0.0003393686, 'label': 'tree'},
 {'score': 3.1572064e-05, 'label': 'cat'}]
```
