<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 백본

백본은 객체 탐지, 이미지 분류 같은 상위 수준의 컴퓨터 비전 작업을 위해 특징 추출에 사용하는 모델입니다. Transformers는 사전 학습된 모델 가중치에서 Transformers 백본을 초기화하는 [`AutoBackbone`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.AutoBackbone) 클래스와 두 개의 유틸리티 클래스를 제공합니다.

* [`BackboneMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.backbone_utils.BackboneMixin)은 Transformers 또는 [timm](https://hf.co/docs/timm/index)에서 백본을 초기화할 수 있게 하며, 출력 특징과 인덱스를 반환하는 함수를 포함합니다.
* [`BackboneConfigMixin`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.backbone_utils.BackboneConfigMixin)은 백본 설정의 출력 특징과 인덱스를 설정합니다.

[timm](https://hf.co/docs/timm/index) 모델은 [`TimmBackbone`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.models.timm_backbone.TimmBackbone)과 [`TimmBackboneConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/backbones#transformers.models.timm_backbone.TimmBackboneConfig) 클래스로 불러옵니다.

다음 모델에서 백본을 지원합니다.

* [BEiT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/beit)
* [BiT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/bit)
* [ConvNext](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/convnext)
* [ConvNextV2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/convnextv2)
* [DiNAT](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/dinat)
* [DINOV2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/dinov2)
* [FocalNet](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/focalnet)
* [MaskFormer](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/maskformer)
* [ResNet](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/resnet)
* [Swin Transformer](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/swin)
* [Swin Transformer v2](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/swinv2)
* [ViTDet](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/vitdet)

## AutoBackbone


### `transformers.AutoBackbone` {#transformers.AutoBackbone}

```python
class transformers.AutoBackbone(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/models/auto/modeling_auto.py#L2716)


## BackboneMixin


### `transformers.backbone_utils.BackboneMixin` {#transformers.backbone_utils.BackboneMixin}

```python
class transformers.backbone_utils.BackboneMixin(*args, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L189)

#### `post_init` {#transformers.backbone_utils.BackboneMixin.post_init}

```python
post_init()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L215)

백본은 항상 출력을 캡처하므로 캡처 훅을 항상 설치하도록 `post_init`을 재정의합니다. 모듈이 이미 인스턴스화되어 있어야 하므로 `post_init`에서 해야 합니다. 첫 번째 훅 설치에는 그래프 단절이 필요하거나 생성되며 이것이 `model = torch.compile(model...)` 같은 외부 사용자 호출과 충돌할 수 있는데, 이렇게 하면 `torch.compile`과의 혼선을 일부 피할 수 있습니다.


## BackboneConfigMixin


### `transformers.backbone_utils.BackboneConfigMixin` {#transformers.backbone_utils.BackboneConfigMixin}

```python
class transformers.backbone_utils.BackboneConfigMixin()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L37)

백본 설정의 `out_features`와 `out_indices` 어트리뷰트를 처리하도록 지원하는 믹스인입니다.

#### `set_output_features_output_indices` {#transformers.backbone_utils.BackboneConfigMixin.set_output_features_output_indices}

```python
set_output_features_output_indices(out_features: list | None, out_indices: list | None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L42)

출력 인덱스와 특징을 새 값으로 설정하고 지정한 `stage_names`에 맞춥니다. 입력 중 하나가 주어지지 않으면 지정한 `stage_names`에 해당하는 `out_features` 또는 `out_indices`를 찾습니다.

**매개변수:**

- **`out_features`** (`list[str]`, *선택*):

    백본이 출력할 특징의 이름입니다. 제공하지 않으면 기본값은 `config._out_features`입니다.

- **`out_indices`** (`list[int]` 또는 `tuple[int]`, *선택*):

    백본이 출력할 특징의 인덱스입니다. 제공하지 않으면 기본값은 `config._out_indices`입니다.

#### `verify_out_features_out_indices` {#transformers.backbone_utils.BackboneConfigMixin.verify_out_features_out_indices}

```python
verify_out_features_out_indices()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L78)

out_indices와 out_features가 지정한 stage_names에 대해 유효한지 확인합니다.

#### `to_dict` {#transformers.backbone_utils.BackboneConfigMixin.to_dict}

```python
to_dict()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/backbone_utils.py#L151)

이 인스턴스를 파이썬 딕셔너리로 직렬화합니다. `out_features`와 `out_indices` 어트리뷰트를 포함하도록 `PreTrainedConfig`의 기본 `to_dict()`를 재정의합니다.


## TimmBackbone


### `transformers.models.timm_backbone.TimmBackbone` {#transformers.models.timm_backbone.TimmBackbone}

```python
class transformers.models.timm_backbone.TimmBackbone(
    config: TimmBackboneConfig,
    **kwargs,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/models/timm_backbone/modeling_timm_backbone.py#L35)

timm 모델을 백본으로 사용하기 위한 래퍼 클래스입니다. 같은 API를 유지하면서 timm 모델을 라이브러리의 다른 모델과 서로 바꿔 사용할 수 있게 합니다.


## TimmBackboneConfig


### `transformers.models.timm_backbone.TimmBackboneConfig` {#transformers.models.timm_backbone.TimmBackboneConfig}

```python
class transformers.models.timm_backbone.TimmBackboneConfig(
    transformers_version: str | None = None,
    architectures: list[str] | None = None,
    output_hidden_states: bool | None = False,
    return_dict: bool | None = True,
    dtype: str | torch.dtype | None = None,
    chunk_size_feed_forward: int = 0,
    is_encoder_decoder: bool = False,
    id2label: dict[int, str] | dict[str, str] | None = None,
    label2id: dict[str, int] | dict[str, str] | None = None,
    problem_type: Literal['regression', 'single_label_classification', 'multi_label_classification'] | None = None,
    backbone: str | None = None,
    num_channels: int = 3,
    features_only: bool = True,
    _out_indices: list[int] | None = None,
    freeze_batch_norm_2d: bool = False,
    output_stride: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/models/timm_backbone/configuration_timm_backbone.py#L26)

backbone (`str`, *선택*): 불러올 timm 체크포인트입니다. features_only (`bool`, *선택*, 기본값 `True`): 특징만 출력할지, 아니면 로짓도 출력할지 여부입니다. freeze_batch_norm_2d (`bool`, *선택*, 기본값 `False`): 제공된 모듈의 모든 `BatchNorm2d` 및 `SyncBatchNorm` 레이어를 `FrozenBatchNorm2d`로 변환합니다.

**예제:**

```python
>>> from transformers import TimmBackboneConfig, TimmBackbone

>>> # Initializing a timm backbone
>>> configuration = TimmBackboneConfig("resnet50")

>>> # Initializing a model from the configuration
>>> model = TimmBackbone(configuration)

>>> # Accessing the model configuration
>>> configuration = model.config
```
