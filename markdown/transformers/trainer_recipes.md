<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/trainer_recipes | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Trainer 기능

아래의 각 레시피는 사용자 정의 손실 함수, 메모리 효율적인 평가, 체크포인트 전략 등 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 특정 기능을 보여 줍니다.

!!! tip

    여기에서 보고 싶은 기능이나 작업 방식이 있다면 [이슈](https://github.com/huggingface/transformers/issues/new/choose)를 열어 주세요.


## 사용자 정의 손실 함수

기본 손실 함수를 교체하려면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 [`compute_loss_func`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss_func)를 전달합니다. 이 함수는 순전파 *이후에* 실행되며 출력에서 손실을 계산하는 방법만 정의합니다. 순전파 자체를 수정하려면 대신 [`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)를 [서브클래싱](trainer_customize.md#compute-loss)하세요.

사용자 정의 손실 함수는 `outputs`, `labels`, `num_items_in_batch`를 받아야 합니다. 아래 예제는 인과적 언어 모델의 손실을 계산합니다.

```py
import torch.nn.functional as F

def my_loss_fn(outputs, labels, num_items_in_batch):
    # the logits at position i predict the token at position i + 1
    shift_logits = outputs["logits"][..., :-1, :].float()
    shift_labels = labels[..., 1:]
    loss = F.cross_entropy(
        shift_logits.reshape(-1, shift_logits.size(-1)), shift_labels.reshape(-1), reduction="sum"
    )
    return loss / num_items_in_batch
```

- `outputs`는 모델의 원시 출력입니다(`outputs.logits`의 형상은 `(batch, seq_len, vocab_size)`임).
- `labels`는 순전파 전에 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 입력 배치에서 꺼낸 토큰 ID입니다.
- `num_items_in_batch`는 누적된 전체 배치의 예측 대상 수입니다. 인과적 LM 모델에서는 레이블을 이동하면 모든 시퀀스의 위치 0에 대상이 없게 되므로 이동된 레이블(`labels[..., 1:]`)을 셉니다. 자세한 내용은 [손실 스케일링](grad_accumulation.md#loss-scaling)을 참고하세요. 사용자 정의 손실 함수가 제공되면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 자동 손실 정규화를 건너뛰므로 함수에서 정규화를 직접 처리해야 합니다.

```py
trainer = Trainer(
    model=model,
    args=TrainingArguments(...),
    train_dataset=train_dataset,
    compute_loss_func=my_loss_fn,
)
trainer.train()
```

!!! note

    [`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)를 재정의하는 더 많은 예제는 [서브클래싱 가이드](trainer_customize.md#compute-loss)를 참고하세요.


## 시작할 때 평가하기

첫 학습 단계 전에 전체 평가를 실행하려면 `eval_on_start=True`로 설정합니다. 학습 전 평가는 특히 긴 실행에서 평가 파이프라인의 문제를 일찍 드러냅니다.

`eval_on_start`에는 유효한 `eval_strategy`(`"epoch"` 등)와 평가 데이터세트가 필요합니다.

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        eval_strategy="epoch",
        eval_on_start=True,
    ),
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    compute_metrics=compute_metrics,
)
trainer.train()
```

전체 평가에는 시간이 추가로 들므로, 처음 실행할 때나 `compute_metrics`를 수정한 후에 가장 유용합니다.

## 메모리 효율적인 평가

평가 중에 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 모든 배치에 순전파를 실행하고 로짓을 GPU에서 하나의 텐서로 이어 붙입니다. 평가 데이터세트를 모두 처리하면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 이어 붙인 로짓을 CPU로 옮기고 `compute_metrics`를 호출합니다. 모델이나 평가 세트가 크면 같은 하드웨어에서 학습이 잘 되더라도 누적된 로짓이 GPU 메모리를 고갈시킬 수 있습니다. 학습은 한 번에 배치 하나의 활성화 값만 보관하기 때문입니다.

### eval_accumulation_steps

누적된 예측을 *n*개 배치마다 GPU에서 CPU로 오프로딩합니다. 값이 작을수록 GPU 메모리는 줄지만 CPU 전송이 잦아집니다.

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        eval_strategy="epoch",
        eval_accumulation_steps=16,   # move predictions to CPU every 16 batches
    ),
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    compute_metrics=compute_metrics,
)
trainer.train()
```

### preprocess_logits_for_metrics

GPU에서 평가 배치마다 한 번, 순전파 직후 로짓이 누적되기 전에 호출됩니다. 반환된 값이 `eval_pred.predictions`의 로짓을 대체합니다. 배치 수준에서 계산하면 배치별 텐서 크기가 줄어들고 `eval_accumulation_steps`가 오프로딩할 텐서도 작아집니다.

```py
import evaluate
from transformers import Trainer, TrainingArguments

metric = evaluate.load("accuracy")

def preprocess_logits_for_metrics(logits, labels):
    if isinstance(logits, tuple):
        logits = logits[0]
    return logits.argmax(dim=-1)

def compute_metrics(eval_preds):
    preds, labels = eval_preds
    labels = labels[:, 1:].reshape(-1)
    preds = preds[:, :-1].reshape(-1)
    return metric.compute(predictions=preds, references=labels)

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        eval_strategy="epoch",
        eval_accumulation_steps=16,
    ),
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    compute_metrics=compute_metrics,
    preprocess_logits_for_metrics=preprocess_logits_for_metrics,
)
trainer.train()
```

## 데이터로더 성능

기본적으로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 `dataloader_num_workers=0`으로 데이터로더를 만듭니다. GPU가 유휴 상태인 동안 메인 프로세스에서 데이터를 불러오므로 배치 사이에 GPU 사용률이 낮게 나타납니다.

`dataloader_persistent_workers`와 `dataloader_prefetch_factor`에는 모두 `dataloader_num_workers > 0`이 필요합니다.

- `dataloader_persistent_workers`는 처음부터 다시 초기화하지 않도록 에포크 사이에 작업자 하위 프로세스를 유지하지만, 메모리를 더 사용합니다.
- `dataloader_prefetch_factor`는 각 작업자가 미리 준비하는 배치 수를 제어합니다. `dataloader_prefetch_factor=2`이고 `num_workers=4`이면 GPU가 현재 배치로 학습하는 동안 최대 8개 배치가 메모리에 있습니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    output_dir="out",
    dataloader_num_workers=4,            # spawn 4 worker subprocesses
    dataloader_persistent_workers=True,  # keep them alive between epochs
    dataloader_prefetch_factor=2,        # each worker preloads 2 batches ahead
)
```

## 길이별로 샘플 묶기

길이가 비슷한 예시를 배치로 묶어 패딩을 줄이려면 `train_sampling_strategy="group_by_length"`를 사용합니다. 미리 계산된 길이를 제공하지 않으면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 데이터세트의 각 항목에 있는 첫 번째 모델 입력에서 길이를 추론합니다. [`BatchFeature`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/feature_extractor#transformers.BatchFeature) 객체는 매핑과 비슷한 특징 컨테이너이므로, 프로세서 기반 멀티모달 데이터세트가 이 객체를 반환할 때도 동작합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="qwen3-vl-finetuned",
    train_sampling_strategy="group_by_length",
)
```

`Dataset`에 미리 계산된 길이 열이 이미 있다면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 그 열을 대신 사용합니다. 기본 열 이름은 `length`입니다. 데이터세트가 다른 이름을 사용한다면 `length_column_name`을 설정하세요. 이 전략에는 길이를 알 수 있는 데이터세트가 필요하며 `IterableDataset`에서는 무시됩니다.

## 배치 재균형 샘플링

길이가 제각각인 데이터세트에서는 마이크로 배치 안과 디바이스 사이의 불균형 때문에 디바이스가 패딩에 시간을 낭비하고 기울기 동기화 단계에서 유휴 상태가 됩니다.

두 효과를 모두 줄이려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `train_sampling_strategy="batch_rebalance"`로 설정합니다. 각 옵티마이저 단계에서 샘플러는 다음을 수행합니다.

1. 배치의 샘플을 길이순으로 정렬합니다.
2. 각 마이크로 배치의 패딩된 토큰 비용이 균형을 이루도록 정렬된 배치를 디바이스에 나누어 배치합니다. 긴 샘플이 있는 마이크로 배치는 샘플을 더 적게, 짧은 샘플이 있는 마이크로 배치는 더 많이 받습니다.

이렇게 하면 각 마이크로 배치 안의 패딩이 줄어들고 각 디바이스가 마이크로 배치를 거의 동시에 끝내므로, 동기화 시 유휴 시간이 줄고 최대 메모리도 `"group_by_length"`보다 낮게 유지됩니다. 이 전략은 현재 데이터 병렬 학습에서만 지원됩니다(텐서 병렬 처리는 아직 지원되지 않음).

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        train_sampling_strategy="batch_rebalance",  # balance padding cost across devices
        per_device_train_batch_size=8,              # average samples per micro-batch
        length_column_name="length",                # optional: dataset column with precomputed lengths
    ),
    train_dataset=train_dataset,
)
trainer.train()
```

여기서 `per_device_train_batch_size`는 단계별 정확한 수가 아니라 평균입니다. 어떤 마이크로 배치는 샘플이 더 적고 어떤 것은 더 많지만, 단계마다 학습하는 전체 샘플 수는 일반적인 분산 샘플링 전략과 같습니다.

샘플러가 배치를 정렬하고 균형을 맞추려면 모든 샘플의 길이가 필요합니다. 기본적으로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 학습을 시작할 때 전체 데이터세트를 한 번 훑어 길이를 계산합니다. 이 과정을 건너뛰려면 (예를 들어 전처리 중에) 길이를 미리 계산해 데이터세트 열에 넣고 그 이름을 `length_column_name`(기본값 `"length"`)으로 전달하세요.

## NEFTune

[NEFTune](https://hf.co/papers/2310.05914)은 순전파 중에 토큰 임베딩에 무작위 노이즈를 추가합니다. 이 노이즈는 정규화 역할을 하며 지시 파인튜닝의 성능을 높일 수 있습니다.

NEFTune을 활성화하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `neftune_noise_alpha`를 설정합니다. 일반적인 알파 값의 범위는 5에서 15입니다.

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        num_train_epochs=3,
        neftune_noise_alpha=5,
    ),
    train_dataset=train_dataset,
)
trainer.train()
```

NEFTune은 학습에만 영향을 주며, 학습이 끝나면 원래 임베딩 레이어가 복원됩니다.

## 로깅

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 로그 항목을 언제 어디에 기록할지는 `logging_strategy`, `logging_steps`, `report_to`로 제어합니다.

- `logging_strategy="steps"`는 옵티마이저가 [`logging_steps`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.logging_steps)번 업데이트할 때마다 로그를 남깁니다. 대신 각 에포크가 끝날 때 로그를 남기려면 `"epoch"`를 사용하세요.
- `report_to`는 Trackio 같은 실험 추적 도구로 로그를 스트리밍합니다.

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        logging_strategy="steps",
        logging_steps=50,               # write a log entry every 50 optimizer updates
        report_to="trackio",            # stream to Trackio (or "wandb", "tensorboard", …)
        run_name="model-experiment-v1", # display name in the tracker
    ),
    train_dataset=train_dataset,
)
trainer.train()
```

## 체크포인트 저장

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 옵티마이저가 [`save_steps`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.save_steps)번 업데이트할 때마다 체크포인트를 저장하고 모든 체크포인트(또는 가장 최근의 [`save_total_limit`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.save_total_limit)개)를 유지합니다.

`save_strategy="best"`는 지표를 기준으로 가장 좋은 체크포인트 하나만 유지합니다. 추적하는 지표가 개선될 때만 새 체크포인트를 저장하므로 디스크 공간이 절약되고 오래된 체크포인트가 쌓이지 않습니다.

```py
from transformers import Trainer, TrainingArguments

trainer = Trainer(
    model=model,
    args=TrainingArguments(
        output_dir="out",
        eval_strategy="epoch",
        save_strategy="best",
        metric_for_best_model="perplexity",   # save when eval perplexity improves
        greater_is_better=False,              # lower perplexity is better
        load_best_model_at_end=True,          # load the best weights after training finishes
    ),
    train_dataset=train_dataset,
    eval_dataset=eval_dataset,
    compute_metrics=compute_metrics,          # must return {"perplexity": ...}
)
trainer.train()
```

### 학습 재개하기

학습이 중단되었고 진행 상황을 잃지 않고 재개하려면 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)에 `resume_from_checkpoint=True`를 전달합니다. `output_dir`의 최신 체크포인트에서 학습이 재개됩니다.

```py
trainer.train(resume_from_checkpoint=True)
```

특정 지점에서 재개하려면 체크포인트 경로를 지정합니다.

```py
trainer.train(resume_from_checkpoint="out/checkpoint-1000")
```

재개할 때 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 옵티마이저 상태, 스케줄러 상태, RNG 상태를 복원합니다.

체크포인트에서 재개하려면 체크포인트 디렉터리에 옵티마이저와 스케줄러 상태 파일이 있어야 합니다. 이 파일이 없으면(예: `save_only_model=True`인 경우) 옵티마이저가 처음부터 다시 시작합니다.

### JIT 체크포인트 저장

주기적으로 체크포인트를 저장하면(save_strategy="steps" 또는 "epoch") 마지막으로 저장된 체크포인트와 중단 시점 사이의 학습 진행 상황을 잃습니다. [Kueue](https://kueue.sigs.k8s.io/)처럼 선점 가능한 작업을 실행하는 공유 클러스터에서는 작업이 언제든지 종료될 수 있으므로, 그 간격 때문에 몇 시간의 계산이 낭비될 수 있습니다.

JIT(Just-In-Time) 체크포인트 저장은 이 간격을 없앱니다. 트레이너가 SIGTERM 신호를 받으면 학습이 중단된 바로 그 지점에서 체크포인트를 저장하므로 진행 상황을 거의 잃지 않고 재개할 수 있습니다. 주기적 체크포인트 저장과 함께 동작합니다. 주기적 저장은 비정상 종료와 하드웨어 장애에 대비하고, JIT 저장은 선점과 정상적인 종료에 대비합니다.

활성화하려면 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 `enable_jit_checkpoint=True`로 설정합니다.

```py
from transformers import TrainingArguments

training_args = TrainingArguments(
    output_dir="your-model",
    enable_jit_checkpoint=True,
)
```

SIGTERM을 받으면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 현재 학습 단계가 끝나기를 기다렸다가 체크포인트를 저장하고 학습을 정상적으로 중지합니다. 저장이 시작될 때 표시 파일(`checkpoint-is-incomplete.txt`)이 기록되고 체크포인트가 완전히 기록되면 제거됩니다. 체크포인트 디렉터리에 이 파일이 아직 있다면 저장이 완료되기 전에 중단된 것입니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 이를 자동으로 확인하지 않으므로 재개하기 전에 직접 확인하세요.

JIT 체크포인트에서도 다른 체크포인트와 같은 방법으로 재개합니다.

```py
trainer.train(resume_from_checkpoint=True)
```

!!! warning

    체크포인트가 완료될 시간을 충분히 허용하도록 오케스트레이터를 설정해야 합니다. Kubernetes의 기본 정상 종료 기간은 30초에 불과하며, 큰 모델에는 보통 충분하지 않습니다.


=== "Kubernetes"

    Pod 또는 Job 명세에서 `terminationGracePeriodSeconds`를 설정합니다. 정확한 필드 위치는 트레이너(Kubeflow Training Operator, Ray 등)에 따라 다릅니다.

    ```yaml
    spec:
      template:
        spec:
          terminationGracePeriodSeconds: 300
    ```

=== "Slurm"

    작업 시간 제한이 만료되기 전에 SIGTERM을 보내려면 sbatch 스크립트에서 `--signal=TERM@<seconds>`를 사용합니다.

    ```bash
    #SBATCH --signal=TERM@300
    ```


필요한 유예 기간은 가능한 가장 긴 학습 단계 시간에 체크포인트 저장 시간을 더하고, 체크포인트가 시작되기 전의 `kill_wait` 지연 3초를 더해 계산합니다. 예를 들어 학습 단계가 최대 2분 걸리고 체크포인트 저장에 2분이 걸린다면 유예 시간을 최소 243초로 설정하세요.
