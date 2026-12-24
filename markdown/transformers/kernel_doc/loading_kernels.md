<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/kernel_doc/loading_kernels | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 커널 불러오기

커널은 표준 PyTorch 연산을 그대로 대체하는 방식으로 동작합니다. 모델 코드를 손상하지 않고 `forward` 메서드를 최적화된 커널 구현으로 바꿉니다.

이 가이드에서는 추론을 가속하기 위해 커널을 불러오는 방법을 보여 줍니다.

지원되는 버전의 [kernels](https://github.com/huggingface/kernels) 패키지와 함께 Transformers를 설치하세요.

```bash
pip install -U "transformers[kernels]"
```

디바이스에서 사용할 수 있는 가장 성능이 좋은 커널을 Hub에서 불러오려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 `use_kernels=True`로 설정하세요. 이렇게 하면 지원되는 PyTorch 연산이 커널 구현으로 대체됩니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    device_map="auto"
)
```

기본 매핑은 모델, 디바이스, 실행 모드에 따라 다릅니다. 아래 표는 표시된 디바이스의 일반적인 Hub 저장소를 나열합니다. 특정 조합에 등록된 커널이 없으면 연산은 표준 PyTorch로 폴백합니다.

| 연산 | NVIDIA(CUDA) | AMD(ROCm) | Intel(XPU) |
|---|---|---|---|
| RMSNorm | `kernels-community/liger-kernels` | `kernels-community/liger-kernels` | `kernels-community/rmsnorm` |
| 활성화 함수(GELU 변형, SiLU) | `kernels-community/activation` | `kernels-community/activation` | `kernels-community/activation` |
| Mamba SSM(인과 conv1d, 선택적 스캔, 청크 스캔) | `kernels-community/mamba-ssm` | `kernels-community/mamba-ssm` | `kernels-community/mamba-ssm` |
| 선형 어텐션(Gated DeltaNet, Kimi Delta Attention, 게이트 RMSNorm) | `kernels-community/fla` | `kernels-community/fla` | `kernels-community/fla` |
| 로터리 임베딩 | `kernels-community/rotary` | `kernels-community/aiter-rope` | `kernels-community/rotary` |
| 변형 가능 어텐션 | `kernels-community/deformable-detr` | `kernels-community/deformable-detr` | - |
| Inkling 2 동적 짧은 conv | `kernels-community/dynamic-conv1d` | `kernels-community/dynamic-conv1d` | `kernels-community/dynamic-conv1d` |

이 표가 전부는 아닙니다. 모델은 추가 레이어와 함수를 등록할 수 있으며, 일부 매핑은 특정 실행 모드에서만 사용할 수 있습니다.

!!! note

    AMD GPU는 PyTorch에서 디바이스 유형을 `cuda`로 보고합니다. Transformers는 런타임에 ROCm을 감지하고, 지원되는 연산을 `kernels-community/aiter-rope` 같은 [AITER](https://github.com/ROCm/aiter) 빌드를 포함한 위의 AMD 커널로 라우팅합니다. 디바이스 유형을 직접 설정할 필요가 없습니다.


사용할 수 있는 커널은 [kernels-community](https://huggingface.co/kernels-community) 조직에서 찾아보세요.

## 어텐션 커널

`attn_implementation` 인수로 Hub에서 어텐션 커널을 불러옵니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="kernels-community/flash-attn2",
    device_map="auto"
)
```

어텐션 커널의 경우 `kernels-community` 저장소(신뢰할 수 있음. 앞으로 신뢰할 수 있는 저장소를 더 추가할 수 있음)에 속하지 않는 것은 모두 추가로 `allow_all_kernels=True` kwarg를 사용해야 합니다(HF가 아닌 모델의 `trust_remote_code=True` kwarg와 비슷함). 커널을 불러오면 호스트 머신에서 임의의 코드가 실행될 수 있고 모든 저장소를 검증할 수는 없으므로 명시적으로 허용해야 합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="random-repo/random-attention",
    allow_all_kernels=True,
    device_map="auto"
)
```

어텐션 같은 특정 커널은 여러 형식을 받습니다.

- `@v2.1.0`은 특정 태그나 브랜치로 고정합니다.
- `@>=2.0,<3.0`은 유의적 버전 제약을 설정합니다.

```py
from transformers import AutoModelForCausalLM

# pin to a specific version
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="kernels-community/flash-attn2@v2.1.0",
    device_map="auto"
)
# use semantic versioning constraints
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="kernels-community/flash-attn2@>=2.0,<3.0",
    device_map="auto"
)
```

### FlashAttention 폴백

컴파일된 `flash-attn` 패키지가 설치되어 있지 않거나 디바이스가 CUDA가 아닐 때 `attn_implementation="flash_attention_2"`, `"flash_attention_3"` 또는 `"flash_attention_4"`를 요청하면 해당하는 Hub 커널로 폴백합니다.

!!! note

    FlashAttention-4 지원은 베타입니다. API와 동작이 변경될 수 있습니다.


```py
from transformers import AutoModelForCausalLM

# uses the compiled flash-attn package if present, otherwise the kernels-community/flash-attn2 Hub kernel
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="flash_attention_2",
    device_map="auto",
)
```

## 모드 인식

커널은 PyTorch의 `model.training` 상태를 기준으로 [학습](https://docs.pytorch.org/docs/stable/generated/torch.nn.Module.html#torch.nn.Module.train) 모드와 [추론](https://docs.pytorch.org/docs/stable/generated/torch.nn.Module.html#torch.nn.Module.eval) 모드에 자동으로 맞춰집니다.

```py
import torch
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    device_map="auto"
)

# Switch to inference mode - uses inference-optimized kernels
model.eval()
with torch.no_grad():
    output = model.generate(input_ids, max_new_tokens=50)

# Switch to training mode - uses training-optimized kernels with gradient support
model.train()
loss = model(input_ids, labels=labels).loss
loss.backward()
```

[`kernelize`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.kernelize) 함수의 `mode` 인수로 학습 모드와 추론 모드를 명시적으로 활성화하세요. 학습 모드는 추가로 torch.compile 모드도 지원합니다.

```py
from kernels import Mode
from transformers import kernelize

# inference optimized kernels
kernelize(model, mode=Mode.INFERENCE)

# training optimized kernels
kernelize(model, mode=Mode.TRAINING)

# training and torch-compile friendly kernels
kernelize(model, mode=Mode.TRAINING | Mode.TORCH_COMPILE)
```

## KernelConfig

[`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)는 모델에서 사용할 커널을 사용자 지정합니다.

`kernel_mapping`의 키는 모델이 등록한 이름입니다. `"RMSNorm"` 같은 레이어나 `"rotary_pos_emb"` 같은 등록된 함수를 가리킬 수 있습니다. `:` 구분자는 저장소 안의 특정 커널 항목을 지정하고 이를 해당 레이어나 함수에 매핑합니다.

```py
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig(
    kernel_mapping={
        "RMSNorm": "kernels-community/liger-kernels:LigerRMSNorm",
    }
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    attn_implementation="kernels-community/flash-attn2",
    use_kernels=True,
    kernel_config=kernel_config,
    device_map="auto"
)
```

디바이스 유형마다 다른 커널 구현을 지정하세요.

```py
from transformers import KernelConfig

kernel_config = KernelConfig(
    kernel_mapping={
        "RMSNorm": {
            "cuda": "kernels-community/liger-kernels:LigerRMSNorm",
            "rocm": "kernels-community/liger-kernels:LigerRMSNorm",
            "xpu": "kernels-community/rmsnorm:RMSNorm"
        }
    }
)
```

### 커널 메타데이터

불러올 커널 빌드를 제어하려면 메타데이터 딕셔너리를 추가하세요.

| 옵션 | 설명 | 기본값 |
|---|---|---|
| `version` | 커널 저장소의 메이저 버전. `2`는 저장소의 `v2` 브랜치에 있는 최신 빌드를 불러옵니다. | `1` |
| `revision` | 버전 대신 불러올 정확한 태그, 브랜치 또는 커밋. | --- |
| `trust_remote_code` | 신뢰할 수 있는 `kernels-community` 조직 밖의 저장소를 허용합니다. 커널을 불러오면 해당 저장소의 코드가 머신에서 실행됩니다. | `False` |

```py
from transformers import KernelConfig

kernel_config = KernelConfig(
    kernel_mapping={
        "RMSNorm": ("kernels-community/liger-kernels:LigerRMSNorm", {"version": 3}),
    }
)
```

커널 저장소의 오래된 브랜치에는 사용 중인 PyTorch와 CUDA 버전용 빌드가 없을 수 있습니다. 커널을 불러오지 못하면 하드웨어가 지원되지 않는다고 결론짓기 전에 더 새로운 `version`을 시도하세요.

### 상속된 매핑

`KernelConfig`는 Hub 커널에 대한 Transformers의 기본 커널 매핑을 상속하며, `kernel_mapping`의 항목은 해당 레이어와 함수의 기본값을 재정의합니다. `kernel_mapping`의 항목만 사용하려면 `inherit_mapping=False`로 설정하세요. 생략한 것은 모두 표준 PyTorch로 폴백합니다. 다른 기본값을 적용하지 않고 특정 커널을 벤치마크하거나 사용자 지정 구현을 테스트할 때 유용합니다.

아래 설정은 `rotary_pos_emb` 함수를 RoPE 커널에 매핑하고 다른 모든 연산은 PyTorch에 둡니다. 함수 이름은 모델이 등록한 것이어야 합니다.

```py
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig(
    kernel_mapping={
        "rotary_pos_emb": (
            "kernels-community/rotary:apply_rotary_transformers",
            {"version": 2},
        ),
    },
    inherit_mapping=False,
)

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    kernel_config=kernel_config,
    device_map="auto",
)
```

## 모듈 융합

[`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)의 키로 `(class_name, path_pattern)` 쌍의 튜플을 전달하면 인접한 모듈을 하나의 커널로 융합합니다. 모든 패턴은 같은 부모 모듈을 공유해야 합니다. `*`는 단일 경로 세그먼트와 일치합니다.

```python
from transformers import AutoModelForCausalLM, KernelConfig

kernel_config = KernelConfig(
    {
        (
            ("RMSNorm", "model.layers.*.post_attention_layernorm"),
            ("MLP",     "model.layers.*.mlp"),
        ): "owner/fused-rmsnorm-mlp:RMSNormMLP",
    }
)
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    use_kernels=True,
    kernel_config=kernel_config,
    device_map="auto",
)
```

융합하려면 커널 저장소가 `KernelName` 클래스와 함께 짝이 되는 `KernelNameLayout` 클래스를 제공해야 합니다. 구현 방법은 [커널 작성하기](writing_kernels.md) 가이드를 참고하세요.

## 로컬 커널

[`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)에서 `use_local_kernel=True`로 로컬 파일 경로에서 커널을 불러옵니다. 이렇게 하면 Hub 저장소 대신 로컬 파일 시스템 경로에서 불러옵니다.

로컬 커널은 Hub 형식인 `org/repo:layer_name` 대신 `/abs/path:layer_name`을 사용합니다.

```py
from transformers import KernelConfig, AutoModelForCausalLM

kernel_mapping = {
    "RMSNorm": "/path/to/liger-kernels:LigerRMSNorm",
}
kernel_config = KernelConfig(kernel_mapping, use_local_kernel=True)

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype="auto",
    device_map="auto",
    use_kernels=True,
    kernel_config=kernel_config
)
```

## 전역적으로 커널 비활성화하기

코드를 변경하지 않고 모든 곳에서 Hub 커널을 비활성화하려면 `USE_HUB_KERNELS` 환경 변수를 설정하세요.

```bash
export USE_HUB_KERNELS=0  # or OFF or NO
```

## 문제 해결

커널 통합은 하드웨어, 드라이버, 패키지 버전이 함께 맞아야 동작합니다. 다음 절에서는 흔한 실패를 다룹니다.

### 설치 문제

임포트 오류는 kernels 패키지가 없거나 그 버전이 Transformers가 지원하는 범위를 벗어났다는 뜻입니다. 호환되는 버전을 얻으려면 extra를 통해 다시 설치하세요.

```bash
pip install -U "transformers[kernels]"
```

### 커널 불러오기 실패

특정 커널을 불러오지 못하면 다음을 시도하세요.

- 하드웨어가 커널 요구 사항과 호환되는지 확인하세요.
- CUDA/ROCm/Metal 드라이버가 최신인지 확인하세요.
- 알려진 문제는 커널 저장소 문서를 참고하세요.

### 디바이스 호환성

모든 커널이 모든 디바이스를 지원하는 것은 아닙니다. 하드웨어에서 커널을 사용할 수 없으면 라이브러리는 표준 PyTorch 연산으로 폴백합니다. 디바이스별 지원은 커널 저장소 문서를 확인하세요.

## 자료

- [Kernels](https://github.com/huggingface/kernels) 저장소
- [Enhance Your Models in 5 Minutes with the Hugging Face Kernel Hub](https://huggingface.co/blog/hello-hf-kernels) 블로그 게시물
- [kernels-community](https://huggingface.co/kernels-community) 조직에서 커널 찾아보기
