<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/image_feature_extraction | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 이미지 특징 추출

[Colab에서 열기](https://colab.research.google.com/github/huggingface/notebooks/blob/main/transformers_doc/en/image_feature_extraction.ipynb)

이미지 특징 추출은 주어진 이미지에서 의미론적으로 의미 있는 특징을 추출하는 작업입니다. 이미지 유사도와 이미지 검색을 비롯한 많은 사용 사례가 있습니다. 또한 대부분의 컴퓨터 비전 모델은 작업별 헤드(이미지 분류, 객체 탐지 등)를 제거하고 특징을 얻는 방식으로 이미지 특징 추출에 사용할 수 있습니다. 이런 특징은 에지 검출, 모서리 검출 등 더 높은 수준에서 매우 유용합니다. 모델이 얼마나 깊은지에 따라 실제 세계에 대한 정보(예: 고양이의 생김새)를 담고 있을 수도 있습니다. 따라서 이런 출력은 특정 데이터세트로 새 분류기를 학습하는 데 사용할 수 있습니다.

이 가이드에서는 다음을 수행합니다.

- `image-feature-extraction` 파이프라인 위에 간단한 이미지 유사도 시스템을 구축하는 방법을 알아봅니다.
- 모델만 직접 사용한 추론으로 같은 작업을 수행합니다.

## `image-feature-extraction` 파이프라인을 사용한 이미지 유사도

어망 위에 앉아 있는 고양이 이미지가 두 장 있으며, 그중 하나는 생성된 이미지입니다.

```python
from PIL import Image
import requests

img_urls = ["https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/cats.png", "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/cats.jpeg"]
image_real = Image.open(requests.get(img_urls[0], stream=True).raw).convert("RGB")
image_gen = Image.open(requests.get(img_urls[1], stream=True).raw).convert("RGB")
```

파이프라인이 동작하는 모습을 살펴보겠습니다. 먼저 파이프라인을 초기화합니다. 모델을 전달하지 않으면 파이프라인은 자동으로 [google/vit-base-patch16-224](https://huggingface.co/google/vit-base-patch16-224)로 초기화됩니다. 유사도를 계산하려면 `pool`을 True로 설정하세요.

```python
import torch
from transformers import pipeline
from accelerate import Accelerator
# automatically detects the underlying device type (CUDA, CPU, XPU, MPS, etc.)
device = Accelerator().device
pipe = pipeline(task="image-feature-extraction", model="google/vit-base-patch16-384", device=device, pool=True)
```

`pipe`로 추론하려면 두 이미지를 모두 전달합니다.

```python
outputs = pipe([image_real, image_gen])
```

출력에는 두 이미지의 풀링된 임베딩이 있습니다.

```python
# get the length of a single output
print(len(outputs[0][0]))
# show outputs
print(outputs)

# 768
# [[[-0.03909236937761307, 0.43381670117378235, -0.06913255900144577,
```

유사도 점수를 얻으려면 임베딩을 유사도 함수에 전달해야 합니다.

```python
from torch.nn.functional import cosine_similarity

similarity_score = cosine_similarity(torch.Tensor(outputs[0]),
                                     torch.Tensor(outputs[1]), dim=1)

print(similarity_score)

# tensor([0.6043])
```

풀링하기 전의 마지막 은닉 상태를 얻으려면 `pool` 매개변수에 값을 전달하지 마세요. 기본값이 `False`입니다. 이 은닉 상태는 모델에서 나온 특징을 기반으로 새 분류기나 모델을 학습하는 데 유용합니다.

```python
pipe = pipeline(task="image-feature-extraction", model="google/vit-base-patch16-224", device=device)
outputs = pipe(image_real)
```

출력이 풀링되지 않았으므로 마지막 은닉 상태를 얻으며, 첫 번째 차원은 배치 크기이고 마지막 두 차원은 임베딩 형상입니다.

```python
import numpy as np
print(np.array(outputs).shape)
# (1, 197, 768)
```

## `AutoModel`을 사용해 특징과 유사도 얻기

transformers의 `AutoModel` 클래스를 사용해 특징을 얻을 수도 있습니다. `AutoModel`은 작업별 헤드 없이 모든 transformers 모델을 불러오므로 이를 사용해 특징을 얻을 수 있습니다.

```python
from transformers import AutoImageProcessor, AutoModel

processor = AutoImageProcessor.from_pretrained("google/vit-base-patch16-224")
model = AutoModel.from_pretrained("google/vit-base-patch16-224").to(device)
```

추론을 위한 간단한 함수를 작성해 보겠습니다. 먼저 입력을 `processor`에 전달하고 그 출력을 `model`에 전달합니다.

```python
def infer(image):
  inputs = processor(image, return_tensors="pt").to(device)
  outputs = model(**inputs)
  return outputs.pooler_output
```

이미지를 이 함수에 직접 전달하고 임베딩을 얻을 수 있습니다.

```python
embed_real = infer(image_real)
embed_gen = infer(image_gen)
```

임베딩으로 다시 유사도를 얻을 수 있습니다.

```python
from torch.nn.functional import cosine_similarity

similarity_score = cosine_similarity(embed_real, embed_gen, dim=1)
print(similarity_score)

# tensor([0.6061], device='cuda:0', grad_fn=<SumBackward1>)
```
