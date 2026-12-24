<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 최적화

`.optimization` 모듈은 다음을 제공합니다.

- 모델을 파인튜닝하는 데 사용할 수 있는, 가중치 감쇠가 수정된 옵티마이저
- `_LRSchedule`을 상속하는 스케줄 객체 형태의 여러 스케줄
- 여러 배치의 그래디언트를 누적하는 그래디언트 누적 클래스

## AdaFactor


### `transformers.Adafactor` {#transformers.Adafactor}

```python
class transformers.Adafactor(
    params,
    lr=None,
    eps=(1e-30, 0.001),
    clip_threshold=1.0,
    decay_rate=-0.8,
    beta1=None,
    weight_decay=0.0,
    scale_parameter=True,
    relative_step=True,
    warmup_init=False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L1057)

AdaFactor pytorch 구현은 Adam을 그대로 대체해 사용할 수 있습니다. 원본 fairseq 코드: https://github.com/pytorch/fairseq/blob/master/fairseq/optim/adafactor.py

논문: *Adafactor: Adaptive Learning Rates with Sublinear Memory Cost* https://huggingface.co/papers/1804.04235 이 옵티마이저는 `scale_parameter`, `relative_step`, `warmup_init` 옵션에 따라 내부적으로 학습률을 조정합니다. 수동(외부) 학습률 스케줄을 사용하려면 `scale_parameter=False`와 `relative_step=False`로 설정해야 합니다.

**매개변수:**

- **`params`** (`Iterable[nn.parameter.Parameter]`):

    최적화할 매개변수의 이터러블 또는 매개변수 그룹을 정의하는 딕셔너리입니다.

- **`lr`** (`float`, *선택*):

    외부 학습률입니다.

- **`eps`** (`tuple[float, float]`, *선택*, 기본값 `(1e-30, 0.001)`):

    각각 제곱 그래디언트와 매개변수 스케일의 정규화 상수입니다.

- **`clip_threshold`** (`float`, *선택*, 기본값 1.0):

    최종 그래디언트 업데이트의 제곱평균제곱근 임곗값입니다.

- **`decay_rate`** (`float`, *선택*, 기본값 -0.8):

    제곱의 이동 평균을 계산하는 데 사용하는 계수입니다.

- **`beta1`** (`float`, *선택*):

    그래디언트의 이동 평균을 계산하는 데 사용하는 계수입니다.

- **`weight_decay`** (`float`, *선택*, 기본값 0.0):

    가중치 감쇠(L2 페널티)입니다.

- **`scale_parameter`** (`bool`, *선택*, 기본값 `True`):

    True이면 학습률을 제곱평균제곱근으로 스케일링합니다.

- **`relative_step`** (`bool`, *선택*, 기본값 `True`):

    True이면 외부 학습률 대신 시간에 따라 변하는 학습률을 계산합니다.

- **`warmup_init`** (`bool`, *선택*, 기본값 `False`):

    시간에 따라 변하는 학습률 계산은 워밍업 초기화를 사용하는지에 따라 달라집니다.

이 구현은 저정밀도(FP16, bfloat) 값을 처리하지만 철저히 테스트하지는 않았습니다.

권장하는 T5 파인튜닝 설정(https://discuss.huggingface.co/t/t5-finetuning-tips/684/3):

- LR 워밍업이나 clip_threshold 없이 학습하는 것은 권장하지 않습니다.

    - 고정 LR로의 예약된 LR 워밍업을 사용합니다
    - clip_threshold=1.0을 사용합니다(https://huggingface.co/papers/1804.04235)
- 상대 업데이트를 비활성화합니다
- scale_parameter=False를 사용합니다
- 그래디언트 클리핑 같은 추가 옵티마이저 연산은 Adafactor와 함께 사용하지 않아야 합니다

**예제:**

```python
Adafactor(model.parameters(), scale_parameter=False, relative_step=False, warmup_init=False, lr=1e-3)
```

다음 조합이 잘 작동한다는 보고도 있습니다.

```python
Adafactor(model.parameters(), scale_parameter=True, relative_step=True, warmup_init=True, lr=None)
```

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 `lr=None`을 사용할 때는 대개 다음과 같이 `AdafactorSchedule` 스케줄러를 사용해야 합니다.

```python
from transformers.optimization import Adafactor, AdafactorSchedule

optimizer = Adafactor(model.parameters(), scale_parameter=True, relative_step=True, warmup_init=True, lr=None)
lr_scheduler = AdafactorSchedule(optimizer)
trainer = Trainer(..., optimizers=(optimizer, lr_scheduler))
```

**사용법:**

```python
# replace AdamW with Adafactor
optimizer = Adafactor(
    model.parameters(),
    lr=1e-3,
    eps=(1e-30, 1e-3),
    clip_threshold=1.0,
    decay_rate=-0.8,
    beta1=None,
    weight_decay=0.0,
    relative_step=False,
    scale_parameter=False,
    warmup_init=False,
)
```

#### `step` {#transformers.Adafactor.step}

```python
step(closure=None)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L1203)

단일 최적화 스텝을 수행합니다.

**매개변수:**

- **`closure`** (callable, *선택*):

    모델을 다시 평가하고 손실을 반환하는 클로저입니다.


## 스케줄

### SchedulerType


#### `transformers.SchedulerType` {#transformers.SchedulerType}

```python
class transformers.SchedulerType(
    value,
    names=None,
    *,
    module=None,
    qualname=None,
    type=None,
    start=1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_utils.py#L561)

[`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `lr_scheduler_type` 매개변수에 사용할 스케줄러 이름입니다. 기본적으로 "linear"를 사용합니다. 내부적으로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에서 `get_linear_schedule_with_warmup` 스케줄러를 가져옵니다. 스케줄러 유형은 다음과 같습니다.

- "linear" = [`get_linear_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_linear_schedule_with_warmup)
- "cosine" = [`get_cosine_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_schedule_with_warmup)
- "cosine_with_restarts" = [`get_cosine_with_hard_restarts_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_with_hard_restarts_schedule_with_warmup)
- "polynomial" = [`get_polynomial_decay_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_polynomial_decay_schedule_with_warmup)
- "constant" =  [`get_constant_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule)
- "constant_with_warmup" = [`get_constant_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule_with_warmup)
- "inverse_sqrt" = [`get_inverse_sqrt_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_inverse_sqrt_schedule)
- "reduce_lr_on_plateau" = [`get_reduce_on_plateau_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_reduce_on_plateau_schedule)
- "cosine_with_min_lr" = [`get_cosine_with_min_lr_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_with_min_lr_schedule_with_warmup)
- "cosine_warmup_with_min_lr" = [`get_cosine_with_min_lr_schedule_with_warmup_lr_rate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_with_min_lr_schedule_with_warmup_lr_rate)
- "warmup_stable_decay" = [`get_wsd_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_wsd_schedule)
- "greedy" = [`get_greedy_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_greedy_schedule)


### get_scheduler


#### `transformers.get_scheduler` {#transformers.get_scheduler}

```python
transformers.get_scheduler(
    name: str | SchedulerType,
    optimizer: Optimizer,
    num_warmup_steps: int | None = None,
    num_training_steps: int | None = None,
    scheduler_specific_kwargs: dict | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L960)

이름으로 어떤 스케줄러든 가져오는 통합 API입니다.

**매개변수:**

- **`name`** (`str` 또는 `SchedulerType`):

    사용할 스케줄러의 이름입니다.

- **`optimizer`** (`torch.optim.Optimizer`):

    학습 중에 사용할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`, *선택*):

    수행할 워밍업 스텝 수입니다. 모든 스케줄러에 필요한 것은 아니므로 선택적 인수이며, 설정하지 않았는데 스케줄러 유형에 필요하면 함수에서 오류가 발생합니다.

- **`num_training_steps`** (`int``, *선택*):

    수행할 학습 스텝 수입니다. 모든 스케줄러에 필요한 것은 아니므로 선택적 인수이며, 설정하지 않았는데 스케줄러 유형에 필요하면 함수에서 오류가 발생합니다.

- **`scheduler_specific_kwargs`** (`dict`, *선택*):

    재시작이 있는 코사인 같은 스케줄러의 추가 매개변수입니다. 스케줄러 유형과 스케줄러 매개변수가 일치하지 않으면 스케줄러 함수가 TypeError를 발생시킵니다.


### get_constant_schedule


#### `transformers.get_constant_schedule` {#transformers.get_constant_schedule}

```python
transformers.get_constant_schedule(optimizer: Optimizer, last_epoch: int = -1)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L39)

옵티마이저에 설정된 학습률을 사용해 학습률이 일정한 스케줄을 만듭니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


### get_constant_schedule_with_warmup


#### `transformers.get_constant_schedule_with_warmup` {#transformers.get_constant_schedule_with_warmup}

```python
transformers.get_constant_schedule_with_warmup(
    optimizer: Optimizer,
    num_warmup_steps: int,
    last_epoch: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L80)

워밍업 기간 다음에 학습률이 일정한 스케줄을 만듭니다. 워밍업 기간에는 학습률이 0과 옵티마이저에 설정된 초기 lr 사이에서 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/warmup_constant_schedule.png)

### get_cosine_schedule_with_warmup


#### `transformers.get_cosine_schedule_with_warmup` {#transformers.get_cosine_schedule_with_warmup}

```python
transformers.get_cosine_schedule_with_warmup(
    optimizer: Optimizer,
    num_warmup_steps: int,
    num_training_steps: int,
    num_cycles: float = 0.5,
    last_epoch: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L143)

워밍업 기간 후에 코사인 함수의 값을 따라 옵티마이저에 설정된 초기 lr에서 0까지 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0과 옵티마이저에 설정된 초기 lr 사이에서 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`num_cycles`** (`float`, *선택*, 기본값 0.5):

    코사인 스케줄의 파동 수입니다(기본값은 하프 코사인을 따라 최댓값에서 0까지 감소하기만 함).

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/warmup_cosine_schedule.png)

### get_cosine_with_hard_restarts_schedule_with_warmup


#### `transformers.get_cosine_with_hard_restarts_schedule_with_warmup` {#transformers.get_cosine_with_hard_restarts_schedule_with_warmup}

```python
transformers.get_cosine_with_hard_restarts_schedule_with_warmup(
    optimizer: Optimizer,
    num_warmup_steps: int,
    num_training_steps: int,
    num_cycles: int = 1,
    last_epoch: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L188)

워밍업 기간 후에 코사인 함수의 값을 따라 옵티마이저에 설정된 초기 lr에서 0까지 여러 번 하드 재시작하며 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0과 옵티마이저에 설정된 초기 lr 사이에서 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`num_cycles`** (`int`, *선택*, 기본값 1):

    사용할 하드 재시작 횟수입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


### get_cosine_with_min_lr_schedule_with_warmup


#### `transformers.get_cosine_with_min_lr_schedule_with_warmup` {#transformers.get_cosine_with_min_lr_schedule_with_warmup}

```python
transformers.get_cosine_with_min_lr_schedule_with_warmup(
    optimizer: Optimizer,
    num_warmup_steps: int,
    num_training_steps: int,
    num_cycles: float = 0.5,
    last_epoch: int = -1,
    min_lr: float | None = None,
    min_lr_rate: float | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L337)

워밍업 기간 후에 코사인 함수의 값을 따라 옵티마이저에 설정된 초기 lr에서 min_lr까지 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0과 옵티마이저에 설정된 초기 lr 사이에서 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`num_cycles`** (`float`, *선택*, 기본값 0.5):

    코사인 스케줄의 파동 수입니다(기본값은 하프 코사인을 따라 최댓값에서 0까지 감소하기만 함).

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

- **`min_lr`** (`float`, *선택*):

    코사인 스케줄 후에 도달할 최소 학습률입니다.

- **`min_lr_rate`** (`float`, *선택*):

    초기 학습률에 대한 비율로 나타낸 최소 학습률입니다. 설정하면 `min_lr`은 설정하지 않아야 합니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


### get_cosine_with_min_lr_schedule_with_warmup_lr_rate


#### `transformers.get_cosine_with_min_lr_schedule_with_warmup_lr_rate` {#transformers.get_cosine_with_min_lr_schedule_with_warmup_lr_rate}

```python
transformers.get_cosine_with_min_lr_schedule_with_warmup_lr_rate(
    optimizer: Optimizer,
    num_warmup_steps: int,
    num_training_steps: int,
    num_cycles: float = 0.5,
    last_epoch: int = -1,
    min_lr: float | None = None,
    min_lr_rate: float | None = None,
    warmup_lr_rate: float | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L414)

워밍업 기간 후에 코사인 함수의 값을 따라 옵티마이저에 설정된 초기 lr에서 min_lr까지 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0과 옵티마이저에 설정된 초기 lr 사이에서 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`num_cycles`** (`float`, *선택*, 기본값 0.5):

    코사인 스케줄의 파동 수입니다(기본값은 하프 코사인을 따라 최댓값에서 0까지 감소하기만 함).

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

- **`min_lr`** (`float`, *선택*):

    코사인 스케줄 후에 도달할 최소 학습률입니다.

- **`min_lr_rate`** (`float`, *선택*):

    초기 학습률에 대한 비율로 나타낸 최소 학습률입니다. 설정하면 `min_lr`은 설정하지 않아야 합니다.

- **`warmup_lr_rate`** (`float`, *선택*):

    시작 학습률에 대한 비율로 나타낸 최소 학습률입니다. 설정하지 않으면 `warmup_lr_rate`는 float(1/num_warmup_steps)로 처리됩니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/warmup_cosine_hard_restarts_schedule.png)

### GreedyLR


#### `transformers.GreedyLR` {#transformers.GreedyLR}

```python
class transformers.GreedyLR(
    optimizer: Optimizer,
    mode: str = 'min',
    factor: float = 0.95,
    patience: int = 10,
    threshold: float = 1e-06,
    threshold_mode: str = 'abs',
    cooldown: int = 0,
    warmup: int = 0,
    min_lr: float | list[float] = 0.001,
    max_lr: float | list[float] = 1.0,
    eps: float = 1e-08,
    verbose: bool = False,
    smooth: bool = False,
    window_size: int = 50,
    reset_start: int = 500,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L621)

학습 지표에 반응하는 적응형 학습률 스케줄러입니다.

GreedyLR은 학습 성능에 따라 학습률을 동적으로 조정합니다.

- 지표가 꾸준히 개선되면 LR을 높입니다(factor로 나눔)
- 지표가 정체되면 LR을 낮춥니다(factor를 곱함)

미리 정해진 스케줄을 따르는 대신 실제 학습 동역학에 반응한다는 점에서 코사인 어닐링 같은 기존 스케줄러와 다릅니다.

참고 문헌: `GreedyLR: A Novel Adaptive Learning Rate Scheduler <https://arxiv.org/abs/2512.14527>`_

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`mode`** (`str`, *선택*, 기본값 `"min"`):

    'min' 또는 'max' 중 하나입니다. 'min' 모드에서는 지표가 감소를 멈추면, 'max' 모드에서는 증가를 멈추면 LR을 줄입니다.

- **`factor`** (`float`, *선택*, 기본값 0.95):

    학습률을 조정하는 배수입니다. 정체되면 LR에 factor를 곱하고, 개선되면 factor로 나눕니다. 1.0보다 작아야 합니다.

- **`patience`** (`int`, *선택*, 기본값 10):

    학습률을 조정하기 전까지 개선이 없는 에폭 수입니다.

- **`threshold`** (`float`, *선택*, 기본값 1e-06):

    새로운 최적값을 측정하는 임곗값입니다.

- **`threshold_mode`** (`str`, *선택*, 기본값 `"abs"`):

    'rel' 또는 'abs' 중 하나입니다.

- **`cooldown`** (`int`, *선택*, 기본값 0):

    LR을 줄인 뒤 정상 작동을 재개하기 전에 기다릴 에폭 수입니다.

- **`warmup`** (`int`, *선택*, 기본값 0):

    LR을 높인 뒤 정상 작동을 재개하기 전에 기다릴 에폭 수입니다.

- **`min_lr`** (`float` 또는 `list[float]`, *선택*, 기본값 0.001):

    학습률의 하한입니다.

- **`max_lr`** (`float` 또는 `list[float]`, *선택*, 기본값 1.0):

    학습률의 상한입니다.

- **`eps`** (`float`, *선택*, 기본값 1e-08):

    lr에 적용되는 최소 감쇠입니다.

- **`verbose`** (`bool`, *선택*, 기본값 `False`):

    True이면 업데이트마다 stdout에 메시지를 출력합니다.

- **`smooth`** (`bool`, *선택*, 기본값 `False`):

    True이면 지표에 스트리밍 평균 평활화를 적용합니다.

- **`window_size`** (`int`, *선택*, 기본값 50):

    smooth=True일 때 스트리밍 평균의 윈도 크기입니다.

- **`reset_start`** (`int`, *선택*, 기본값 500):

    초기 상태로 재설정하기 전에 min_lr에서 기다릴 스텝 수입니다.

**예제:**

```python
>>> optimizer = torch.optim.SGD(model.parameters(), lr=0.1)
>>> scheduler = GreedyLR(optimizer, mode="min", patience=10)
>>> for epoch in range(100):
...     train(...)
...     val_loss = validate(...)
...     scheduler.step(val_loss)
```

##### `step` {#transformers.GreedyLR.step}

```python
step(metrics: float, epoch: int | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L749)

지정한 지표를 바탕으로 스케줄러 스텝을 수행합니다.

**매개변수:**

- **`metrics`** (`float`):

    LR 조정을 결정하는 데 사용할 지표 값입니다.

- **`epoch`** (`int`, *선택*):

    현재 에폭 번호입니다. None이면 내부 카운터를 사용합니다.

##### `get_last_lr` {#transformers.GreedyLR.get_last_lr}

```python
get_last_lr() -> list[float]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L855)

현재 스케줄러가 마지막으로 계산한 학습률을 반환합니다.

##### `state_dict` {#transformers.GreedyLR.state_dict}

```python
state_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L859)

스케줄러의 상태를 딕셔너리로 반환합니다.

##### `load_state_dict` {#transformers.GreedyLR.load_state_dict}

```python
load_state_dict(state_dict: dict[str, Any]) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L892)

딕셔너리에서 상태를 불러옵니다.


### get_greedy_schedule


#### `transformers.get_greedy_schedule` {#transformers.get_greedy_schedule}

```python
transformers.get_greedy_schedule(optimizer: Optimizer, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L928)

학습 지표에 따라 LR을 조정하는 적응형 학습률 스케줄러를 만듭니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`kwargs`** (`dict`, *선택*):

    스케줄러에 전달되는 추가 매개변수입니다. 사용할 수 있는 매개변수는 [`GreedyLR`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.GreedyLR)을 참고하세요.

**반환값:**

알맞은 스케줄이 적용된 [`GreedyLR`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.GreedyLR).


### get_linear_schedule_with_warmup


#### `transformers.get_linear_schedule_with_warmup` {#transformers.get_linear_schedule_with_warmup}

```python
transformers.get_linear_schedule_with_warmup(
    optimizer,
    num_warmup_steps,
    num_training_steps,
    last_epoch=-1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L107)

워밍업 기간 후에 옵티마이저에 설정된 초기 lr에서 0까지 선형으로 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0에서 옵티마이저에 설정된 초기 lr까지 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


![](https://huggingface.co/datasets/huggingface/documentation-images/resolve/main/warmup_linear_schedule.png)

### get_polynomial_decay_schedule_with_warmup


#### `transformers.get_polynomial_decay_schedule_with_warmup` {#transformers.get_polynomial_decay_schedule_with_warmup}

```python
transformers.get_polynomial_decay_schedule_with_warmup(
    optimizer,
    num_warmup_steps,
    num_training_steps,
    lr_end=1e-07,
    power=1.0,
    last_epoch=-1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L242)

워밍업 기간 후에 옵티마이저에 설정된 초기 lr에서 *lr_end*로 정의한 최종 lr까지 다항식 감쇠로 감소하는 학습률 스케줄을 만듭니다. 워밍업 기간에는 0에서 옵티마이저에 설정된 초기 lr까지 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`):

    총 학습 스텝 수입니다.

- **`lr_end`** (`float`, *선택*, 기본값 1e-7):

    최종 LR입니다.

- **`power`** (`float`, *선택*, 기본값 1.0):

    거듭제곱 계수입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

참고: *power*의 기본값은 fairseq 구현과 마찬가지로 1.0이며, 이는 다시 원래 BERT 구현에 기반합니다. https://github.com/google-research/bert/blob/f39e881b169b9d53bea03d2d341b31707a6c052b/optimization.py#L37

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


### get_inverse_sqrt_schedule


#### `transformers.get_inverse_sqrt_schedule` {#transformers.get_inverse_sqrt_schedule}

```python
transformers.get_inverse_sqrt_schedule(
    optimizer: Optimizer,
    num_warmup_steps: int,
    timescale: int | None = None,
    last_epoch: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L296)

워밍업 기간 후에 옵티마이저에 설정된 초기 lr에서 시작하는 역제곱근 학습률 스케줄을 만듭니다. 워밍업 기간에는 lr이 0에서 옵티마이저에 설정된 초기 lr까지 선형으로 증가합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`timescale`** (`int`, *선택*, 기본값 `num_warmup_steps`):

    시간 척도입니다.

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.


### get_reduce_on_plateau_schedule


#### `transformers.get_reduce_on_plateau_schedule` {#transformers.get_reduce_on_plateau_schedule}

```python
transformers.get_reduce_on_plateau_schedule(optimizer: Optimizer, **kwargs)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L56)

지표가 더 이상 개선되지 않을 때 감소하는, 학습률이 일정한 스케줄을 만듭니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`kwargs`** (`dict`, *선택*):

    스케줄러에 전달할 추가 매개변수입니다. 사용할 수 있는 매개변수는 `torch.optim.lr_scheduler.ReduceLROnPlateau`를 참고하세요.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.ReduceLROnPlateau`.


### get_wsd_schedule


#### `transformers.get_wsd_schedule` {#transformers.get_wsd_schedule}

```python
transformers.get_wsd_schedule(
    optimizer: Optimizer,
    num_warmup_steps: int,
    num_decay_steps: int,
    num_training_steps: int | None = None,
    num_stable_steps: int | None = None,
    warmup_type: str = 'linear',
    decay_type: str = 'cosine',
    min_lr_ratio: float = 0,
    num_cycles: float = 0.5,
    last_epoch: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/optimization.py#L508)

다음 세 단계가 있는 학습률 스케줄을 만듭니다.

1. 워밍업: warmup_type에 따라 초기 학습률의 min_lr_ratio배에서 초기 학습률까지 증가합니다.
2. 안정: 학습률이 일정합니다.
3. 감쇠: decay_type에 따라 초기 학습률에서 초기 학습률의 min_lr_ratio배까지 감소합니다.

**매개변수:**

- **`optimizer`** (`Optimizer`):

    학습률을 스케줄링할 옵티마이저입니다.

- **`num_warmup_steps`** (`int`):

    워밍업 단계의 스텝 수입니다.

- **`num_decay_steps`** (`int`):

    감쇠 단계의 스텝 수입니다.

- **`num_training_steps`** (`int`, *선택*):

    총 학습 스텝 수입니다. 워밍업, 안정, 감쇠 스텝의 합입니다. `num_stable_steps`를 제공하지 않으면 안정 단계는 `num_training_steps - num_warmup_steps - num_decay_steps`가 됩니다.

- **`num_stable_steps`** (`int`, *선택*):

    안정 단계의 스텝 수입니다. `num_warmup_steps + num_stable_steps + num_decay_steps`가 `num_training_steps`와 같도록 하세요. 그렇지 않으면 나머지 스텝은 최소 학습률을 기본값으로 사용합니다.

- **`warmup_type`** (`str`, *선택*, 기본값 "linear"):

    사용할 워밍업의 유형입니다. 'linear', 'cosine' 또는 '1-sqrt'일 수 있습니다.

- **`decay_type`** (`str`, *선택*, 기본값 "cosine"):

    사용할 감쇠의 유형입니다. 'linear', 'cosine' 또는 '1-sqrt'일 수 있습니다.

- **`min_lr_ratio`** (`float`, *선택*, 기본값 0):

    초기 학습률에 대한 비율로 나타낸 최소 학습률입니다.

- **`num_cycles`** (`float`, *선택*, 기본값 0.5):

    코사인 스케줄의 파동 수입니다(기본값은 하프 코사인을 따라 최댓값에서 0까지 감소하기만 함).

- **`last_epoch`** (`int`, *선택*, 기본값 -1):

    학습을 재개할 때 마지막 에폭의 인덱스입니다.

**반환값:**

알맞은 스케줄이 적용된 `torch.optim.lr_scheduler.LambdaLR`.
