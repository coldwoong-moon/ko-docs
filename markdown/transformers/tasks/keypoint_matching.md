<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/keypoint_matching | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 키포인트 매칭

키포인트 매칭은 서로 다른 두 이미지에 나타나는 같은 객체에 속한 여러 관심 지점을 매칭합니다. 대부분의 최신 키포인트 매처는 이미지를 입력으로 받아 다음을 출력합니다.

- **키포인트 좌표(x,y):** 두 개의 리스트를 사용한, 첫 번째 이미지와 두 번째 이미지 사이의 픽셀 좌표 일대일 매핑. 첫 번째 리스트의 주어진 인덱스에 있는 각 키포인트는 두 번째 리스트의 같은 인덱스에 있는 키포인트와 매칭됩니다.
- **매칭 점수:** 키포인트 매칭에 할당된 점수.

이 튜토리얼에서는 [MatchAnything 프레임워크](https://huggingface.co/zju-community/matchanything_eloftr)로 학습된 `EfficientLoFTR` 모델로 키포인트 매칭을 추출하고 매칭을 다듬습니다. 이 모델은 매개변수가 1,600만 개뿐이며 CPU에서 실행할 수 있습니다. [`AutoModelForKeypointMatching`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForKeypointMatching) 클래스를 사용합니다.

```python
from transformers import AutoImageProcessor, AutoModelForKeypointMatching
import torch

processor = AutoImageProcessor.from_pretrained("zju-community/matchanything_eloftr")
model = AutoModelForKeypointMatching.from_pretrained("zju-community/matchanything_eloftr")
```

같은 관심 객체가 있는 이미지 두 장을 불러옵니다. 두 번째 사진은 1초 간격으로 찍은 것으로, 색상을 편집하고 추가로 자르고 회전했습니다.


![Bee](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg)
![Bee edited](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee_edited.jpg)


```python
from transformers.image_utils import load_image
image1 = load_image("https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg")
image2 = load_image("https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee_edited.jpg")

images = [image1, image2]
```

이미지를 프로세서에 전달하고 추론할 수 있습니다.

```python
inputs = processor(images, return_tensors="pt")
with torch.no_grad():
    outputs = model(**inputs)
```

출력을 후처리할 수 있습니다. threshold 매개변수는 출력 매칭에서 노이즈(낮은 신뢰도 임계값)를 정제하는 데 사용합니다.

```python
image_sizes = [[(image.height, image.width) for image in images]]

outputs = processor.post_process_keypoint_matching(outputs, image_sizes, threshold=0.2)
print(outputs)
```

출력은 다음과 같습니다.

```text
[{'keypoints0': tensor([[4514,  550],
          [4813,  683],
          [1972, 1547],
          ...
          [3916, 3408]], dtype=torch.int32),
  'keypoints1': tensor([[2280,  463],
          [2378,  613],
          [2231,  887],
          ...
          [1521, 2560]], dtype=torch.int32),
  'matching_scores': tensor([0.2189, 0.2073, 0.2414, ...
    ])}]
```

출력을 줄여서 표시했지만 매칭은 401개입니다!

```python
len(outputs[0]["keypoints0"])
# 401
```

프로세서의 [`visualize_keypoint_matching`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/efficientloftr#transformers.EfficientLoFTRImageProcessor.visualize_keypoint_matching) 메서드를 사용해 시각화할 수 있습니다.

```python
plot_images = processor.visualize_keypoint_matching(images, outputs)
plot_images
```

![Matched Image](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/matched_bees.png)

선택적으로 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline) API를 사용하고 작업을 `keypoint-matching`으로 설정할 수 있습니다.

```python
from transformers import pipeline 

image_1 = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg"
image_2 = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee_edited.jpg"

pipe = pipeline("keypoint-matching", model="zju-community/matchanything_eloftr")
pipe([image_1, image_2])
```

출력은 다음과 같습니다.

```bash
[{'keypoint_image_0': {'x': 2444, 'y': 2869},
  'keypoint_image_1': {'x': 837, 'y': 1500},
  'score': 0.9756593704223633},
 {'keypoint_image_0': {'x': 1248, 'y': 2819},
  'keypoint_image_1': {'x': 862, 'y': 866},
  'score': 0.9735618829727173},
 {'keypoint_image_0': {'x': 1547, 'y': 3317},
  'keypoint_image_1': {'x': 1436, 'y': 1500},
  ...
 }
]
```
