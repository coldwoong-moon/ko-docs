<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/nvidia_gpu | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# NVIDIA GPU

NVIDIA GPU는 CUDA를 통해 PyTorch를 실행하며, 디바이스 문자열은 `cuda`입니다. Transformers의 어텐션 커널과 서빙 최적화는 대부분 CUDA를 지원하며, FlashAttention-3과 FlashAttention-4 같은 일부는 CUDA에서만 실행됩니다.

## 설치

GPU용 CUDA 드라이버를 설치한 다음 PyTorch와 Transformers를 설치하세요. NVIDIA의 패키지 인덱스에서 PyTorch를 설치해야 하는 NVIDIA Spark(ARM64) 디바이스는 [설치 가이드](installation.md)를 참고하세요.

```bash
pip install "transformers[torch]"
```

PyTorch가 GPU를 인식하는지 확인하세요.

```py
import torch

print(torch.cuda.is_available(), torch.cuda.device_count())
```

`True`와 GPU 수를 출력합니다. 예: `True 4`.

## GPU 선택 및 순서 지정하기

`CUDA_VISIBLE_DEVICES` 환경 변수를 사용해 GPU를 선택하고 순서를 설정하세요. 내보낸 변수를 잊으면 나중의 실행이 아무 알림 없이 잘못된 GPU로 갈 수 있으므로, 실행 명령과 같은 명령줄에서 설정하세요.

예를 들어 GPU 4개 중 0과 2를 선택하려면 다음과 같이 합니다.

```cli
CUDA_VISIBLE_DEVICES=0,2 torchrun trainer-program.py ...
```

PyTorch는 각각 `cuda:0`과 `cuda:1`에 매핑된 GPU 0과 2만 인식합니다. 순서를 뒤집으려면(GPU 2를 `cuda:0`으로, GPU 0을 `cuda:1`로 사용) 다음과 같이 합니다.

```cli
CUDA_VISIBLE_DEVICES=2,0 torchrun trainer-program.py ...
```

GPU 없이 실행하려면 다음과 같이 합니다.

```cli
CUDA_VISIBLE_DEVICES= python trainer-program.py ...
```

CUDA는 기본적으로 가장 빠른 GPU부터 번호를 매기므로 `nvidia-smi`와 일치하지 않을 수 있습니다. `CUDA_VISIBLE_DEVICES`의 인덱스가 `nvidia-smi`와 일치하도록 하려면 `CUDA_DEVICE_ORDER=PCI_BUS_ID`로 설정하세요.

```cli
CUDA_DEVICE_ORDER=PCI_BUS_ID CUDA_VISIBLE_DEVICES=0,2 torchrun trainer-program.py ...
```

## 어텐션 백엔드 선택하기

모델을 불러올 때 `attn_implementation`으로 어텐션 백엔드를 설정하며, 이는 추론과 학습에 모두 적용됩니다. 모델은 기본적으로 [SDPA](attention_interface.md)를 사용합니다. NVIDIA GPU는 세 가지 FlashAttention 버전도 지원합니다. FlashAttention 패키지가 설치되어 있지 않으면 Transformers는 대신 Hub에서 미리 빌드된 커널을 불러오며, 여기에는 `kernels` extra가 필요합니다(`pip install "transformers[kernels]"`).

| `attn_implementation` | GPU | 패키지가 설치되지 않았을 때의 Hub 커널 |
|---|---|---|
| `"flash_attention_2"` | Ampere 이상 | `kernels-community/flash-attn2` |
| `"flash_attention_3"` | Ampere 이상 | `kernels-community/vllm-flash-attn3` |
| `"flash_attention_4"` | Hopper 이상 | `kernels-community/flash-attn4` |

```py
from transformers import AutoModelForCausalLM

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype="bfloat16",
    device_map="cuda",
    attn_implementation="flash_attention_2",
)
```

## 추론 실행하기

GPU 하나에 들어가지 않는 모델을 사용 가능한 GPU에 나누려면 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="auto"`를, 단일 GPU에 불러오려면 `device_map="cuda"`를 전달하세요. [`pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.pipeline)은 `device`를 전달하지 않으면 GPU를 자동으로 고릅니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

model = AutoModelForCausalLM.from_pretrained("Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="cuda")
tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")

inputs = tokenizer("NVIDIA GPUs are", return_tensors="pt").to(model.device)
output = model.generate(**inputs, max_new_tokens=50, do_sample=False)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

[연속 배칭](continuous_batching.md)은 NVIDIA GPU에서 CUDA 그래프와 비동기 배칭을 지원하며, 사용 여부를 자동으로 결정합니다.

## Hub 커널 사용하기

[`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에서 `use_kernels=True`로 설정하면 지원되는 레이어가 Hub의 최적화된 커널로 대체됩니다. NVIDIA GPU는 활성화 함수, RMSNorm, 로터리 임베딩, MegaBlocks 전문가 혼합 레이어, Mamba 상태 공간 연산을 포함해 지원 범위가 가장 넓습니다. 이를 사용하려면 `kernels` extra를 설치하세요.

```py
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="cuda", use_kernels=True
)
```

Hub 커널은 학습에도 적용됩니다. `model.train()`이나 `model.eval()`을 호출하면 해당 모드의 커널로 바뀝니다. 커널을 직접 고르려면 [`KernelConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/kernels#transformers.KernelConfig)를 전달하고 NVIDIA 전용 매핑의 디바이스 키로 `"cuda"`를 사용하세요. 전체 매핑은 [커널 불러오기](kernel_doc/loading_kernels.md)를 참고하세요.

## 모델 양자화하기

양자화를 사용하면 더 큰 모델을 GPU 메모리에 넣을 수 있습니다. Transformers의 양자화 방법은 대부분 CUDA를 지원합니다. 방법을 비교하려면 [양자화 개요](quantization/overview.md)의 CUDA 열을 확인하세요.

GPU 메모리에 들어가지 않는 모델을 파인튜닝하려면 [bitsandbytes](quantization/bitsandbytes.md)로 4비트로 불러오고 [PEFT](peft.md)로 LoRA 어댑터를 학습하세요.

## Trainer로 학습하기

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)는 NVIDIA GPU를 감지하고 디바이스를 `cuda`로 설정하므로, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 디바이스 설정 없이 GPU에서 학습합니다. Ampere 이상의 GPU에서는 bf16 혼합 정밀도를, 이전 GPU에서는 fp16을 사용하세요.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="./outputs",
    bf16=True,
)
print(training_args.device)
```

`Trainer`가 단일 GPU에서 학습한다면 `cuda:0`을 출력합니다.

### 분산 학습

다중 GPU 학습은 [NCCL](https://developer.nvidia.com/nccl) 집합 통신 백엔드를 사용합니다. `torchrun` 또는 `accelerate launch`로 GPU마다 프로세스를 하나씩 실행하세요.

```bash
torchrun --nproc_per_node=4 train.py
```

병렬 처리 전략을 고르려면 [DDP](ddp.md), [FSDP2](fsdp.md), [DeepSpeed ZeRO](deepspeed.md), [텐서 병렬 처리](tensor_parallelism.md)를 참고하세요.

## 다음 단계

- PyTorch가 디바이스, 스트림, 메모리를 관리하는 방식은 PyTorch [CUDA 시맨틱](https://docs.pytorch.org/docs/stable/notes/cuda.html) 노트를 읽어 보세요.
- 학습 중에 GPU 메모리가 어디에 쓰이는지 이해하려면 [GPU 메모리 사용량](model_memory_anatomy.md)을 읽어 보세요.
- `attn_implementation`이 어텐션 함수를 선택하는 방식은 [어텐션 백엔드](attention_interface.md)를 읽어 보세요.
