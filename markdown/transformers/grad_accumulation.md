<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/grad_accumulation | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 기울기 누적

큰 배치는 큰 활성화 값을 만들어 GPU 메모리를 고갈시킵니다. 기울기 누적을 사용하면 기울기 계산을 여러 미니 배치에 나누어 더 큰 유효 배치 크기로 학습할 수 있습니다.

옵티마이저가 가중치를 업데이트하기 전에 *n*개의 미니 배치에 걸쳐 기울기가 누적됩니다. 예를 들어 디바이스당 배치 크기가 8이고 누적 단계가 4이면 유효 배치 크기는 32입니다.

```text
Step 1: mini-batch 1 → forward → backward → grads = G₁
Step 2: mini-batch 2 → forward → backward → grads = G₁ + G₂
Step 3: mini-batch 3 → forward → backward → grads = G₁ + G₂ + G₃
Step 4: mini-batch 4 → forward → backward → grads = G₁ + G₂ + G₃ + G₄
        → optimizer.step()  ← same update as if batch_size × 4
        → zero_grad()
```

더 큰 배치가 메모리에 들어가지 않을 때만 기울기 누적을 사용하세요. 실제로 큰 배치로 학습하는 것보다 처리량이 높아지지는 않습니다.

`per_device_train_batch_size` 배치에 대해 `gradient_accumulation_steps` 동안 기울기를 누적합니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    per_device_train_batch_size=8,
    gradient_accumulation_steps=4,
)
```

## 손실 스케일링

[사용자 정의 손실 함수](trainer_recipes.md#custom-loss-function)에서는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 모든 미니 배치에 걸친 예측 대상 수로 손실을 나누도록 `num_items_in_batch`를 포함하세요. 이렇게 하면 `gradient_accumulation_steps`의 고정된 단계 수가 아니라 토큰 수로 정규화됩니다. 그렇지 않으면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 손실을 `gradient_accumulation_steps`로 나눕니다.

```py
import torch.nn.functional as F

def compute_loss(outputs, labels, num_items_in_batch=None):
    logits = outputs["logits"]
    loss = F.cross_entropy(logits, labels, reduction="sum")
    return loss / num_items_in_batch
```

인과적 LM 모델에서 `num_items_in_batch`는 *이동된* 레이블을 셉니다. 손실은 위치 `i`의 예측이 위치 `i + 1`의 토큰을 대상으로 하도록 레이블을 이동하므로 모든 시퀀스의 위치 0에는 대상이 없습니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 그 위치를 제외하고 `labels[..., 1:]`에서 세므로, 분모가 손실이 사용하는 예측 대상 수와 일치합니다. 패딩 없는 콜레이터처럼 데이터 콜레이터가 `shift_labels`를 직접 제공하면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 대신 그 텐서에서 셉니다. 마스킹된 LM이나 분류 같은 다른 손실 유형은 전체 레이블 텐서를 셉니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 서브클래싱하고 [`compute_loss`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.compute_loss)를 재정의한다면 손실이 어떻게 정규화되었는지 나타내도록 `loss_is_scaled_for_ga`를 설정하세요. 배치별 평균이면 `False`로 설정하며, 이 경우 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 `gradient_accumulation_steps`로 나눕니다. 이미 `num_items_in_batch`로 나누었다면 `True`로 설정합니다.

```py
class MyTrainer(Trainer):
    loss_is_scaled_for_ga = True

    def compute_loss(self, model, inputs, return_outputs=False, num_items_in_batch=None):
        ...
        return loss_sum / num_items_in_batch
```

## 다음 단계

- 학습 중에 GPU 메모리를 무엇이 사용하는지 이해하려면 [GPU 메모리 사용량](model_memory_anatomy.md) 문서를 읽어 보세요.
- 활성화 값을 캐시하는 대신 다시 계산해 활성화 메모리를 줄이는 방법은 [기울기 체크포인팅](grad_checkpointing.md) 가이드를 참고하세요.
- 더 낮은 정밀도의 데이터 타입으로 메모리를 줄이고 학습 속도를 높이는 방법은 [혼합 정밀도 학습](mixed_precision_training.md) 가이드를 참고하세요.
- 기울기 누적이 계산되는 방식은 [Gradient Accumulation Fix](https://unsloth.ai/blog/gradient) 블로그 글에서 알아보세요.
