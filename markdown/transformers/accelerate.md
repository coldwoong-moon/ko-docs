<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/accelerate | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Accelerate

[Accelerate](https://hf.co/docs/accelerate/index)는 [FSDP](https://docs.pytorch.org/tutorials/intermediate/FSDP_tutorial.html)나 [DeepSpeed](https://www.deepspeed.ai/) 같은 분산 학습 백엔드를 위한 통합 인터페이스를 제공합니다. 환경(GPU 수, 분산 백엔드, 혼합 정밀도 등)을 감지하고, GPU 1개로 DDP를 사용하든 GPU 8개로 FSDP를 사용하든 학습을 자동으로 설정합니다.

Accelerate는 모델을 알맞은 분산 래퍼로 감싸고, 올바른 디바이스로 옮기고, 호환되는 옵티마이저를 만듭니다. 학습 중에 Accelerate는 자체 `backward` 메서드로 혼합 정밀도의 기울기 스케일링을 처리합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 알맞은 Accelerate API를 호출하고 모든 분산 처리를 Accelerate에 맡깁니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 사용할 Accelerate는 Accelerate 설정 파일이나 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)로 설정합니다.

## Accelerate 설정 파일

[accelerate config](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-config) 명령을 실행하고 하드웨어와 학습 설정에 관한 질문에 답합니다. 그러면 캐시에 `default_config.yaml` 파일이 만들어집니다. 아래는 FSDP 예제입니다.

```yaml
compute_environment: LOCAL_MACHINE
distributed_type: FSDP
fsdp_config:
  fsdp_version: 2
  fsdp_reshard_after_forward: true
  fsdp_cpu_offload: false
  fsdp_auto_wrap_policy: TRANSFORMER_BASED_WRAP
  fsdp_cpu_ram_efficient_loading: true
  fsdp_activation_checkpointing: false
  fsdp_state_dict_type: SHARDED_STATE_DICT
  fsdp_transformer_layer_cls_to_wrap: LlamaDecoderLayer
mixed_precision: bf16
num_machines: 1
num_processes: 4
```

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 기반 스크립트로 [accelerate launch](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-launch)를 실행하면 Accelerate가 설정 파일을 읽어 학습을 설정합니다. Accelerate 설정 파일이 같은 설정을 다루므로 [`fsdp_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fsdp_config)와 [`deepspeed`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.deepspeed) 인수는 필요하지 않습니다.

```cli
accelerate launch train.py
```

[`accelerator_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.accelerator_config)는 전용 최상위 인수가 없는 설정을 받습니다. 예를 들어 [`dataloader_pin_memory`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.dataloader_pin_memory)와 함께 `non_blocking=True`로 설정하면 데이터 전송과 계산이 겹쳐 실행되어 GPU 처리량이 높아집니다.

```py
from transformers import TrainingArguments

TrainingArguments(
    ...,
    dataloader_pin_memory=True,
    accelerator_config={
        "non_blocking": True,
    },
)
```

## TrainingArguments

백엔드별 설정을 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에 전달합니다. [`create_accelerator_and_postprocess`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_accelerator_and_postprocess) 메서드가 설정을 읽어 학습을 구성합니다.


=== "FSDP"

    JSON 설정 파일이나 딕셔너리를 [`fsdp_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.fsdp_config)에 전달합니다. 전체 가이드와 설정 레퍼런스는 [FSDP](fsdp.md)를 참고하세요.

    ```py
    from transformers import TrainingArguments

    TrainingArguments(
        ...,
        fsdp=True,
        fsdp_config="path/to/fsdp.json",
    )
    ```

=== "DeepSpeed"

    JSON 설정 파일이나 딕셔너리를 [`deepspeed`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.deepspeed)에 전달합니다. 전체 가이드와 설정 레퍼런스는 [DeepSpeed](deepspeed.md)를 참고하세요.

    ```py
    from transformers import TrainingArguments

    TrainingArguments(
        ...,
        deepspeed="path/to/ds_config.json",
    )
    ```

=== "DDP"

    DDP는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 필드로 직접 설정합니다. 자세한 내용은 [DDP](ddp.md)를 참고하세요.

    ```py
    from transformers import TrainingArguments

    TrainingArguments(
        ...,
        ddp_backend="nccl",
        ddp_find_unused_parameters=False,
        ddp_bucket_cap_mb=25,
        ddp_timeout=1800,
    )
    ```


## 다음 단계

- 모델이 GPU 하나에 들어갈 때의 데이터 병렬 학습은 [DDP](ddp.md)를 참고하세요.
- 매개변수, 기울기, 옵티마이저 상태를 여러 GPU에 샤딩하는 방법은 [FSDP](fsdp.md)를 참고하세요.
- ZeRO 최적화와 오프로딩은 [DeepSpeed](deepspeed.md)를 참고하세요.
