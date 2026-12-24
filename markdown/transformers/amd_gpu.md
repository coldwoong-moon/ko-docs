<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/amd_gpu | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# AMD GPU

[AMD Instinct](https://www.amd.com/en/products/accelerators/instinct.html)(MI200, MI300, MI350 시리즈)와 [Radeon](https://www.amd.com/en/products/graphics/desktops/radeon.html) GPU는 AMD의 GPU 소프트웨어 스택인 [ROCm](https://rocm.docs.amd.com/)을 통해 PyTorch를 실행합니다. PyTorch의 ROCm 빌드는 AMD의 CUDA와 유사한 프로그래밍 인터페이스인 [HIP](https://rocm.docs.amd.com/projects/HIP/en/latest/what_is_hip.html)를 사용해 `torch.cuda` API로 AMD GPU를 노출합니다. 디바이스 문자열은 `cuda`이므로 NVIDIA GPU용으로 작성한 코드가 변경 없이 실행됩니다. Transformers는 런타임에 `torch.version.hip`을 확인해 둘을 구별하고, 어텐션과 Hub 커널을 AMD 전용 빌드로 라우팅합니다.

## 설치

[huggingface/transformers-pytorch-amd-gpu](https://hub.docker.com/r/huggingface/transformers-pytorch-amd-gpu) Docker 이미지로 ROCm을 설치하세요. 이 이미지에는 PyTorch의 ROCm 빌드, MI300 및 MI350 GPU(`gfx942`와 `gfx950`)용 `flash-attn` 빌드, 소스에서 설치한 Transformers가 있습니다.

```bash
docker run -it --device=/dev/kfd --device=/dev/dri --group-add video \
    --ipc=host --shm-size 16G \
    huggingface/transformers-pytorch-amd-gpu
```

`--device=/dev/kfd`와 `--device=/dev/dri`는 AMD GPU를 컨테이너에 노출합니다. [Hub 커널을 사용](#use-hub-kernels)하려면 컨테이너 안에 [kernels](https://github.com/huggingface/kernels)를 설치하세요.

```bash
pip install "transformers[kernels]"
```

대신 자체 시스템에 설치하려면 [PyTorch 설치 선택기](https://pytorch.org/get-started/locally/)에서 ROCm을 선택하고, 드라이버가 휠의 ROCm 버전을 지원하는지 확인하세요.

PyTorch가 AMD GPU를 인식하는지 확인하세요.

```py
import torch

print(torch.version.hip, torch.cuda.is_available(), torch.cuda.device_count())
print(torch.cuda.get_device_properties(0).gcnArchName)
```

```txt
7.2.53211 True 2
gfx942:sramecc+:xnack-
```

PyTorch의 CUDA 빌드에서 `torch.version.hip`은 `None`입니다. `gcnArchName`은 GPU 아키텍처를 보고합니다. 예를 들어 MI300은 `gfx942`, MI350은 `gfx950`, Ryzen AI Max(Strix Halo)는 `gfx1151`입니다.

## GPU 선택 및 순서 지정하기

`HIP_VISIBLE_DEVICES`를 사용해 GPU를 선택하고 순서를 설정하세요. 실행 명령과 같은 명령줄에서 설정하세요.

```cli
HIP_VISIBLE_DEVICES=0,2 torchrun trainer-program.py ...
```

PyTorch는 각각 `cuda:0`과 `cuda:1`에 매핑된 GPU 0과 2만 인식합니다. `ROCR_VISIBLE_DEVICES`는 스택의 더 낮은 수준에서 GPU를 걸러 내며, 흔히 클러스터 스케줄러가 설정합니다. 둘 다 설정하면 `HIP_VISIBLE_DEVICES`는 `ROCR_VISIBLE_DEVICES`가 보이도록 남겨 둔 GPU를 기준으로 인덱싱합니다.

GPU와 그 인덱스를 나열하려면 `rocm-smi`나 `amd-smi`를 사용하세요.

## 추론 실행하기

[`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)과 `device_map="auto"`는 AMD GPU를 감지하고 모델을 자동으로 `cuda`에 배치합니다. `device_map="cuda"`나 `device_map="cuda:1"`을 명시적으로 전달할 수도 있습니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="auto"
)

inputs = tokenizer("The French Bread Law states", return_tensors="pt").to(model.device)
output = model.generate(**inputs, do_sample=False, max_new_tokens=50)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

```txt
The French Bread Law states that the French government must provide a certain amount of bread for the citizens of the country. The law is passed by the French parliament. The French parliament is a body of the French government. The French government is a body of the French state. The
```

## 어텐션 백엔드 선택하기

모델을 불러올 때 `attn_implementation`으로 어텐션 백엔드를 설정하면 추론과 학습에 모두 적용됩니다. SDPA가 기본값이며 PyTorch가 지원하는 모든 AMD GPU에서 동작합니다. 두 가지 FlashAttention 옵션도 사용할 수 있습니다.

| `attn_implementation` | 요구 사항 | 참고 |
|---|---|---|
| `"sdpa"` | – | 기본값. |
| `"flash_attention_2"` | ROCm용으로 빌드한 [flash-attn](https://github.com/Dao-AILab/flash-attention#amd-rocm-support) 또는 [kernels](https://github.com/huggingface/kernels) | 설치되어 있으면 `flash-attn` 패키지를 사용합니다. 기본 Composable Kernel(CK) 백엔드는 MI200, MI300, MI355, RDNA 3/4 GPU를 지원하며, [Docker 이미지](#installation)에는 MI300 또는 MI350용이 포함되어 있습니다. 그렇지 않으면 Hub에서 [amd/aiter-flash-attn](https://huggingface.co/kernels/amd/aiter-flash-attn)을 불러옵니다. |
| `"flash_attention_3"` | [kernels](https://github.com/huggingface/kernels) | AMD의 [AITER](https://github.com/ROCm/aiter) 라이브러리에서 미리 빌드한 FlashAttention 커널인 [amd/aiter-flash-attn](https://huggingface.co/kernels/amd/aiter-flash-attn)을 불러옵니다. 컴파일이 필요하지 않습니다. |

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype="bfloat16",
    device_map="auto",
    attn_implementation="flash_attention_3",
)
```

ROCm에서 `flash_attention_3`은 AITER 커널로 결정되며 다음을 로깅합니다. Transformers는 현재 `amd/aiter-flash-attn`으로 리디렉션되는 별칭 `kernels-community/aiter-flash-attn`을 사용합니다. 이 메시지는 FlashAttention-3 패키지에 관한 것이므로 `flash_attention_2`가 설치되어 있어도 나타납니다.

```txt
You do not have `flash_attn` installed, using `kernels-community/aiter-flash-attn` from the `kernels` library instead!
```

`attn_implementation="kernels-community/aiter-flash-attn"`으로 커널 저장소를 직접 전달할 수도 있습니다. 백엔드를 선택하는 방식은 [어텐션 백엔드](attention_interface.md)를 참고하세요.

## Hub 커널 사용하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 `use_kernels=True`로 설정하면 지원되는 레이어가 Hub의 최적화된 커널로 대체됩니다. Transformers는 ROCm을 감지하고 레이어마다 AMD 빌드를 고릅니다. 지원되는 레이어는 [커널 불러오기](kernel_doc/loading_kernels.md) 표를 참고하세요. 사용자 지정 [`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)를 작성할 때는 AMD 전용 매핑의 디바이스 키로 `"rocm"`을 사용하세요.

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="auto", use_kernels=True
)
```

Hub 커널은 주로 프리필과 큰 배치의 속도를 높입니다. 작은 배치 디코딩에서 활성화하기 전에 자신의 워크로드로 벤치마크하세요.

## 모델 양자화하기

ROCm에서 지원되는 방법에는 [AWQ](quantization/awq.md), [GPT-QModel](quantization/gptq.md), [compressed-tensors](quantization/compressed_tensors.md), AMD의 [Quark](quantization/quark.md)가 있습니다. [bitsandbytes](quantization/bitsandbytes.md)는 부분적으로 지원됩니다. MI300 이상의 GPU는 FP8을 네이티브로 지원합니다. 전체 목록은 [호환성 표](quantization/overview.md)를 참고하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 AMD GPU를 감지하고 디바이스를 `cuda`로 자동 설정합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
```

### 분산 학습

PyTorch의 ROCm 빌드에는 AMD의 NCCL API 구현인 RCCL이 있으므로 `nccl` 백엔드, `torchrun`, [FSDP](fsdp.md), [DeepSpeed](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/deepspeed), Transformers 분산 API가 변경 없이 동작합니다.

```py
import torch
from transformers import AutoModelForCausalLM, DistributedConfig

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-1.7B",
    dtype=torch.bfloat16,
    distributed_config=DistributedConfig(tp_size=2, fsdp_size=4),
)
```

```bash
torchrun --nproc_per_node=8 train.py
```

사용할 수 있는 옵션은 [텐서 병렬 처리](tensor_parallelism.md), [전문가 병렬 처리](expert_parallelism.md), [FSDP](fsdp.md)를 참고하세요.

## 제한 사항

- `CodeCarbonCallback`은 ROCm과 호환되지 않습니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `report_to`를 설정해 `codecarbon`을 제외하세요.
- [호환성 표](quantization/overview.md)에서 ROCm이 🔴로 표시된 양자화 방법은 CUDA 전용 커널에 의존하므로 AMD GPU에서 불러오지 못합니다.

## 다음 단계

- 드라이버와 PyTorch 설정은 [ROCm 문서](https://rocm.docs.amd.com/)를 읽어 보세요.
- [AMD](https://huggingface.co/amd) 및 [kernels-community](https://huggingface.co/kernels-community) 조직에서 ROCm 빌드를 찾아보세요.
- 어떤 커널이 어떤 레이어를 대체할지 사용자 지정하려면 [커널 불러오기](kernel_doc/loading_kernels.md)를 읽어 보세요.
