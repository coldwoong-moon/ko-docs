<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/trainer_customize | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Trainer 메서드 서브클래싱

전체 루프를 다시 작성하지 않고 학습 동작을 바꾸려면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 메서드를 서브클래싱합니다. 서브클래싱은 순전파나 손실 계산 같은 *학습 루프*를 수정합니다.

서브클래싱하기 전에, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 *무엇을* 계산하는지를 바꿔야 하는지, *언제* 그리고 *동작할지 말지*를 바꿔야 하는지 생각해 보세요. 시점과 조건 로직에는 대신 [콜백](trainer_callbacks.md)을 사용하세요. 콜백은 일이 일어나는 시점(로깅, 평가, 조기 종료)을 제어하고, 서브클래싱은 일어나는 일(손실 계산, 데이터 불러오기, 최적화)을 바꿉니다.

!!! note

    서브클래싱할 수 있는 메서드의 전체 목록은 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) API 문서를 참고하세요. `_save_checkpoint`나 `_evaluate` 같은 비공개 메서드(`_` 접두사가 붙은 메서드)도 재정의할 수 있지만 예고 없이 변경될 수 있습니다.


## get_train_dataloader

표준 [`get_train_dataloader`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.get_train_dataloader) 메서드는 배치 하나를 불러와 학습하고 버린 다음 다음 배치를 불러옵니다.

```py
def get_train_dataloader(self):
    return self._get_dataloader(
        batch_size=self._train_batch_size,
        ...
)
```

[GRPO](https://huggingface.co/docs/trl/en/grpo_trainer)는 완성을 생성한 다음 그것으로 학습하는 온라인 강화 학습 알고리즘입니다. 완성 생성은 자기회귀적이므로 매 단계 생성하면 비용이 큽니다. 512토큰 완성에는 순차적인 순전파가 약 512번 필요하지만 학습 단계에는 순전파가 한 번만 필요합니다. `GRPOTrainer`는 여러 단계의 생성을 배치로 묶기 위해 [`get_train_dataloader`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.get_train_dataloader)를 서브클래싱합니다.

`trl.GRPOTrainer.get_train_dataloader`는 배치 크기에 `steps_per_generation` 인수를 곱해 여러 학습 단계에 쓸 생성 프롬프트의 *배치들*을 한꺼번에 불러옵니다. `train_batch_size=4`이고 `steps_per_generation=8`이면 데이터로더는 크기가 32인 배치를 만들어 생성 비용을 8배 줄입니다.

```py
def get_train_dataloader(self):
    dataloader_params = {
        "batch_size": self._train_batch_size * self.args.steps_per_generation, # this is the only change
        ...
    }
```

## 손실 계산하기

[`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)는 모델이 계산한 교차 엔트로피 손실을 반환합니다.

```py
def compute_loss(self, model, inputs, return_outputs=False, num_items_in_batch=None):
    ...
    outputs = model(**inputs)
    ...
    loss = outputs["loss"] # get loss from model

    return (loss, outputs) if return_outputs else loss
```

[DPO](https://huggingface.co/docs/trl/en/dpo_trainer)는 참조 모델에 대비해 정책 모델이 거부된 응답보다 선택된 응답을 얼마나 강하게 선호하는지 측정합니다. `DPOTrainer`가 [`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)를 서브클래싱하는 이유는 손실 계산이 표준 교차 엔트로피와 다음과 같이 다르기 때문입니다.

- 모델은 레이블을 전혀 보지 않으며, DPO가 로그 확률을 계산할 로짓만 반환합니다.
- 선택된 응답과 거부된 응답을 이어 붙입니다.
- 참조 모델이 자체 로그 확률을 계산합니다.
- 손실은 `π_chosen`, `π_rejected`, `π_ref_chosen`, `π_ref_rejected`의 함수입니다.

이 중 어느 것도 표준 [`Trainer.compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss) 메서드에 맞지 않습니다.

```py
def compute_loss(
    self,
    model: PreTrainedModel | nn.Module,
    inputs: dict[str, torch.Tensor | Any],
    return_outputs=False,
    num_items_in_batch=None,
) -> torch.Tensor | tuple[torch.Tensor, dict[str, float]]:
    ...
    outputs = model(**inputs)
    logits = outputs.logits
    logps = get_logps(logits, inputs)
    chosen_logps, rejected_logps = logps.chunk(2, dim=0)  # batch is [chosen, rejected]
    ref_logits = self.ref_model(**inputs).logits
    ref_logps = get_logps(ref_logits, inputs)
    ref_chosen_logps, ref_rejected_logps = ref_logps.chunk(2, dim=0)  # batch is [chosen, rejected]
    chosen_scores = chosen_logps - ref_chosen_logps
    rejected_scores = rejected_logps - ref_rejected_logps
    per_sequence_loss = -F.logsigmoid(self.beta * chosen_scores - rejected_scores)
    loss = per_sequence_loss.mean()
    return (loss, outputs) if return_outputs else loss
```

## 다음 단계

- 실제 예제를 더 보려면 TRL에서 `GRPOTrainer`와 `DPOTrainer`가 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 확장하는 방법이나 [Axolotl](https://github.com/axolotl-ai-cloud/axolotl/tree/main/src/axolotl/core/trainers)이 그 위에 사용자 정의 트레이너를 만드는 방법을 살펴보세요.
- 학습 단계가 끝날 때 지표를 로깅하는 것처럼 학습 이벤트 중에 일어나는 일만 사용자 정의하면 된다면 [콜백](trainer_callbacks.md) 가이드를 확인하세요.
