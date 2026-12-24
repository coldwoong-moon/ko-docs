<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/optimizers | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 옵티마이저와 스케줄러

옵티마이저는 학습 중에 모델 가중치를 업데이트합니다. 스케줄러는 옵티마이저를 감싸고 학습 단계마다 학습률을 조정합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 [`create_optimizer_and_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer_and_scheduler)를 호출할 때 둘 다 만듭니다.

```md
                                    ┌────────────┐         ┌──────────────┐
                                    │ Optimizer  │         │  Scheduler   │
                                    │ (adamw_torch_fused)◄─│  (linear)    │
                                    │            │         │              │
                                    │ param_groups         |              |
                                    │  └ lr       ◄────────┤              |
                                    │  └ weight_decay      │              │
                                    └──────┬─────┘         └──────────────┘
                                           │                      
  ┌──── EACH TRAINING STEP ───────────────────────────────────────────┐
  │                                        │                          │
  │   model(batch)                         │                          │
  │       │                                │                          │
  │       ▼                                │                          │
  │     loss ──► loss.backward() ──► param.grad                       │
  │                                        │                          │
  │                          ┌─────────────┘                          │
  │                          ▼                                        │
  │              optimizer.step()                                     │
  │                          │                                        │
  │                          ▼                                        │
  │                   param.data updated                              │
  │                          │                                        │
  │                          ▼                                        │
  │              lr_scheduler.step()  ──► recalculates lr             │
  │                          │            writes to optimizer         │
  │                          ▼            .param_groups['lr']         │
  │              model.zero_grad()                                    │
  │                                                                   │
  └───────────────────────────────────────────────────────────────────┘
```

[`lr_scheduler_type`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.lr_scheduler_type)과 [`optim`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments.optim) 같은 옵티마이저와 스케줄러의 동작은 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)에서 설정합니다. 기본값(`adamw_torch` 옵티마이저와 `linear` 웜업 스케줄러)은 대부분의 파인튜닝에 좋은 출발점입니다.

```py
from transformers import TrainingArguments

args = TrainingArguments(
    ...,
    # Optimizer
    optim="adamw_torch",          # or "adamw_torch_fused", "adafactor", "sgd", etc.
    learning_rate=2e-5,
    weight_decay=0.01,
    adam_beta1=0.9,
    adam_beta2=0.999,
    adam_epsilon=1e-8,
    # Scheduler
    lr_scheduler_type="cosine",   # "linear", "cosine", "constant_with_warmup", etc.
    warmup_steps=500,
    lr_scheduler_kwargs={"num_cycles": 3},  # scheduler-specific extras
)
```

## 지표 기반 스케줄러

일부 스케줄러는 고정된 일정을 따르는 대신 학습의 진행 양상에 맞춰 적응합니다.

[GreedyLR](https://huggingface.co/papers/2512.14527)은 평가 결과를 바탕으로 학습률을 업데이트합니다. 지표가 계속 개선되면 학습률을 `factor`로 나누어 높이고, 지표가 개선되지 않으면 학습률에 `factor`를 곱해 낮춥니다. 학습률이 `min_lr`에서 멈추고 `reset_start` 단계 후에도 개선되지 않으면 [`GreedyLR`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.GreedyLR)은 초기 상태로 재설정하고 새 주기를 시작합니다.

[`GreedyLR`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.GreedyLR)을 사용하려면 학습 중에 평가해야 합니다. `eval_strategy`를 `"steps"`나 `"epoch"`로 설정하세요.

```diff
args = TrainingArguments(
+   lr_scheduler_type="greedy",
+   lr_scheduler_kwargs={"patience": 10, "factor": 0.95, "min_lr": 1e-5},
+   eval_strategy="steps",
+   eval_steps=200,
    ...  # remaining args from the TrainingArguments intro config
)
```

!!! tip

    기본값인 `mode="min"`은 손실에 적합합니다. 정확도처럼 값이 클수록 좋은 지표를 추적한다면 `lr_scheduler_kwargs`에 `"mode": "max"`를 전달하세요.


설정할 수 있는 매개변수의 전체 목록은 [`GreedyLR`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.GreedyLR) 클래스를 참고하세요.

## 옵티마이저 통합

Transformers는 특수한 학습 시나리오를 위한 서드파티 옵티마이저를 통합합니다.

| 옵티마이저 | 설치 | `optim="value"` | 설명 |
|---|---|---|---|
| APOLLO | `apollo-torch` | `apollo_adamw` | 무작위 투영을 통한 메모리 효율적인 전체 매개변수 학습. 랭크 1로 충분함 |
| GrokAdamW | `grokadamw` | `grokadamw` | 지연된 일반화(grokking)를 겨냥함 |
| LOMO / AdaLomo | `lomo-optim` | `lomo` / `adalomo` | 저메모리 전체 매개변수 파인튜닝을 위해 기울기와 업데이트 단계를 융합함 |
| Schedule Free | `schedulefree` | `schedule_free_adamw`, `schedule_free_radam`, `schedule_free_sgd` | 학습률 어닐링을 없앰. `lr_scheduler_type="constant"`와 함께 사용 |
| GaLore | `galore-torch` | `galore_adamw`, `galore_adafactor`, `galore_adamw_8bit` | 기울기 저랭크 투영을 통한 전체 매개변수 학습 |
| StableAdamW | `torch-optimi` | `stable_adamw` | AdamW + AdaFactor 업데이트 클리핑. 기울기 클리핑이 필요 없음 |


=== "APOLLO"

    ```bash
    pip install apollo-torch
    ```

    [Approximated Gradient Scaling for Memory Efficient LLM Optimization(APOLLO)](https://huggingface.co/papers/2412.05270)은 사전 학습과 파인튜닝 중 전체 매개변수 학습을 위한 메모리 효율적인 옵티마이저입니다. SVD 대신 비용이 적은 무작위 투영을 사용해 SGD 수준의 메모리 비용으로 AdamW와 대등한 성능을 냅니다. 메모리를 극도로 절약하려면 랭크 1 변형인 APOLLO-Mini를 사용하세요.

    `optim_target_modules` 매개변수로 학습할 레이어를 지정합니다.

    ```diff
    args = TrainingArguments(
    +   optim="apollo_adamw",
    +   optim_target_modules=[r".*.attn.*", r".*.mlp.*"],
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

    추가 하이퍼파라미터는 `optim_args`로 전달합니다.

    !!! tip

        `scale`을 `n/r`로 설정하세요. 여기서 `n`은 원래 공간의 차원이고 `r`은 저랭크 공간의 차원입니다. `scale`을 기본값으로 두고 학습률을 조정해도 비슷한 효과를 얻을 수 있습니다.


    | 매개변수 | 설명 | APOLLO | APOLLO-Mini |
    |---|---|---|---|
    | rank | 기울기 스케일링을 위한 보조 부분 공간의 랭크 | 256 | 1 |
    | scale_type | 스케일링 인자를 적용하는 방식 | `channel`(채널별 스케일링) | `tensor`(텐서별 스케일링) |
    | scale | 학습을 안정화하도록 기울기 업데이트를 조정 | 1.0 | 128 |
    | update_proj_gap | 투영 행렬을 업데이트하기까지의 단계 수 | 200 | 200 |
    | proj | 투영 유형 | `random` | `random` |

    랭크 1 설정으로 APOLLO-Mini를 활성화합니다.

    ```py
    args = TrainingArguments(
        optim="apollo_adamw",
        optim_target_modules=[r".*.attn.*", r".*.mlp.*"],
        optim_args="proj=random,rank=1,scale=128.0,scale_type=tensor,update_proj_gap=200",
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

=== "GrokAdamW"

    ```bash
    pip install grokadamw
    ```

    [GrokAdamW](https://github.com/cognitivecomputations/grokadamw)는 천천히 변하는 기울기 때문에 모델의 일반화가 지연되어 나타나는 *grokking* 현상을 겨냥합니다.

    ```diff
    args = TrainingArguments(
    +   optim="grokadamw",
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

=== "LOMO"

    ```bash
    pip install lomo-optim
    ```

    [Low-Memory Optimization(LOMO)](https://github.com/OpenLMLab/LOMO)에는 저메모리 전체 매개변수 파인튜닝을 위한 두 옵티마이저 [LOMO](https://huggingface.co/papers/2306.09782)와 [AdaLomo](https://hf.co/papers/2310.10195)가 있습니다. 둘 다 기울기 계산과 매개변수 업데이트를 한 단계로 융합합니다. AdaLomo는 Adam과 비슷하게 매개변수별 적응형 학습률을 추가합니다.

    !!! tip

        AdaLomo는 `grad_norm` 없이 가장 잘 동작하며 성능과 처리량이 향상됩니다.


    ```diff
    args = TrainingArguments(
    +   optim="adalomo",
        learning_rate=2e-6,
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

=== "Schedule Free"

    ```bash
    pip install schedulefree
    ```

    [Schedule Free optimizer(SFO)](https://hf.co/papers/2405.15682)는 모멘텀을 평균과 보간의 조합으로 대체해 학습률을 어닐링할 필요를 완전히 없앱니다.

    SFO는 RAdam(`schedule_free_radam`), AdamW(`schedule_free_adamw`), SGD(`schedule_free_sgd`) 옵티마이저를 지원합니다. RAdam 스케줄러에는 `warmup_steps`가 필요하지 않습니다.

    SFO는 `lr_scheduler_type="constant"`와 함께 사용하세요. 다른 스케줄러 유형도 동작하지만 SFO의 의도된 동작에 영향을 줍니다.

    ```diff
    args = TrainingArguments(
    +   optim="schedule_free_radam",
    +   lr_scheduler_type="constant",
        learning_rate=2e-6,
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

=== "StableAdamW"

    ```bash
    pip install torch-optimi
    ```

    [StableAdamW](https://huggingface.co/papers/2304.13013)는 AdaFactor의 업데이트 클리핑을 AdamW에 이식해 기울기 클리핑의 필요를 없앱니다. 그 외에는 AdamW를 그대로 대체할 수 있습니다.

    !!! tip

        큰 배치 크기로 학습하거나 여전히 손실이 급등한다면 `beta_2`를 0.95에서 0.99 사이로 설정해 보세요.


    ```diff
    args = TrainingArguments(
    +   optim="stable_adamw",
        learning_rate=2e-6,
        ...  # remaining args from the TrainingArguments intro config
    )
    ```

=== "GaLore"

    ```bash
    pip install galore-torch trl
    ```

    [Gradient Low-Rank Projection(GaLore)](https://hf.co/papers/2403.03507)은 LLM 학습에 필요한 메모리를 줄입니다. [LoRA](https://hf.co/papers/2106.09685) 같은 저랭크 적응 방법과 달리 GaLore는 *전체 매개변수* 학습을 유지합니다.

    `trl.SFTConfig`의 `optim`을 GaLore 옵티마이저(`"galore_adamw"`, `"galore_adafactor"`, `"galore_adamw_8bit"`)로 설정합니다. 대상 모듈은 `optim_target_modules`로, GaLore 고유의 매개변수(`rank`, `update_proj_gap`, `scale`)는 `optim_args`로 지정합니다.

    ```py
    from trl import SFTConfig

    args = SFTConfig(
        output_dir="./galore",
        max_steps=100,
        optim="galore_adamw",
        optim_target_modules=[r".*.attn.*", r".*.mlp.*"],
        optim_args="rank=64, update_proj_gap=100, scale=0.10",
    )
    ```

    레이어별로 최적화하려면 옵티마이저 이름 뒤에 `_layerwise`를 붙입니다(`"galore_adamw_layerwise"`). GaLore가 대상으로 하는 선형 레이어만 저랭크 분해를 사용합니다. 다른 모든 레이어는 일반적인 방식으로 최적화됩니다.

    ```py
    from trl import SFTConfig, SFTTrainer

    args = SFTConfig(
        output_dir="./galore",
        max_steps=100,
        optim="galore_adamw_layerwise",
        optim_target_modules=[r".*.attn.*", r".*.mlp.*"],
        optim_args="rank=64, update_proj_gap=100, scale=0.10",
    )
    ```

    레이어별 모드는 실험적 기능입니다. [단일 GPU](https://github.com/jiaweizzhao/GaLore?tab=readme-ov-file#train-7b-model-with-a-single-gpu-with-24gb-memory)에서만 실행되고 DistributedDataParallel(DDP)을 지원하지 않으며, 기울기 클리핑과 DeepSpeed가 동작하지 않을 수 있습니다.


## 옵티마이저와 스케줄러 사용자 정의하기

아직 통합되지 않은 옵티마이저를 사용하거나, 레이어별 학습률을 조정하거나, 사용자 정의 로직을 적용하려면 사용자 정의 옵티마이저와 스케줄러를 만드세요.

### 클래스와 kwargs 전달하기

[`optimizer_cls_and_kwargs`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.optimizer_cls_and_kwargs)는 사용자 정의 옵티마이저 클래스를 받으면서 매개변수 그룹화와 디바이스 배치는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 맡깁니다.

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 [`create_optimizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer)가 실행될 때까지 옵티마이저 생성을 미루므로, 모델이 이미 올바른 디바이스에 있습니다.

```py
import torch

trainer = Trainer(
    ...
    optimizer_cls_and_kwargs=(
        torch.optim.SGD,
        {"momentum": 0.9, "nesterov": True}
    ),
)
```

### 미리 만든 인스턴스 전달하기

미리 정의한 옵티마이저와 스케줄러를 [`optimizers`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.optimizers)에 전달합니다. 미리 만든 인스턴스가 제공되면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 [`create_optimizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer)와 [`create_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_scheduler)를 건너뜁니다. 스케줄러를 전달하지 않으면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 자동으로 만듭니다.

!!! warning

    모델을 올바른 디바이스에 배치한 다음 옵티마이저를 만드세요. 매개변수는 `Trainer`가 모델을 옮기기 전, 생성 시점에 확정됩니다. 분산 학습에서 디바이스가 일치하지 않으면 별다른 알림 없이 잘못된 동작이 발생할 수 있습니다.


```py
import torch
from transformers import Trainer, get_cosine_schedule_with_warmup

optimizer = torch.optim.AdamW(model.parameters(), lr=2e-5)
scheduler = get_cosine_schedule_with_warmup(
    optimizer, num_warmup_steps=500, num_training_steps=10_000
)

trainer = Trainer(
    ...
    optimizers=(optimizer, scheduler),
)
```

미리 만든 인스턴스는 [`create_optimizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer)와 [`create_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_scheduler)를 거치지 않으므로 매개변수 그룹을 직접 지정해야 합니다.

### 옵티마이저와 스케줄러 메서드 재정의하기

완전히 제어하려면 [`create_optimizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer)와 [`create_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_scheduler)를 서브클래싱합니다. 두 메서드 모두 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train) *중에* 실행됩니다.

[`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType)에 없는 [OneCycleLR](https://docs.pytorch.org/docs/stable/generated/torch.optim.lr_scheduler.OneCycleLR.html) 같은 스케줄러를 사용하려면 [`create_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_scheduler)를 재정의합니다.

각 메서드에서 반드시 `self`에 할당하고 그 값을 반환하세요.

```py
import torch
from transformers import Trainer

class MyTrainer(Trainer):

    def create_scheduler(self, num_training_steps, optimizer=None):
        optimizer = optimizer or self.optimizer
        self.lr_scheduler = torch.optim.lr_scheduler.OneCycleLR(
            optimizer,
            max_lr=0.1,
            total_steps=num_training_steps,
        )
        return self.lr_scheduler
```

기본 옵티마이저로 충분하다면 [`create_optimizer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer)를 재정의할 필요가 없습니다. `super()`로 메서드를 확장하는 것이 완전히 대체하는 것보다 쉽습니다. 예를 들어 나머지는 그대로 두고 매개변수 그룹 하나를 추가할 수 있습니다.

```py
class MyTrainer(Trainer):
    def create_optimizer(self, model=None):
        super().create_optimizer(model)  # builds the default two param groups
        # add extra param group
        self.optimizer.add_param_group({
            "params": self.model.classifier.parameters(),
            "lr": self.args.learning_rate * 10,
        })
        return self.optimizer
```
