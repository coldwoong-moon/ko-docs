<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/deepspeed | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# DeepSpeed ZeRO

[DeepSpeed](https://www.deepspeed.ai/) ZeRO(Zero Redundancy Optimizer)는 옵티마이저 상태, 기울기, 매개변수를 여러 GPU에 샤딩해 분산 학습에서 메모리 중복을 없앱니다. ZeRO에는 세 단계가 있으며, 단계가 올라갈수록 더 많은 상태를 샤딩합니다. DeepSpeed는 메모리를 더 절약하기 위해 CPU나 NVMe 메모리로 오프로딩하는 기능도 지원합니다. 단계와 오프로딩 수준을 높일 때마다 최대 메모리가 줄지만 GPU 간 통신이 늘어납니다.

```text
                  params        grads       opt states
                ┌──────────┐ ┌──────────┐ ┌──────────┐
ZeRO-1          │██████████│ │██████████│ │███░░░░░░░│  GPU 0
                │██████████│ │██████████│ │░░░███░░░░│  GPU 1
                │██████████│ │██████████│ │░░░░░░████│  GPU 2
                └──────────┘ └──────────┘ └──────────┘
                ┌──────────┐ ┌──────────┐ ┌──────────┐
ZeRO-2          │██████████│ │███░░░░░░░│ │███░░░░░░░│  GPU 0
                │██████████│ │░░░███░░░░│ │░░░███░░░░│  GPU 1
                │██████████│ │░░░░░░████│ │░░░░░░████│  GPU 2
                └──────────┘ └──────────┘ └──────────┘
                ┌──────────┐ ┌──────────┐ ┌──────────┐
ZeRO-3          │███░░░░░░░│ │███░░░░░░░│ │███░░░░░░░│  GPU 0
                │░░░███░░░░│ │░░░███░░░░│ │░░░███░░░░│  GPU 1
                │░░░░░░████│ │░░░░░░████│ │░░░░░░████│  GPU 2
                └──────────┘ └──────────┘ └──────────┘
  █ resident    ░ held on another GPU
```

ZeRO-2는 ZeRO-3보다 낮은 통신 오버헤드로 기울기와 옵티마이저 상태를 샤딩합니다. ZeRO-2로 모델이 여러 GPU에 들어가지 않을 때만 ZeRO-3을 사용하세요.

## 설치

PyPI에서 DeepSpeed를 설치하거나 `deepspeed` 추가 패키지와 함께 Transformers를 설치합니다.

```shell
pip install deepspeed
pip install transformers[deepspeed]
```

CUDA 관련 설치 오류가 발생하면 [DeepSpeed CUDA](debugging.md#deepspeed-cuda) 문서를 확인하세요. [소스에서 설치하기](https://www.deepspeed.ai/tutorials/advanced-install/#install-deepspeed-from-source)는 정확한 하드웨어에 맞고 PyPI 릴리스에 아직 없는 기능도 포함하므로 더 안정적인 방법입니다.

## 설정하기

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 JSON 설정 파일을 받는 [`deepspeed`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.deepspeed) 인수를 통해 DeepSpeed를 통합합니다. 또는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 대신 [Accelerate 설정 파일](accelerate.md#accelerate-config-file)을 사용하세요.


=== "TrainingArguments"

    DeepSpeed가 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 가져와 채우게 할 값에는 설정에서 `"auto"`를 사용하세요. 값을 명시적으로 지정하려면 DeepSpeed 인수와 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 반드시 *같은* 값을 사용하세요.

    !!! note

        DeepSpeed 설정 옵션의 전체 목록은 [DeepSpeed 설정 JSON](https://www.deepspeed.ai/docs/config-json/) 레퍼런스를 참고하세요.


    ```json
    {
        "train_micro_batch_size_per_gpu": "auto",
        "gradient_accumulation_steps": "auto",
        "optimizer": {
            "type": "AdamW",
            "params": { "lr": "auto" }
        },
        "fp16": { "enabled": "auto" }
    }
    ```

    | DeepSpeed 설정 | [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) |
    |---|---|
    | `train_micro_batch_size_per_gpu` | `per_device_train_batch_size` |
    | `gradient_accumulation_steps` | `gradient_accumulation_steps` |
    | `optimizer.params.lr` | `learning_rate` |
    | `fp16.enabled` | `fp16` |

    설정을 `deepspeed` 인수에 전달합니다.

    ```py
    from transformers import TrainingArguments

    args = TrainingArguments(
        deepspeed="path/to/deepspeed_config.json",
        ...
    )
    ```

    ```cli
    # DeepSpeed launcher
    deepspeed --num_gpus 4 train.py

    # torchrun
    torchrun --nproc_per_node 4 train.py

    # Accelerate
    accelerate launch --num_processes 4 train.py
    ```

=== "Accelerate config file"

    !!! note

        Accelerate는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `deepspeed` 인수를 무시합니다.


    [accelerate config](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-config) 명령을 실행하고 하드웨어와 학습 구성에 관한 질문에 답해 캐시에 `default_config.yaml` 파일을 만듭니다.

    ```yaml
    distributed_type: DEEPSPEED
    deepspeed_config:
      deepspeed_config_file: path/to/ds_config.json
    machine_rank: 0
    num_machines: 1
    num_processes: 4
    ```

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 기반 스크립트로 [accelerate launch](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-launch)를 실행합니다.

    ```shell
    accelerate launch --config_file deepspeed_config.yaml train.py
    ```


## ZeRO 단계

출발점으로 사용할 ZeRO 단계 설정을 선택하세요.


=== "ZeRO-1"

    ```json
    {
        "bf16": { "enabled": "auto" },
        "zero_optimization": { "stage": 1 },
        "gradient_clipping": "auto",
        "train_micro_batch_size_per_gpu": "auto",
        "train_batch_size": "auto",
        "gradient_accumulation_steps": "auto"
    }
    ```

=== "ZeRO-2"

    ```json
    {
        "bf16": { "enabled": "auto" },
        "zero_optimization": {
            "stage": 2,
            "overlap_comm": true,
            "allgather_bucket_size": 2e8,
            "reduce_bucket_size": 2e8,
            "contiguous_gradients": true
        },
        "gradient_clipping": "auto",
        "train_micro_batch_size_per_gpu": "auto",
        "train_batch_size": "auto",
        "gradient_accumulation_steps": "auto"
    }
    ```

=== "ZeRO-3"

    !!! warning

        ZeRO-3은 초기화 중에 매개변수를 샤딩합니다. 모델을 불러오기 전에 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)를 인스턴스화해야 합니다. DeepSpeed를 설정하기 전에 모델이 이미 각 GPU에 있으면 메모리가 절약되지 않습니다.


    ```json
    {
        "bf16": { "enabled": "auto" },
        "zero_optimization": {
            "stage": 3,
            "overlap_comm": true,
            "contiguous_gradients": true,
            "reduce_bucket_size": "auto",
            "stage3_prefetch_bucket_size": "auto",
            "stage3_param_persistence_threshold": "auto",
            "stage3_gather_16bit_weights_on_model_save": true,
            "offload_optimizer": { "device": "cpu", "pin_memory": true },
            "offload_param":     { "device": "cpu", "pin_memory": true }
        },
        "gradient_clipping": "auto",
        "train_micro_batch_size_per_gpu": "auto",
        "train_batch_size": "auto",
        "gradient_accumulation_steps": "auto"
    }
    ```


다음 필드는 학습을 사용자 정의할 때 중요합니다.

- `zero_optimization`은 ZeRO 단계를 설정합니다.

    ```json
    { "zero_optimization": { "stage": 3 } }
    ```

- 배치 크기와 기울기 누적 인수를 `"auto"`로 설정합니다. 이 값을 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)와 다른 값으로 직접 설정하면 잘못된 값으로 학습이 조용히 계속됩니다.

    ```json
    {
        "train_micro_batch_size_per_gpu": "auto",
        "train_batch_size": "auto",
        "gradient_accumulation_steps": "auto",
        "gradient_clipping": "auto"
    }
    ```

- `bf16`은 학습 정밀도를 설정합니다. [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `bf16` 플래그를 그대로 따르도록 `"auto"`로 설정하세요.

    ```json
    { "bf16": { "enabled": "auto" } }
    ```

- `stage3_gather_16bit_weights_on_model_save`는 저장하기 전에 모든 GPU에 걸쳐 all-gather를 수행해 샤드에서 전체 텐서를 재구성합니다. ZeRO-3 인수입니다.

    ```json
    {
        "zero_optimization": {
            "stage": 3,
            "stage3_gather_16bit_weights_on_model_save": true
        }
    }
    ```

- all-reduce 지연 시간을 역전파 뒤에 숨기려면 `overlap_comm`을 `true`로 설정합니다. `allgather_bucket_size`와 `reduce_bucket_size`는 통신 속도와 GPU 메모리를 절충합니다. 값이 작으면 메모리를 덜 사용하지만 통신이 느려집니다.

    ```json
    {
        "zero_optimization": {
            "stage": 2,
            "overlap_comm": true,
            "allgather_bucket_size": 2e8,
            "reduce_bucket_size": 2e8,
            "contiguous_gradients": true
        }
    }
    ```

- `offload_optimizer`는 옵티마이저를 CPU 메모리로 오프로딩합니다. 메모리를 더 절약하려면 `offload_param`으로 모델 매개변수도 오프로딩하세요(ZeRO-3 전용). CPU-GPU 전송 속도를 높이려면 `pin_memory`를 `true`로 설정하세요. 단, 다른 프로세스가 사용할 수 없도록 RAM을 고정합니다.

    ```json
    {
        "zero_optimization": {
            "stage": 3,
            "offload_optimizer": { "device": "cpu", "pin_memory": true },
            "offload_param":     { "device": "cpu", "pin_memory": true }
        }
    }
    ```

- `optimizer`와 `scheduler`는 기본적으로 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 설정된 옵티마이저와 스케줄러를 사용합니다. LAMB 같은 DeepSpeed 네이티브 옵티마이저가 필요한 것이 아니라면, DeepSpeed가 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 값을 읽도록 `"auto"`로 설정하세요.

    ```json
    {
        "optimizer": {
            "type": "AdamW",
            "params": { "lr": "auto", "betas": "auto", "eps": "auto", "weight_decay": "auto" }
        },
        "scheduler": {
            "type": "WarmupDecayLR",
            "params": { "total_num_steps": "auto", "warmup_min_lr": "auto", "warmup_max_lr": "auto", "warmup_num_steps": "auto" }
        }
    }
    ```

      옵티마이저를 오프로딩한다면 DeepSpeed의 CPU Adam 옵티마이저를 사용하도록 `zero_force_ds_cpu_optimizer`를 `false`로 설정하세요.

    ```json
    {
        "zero_force_ds_cpu_optimizer": false
    }
    ```

## 체크포인트

DeepSpeed는 [`from_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel.from_pretrained)로 직접 불러올 수 없는 샤딩된 형식으로 체크포인트를 저장합니다. 학습이 끝날 때 Trainer가 가장 좋은 체크포인트를 추적하고 다시 불러오게 하려면 [`load_best_model_at_end`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.load_best_model_at_end)를 `True`로 설정하세요.

```py
from transformers import TrainingArguments, Trainer

args = TrainingArguments(
    deepspeed="ds_config_zero3.json",
    load_best_model_at_end=True,
    ...
)
# after training, save a normal transformers checkpoint
trainer.save_model("./best-model")
```

`save_only_model=True`로 설정하면 전체 옵티마이저 상태를 저장하지 않으므로 학습이 끝날 때 가장 좋은 모델을 다시 불러올 수 없습니다. 샤드에서 전체 가중치를 재구성하려면 `stage3_gather_16bit_weights_on_model_save: true`도 설정하세요. 이는 ZeRO-3에서 통합된 16비트 모델 결과물이나 16비트 상태 딕셔너리를 저장하는 데 필요합니다. `save_only_model=True`를 `load_best_model_at_end=True`와 함께 사용하면 Transformers에서 오류가 발생합니다.

!!! tip

    서로 다른 병렬 처리 구성에서 재개하려면 DeepSpeed의 [Universal Checkpointing](https://www.deepspeed.ai/tutorials/universal-checkpointing) 가이드를 참고하세요.


## 다음 단계

- ZeRO의 동작 방식을 자세히 알아보려면 The Ultra-Scale Playbook의 [Zero Redundancy Optimizer](https://nanotron-ultrascale-playbook.static.hf.space/index.html#zero_redundancy_optimizer_%28zero%29) 장을 읽어 보세요.
- ZeRO 논문을 읽어 보세요. [Memory Optimizations Toward Training Trillion Parameter Models](https://hf.co/papers/1910.02054), [Democratizing Billion-Scale Model Training](https://hf.co/papers/2101.06840), [Breaking the GPU Memory Wall for Extreme Scale Deep Learning](https://hf.co/papers/2104.07857)이 있습니다.
