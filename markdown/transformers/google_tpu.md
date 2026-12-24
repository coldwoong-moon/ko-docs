<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/google_tpu | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Google TPU

[Google Cloud TPU](https://cloud.google.com/tpu)는 `tpu` 디바이스를 등록하는 [torch_tpu](https://github.com/google-pytorch/torch_tpu) 패키지를 통해 PyTorch를 네이티브로 실행합니다. `torch_tpu`는 만나는 입력 형상마다 실행하는 연산을 컴파일하므로, 입력 형상을 정적으로 유지하면 재컴파일을 피할 수 있습니다.

## 설치

[torch_tpu 저장소](https://github.com/google-pytorch/torch_tpu)의 안내에 따라 `torch_tpu`를 설치하세요. `torch`를 임포트하면 `torch_tpu`도 자동으로 불러옵니다. PyTorch가 TPU 칩을 인식하는지 확인하세요.

```py
import torch

print(torch.accelerator.is_available(), torch.accelerator.device_count())
```

`True`와 TPU 칩 수를 출력합니다. 예: `True 4`.

## 추론 실행하기

`device_map="auto"`는 TPU를 감지하지 못합니다. 자동 배치는 사용 가능한 디바이스를 나열하는 데 [Accelerate](https://huggingface.co/docs/accelerate/index)를 사용하는데, Accelerate는 TPU 디바이스를 나열하지 않으므로 모델이 아무 알림 없이 CPU에 올라갑니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 `device_map="tpu"`를, 또는 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)에 `device="tpu"`를 명시적으로 전달하세요.

`.to(model.device)`를 호출하는 대신 생성 입력을 CPU에 둔 채 전달하세요. [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 `forward`가 소비하는 텐서만 TPU로 옮깁니다. 단계마다 커지는 텐서(출력 시퀀스, `attention_mask`)는 CPU에 머물므로 컴파일된 그래프가 안정적으로 유지됩니다. `generate`는 입력과 같은 디바이스에 출력을 반환합니다. 자세한 내용은 [생성 텐서를 CPU에 유지하기](kv_cache.md#keep-generation-tensors-on-cpu)를 참고하세요. TPU에서 모델은 기본적으로 SDPA를 사용합니다.

```py
from transformers import AutoModelForCausalLM, AutoTokenizer

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-0.6B")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B", dtype="bfloat16", device_map="tpu"
)

# leave the inputs on CPU
inputs = tokenizer("The French Bread Law states", return_tensors="pt")
output = model.generate(
    **inputs, do_sample=True, max_new_tokens=50, cache_implementation="static"
)
print(tokenizer.decode(output[0], skip_special_tokens=True))
```

```txt
The French Bread Law states that a farmer can sell their harvest of bread at a certain price. The price is determined by the market price and the price of the bread, and the price is set by the farmers' decision-making committee. What are the implications of this law on
```

정적 캐시를 사용하면 [`generate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.GenerationMixin.generate)는 `torch.compile`과 `tpu` 백엔드로 순전파를 자동으로 컴파일합니다. 이를 원하지 않으면 `generate`에 `disable_compile=True`를 전달하세요.

### 텐서 병렬 처리

`torch_tpu`는 TPU 칩마다 프로세스를 하나씩 실행하며, 각 프로세스는 자신의 칩을 `tpu:0`으로 인식합니다. 텐서 병렬 처리 크기로 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 만들어 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달하세요. Transformers가 불러올 때 모델을 샤딩합니다.

```py
import torch
from transformers import AutoModelForCausalLM, AutoTokenizer, DistributedConfig

tokenizer = AutoTokenizer.from_pretrained("Qwen/Qwen3-8B")
model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    dtype=torch.bfloat16,
    distributed_config=DistributedConfig(tp_size=4),
)

# leave the inputs on CPU
inputs = tokenizer("The French Bread Law states", return_tensors="pt")
output = model.generate(
    **inputs, do_sample=False, max_new_tokens=50, cache_implementation="static"
)
if torch.distributed.get_rank() == 0:
    print(tokenizer.decode(output[0], skip_special_tokens=True))
```

`torch_tpu`는 프로세스를 시작하기 전에 일부 환경 변수를 설정해야 하는데, `torchrun`은 이를 직접 설정하지 않습니다. `torch.tpu.distributed.set_tpu_launch_env()`를 호출하고 Python에서 `torchrun`을 시작하세요.

```py
# launch.py
import sys

import torch
from torch.distributed.run import main

torch.tpu.distributed.set_tpu_launch_env()
main(sys.argv[1:])
```

일반적인 `torchrun` 인수를 런처에 전달하세요.

```bash
python launch.py --nproc_per_node=4 generate.py
```

일부 모델은 TPU 칩에 걸쳐 샤딩하기 전에 조정이 필요합니다.

키-값 헤드 수가 `tp_size`로 나누어떨어지지 않는 모델은 어텐션 레이어를 샤딩할 수 없으며, 순전파에서 형상 오류로 실패합니다. 대신 `tp_plan`에서 규칙을 재정의해 모든 칩에 어텐션 투영을 복제하세요. 재정의하지 않은 규칙은 모델의 기본 계획을 유지합니다. 예를 들어 [GLM-4-9B-0414](https://huggingface.co/zai-org/GLM-4-9B-0414)에는 키-값 헤드가 2개 있어 4개 칩에 나눌 수 없습니다.

```py
model = AutoModelForCausalLM.from_pretrained(
    "zai-org/GLM-4-9B-0414",
    dtype=torch.bfloat16,
    distributed_config=DistributedConfig(
        tp_size=4,
        tp_plan={
            "layers.*.self_attn.q_proj": "replicated_with_grad_allreduce",
            "layers.*.self_attn.k_proj": "replicated_with_grad_allreduce",
            "layers.*.self_attn.v_proj": "replicated_with_grad_allreduce",
            "layers.*.self_attn.o_proj": "replicated_with_grad_allreduce",
        },
    ),
)
```

Qwen3-0.6B처럼 가중치가 묶인 모델은 `tp_size`가 1보다 크면 불러오지 못합니다.

## Hub 커널 사용하기

[kernels](https://github.com/huggingface/kernels) 라이브러리는 v0.17부터 TPU를 지원합니다. TPU 커널은 JAX와 [Pallas](https://docs.jax.dev/en/latest/pallas/index.html) 코드를 감싸므로 `kernels`와 함께 `jax`를 설치하세요.

```bash
pip install "transformers[kernels]" jax
```

Hub에서 커널을 불러오는 방법은 [커널 불러오기](kernel_doc/loading_kernels.md)를 참고하세요.

## 제한 사항

- `device_map="auto"`는 모델을 TPU가 아니라 CPU에 불러옵니다. `device_map="tpu"`를 명시적으로 전달하세요.
- 동적 형상은 재컴파일을 유발합니다. 단계마다 입력 형상이 바뀌면 생성이 느려집니다. 더 빠르게 생성하려면 정적 캐시를 사용하세요.
- 각 프로세스는 TPU 칩 하나에만 접근할 수 있습니다. 여러 칩에서 실행하려면 칩마다 프로세스를 하나씩 사용하세요.
- TPU에서의 학습과 양자화를 위한 Transformers 통합은 아직 진행 중이므로 일부 기능이 동작하지 않을 수 있습니다. 문제가 생기면 [이슈를 열어](https://github.com/huggingface/transformers/issues) 주세요.
