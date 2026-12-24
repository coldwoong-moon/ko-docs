<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/intel_gpu | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Intel GPU

Intel GPU는 XPU 백엔드를 통해 PyTorch를 실행하며, 디바이스 문자열은 `xpu`입니다. PyTorch의 XPU 빌드는 별도의 패키지 인덱스에서 제공되므로 아래 설치 명령은 이를 추가 인덱스로 추가합니다.

## 설치

[PyTorch용 Intel GPU 드라이버](https://www.intel.com/content/www/us/en/developer/articles/tool/pytorch-prerequisites-for-intel-gpu/2-15.html)를 설치한 다음 `xpu-smi`를 실행해 [시스템이 GPU를 감지하는지 확인하세요](https://dgpu-docs.intel.com/driver/verification.html).

XPU 인덱스에서 PyTorch를 Transformers와 함께 설치하세요.

```bash
pip install "transformers[torch]" --extra-index-url https://download.pytorch.org/whl/xpu
```

PyTorch가 GPU를 인식하는지 확인하세요.

```py
import torch

print(torch.xpu.is_available(), torch.xpu.device_count())
```

`True`와 GPU 수를 출력합니다. 예: `True 2`.

## XPU 선택 및 순서 지정하기

`ZE_AFFINITY_MASK` 환경 변수를 사용해 XPU를 선택하세요. 내보낸 변수를 잊으면 나중의 실행이 아무 알림 없이 잘못된 XPU로 갈 수 있으므로, 실행 명령과 같은 명령줄에서 설정하세요.

예를 들어 XPU 4개 중 0과 2를 선택하려면 다음과 같이 합니다.

```cli
ZE_AFFINITY_MASK=0,2 torchrun trainer-program.py ...
```

PyTorch는 XPU 0과 2만 인식합니다. `ZE_AFFINITY_MASK`에 있는 값의 순서는 PyTorch가 XPU를 열거하는 순서를 바꾸지 않습니다. 실행마다 일관된 순서를 얻으려면 디바이스를 가장 낮은 PCI 버스 ID부터 높은 순으로 보고하는 `ZE_ENABLE_PCI_ID_DEVICE_ORDER=1`도 설정하세요.

```cli
ZE_ENABLE_PCI_ID_DEVICE_ORDER=1 ZE_AFFINITY_MASK=0,2 torchrun trainer-program.py ...
```

디바이스 열거에 관한 자세한 내용은 [Level Zero 명세](https://oneapi-src.github.io/level-zero-spec/level-zero/latest/core/PROG.html)를 참고하세요.

## 어텐션 백엔드 선택하기

모델을 불러올 때 `attn_implementation`으로 어텐션 백엔드를 설정하며, 이는 추론과 학습에 모두 적용됩니다. 모델은 기본적으로 [SDPA](attention_interface.md)를 사용합니다. PyTorch 2.8 이상에서 XPU의 SDPA는 키 헤드와 값 헤드를 먼저 반복하지 않고 그룹 쿼리 어텐션을 직접 처리합니다.

`attn_implementation="flash_attention_2"`는 Hub에서 XPU 빌드를 제공하는 [kernels-community/flash-attn2](https://huggingface.co/kernels-community/flash-attn2)를 불러옵니다. 이를 사용하려면 `kernels` extra를 설치하세요. FlashAttention-3과 FlashAttention-4는 NVIDIA GPU에서만 실행됩니다.

```bash
pip install "transformers[kernels]"
```

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype="bfloat16",
    device_map="xpu",
    attn_implementation="flash_attention_2",
)
```

## 추론 실행하기

XPU 하나에 들어가지 않는 모델을 사용 가능한 XPU에 나누려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="auto"`를, 단일 XPU에 불러오려면 `device_map="xpu"`를 전달하세요. [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 `device`를 전달하지 않으면 XPU를 자동으로 고릅니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="xpu")
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

inputs = tokenizer("Intel GPUs are", return_tensors="pt").to(model.device)
output = model.generate(**inputs, max_new_tokens=50, do_sample=False)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

[연속 배칭](continuous_batching.md)은 Intel GPU에서 XPU 그래프와 비동기 배칭을 지원하며, 사용 여부를 자동으로 결정합니다.

## Hub 커널 사용하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 `use_kernels=True`로 설정하면 지원되는 레이어가 Hub의 최적화된 커널로 대체됩니다. Intel GPU는 활성화 함수, RMSNorm, 로터리 임베딩처럼 NVIDIA GPU와 같은 레이어 대부분을 지원합니다. 이를 사용하려면 `kernels` extra를 설치하세요.

```py
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="xpu", use_kernels=True
)
```

Hub 커널은 학습에도 적용됩니다. `model.train()`이나 `model.eval()`을 호출하면 해당 모드의 커널로 바뀝니다. 커널을 직접 고르려면 [`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)를 전달하고 XPU 전용 매핑의 디바이스 키로 `"xpu"`를 사용하세요. 전체 매핑은 [커널 불러오기](kernel_doc/loading_kernels.md)를 참고하세요.

## 모델 양자화하기

양자화를 사용하면 더 큰 모델을 GPU 메모리에 넣을 수 있습니다. XPU에서 실행되는 방법은 [양자화 개요](quantization/overview.md)의 Intel GPU 열을 확인하세요.

GPU 메모리에 들어가지 않는 모델을 파인튜닝하려면 [bitsandbytes](quantization/bitsandbytes.md)로 4비트로 불러오고 [PEFT](peft.md)로 LoRA 어댑터를 학습하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 Intel GPU를 감지하고 디바이스를 `xpu`로 설정하므로, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 디바이스 설정 없이 GPU에서 학습합니다. `TrainingArguments`는 `torch.xpu.is_bf16_supported()`로 bf16 지원을 확인하고, GPU가 지원하지 않으면 `ValueError`를 발생시킵니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
print(training_args.device)
```

`Trainer`가 단일 XPU에서 학습한다면 `xpu:0`을 출력합니다.

### 분산 학습

분산 학습은 `xccl` 집합 통신 백엔드를 사용합니다. `torchrun` 또는 `accelerate launch`로 XPU마다 프로세스를 하나씩 실행하세요.

```bash
torchrun --nproc_per_node=2 train.py
```

병렬 처리 전략을 고르려면 [DDP](ddp.md), [FSDP2](fsdp.md), [DeepSpeed ZeRO](deepspeed.md), [텐서 병렬 처리](tensor_parallelism.md)를 참고하세요.

## 다음 단계

- 지원되는 하드웨어와 플랫폼은 PyTorch의 [Intel GPU 시작하기](https://docs.pytorch.org/docs/stable/notes/get_start_xpu.html) 가이드를 읽어 보세요.
- `attn_implementation`이 어텐션 함수를 선택하는 방식은 [어텐션 백엔드](attention_interface.md)를 읽어 보세요.
