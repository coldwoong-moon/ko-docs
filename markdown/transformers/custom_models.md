<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/custom_models | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 모델 사용자 정의하기

Transformers 모델은 사용자 정의할 수 있도록 설계되었습니다. 모델의 코드는 Transformers 저장소의 [model](https://github.com/huggingface/transformers/tree/main/src/transformers/models) 하위 폴더에 모두 들어 있습니다. 각 폴더에는 `modeling.py`와 `configuration.py` 파일이 있습니다. 모델을 사용자 정의하려면 이 파일을 복사해 시작하세요.

!!! tip

    완전히 새로운 모델을 만든다면 처음부터 시작하는 편이 더 쉬울 수 있습니다. 그러나 Transformers의 기존 모델과 매우 비슷한 모델이라면 같은 설정과 모델 클래스를 재사용하거나 서브클래싱하는 편이 더 빠릅니다.


이 가이드에서는 ResNet 모델을 사용자 정의하고, [AutoClass](#autoclass) 지원을 활성화하고, Hub에 공유하는 방법을 보여 줍니다.

## 설정

기본 클래스 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)로 제공되는 설정에는 모델을 만드는 데 필요한 모든 정보가 들어 있습니다. 여기에서 사용자 정의 ResNet 모델의 어트리뷰트를 설정합니다. 어트리뷰트가 다르면 ResNet 모델 유형도 달라집니다.

설정을 사용자 정의할 때의 주요 규칙은 다음과 같습니다.

1. 사용자 정의 설정은 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)를 서브클래싱해야 합니다. 그래야 사용자 정의 모델이 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained), [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained), [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.push_to_hub) 같은 Transformers 모델의 모든 기능을 갖습니다.
2. [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)의 `__init__`은 모든 `kwargs`를 받아야 하며, 이를 슈퍼클래스의 `__init__`에 전달해야 합니다. [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)에는 사용자 정의 설정에서 지정한 것보다 더 많은 필드가 있으므로, [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained)로 설정을 불러올 때 사용자 정의 설정이 그 필드를 받아 슈퍼클래스에 전달해야 합니다.

!!! tip

    일부 매개변수의 유효성을 확인하는 것이 유용합니다. 아래 예제에서는 `block_type`과 `stem_type`이 미리 정의된 값 중 하나인지 확인하는 검사를 구현합니다.

    [AutoClass](#autoclass) 지원을 활성화하려면 설정 클래스에 `model_type`을 추가합니다.


```py
from transformers import PreTrainedConfig
from typing import List

class ResnetConfig(PreTrainedConfig):
    model_type = "custom-resnet"

    def __init__(
        self,
        block_type="bottleneck",
        layers: list[int] = [3, 4, 6, 3],
        num_classes: int = 1000,
        input_channels: int = 3,
        cardinality: int = 1,
        base_width: int = 64,
        stem_width: int = 64,
        stem_type: str = "",
        avg_down: bool = False,
        **kwargs,
    ):
        if block_type not in ["basic", "bottleneck"]:
            raise ValueError(f"`block_type` must be 'basic' or bottleneck', got {block_type}.")
        if stem_type not in ["", "deep", "deep-tiered"]:
            raise ValueError(f"`stem_type` must be '', 'deep' or 'deep-tiered', got {stem_type}.")

        self.block_type = block_type
        self.layers = layers
        self.num_classes = num_classes
        self.input_channels = input_channels
        self.cardinality = cardinality
        self.base_width = base_width
        self.stem_width = stem_width
        self.stem_type = stem_type
        self.avg_down = avg_down
        super().__init__(**kwargs)
```

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained)로 설정을 사용자 정의 모델 폴더 `custom-resnet`에 JSON 파일로 저장합니다.

```py
resnet50d_config = ResnetConfig(block_type="bottleneck", stem_width=32, stem_type="deep", avg_down=True)
resnet50d_config.save_pretrained("custom-resnet")
```

## 모델

이제 사용자 정의 ResNet 설정으로 모델을 만들고 사용자 정의할 수 있습니다. 모델은 기본 클래스 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 서브클래싱합니다. [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)와 마찬가지로 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하고 설정으로 슈퍼클래스를 초기화하면 저장하기와 불러오기 같은 Transformers의 기능이 사용자 정의 모델로 확장됩니다.

Transformers 모델은 `__init__` 메서드에서 `config` 객체를 받는 규칙을 따릅니다. `config` 객체를 여러 인수로 나누어 하위 레이어에 개별적으로 전달하는 대신, `config` 전체를 모델 하위 레이어에 전달합니다.

이렇게 모델을 작성하면 모든 하이퍼파라미터의 출처가 명확한 더 단순한 코드가 됩니다. 다른 Transformers 모델의 코드를 재사용하기도 더 쉽습니다.

은닉 상태를 출력하는 기본 ResNet 모델과 이미지 분류 헤드가 있는 ResNet 모델, 두 개를 만듭니다.

`__init__`의 끝에서 [`post_init`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.post_init)을 호출합니다. 이 메서드는 가중치를 초기화하고, [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)가 모델을 불러올 때 필요한 묶인(tied) 가중치를 기록합니다.


=== "ResnetModel"

    블록 유형과 클래스 사이의 매핑을 정의합니다. 나머지는 모두 설정 클래스를 ResNet 모델 클래스에 전달해 만듭니다.

    !!! tip

        [AutoClass](#autoclass) 지원을 활성화하려면 모델 클래스에 `config_class`를 추가합니다.


    ```py
    from transformers import PreTrainedModel
    from timm.models.resnet import BasicBlock, Bottleneck, ResNet
    from .configuration_resnet import ResnetConfig

    BLOCK_MAPPING = {"basic": BasicBlock, "bottleneck": Bottleneck}

    class ResnetModel(PreTrainedModel):
        config_class = ResnetConfig

        def __init__(self, config):
            super().__init__(config)
            block_layer = BLOCK_MAPPING[config.block_type]
            self.model = ResNet(
                block_layer,
                config.layers,
                num_classes=config.num_classes,
                in_chans=config.input_channels,
                cardinality=config.cardinality,
                base_width=config.base_width,
                stem_width=config.stem_width,
                stem_type=config.stem_type,
                avg_down=config.avg_down,
            )
            self.post_init()

        def forward(self, tensor):
            return self.model.forward_features(tensor)
    ```

=== "ResnetModelForImageClassification"

    레이블이 있으면 각 로짓의 손실을 계산하도록 `forward` 메서드를 다시 작성해야 합니다. 그 외에는 ResNet 모델 클래스가 같습니다.

    !!! tip

        [AutoClass](#autoclass) 지원을 활성화하려면 모델 클래스에 `config_class`를 추가합니다.


    ```py
    import torch

    class ResnetModelForImageClassification(PreTrainedModel):
        config_class = ResnetConfig

        def __init__(self, config):
            super().__init__(config)
            block_layer = BLOCK_MAPPING[config.block_type]
            self.model = ResNet(
                block_layer,
                config.layers,
                num_classes=config.num_classes,
                in_chans=config.input_channels,
                cardinality=config.cardinality,
                base_width=config.base_width,
                stem_width=config.stem_width,
                stem_type=config.stem_type,
                avg_down=config.avg_down,
            )
            self.post_init()

        def forward(self, tensor, labels=None):
            logits = self.model(tensor)
            if labels is not None:
                loss = torch.nn.functional.cross_entropy(logits, labels)
                return {"loss": loss, "logits": logits}
            return {"logits": logits}
    ```


모델은 어떤 출력 형식이든 반환할 수 있습니다. (`ResnetModelForImageClassification`처럼) 레이블이 있을 때 손실이 포함된 딕셔너리를 반환하면 사용자 정의 모델이 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)와 호환됩니다. 다른 출력 형식을 사용하려면 자체 학습 루프나 다른 학습 라이브러리가 필요합니다.

설정으로 사용자 정의 모델 클래스를 인스턴스화합니다.

```py
resnet50d = ResnetModelForImageClassification(resnet50d_config)
```

이제 사전 학습된 가중치를 모델에 불러오거나 처음부터 학습할 수 있습니다. 이 가이드에서는 사전 학습된 가중치를 불러옵니다.

[timm](https://hf.co/docs/timm/index) 라이브러리에서 사전 학습된 가중치를 불러온 다음 [load_state_dict](https://pytorch.org/docs/stable/generated/torch.nn.Module.html#torch.nn.Module.load_state_dict)로 사용자 정의 모델에 옮깁니다.

```py
import timm

pretrained_model = timm.create_model("resnet50d", pretrained=True)
resnet50d.model.load_state_dict(pretrained_model.state_dict())
```

## AutoClass

[AutoClass](models.md#model-classes) API는 주어진 모델에 맞는 아키텍처를 자동으로 불러오는 간편한 방법입니다. 사용자 정의 모델을 불러오는 사용자를 위해 활성화해 두면 편리합니다.

설정 클래스에 `model_type` 어트리뷰트(기존 모델 유형과 달라야 함)가, 모델 클래스에 `config_class` 어트리뷰트가 있는지 확인하세요. [`register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.register) 메서드로 사용자 정의 설정과 모델을 [AutoClass](models.md#model-classes) API에 추가합니다.

!!! tip

    [`AutoConfig.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoConfig.register)의 첫 번째 인수는 사용자 정의 설정 클래스의 `model_type` 어트리뷰트와 일치해야 하고, [`AutoModel.register`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModel.register)의 첫 번째 인수는 사용자 정의 모델 클래스의 `config_class`와 일치해야 합니다.


```py
from transformers import AutoConfig, AutoModel, AutoModelForImageClassification

AutoConfig.register("custom-resnet", ResnetConfig)
AutoModel.register(ResnetConfig, ResnetModel)
AutoModelForImageClassification.register(ResnetConfig, ResnetModelForImageClassification)
```

이제 사용자 정의 모델 코드가 [AutoClass](#autoclass) API와 호환됩니다. 사용자는 [AutoModel](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto)이나 [`AutoModelForImageClassification`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/auto#transformers.AutoModelForImageClassification) 클래스로 모델을 불러올 수 있습니다.

## 업로드

다른 사용자가 쉽게 불러와 사용할 수 있도록 사용자 정의 모델을 [Hub](https://hf.co/models)에 업로드합니다.

모델 디렉터리가 아래와 같이 올바르게 구성되어 있는지 확인하세요. 디렉터리에는 다음 파일이 있어야 합니다.

- `modeling.py`: `ResnetModel`과 `ResnetModelForImageClassification`의 코드가 들어 있습니다. 같은 디렉터리에 있는 한 다른 파일을 상대 임포트할 수 있습니다.

!!! warning

    Transformers의 모델 파일을 복사할 때는 `modeling.py` 파일 맨 위의 모든 상대 임포트를 Transformers에서 임포트하도록 바꾸세요.


- `configuration.py`: `ResnetConfig`의 코드가 들어 있습니다.
- `__init__.py`: 비어 있어도 되며, 이 파일이 있으면 Python에서 `resnet_model`을 모듈로 사용할 수 있습니다.

```bash
.
└── resnet_model
    ├── __init__.py
    ├── configuration_resnet.py
    └── modeling_resnet.py
```

모델을 공유하려면 ResNet 모델과 설정을 임포트합니다.

```py
from resnet_model.configuration_resnet import ResnetConfig
from resnet_model.modeling_resnet import ResnetModel, ResnetModelForImageClassification
```

모델과 설정 파일에서 코드를 복사합니다. AutoClass 객체가 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)로 저장되게 하려면 [`register_for_auto_class`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.register_for_auto_class) 메서드를 호출합니다. 그러면 AutoClass 객체와 매핑을 포함하도록 설정 JSON 파일이 수정됩니다.

모델에는 작업에 따라 알맞은 `AutoModelFor` 클래스를 고르세요.

```py
ResnetConfig.register_for_auto_class()
ResnetModel.register_for_auto_class("AutoModel")
ResnetModelForImageClassification.register_for_auto_class("AutoModelForImageClassification")
```

모델에 둘 이상의 작업을 매핑하려면 설정 JSON 파일의 `auto_map`을 직접 편집합니다.

```json
"auto_map": {
    "AutoConfig": "<your-repo-name>--<config-name>",
    "AutoModel": "<your-repo-name>--<config-name>",
    "AutoModelFor<Task>": "<your-repo-name>--<config-name>",    
},
```

설정과 모델을 만들고 사전 학습된 가중치를 불러옵니다.

```py
resnet50d_config = ResnetConfig(block_type="bottleneck", stem_width=32, stem_type="deep", avg_down=True)
resnet50d = ResnetModelForImageClassification(resnet50d_config)

pretrained_model = timm.create_model("resnet50d", pretrained=True)
resnet50d.model.load_state_dict(pretrained_model.state_dict())
```

이제 모델을 Hub에 푸시할 준비가 되었습니다. 명령줄이나 노트북에서 Hugging Face 계정에 로그인하세요.


=== "huggingface-CLI"

    ```bash
    hf auth login
    ```

=== "notebook"

    ```py
    from huggingface_hub import notebook_login

    notebook_login()
    ```


모델에서 [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.push_to_hub)를 호출해 Hub에 업로드합니다.

```py
resnet50d.push_to_hub("custom-resnet50d")
```

이제 사전 학습된 가중치, 설정, `modeling.py`, `configuration.py` 파일이 모두 네임스페이스 아래의 [저장소](https://hf.co/sgugger/custom-resnet50d)에 업로드되었습니다.

사용자 정의 모델은 Transformers 모델과 같은 모델링 코드를 사용하지 않으므로, 불러오려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `trust_remote_code=True`를 추가해야 합니다. 자세한 내용은 [사용자 정의 모델](models.md#custom-models) 불러오기 절을 참고하세요.
