<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/ddp | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DDP

[DistributedDataParallel(DDP)](https://docs.pytorch.org/tutorials/beginner/ddp_series_theory.html)은 각 GPU에 모델의 전체 사본을 유지합니다. 각 GPU는 겹치지 않는 데이터 조각을 순전파와 역전파로 처리합니다. 옵티마이저 단계 전에 all-reduce가 모든 GPU의 기울기를 평균 내므로 모든 모델 사본이 동일하게 유지됩니다. 모델이 GPU 하나에 들어갈 때 DDP를 사용하세요.

```text
                         ┌─────────────────┐
                         │  training data  │
                         └────────┬────────┘
               ┌──────────────────┼──────────────────┐
               │ shard 0          │ shard 1          │ shard 2
               ▼                  ▼                  ▼
        ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
        │   model     │    │   model     │    │   model     │
        │  (copy 0)   │    │  (copy 1)   │    │  (copy 2)   │
        │   GPU 0     │    │   GPU 1     │    │   GPU 2     │
        └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
               │ grads            │ grads            │ grads
               └──────────────────┼──────────────────┘
                               all-reduce
                          (average gradients)
               ┌──────────────────┼──────────────────┐
               ▼                  ▼                  ▼
        ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
        │  optimizer  │    │  optimizer  │    │  optimizer  │
        │    step     │    │    step     │    │    step     │
        └─────────────┘    └─────────────┘    └─────────────┘
          (identical)        (identical)        (identical)
```

[Accelerate](accelerate.md) 같은 다중 프로세스 실행기로 시작하면 DDP가 자동으로 활성화됩니다.

```cli
# 4 GPUs on one machine
accelerate launch --num_processes 4 train.py
```

## DDP 설정하기

DDP의 동작을 제어하려면 다음 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 전달합니다.

- [`gradient_accumulation_steps`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.gradient_accumulation_steps)는 all-reduce를 수행할 시점을 결정합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 중간 누적 단계에서 all-reduce를 건너뛰고 마지막 마이크로 배치에서만 실행합니다. 예를 들어 `gradient_accumulation_steps=4`이면 역전파 4번마다 all-reduce가 실행됩니다.
- [`ddp_find_unused_parameters`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.ddp_find_unused_parameters)는 순전파가 끝날 때 autograd 그래프를 순회해 기울기를 받지 않을 매개변수를 찾고, all-reduce를 막지 않도록 준비된 것으로 표시합니다. 기울기 체크포인팅은 중간 활성화 값을 버리고 즉석에서 다시 계산하므로 [`gradient_checkpointing`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.gradient_checkpointing)과 함께 사용하지 마세요.
- [`ddp_bucket_cap_mb`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.ddp_bucket_cap_mb)는 역전파 중에 기울기를 하나의 all-reduce로 묶는 버킷 크기입니다. 버킷이 클수록 all-reduce 호출이 적어지고 시작 오버헤드가 줄어듭니다.
- [`ddp_broadcast_buffers`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.ddp_broadcast_buffers)는 순전파가 시작될 때마다 모델 버퍼(BatchNorm 이동 통계 등)를 랭크 0에서 다른 모든 랭크로 동기화합니다. 모델이 LayerNorm만 사용한다면 비활성화하세요. [`gradient_checkpointing`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.gradient_checkpointing)과 함께 사용하지 마세요.
- [`ddp_backend`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.ddp_backend)는 통신 백엔드를 설정합니다. NVIDIA GPU에는 `"nccl"`(기본값이며 가장 빠름), CPU 학습이나 디버깅에는 `"gloo"`, 다른 하드웨어에는 `"xccl"`, `"hccl"`, `"cncl"`을 사용합니다.
- [`ddp_timeout`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.ddp_timeout)은 모든 프로세스와 연산(all-reduce, 브로드캐스트)이 완료되어야 하는 시간 제한을 설정합니다. 큰 모델을 느리게 불러올 때처럼 프로세스가 멈추면 무한정 기다리는 대신 시간 초과로 오류가 발생합니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    gradient_accumulation_steps=4,
    ddp_backend="nccl",
    ddp_find_unused_parameters=False,
    ddp_bucket_cap_mb=25,
    ddp_broadcast_buffers=True,
    ddp_timeout=1800,
)
```

## 다음 단계

- GPU 하나에 넣기에는 너무 큰 모델을 학습하는 방법은 [FSDP](fsdp.md)를 참고하세요.
- ZeRO 최적화와 오프로딩은 [DeepSpeed](deepspeed.md)를 참고하세요.
- DDP의 동작 방식에 관한 자세한 내용은 The Ultra-Scale Playbook의 [데이터 병렬 처리](https://nanotron-ultrascale-playbook.static.hf.space/index.html#data_parallelism) 장을 읽어 보세요.
