<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/fsdp | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# FSDP2

[Fully Sharded Data Parallel(FSDP2)](https://docs.pytorch.org/tutorials/intermediate/FSDP_tutorial.html)은 모델, 기울기, 옵티마이저 상태를 여러 GPU에 샤딩합니다. 계산하기 전에 각 GPU는 모든 샤드에서 전체 매개변수를 모으고, 계산 후에 해제합니다. 샤딩을 사용하면 [DDP](ddp.md)보다 통신이 늘어나는 대신 단일 GPU의 메모리보다 큰 모델을 학습할 수 있습니다. 모델이나 옵티마이저 상태가 단일 GPU에 들어가지 않을 때 FSDP를 사용하세요.

```text
                      ┌─────────────────┐
                      │  training data  │
                      └────────┬────────┘
            ┌──────────────────┼──────────────────┐
            │ shard 0          │ shard 1          │ shard 2
            ▼                  ▼                  ▼
     ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
     │  param      │    │  param      │    │  param      │
     │  shard 0    │    │  shard 1    │    │  shard 2    │
     │  GPU 0      │    │  GPU 1      │    │  GPU 2      │
     └──────┬──────┘    └──────┬──────┘    └──────┬──────┘
            │                  │                  │
            └──────── all-gather (params) ────────┘
                               │
                    full params on each GPU
                               │
            ┌──────────────────┼──────────────────┐
            ▼                  ▼                  ▼
         forward             forward             forward
            │                  │                  │
            └───── reduce-scatter (grads) ────────┘
                               │
            ┌──────────────────┼──────────────────┐
            ▼                  ▼                  ▼
     grad shard 0       grad shard 1       grad shard 2
     optim shard 0      optim shard 1      optim shard 2
        step               step               step
```

Transformers는 FSDP2로 학습하는 두 가지 방법을 지원합니다.

- [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)로 [불러올 때 샤딩](#shard-at-load-time)합니다. [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)는 모델을 불러오면서 FSDP2를 적용하고, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 샤딩된 모델을 그대로 학습합니다. 이 방법은 다중 노드 학습을 위한 [HSDP](#multi-node-training-with-hsdp)를 지원하며 [텐서](tensor_parallelism.md) 병렬 처리와 [전문가](expert_parallelism.md) 병렬 처리와도 결합할 수 있습니다.

    전문가 병렬 처리로 전문가 혼합 모델을 학습하거나, 래핑을 직접 설정하는 대신 모델에 미리 정의된 FSDP 계획을 사용하려면 불러올 때 샤딩하세요. 전문가 병렬 처리는 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 통해서만 사용할 수 있습니다.

- [`fsdp_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fsdp_config)를 통해 [Accelerate로 샤딩](#shard-with-accelerate)합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 전체 모델을 불러오고, 학습이 시작되면 Accelerate가 모델을 FSDP2로 감쌉니다.

    체크포인트에서 학습을 재개해야 하거나 [컨텍스트 병렬 처리](#evaluate-with-context-parallelism)를 사용하려면 Accelerate로 샤딩하세요. 불러올 때 샤딩한 모델은 옵티마이저 상태를 저장할 수 없으므로 실패한 실행을 멈춘 곳에서 이어 갈 수 없습니다. [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)는 컨텍스트 병렬 처리를 지원하지 않습니다.

## 불러올 때 샤딩하기

`fsdp_size`에 GPU 수를 지정해 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig)를 만들고 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)에 전달합니다. Transformers는 디바이스 메시를 초기화하고 미리 정의된 FSDP 계획으로 모델을 샤딩합니다.

```py
from transformers import AutoModelForCausalLM, DistributedConfig, Trainer, TrainingArguments

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    distributed_config=DistributedConfig(fsdp_size=4),
)

args = TrainingArguments(
    output_dir="out",
    save_only_model=True,
    ...,
)
trainer = Trainer(model=model, args=args, train_dataset=train_dataset)
trainer.train()
```

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `fsdp`나 `fsdp_config`를 설정하지 마세요. Transformers가 이미 모델을 샤딩했고 기울기 축소도 처리하므로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 Accelerate FSDP 래핑을 건너뜁니다. `save_only_model=True` 또는 `save_strategy="no"`로 설정하세요. 그렇지 않으면 불러올 때 샤딩한 모델은 옵티마이저 상태를 저장할 수 없으므로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 만들 때 오류가 발생합니다.

GPU마다 프로세스 하나로 `torchrun`을 사용해 스크립트를 실행합니다.

```cli
torchrun --nproc-per-node 4 train.py
```

다음 [`DistributedConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/expert_parallelism#transformers.DistributedConfig) 필드가 FSDP2를 제어합니다.

- `fsdp_size`는 매개변수, 기울기, 옵티마이저 상태를 샤딩하는 GPU 수입니다.
- `fsdp_plan`은 모듈 이름을 두 값 중 하나에 매핑하는 딕셔너리입니다. 모델에 미리 정의된 계획을 사용하려면 `None`으로 두고, 개별 모듈을 재정의하려면 딕셔너리를 전달하세요.

    | 값 | 동작 |
    |---|---|
    | `"free_full_weight"` | 메모리를 절약하기 위해 순전파 후 매개변수를 다시 샤딩하고 역전파를 위해 다시 모음 |
    | `"keep_full_weight"` | 최대 메모리가 늘어나는 대신, 두 번째 all-gather를 건너뛰기 위해 순전파와 역전파 사이에 매개변수를 모은 상태로 유지 |

    Llama 3 8B처럼 임베딩이 묶여 있지 않은 인과적 언어 모델의 미리 정의된 계획은 다음과 같습니다. 입력 임베딩과 `lm_head`가 가중치를 공유하면, 계획은 대신 `model.embed_tokens`를 모은 상태로 유지하고 `lm_head` 항목을 제거합니다.

    ```py
    {
        "model.embed_tokens": "free_full_weight",
        "model.layers.*": "free_full_weight",
        "model.norm": "keep_full_weight",
        "lm_head": "keep_full_weight",
    }
    ```

    마지막 정규화와 `lm_head`는 순전파에서 마지막으로, 역전파에서 처음으로 실행됩니다. 다시 샤딩하면 곧바로 두 번째 all-gather가 필요해질 뿐이므로 계획은 이를 모은 상태로 유지합니다.

- `fsdp_cpu_offload`는 사용하지 않는 매개변수와 기울기를 CPU로 오프로딩합니다.
- `fsdp_mixed_precision`은 계산을 위해 매개변수를 bfloat16으로 모으고 기울기를 float32로 축소합니다.

[`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.save_pretrained)는 기본적으로 전체 가중치를 랭크 0에 모아 일반 체크포인트를 기록합니다. 모든 랭크에서 호출하세요. 샤딩된 모델을 저장하려면 `torch>=2.8`이 필요합니다. 대신 각 랭크가 분산 체크포인팅(DCP)으로 자신의 샤드를 기록하게 하려면 `distributed_checkpoint=True`를 전달하세요. DCP는 큰 모델에서 더 빠르지만 모델 공유가 아니라 학습 저장과 재개를 위한 것입니다.

!!! tip

    전문가 혼합 모델에서는 `fsdp_size`를 `tp_size`, `ep_size`와 결합해 한 메시 차원에 전문가를 샤딩하고 다른 차원에 나머지를 모두 샤딩합니다. [전문가 병렬 처리](expert_parallelism.md#combining-with-fsdp2)를 참고하세요.


### HSDP를 사용한 다중 노드 학습

일반 FSDP는 매 단계마다 모든 GPU에 걸쳐 매개변수를 all-gather하고 기울기를 reduce-scatter합니다. 여러 노드에서는 이 트래픽이 더 느린 노드 간 네트워크를 지납니다. Hybrid Sharded Data Parallel(HSDP)은 각 노드 안에서 모델을 샤딩하고 노드 간에는 복제합니다. 즉 HSDP는 노드 안에서 FSDP를, 노드 사이에서 [DDP](ddp.md)를 실행합니다. all-gather와 reduce-scatter는 빠른 노드 내부 연결에 머물고, 기울기 all-reduce만 네트워크를 지납니다.

```text
             node 0                               node 1
  ┌──────────────────────────┐        ┌──────────────────────────┐
  │  GPU 0          GPU 1    │        │  GPU 2          GPU 3    │
  │  shard 0        shard 1  │        │  shard 0        shard 1  │
  │    └── all-gather ──┘    │        │    └── all-gather ──┘    │
  │    └ reduce-scatter ┘    │        │    └ reduce-scatter ┘    │
  └────────────┬─────────────┘        └────────────┬─────────────┘
               └────────── all-reduce (grads) ─────┘
```

`dp_replicate_size`를 노드 수로, `fsdp_size`를 노드당 GPU 수로 설정합니다. 각 GPU는 같은 노드의 다른 GPU와만 매개변수를 나누므로 HSDP는 일반 FSDP보다 GPU당 메모리를 더 사용합니다.

```py
import os
from transformers import AutoModelForCausalLM, DistributedConfig

local_gpus = int(os.environ["LOCAL_WORLD_SIZE"])
num_nodes = int(os.environ["WORLD_SIZE"]) // local_gpus

model = AutoModelForCausalLM.from_pretrained(
    "Qwen/Qwen3-8B",
    distributed_config=DistributedConfig(fsdp_size=local_gpus, dp_replicate_size=num_nodes),
)
```

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `gradient_accumulation_steps`를 1보다 크게 설정하세요. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 마이크로 배치마다 각 노드 안에서 기울기를 reduce-scatter하지만, 노드 간 all-reduce는 각 단계의 마지막 마이크로 배치까지 기다립니다. 마이크로 배치를 추가해도 옵티마이저 단계당 네트워크 트래픽은 그대로입니다.

노드마다 `torchrun`을 하나씩 실행하고, 모든 노드에서 `$MASTER_ADDR`을 노드 0의 호스트 이름이나 IP 주소로 설정합니다.

```cli
# node 0
torchrun --nnodes 2 --nproc-per-node 2 --node-rank 0 --master-addr $MASTER_ADDR --master-port 29500 train.py
# node 1
torchrun --nnodes 2 --nproc-per-node 2 --node-rank 1 --master-addr $MASTER_ADDR --master-port 29500 train.py
```

## Accelerate로 샤딩하기

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 전체 모델을 불러온 다음, 학습이 시작되면 Accelerate가 모델을 FSDP2로 감쌉니다.

### 재샤딩 전략 선택하기

[`fsdp_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fsdp_config)는 FSDP2가 모델을 샤딩하는 방식을 제어합니다. FSDP를 활성화하려면 `fsdp=True`로 설정하고, 메모리와 처리량의 절충을 선택하려면 FSDP 설정에서 `reshard_after_forward`를 설정하세요.

| `reshard_after_forward` | 동작 |
|---|---|
| `true` | 메모리를 더 절약하기 위해 순전파 후 매개변수를 다시 샤딩 |
| `false` | 최대 메모리가 늘어나는 대신, 다시 all-gather하는 것을 피하기 위해 순전파와 역전파 사이에 매개변수를 모은 상태로 유지 |

`auto_wrap_policy`는 FSDP가 모듈을 FSDP 단위로 감싸는 방식을 제어합니다. 기본값은 모델의 트랜스포머 레이어를 감싸는 `"TRANSFORMER_BASED_WRAP"`입니다. 래핑하지 않으면(`"NO_WRAP"`) 모델 전체가 하나의 FSDP 단위가 되어 샤딩의 메모리 이점을 잃습니다.

### 래핑, 오프로딩, 체크포인트 설정하기

다음 필드는 FSDP2가 모델을 감싸고, 샤딩하고, 불러오는 방식을 제어합니다. `reshard_after_forward`와 `auto_wrap_policy`는 [재샤딩 전략 선택하기](#choose-a-resharding-strategy)에서 다룹니다.

- `cpu_offload`는 GPU 메모리를 절약하기 위해 사용하지 않는 매개변수와 기울기를 CPU로 오프로딩합니다.

- `transformer_layer_cls_to_wrap`은 `auto_wrap_policy`가 `"TRANSFORMER_BASED_WRAP"`일 때 FSDP 단위로 감쌀 트랜스포머 레이어를 정의합니다. 각 단위는 자체 gather와 scatter 연산을 관리합니다. 순전파 중에 FSDP는 현재 단위의 매개변수만 모으고 이전 단위의 매개변수를 해제해 메모리를 절약합니다.

    최상위 모델만 감싸면 GPU 메모리가 전혀 절약되지 않습니다. 개별 `Linear` 레이어를 모두 감싸면 단위가 너무 많아져 단위 간 통신이 학습 시간의 대부분을 차지합니다. 이 필드를 비워 두면 FSDP가 모델 정의에서 값을 읽습니다.

- `min_num_params`는 크기 기반 래핑에서 모듈당 최소 매개변수 수를 설정합니다. FSDP는 `auto_wrap_policy`가 `"SIZE_BASED_WRAP"`일 때만 이 값을 사용합니다.

- `state_dict_type`은 체크포인트 형식을 제어합니다. 기본값은 Transformers와 호환되는 단일 체크포인트인 `"FULL_STATE_DICT"`입니다. 랭크마다 체크포인트 파일을 하나씩 만들려면 큰 모델에서 더 빠른 `"SHARDED_STATE_DICT"`를 사용하세요. 샤딩된 체크포인트는 FSDP로만 다시 불러올 수 있으므로, 공유하거나 FSDP 밖에서 불러올 최종 체크포인트는 `"FULL_STATE_DICT"`로 저장하세요.

- `cpu_ram_efficient_loading`은 랭크 0에서만 디스크에서 체크포인트를 불러옵니다. 다른 GPU는 빈 모델을 초기화하고 브로드캐스트로 가중치를 받으므로, 프로세스 하나만 모델을 CPU RAM에 불러옵니다.

- `activation_checkpointing`은 활성화 값을 저장하는 대신 역전파 중에 다시 계산합니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 [기울기 체크포인팅](grad_checkpointing.md) 대신 사용하세요. 둘 다 설정하면 오류가 발생합니다.

[Accelerate 설정 파일](accelerate.md#accelerate-config-file)이나 `fsdp_config`에 전달하는 FSDP 설정 파일로 FSDP 학습을 설정합니다.


=== "Accelerate config file"

    [accelerate config](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-config) 명령을 실행하고 하드웨어와 학습 구성에 관한 질문에 답합니다. 그러면 캐시에 `default_config.yaml` 파일이 만들어집니다.

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 기반 스크립트로 [accelerate launch](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-launch)를 실행합니다. Accelerate 설정 파일이 같은 설정을 다루므로 `fsdp_config`는 필요하지 않습니다.

    ```cli
    accelerate launch train.py
    ```

=== "FSDP config file"

    ```json
    {
      "version": 2,
      "reshard_after_forward": true,
      "cpu_offload": false,
      "auto_wrap_policy": "TRANSFORMER_BASED_WRAP",
      "transformer_layer_cls_to_wrap": ["LlamaDecoderLayer"],
      "state_dict_type": "FULL_STATE_DICT",
      "cpu_ram_efficient_loading": true,
      "activation_checkpointing": true
    }
    ```

    `fsdp=True`로 설정하고 FSDP 설정 파일을 `fsdp_config`에 전달합니다.

    ```py
    from transformers import TrainingArguments

    TrainingArguments(
        ...,
        fsdp=True,
        fsdp_config="path/to/fsdp.json",
    )
    ```


## 컨텍스트 병렬 처리로 평가하기

Accelerate `ParallelismConfig`의 `cp_size` 필드로 FSDP2에서 컨텍스트 병렬 처리(CP)를 설정합니다. 실행할 때 `--use_parallelism_config`와 `--parallelism_config_cp_size`를 모두 전달하세요. Accelerate YAML의 `parallelism_config`가 비어 있지 않으면 `use_parallelism_config`도 켜집니다. `--parallelism_config_cp_size`만 전달하면 Accelerate가 이를 무시하고 `cp_size`는 1로 유지됩니다.

FSDP2에서 CP는 각 GPU가 컨텍스트의 한 조각을 갖도록 시퀀스를 랭크에 샤딩합니다(`allgather` 또는 `alltoall`). 이는 DeepSpeed ALST를 통해 실행되고 같은 설정의 `sp_size`를 사용하는 [Ulysses 시퀀스 병렬 처리](deepspeed_alst.md)와 다릅니다. CP나 Ulysses SP 중 하나를 고르세요. `cp_size`와 `sp_size`를 둘 다 1보다 크게 설정하지 마세요.

[`evaluate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.evaluate)는 [`prediction_step`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.prediction_step)을 통해 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)과 같은 컨텍스트 병렬 처리 컨텍스트를 사용합니다. 이 컨텍스트가 활성화된 동안 각 랭크는 자신의 시퀀스 샤드를 실행합니다. `eval_loss`는 올바른 손실입니다(`cp_size`를 곱하지 않음). 조기 종료와 `load_best_model_at_end`는 이 지표를 사용합니다.

로짓은 시퀀스를 따라 샤딩된 상태로 유지되며, 전체 길이의 예측으로 다시 조립되지 않습니다. CP에서는 예측과 로짓에 대한 `compute_metrics`가 지원되지 않습니다.

`eval_loss`가 필요하면 기존 FSDP2 실행 구성에 `cp_size`를 추가해 재사용하세요.

[`prediction_step`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.prediction_step)을 서브클래싱하고 토큰을 직접 센다면, 컨텍스트 병렬 처리 컨텍스트에 들어가기 전에 `num_items_in_batch`를 세세요. 이 컨텍스트가 활성화된 동안에는 시퀀스 버퍼가 랭크에 걸쳐 제자리에서 샤딩됩니다. 그 후에 세면 배치의 개수가 실제보다 적게 나옵니다. 기본 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 이미 먼저 세므로 `prediction_step`을 재정의할 때만 필요합니다.

## 다음 단계

- 모델이 GPU 하나에 들어갈 때의 데이터 병렬 학습은 [DDP](ddp.md)를 참고하세요.
- ZeRO 최적화와 NVMe 오프로딩은 [DeepSpeed](deepspeed.md)를 참고하세요.
- 여러 Hugging Face Jobs에 걸쳐 HSDP를 실행하려면 Hub 문서의 [다중 노드 학습](https://huggingface.co/docs/hub/jobs-training#multi-node-training)을 참고하세요.
- PyTorch/XLA를 사용하는 TPU에서 FSDP를 실행하려면 [`fsdp_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fsdp_config)에서 `xla`, `xla_fsdp_settings`, `xla_fsdp_grad_ckpt`를 설정하세요.
- FSDP의 동작 방식에 관한 자세한 내용은 The Ultra-Scale Playbook의 [FSDP 장](https://nanotron-ultrascale-playbook.static.hf.space/index.html#zero-3:_adding_parameter_partitioning_%28fsdp%29)을 읽어 보세요.
