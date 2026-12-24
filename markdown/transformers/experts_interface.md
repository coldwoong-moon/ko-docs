<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/experts_interface | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 전문가 백엔드

모든 전문가 혼합(MoE) 구현은 같은 고수준 계산을 수행합니다. 토큰마다 라우터가 *k*개의 전문가를 선택합니다. 그런 다음 토큰의 은닉 상태를 선택된 전문가의 매개변수로 투영하고 라우팅 가중치로 집계합니다. 전문가 백엔드의 차이는 이런 전문가 행렬 곱셈을 *어떻게* 실행하는지에 있습니다.

`ExpertsInterface`는 최적화된 전문가 백엔드를 제공합니다. 전문가 구현을 모델 코드와 분리해 여러 함수를 쉽게 실험할 수 있게 합니다. 같은 인터페이스로 새 백엔드를 추가하세요.


| 전문가 백엔드 | 설명 | GPU | CPU |
| --- | --- | --- | --- |
| `"auto"`(기본값) | 순전파마다 `"grouped_mm"`보다 빠른 경우 `"batched_mm"`을, 그렇지 않으면 `"grouped_mm"`을 실행합니다. | 전문가가 작고 토큰 수가 적으면(작은 배치 디코딩) `"batched_mm"`, 그렇지 않은 경우와 기울기가 있는 모든 경우에는 `"grouped_mm"`입니다. | `"grouped_mm"`입니다. |
| `"eager"` | 선택된 전문가를 순회하며 해당 토큰에 투영을 적용하는 참조 구현입니다. | 컴파일 없이도 합리적인 기준 성능을 냅니다. | `grouped_mm`보다 느리지만 `batched_mm`보다 빠릅니다. |
| `"batched_mm"` | 토큰마다 선택된 전문가 매개변수를 복제하고 [torch.bmm](https://docs.pytorch.org/docs/stable/generated/torch.bmm.html)을 사용해 단일 배치 GEMM으로 모든 토큰을 투영합니다. | 특히 컴파일할 때 작은 입력에서 가장 빠릅니다. 매개변수 복제 때문에 메모리를 더 사용합니다. | 권장하지 않습니다(다른 백엔드보다 훨씬 느림). |
| `"grouped_mm"` | 선택된 전문가별로 토큰을 정렬하고 [torch.nn.functional.grouped_mm](https://docs.pytorch.org/docs/stable/generated/torch.nn.functional.grouped_mm.html)을 사용해 단일 그룹 GEMM으로 모든 토큰을 투영합니다(PyTorch 2.9+ 필요). | 더 큰 입력에 가장 적합하며, 전문가 매개변수를 복제하지 않아 메모리 효율이 더 높습니다. 컴파일하면 빠릅니다. | 모든 입력 크기에서 가장 효율적인 백엔드입니다. |
| `"deepgemm"` | 선택된 전문가별로 토큰을 정렬하고 [kernels-community/deep-gemm](https://huggingface.co/kernels-community/deep-gemm)의 [DeepGEMM](https://github.com/deepseek-ai/DeepGEMM) 커널을 사용해 TMA에 정렬된 단일 그룹 GEMM으로 모든 토큰을 투영합니다. | Hopper(SM90+)와 Blackwell(SM100+)에서 DeepSeek 모델의 네이티브 백엔드이며, `bfloat16`과 FP8/FP4로 양자화된 전문가를 지원합니다. | 지원되지 않습니다(CUDA 전용). |
| `"deepgemm_megamoe"` | 전문가 병렬 처리 디스패치, 게이트 MLP(up 투영, SwiGLU, down 투영), EP 결합을 단일 DeepGEMM Mega MoE 커널로 융합하며, NVLink 전송과 텐서 코어 계산을 겹쳐 수행합니다. | 전문가 병렬 처리로 실행하는, FP4로 양자화된 전문가를 위한 Blackwell(SM100+) 전용입니다. | 지원되지 않습니다(CUDA 전용). |
| `"sonicmoe"` | 라우팅된 `bfloat16` MoE 순전파(라우터 디스패치, 게이트 up 투영, 활성화, down 투영)를 [kernels-community/sonic-moe](https://huggingface.co/kernels-community/sonic-moe)의 CuteDSL 그룹 GEMM 커널([quack](https://github.com/Dao-AILab/quack) 라이브러리 기반)로 융합합니다. | 게이트 활성화(SwiGLU/GeGLU/ReGLU)를 사용하는 `bfloat16` 전문가에서 특히 학습할 때 Hopper(SM90+)에서 최고 수준의 처리량을 냅니다. | 지원되지 않습니다(CUDA 전용). |

`"batched_mm"`과 `"grouped_mm"` 백엔드는 `float32`나 UE8M0 스케일을 읽는 Triton finegrained-fp8 커널을 통해 FP8과 FP4(`int8`로 패킹)로 양자화된 전문가도 실행합니다. `"deepgemm"` 백엔드를 사용할 수 없을 때 양자화된 체크포인트의 대체 방법으로 동작합니다.

## 자동 백엔드

기본값인 `"auto"`는 순전파마다 처리하는 토큰을 바탕으로 `"batched_mm"`이나 `"grouped_mm"`을 고릅니다. 두 백엔드 모두 이동하는 바이트와 실행하는 커널이 병목입니다.

- `"batched_mm"`은 각 토큰의 전문가 가중치를 복사하지만, 커널을 적게 실행하고 호스트와 동기화하지 않습니다. 적은 수의 토큰이 작은 전문가에게 갈 때 유리합니다.
- `"grouped_mm"`은 각 전문가를 한 번 읽습니다. 네이티브 그룹 행렬 곱셈 커널이 없는 GPU(Hopper 이전)에서는 레이어마다 호스트와 동기화하기도 합니다.

`"auto"`는 전문가 크기와 GPU의 메모리 대역폭으로 둘을 추정하므로, 작은 배치를 디코딩할 때는 `"batched_mm"`을, 프리필이나 더 큰 배치에서는 `"grouped_mm"`을 실행합니다. CUDA, ROCm, XPU GPU에서 동작합니다. 기울기가 있거나 다른 디바이스에서는 항상 `"grouped_mm"`을 실행합니다.

## 전문가 백엔드 설정하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)의 `experts_implementation` 인수를 사용해 특정 전문가 백엔드로 모델을 인스턴스화합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen1.5-MoE-A2.7B",
    dtype="bfloat16",
    experts_implementation="batched_mm",
)
```

[`set_experts_implementation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.set_experts_implementation)을 사용하면 모델을 다시 불러오지 않고 실행 시 전문가 백엔드를 전환할 수 있습니다.

```py
model.set_experts_implementation("eager")
```

현재 실행 중인 백엔드는 [`get_experts_implementation`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.get_experts_implementation)으로 읽습니다. 모델에 대한 항목 하나와 하위 설정마다 항목 하나가 있는 `dict`를 반환합니다.

```py
model.get_experts_implementation()
# {"": "auto", "text_config": "auto", "vision_config": "eager"}
```

## 백본별 전문가 백엔드

멀티모달 모델에는 여러 하위 설정(예: 서로 다른 백본)이 있을 수 있습니다. 불러올 때 `experts_implementation`에 `dict`를 전달하면 하위 설정마다 다른 전문가 백엔드를 설정할 수 있습니다.

매핑의 키는 하위 설정 이름과 일치해야 합니다.

```py
from transformers import AutoModelForImageTextToText

experts_implementation_per_backbone = {
    "text_config": "grouped_mm",
    "vision_config": "eager",
}

model = AutoModelForImageTextToText.from_pretrained(
    "Qwen/Qwen3-VL-Moe",
    experts_implementation=experts_implementation_per_backbone,
)
```

빈 키를 사용하면 전문가 백엔드를 전역으로 설정합니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen1.5-MoE-A2.7B",
    experts_implementation={"": "batched_mm"},
)
```

## DeepGEMM

`"deepgemm"` 백엔드는 [kernels-community/deep-gemm](https://huggingface.co/kernels-community/deep-gemm)이 배포하는 [DeepGEMM](https://github.com/deepseek-ai/DeepGEMM) 커널로 전문가 행렬 곱셈을 실행합니다. 양자화되지 않은 `bfloat16` 전문가와 [세분화된 FP8](quantization/finegrained_fp8.md)로 불러온, FP8/FP4로 양자화된 전문가에서 동작합니다.

`"deepgemm"` 백엔드의 요구 사항은 다음과 같습니다.

- 계산 능력이 9.0 이상(Hopper 이상)인 CUDA GPU.
- 커널의 JIT 컴파일을 위한 `nvcc`가 있는 전체 CUDA 툴킷. Hopper에서는 버전 12.3 이상, Blackwell에서는 12.9 이상이어야 합니다. 런타임만 설치하면 `nvcc`가 없어 거부됩니다. Transformers는 `CUDA_HOME`, `CUDA_PATH`, `PATH`의 `nvcc`, `/usr/local/cuda` 순서로 툴킷을 찾습니다.
- [kernels](https://github.com/huggingface/kernels) 패키지.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "deepseek-ai/DeepSeek-V3",
    dtype="bfloat16",
    experts_implementation="deepgemm",
)
```

커널은 첫 순전파에서 지연 로딩됩니다.

### FP8과 FP4로 양자화된 전문가

DeepSeek 방식의 체크포인트는 보통 미리 양자화되어 있고 자체 양자화 설정이 들어 있으므로 [`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config)를 전달할 필요가 없습니다. `"deepgemm"` 백엔드는 자동으로 FP8(Blackwell에서는 FP4) 그룹 GEMM 커널을 고릅니다. DeepGEMM에는 행별 동적 활성화 스케일(`activation_scheme="dynamic"`)이 필요하며 정적(텐서별) 활성화 값 양자화는 거부합니다.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "deepseek-ai/DeepSeek-V3",
    experts_implementation="deepgemm",
)
```

FP4로 패킹된 전문가 가중치(DeepSeek V4 방식)에는 SM100+(Blackwell) GPU가 필요합니다. 체크포인트 설정에는 보통 `expert_dtype="fp4"`와 `scale_fmt="ue8m0"`이 지정되어 있습니다.

!!! note

    Blackwell(SM100+)에서 `"deepgemm"`과 `"deepgemm_megamoe"` 전문가 커널에는 2의 거듭제곱인 UE8M0 전문가 스케일이 필요합니다. 일반 `float32` 스케일(`scale_fmt="float"`)로 양자화된 체크포인트를 사용하면 출력이 조용히 손상되는 대신 첫 순전파에서 `ValueError`가 발생합니다. `scale_fmt="ue8m0"`으로 양자화된 체크포인트를 불러오거나, `float32` 블록 스케일을 직접 사용하는 `grouped_mm`이나 `batched_mm`으로 전환하세요. Hopper(SM90+)는 DeepGEMM 경로에서 `float32` 스케일을 변환 없이 사용합니다.


미리 양자화된 체크포인트에 [`FineGrainedFP8Config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/quantization#transformers.FineGrainedFP8Config)를 전달하는 주된 이유는 `bfloat16`으로 다시 역양자화하기 위해서입니다. 이 경우 전문가는 FP8/FP4 DeepGEMM 경로가 아니라 `bfloat16`으로 실행됩니다.

```py
from transformers import AutoModelForCausalLM, FineGrainedFP8Config

model = AutoModelForCausalLM.from_pretrained(
    "deepseek-ai/DeepSeek-V3",
    quantization_config=FineGrainedFP8Config(dequantize=True),
    experts_implementation="deepgemm",
)
```

### Blackwell에서 융합된 Mega MoE

Blackwell(SM100+)에서 `experts_implementation="deepgemm_megamoe"`로 설정하면 전문가 병렬 처리 디스패치, up 투영, SwiGLU, down 투영, EP 결합을 합친 단일 융합 커널을 실행하며, NVLink 전송과 텐서 코어 계산을 겹쳐 수행합니다.

이 백엔드의 요구 사항은 다음과 같습니다.

- CUDA 툴킷(`nvcc`) 12.9 이상이 있는 Blackwell GPU(계산 능력 10.0 이상).
- UE8M0 가중치 스케일과 짝을 이루는, FP4로 패킹된 전문가 가중치(미리 양자화된 체크포인트의 설정에는 보통 `expert_dtype="fp4"`와 `scale_fmt="ue8m0"`이 선언되어 있음).
- 전문가 병렬 처리 그룹을 위한 `torch.distributed` 프로세스 그룹. `ep_size > 1`이면 전문가 병렬 처리 래핑이 자동으로 제공합니다.

```py
import os

from transformers import AutoModelForCausalLM, DistributedConfig

distributed_config = DistributedConfig(
    tp_size=int(os.environ["WORLD_SIZE"]),
    ep_size=int(os.environ["WORLD_SIZE"]),
)
model = AutoModelForCausalLM.from_pretrained(
    "deepseek-ai/DeepSeek-V4",
    experts_implementation="deepgemm_megamoe",
    distributed_config=distributed_config,
)
```

## SonicMoE

`"sonicmoe"` 백엔드는 라우팅된 MoE 순전파(디스패치, 게이트 up 투영, 활성화, down 투영)를 고도로 최적화된 CuteDSL 그룹 GEMM 커널 모음으로 융합합니다. 이 커널은 [quack](https://github.com/Dao-AILab/quack) 라이브러리를 기반으로 하며 [kernels-community/sonic-moe](https://huggingface.co/kernels-community/sonic-moe)가 배포합니다.

`"sonicmoe"` 백엔드의 요구 사항은 다음과 같습니다.

- 계산 능력이 9.0 이상(Hopper 이상)인 CUDA GPU.
- [kernels](https://github.com/huggingface/kernels) 패키지와 `nvidia-cutlass-dsl` 패키지.
- 게이트 활성화(`silu`, `gelu`, `relu`이며 각각 SwiGLU/GeGLU/ReGLU에 대응)를 사용하는 전문가.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen1.5-MoE-A2.7B",
    dtype="bfloat16",
    experts_implementation="sonicmoe",
)
```

요구 사항이 충족되지 않으면 순전파에서 `ImportError`가 발생하며, 다른 `experts_implementation`을 골라야 합니다.

## torch.compile

`"eager"`, `"batched_mm"`, `"grouped_mm"` 백엔드는 정도의 차이는 있지만 `torch.compile`과 호환됩니다. 다음 표는 호환성을 요약합니다. `"deepgemm"`, `"deepgemm_megamoe"`, `"sonicmoe"` 백엔드는 외부 CUDA 커널을 사용하므로 이 표에서 다루지 않습니다.


| 구현 | 컴파일 모드 | dtype | `fullgraph=True` |
| --- | --- | --- | --- |
| `grouped_mm` | `None`, `max-autotune-no-cudagraphs` | `bfloat16` | 예 |
| `grouped_mm`(대체) | `None`, `max-autotune-no-cudagraphs` | `bfloat16`, `float16`, `float32` | 예 |
| `batched_mm` | 전체 | `bfloat16`, `float16`, `float32` | 예 |
| `eager` | 전체 | `bfloat16`, `float16`, `float32` | 아니요 |


참고:

- `grouped_mm` 전문가 백엔드는 현재 `torch.compile`로 컴파일할 때 `bfloat16`만 지원합니다. 또한 CUDA 그래프와 호환되지 않으므로 컴파일할 때 `mode=None`이나 `mode="max-autotune-no-cudagraphs"`를 사용해야 합니다.
- `eager` 전문가 백엔드는 순전파에서 어떤 전문가가 사용되는지 찾기 위해 데이터에 의존하는 연산을 사용합니다. 이 연산은 전체 그래프 컴파일(`fullgraph=True`)과 호환되지 않습니다.

```py
import torch
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen1.5-MoE-A2.7B",
    dtype="bfloat16",
    experts_implementation="grouped_mm",
    device_map="auto",
).eval()

# Works for grouped_mm (no CUDA graphs)
model.forward = torch.compile(model.forward, mode="max-autotune-no-cudagraphs")
```

## 벤치마크

이 [벤치마크](https://github.com/user-attachments/files/24125816/bench.py)는 여러 입력 크기와 전문가 구현을 `torch.compile`을 사용할 때와 사용하지 않을 때로 나누어 비교합니다.
