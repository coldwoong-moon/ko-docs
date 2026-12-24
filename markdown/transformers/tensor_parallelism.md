<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/tensor_parallelism | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습용 텐서 병렬 처리

텐서 병렬 처리(TP)는 가중치 행렬을 열 방향이나 행 방향으로 여러 GPU에 나눕니다. 각 GPU는 조각 하나를 보유하고 부분 결과를 계산하며, all-reduce로 동기화해 전체 출력을 만듭니다.

TP는 GPU 사이의 잦은 통신에 의존합니다. NVLink처럼 노드 내 연결이 빠른 하드웨어에서 가장 잘 동작합니다.

```text
    ┌─────────────────────────────┐
    │       X  (replicated)       │
    └────┬──────────┬─────────┬───┘
         │          │         │
    ┌────▼───┐ ┌────▼───┐ ┌───▼────┐
    │ ▓▓▓ W₀ │ │ ░░░ W₁ │ │ ███ W₂ │
    │  X@W₀  │ │  X@W₁  │ │  X@W₂  │
    └────┬───┘ └────┬───┘ └───┬────┘
         └──────────┼─────────┘
               Y₀+Y₁+Y₂
    ┌────────────────────────────┐
    │          Y (full)          │
    └────────────────────────────┘
```

Transformers는 설정에 `base_model_tp_plan`이 정의된 아키텍처에서 TP를 지원합니다. 모델이 네이티브 TP를 지원하는지 보려면 먼저 그 필드를 확인하세요.

```py
from transformers import AutoConfig

config = AutoConfig.from_pretrained("Qwen/Qwen3-0.6B")
print(config.base_model_tp_plan is not None)
print(config.base_model_tp_plan)
```

모델이 TP를 지원하면 `tp_size`에 디바이스 수를 지정해 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 만들고 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. Transformers는 모델에 미리 정의된 계획을 사용하고, 디바이스 메시를 초기화하고, 지원되는 레이어를 샤딩합니다.

[`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)에서 `tp_plan="auto"`로 설정할 수도 있습니다. `tp_size`를 생략하면 `WORLD_SIZE`에서 추론합니다. `tp_plan`을 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 직접 전달하는 방법은 사용 중단되었으며 v5.18에서 제거될 예정입니다.

!!! warning

    `device_map`을 `distributed_config`와 함께 사용하지 마세요. 둘은 가중치를 불러오는 수준에서 충돌합니다. `device_map`은 모듈 전체를 특정 GPU에 배치하지만, 텐서 병렬 처리는 같은 매개변수를 모든 GPU에 샤딩합니다.


```py
import torch

from transformers import AutoModelForCausalLM, DistributedConfig

distributed_config = DistributedConfig(tp_size=4)

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype=torch.bfloat16,
    distributed_config=distributed_config,
)
```

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 텐서 병렬 계획을 감지하고, 모델에서 `tp_size`를 읽고, `ParallelismConfig`를 자동으로 만듭니다.

GPU 4개가 있는 노드 하나에서 학습을 시작합니다.

```shell
torchrun --nproc-per-node 4 train_tp.py
```

## ParallelismConfig

TP를 [FSDP](fsdp.md) 같은 다른 병렬 처리 기법과 결합할 때는 `ParallelismConfig`를 명시적으로 전달합니다.

```py
import torch

from accelerate import ParallelismConfig
from transformers import AutoModelForCausalLM, DistributedConfig, TrainingArguments

distributed_config = DistributedConfig(tp_size=4)

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-0.6B",
    dtype=torch.bfloat16,
    distributed_config=distributed_config,
)

parallelism_config = ParallelismConfig(tp_size=4)

args = TrainingArguments(
    ...,
    parallelism_config=parallelism_config,
)
```

## PEFT 어댑터

텐서 병렬 베이스 모델에 PEFT 어댑터를 불러올 수 있습니다(`peft >= 0.21.1` 필요). 어댑터 가중치의 샤딩은 PEFT가 처리합니다. 분산 학습 참고 사항을 포함해 어댑터를 추가하고 불러오고 학습하는 방법은 [PEFT](peft.md)를 참고하세요.

## 다음 단계

- 동작 방식에 관한 자세한 내용은 The Ultra-Scale Playbook의 [텐서 병렬 처리](https://huggingface.co/spaces/nanotron/ultrascale-playbook?section=tensor_parallelism) 장을 읽어 보세요.
- 분할 전략, 수동 TP 계획, 구현 세부 사항은 [텐서 병렬 처리 추론 가이드](perf_infer_gpu_multi.md)에서 자세히 알아보세요.
