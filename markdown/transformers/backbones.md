<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/backbones | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 백본

객체 탐지나 이미지 분할 같은 고수준 컴퓨터 비전 작업은 여러 모델을 함께 사용해 예측을 생성합니다. *백본*, 넥, 헤드에 각각 별도의 모델을 사용합니다. 백본은 입력 이미지에서 유용한 특징을 추출해 특징 맵으로 만들고, 넥은 특징 맵을 결합하고 처리하며, 헤드는 이를 사용해 예측합니다.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/Backbone.png)


[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)로 백본을 불러오고 `out_indices` 매개변수로 특징 맵을 추출할 레이어를 인덱스로 지정합니다.

```py
from transformers import AutoBackbone

model = AutoBackbone.from_pretrained("microsoft/swin-tiny-patch4-window7-224", out_indices=(1,))
```

이 가이드에서는 백본 클래스, [timm](https://hf.co/docs/timm/index) 라이브러리의 백본, 백본으로 특징을 추출하는 방법을 설명합니다.

## 백본 클래스

백본 클래스는 두 가지입니다.

- [`BackboneMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.backbone_utils.BackboneMixin)은 백본을 불러올 수 있게 하며, 설정에서 특징 맵과 인덱스를 추출하는 함수를 포함합니다.
- [`BackboneConfigMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.backbone_utils.BackboneConfigMixin)은 백본 설정의 특징 맵과 인덱스를 설정하고 정렬하고 확인할 수 있게 합니다.

어떤 모델이 백본을 지원하는지는 [백본](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones) API 문서에서 확인하세요.

Transformers 백본을 불러오는 방법은 [`AutoBackbone`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.AutoBackbone)과 모델별 백본 클래스, 두 가지입니다.


=== "AutoBackbone"

    [AutoClass](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto) API는 지원되는 경우 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)로 사전 학습된 비전 모델을 백본으로 자동으로 불러옵니다.

    `out_indices` 매개변수를 특징 맵을 얻으려는 레이어로 설정합니다. 레이어의 이름을 안다면 `out_features`를 사용할 수도 있습니다. 두 매개변수는 서로 바꿔 사용할 수 있지만, 둘 다 사용한다면 같은 레이어를 가리키는지 확인하세요.

    `out_indices`나 `out_features`를 사용하지 않으면 백본은 마지막 레이어의 특징 맵을 반환합니다. 아래 예제 코드는 `out_indices=(1,)`을 사용해 첫 번째 레이어의 특징 맵을 얻습니다.


    ![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/transformers/Swin%20Stage%201.png)


    ```py
    from transformers import AutoImageProcessor, AutoBackbone

    model = AutoBackbone.from_pretrained("microsoft/swin-tiny-patch4-window7-224", out_indices=(1,))
    ```

=== "model-specific backbone"

    모델이 백본을 지원하는 것을 안다면 백본과 넥을 모델 설정에 직접 불러올 수 있습니다. 설정을 모델에 전달해 작업에 맞게 초기화합니다.

    아래 예제는 [MaskFormer](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/maskformer) 인스턴스 분할 헤드에서 사용할 [ResNet](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/resnet) 백본과 넥을 불러옵니다.

    설정으로 초기화하면 무작위 가중치로 모델이 만들어집니다. 사전 학습된 모델을 불러오려면 `from_pretrained` API를 사용하세요.

    ```py
    from transformers import AutoConfig, MaskFormerConfig, MaskFormerForInstanceSegmentation

    backbone_config = AutoConfig.from_pretrained("microsoft/resnet-50")
    config = MaskFormerConfig(backbone_config=backbone_config)
    model = MaskFormerForInstanceSegmentation(config)
    ```

    백본 설정을 따로 불러온 다음 모델 설정의 `backbone_config`에 전달하는 방법도 있습니다.

    ```py
    from transformers import MaskFormerConfig, MaskFormerForInstanceSegmentation, ResNetConfig

    # instantiate backbone configuration
    backbone_config = ResNetConfig()
    # load backbone in model
    config = MaskFormerConfig(backbone_config=backbone_config)
    # attach backbone to model head
    model = MaskFormerForInstanceSegmentation(config)
    ```


## timm 백본

[timm](https://hf.co/docs/timm/index)은 학습과 추론을 위한 비전 모델 모음입니다. Transformers는 [`TimmBackbone`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.models.timm_backbone.TimmBackbone)과 [`TimmBackboneConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.models.timm_backbone.TimmBackboneConfig) 클래스로 timm 모델을 백본으로 지원합니다. `backbone`에 필요한 백본 체크포인트를 설정하면 가중치가 무작위로 초기화된 Timm 백본 모델이 만들어집니다.

```py
from transformers import MaskFormerConfig, MaskFormerForInstanceSegmentation, TimmBackboneConfig

backbone_config = TimmBackboneConfig(backbone="resnet50", out_indices=[-1])
config = MaskFormerConfig(backbone_config=backbone_config)
model = MaskFormerForInstanceSegmentation(config)
```

[`TimmBackboneConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.models.timm_backbone.TimmBackboneConfig) 클래스를 명시적으로 호출해 사전 학습된 timm 백본을 불러오고 만들 수도 있습니다.

```py
from transformers import TimmBackboneConfig

backbone_config = TimmBackboneConfig("resnet50")
```

백본 설정을 모델 설정에 전달하고, 백본과 함께 모델 헤드 [`MaskFormerForInstanceSegmentation`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/maskformer#transformers.MaskFormerForInstanceSegmentation)을 인스턴스화합니다.

```py
from transformers import MaskFormerConfig, MaskFormerForInstanceSegmentation

config = MaskFormerConfig(backbone_config=backbone_config)
model = MaskFormerForInstanceSegmentation(config)
```

## 특징 추출

백본은 이미지 특징을 추출하는 데 사용됩니다. 이미지를 백본에 통과시켜 특징 맵을 얻습니다.

이미지를 불러와 전처리하고 백본에 전달합니다. 아래 예제는 첫 번째 레이어에서 특징 맵을 추출합니다.

```py
from transformers import AutoImageProcessor, AutoBackbone
import torch
from PIL import Image
import requests

model = AutoBackbone.from_pretrained("microsoft/swin-tiny-patch4-window7-224", out_indices=(1,))
processor = AutoImageProcessor.from_pretrained("microsoft/swin-tiny-patch4-window7-224")

url = "http://images.cocodataset.org/val2017/000000039769.jpg"
image = Image.open(requests.get(url, stream=True).raw)

inputs = processor(image, return_tensors="pt")
outputs = model(**inputs)
```

특징은 출력의 `feature_maps` 어트리뷰트에 저장되며 여기에서 접근합니다.

```py
feature_maps = outputs.feature_maps
list(feature_maps[0].shape)
[1, 96, 56, 56]
```
