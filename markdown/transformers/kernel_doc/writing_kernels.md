<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/kernel_doc/writing_kernels | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 커널 작성하기

이 가이드에서는 상태 없는 `forward` 대체를 넘어서는 커널을 작성하는 방법을 설명합니다. 확장된 `KernelConfig` API가 지원하는 두 가지 기능을 다룹니다.

1. 매개변수 변환: 커널이 원래 모델과 다른 레이아웃의 가중치를 기대합니다(예: 이름이 바뀌거나 병합된 매개변수).
2. 모듈 융합: 커널이 인접한 여러 모듈을 융합된 구현 하나로 대체합니다.

기본 커널(매개변수 변경이 없는 상태 없는 `forward` 대체)은 [kernels](https://github.com/huggingface/kernels) 라이브러리 문서를 참고하세요.

## 두 클래스 패턴

자체 매개변수가 있는 커널은 모두 두 클래스 패턴을 따릅니다.

- `KernelName`: `forward` 패스만 있습니다. `kernels` 라이브러리는 상태 있는 커널 클래스를 허용하지 않으므로 이 클래스를 사용해 모델을 커널화합니다.
- `KernelNameLayout`: 매개변수를 보유하고, 체크포인트를 불러오기 전에 원래 모듈을 몽키 패치하는 `nn.Module`입니다. 런타임에 `kernelize`는 이 클래스의 `forward`를 `KernelName`의 `forward`로 대체합니다. `forward`를 정의할 필요는 없습니다. Transformers가 `KernelName.forward`와 시그니처가 같은 것을 자동으로 주입합니다.

!!! important

    명명 규칙은 엄격합니다. 레이아웃 클래스의 이름은 `{KernelName}Layout`이어야 하며 `KernelName`과 같은 모듈에 정의해야 합니다.


## 매개변수 변환

커널이 원래 모델 체크포인트와 다른 이름이나 다른 형상의 가중치를 기대할 때 이 패턴을 사용하세요.

`KernelNameLayout` 클래스는 대체하는 모듈과 `__init__` 시그니처가 같으며, 체크포인트 키를 새 매개변수 이름에 다시 매핑하는 방법을 Transformers에 알려 주는 `conversion_mapping` 클래스 어트리뷰트를 선언합니다(자세한 내용은 [동적 가중치 불러오기](../weightconverter.md) 참고).

```python
# layers.py
try:
    from transformers import Concatenate, WeightConverter
    from transformers.conversion_mapping import WeightRenaming
except ImportError:
    Concatenate = WeightConverter = WeightRenaming = None

import torch
import torch.nn as nn


class CustomRMSNormLayout(nn.Module):
    conversion_mapping = [...]  # rules that remap checkpoint keys to the new parameter names

    def __init__(self, hidden_size: int, eps: float = 1e-6):
        super().__init__()
        self.scale = nn.Parameter(torch.ones(hidden_size))
        self.variance_epsilon = eps


class CustomRMSNorm(nn.Module):
    def forward(self, hidden_states: torch.Tensor) -> torch.Tensor:
        input_dtype = hidden_states.dtype
        hidden_states = hidden_states.to(torch.float32)
        variance = hidden_states.pow(2).mean(-1, keepdim=True)
        hidden_states = hidden_states * torch.rsqrt(variance + self.variance_epsilon)
        return self.scale * hidden_states.to(input_dtype)
```

```python
# __init__.py
from . import layers
```

!!! note

    `kernels` 라이브러리는 `layers` 모듈(`layers.py` 또는 `layers/__init__.py`)을 통해 커널 클래스를 찾습니다. 커널 클래스와 레이아웃 클래스를 모두 `layers.py`에 직접 정의하고, 패키지의 `__init__.py`에서 `layers` 모듈을 노출하세요. Transformers는 `CustomRMSNorm`과 같은 모듈에서 `CustomRMSNormLayout`을 찾습니다.

    Transformers가 설치되지 않은 환경에서도 커널을 임포트할 수 있도록 `layers.py`에서 Transformers 전용 임포트(`WeightConverter`, `Concatenate`, `WeightRenaming`)를 가드로 보호하세요.


[`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)에 저장소와 클래스 이름을 전달해 이 커널을 불러옵니다. 키는 모델의 원래 모듈 클래스 이름입니다. 값은 저장소에 있는 (`Layout`이 아닌) `KernelName` 클래스를 가리킵니다.

값은 `"owner/repo:ClassName"` 문자열이거나 `(repo_string, metadata)` 튜플입니다. 튜플 형식에서는 `version` 또는 `revision`(하나 이상)을 전달하고, 선택적으로 `trust_remote_code`를 전달하세요. 메이저 커널 버전에는 `version`을, 태그, 브랜치 또는 커밋에는 `revision`을 사용합니다. 신뢰할 수 있는 `kernels-community` 조직 밖에서 불러오려면 `trust_remote_code=True`로 설정하세요. 문자열만 있으면 기본값은 `version=1`과 `trust_remode_code=False`입니다.

```python
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig({"RMSNorm": ("owner/my-kernel:CustomRMSNorm", {"trust_remote_code": True, "version": 1})})
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    kernel_config=kernel_config,
    device_map="auto",
)
```

모델을 불러올 때 Transformers는 다음을 수행합니다.

1. 저장소에서 `CustomRMSNorm`을 불러오고 같은 모듈에서 `CustomRMSNormLayout`을 찾습니다.
2. 모델의 모든 `RMSNorm`을 `CustomRMSNormLayout`으로 몽키 패치합니다.
3. `conversion_mapping`을 사용해 체크포인트 가중치를 다시 매핑해 새 매개변수 이름으로 불러옵니다.
4. `kernelize`를 호출해 `CustomRMSNormLayout.forward`를 `CustomRMSNorm.forward`로 대체합니다.

## 모듈 융합

커널이 인접한 여러 모듈을 융합된 구현 하나로 대체할 때 이 패턴을 사용하세요. 융합된 모듈은 여러 원래 모듈의 매개변수를 결합하므로, `KernelNameLayout.__init__`은 생성자 인수가 아니라 인스턴스화된 자식 모듈을 받습니다.

```python
# layers.py
try:
    from transformers import Concatenate, WeightConverter
    from transformers.conversion_mapping import WeightRenaming
except ImportError:
    Concatenate = WeightConverter = WeightRenaming = None

import torch
import torch.nn as nn


class RMSNormMLPLayout(nn.Module):
    conversion_mapping = [...]  # rules that remap checkpoint keys to the fused parameter names

    def __init__(self, norm, mlp):
        super().__init__()
        self.variance_epsilon = norm.variance_epsilon
        self.scale = nn.Parameter(torch.empty_like(norm.weight))
        self.gate_up_proj = nn.Linear(
            mlp.gate_proj.in_features,
            mlp.gate_proj.out_features + mlp.up_proj.out_features,
            bias=mlp.gate_proj.bias is not None,
            device=mlp.gate_proj.weight.device,
            dtype=mlp.gate_proj.weight.dtype,
        )
        self.down_proj = nn.Linear(
            mlp.down_proj.in_features,
            mlp.down_proj.out_features,
            bias=mlp.down_proj.bias is not None,
            device=mlp.down_proj.weight.device,
            dtype=mlp.down_proj.weight.dtype,
        )
        self.act_fn = mlp.act_fn


class RMSNormMLP(nn.Module):
    def forward(self, hidden_states: torch.Tensor) -> torch.Tensor:
        input_dtype = hidden_states.dtype
        hidden_states = hidden_states.to(torch.float32)
        variance = hidden_states.pow(2).mean(-1, keepdim=True)
        hidden_states = hidden_states * torch.rsqrt(variance + self.variance_epsilon)
        hidden_states = self.scale * hidden_states.to(input_dtype)
        gate, up = self.gate_up_proj(hidden_states).chunk(2, dim=-1)
        return self.down_proj(self.act_fn(gate) * up)
```

```python
# __init__.py
from . import layers
```

모듈을 융합하려면 `KernelConfig`의 키로 일반 문자열 대신 `(class_name, path_pattern)` 쌍의 튜플을 전달하세요. 모든 패턴은 같은 부모 모듈을 공유해야 합니다(Transformers는 그 부모의 자식을 융합함). `*` 와일드카드는 단일 경로 세그먼트와 일치합니다.

```python
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig(
    {
        (
            ("RMSNorm", "model.layers.*.post_attention_layernorm"),
            ("MLP",     "model.layers.*.mlp"),
        ): ("owner/my-kernel:RMSNormMLP", {"trust_remote_code": True, "version": 1}),
    }
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    kernel_config=kernel_config,
    device_map="auto",
)
```

모델을 불러올 때 Transformers는 다음을 수행합니다.

1. 저장소에서 `RMSNormMLP`를 불러오고 같은 모듈에서 `RMSNormMLPLayout`을 찾습니다.
2. `model.layers.*`에 있는 모든 디코더 레이어를 매칭하고, `__init__`이 `RMSNormMLPLayout(post_attention_layernorm, mlp)`를 호출하는 융합된 부모 클래스를 만듭니다.
3. 부모 모듈의 인터페이스를 유지하기 위해 남은 자식(`mlp`)을 `nn.Identity()`로 대체합니다.
4. `conversion_mapping`을 사용해 체크포인트 가중치를 다시 매핑합니다.
5. `kernelize`를 호출해 `RMSNormMLPLayout.forward`를 `RMSNormMLP.forward`로 대체합니다.

!!! tip

    융합 튜플에 있는 쌍의 순서가 `KernelNameLayout.__init__`에 전달되는 인수의 순서를 결정합니다.
