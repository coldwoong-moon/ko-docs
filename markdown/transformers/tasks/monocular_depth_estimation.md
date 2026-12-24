<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tasks/monocular_depth_estimation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 단안 깊이 추정

단안 깊이 추정은 한 장의 이미지에서 장면의 깊이 정보를 예측하는 컴퓨터 비전 작업입니다. 다시 말해, 하나의 카메라 시점에서 장면에 있는 객체까지의 거리를 추정하는 과정입니다.

단안 깊이 추정은 3D 재구성, 증강 현실, 자율 주행, 로봇 공학 등 다양하게 응용됩니다. 모델이 장면에 있는 객체와 그에 해당하는 깊이 정보 사이의 복잡한 관계를 이해해야 하므로 어려운 작업이며, 깊이 정보는 조명 조건, 가려짐, 질감 같은 요인의 영향을 받을 수 있습니다.

깊이 추정에는 크게 두 가지 범주가 있습니다.

- **절대 깊이 추정**: 이 작업 변형은 카메라로부터의 정확한 깊이 측정값을 제공하는 것을 목표로 합니다. 이 용어는 깊이를 미터나 피트 단위의 정밀한 측정값으로 제공하는 메트릭 깊이 추정과 같은 뜻으로 쓰입니다. 절대 깊이 추정 모델은 실제 거리를 나타내는 숫자 값이 있는 깊이 맵을 출력합니다.

- **상대 깊이 추정**: 상대 깊이 추정은 정밀한 측정값을 제공하지 않고 장면에 있는 객체나 점의 깊이 순서를 예측하는 것을 목표로 합니다. 이런 모델은 A와 B까지의 실제 거리 없이 장면의 어느 부분이 서로에 비해 더 가깝거나 먼지를 나타내는 깊이 맵을 출력합니다.

이 가이드에서는 최첨단 제로샷 상대 깊이 추정 모델인 [Depth Anything V2](https://huggingface.co/depth-anything/Depth-Anything-V2-Large)와 절대 깊이 추정 모델인 [ZoeDepth](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/zoedepth)로 추론하는 방법을 살펴봅니다.

!!! tip

    호환되는 모든 아키텍처와 체크포인트를 보려면 [깊이 추정](https://huggingface.co/tasks/depth-estimation) 작업 페이지를 확인하세요.


시작하기 전에 최신 버전의 Transformers를 설치해야 합니다.

```bash
pip install -q -U transformers accelerate
```

## 깊이 추정 파이프라인

깊이 추정을 지원하는 모델로 추론을 시험해 보는 가장 간단한 방법은 해당 [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)을 사용하는 것입니다.
[Hugging Face Hub의 체크포인트](https://huggingface.co/models?pipeline_tag=depth-estimation&sort=downloads)에서 파이프라인을 인스턴스화합니다.

```py
>>> from transformers import pipeline
>>> from accelerate import Accelerator
>>> import torch
>>> device = Accelerator().device
>>> checkpoint = "depth-anything/Depth-Anything-V2-base-hf"
>>> pipe = pipeline("depth-estimation", model=checkpoint, device=device)
```

다음으로 분석할 이미지를 고릅니다.

```py
>>> from PIL import Image
>>> import requests

>>> url = "https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg"
>>> image = Image.open(requests.get(url, stream=True).raw)
>>> image
```


![Photo of a bee](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/bee.jpg)


이미지를 파이프라인에 전달합니다.

```py
>>> predictions = pipe(image)
```

파이프라인은 항목이 두 개 있는 딕셔너리를 반환합니다. 첫 번째 항목인 `predicted_depth`는 각 픽셀의 깊이를 미터 단위로 표현한 값이 담긴 텐서입니다.
두 번째 항목인 `depth`는 깊이 추정 결과를 시각화한 PIL 이미지입니다.

시각화된 결과를 살펴보겠습니다.

```py
>>> predictions["depth"]
```


![Depth estimation visualization](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/depth-visualization.png)


## 수동으로 깊이 추정 추론하기

깊이 추정 파이프라인을 사용하는 방법을 살펴보았으니, 이제 같은 결과를 수동으로 재현하는 방법을 살펴보겠습니다.

먼저 [Hugging Face Hub의 체크포인트](https://huggingface.co/models?pipeline_tag=depth-estimation&sort=downloads)에서 모델과 관련 프로세서를 불러옵니다.
여기서는 앞에서와 같은 체크포인트를 사용합니다.

```py
>>> from transformers import AutoImageProcessor, AutoModelForDepthEstimation

>>> checkpoint = "Intel/zoedepth-nyu-kitti"

>>> image_processor = AutoImageProcessor.from_pretrained(checkpoint)
>>> model = AutoModelForDepthEstimation.from_pretrained(checkpoint).to(device)
```

크기 조정과 정규화 같은 필요한 이미지 변환을 처리하는 `image_processor`를 사용해 모델의 이미지 입력을 준비합니다.

```py
>>> pixel_values = image_processor(image, return_tensors="pt").pixel_values.to(device)
```

준비한 입력을 모델에 전달합니다.

```py
>>> import torch

>>> with torch.no_grad():
...     outputs = model(pixel_values)
```

결과를 후처리해 패딩을 제거하고 깊이 맵의 크기를 원본 이미지 크기에 맞게 조정합니다. `post_process_depth_estimation`은 `"predicted_depth"`가 있는 딕셔너리의 리스트를 출력합니다.

```py
>>> # ZoeDepth dynamically pads the input image. Thus we pass the original image size as argument
>>> # to `post_process_depth_estimation` to remove the padding and resize to original dimensions.
>>> post_processed_output = image_processor.post_process_depth_estimation(
...     outputs,
...     source_sizes=[(image.height, image.width)],
... )

>>> predicted_depth = post_processed_output[0]["predicted_depth"]
>>> depth = (predicted_depth - predicted_depth.min()) / (predicted_depth.max() - predicted_depth.min())
>>> depth = depth.detach().cpu().numpy() * 255
>>> depth = Image.fromarray(depth.astype("uint8"))
```

!!! tip

    [원래 구현](https://github.com/isl-org/ZoeDepth/blob/edb6daf45458569e24f50250ef1ed08c015f17a7/zoedepth/models/depth_model.py#L131)에서 ZoeDepth 모델은 원본 이미지와 뒤집은 이미지 모두에서 추론을 수행하고 그 결과를 평균합니다. <code>post_process_depth_estimation</code> 함수의 선택적 인수 <code>outputs_flipped</code>에 뒤집은 출력을 전달하면 이 작업을 대신 처리해 줍니다.
    <pre><code class="language-Python">&gt;&gt;&gt; with torch.no_grad():
    ...     outputs = model(pixel_values)
    ...     outputs_flipped = model(pixel_values=torch.flip(pixel_values, dims=[3]))
    &gt;&gt;&gt; post_processed_output = image_processor.post_process_depth_estimation(
    ...     outputs,
    ...     source_sizes=[(image.height, image.width)],
    ...     outputs_flipped=outputs_flipped,
    ... )
    </code></pre>


![Depth estimation visualization](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/tasks/depth-visualization-zoe.png)
