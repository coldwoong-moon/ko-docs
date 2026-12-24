<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/heterogeneous_configurations | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 레이어별 설정

일부 체크포인트는 이질적입니다(레이어가 균일하지 않음). 한 레이어에는 더 작은 MLP가 있고, 다른 레이어에는 키-값 헤드가 더 적거나, 선택된 레이어의 레이아웃이 다르다면 하나의 전역 설정으로는 스택을 정확히 설명할 수 없습니다.

설정을 작성하거나 검사할 때, 그리고 모델 코드가 이를 소비할 때 [`PreTrainedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig)의 `per_layer_config`를 사용해 이런 차이를 기록하세요. 각 항목에는 전역 설정과 다른 것만 저장하고 나머지는 상속합니다.

!!! note

    이질적 설정은 고급 기능입니다. 이질적 레이아웃이 흔하거나 중요한 아키텍처가 되면, `per_layer_config`에 의존하기보다 아키텍처 구현에서 명시적으로 모델링하도록 노력할 것입니다. 명시적인 아키텍처가 있다면 그것을 사용하세요.


아래 모델은 이질적 체크포인트입니다. 스택의 레이어가 균일하지 않습니다. 표준 아키텍처에 `per_layer_config`를 사용하는 대신 `block_configs`와 자체 `model_type`이 있는 전용 아키텍처를 사용합니다.

| 모델 | 파생 원본 |
|---|---|
| [nvidia/Llama-3_3-Nemotron-Super-49B-v1_5](https://huggingface.co/nvidia/Llama-3_3-Nemotron-Super-49B-v1_5) | [meta-llama/Llama-3.3-70B-Instruct](https://huggingface.co/meta-llama/Llama-3.3-70B-Instruct) |
| [nvidia/Llama-3_1-Nemotron-Ultra-253B-v1](https://huggingface.co/nvidia/Llama-3_1-Nemotron-Ultra-253B-v1) | [meta-llama/Llama-3.1-405B-Instruct](https://huggingface.co/meta-llama/Llama-3.1-405B-Instruct) |
| [nvidia/gpt-oss-puzzle-88B](https://huggingface.co/nvidia/gpt-oss-puzzle-88B) | [openai/gpt-oss-120b](https://huggingface.co/openai/gpt-oss-120b) |
| [nvidia/NVIDIA-Nemotron-Labs-3-Puzzle-75B-A9B-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-3-Puzzle-75B-A9B-BF16) | [nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Super-120B-A12B-BF16) |

## 레이어별 재정의 정의하기

레이어 인덱스를 어트리뷰트 재정의에 매핑한 `per_layer_config`를 [`LlamaConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/model_doc/llama#transformers.LlamaConfig)에 전달하세요. 레이어 인덱스는 0부터 시작합니다. 전역 설정과 다른 어트리뷰트만 지정하면 됩니다.

`per_layer_config`는 설정 값을 기록하고 결정합니다. 그 자체로 모델이 만드는 모듈이나 모듈의 실행 방식을 바꾸지는 않습니다. 크기 재정의나 `skip`을 적용하려면 각 레이어를 생성하거나 실행할 때 결정된 레이어별 설정을 읽는 모델 코드가 필요합니다. 현재 `LlamaModel`은 모든 `LlamaDecoderLayer`를 전역 설정으로 생성하므로, 아래의 `skip` 항목은 `from_pretrained` 후에 모듈을 제거하지 않고 설정 값으로 남습니다.

다음 예제는 네 레이어의 재정의를 기록합니다. 레이어 5는 더 작은 MLP를, 레이어 11은 더 적은 키-값 헤드를 사용하고, 레이어 23과 27은 이를 지원하는 아키텍처를 위해 `skip` 값을 기록합니다.

```py
from transformers import LlamaConfig


config = LlamaConfig(
    hidden_size=4096,
    intermediate_size=14336,
    num_hidden_layers=32,
    num_attention_heads=32,
    num_key_value_heads=8,
    per_layer_config={
        # Use a smaller MLP in one layer.
        5: {"intermediate_size": 8192},

        # Use fewer key-value heads in another layer.
        11: {"num_key_value_heads": 4},

        # Record a request to skip the MLP in architectures that support it.
        23: {"skip": ["mlp"]},

        # Record a request to skip attention in architectures that support it.
        27: {"skip": ["attention"]},
    },
)
```

아키텍처가 건너뛸 수 있는 서브모듈(예: `"mlp"`와 `"attention"`)은 아키텍처마다 정의됩니다.
`skip`은 리스트를 받으므로 한 레이어에 서브모듈 재정의를 둘 이상 기록할 수 있습니다.

`config.per_layer_config[layer_idx]`에 접근하면 결정된 레이어 설정이 반환됩니다. 결정된 설정은 전역 설정과 해당 레이어의 재정의를 결합한 것입니다.

```py
# Layer 0 does not define overrides, so it inherits the global values.
config.per_layer_config[0].intermediate_size
# 14336

config.per_layer_config[0].num_key_value_heads
# 8

# Layer 5 overrides the MLP intermediate size.
config.per_layer_config[5].intermediate_size
# 8192

# Layer 11 overrides the number of key-value heads.
config.per_layer_config[11].num_key_value_heads
# 4

# Layer 23 records an MLP skip.
config.per_layer_config[23].skip
# ["mlp"]

# Layer 27 records an attention skip.
config.per_layer_config[27].skip
# ["attention"]
```

`per_layer_config`를 사용하는 설정은 다른 설정과 마찬가지로 [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.save_pretrained)와 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/configuration#transformers.PreTrainedConfig.from_pretrained) 왕복을 지원합니다.

각 아키텍처는 레이어 수준에서 어떤 어트리뷰트를 소비하는지 코드에 정의합니다. `per_layer_config`는 이런 레이어 수준의 차이를 기록하고 전역 설정을 기준으로 결정하는 메커니즘을 제공합니다.

## 전역 어트리뷰트 접근

레이어별 재정의가 있는 어트리뷰트에는 모델 전체에 해당하는 단일 값이 없습니다. `num_key_value_heads`는 대부분의 레이어에서 `8`이고 선택된 레이어에서 `4`일 수 있습니다. 레이어 컨텍스트 밖에서 `config.num_key_value_heads`를 읽는 것은 모호합니다.

기본적으로 이렇게 접근하면 `AmbiguousGlobalPerLayerAttributeError`가 발생하고 `config.per_layer_config[layer_idx]`를 사용하도록 안내합니다. 어트리뷰트는 여전히 전역 설정에 존재하므로 이는 `AttributeError`가 아닙니다. 그래도 레이어 인덱스 없이 그 전역 값을 읽는 것은 잘못입니다. 전역 `num_key_value_heads`로 키-값 캐시를 만드는 코드는 일부 레이어의 크기를 잘못 정하게 됩니다.

전역 폴백이 의도적으로 필요하고 이질적 설정을 처리할 수 있을 때만 `allow_global_per_layer_attribute_access=True`로 설정하세요. 그러면 전역 접근이 허용됩니다. 경고는 한 번 표시됩니다.

```py
config = LlamaConfig(
    hidden_size=4096,
    intermediate_size=14336,
    num_hidden_layers=32,
    num_attention_heads=32,
    num_key_value_heads=8,
    allow_global_per_layer_attribute_access=True,
    per_layer_config={
        11: {"num_key_value_heads": 4},
    },
)

config.num_key_value_heads
# 8
# Emits a one-time warning because num_key_value_heads has a per-layer override.
```

## 직렬화

`per_layer_config`는 기본적으로 희소하게 직렬화되며, 재정의가 없는 레이어는 생략됩니다. 전역 값과 일치하는 재정의된 어트리뷰트도 생략됩니다.

```py
from transformers import LlamaConfig


config = LlamaConfig(
    hidden_size=4096,
    intermediate_size=14336,
    num_hidden_layers=4,
    num_attention_heads=32,
    num_key_value_heads=8,
    per_layer_config={
        0: {"num_key_value_heads": 8},
        2: {"num_key_value_heads": 4},
    },
)

config.to_dict()["per_layer_config"]
# {"2": {"num_key_value_heads": 4}}
```

`per_layer_config`에 나타난 어트리뷰트에 대해 모든 레이어를 포함하려면 `serialize_explicit_per_layer_config=True`로 설정하세요. 일부 값이 여전히 전역 설정과 일치할 때 레이어 레이아웃을 살펴보기가 더 쉬워집니다.

```py
explicit_config = LlamaConfig(
    hidden_size=4096,
    intermediate_size=14336,
    num_hidden_layers=4,
    num_attention_heads=32,
    num_key_value_heads=8,
    serialize_explicit_per_layer_config=True,
    per_layer_config={
        0: {"num_key_value_heads": 8},
        2: {"num_key_value_heads": 4},
    },
)

serialized_per_layer_config = explicit_config.to_dict()["per_layer_config"]

serialized_per_layer_config
# {
#     "0": {"num_key_value_heads": 8},
#     "1": {"num_key_value_heads": 8},
#     "2": {"num_key_value_heads": 4},
#     "3": {"num_key_value_heads": 8},
# }
```

간결한 설정에는 희소 직렬화를, 가독성이나 도구를 위해 전체 레이어별 레이아웃이 필요할 때는 명시적 직렬화를 사용하세요.
