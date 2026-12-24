<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/deepspeed_alst | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Ulysses 시퀀스 병렬 처리

Ulysses 시퀀스 병렬 처리(SP)는 매우 긴 시퀀스를 여러 GPU에 나누어 학습합니다. 어텐션을 올바르게 계산하기 위해 all-to-all 집합 연산이 샤딩 차원을 시퀀스에서 어텐션 헤드로 바꿉니다. 그러면 각 GPU는 전체 시퀀스를 갖게 되고 헤드의 일부에 대해 로컬에서 어텐션을 계산합니다. 두 번째 all-to-all은 시퀀스로 샤딩된 레이아웃으로 되돌려, 순전파의 나머지가 각 청크에서 로컬로 계속되게 합니다.

```text
                        GPU 0                       GPU 1
                   ┌───────────────┐          ┌───────────────┐
  forward          │ tokens 0..N/2 │          │ tokens N/2..N │  ← each GPU holds half the sequence
  (seq-sharded)    │  all H heads  │          │  all H heads  │
                   └───────┬───────┘          └───────┬───────┘
                           └───────── all-to-all ──────┘
                   ┌───────────────┐          ┌───────────────┐
  attention        │ all N tokens  │          │ all N tokens  │  ← now each GPU has the full sequence
  (head-sharded)   │ heads 0..H/2  │          │ heads H/2..H  │  ← but only half the heads
                   └───────┬───────┘          └───────┬───────┘
                           └───────── all-to-all ──────┘
                   ┌───────────────┐          ┌───────────────┐
  forward          │ tokens 0..N/2 │          │ tokens N/2..N │  ← back to seq-sharded
  (seq-sharded)    │  all H heads  │          │  all H heads  │
                   └───────────────┘          └───────────────┘
```

!!! note

    이 가이드에서는 [ALST](https://www.deepspeed.ai/tutorials/ulysses-alst-sequence-parallelism/)(Arctic Long Sequence Training)의 구성 요소인 Ulysses 시퀀스 병렬 처리를 다룹니다. 전체 ALST 시스템에는 Transformers에서 사용할 수 없는 TiledMLP와 활성화 체크포인트 오프로딩도 포함됩니다. 전체 시스템은 [DeepSpeed ALST 튜토리얼](https://www.deepspeed.ai/tutorials/ulysses-alst-sequence-parallelism/)을 참고하세요.


## 설정하기

시퀀스 병렬 처리에는 Accelerate v1.12.0과 GPU 2개 이상이 필요합니다. Accelerate의 `ParallelismConfig`에서 시퀀스 병렬 처리를 설정하고 [`parallelism_config`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.parallelism_config)나 [Accelerate 설정 파일](accelerate.md#accelerate-config-file)에 전달하세요.


=== "parallelism_config"

    ```py
    from accelerate.utils import ParallelismConfig, DeepSpeedSequenceParallelConfig

    parallelism_config = ParallelismConfig(
        sp_backend="deepspeed",
        sp_size=4,
        dp_replicate_size=1,
        sp_handler=DeepSpeedSequenceParallelConfig(
            sp_seq_length_is_variable=True,
            sp_attn_implementation="flash_attention_2",
        ),
    )

    training_args = TrainingArguments(
        ...,
        deepspeed="path/to/deepspeed_config.json",
        parallelism_config=parallelism_config,
    )
    ```

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 기반 스크립트로 [accelerate launch](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-launch)를 실행합니다.

    ```shell
    accelerate launch --num_processes 4 train.py \
    --output_dir output_dir \
    --per_device_train_batch_size 1 \
    --gradient_accumulation_steps 1
    ```

=== "Accelerate config file"

    [accelerate config](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-config) 명령을 실행하고 하드웨어와 학습 구성에 관한 질문에 답해 캐시에 `default_config.yaml` 파일을 만듭니다.

    ```yaml
    distributed_type: DEEPSPEED
    deepspeed_config:
      deepspeed_config_file: path/to/ds_config.json
    machine_rank: 0
    num_machines: 1
    num_processes: 4
    parallelism_config:
      parallelism_config_sp_size: 4
      parallelism_config_dp_replicate_size: 1
      parallelism_config_sp_backend: deepspeed
      parallelism_config_sp_seq_length_is_variable: true
      parallelism_config_sp_attn_implementation: flash_attention_2
    ```

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 기반 스크립트로 [accelerate launch](https://huggingface.co/docs/accelerate/en/package_reference/cli#accelerate-launch)를 실행합니다.

    ```shell
    accelerate launch --config_file alst_config.yaml train.py \
    --output_dir output_dir \
    --per_device_train_batch_size 1 \
    --gradient_accumulation_steps 1
    ```


다음 필드는 시퀀스 병렬 처리를 설정할 때 중요합니다.

!!! tip

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 DataLoader 샤딩, `position_ids` 생성, 레이블 이동, SP 랭크 간 손실 집계를 자동으로 처리합니다. 사용자 정의 학습 루프를 작성한다면 대신 Accelerate [시퀀스 병렬 처리](https://huggingface.co/docs/accelerate/concept_guides/sequence_parallelism) 가이드를 참고하세요.


- Ulysses 시퀀스 병렬 처리를 사용하려면 `sp_backend`를 `"deepspeed"`로 설정해야 합니다.

- `sp_size`는 시퀀스 하나를 병렬로 처리하는 GPU 수입니다. 모든 랭크가 같은 데이터를 받는 텐서 병렬 처리와 달리, 각 SP 랭크는 DataLoader에서 고유한 데이터 스트림을 받습니다. 실질적인 `dp_world_size = world_size / sp_size`이므로, GPU가 4개이고 `sp_size=4`이면 배치 크기를 계산할 때 `dp_world_size=1`입니다. 시퀀스도 `sp_size`의 배수로 패딩해야 합니다. 데이터 콜레이터에서 `pad_to_multiple_of`를 그에 맞게 설정하세요.

    !!! warning

        어텐션 헤드의 수는 `sp_size`로 나누어떨어져야 합니다. 헤드가 32개인 모델은 `sp_size`로 1, 2, 4, 8, 16, 32를 지원합니다.


    ```py
    from transformers import DataCollatorForLanguageModeling

    data_collator = DataCollatorForLanguageModeling(
        tokenizer=tokenizer,
        mlm=False,
        pad_to_multiple_of=sp_size,
    )
    ```

- `sp_seq_length_is_variable`은 가변 시퀀스 길이를 처리하는 방식을 제어합니다. 배치마다 길이가 다르면 `True`(권장)로 설정합니다. 모든 시퀀스를 `sp_seq_length`로 지정한 고정 길이로 패딩하면 `False`로 설정합니다.

- `sp_attn_implementation`은 어텐션 백엔드를 설정합니다. `"sdpa"`, `"flash_attention_2"`, `"flash_attention_3"`을 지원합니다. 특히 배치에 여러 샘플을 패킹할 때는 FlashAttention을 권장합니다. 샘플이 패킹되어 있으면 SDPA가 샘플 경계를 넘어 잘못 어텐션할 수 있습니다. eager 어텐션은 메모리와 확장성 때문에 4D `attention_mask`가 버려지므로 지원되지 않습니다.

## 데이터 병렬 처리와 결합하기

시퀀스 병렬 처리와 데이터 병렬 처리는 같은 GPU를 사용하며, SP에는 추가 하드웨어가 필요하지 않습니다. 둘 다 실행하려면 `dp_replicate_size × dp_shard_size × sp_size`가 전체 GPU 수와 같아지도록 `dp_replicate_size`나 `dp_shard_size`를 설정하세요.

예를 들어 GPU가 8개이고 `sp_size=4`이면 `dp_replicate_size=2`로 설정합니다(2 × 1 × 4 = 8).

```py
parallelism_config = ParallelismConfig(
    sp_backend="deepspeed",
    sp_size=4,
    dp_replicate_size=2,
    sp_handler=DeepSpeedSequenceParallelConfig(
        sp_seq_length_is_variable=True,
        sp_attn_implementation="flash_attention_2",
    ),
)
```

## 다음 단계

- FSDP2를 사용한 컨텍스트 병렬 처리(`cp_size`)는 Ulysses(`sp_size`)와 별개입니다. [컨텍스트 병렬 처리로 평가하기](fsdp.md#evaluate-with-context-parallelism)를 참고하세요.
- Accelerate [시퀀스 병렬 처리](https://huggingface.co/docs/accelerate/concept_guides/sequence_parallelism) 가이드는 Ulysses 구현을 더 깊이 다루고 사용자 정의 학습 루프를 작성하는 방법을 보여 줍니다.
- [DeepSpeed ALST 튜토리얼](https://www.deepspeed.ai/tutorials/ulysses-alst-sequence-parallelism/)은 TiledMLP와 활성화 체크포인트 오프로딩을 포함한 전체 ALST 시스템을 다룹니다.
- [병렬 처리 방법](perf_train_gpu_many.md) 가이드는 시퀀스 병렬 처리를 ZeRO 같은 다른 전략과 결합하는 방법을 보여 줍니다.
- [Ulysses Sequence Parallelism: Training with Million-Token Contexts](https://huggingface.co/blog/ulysses-sp) 블로그 글은 Ulysses의 동작 방식과 Accelerate, Trainer, SFTTrainer에 통합된 방식을 설명합니다.
