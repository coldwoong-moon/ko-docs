<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/trainer_callbacks | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 콜백

[`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)은 특정 학습 이벤트(에포크 시작, 평가, 학습 종료)에 연결해 학습 상태나 제어 흐름을 수정합니다. 콜백을 사용해 Trackio 같은 실험 추적기에 지표를 로깅하거나, 저장과 평가 시점을 사용자 정의하거나, 그 밖의 사용자 정의 동작을 추가하세요. 여러 콜백을 겹쳐 기능을 결합할 수 있습니다.

콜백은 순전파 같은 학습 루프 자체를 수정할 수 없습니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 계산하는 내용을 바꾸려면 대신 그 메서드를 [서브클래싱](trainer_customize.md)하세요.

아래 다이어그램은 콜백이 연결할 수 있는 모든 이벤트를 보여 줍니다.

```md
on_train_begin
  └─ for each epoch:
      on_epoch_begin
      └─ for each step:
          on_step_begin
          ├─ for each gradient accumulation substep:
          │   on_substep_end
          on_pre_optimizer_step   ← after gradient clipping, before optimizer.step()
          on_optimizer_step       ← after optimizer.step()
          on_step_end
          └─ (conditionally):
              on_log
              on_evaluate
              on_save
      on_epoch_end
on_train_end
on_predict / on_prediction_step
on_push_begin
```

## 콜백 만들기

[`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)을 서브클래싱하고 위 다이어그램의 이벤트 메서드를 하나 이상 재정의합니다. 아래 예제는 세 가지 훅을 보여 줍니다.

- `on_epoch_begin`은 [`TrainerState`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerState)의 현재 에포크(실시간 값)와 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 학습률(정적 값)을 출력합니다.
- `on_step_end`는 (`**kwargs`로 전달된) lr_scheduler에서 현재 학습률을 읽고, 임곗값 아래로 떨어지면 [`TrainerControl`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerControl)의 `should_evaluate`를 설정해 평가를 시작합니다(제어 객체의 전체 목록은 [`TrainerControl`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerControl) 참고).
- `on_train_end`는 가장 좋은 지표와 그 지표가 나온 단계를 출력합니다.

```python
from transformers import TrainerCallback

class EpochLoggerCallback(TrainerCallback):
    def __init__(self, lr_eval_threshold=1e-5):
        self.lr_eval_threshold = lr_eval_threshold

    def on_epoch_begin(self, args, state, control, **kwargs):
        print(f"Starting epoch {int(state.epoch) + 1}/{state.num_train_epochs} "
              f"(lr={args.learning_rate})")

    def on_step_end(self, args, state, control, **kwargs):
        lr_scheduler = kwargs.get("lr_scheduler")
        if lr_scheduler is not None:
            current_lr = lr_scheduler.get_last_lr()[0]
            if current_lr < self.lr_eval_threshold:
                control.should_evaluate = True

    def on_train_end(self, args, state, control, **kwargs):
        print(f"Training complete! Best metric: {state.best_metric} at step {state.best_global_step}")
```

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 `callbacks` 인수로 콜백을 등록합니다. 여러 콜백을 리스트로 전달할 수도 있습니다.

```python
trainer = Trainer(
    callbacks=[EpochLoggerCallback(lr_eval_threshold=1e-5)],
    ...,
)
```

## 내장 콜백

Transformers에는 기본적으로 활성화되는 여러 내장 콜백이 있습니다. 추가적인 [통합 콜백](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback)은 [Trackio](https://huggingface.co/docs/trackio/en/index) 같은 플랫폼에 로깅합니다.

### DefaultFlowCallback

[`DefaultFlowCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.DefaultFlowCallback)은 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `logging_strategy`, `eval_strategy`, `save_strategy` 값에 따라 기본 로깅, 평가, 체크포인트 일정을 관리합니다. 알맞은 단계나 에포크에서 해당하는 `control` 플래그(`should_log`, `should_evaluate`, `should_save`)를 설정합니다. `global_step`이 `max_steps`에 도달하면 `should_training_stop`도 설정합니다.

이 콜백을 재정의하는 것이 로깅, 평가, 저장이 일어나는 *시점*을 사용자 정의하는 주된 방법입니다.

### ProgressCallback과 PrinterCallback

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 [`disable_tqdm`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.disable_tqdm) 필드에 따라 이 두 콜백 중 하나를 자동으로 고릅니다.

- [`ProgressCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.ProgressCallback)이 기본으로 사용됩니다. 학습 중에는 tqdm 진행률 표시줄을, 평가나 예측 중에는 별도의 표시줄을 표시하고, `on_log` 이벤트마다 최신 지표를 출력합니다. 분산 학습에서는 출력이 중복되지 않도록 메인 프로세스에서만 실행됩니다.
- [`PrinterCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.PrinterCallback)은 `disable_tqdm=True`일 때 사용됩니다. `on_log` 이벤트마다 진행률 표시줄 없이 로그 딕셔너리를 stdout에 출력합니다.

[`remove_callback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.remove_callback)과 [`add_callback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.add_callback)으로 직접 바꿀 수도 있습니다.

```py
from transformers import PrinterCallback

trainer = Trainer(...)
trainer.remove_callback(ProgressCallback)
trainer.add_callback(PrinterCallback)
```

### EarlyStoppingCallback

[`EarlyStoppingCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.EarlyStoppingCallback)은 평가 지표가 더 이상 개선되지 않으면 학습을 중지합니다. 평가할 때마다 지표가 `early_stopping_threshold`보다 많이 개선되었는지 확인합니다. `early_stopping_patience`번 연속으로 평가하는 동안 지표가 개선되지 않으면 학습을 중지합니다.

[`EarlyStoppingCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.EarlyStoppingCallback)에는 두 가지 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)가 필요합니다.

- `metric_for_best_model`: 모니터링할 평가 지표
- `eval_strategy`: `"steps"` 또는 `"epoch"` 중 어느 단위로 평가할지

```py
from transformers import EarlyStoppingCallback

trainer = Trainer(
    ...,
    callbacks=[EarlyStoppingCallback(early_stopping_patience=3, early_stopping_threshold=0.001)],
)
```

## 다음 단계

- 실험 추적기에 로깅하는 데 사용할 수 있는 모든 [통합 콜백](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback)을 확인하세요.
- [Trainer 메서드 서브클래싱](trainer_customize.md) 가이드는 학습 루프가 계산하는 내용을 바꿔야 할 때 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 메서드를 재정의하는 방법을 다룹니다.
