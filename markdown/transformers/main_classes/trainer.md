<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 트레이너

[`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 클래스는 PyTorch에서 모든 기능을 갖춘 학습을 위한 API를 제공하며, 여러 GPU/TPU에서의 분산 학습과 [NVIDIA GPU](https://nvidia.github.io/apex/), [AMD GPU](https://rocm.docs.amd.com/en/latest/rocm.html), PyTorch용 [`torch.amp`](https://pytorch.org/docs/stable/amp.html)의 혼합 정밀도를 지원합니다. [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 모델 학습 방식을 사용자 정의하는 폭넓은 옵션을 제공하는 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 클래스와 함께 사용합니다. 이 두 클래스가 함께 완전한 학습 API를 제공합니다.

[`Seq2SeqTrainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Seq2SeqTrainer)와 [`Seq2SeqTrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Seq2SeqTrainingArguments)는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 및 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments) 클래스를 상속하며, 요약이나 번역 같은 시퀀스-투-시퀀스 작업용 모델을 학습하도록 조정되어 있습니다.

!!! warning

    [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer) 클래스는 🤗 Transformers 모델에 최적화되어 있으며 다른 모델과 함께 사용하면 예상치 못한 동작을 할 수 있습니다. 자체 모델과 함께 사용할 때는 다음을 확인하세요.

    - 모델이 항상 튜플 또는 [`ModelOutput`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/output#transformers.utils.ModelOutput)의 서브클래스를 반환해야 합니다
    - `labels` 인수를 제공하면 모델이 손실을 계산할 수 있어야 하며, 해당 손실은 튜플의 첫 번째 요소로 반환되어야 합니다
        (모델이 튜플을 반환하는 경우)
    - 모델이 여러 레이블 인수를 받을 수 있지만([`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 `label_names`를 사용해 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 이름을 알려 주세요) 어느 것도 이름이 `"label"`이어서는 안 됩니다


## Trainer

### `transformers.Trainer` {#transformers.Trainer}

```python
class transformers.Trainer(
    model: PreTrainedModel | nn.Module | None = None,
    args: TrainingArguments | None = None,
    data_collator: DataCollator | None = None,
    train_dataset: 'Dataset | IterableDataset | datasets.Dataset | None' = None,
    eval_dataset: 'Dataset | dict[str, Dataset] | datasets.Dataset | None' = None,
    processing_class: PreTrainedTokenizerBase | BaseImageProcessor | FeatureExtractionMixin | ProcessorMixin | None = None,
    model_init: Callable[..., PreTrainedModel] | None = None,
    compute_loss_func: Callable | None = None,
    compute_metrics: Callable[[EvalPrediction], dict] | None = None,
    callbacks: list[TrainerCallback] | None = None,
    optimizers: tuple[torch.optim.Optimizer | None, torch.optim.lr_scheduler.LambdaLR | None] = (None, None),
    optimizer_cls_and_kwargs: tuple[type[torch.optim.Optimizer], dict[str, Any]] | None = None,
    preprocess_logits_for_metrics: Callable[[torch.Tensor, torch.Tensor], torch.Tensor] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L260)

Trainer는 🤗 Transformers에 최적화된, 간단하지만 모든 기능을 갖춘 PyTorch용 학습 및 평가 루프입니다.

**매개변수:**

- **`model`** ([`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel) 또는 `torch.nn.Module`, *선택*):

    학습, 평가 또는 예측에 사용할 모델입니다. 제공하지 않으면 `model_init`을 전달해야 합니다.

    !!! tip

        [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)는 라이브러리가 제공하는 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)과 함께 작동하도록 최적화되어 있습니다. 🤗 Transformers 모델과 같은 방식으로 작동하기만 하면 `torch.nn.Module`로 정의한 자체 모델도 사용할 수 있습니다.


- **`args`** ([`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments), *선택*):

    학습을 위해 조정할 인수입니다. 제공하지 않으면 `output_dir`이 현재 디렉터리의 *tmp_trainer*라는 디렉터리로 설정된 [`TrainingArguments`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.TrainingArguments)의 기본 인스턴스를 사용합니다.

- **`data_collator`** (`DataCollator`, *선택*):

    `train_dataset` 또는 `eval_dataset`의 요소 리스트로 배치를 구성하는 데 사용할 함수입니다. `processing_class`를 제공하지 않으면 기본값은 [`default_data_collator`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.default_data_collator)이고, 그렇지 않고 processing_class가 특징 추출기 또는 토크나이저이면 [`DataCollatorWithPadding`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/data_collator#transformers.data.data_collator.DataCollatorWithPadding)의 인스턴스입니다.

- **`train_dataset`** (`torch.utils.data.Dataset` | `torch.utils.data.IterableDataset` | `datasets.Dataset`, *선택*):

    학습에 사용할 데이터셋입니다. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다.

    무작위화가 있는 `torch.utils.data.IterableDataset`이고 분산 방식으로 학습하는 경우, 이터러블 데이터셋은 모든 프로세스에서 동일해야 하는 무작위화를 위해 `torch.Generator`인 내부 어트리뷰트 `generator`를 사용하거나(Trainer가 에폭마다 이 `generator`의 시드를 직접 설정함), 사용하는 RNG의 시드를 내부적으로 설정하는 `set_epoch()` 메서드가 있어야 합니다.

    데이터셋이 `__len__`을 구현하지 않으면(예: 스트리밍 `IterableDataset`) 총 학습 스텝 수를 추론할 수 없으므로 `max_steps`를 설정해야 합니다.

- **`eval_dataset`** (`torch.utils.data.Dataset` | dict[str, `torch.utils.data.Dataset`] | `datasets.Dataset`, *선택*):

    평가에 사용할 데이터셋입니다. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. 딕셔너리이면 지표 이름 앞에 딕셔너리 키를 붙여 각 데이터셋에서 평가합니다.

- **`processing_class`** (`PreTrainedTokenizerBase` 또는 `BaseImageProcessor` 또는 `FeatureExtractionMixin` 또는 `ProcessorMixin`, *선택*):

    데이터를 처리하는 데 사용하는 처리 클래스입니다. 제공하면 모델의 입력을 자동으로 처리하는 데 사용하며, 중단된 학습을 다시 실행하거나 파인튜닝된 모델을 재사용하기 쉽도록 모델과 함께 저장됩니다.

- **`model_init`** (`Callable[[], PreTrainedModel]`, *선택*):

    사용할 모델을 인스턴스화하는 함수입니다. 제공하면 [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train)을 호출할 때마다 이 함수가 제공하는 모델의 새 인스턴스에서 시작합니다.

    이 함수는 인수가 없거나, optuna/Ray Tune 시행 객체를 담은 단일 인수를 가질 수 있습니다. 후자의 경우 하이퍼파라미터(레이어 수, 내부 레이어의 크기, 드롭아웃 확률 등)에 따라 다른 아키텍처를 선택할 수 있습니다.

- **`compute_loss_func`** (`Callable`, *선택*):

    모델의 원시 출력, 레이블, 누적된 전체 배치의 항목 수(batch_size * gradient_accumulation_steps)를 받아 손실을 반환하는 함수입니다. 예로 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 사용하는 기본 [손실 함수](https://github.com/huggingface/transformers/blob/052e652d6d53c2b26ffde87e039b723949a53493/src/transformers/trainer.py#L3618)를 참고하세요.

- **`compute_metrics`** (`Callable[[EvalPrediction], Dict]`, *선택*):

    평가할 때 지표를 계산하는 데 사용할 함수입니다. [`EvalPrediction`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.EvalPrediction)을 받아 문자열에서 지표 값으로의 딕셔너리를 반환해야 합니다. *참고* `batch_eval_metrics`를 `True`로 설정한 TrainingArgs를 전달하면 compute_metrics 함수는 불리언 `compute_result` 인수를 받아야 합니다. 이 인수는 마지막 평가 배치 후에 전달되어, 함수가 배치 수준 통계를 누적하는 대신 전역 요약 통계를 계산해 반환해야 함을 알립니다.

- **`callbacks`** ([`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)의 리스트, *선택*):

    학습 루프를 사용자 정의하는 콜백의 리스트입니다. [여기](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback)에서 자세히 설명하는 기본 콜백 리스트에 추가됩니다.

    사용되는 기본 콜백 중 하나를 제거하려면 [`Trainer.remove_callback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.remove_callback) 메서드를 사용하세요.

- **`optimizers`** (`tuple[torch.optim.Optimizer, torch.optim.lr_scheduler.LambdaLR]`, *선택*, 기본값 `(None, None)`):

    사용할 옵티마이저와 스케줄러를 담은 튜플입니다. 기본값은 모델에 대한 `AdamW` 인스턴스와, `args`로 제어되는 [`get_linear_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_linear_schedule_with_warmup)이 제공하는 스케줄러입니다.

- **`optimizer_cls_and_kwargs`** (`tuple[Type[torch.optim.Optimizer], dict[str, Any]]`, *선택*):

    사용할 옵티마이저 클래스와 키워드 인수를 담은 튜플입니다. `args`의 `optim`과 `optim_args`를 재정의합니다. `optimizers` 인수와 함께 사용할 수 없습니다.

    `optimizers`와 달리 이 인수를 사용하면 Trainer를 초기화하기 전에 모델 매개변수를 올바른 장치에 배치할 필요가 없습니다.

- **`preprocess_logits_for_metrics`** (`Callable[[torch.Tensor, torch.Tensor], torch.Tensor]`, *선택*):

    각 평가 스텝에서 로짓을 캐시하기 직전에 전처리하는 함수입니다. 로짓과 레이블이라는 두 텐서를 받아 원하는 대로 처리한 로짓을 반환해야 합니다. 이 함수가 수정한 내용은 `compute_metrics`가 받는 예측에 반영됩니다.

    데이터셋에 레이블이 없으면 레이블(두 번째 매개변수)은 `None`이 됩니다.

중요한 어트리뷰트:

- **model** -- 항상 핵심 모델을 가리킵니다. transformers 모델을 사용하면 [`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)의
    서브클래스가 됩니다.
- **model_wrapped** -- 하나 이상의 다른 모듈이 원래 모델을 감싸는 경우 항상 가장 바깥쪽 모델을 가리킵니다. 순전파에
    사용해야 하는 모델입니다. 예를 들어 `DeepSpeed`에서는 내부 모델이 `DeepSpeed`로 감싸지고 다시
    `torch.nn.DistributedDataParallel`로 감싸집니다. 내부 모델이 감싸지지 않았으면 `self.model_wrapped`는 `self.model`과
    같습니다.
- **is_model_parallel** -- 모델이 모델 병렬 모드로 전환되었는지 여부입니다(데이터 병렬화와 다르며, 모델 레이어 일부가
    서로 다른 GPU에 나뉘어 있다는 뜻).
- **place_model_on_device** -- 모델을 장치에 자동으로 배치할지 여부입니다. 모델 병렬, DeepSpeed, FSDP, 전체 fp16/bf16
    평가 또는 SageMaker MP가 활성화되지 않은 한 기본값은 `True`입니다. `TrainingArguments`를 서브클래싱하고
    `place_model_on_device` 프로퍼티를 재정의해 바꿀 수 있습니다.
- **is_in_train** -- 모델이 현재 `train`을 실행 중인지 여부입니다(예: `train` 중에 `evaluate`를 호출한 경우)
- **loss_is_scaled_for_ga** -- `compute_loss`가 반환한 손실이 그래디언트 누적에 맞게 이미 스케일링되었는지 여부입니다.
    `True`: `training_step`이 그대로 사용합니다. `False`: `training_step`이 그래디언트 누적 스텝 수로 나눕니다.
    `None`(기본값): 손실이 `num_items_in_batch`로 정규화된 경우, 즉 모델이 손실 kwargs를 받거나 `compute_loss_func`를
    전달한 경우 스케일링된 것으로 간주합니다. 자체 손실을 계산하는 서브클래스는 이를 설정해야 합니다.

#### `create_accelerator_and_postprocess` {#transformers.Trainer.create_accelerator_and_postprocess}

```python
create_accelerator_and_postprocess() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L806)

accelerator를 생성하고 생성 후 설정(FSDP, DeepSpeed 등)을 수행합니다.

#### `get_train_dataloader` {#transformers.Trainer.get_train_dataloader}

```python
get_train_dataloader() -> DataLoader
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L916)

학습 `DataLoader`를 반환합니다.

`train_dataset`이 `__len__`을 구현하지 않으면 샘플러를 사용하지 않고, 그렇지 않으면 무작위 샘플러(필요한 경우 분산 학습에 맞게 조정됨)를 사용합니다.

사용자 정의 동작을 넣으려면 이 메서드를 서브클래싱하고 재정의하세요.

#### `get_resumed_dataloader` {#transformers.Trainer.get_resumed_dataloader}

```python
get_resumed_dataloader(dataloader: DataLoader, num_batches: int) -> DataLoader
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L936)

에폭 중간의 체크포인트에서 재개할 때 처음 `num_batches`개의 배치를 건너뛰는 데이터로더를 반환합니다.

기본적으로 accelerate의 `skip_first_batches`를 사용합니다. 동작을 사용자 정의하려면, 예를 들어 이 방식으로 건너뛸 수 없는 상태 저장 또는 스트리밍 데이터로더의 경우 이 메서드를 서브클래싱하고 재정의하세요.

**매개변수:**

- **`dataloader`** (`torch.utils.data.DataLoader`):

    배치를 건너뛸 학습 데이터로더입니다.

- **`num_batches`** (`int`):

    건너뛸 배치의 수입니다.

#### `get_eval_dataloader` {#transformers.Trainer.get_eval_dataloader}

```python
get_eval_dataloader(eval_dataset: str | Dataset | None = None) -> DataLoader
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L951)

평가 `DataLoader`를 반환합니다.

사용자 정의 동작을 넣으려면 이 메서드를 서브클래싱하고 재정의하세요.

**매개변수:**

- **`eval_dataset`** (`str` 또는 `torch.utils.data.Dataset`, *선택*):

    `str`이면 `self.eval_dataset[eval_dataset]`을 평가 데이터셋으로 사용합니다. `Dataset`이면 `self.eval_dataset`을 재정의합니다. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다.

#### `get_test_dataloader` {#transformers.Trainer.get_test_dataloader}

```python
get_test_dataloader(test_dataset: Dataset) -> DataLoader
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L990)

테스트 `DataLoader`를 반환합니다.

사용자 정의 동작을 넣으려면 이 메서드를 서브클래싱하고 재정의하세요.

**매개변수:**

- **`test_dataset`** (`torch.utils.data.Dataset`, *선택*):

    사용할 테스트 데이터셋입니다. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다.

#### `num_examples` {#transformers.Trainer.num_examples}

```python
num_examples(dataloader: DataLoader) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1008)

데이터셋에 접근해 `DataLoader`의 샘플 수를 가져오는 도우미입니다. dataloader.dataset이 없거나 길이가 없으면 최대한 추정합니다.

#### `create_optimizer_and_scheduler` {#transformers.Trainer.create_optimizer_and_scheduler}

```python
create_optimizer_and_scheduler(num_training_steps: int) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1263)

옵티마이저와 학습률 스케줄러를 설정합니다.

잘 작동하는 합리적인 기본값을 제공합니다. 다른 것을 사용하려면 Trainer의 init에서 `optimizers`로 튜플을 전달하거나, 서브클래스에서 이 메서드(또는 `create_optimizer` 및/또는 `create_scheduler`)를 재정의할 수 있습니다.

#### `create_optimizer` {#transformers.Trainer.create_optimizer}

```python
create_optimizer(model=None) -> torch.optim.Optimizer
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1274)

옵티마이저를 설정합니다.

잘 작동하는 합리적인 기본값을 제공합니다. 다른 것을 사용하려면 Trainer의 init에서 `optimizers`로 튜플을 전달하거나, 서브클래스에서 이 메서드를 재정의할 수 있습니다.

**반환값:** `torch.optim.Optimizer`

옵티마이저 인스턴스.

#### `create_scheduler` {#transformers.Trainer.create_scheduler}

```python
create_scheduler(
    num_training_steps: int,
    optimizer: torch.optim.Optimizer | None = None,
) -> torch.optim.lr_scheduler.LRScheduler
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1362)

스케줄러를 설정합니다. 이 메서드를 호출하기 전에 트레이너의 옵티마이저가 설정되어 있거나 인수로 전달되어야 합니다.

**매개변수:**

- **`num_training_steps`** (int):

    수행할 학습 스텝 수입니다.

**반환값:** `torch.optim.lr_scheduler.LRScheduler`

학습률 스케줄러 인스턴스.

#### `get_optimizer_cls_and_kwargs` {#transformers.Trainer.get_optimizer_cls_and_kwargs}

```python
get_optimizer_cls_and_kwargs(
    args: TrainingArguments,
    model: PreTrainedModel | None = None,
) -> tuple[Any, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1393)

학습 인수를 바탕으로 옵티마이저 클래스와 옵티마이저 매개변수를 반환합니다.

**매개변수:**

- **`args`** (`transformers.training_args.TrainingArguments`):

    학습 세션의 학습 인수입니다.

- **`model`** (`PreTrainedModel`, *선택*):

    학습 중인 모델입니다. 일부 옵티마이저(GaLore, Apollo, LOMO)에 필요합니다.

**반환값:**

옵티마이저 클래스와 옵티마이저 키워드 인수 딕셔너리를 담은 튜플.

#### `get_decay_parameter_names` {#transformers.Trainer.get_decay_parameter_names}

```python
get_decay_parameter_names(model: nn.Module) -> list[str]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1423)

가중치 감쇠를 적용할 모든 매개변수 이름을 가져옵니다.

이 함수는 두 가지 방법으로 매개변수를 걸러냅니다.

1. 레이어 유형 기준(ALL_LAYERNORM_LAYERS에 지정된 레이어의 인스턴스)
2. 매개변수 이름 패턴 기준('bias' 또는 'norm'의 변형 포함)

#### `train` {#transformers.Trainer.train}

```python
train(
    resume_from_checkpoint: str | bool | None = None,
    trial: 'optuna.Trial | dict[str, Any] | None' = None,
    ignore_keys_for_eval: list[str] | None = None,
) -> TrainOutput
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L1465)

주요 학습 진입점입니다.

**매개변수:**

- **`resume_from_checkpoint`** (`str` 또는 `bool`, *선택*):

    `str`이면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 이전 인스턴스가 저장한 체크포인트의 로컬 경로입니다. `bool`이고 `True`이면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)의 이전 인스턴스가 *args.output_dir*에 저장한 마지막 체크포인트를 불러옵니다. 값이 있으면 여기에서 불러온 모델/옵티마이저/스케줄러 상태에서 학습을 재개합니다.

- **`trial`** (`optuna.Trial` 또는 `dict[str, Any]`, *선택*):

    하이퍼파라미터 탐색을 위한 시행 또는 하이퍼파라미터 딕셔너리입니다. ignore_keys_for_eval (`list[str]`, *선택*) 학습 중 평가를 위해 예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

**반환값:** `TrainOutput`

전역 스텝 수, 학습 손실, 지표를 담은 객체.

#### `training_step` {#transformers.Trainer.training_step}

```python
training_step(
    model: nn.Module,
    inputs: dict[str, torch.Tensor | Any],
    num_items_in_batch: torch.Tensor | int | None = None,
) -> torch.Tensor
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2092)

입력 배치에 대해 학습 스텝을 수행합니다.

사용자 정의 동작을 넣으려면 서브클래싱하고 재정의하세요.

**매개변수:**

- **`model`** (`nn.Module`):

    학습할 모델입니다.

- **`inputs`** (`dict[str, torch.Tensor | Any]`):

    모델의 입력과 목표입니다.

    딕셔너리는 모델에 공급되기 전에 언패킹됩니다. 대부분의 모델은 `labels` 인수로 목표를 받습니다. 허용되는 모든 인수는 모델의 문서를 확인하세요.

**반환값:** `torch.Tensor`

이 배치에 대한 학습 손실이 담긴 텐서.

#### `compute_loss` {#transformers.Trainer.compute_loss}

```python
compute_loss(
    model: nn.Module,
    inputs: dict[str, torch.Tensor | Any],
    return_outputs: bool = False,
    num_items_in_batch: torch.Tensor | int | None = None,
) -> torch.Tensor | tuple[torch.Tensor, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2171)

Trainer가 손실을 계산하는 방법입니다. 기본적으로 모든 모델은 첫 번째 요소로 손실을 반환합니다.

**매개변수:**

- **`model`** (`nn.Module`):

    손실을 계산할 모델입니다.

- **`inputs`** (`dict[str, torch.Tensor | Any]`):

    모델의 입력 데이터입니다.

- **`return_outputs`** (`bool`, *선택*, 기본값 `False`):

    손실과 함께 모델 출력을 반환할지 여부입니다.

- **`num_items_in_batch`** (Optional[torch.Tensor], *선택*):

    배치의 항목 수입니다. 전달하지 않으면 기본 배치 크기 축소 로직으로 손실을 계산합니다.

**반환값:**

모델의 손실. return_outputs를 True로 설정했으면 출력도 함께 반환합니다.

사용자 정의 동작이 필요하면 서브클래싱하고 재정의하세요. 자체 손실을 계산하는 경우 `loss_is_scaled_for_ga`를 설정해 그래디언트 누적에 맞게 이미 스케일링되었는지 알려 주세요. 배치별 평균이면 `False`(그러면 Trainer가 그래디언트 누적 스텝 수로 나눔), 누적된 전체 배치에 대해 이미 정규화했으면 `True`입니다.

#### `compute_loss_context_manager` {#transformers.Trainer.compute_loss_context_manager}

```python
compute_loss_context_manager() -> contextlib.ExitStack
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2260)

컨텍스트 관리자를 묶는 도우미 래퍼입니다.

#### `autocast_smart_context_manager` {#transformers.Trainer.autocast_smart_context_manager}

```python
autocast_smart_context_manager(
    cache_enabled: bool | None = True,
) -> contextlib.AbstractContextManager
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2272)

상황에 따라 원하는 인수를 제공하면서 `autocast`에 알맞은 컨텍스트 관리자를 생성하는 도우미 래퍼입니다. autocast는 accelerate에 의존하므로 여기에서는 아무 작업도 하지 않습니다.

#### `get_batch_samples` {#transformers.Trainer.get_batch_samples}

```python
get_batch_samples(
    epoch_iterator: Iterator,
    num_batches: int,
    device: torch.device,
) -> tuple[list, torch.Tensor | int | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2330)

에폭 이터레이터에서 지정한 수의 배치를 수집하고, 선택적으로 손실을 올바르게 스케일링하기 위해 배치의 항목 수를 셉니다.

#### `set_initial_training_values` {#transformers.Trainer.set_initial_training_values}

```python
set_initial_training_values(
    args: TrainingArguments,
    dataloader: DataLoader,
) -> tuple[int, int, int, int, int, int | None, int]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2536)

다음 값을 계산해 반환합니다.

- `num_train_epochs`
- `num_update_steps_per_epoch`
- `num_examples`
- `num_train_samples`
- `total_train_batch_size`
- `steps_in_epoch`(에폭당 총 배치 수)
- `max_steps`

#### `get_total_train_batch_size` {#transformers.Trainer.get_total_train_batch_size}

```python
get_total_train_batch_size(args: TrainingArguments) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2606)

총 배치 크기(micro_batch * grad_accum * dp_world_size)를 계산합니다.

TP, CP, SP의 모든 병렬화 차원을 고려합니다.

공식: dp_world_size = world_size // (tp_size * cp_size * sp_size)

여기서:

- TP(텐서 병렬화): 모델 레이어를 여러 GPU에 분할
- CP(컨텍스트 병렬화): Ring Attention으로 시퀀스를 분할(FSDP2)
- SP(시퀀스 병렬화): ALST/Ulysses로 시퀀스를 분할(DeepSpeed)

모든 차원은 별개이며 곱해집니다: world_size = dp_size * tp_size * cp_size * sp_size

#### `get_sp_size` {#transformers.Trainer.get_sp_size}

```python
get_sp_size() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2624)

시퀀스 병렬 크기를 가져옵니다.

#### `get_cp_size` {#transformers.Trainer.get_cp_size}

```python
get_cp_size() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2632)

컨텍스트 병렬 크기를 가져옵니다.

#### `get_tp_size` {#transformers.Trainer.get_tp_size}

```python
get_tp_size() -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2640)

모델 또는 DeepSpeed 설정에서 텐서 병렬 크기를 가져옵니다.

#### `evaluate` {#transformers.Trainer.evaluate}

```python
evaluate(
    eval_dataset: Dataset | dict[str, Dataset] | None = None,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'eval',
) -> dict[str, float]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2853)

평가를 실행하고 지표를 반환합니다.

지표는 작업에 따라 달라지므로 지표를 계산하는 메서드는 호출하는 스크립트가 제공해야 합니다(init의 `compute_metrics` 인수로 전달).

이 메서드를 서브클래싱하고 재정의해 사용자 정의 동작을 넣을 수도 있습니다.

**매개변수:**

- **`eval_dataset`** (`Dataset` | dict[str, `Dataset`], *선택*):

    `self.eval_dataset`을 재정의하려면 데이터셋을 전달하세요. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. 딕셔너리이면 지표 이름 앞에 딕셔너리 키를 붙여 각 데이터셋에서 평가합니다.

    !!! tip

        데이터셋 이름을 키로, 데이터셋을 값으로 하는 딕셔너리를 전달하면 evaluate는 각 데이터셋에서 별도로 평가를 실행합니다. 학습이 다른 데이터셋에 어떤 영향을 주는지 모니터링하거나 더 세분화된 평가를 얻는 데 유용합니다. `load_best_model_at_end`와 함께 사용할 때는 `metric_for_best_model`이 정확히 하나의 데이터셋을 참조하는지 확인하세요. 예를 들어 두 데이터셋 `data1`과 `data2`에 대해 `{"data1": data1, "data2": data2}`를 전달하면, `data1`의 손실을 사용하려면 `metric_for_best_model="eval_data1_loss"`를, `data2`의 손실을 사용하려면 `metric_for_best_model="eval_data2_loss"`를 지정할 수 있습니다.


- **`ignore_keys`** (`list[str]`, *선택*):

    예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

- **`metric_key_prefix`** (`str`, *선택*, 기본값 `"eval"`):

    지표 키의 접두사로 사용할 선택적 접두사입니다. 예를 들어 접두사가 "eval"(기본값)이면 지표 "bleu"의 이름은 "eval_bleu"가 됩니다.

**반환값:**

평가 손실과 예측에서 계산한 지표(있는 경우)를 담은 딕셔너리. 학습 상태에서 가져온 에폭 번호도 딕셔너리에 포함됩니다.

#### `evaluation_loop` {#transformers.Trainer.evaluation_loop}

```python
evaluation_loop(
    dataloader: DataLoader,
    description: str,
    prediction_loss_only: bool | None = None,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'eval',
) -> EvalLoopOutput
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L2952)

`Trainer.evaluate()`와 `Trainer.predict()`가 공유하는 예측/평가 루프입니다.

레이블이 있든 없든 작동합니다.

#### `end` {#transformers.Trainer.end}

```python
end()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L3161)

추적기를 마무리하고 분산 프로세스 그룹을 제거합니다.

다른 프로세스가 필요한 모든 작업이 끝난 뒤 스크립트의 맨 끝에서 한 번 호출하세요. [`train`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.train), [`evaluate`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.evaluate), [`predict`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.predict), [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model), [`push_to_hub`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.push_to_hub)는 모두 프로세스 간에 통신하므로 그룹이 사라지면 실패합니다.

**예제:**

```python
trainer.train()
trainer.evaluate()
trainer.push_to_hub()
trainer.end()
```

#### `predict` {#transformers.Trainer.predict}

```python
predict(
    test_dataset: Dataset,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'test',
) -> PredictionOutput
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L3180)

예측을 실행하고 예측과 지표(있는 경우)를 반환합니다.

데이터셋과 사용 사례에 따라 테스트 데이터셋에 레이블이 있을 수 있습니다. 이 경우 이 메서드는 `evaluate()`처럼 지표도 반환합니다.

**매개변수:**

- **`test_dataset`** (`Dataset`):

    예측을 실행할 데이터셋입니다. `datasets.Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다.

- **`ignore_keys`** (`list[str]`, *선택*):

    예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

- **`metric_key_prefix`** (`str`, *선택*, 기본값 `"test"`):

    지표 키의 접두사로 사용할 선택적 접두사입니다. 예를 들어 접두사가 "test"(기본값)이면 지표 "bleu"의 이름은 "test_bleu"가 됩니다.

!!! tip

    예측이나 레이블의 시퀀스 길이가 서로 다르면(예: 토큰 분류 작업에서 동적 패딩을 수행하는 경우) 하나의 배열로 연결할 수 있도록 예측을 (오른쪽에) 패딩합니다. 패딩 인덱스는 -100입니다.


**반환값:**

*NamedTuple* 다음 키가 있는 네임드튜플:

- predictions (`np.ndarray`): `test_dataset`에 대한 예측입니다.
- label_ids (`np.ndarray`, *선택*): 레이블입니다(데이터셋에 있는 경우).
- metrics (`dict[str, float]`, *선택*): 지표의 딕셔너리입니다(데이터셋에 레이블이 있는 경우).

#### `prediction_step` {#transformers.Trainer.prediction_step}

```python
prediction_step(
    model: nn.Module,
    inputs: dict[str, torch.Tensor | Any],
    prediction_loss_only: bool,
    ignore_keys: list[str] | None = None,
) -> tuple[torch.Tensor | None, torch.Tensor | None, torch.Tensor | None]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L3241)

`inputs`를 사용해 `model`에서 평가 스텝을 수행합니다.

사용자 정의 동작을 넣으려면 서브클래싱하고 재정의하세요.

**매개변수:**

- **`model`** (`nn.Module`):

    평가할 모델입니다.

- **`inputs`** (`dict[str, torch.Tensor | Any]`):

    모델의 입력과 목표입니다.

    딕셔너리는 모델에 공급되기 전에 언패킹됩니다. 대부분의 모델은 `labels` 인수로 목표를 받습니다. 허용되는 모든 인수는 모델의 문서를 확인하세요.

- **`prediction_loss_only`** (`bool`):

    손실만 반환할지 여부입니다.

- **`ignore_keys`** (`list[str]`, *선택*):

    예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

**반환값:**

tuple[Optional[torch.Tensor], Optional[torch.Tensor], Optional[torch.Tensor]]: 손실, 로짓, 레이블을 담은 튜플(각각 선택 사항).

#### `save_model` {#transformers.Trainer.save_model}

```python
save_model(output_dir: str | None = None, _internal_call: bool = False) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4133)

`from_pretrained()`로 다시 불러올 수 있도록 모델을 저장합니다.

메인 프로세스에서만 저장합니다.

#### `log` {#transformers.Trainer.log}

```python
log(logs: dict[str, float], start_time: float | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4237)

학습을 지켜보는 여러 객체에 `logs`를 로깅합니다.

사용자 정의 동작을 넣으려면 이 메서드를 서브클래싱하고 재정의하세요.

**매개변수:**

- **`logs`** (`dict[str, float]`):

    로깅할 값입니다.

- **`start_time`** (`Optional[float]`):

    학습의 시작 시점입니다.

#### `store_flos` {#transformers.Trainer.store_flos}

```python
store_flos() -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4261)

모델에 들어간 부동소수점 연산 수를 저장합니다.

#### `floating_point_ops` {#transformers.Trainer.floating_point_ops}

```python
floating_point_ops(inputs: dict[str, torch.Tensor | Any]) -> int
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4272)

[`PreTrainedModel`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/model#transformers.PreTrainedModel)을 상속하는 모델의 경우 해당 메서드를 사용해 모든 역전파 + 순전파의 부동소수점 연산 수를 계산합니다. 다른 모델을 사용하는 경우 모델에 이러한 메서드를 구현하거나 이 메서드를 서브클래싱하고 재정의하세요.

**매개변수:**

- **`inputs`** (`dict[str, torch.Tensor | Any]`):

    모델의 입력과 목표입니다.

**반환값:** `int`

부동소수점 연산 수.

#### `init_hf_repo` {#transformers.Trainer.init_hf_repo}

```python
init_hf_repo(token: str | None = None, private: bool | None = None) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4293)

`self.args.hub_model_id`에 git 저장소를 초기화합니다.

**매개변수:**

- **`token`** (`str`, *선택*):

    쓰기 권한이 있는 토큰입니다. 기본값은 `self.args.hub_token`입니다.

- **`private`** (`bool`, *선택*):

    저장소를 생성할 때 비공개로 만들지 여부입니다. 기본값은 `self.args.hub_private_repo`입니다. 저장소가 이미 있으면 효과가 없습니다.

#### `create_model_card` {#transformers.Trainer.create_model_card}

```python
create_model_card(
    language: str | None = None,
    license: str | None = None,
    tags: str | list[str] | None = None,
    model_name: str | None = None,
    finetuned_from: str | None = None,
    tasks: str | list[str] | None = None,
    dataset_tags: str | list[str] | None = None,
    dataset: str | list[str] | None = None,
    dataset_args: str | list[str] | None = None,
) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4319)

`Trainer`가 사용할 수 있는 정보로 모델 카드 초안을 생성합니다.

**매개변수:**

- **`language`** (`str`, *선택*):

    모델의 언어입니다(해당하는 경우).

- **`license`** (`str`, *선택*):

    모델의 라이선스입니다. `Trainer`에 제공한 원래 모델이 허브의 저장소에서 온 경우, 기본값은 사용한 사전 학습된 모델의 라이선스입니다.

- **`tags`** (`str` 또는 `list[str]`, *선택*):

    모델 카드의 메타데이터에 포함할 태그입니다.

- **`model_name`** (`str`, *선택*):

    모델의 이름입니다.

- **`finetuned_from`** (`str`, *선택*):

    이 모델을 파인튜닝하는 데 사용한 모델의 이름입니다(해당하는 경우). 기본값은 `Trainer`에 제공한 원래 모델의 저장소 이름입니다(허브에서 온 경우).

- **`tasks`** (`str` 또는 `list[str]`, *선택*):

    모델 카드의 메타데이터에 포함할 하나 이상의 작업 식별자입니다.

- **`dataset_tags`** (`str` 또는 `list[str]`, *선택*):

    모델 카드의 메타데이터에 포함할 하나 이상의 데이터셋 태그입니다.

- **`dataset`** (`str` 또는 `list[str]`, *선택*):

    모델 카드의 메타데이터에 포함할 하나 이상의 데이터셋 식별자입니다.

- **`dataset_args`** (`str` 또는 `list[str]`, *선택*):

    모델 카드의 메타데이터에 포함할 하나 이상의 데이터셋 인수입니다.

#### `push_to_hub` {#transformers.Trainer.push_to_hub}

```python
push_to_hub(
    commit_message: str | None = 'End of training',
    blocking: bool = True,
    token: str | None = None,
    revision: str | None = None,
    private: bool | None = None,
    **kwargs,
) -> CommitInfo
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4393)

`self.model`과 `self.processing_class`를 🤗 모델 허브의 `self.args.hub_model_id` 저장소에 업로드합니다.

**매개변수:**

- **`commit_message`** (`str`, *선택*, 기본값 `"End of training"`):

    푸시할 때 사용할 커밋 메시지입니다.

- **`blocking`** (`bool`, *선택*, 기본값 `True`):

    `git push`가 끝났을 때만 함수가 반환되어야 하는지 여부입니다.

- **`token`** (`str`, *선택*, 기본값 `None`):

    Trainer의 원래 인수를 덮어쓸, 쓰기 권한이 있는 토큰입니다.

- **`revision`** (`str`, *선택*):

    커밋할 기준 git 리비전입니다. 기본값은 "main" 브랜치의 헤드입니다.

- **`private`** (`bool`, *선택*):

    저장소를 생성할 때 비공개로 만들지 여부입니다. 기본값은 `args.hub_private_repo`입니다. 저장소가 이미 있으면 효과가 없습니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    [`create_model_card`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_model_card)에 전달되는 추가 키워드 인수입니다.

**반환값:**

`blocking=False`이면 모델을 푸시한 저장소의 URL, `blocking=True`이면 커밋 진행 상황을 추적하는 `Future` 객체.

#### `hyperparameter_search` {#transformers.Trainer.hyperparameter_search}

```python
hyperparameter_search(
    hp_space: Callable[['optuna.Trial'], dict[str, float]] | None = None,
    compute_objective: Callable[[dict[str, float]], float] | None = None,
    n_trials: int = 20,
    direction: str | list[str] = 'minimize',
    backend: str | HPSearchBackend | None = None,
    hp_name: Callable[['optuna.Trial'], str] | None = None,
    **kwargs,
) -> BestRun | list[BestRun]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4558)

`optuna` 또는 `Ray Tune`을 사용해 하이퍼파라미터 탐색을 시작합니다. 최적화할 값은 `compute_objective`로 결정되며, 기본값은 지표를 제공하지 않으면 평가 손실을, 그렇지 않으면 모든 지표의 합을 반환하는 함수입니다.

!!! warning

    이 메서드를 사용하려면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 초기화할 때 `model_init`을 제공해야 합니다. 새로 실행할 때마다 모델을 다시 초기화해야 하기 때문입니다. 이는 `optimizers` 인수와 호환되지 않으므로, 사용자 정의 옵티마이저/스케줄러를 사용하려면 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)를 서브클래싱하고 [`create_optimizer_and_scheduler`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.create_optimizer_and_scheduler) 메서드를 재정의해야 합니다.


**매개변수:**

- **`hp_space`** (`Callable[["optuna.Trial"], dict[str, float]]`, *선택*):

    하이퍼파라미터 탐색 공간을 정의하는 함수입니다. 백엔드에 따라 기본값은 `default_hp_space_optuna` 또는 `default_hp_space_ray`입니다.

- **`compute_objective`** (`Callable[[dict[str, float]], float]`, *선택*):

    `evaluate` 메서드가 반환한 지표에서 최소화하거나 최대화할 목적 함수를 계산하는 함수입니다. 기본값은 `default_compute_objective`입니다.

- **`n_trials`** (`int`, *선택*, 기본값 100):

    테스트할 시행 횟수입니다.

- **`direction`** (`str` 또는 `list[str]`, *선택*, 기본값 `"minimize"`):

    단일 목적 최적화이면 direction은 `str`이며 `"minimize"` 또는 `"maximize"`일 수 있습니다. 검증 손실을 최적화할 때는 `"minimize"`를, 하나 이상의 지표를 최적화할 때는 `"maximize"`를 선택해야 합니다. 다중 목적 최적화이면 direction은 `list[str]`이며 `"minimize"`와 `"maximize"`의 리스트일 수 있습니다. 검증 손실을 최적화할 때는 `"minimize"`를, 하나 이상의 지표를 최적화할 때는 `"maximize"`를 선택해야 합니다.

- **`backend`** (`str` 또는 `HPSearchBackend`, *선택*):

    하이퍼파라미터 탐색에 사용할 백엔드입니다. 설치된 것에 따라 기본값은 optuna 또는 Ray Tune입니다. 모두 설치되어 있으면 기본값은 optuna입니다.

- **`hp_name`** (`Callable[["optuna.Trial"], str]]`, *선택*):

    시행/실행 이름을 정의하는 함수입니다. 기본값은 None입니다.

- **`kwargs`** (`dict[str, Any]`, *선택*):

    각 백엔드의 추가 키워드 인수입니다.

    - `optuna`: [optuna.study.create_study](https://optuna.readthedocs.io/en/stable/reference/generated/optuna.study.create_study.html)의 매개변수와
        [optuna.study.Study.optimize](https://optuna.readthedocs.io/en/stable/reference/generated/optuna.study.Study.html#optuna.study.Study.optimize)의 매개변수 `timeout`, `n_jobs`, `gc_after_trial`
    - `ray`: [tune.run](https://docs.ray.io/en/latest/tune/api_docs/execution.html#tune-run)의 매개변수.
        `kwargs`에 `resources_per_trial`을 설정하지 않으면 기본값은 CPU 코어 1개와 GPU 1개(사용할 수 있는 경우)입니다.
        `kwargs`에 `progress_reporter`를 설정하지 않으면
        [ray.tune.CLIReporter](https://docs.ray.io/en/latest/tune/api/doc/ray.tune.CLIReporter.html)를 사용합니다.

**반환값:** [`trainer_utils.BestRun` 또는 `list[trainer_utils.BestRun]`]

최고 실행 또는 다중 목적 최적화의 최고 실행들에 대한 모든 정보. Ray 백엔드의 경우 실험 요약은 `run_summary` 어트리뷰트에서 확인할 수 있습니다.

#### `call_model_init` {#transformers.Trainer.call_model_init}

```python
call_model_init(trial: 'optuna.Trial | dict[str, Any] | None' = None) -> nn.Module
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4639)

선택적으로 하이퍼파라미터 시행을 조건으로, `model_init`을 호출해 새 모델 인스턴스를 가져옵니다.

#### `add_callback` {#transformers.Trainer.add_callback}

```python
add_callback(callback: type[TrainerCallback] | TrainerCallback) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4748)

현재 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 리스트에 콜백을 추가합니다.

**매개변수:**

- **`callback`** (`type` 또는 [`~transformers.TrainerCallback]`):

    [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 클래스 또는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)의 인스턴스입니다. 전자의 경우 해당 클래스의 멤버를 인스턴스화합니다.

#### `pop_callback` {#transformers.Trainer.pop_callback}

```python
pop_callback(
    callback: type[TrainerCallback] | TrainerCallback,
) -> TrainerCallback | None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4759)

현재 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 리스트에서 콜백을 제거하고 반환합니다.

콜백을 찾지 못하면 `None`을 반환합니다(오류는 발생하지 않음).

**매개변수:**

- **`callback`** (`type` 또는 [`~transformers.TrainerCallback]`):

    [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 클래스 또는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)의 인스턴스입니다. 전자의 경우 콜백 리스트에서 발견된 해당 클래스의 첫 번째 멤버를 꺼냅니다.

**반환값:** [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)

찾은 경우, 제거된 콜백.

#### `remove_callback` {#transformers.Trainer.remove_callback}

```python
remove_callback(callback: type[TrainerCallback] | TrainerCallback) -> None
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4775)

현재 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 리스트에서 콜백을 제거합니다.

**매개변수:**

- **`callback`** (`type` 또는 [`~transformers.TrainerCallback]`):

    [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback) 클래스 또는 [`TrainerCallback`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/callback#transformers.TrainerCallback)의 인스턴스입니다. 전자의 경우 콜백 리스트에서 발견된 해당 클래스의 첫 번째 멤버를 제거합니다.

#### `is_local_process_zero` {#transformers.Trainer.is_local_process_zero}

```python
is_local_process_zero() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4788)

이 프로세스가 로컬(예: 여러 머신에서 분산 방식으로 학습할 때 한 머신) 메인 프로세스인지 여부입니다.

#### `is_world_process_zero` {#transformers.Trainer.is_world_process_zero}

```python
is_world_process_zero() -> bool
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer.py#L4795)

이 프로세스가 전역 메인 프로세스인지 여부입니다(여러 머신에서 분산 방식으로 학습할 때 한 프로세스에서만 `True`가 됨).


## Seq2SeqTrainer


### `transformers.Seq2SeqTrainer` {#transformers.Seq2SeqTrainer}

```python
class transformers.Seq2SeqTrainer(
    model: Union['PreTrainedModel', nn.Module] | None = None,
    args: Optional['TrainingArguments'] = None,
    data_collator: Optional['DataCollator'] = None,
    train_dataset: Union[Dataset, 'IterableDataset', 'datasets.Dataset'] | None = None,
    eval_dataset: Dataset | dict[str, Dataset] | None = None,
    processing_class: Union['PreTrainedTokenizerBase', 'BaseImageProcessor', 'FeatureExtractionMixin', 'ProcessorMixin'] | None = None,
    model_init: Callable[[], 'PreTrainedModel'] | None = None,
    compute_loss_func: Callable | None = None,
    compute_metrics: Callable[['EvalPrediction'], dict] | None = None,
    callbacks: list['TrainerCallback'] | None = None,
    optimizers: tuple[torch.optim.Optimizer | None, torch.optim.lr_scheduler.LambdaLR | None] = (None, None),
    preprocess_logits_for_metrics: Callable[[torch.Tensor, torch.Tensor], torch.Tensor] | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_seq2seq.py#L55)

#### `evaluate` {#transformers.Seq2SeqTrainer.evaluate}

```python
evaluate(
    eval_dataset: Dataset | None = None,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'eval',
    **gen_kwargs,
) -> dict[str, float]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_seq2seq.py#L139)

평가를 실행하고 지표를 반환합니다.

지표는 작업에 따라 달라지므로 지표를 계산하는 메서드는 호출하는 스크립트가 제공해야 합니다(init의 `compute_metrics` 인수로 전달).

이 메서드를 서브클래싱하고 재정의해 사용자 정의 동작을 넣을 수도 있습니다.

**매개변수:**

- **`eval_dataset`** (`Dataset`, *선택*):

    `self.eval_dataset`을 재정의하려면 데이터셋을 전달하세요. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. `__len__` 메서드를 구현해야 합니다.

- **`ignore_keys`** (`list[str]`, *선택*):

    예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

- **`metric_key_prefix`** (`str`, *선택*, 기본값 `"eval"`):

    지표 키의 접두사로 사용할 선택적 접두사입니다. 예를 들어 접두사가 `"eval"`(기본값)이면 지표 "bleu"의 이름은 "eval_bleu"가 됩니다.

- **`max_length`** (`int`, *선택*):

    generate 메서드로 예측할 때 사용할 최대 목표 길이입니다.

- **`num_beams`** (`int`, *선택*):

    generate 메서드로 예측할 때 사용할 빔 서치의 빔 수입니다. 1은 빔 서치를 하지 않는다는 뜻입니다.

- **`gen_kwargs`**:

    `generate` 전용 추가 kwargs입니다.

**반환값:**

평가 손실과 예측에서 계산한 지표(있는 경우)를 담은 딕셔너리. 학습 상태에서 가져온 에폭 번호도 딕셔너리에 포함됩니다.

#### `predict` {#transformers.Seq2SeqTrainer.predict}

```python
predict(
    test_dataset: Dataset,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'test',
    **gen_kwargs,
) -> 'PredictionOutput'
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/trainer_seq2seq.py#L195)

예측을 실행하고 예측과 지표(있는 경우)를 반환합니다.

데이터셋과 사용 사례에 따라 테스트 데이터셋에 레이블이 있을 수 있습니다. 이 경우 이 메서드는 `evaluate()`처럼 지표도 반환합니다.

**매개변수:**

- **`test_dataset`** (`Dataset`):

    예측을 실행할 데이터셋입니다. `Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. `__len__` 메서드를 구현해야 합니다.

- **`ignore_keys`** (`list[str]`, *선택*):

    예측을 모을 때 무시해야 하는, 모델 출력(딕셔너리인 경우)의 키 리스트입니다.

- **`metric_key_prefix`** (`str`, *선택*, 기본값 `"eval"`):

    지표 키의 접두사로 사용할 선택적 접두사입니다. 예를 들어 접두사가 `"eval"`(기본값)이면 지표 "bleu"의 이름은 "eval_bleu"가 됩니다.

- **`max_length`** (`int`, *선택*):

    generate 메서드로 예측할 때 사용할 최대 목표 길이입니다.

- **`num_beams`** (`int`, *선택*):

    generate 메서드로 예측할 때 사용할 빔 서치의 빔 수입니다. 1은 빔 서치를 하지 않는다는 뜻입니다.

- **`gen_kwargs`**:

    `generate` 전용 추가 kwargs입니다.

!!! tip

    예측이나 레이블의 시퀀스 길이가 서로 다르면(예: 토큰 분류 작업에서 동적 패딩을 수행하는 경우) 하나의 배열로 연결할 수 있도록 예측을 (오른쪽에) 패딩합니다. 패딩 인덱스는 -100입니다.


**반환값:**

*NamedTuple* 다음 키가 있는 네임드튜플:

- predictions (`np.ndarray`): `test_dataset`에 대한 예측입니다.
- label_ids (`np.ndarray`, *선택*): 레이블입니다(데이터셋에 있는 경우).
- metrics (`dict[str, float]`, *선택*): 지표의 딕셔너리입니다(데이터셋에 레이블이 있는 경우).


## TrainingArguments


### `transformers.TrainingArguments` {#transformers.TrainingArguments}

```python
class transformers.TrainingArguments(
    output_dir: str | None = None,
    per_device_train_batch_size: int = 8,
    num_train_epochs: float = 3.0,
    max_steps: int = -1,
    learning_rate: float = 5e-05,
    lr_scheduler_type: SchedulerType | str = 'linear',
    lr_scheduler_kwargs: dict | str | None = None,
    warmup_steps: float = 0,
    optim: OptimizerNames | str = default_optim,
    optim_args: str | None = None,
    weight_decay: float = 0.0,
    adam_beta1: float = 0.9,
    adam_beta2: float = 0.999,
    adam_epsilon: float = 1e-08,
    optim_target_modules: None | str | list[str] = None,
    gradient_accumulation_steps: int = 1,
    average_tokens_across_devices: bool = True,
    max_grad_norm: float = 1.0,
    label_smoothing_factor: float = 0.0,
    bf16: bool = False,
    fp16: bool = False,
    bf16_full_eval: bool = False,
    fp16_full_eval: bool = False,
    tf32: bool | None = None,
    activation_checkpointing: bool | None = None,
    activation_checkpointing_kwargs: dict[str, Any] | str | None = None,
    gradient_checkpointing: bool | None = None,
    gradient_checkpointing_kwargs: dict[str, Any] | str | None = None,
    torch_compile: bool = False,
    torch_compile_backend: str | None = None,
    torch_compile_mode: str | None = None,
    use_liger_kernel: bool = False,
    liger_kernel_config: dict[str, bool] | None = None,
    use_cache: bool = False,
    neftune_noise_alpha: float | None = None,
    torch_empty_cache_steps: int | None = None,
    auto_find_batch_size: bool = False,
    logging_strategy: IntervalStrategy | str = 'steps',
    logging_steps: float = 500,
    logging_first_step: bool = False,
    log_on_each_node: bool = True,
    logging_nan_inf_filter: bool = True,
    include_num_input_tokens_seen: str | bool = 'no',
    log_level: str = 'passive',
    log_level_replica: str = 'warning',
    disable_tqdm: bool | None = None,
    report_to: None | str | list[str] = 'none',
    run_name: str | None = None,
    project: str = 'huggingface',
    trackio_space_id: str | None = None,
    trackio_bucket_id: str | None = None,
    trackio_static_space_id: str | None | Literal[False] = None,
    eval_strategy: IntervalStrategy | str = 'no',
    eval_steps: float | None = None,
    eval_delay: float = 0,
    per_device_eval_batch_size: int = 8,
    prediction_loss_only: bool = False,
    eval_on_start: bool = False,
    eval_do_concat_batches: bool = True,
    eval_use_gather_object: bool = False,
    eval_accumulation_steps: int | None = None,
    include_for_metrics: list[str] = <factory>,
    batch_eval_metrics: bool = False,
    save_only_model: bool = False,
    save_strategy: SaveStrategy | str = 'steps',
    save_steps: float = 500,
    save_on_each_node: bool = False,
    save_total_limit: int | None = None,
    enable_jit_checkpoint: bool = False,
    push_to_hub: bool = False,
    hub_token: str | None = None,
    hub_private_repo: bool | None = None,
    hub_model_id: str | None = None,
    hub_strategy: HubStrategy | str = 'every_save',
    hub_always_push: bool = False,
    hub_revision: str | None = None,
    load_best_model_at_end: bool = False,
    metric_for_best_model: str | None = None,
    greater_is_better: bool | None = None,
    ignore_data_skip: bool = False,
    restore_callback_states_from_checkpoint: bool = False,
    full_determinism: bool = False,
    seed: int = 42,
    data_seed: int | None = None,
    use_cpu: bool = False,
    accelerator_config: dict | str | None = None,
    parallelism_config: ParallelismConfig | None = None,
    dataloader_drop_last: bool = False,
    dataloader_num_workers: int = 0,
    dataloader_pin_memory: bool = True,
    dataloader_persistent_workers: bool = False,
    dataloader_prefetch_factor: int | None = None,
    dataloader_multiprocessing_context: str | None = None,
    dataloader_in_order: bool = True,
    remove_unused_columns: bool = True,
    label_names: list[str] | None = None,
    train_sampling_strategy: str = 'random',
    length_column_name: str = 'length',
    ddp_find_unused_parameters: bool | None = None,
    ddp_bucket_cap_mb: int | None = None,
    ddp_broadcast_buffers: bool | None = None,
    ddp_static_graph: bool | None = None,
    ddp_backend: str | None = None,
    ddp_timeout: int = 1800,
    fsdp: str | None = None,
    fsdp_config: dict[str, Any] | str | None = None,
    deepspeed: dict | str | None = None,
    debug: str | list[DebugOption] = '',
    skip_memory_metrics: bool = True,
    do_train: bool = False,
    do_eval: bool = False,
    do_predict: bool = False,
    resume_from_checkpoint: str | None = None,
    local_rank: int = -1,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L180)

Trainer를 사용한 모델 학습의 모든 측면을 제어하는 설정 클래스입니다. TrainingArguments는 학습에 필요한 모든 하이퍼파라미터, 최적화 설정, 로깅 기본 설정, 인프라 선택을 한곳에 모읍니다.

[`HfArgumentParser`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.HfArgumentParser)를 사용하면 이 클래스를 명령줄에서 지정할 수 있는 [argparse](https://docs.python.org/3/library/argparse#module-argparse) 인수로 바꿀 수 있습니다.

**매개변수:**

- **`output_dir`** (`str`, *선택*, 기본값 `"trainer_output"`):

    모델 예측과 체크포인트를 쓸 출력 디렉터리입니다.

> 학습 기간과 배치 크기

- **`per_device_train_batch_size`** (`int`, *선택*, 기본값 8):

    *장치당* 배치 크기입니다. **전역 배치 크기**는 다중 GPU 또는 분산 환경에서 `per_device_train_batch_size * number_of_devices`로 계산됩니다.

- **`num_train_epochs`** (`float`, *선택*, 기본값 3.0):

    수행할 총 학습 에폭 수입니다(정수가 아니면 학습을 중지하기 전에 마지막 에폭의 소수 부분 비율만큼 수행함).

- **`max_steps`** (`int`, *선택*, 기본값 -1):

    `num_train_epochs`를 재정의합니다. 양수로 설정하면 수행할 총 학습 스텝 수입니다. 유한한 데이터셋의 경우 (모든 데이터를 소진하면) `max_steps`에 도달할 때까지 데이터셋을 반복해 학습합니다. 학습 데이터셋이 `__len__`을 구현하지 않으면(예: 스트리밍 데이터셋) 총 스텝 수를 추론할 수 없고, 학습 루프의 범위를 정하고 학습률 스케줄러를 설정하는 데 이 값이 필요하므로 양수 값으로 설정해야 합니다.

> 학습률과 스케줄러

- **`learning_rate`** (`float`, *선택*, 기본값 5e-5):

    옵티마이저의 초기 학습률입니다. 워밍업이 있는 스케줄러를 사용할 때는 일반적으로 최고 학습률입니다.

- **`lr_scheduler_type`** (`str` 또는 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType), *선택*, 기본값 `"linear"`):

    사용할 학습률 스케줄러 유형입니다. 가능한 모든 값은 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType)을 참고하세요. 일반적인 선택지는 다음과 같습니다.

    - "linear" = [`get_linear_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_linear_schedule_with_warmup)
    - "cosine" = [`get_cosine_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_schedule_with_warmup)
    - "constant" =  [`get_constant_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule)
    - "constant_with_warmup" = [`get_constant_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule_with_warmup)

- **`lr_scheduler_kwargs`** (`dict` 또는 `str`, *선택*, 기본값 `None`):

    lr_scheduler의 추가 인수입니다. 가능한 값은 각 스케줄러의 문서를 참고하세요.

- **`warmup_steps`** (`int` 또는 `float`, *선택*, 기본값 0):

    0에서 `learning_rate`까지 선형 워밍업의 스텝 수입니다. 워밍업은 초기 단계의 학습을 안정시키는 데 도움이 됩니다. 다음 중 하나일 수 있습니다.

    - 정수: 정확한 워밍업 스텝 수
    - [0, 1) 범위의 float: 총 학습 스텝에 대한 비율로 해석

> 옵티마이저

- **`optim`** (`str` 또는 `training_args.OptimizerNames`, *선택*, 기본값 `"adamw_torch"` (torch>=2.8에서는 `"adamw_torch_fused"`)):

    사용할 옵티마이저입니다. 일반적인 옵션은 다음과 같습니다.

    - `"adamw_torch"`: PyTorch의 AdamW(권장 기본값)
    - `"adamw_torch_fused"`: 융합된 AdamW 커널
    - `"adamw_hf"`: HuggingFace의 AdamW 구현
    - `"sgd"`: 모멘텀이 있는 확률적 경사 하강법
    - `"adafactor"`: 대규모 모델을 위한 메모리 효율적 옵티마이저
    - `"adamw_8bit"`: 8비트 AdamW(bitsandbytes 필요)
        전체 목록은 `OptimizerNames`를 참고하세요.

- **`optim_args`** (`str`, *선택*):

    AnyPrecisionAdamW, AdEMAMix, GaLore 같은 옵티마이저에 제공되는 선택적 인수입니다.

- **`weight_decay`** (`float`, *선택*, 기본값 0):

    (손실 함수가 아니라) 옵티마이저가 적용하는 가중치 감쇠 계수입니다. 큰 가중치에 페널티를 주어 과적합을 방지하는 L2 정규화를 추가합니다. 편향과 LayerNorm 매개변수에서는 자동으로 제외됩니다. 일반적인 값: 0.01(표준), 0.1(더 강한 정규화), 0.0(정규화 없음).

- **`adam_beta1`** (`float`, *선택*, 기본값 0.9):

    Adam 기반 옵티마이저에서 1차 모멘트 추정값(모멘텀)의 지수 감쇠율입니다. 그래디언트 이력을 얼마나 유지할지 제어합니다.

- **`adam_beta2`** (`float`, *선택*, 기본값 0.999):

    Adam 기반 옵티마이저에서 2차 모멘트 추정값(분산)의 지수 감쇠율입니다. 적응형 학습률 스케일링을 제어합니다.

- **`adam_epsilon`** (`float`, *선택*, 기본값 1e-8):

    Adam 기반 옵티마이저에서 수치 안정성을 위한 엡실론 값입니다. 업데이트 규칙의 분모에서 0으로 나누는 것을 방지합니다.

- **`optim_target_modules`** (`Union[str, list[str]]`, *선택*):

    최적화할 대상 모듈, 즉 학습하려는 모듈의 이름입니다. 현재 [GaLore 알고리즘](https://huggingface.co/papers/2403.03507)과 [APOLLO 알고리즘](https://huggingface.co/papers/2412.05270)에 사용합니다. 자세한 내용은 [GaLore 구현](https://github.com/jiaweizzhao/GaLore)과 [APOLLO 구현](https://github.com/zhuhanqing/APOLLO)을 참고하세요. 유효한 GaLore 또는 APOLLO 옵티마이저(예: "apollo_adamw", "galore_adamw", "galore_adamw_8bit", "galore_adafactor" 중 하나)를 전달하고, 대상 모듈이 `nn.Linear` 모듈뿐인지 확인해야 합니다.

> 정규화와 학습 안정성

- **`gradient_accumulation_steps`** (`int`, *선택*, 기본값 1):

    역전파/업데이트 패스를 수행하기 전에 그래디언트를 누적할 업데이트 스텝 수입니다. 추가 메모리 없이 더 큰 배치 크기를 흉내 냅니다. 유효 배치 크기 = `per_device_train_batch_size × num_devices × gradient_accumulation_steps`.

    !!! tip

        그래디언트 누적을 사용할 때 "스텝" 하나는 역전파가 있는 스텝 하나로 셉니다. 따라서 로깅, 평가, 저장은 `gradient_accumulation_steps × xxx_step`개의 학습 예제마다 이루어집니다.


- **`average_tokens_across_devices`** (`bool`, *선택*, 기본값 `True`):

    장치 전체에서 토큰의 평균을 낼지 여부입니다. 활성화하면 정확한 손실 계산을 위해 all_reduce로 num_tokens_in_batch를 동기화합니다. 참고 자료: https://github.com/huggingface/transformers/issues/34242

- **`max_grad_norm`** (`float`, *선택*, 기본값 1.0):

    그래디언트 클리핑의 최대 그래디언트 노름입니다. 역전파 후, 옵티마이저 스텝 전에 적용됩니다. 전역 노름이
    이 임곗값을 초과하면 그래디언트를 축소해 그래디언트 폭발을 방지합니다. 클리핑을 비활성화하려면 0으로 설정하세요.
    일반적인 값: 1.0(표준), 0.5(더 보수적), 5.0(덜 공격적).

- **`label_smoothing_factor`** (`float`, *선택*, 기본값 0.0):

    과신을 방지하기 위한 레이블 평활화 계수입니다. 하드 0/1 목표를 소프트 목표로 바꿉니다. 0은 `ε/num_labels`가 되고 1은 `1 - ε + ε/num_labels`가 되며, 여기서 ε = `label_smoothing_factor`입니다. 0은 평활화하지 않는다는 뜻입니다. 일반적인 범위: 0.0~0.1.

> 혼합 정밀도 학습

- **`bf16`** (`bool`, *선택*, 기본값 `False`):

    bfloat16(BF16) 혼합 정밀도 학습을 활성화합니다. 수치 안정성이 더 좋고 손실 스케일링이 필요하지 않으므로 일반적으로 FP16보다 선호됩니다.

- **`fp16`** (`bool`, *선택*, 기본값 `False`):

    float16(FP16) 혼합 정밀도 학습을 활성화합니다. 하드웨어가 지원하면 대신 BF16을 사용하는 것을 고려하세요.

- **`bf16_full_eval`** (`bool`, *선택*, 기본값 `False`):

    평가에 (혼합 정밀도가 아니라) 전체 BF16 정밀도를 사용합니다. 더 빠르고 메모리를 절약하지만 지표 값에 약간 영향을 줄 수 있습니다. 평가 중에만 적용됩니다.

- **`fp16_full_eval`** (`bool`, *선택*, 기본값 `False`):

    평가에 (혼합 정밀도가 아니라) 전체 FP16 정밀도를 사용합니다. 더 빠르고 메모리를 절약하지만 지표 값에 약간 영향을 줄 수 있습니다. 평가 중에만 적용됩니다.

- **`tf32`** (`bool`, *선택*):

    Ampere 및 그 이후 GPU에서 TensorFloat-32(TF32) 모드를 활성화합니다. TF32는 행렬 곱셈에 (FP32의 23비트 대신) 19비트 정밀도를 사용해 무시할 만한 정확도 손실로 최대 8배의 속도 향상을 제공합니다. 기본값은 PyTorch 버전에 따라 다릅니다. [TF32 문서](https://huggingface.co/docs/transformers/perf_train_gpu_one#tf32)를 참고하세요.

> 활성화 체크포인팅

- **`activation_checkpointing`** (`bool`, *선택*, 기본값 `False`):

    계산량을 늘리는 대신 메모리를 줄이는 활성화 체크포인팅을 활성화합니다. 순전파 중에 활성화를 비우고 역전파 중에 다시 계산해 메모리 사용량을 줄입니다. 학습이 ~20% 느려지는 대신 더 큰 모델이나 배치 크기를 학습할 수 있습니다.

- **`activation_checkpointing_kwargs`** (`dict`, *선택*, 기본값 `None`):

    `activation_checkpointing_enable()`에 전달되는 키워드 인수입니다. `every_n_layers`는 모든 디코더 레이어 대신 n번째 디코더 레이어마다만 체크포인팅합니다. `1`은 일반적인 전부 아니면 전무 방식의 동작이고, 값이 클수록 메모리를 일부 내주고 속도를 얻습니다. `offload`는 저장된 활성화를 고정된 호스트 메모리에 보관해 `layers x sequence x hidden` 바이트의 장치 메모리를 확보하지만 스텝이 느려집니다. 다른 모든 키는 `torch.utils.checkpoint.checkpoint`로 전달됩니다.

- **`gradient_checkpointing`** (`bool`, *선택*):

    `activation_checkpointing`의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

- **`gradient_checkpointing_kwargs`** (`dict`, *선택*):

    `activation_checkpointing_kwargs`의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

> 컴파일

- **`torch_compile`** (`bool`, *선택*, 기본값 `False`):

    더 빠른 학습을 위해 PyTorch 2.0의 `torch.compile()`로 모델을 컴파일합니다. 코드를 변경하지 않고 20-50%의 속도 향상을 제공할 수 있습니다. `torch_compile_backend` 또는 `torch_compile_mode`를 지정하지 않으면 기본 컴파일 설정을 사용합니다.

- **`torch_compile_backend`** (`str`, *선택*):

    `torch.compile()`의 백엔드입니다. 설정하면 `torch_compile`이 자동으로 활성화됩니다. 옵션에는 `"inductor"`(기본값), `"aot_eager"`, `"cudagraphs"`가 있습니다. 백엔드는 PyTorch 버전에 따라 다르므로 사용할 수 있는 옵션은 PyTorch 문서를 참고하세요.

- **`torch_compile_mode`** (`str`, *선택*):

    `torch.compile()`의 컴파일 모드입니다. 설정하면 `torch_compile`이 자동으로 활성화됩니다. 옵션: `"default"`, `"reduce-overhead"`(파이썬 오버헤드 최소화), `"max-autotune"`(공격적인 최적화, 더 느린 컴파일 시간).

> 커널

- **`use_liger_kernel`** (`bool`, *선택*, 기본값 `False`):

    [Liger Kernel](https://github.com/linkedin/Liger-Kernel) 최적화를 활성화합니다. 다중 GPU 처리량을 ~20% 높이고 메모리 사용량을 ~60% 줄입니다. Flash Attention, FSDP, DeepSpeed와 함께 작동합니다. 현재 Llama, Mistral, Mixtral, Gemma 모델을 지원합니다.

- **`liger_kernel_config`** (`Optional[dict]`, *선택*):

    Liger Kernel의 설정입니다. `_apply_liger_kernel_to_instance()`에 kwargs로 전달됩니다. 옵션에는 일반적으로 `"rope"`, `"swiglu"`, `"cross_entropy"`, `"fused_linear_cross_entropy"`, `"rms_norm"`이 있습니다. `None`이면 기본 설정을 사용합니다.

> 추가 최적화

- **`use_cache`** (`bool`, *선택*, 기본값 `False`):

    모델의 캐시를 활성화할지 여부입니다. 학습에는 `cache`를 사용하는 일부 PEFT 방법을 제외하면 보통 필요하지 않습니다.

- **`neftune_noise_alpha`** (`Optional[float]`):

    `None`이 아니면 NEFTune 노이즈 임베딩을 활성화합니다. 이는 지시 파인튜닝에서 모델 성능을 크게 향상시킬 수 있습니다. [원 논문](https://huggingface.co/papers/2310.05914)과 [원본 코드](https://github.com/neelsjain/NEFTune)를 확인하세요. transformers의 `PreTrainedModel`과 peft의 `PeftModel`을 지원합니다. 원 논문에서는 [5.0, 15.0] 범위의 값을 사용했습니다.

- **`torch_empty_cache_steps`** (`int`, *선택*):

    `torch.<device>.empty_cache()`를 호출하기 전에 기다릴 스텝 수입니다. 설정하지 않거나 None으로 설정하면 캐시를 비우지 않습니다. 약 [10% 느린 성능](https://github.com/huggingface/transformers/issues/31372)을 대가로 최대 VRAM 사용량을 낮춰 CUDA 메모리 부족 오류를 피하는 데 도움이 될 수 있습니다. auto_find_batch_size (`bool`, *선택*, 기본값 `False`) 지수 감쇠를 통해 메모리에 맞는 학습 배치 크기를 자동으로 찾아 CUDA 메모리 부족 오류를 피할지 여부입니다. 평가 배치 크기는 조정하지 않습니다.

> 로깅과 학습 모니터링

- **`logging_strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"steps"`):

    학습 중에 사용할 로깅 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 로깅하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 로깅합니다.
    - `"steps"`: `logging_steps`마다 로깅합니다.

- **`logging_steps`** (`int` 또는 `float`, *선택*, 기본값 500):

    `logging_strategy="steps"`일 때 두 로그 사이의 업데이트 스텝 수입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`logging_first_step`** (`bool`, *선택*, 기본값 `False`):

    첫 번째 `global_step`을 로깅할지 여부입니다.

- **`log_on_each_node`** (`bool`, *선택*, 기본값 `True`):

    다중 노드 분산 학습에서 `log_level`을 사용해 노드마다 한 번 로깅할지, 메인 노드에서만 로깅할지 여부입니다.

- **`logging_nan_inf_filter`** (`bool`, *선택*, 기본값 `True`):

    로깅할 때 NaN 및 Inf 손실을 걸러냅니다. `True`이면 NaN/Inf 학습 손실을 최근의 유효한 손실 평균으로 바꾸고, NaN/Inf 배치(예: 레이블 토큰이 없는 배치)를 평가 손실에서 제외합니다. 그래디언트 계산에는 영향을 주지 않고 로깅에만 영향을 줍니다.

- **`include_num_input_tokens_seen`** (`Optional[Union[str, bool]]`, *선택*, 기본값 "no"):

    본 입력 토큰 수를 추적할지 여부입니다. ["all", "non_padding", "no"] 중 하나이거나 "all" 또는 "no"에 매핑되는 불리언 값이어야 합니다. gather 연산을 호출해야 하므로 분산 학습에서는 더 느릴 수 있습니다.

> 로깅

- **`log_level`** (`str`, *선택*, 기본값 `passive`):

    메인 프로세스의 로깅 수준입니다. 옵션: `"debug"`, `"info"`, `"warning"`, `"error"`, `"critical"` 또는 `"passive"`(현재 Transformers 로깅 수준을 변경하지 않으며, 그 기본값은 `"warning"`)

- **`log_level_replica`** (`str`, *선택*, 기본값 `"warning"`):

    분산 학습에서 복제 프로세스의 로깅 수준입니다. 옵션은 `log_level`과 같습니다.

- **`disable_tqdm`** (`bool`, *선택*):

    tqdm 진행률 표시줄을 비활성화합니다. `log_level`이 warning 이하이면 기본값은 `True`, 그렇지 않으면 `False`입니다.

> 실험 추적 통합

- **`report_to`** (`str` 또는 `list[str]`, *선택*, 기본값 `"none"`):

    결과와 로그를 보고할 통합의 리스트입니다. 지원되는 플랫폼은 `"azure_ml"`, `"clearml"`, `"codecarbon"`, `"comet_ml"`, `"dagshub"`, `"dvclive"`, `"flyte"`, `"mlflow"`, `"swanlab"`, `"tensorboard"`, `"trackio"`, `"wandb"`입니다. 설치된 모든 통합에 보고하려면 `"all"`을, 통합을 사용하지 않으려면 `"none"`을 사용하세요.

- **`run_name`** (`str`, *선택*):

    실행의 설명자입니다. 일반적으로 [trackio](https://github.com/gradio-app/trackio), [wandb](https://www.wandb.com/), [mlflow](https://www.mlflow.org/), [comet](https://www.comet.com/site), [swanlab](https://swanlab.cn) 로깅에 사용합니다.

- **`project`** (`str`, *선택*, 기본값 `"huggingface"`):

    로깅에 사용할 프로젝트의 이름입니다. 현재 Trackio만 사용합니다.

- **`trackio_space_id`** (`str` 또는 `None`, *선택*, 기본값 `None`):

    Gradio 기반 Space로 실시간 Trackio 로깅에 사용할 Hugging Face Space ID입니다. `'username/reponame'` 또는 `'orgname/reponame'` 같은 전체 Space 이름이거나 `'reponame'`만(현재 로그인한 사용자의 네임스페이스에 Space가 생성됨) 지정해야 합니다. `None`이면 지표는 **로컬** 디렉터리에만 로깅됩니다(허브에 Space 없음). 해당 Gradio Space에는 Trackio **Bucket**에 대한 **읽기 및 쓰기** 권한이 있으며, 이는 학습이 **진행 중**일 때 필요한 것입니다. 예를 들어 일부만 진행된 실행을 **재개**하거나 여러 머신의 **로그를 집계**하는 경우입니다. `hub_private_repo=True`로 설정하거나 조직의 기본값이 비공개 Space 생성이 아닌 한 Space는 **공개**됩니다.

- **`trackio_bucket_id`** (`str` 또는 `None`, *선택*, 기본값 `None`):

    Trackio의 선택적 Hugging Face Bucket id입니다. 설정하지 않으면 Trackio가 자동으로 정합니다. Gradio Space(`trackio_space_id`)와 함께, 그리고 정적 Space를 배포할 때(`trackio_static_space_id`가 `False`가 아닐 때) 사용합니다.

- **`trackio_static_space_id`** (`str`, `False` 또는 `None`, *선택*, 기본값 `None`):

    학습이 완료된 뒤 생성되는 정적 Space에 사용할 Hugging Face Space ID입니다. `'username/reponame'` 또는 `'orgname/reponame'` 같은 전체 Space 이름이거나 `'reponame'`만(현재 로그인한 사용자의 네임스페이스에 Space가 생성됨) 지정해야 합니다. False이면 정적 Space를 생성하지 않습니다. None이고 모델이 허브에 푸시되면 기본 이름으로 정적 Space가 생성되고 모델 카드에서 링크됩니다. `hub_private_repo=True`로 설정하거나 조직의 기본값이 비공개 Space 생성이 아닌 한 Space는 공개됩니다.

> 평가

- **`eval_strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"no"`):

    평가를 실행할 시점입니다. 옵션은 다음과 같습니다.

    - `"no"`: 학습 중에 평가하지 않음
    - `"steps"`: `eval_steps`마다 평가
    - `"epoch"`: 각 에폭이 끝날 때 평가

- **`eval_steps`** (`int` 또는 `float`, *선택*):

    `eval_strategy="steps"`일 때 두 평가 사이의 업데이트 스텝 수입니다. 설정하지 않으면 기본값은 `logging_steps`와 같은 값입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`eval_delay`** (`float`, *선택*):

    eval_strategy에 따라, 첫 번째 평가를 수행할 수 있을 때까지 기다릴 에폭 또는 스텝 수입니다.

- **`per_device_eval_batch_size`** (`int`, *선택*, 기본값 8):

    평가할 때 장치 가속기 코어/CPU당 배치 크기입니다.

- **`prediction_loss_only`** (`bool`, *선택*, 기본값 `False`):

    평가를 수행하고 예측을 생성할 때 손실만 반환합니다.

- **`eval_on_start`** (`bool`, *선택*, 기본값 `False`):

    검증 스텝이 올바르게 작동하는지 확인하기 위해 학습 전에 평가 스텝(기본 점검)을 수행할지 여부입니다.

- **`eval_do_concat_batches`** (`bool`, *선택*, 기본값 `True`):

    배치 전체에서 입력/손실/레이블/예측을 재귀적으로 연결할지 여부입니다. `False`이면 대신 각 배치를 분리한 상태로 리스트에 저장합니다.

- **`eval_use_gather_object`** (`bool`, *선택*, 기본값 `False`):

    모든 장치의 객체로 이루어진 중첩 리스트/튜플/딕셔너리에서 객체를 재귀적으로 모을지 여부입니다. 사용자가 텐서만 반환하는 것이 아닌 경우에만 활성화해야 하며, PyTorch는 이를 적극적으로 권장하지 않습니다. 컴퓨터 비전 작업처럼 레이블 구조가 표준이 아닐 때 유용합니다.

- **`eval_accumulation_steps`** (`int`, *선택*):

    결과를 CPU로 옮기기 전에 출력 텐서를 누적할 예측 스텝 수입니다. 설정하지 않으면 전체 예측을 장치 가속기에 누적한 뒤 CPU로 옮깁니다(더 빠르지만 메모리가 더 많이 필요함).

> 지표 계산

- **`include_for_metrics`** (`list[str]`, *선택*, 기본값 `[]`):

    지표 계산에 필요한 경우 `compute_metrics` 함수에 추가 데이터를 포함합니다. `include_for_metrics` 리스트에 추가할 수 있는 옵션은 다음과 같습니다.

    - `"inputs"`: 모델에 전달된 입력 데이터로, 입력에 의존하는 지표를 계산하기 위한 것입니다.
    - `"loss"`: 평가 중에 계산된 손실 값으로, 손실에 의존하는 지표를 계산하기 위한 것입니다.

- **`batch_eval_metrics`** (`bool`, *선택*, 기본값 `False`):

    `True`로 설정하면 평가는 모든 평가 로짓을 메모리에 저장하는 대신 각 배치가 끝날 때 compute_metrics를 호출해 통계를 누적합니다. `True`로 설정하면 불리언 인수 `compute_result`를 받는 compute_metrics 함수를 전달해야 하며, 이 인수에 `True`가 전달되면 평가 세트 전체에서 누적한 배치 수준 요약 통계로 최종 전역 요약 통계를 계산합니다.

> 체크포인트와 저장

- **`save_only_model`** (`bool`, *선택*, 기본값 `False`):

    옵티마이저/스케줄러/RNG 상태 없이 모델 가중치만 저장합니다. 체크포인트 크기를 크게 줄이지만 체크포인트에서 학습을 재개할 수 없습니다. 학습을 계속하지 않고 추론에 학습된 모델만 필요할 때 사용하세요. 이 옵션을 `True`로 설정하면 `from_pretrained`로만 모델을 불러올 수 있습니다.

- **`save_strategy`** (`str` 또는 `SaveStrategy`, *선택*, 기본값 `"steps"`):

    학습 중에 사용할 체크포인트 저장 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 저장하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 저장합니다.
    - `"steps"`: `save_steps`마다 저장합니다.
    - `"best"`: 새로운 `best_metric`을 달성할 때마다 저장합니다.

- **`save_steps`** (`int` 또는 `float`, *선택*, 기본값 500):

    `save_strategy="steps"`일 때 두 체크포인트 저장 사이의 업데이트 스텝 수입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`save_on_each_node`** (`bool`, *선택*, 기본값 `False`):

    다중 노드 분산 학습을 수행할 때 각 노드에 모델과 체크포인트를 저장할지, 메인 노드에만 저장할지 여부입니다. 파일이 각 노드에서 같은 이름으로 저장되므로, 서로 다른 노드가 같은 저장소를 사용하는 경우에는 활성화하지 않아야 합니다.

- **`save_total_limit`** (`int`, *선택*):

    유지할 최대 체크포인트 수입니다. `output_dir`에서 더 오래된 체크포인트를 삭제합니다. `load_best_model_at_end=True`이면 가장 최근 체크포인트와 함께 최고 체크포인트가 항상 유지됩니다. 예를 들어 `save_total_limit=5`는 가장 최근 4개와 최고 체크포인트를 유지합니다.

- **`enable_jit_checkpoint`** (`bool`, *선택*, 기본값 `False`):

    선점 가능한 워크로드에서 정상적으로 종료하기 위해 SIGTERM 신호에 대한 적시(Just-In-Time) 체크포인팅을 활성화합니다. **중요**: 충분한 시간을 허용하도록 오케스트레이터의 정상 종료 기간을 설정하세요. Kubernetes의 경우 `terminationGracePeriodSeconds`를 설정하세요(기본값 30초는 보통 부족함). Slurm의 경우 `--signal=TERM@<seconds>`를 사용하세요. 필요한 유예 기간 ≥ 가장 긴 반복 시간 + 체크포인트 저장 시간.

> Hugging Face 허브 통합

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    모델을 저장할 때마다 허브에 푸시할지 여부입니다. 활성화하면 `output_dir`은 저장소(`hub_model_id`로 결정)와 동기화되는 git 디렉터리가 되고, 저장이 실행될 때마다(`save_strategy`에 따라 다름) 내용이 푸시됩니다. [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model)을 호출해도 푸시가 실행됩니다.

- **`hub_token`** (`str`, *선택*):

    모델을 허브에 푸시하는 데 사용할 토큰입니다. 기본값은 `hf auth login`으로 얻은 캐시 폴더의 토큰입니다.

- **`hub_private_repo`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본값이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다. Hugging Face Spaces 배포를 활성화한 Trackio에 보고하는 경우, 같은 로직이 Space의 비공개 여부를 결정합니다.

- **`hub_model_id`** (`str`, *선택*):

    로컬 *output_dir*과 동기화할 저장소의 이름입니다. 단순한 모델 ID일 수 있으며, 이 경우 모델은 사용자의 네임스페이스에 푸시됩니다. 그렇지 않으면 전체 저장소 이름(예: `"user_name/model"`)이어야 하며, 이를 통해 `"organization_name/model"`처럼 자신이 속한 조직에 푸시할 수 있습니다. 기본값은 `user_name/output_dir_name`이며, *output_dir_name*은 `output_dir`의 이름입니다.

- **`hub_strategy`** (`str` 또는 `HubStrategy`, *선택*, 기본값 `"every_save"`):

    허브에 무엇을 언제 푸시할지 정의합니다. 옵션은 다음과 같습니다.

    - `"end"`: 학습이 끝날 때만 푸시
    - `"every_save"`: 저장할 때마다 푸시(학습을 차단하지 않도록 비동기)
    - `"checkpoint"`: `"every_save"`와 같고, 쉽게 재개할 수 있도록 최신 체크포인트도 `"last-checkpoint"` 하위 폴더에 푸시
    - `"all_checkpoints"`: 체크포인트가 나타나는 대로 모두 푸시

- **`hub_always_push`** (`bool`, *선택*, 기본값 `False`):

    이 값이 `True`가 아니면 `Trainer`는 이전 푸시가 끝나지 않았을 때 체크포인트 푸시를 건너뜁니다.

- **`hub_revision`** (`str`, *선택*):

    허브에 푸시할 때 사용할 리비전입니다. 브랜치 이름, 태그 또는 커밋 해시일 수 있습니다.

> 최고 모델 추적

- **`load_best_model_at_end`** (`bool`, *선택*, 기본값 `False`):

    학습이 끝날 때 최고 체크포인트를 불러옵니다. `eval_strategy`를 설정해야 합니다. 활성화하면 최고 체크포인트가 항상 저장됩니다(`save_total_limit` 참고).

    !!! tip

        `True`이면 `save_strategy`가 `eval_strategy`와 일치해야 합니다(`save_strategy`가 `"best"`인 경우 제외). `"steps"`를 사용하는 경우 `save_steps`는 `eval_steps`의 배수여야 합니다.


- **`metric_for_best_model`** (`str`, *선택*):

    `load_best_model_at_end=True`일 때 모델을 비교하는 데 사용할 지표입니다. `"eval_"` 접두사가 있든 없든 평가가 반환하는 지표 이름이어야 합니다. 기본값은 `"loss"`입니다. 이를 설정하면 이름이 `"loss"`로 끝나지 않는 한 `greater_is_better`의 기본값은 `True`가 됩니다. 예: `"accuracy"`, `"f1"`, `"eval_bleu"`.

- **`greater_is_better`** (`bool`, *선택*):

    지표 값이 높을수록 더 좋은지 여부입니다. 기본값은 `metric_for_best_model`에 따라 달라집니다. 지표 이름이 `"loss"`로 끝나지 않으면 `True`, 그렇지 않으면 `False`입니다.

> 학습 재개

- **`ignore_data_skip`** (`bool`, *선택*, 기본값 `False`):

    학습을 재개할 때 이전 상태에 도달하기 위해 데이터셋을 빨리 감는 과정을 건너뜁니다. `True`이면 학습이 데이터셋의 처음부터 시작됩니다(더 빨리 재개되지만 결과가 중단된 학습과 일치하지 않음). `False`이면 이미 본 데이터를 건너뜁니다(더 느리게 재개되지만 정확히 이어짐).

- **`restore_callback_states_from_checkpoint`** (`bool`, *선택*, 기본값 `False`):

    재개할 때 체크포인트에서 콜백 상태를 복원합니다. `True`이면 체크포인트에 있는 경우 Trainer에 전달된 콜백을 재정의합니다.

> 재현성 full_determinism (`bool`, *선택*, 기본값 `False`)
    `True`이면 분산 학습에서 재현 가능한 결과를 보장하기 위해 [`set_seed`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.set_seed) 대신 [`enable_full_determinism`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.enable_full_determinism)을
    호출합니다. 중요: 성능에 부정적인 영향을 주므로 디버깅에만 사용하세요.

- **`seed`** (`int`, *선택*, 기본값 42):

    학습이 시작될 때 설정할 무작위 시드입니다. 실행 간 재현성을 보장하려면, 모델에 무작위로 초기화되는 매개변수가 있는 경우 [`model_init`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.model_init) 함수를 사용해 모델을 인스턴스화하세요.

- **`data_seed`** (`int`, *선택*):

    데이터 샘플러에 사용할 무작위 시드입니다. 설정하지 않으면 데이터 샘플링용 난수 생성기는 `seed`와 같은 시드를 사용합니다. 모델 시드와 독립적으로 데이터 샘플링의 재현성을 보장하는 데 사용할 수 있습니다.

> 하드웨어 설정

- **`use_cpu`** (`bool`, *선택*, 기본값 `False`):

    cpu를 사용할지 여부입니다. False로 설정하면 사용할 수 있는 torch 장치/백엔드를 사용합니다.

> Accelerate 설정

- **`accelerator_config`** (`str`, `dict` 또는 `AcceleratorConfig`, *선택*):

    내부 Accelerate 통합의 설정입니다. 다음 중 하나일 수 있습니다.

    - JSON 설정 파일의 경로: `"accelerator_config.json"`
    - 설정 옵션이 담긴 딕셔너리
    - `AcceleratorConfig` 인스턴스
        주요 옵션은 다음과 같습니다.
    - `split_batches` (`bool`, 기본값 `False`): 배치를 여러 장치에 나눌지 여부입니다.
          `True`이면 실제 배치 크기는 모든 장치에서 같습니다(총합은 num_processes로 나누어떨어져야 함).
          `False`이면 각 장치가 지정된 배치 크기를 받습니다.
    - `dispatch_batches` (`bool`): `True`이면 메인 프로세스만 데이터로더를 순회하고 배치를 장치에
          전달합니다. `IterableDataset`의 경우 기본값은 `True`, 그렇지 않으면
          `False`입니다.
    - `even_batches` (`bool`, 기본값 `True`): 모든 워커가 같은 배치 크기를 받도록 데이터셋 시작 부분의
          샘플을 복제합니다.
    - `use_seedable_sampler` (`bool`, 기본값 `True`): 재현성을 위해 시드를 완전히 설정할 수 있는 무작위
          샘플러를 사용합니다.
    - `use_configured_state` (`bool`, 기본값 `False`): 새로 생성하는 대신 미리 초기화된
          `AcceleratorState`/`PartialState`를 사용합니다. 하이퍼파라미터 튜닝에서 문제를 일으킬 수
          있습니다.

- **`parallelism_config`** (`ParallelismConfig`, *선택*):

    학습 실행의 병렬화 설정입니다. Accelerate `1.10.1`이 필요합니다.

> 데이터로더

- **`dataloader_drop_last`** (`bool`, *선택*, 기본값 `False`):

    마지막 불완전한 배치를 버릴지 여부입니다(데이터셋의 길이가 배치 크기로 나누어떨어지지 않는 경우).

- **`dataloader_num_workers`** (`int`, *선택*, 기본값 0):

    데이터 불러오기에 사용할 하위 프로세스 수입니다(PyTorch만). 0은 데이터를 메인 프로세스에서 불러온다는 뜻입니다.

- **`dataloader_pin_memory`** (`bool`, *선택*, 기본값 `True`):

    데이터로더에서 메모리를 고정할지 여부입니다. 기본값은 `True`입니다.

- **`dataloader_persistent_workers`** (`bool`, *선택*, 기본값 `False`):

    True이면 데이터셋을 한 번 소비한 뒤에도 데이터로더가 워커 프로세스를 종료하지 않습니다. 이를 통해 워커의 Dataset 인스턴스를 유지할 수 있습니다. 학습 속도를 높일 수 있지만 RAM 사용량이 늘어납니다. 기본값은 `False`입니다.

- **`dataloader_prefetch_factor`** (`int`, *선택*):

    각 워커가 미리 불러오는 배치 수입니다. 2는 모든 워커에 걸쳐 총 2 * num_workers개의 배치를 미리 가져온다는 뜻입니다.

- **`dataloader_multiprocessing_context`** (`str`, *선택*):

    데이터 불러오기 워커에 사용할 멀티프로세싱 시작 방법입니다(`"fork"`, `"spawn"` 또는 `"forkserver"`). 기본값은 PyTorch의 기본 시작 방법이지만, `dataloader_num_workers > 1`인 MPS에서는 `"fork"`가 기본값입니다. 객체가 fork에 안전하지 않은 소스(예: `pyarrow`를 통한 HDFS)에서 스트리밍할 때는 `"spawn"`을 사용하세요. `"spawn"`에서는 모든 사용자 정의 `collate_fn` 또는 데이터셋 코드를 모듈 수준에서 임포트할 수 있어야 합니다(람다/클로저 불가).

- **`dataloader_in_order`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 데이터로더는 워커에 작업을 전달한 순서대로 배치를 내놓습니다. 준비되는 즉시 배치를 내놓으려면 `False`로 설정하세요. 그러면 `IterableDataset` 스트리밍 워크로드의 꼬리 지연 시간을 줄일 수 있습니다. PyTorch >= 2.6이 필요합니다.

- **`remove_unused_columns`** (`bool`, *선택*, 기본값 `True`):

    모델의 forward 메서드가 사용하지 않는 열을 자동으로 제거할지 여부입니다.

- **`label_names`** (`list[str]`, *선택*):

    입력 딕셔너리에서 레이블에 해당하는 키의 리스트입니다. 기본값은 결국 모델이 받는 인수 이름 중 "label"이라는 단어를 포함하는 이름의 리스트이지만, 사용하는 모델이 `XxxForQuestionAnswering` 중 하나이면 `["start_positions", "end_positions"]` 키도 포함합니다. 사용자 정의 레이블 이름을 사용하거나 모델의 `forward`가 여러 레이블 텐서를 소비하는 경우(예: 추출형 QA)에만 `label_names`를 지정해야 합니다.

- **`train_sampling_strategy`** (`str`, *선택*, 기본값 `"random"`):

    학습 데이터로더에 사용할 샘플러입니다. 가능한 값은 다음과 같습니다.

    - `"random"`: `RandomSampler`를 사용합니다(기본값).
    - `"sequential"`: `SequentialSampler`를 사용합니다.
    - `"group_by_length"`: `LengthGroupedSampler`를 사용해 길이가 대략 같은 샘플을 묶습니다
        (패딩을 최소화하고 효율을 높이기 위해).
    - `"batch_rebalance"`: `BatchRebalanceSampler`를 사용해 각 유효 배치 안에서 장치와 그래디언트 누적 스텝 전체의
        패딩된 토큰 비용을 균형 있게 맞추며, `"group_by_length"`에 비해 패딩 낭비와 최대 메모리를 줄입니다.
        현재는 데이터 병렬 학습에서만 지원됩니다
        (텐서 병렬화는 아직 지원되지 않음).

    참고: `IterableDataset`을 사용하면 이 인수는 무시됩니다.

- **`length_column_name`** (`str`, *선택*, 기본값 `"length"`):

    미리 계산된 길이의 열 이름입니다. 열이 있으면 길이별 그룹화는 학습 시작 시 길이를 계산하는 대신 이 값을 사용합니다. `train_sampling_strategy`가 `"group_by_length"` 또는 `"batch_rebalance"`이고 데이터셋이 `Dataset`의 인스턴스인 경우가 아니면 무시됩니다.

> DDP(DistributedDataParallel)

- **`ddp_find_unused_parameters`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `find_unused_parameters` 플래그의 값입니다. 그래디언트 체크포인팅을 사용하면 기본값은 `False`, 그렇지 않으면 `True`입니다.

- **`ddp_bucket_cap_mb`** (`int`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `bucket_cap_mb` 플래그의 값입니다.

- **`ddp_broadcast_buffers`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `broadcast_buffers` 플래그의 값입니다. 그래디언트 체크포인팅을 사용하면 기본값은 `False`, 그렇지 않으면 `True`입니다.

- **`ddp_static_graph`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `static_graph` 플래그의 값입니다.

- **`ddp_backend`** (`str`, *선택*):

    분산 학습에 사용할 백엔드입니다. `"nccl"`, `"mpi"`, `"xccl"`, `"gloo"`, `"hccl"` 중 하나여야 합니다.

- **`ddp_timeout`** (`int`, *선택*, 기본값 1800):

    `torch.distributed.init_process_group` 호출의 타임아웃으로, 분산 실행에서 느린 연산을 수행할 때 GPU 소켓 타임아웃을 피하는 데 사용합니다. 자세한 내용은 [PyTorch 문서](https://pytorch.org/docs/stable/distributed.html#torch.distributed.init_process_group)를 참고하세요.

> FSDP(완전 샤딩 데이터 병렬)

- **`fsdp`** (`bool`, *선택*, 기본값 `None`):

    분산 학습을 위해 PyTorch 완전 샤딩 데이터 병렬(FSDP)을 활성화합니다. FSDP를 활성화하려면 `True`를 전달하세요.

- **`fsdp_config`** (`str` 또는 `dict`, *선택*):

    `fsdp`를 활성화한 경우의 설정입니다. `fsdp_config.json` 같은 JSON 설정 파일의 경로 또는 이미 불러온 딕셔너리를 전달하세요.

    지원되는 키:

    - version (`int`, *선택*, 기본값 `2`):
          사용할 FSDP 버전입니다(FSDP2는 `2`, 레거시 FSDP1은 `1`).
    - reshard_after_forward (`bool`, *선택*, 기본값 `True`):
          순전파 후에 매개변수를 다시 샤딩할지 여부입니다. `False`로 설정하면 순전파와 역전파 사이에 매개변수를 모은
          상태로 유지해 다시 all-gather하지 않지만 최대 메모리 사용량이 늘어납니다.
    - cpu_offload (`bool`, *선택*, 기본값 `False`):
          GPU 메모리를 절약하기 위해 사용하지 않을 때 매개변수와 그래디언트를 CPU로 오프로드합니다.
    - activation_checkpointing (`bool`, *선택*, 기본값 `False`):
          역전파 중에 활성화를 다시 계산해 메모리를 줄이려면 `True`로 설정하세요. FSDP를 사용할 때는 역전파에서
          중복된 all-gather를 일으키는 `activation_checkpointing` 학습 인수보다 이 설정을
          사용하세요.
    - cpu_ram_efficient_loading (`bool`, *선택*, 기본값 `False`):
          사전 학습된 체크포인트를 첫 번째 프로세스에서만 불러오려면 `True`로 설정하세요. 다른 프로세스는 빈 가중치로
          시작하고 브로드캐스트로 가중치를 받습니다.
    - state_dict_type (`str`, *선택*, 기본값 `"FULL_STATE_DICT"`):
          체크포인트 형식: `"FULL_STATE_DICT"`(HF와 호환되는 단일 파일) 또는
          `"SHARDED_STATE_DICT"`(랭크당 파일 하나, 대규모 모델에서 더 빠름).
    - auto_wrap_policy (`str`, *선택*, 기본값 `"TRANSFORMER_BASED_WRAP"`):
          사용할 자동 래핑 정책입니다. `"TRANSFORMER_BASED_WRAP"`, `"SIZE_BASED_WRAP"` 또는 `"NO_WRAP"`을 선택하세요.
    - transformer_layer_cls_to_wrap (`list[str]`, *선택*):
          래핑할 트랜스포머 레이어 클래스 이름입니다(대소문자 구분). 예: `LlamaDecoderLayer`. 보통 필요하지 않습니다.
          래핑 정책은 대부분의 transformers 모델을 포괄하는 모델의 `_no_split_modules`를 대신
          사용합니다.
    - min_num_params (`int`, *선택*, 기본값 `0`):
          크기 기반 자동 래핑의 모듈당 최소 매개변수 수입니다(`auto_wrap_policy="SIZE_BASED_WRAP"`과 함께
          사용).
    - xla (`bool`, *선택*, 기본값 `False`):
          PyTorch/XLA 완전 샤딩 데이터 병렬 학습을 사용할지 여부입니다. 실험적 기능입니다.
    - xla_fsdp_settings (`dict`, *선택*):
          XLA FSDP 래핑 매개변수의 딕셔너리입니다. 전체 옵션 목록은
          [XLA FSDP 소스](https://github.com/pytorch/xla/blob/master/torch_xla/distributed/fsdp/xla_fully_sharded_data_parallel.py)를 참고하세요.
    - xla_fsdp_grad_ckpt (`bool`, *선택*, 기본값 `False`):
          중첩된 각 XLA FSDP 래핑 레이어에 그래디언트 체크포인팅을 사용하려면 `True`로 설정하세요. `xla=True`와
          자동 래핑 정책(`min_num_params` 또는 `transformer_layer_cls_to_wrap`)이 필요합니다.

> DeepSpeed 통합

- **`deepspeed`** (`str` 또는 `dict`, *선택*):

    [DeepSpeed](https://github.com/deepspeedai/DeepSpeed) 통합을 활성화합니다. 값은 다음 중 하나입니다.

    - DeepSpeed JSON 설정 파일의 경로: `"ds_config.json"`
    - 딕셔너리로 불러온 설정

    !!! tip

        ZeRO 초기화를 사용하는 경우 다음을 초기화한 *뒤에* 모델을 인스턴스화하세요.

    `TrainingArguments`. 그렇지 않으면 ZeRO가 적용되지 않습니다.

> 디버깅과 프로파일링(실험적)

- **`debug`** (`str` 또는 `DebugOption`의 리스트, *선택*, 기본값 `""`):

    하나 이상의 디버그 기능을 활성화합니다. 실험적 기능입니다. 가능한 옵션은 다음과 같습니다.

    - "underflow_overflow": 모델의 입력/출력에서 오버플로를 감지하고 해당 이벤트로 이어진 마지막 프레임을 보고합니다
    - "tpu_metrics_debug": TPU에서 디버그 지표를 출력합니다

- **`skip_memory_metrics`** (`bool`, *선택*, 기본값 `True`):

    메모리 프로파일러 보고서를 지표에 추가하는 작업을 건너뛸지 여부입니다. 학습과 평가 속도를 늦추므로 기본적으로 건너뜁니다.

> 외부 스크립트 플래그(Trainer가 사용하지 않음)

- **`do_train`** (`bool`, *선택*, 기본값 `False`):

    학습을 실행할지 여부입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`do_eval`** (`bool`, *선택*):

    검증 세트에서 평가를 실행할지 여부입니다. `eval_strategy`가 `"no"`와 다르면 `True`로 설정됩니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`do_predict`** (`bool`, *선택*, 기본값 `False`):

    테스트 세트에서 예측을 실행할지 여부입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`resume_from_checkpoint`** (`str`, *선택*):

    모델의 유효한 체크포인트가 있는 폴더의 경로입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

#### `get_process_log_level` {#transformers.TrainingArguments.get_process_log_level}

```python
get_process_log_level()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2065)

이 프로세스가 노드 0의 메인 프로세스인지, 0이 아닌 노드의 메인 프로세스인지, 메인이 아닌 프로세스인지에 따라 사용할 로그 수준을 반환합니다.

메인 프로세스의 경우 `log_level` 인수로 재정의하지 않으면 로그 수준은 설정된 로깅 수준(아무것도 하지 않았으면 `logging.WARNING`)이 기본값입니다.

복제 프로세스의 경우 `log_level_replica` 인수로 재정의하지 않으면 로그 수준은 `logging.WARNING`이 기본값입니다.

메인 프로세스 설정과 복제 프로세스 설정 중 무엇을 사용할지는 `should_log`의 반환값에 따라 결정됩니다.

#### `main_process_first` {#transformers.TrainingArguments.main_process_first}

```python
main_process_first(local=True, desc='work')
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2104)

복제 프로세스를 차단한 상태로 메인 프로세스에서 작업을 수행하고, 끝나면 복제 프로세스를 풀어 주어야 하는 torch 분산 환경용 컨텍스트 관리자입니다.

이러한 용도 중 하나는 `datasets`의 `map` 기능입니다. 효율을 위해 메인 프로세스에서 한 번 실행해야 하며, 완료되면 결과의 캐시된 버전을 저장하고 복제 프로세스가 이를 자동으로 불러옵니다.

**매개변수:**

- **`local`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 first는 각 노드의 랭크 0 프로세스를 뜻하고, `False`이면 first는 노드 랭크 0의 랭크 0 프로세스를 뜻합니다. 공유 파일 시스템이 있는 다중 노드 환경에서는 첫 번째 노드의 메인 프로세스만 처리하도록 `local=False`를 사용하는 것이 가장 좋습니다. 하지만 파일 시스템을 공유하지 않으면 각 노드의 메인 프로세스가 처리해야 하며, 이것이 기본 동작입니다.

- **`desc`** (`str`, *선택*, 기본값 `"work"`):

    디버그 로그에 사용할 작업 설명입니다.

#### `get_warmup_steps` {#transformers.TrainingArguments.get_warmup_steps}

```python
get_warmup_steps(num_training_steps: int)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2154)

선형 워밍업에 사용하는 스텝 수를 가져옵니다.

#### `to_dict` {#transformers.TrainingArguments.to_dict}

```python
to_dict()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2175)

`Enum`을 해당 값으로 바꾸면서 이 인스턴스를 직렬화합니다(JSON 직렬화 지원용). 토큰 값을 제거해 알아볼 수 없게 합니다.

#### `to_json_string` {#transformers.TrainingArguments.to_json_string}

```python
to_json_string()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2205)

이 인스턴스를 JSON 문자열로 직렬화합니다.

#### `to_sanitized_dict` {#transformers.TrainingArguments.to_sanitized_dict}

```python
to_sanitized_dict() -> dict[str, Any]
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2211)

TensorBoard의 hparams와 함께 사용하기 위한 정제된 직렬화입니다.

#### `set_training` {#transformers.TrainingArguments.set_training}

```python
set_training(
    learning_rate: float = 5e-05,
    batch_size: int = 8,
    weight_decay: float = 0,
    num_epochs: float = 3,
    max_steps: int = -1,
    gradient_accumulation_steps: int = 1,
    seed: int = 42,
    activation_checkpointing: bool = False,
    gradient_checkpointing: bool | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2225)

학습과 관련된 모든 기본 인수를 묶는 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.do_train`이 자동으로 `True`로 설정됩니다.


**매개변수:**

- **`learning_rate`** (`float`, *선택*, 기본값 5e-5):

    옵티마이저의 초기 학습률입니다.

- **`batch_size`** (`int` *선택*, 기본값 8):

    학습에 사용하는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.

- **`weight_decay`** (`float`, *선택*, 기본값 0):

    옵티마이저에서 모든 편향과 LayerNorm 가중치를 제외한 모든 레이어에 적용할 가중치 감쇠입니다(0이 아닌 경우).

- **`num_epochs`** (`float`, *선택*, 기본값 3.0):

    수행할 총 학습 에폭 수입니다(정수가 아니면 학습을 중지하기 전에 마지막 에폭의 소수 부분 비율만큼 수행함).

- **`max_steps`** (`int`, *선택*, 기본값 -1):

    양수로 설정하면 수행할 총 학습 스텝 수입니다. `num_train_epochs`를 재정의합니다. 유한한 데이터셋의 경우 (모든 데이터를 소진하면) `max_steps`에 도달할 때까지 데이터셋을 반복해 학습합니다. 학습 데이터셋이 `__len__`을 구현하지 않으면(예: 스트리밍 데이터셋) 총 스텝 수를 추론할 수 없고, 학습 루프의 범위를 정하고 학습률 스케줄러를 설정하는 데 이 값이 필요하므로 양수 값으로 설정해야 합니다.

- **`gradient_accumulation_steps`** (`int`, *선택*, 기본값 1):

    역전파/업데이트 패스를 수행하기 전에 그래디언트를 누적할 업데이트 스텝 수입니다.

    !!! warning

        그래디언트 누적을 사용할 때 스텝 하나는 역전파가 있는 스텝 하나로 셉니다. 따라서 로깅, 평가, 저장은 `gradient_accumulation_steps * xxx_step`개의 학습 예제마다 수행됩니다.


- **`seed`** (`int`, *선택*, 기본값 42):

    학습이 시작될 때 설정할 무작위 시드입니다. 실행 간 재현성을 보장하려면, 모델에 무작위로 초기화되는 매개변수가 있는 경우 [`model_init`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.model_init) 함수를 사용해 모델을 인스턴스화하세요.

- **`activation_checkpointing`** (`bool`, *선택*, 기본값 `False`):

    True이면 역전파가 느려지는 대신 메모리를 절약하기 위해 활성화 체크포인팅을 사용합니다.

- **`gradient_checkpointing`** (`bool`, *선택*):

    `activation_checkpointing`의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_training(learning_rate=1e-4, batch_size=32)
>>> args.learning_rate
1e-4
```

#### `set_evaluate` {#transformers.TrainingArguments.set_evaluate}

```python
set_evaluate(
    strategy: str | IntervalStrategy = 'no',
    steps: int = 500,
    batch_size: int = 8,
    accumulation_steps: int | None = None,
    delay: float | None = None,
    loss_only: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2311)

평가와 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"no"`):

    학습 중에 사용할 평가 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 평가하지 않습니다.
    - `"steps"`: `steps`마다 평가(및 로깅)합니다.
    - `"epoch"`: 각 에폭이 끝날 때 평가합니다.

    `strategy`를 `"no"`가 아닌 값으로 설정하면 `self.do_eval`이 `True`로 설정됩니다.

- **`steps`** (`int`, *선택*, 기본값 500):

    `strategy="steps"`일 때 두 평가 사이의 업데이트 스텝 수입니다.

- **`batch_size`** (`int` *선택*, 기본값 8):

    평가에 사용하는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.

- **`accumulation_steps`** (`int`, *선택*):

    결과를 CPU로 옮기기 전에 출력 텐서를 누적할 예측 스텝 수입니다. 설정하지 않으면 전체 예측을 GPU/TPU에 누적한 뒤 CPU로 옮깁니다(더 빠르지만 메모리가 더 많이 필요함).

- **`delay`** (`float`, *선택*):

    eval_strategy에 따라, 첫 번째 평가를 수행할 수 있을 때까지 기다릴 에폭 또는 스텝 수입니다.

- **`loss_only`** (`bool`, *선택*, 기본값 `False`):

    손실을 제외한 모든 출력을 무시합니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_evaluate(strategy="steps", steps=100)
>>> args.eval_steps
100
```

#### `set_testing` {#transformers.TrainingArguments.set_testing}

```python
set_testing(batch_size: int = 8, loss_only: bool = False)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2368)

따로 떼어 둔 데이터셋에서의 테스트와 관련된 모든 기본 인수를 묶는 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.do_predict`가 자동으로 `True`로 설정됩니다.


**매개변수:**

- **`batch_size`** (`int` *선택*, 기본값 8):

    테스트에 사용하는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.

- **`loss_only`** (`bool`, *선택*, 기본값 `False`):

    손실을 제외한 모든 출력을 무시합니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_testing(batch_size=32)
>>> args.per_device_eval_batch_size
32
```

#### `set_save` {#transformers.TrainingArguments.set_save}

```python
set_save(
    strategy: str | IntervalStrategy = 'steps',
    steps: int = 500,
    total_limit: int | None = None,
    on_each_node: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2404)

체크포인트 저장과 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"steps"`):

    학습 중에 사용할 체크포인트 저장 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 저장하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 저장합니다.
    - `"steps"`: `save_steps`마다 저장합니다.

- **`steps`** (`int`, *선택*, 기본값 500):

    `strategy="steps"`일 때 두 체크포인트 저장 사이의 업데이트 스텝 수입니다.

- **`total_limit`** (`int`, *선택*):

    값을 전달하면 체크포인트의 총수를 제한합니다. `output_dir`에서 더 오래된 체크포인트를 삭제합니다.

- **`on_each_node`** (`bool`, *선택*, 기본값 `False`):

    다중 노드 분산 학습을 수행할 때 각 노드에 모델과 체크포인트를 저장할지, 메인 노드에만 저장할지 여부입니다.

    파일이 각 노드에서 같은 이름으로 저장되므로, 서로 다른 노드가 같은 저장소를 사용하는 경우에는 활성화하지 않아야 합니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_save(strategy="steps", steps=100)
>>> args.save_steps
100
```

#### `set_logging` {#transformers.TrainingArguments.set_logging}

```python
set_logging(
    strategy: str | IntervalStrategy = 'steps',
    steps: int = 500,
    report_to: str | list[str] = 'none',
    level: str = 'passive',
    first_step: bool = False,
    nan_inf_filter: bool = False,
    on_each_node: bool = False,
    replica_level: str = 'passive',
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2453)

로깅과 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"steps"`):

    학습 중에 사용할 로깅 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 로깅하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 로깅합니다.
    - `"steps"`: `logging_steps`마다 로깅합니다.

- **`steps`** (`int`, *선택*, 기본값 500):

    `strategy="steps"`일 때 두 로그 사이의 업데이트 스텝 수입니다.

- **`level`** (`str`, *선택*, 기본값 `"passive"`):

    메인 프로세스에서 사용할 로거의 로그 수준입니다. 가능한 선택지는 문자열로 나타낸 로그 수준 `"debug"`, `"info"`, `"warning"`, `"error"`, `"critical"`과, 아무것도 설정하지 않고 애플리케이션이 수준을 설정하게 하는 `"passive"` 수준입니다.

- **`report_to`** (`str` 또는 `list[str]`, *선택*, 기본값 `"none"`):

    결과와 로그를 보고할 통합의 리스트입니다. 지원되는 플랫폼은 `"azure_ml"`, `"clearml"`, `"codecarbon"`, `"comet_ml"`, `"dagshub"`, `"dvclive"`, `"flyte"`, `"mlflow"`, `"swanlab"`, `"tensorboard"`, `"trackio"`, `"wandb"`입니다. 설치된 모든 통합에 보고하려면 `"all"`을, 통합을 사용하지 않으려면 `"none"`을 사용하세요.

- **`first_step`** (`bool`, *선택*, 기본값 `False`):

    첫 번째 `global_step`을 로깅하고 평가할지 여부입니다.

- **`nan_inf_filter`** (`bool`, *선택*, 기본값 `True`):

    로깅할 때 `nan` 및 `inf` 손실을 걸러낼지 여부입니다. `True`로 설정하면 `nan` 또는 `inf`인 모든 스텝의 손실을 걸러내고 대신 현재 로깅 구간의 평균 손실을 사용합니다.

    !!! tip

        `nan_inf_filter`는 손실 값의 로깅에만 영향을 주며, 그래디언트를 계산하거나 모델에 적용하는 동작은 변경하지 않습니다.


- **`on_each_node`** (`bool`, *선택*, 기본값 `True`):

    다중 노드 분산 학습에서 `log_level`을 사용해 노드마다 한 번 로깅할지, 메인 노드에서만 로깅할지 여부입니다.

- **`replica_level`** (`str`, *선택*, 기본값 `"passive"`):

    복제 프로세스에서 사용할 로거의 로그 수준입니다. 선택지는 `log_level`과 같습니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_logging(strategy="steps", steps=100)
>>> args.logging_steps
100
```

#### `set_push_to_hub` {#transformers.TrainingArguments.set_push_to_hub}

```python
set_push_to_hub(
    model_id: str,
    strategy: str | HubStrategy = 'every_save',
    token: str | None = None,
    private_repo: bool | None = None,
    always_push: bool = False,
    revision: str | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2528)

체크포인트를 허브와 동기화하는 것과 관련된 모든 인수를 묶는 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.push_to_hub`가 `True`로 설정됩니다. 즉 `output_dir`은 저장소(`model_id`로 결정)와 동기화되는 git 디렉터리가 되고, 저장이 실행될 때마다(`self.save_strategy`에 따라 다름) 내용이 푸시됩니다. [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model)을 호출해도 푸시가 실행됩니다.


**매개변수:**

- **`model_id`** (`str`):

    로컬 *output_dir*과 동기화할 저장소의 이름입니다. 단순한 모델 ID일 수 있으며, 이 경우 모델은 사용자의 네임스페이스에 푸시됩니다. 그렇지 않으면 전체 저장소 이름(예: `"user_name/model"`)이어야 하며, 이를 통해 `"organization_name/model"`처럼 자신이 속한 조직에 푸시할 수 있습니다.

- **`strategy`** (`str` 또는 `HubStrategy`, *선택*, 기본값 `"every_save"`):

    허브에 푸시할 범위와 시점을 정의합니다. 가능한 값은 다음과 같습니다.

    - `"end"`: [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model) 메서드를 호출할 때 모델, 설정, processing_class(예: 토크나이저, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달한 경우),
        모델 카드 초안을 푸시합니다.
    - `"every_save"`: 모델을 저장할 때마다 모델, 설정, processing_class(예: 토크나이저, [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)에 전달한 경우), 모델 카드
        초안을 푸시합니다. 푸시는 학습을 차단하지 않도록 비동기로 이루어지며, 저장이 매우 잦은 경우 이전 푸시가 끝났을
        때만 새 푸시를 시도합니다. 학습이 끝날 때 최종 모델로 마지막 푸시를 수행합니다.
    - `"checkpoint"`: `"every_save"`와 같지만 최신 체크포인트도 last-checkpoint라는 하위 폴더에 푸시되어
        `trainer.train(resume_from_checkpoint="last-checkpoint")`로 쉽게 학습을 재개할 수 있습니다.
    - `"all_checkpoints"`: `"checkpoint"`와 같지만 모든 체크포인트가 출력 폴더에 나타나는 대로 푸시됩니다
        (따라서 최종 저장소에는 폴더마다 체크포인트 폴더가 하나씩 생김)

- **`token`** (`str`, *선택*):

    모델을 허브에 푸시하는 데 사용할 토큰입니다. 기본값은 `hf auth login`으로 얻은 캐시 폴더의 토큰입니다.

- **`private_repo`** (`bool`, *선택*, 기본값 `False`):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본 설정이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.

- **`always_push`** (`bool`, *선택*, 기본값 `False`):

    이 값이 `True`가 아니면 `Trainer`는 이전 푸시가 끝나지 않았을 때 체크포인트 푸시를 건너뜁니다.

- **`revision`** (`str`, *선택*):

    허브에 푸시할 때 사용할 리비전입니다. 브랜치 이름, 태그 또는 커밋 해시일 수 있습니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_push_to_hub("me/awesome-model")
>>> args.hub_model_id
'me/awesome-model'
```

#### `set_optimizer` {#transformers.TrainingArguments.set_optimizer}

```python
set_optimizer(
    name: str | OptimizerNames = 'adamw_torch',
    learning_rate: float = 5e-05,
    weight_decay: float = 0,
    beta1: float = 0.9,
    beta2: float = 0.999,
    epsilon: float = 1e-08,
    args: str | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2600)

옵티마이저와 하이퍼파라미터에 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`name`** (`str` 또는 `training_args.OptimizerNames`, *선택*, 기본값 `"adamw_torch"`):

    사용할 옵티마이저입니다: `"adamw_torch"`, `"adamw_torch_fused"`, `"adamw_anyprecision"` 또는 `"adafactor"`.

- **`learning_rate`** (`float`, *선택*, 기본값 5e-5):

    초기 학습률입니다.

- **`weight_decay`** (`float`, *선택*, 기본값 0):

    모든 편향과 LayerNorm 가중치를 제외한 모든 레이어에 적용할 가중치 감쇠입니다(0이 아닌 경우).

- **`beta1`** (`float`, *선택*, 기본값 0.9):

    adam 옵티마이저 또는 그 변형의 beta1 하이퍼파라미터입니다.

- **`beta2`** (`float`, *선택*, 기본값 0.999):

    adam 옵티마이저 또는 그 변형의 beta2 하이퍼파라미터입니다.

- **`epsilon`** (`float`, *선택*, 기본값 1e-8):

    adam 옵티마이저 또는 그 변형의 epsilon 하이퍼파라미터입니다.

- **`args`** (`str`, *선택*):

    AnyPrecisionAdamW에 제공되는 선택적 인수입니다(`optim="adamw_anyprecision"`일 때만 유용).

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_optimizer(name="adamw_torch", beta1=0.8)
>>> args.optim
'adamw_torch'
```

#### `set_lr_scheduler` {#transformers.TrainingArguments.set_lr_scheduler}

```python
set_lr_scheduler(
    name: str | SchedulerType = 'linear',
    num_epochs: float = 3.0,
    max_steps: int = -1,
    warmup_steps: float = 0,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2651)

학습률 스케줄러와 하이퍼파라미터에 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`name`** (`str` 또는 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType), *선택*, 기본값 `"linear"`):

    사용할 스케줄러 유형입니다. 가능한 모든 값은 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType)의 문서를 참고하세요.

- **`num_epochs`** (`float`, *선택*, 기본값 3.0):

    수행할 총 학습 에폭 수입니다(정수가 아니면 학습을 중지하기 전에 마지막 에폭의 소수 부분 비율만큼 수행함).

- **`max_steps`** (`int`, *선택*, 기본값 -1):

    양수로 설정하면 수행할 총 학습 스텝 수입니다. `num_train_epochs`를 재정의합니다. 유한한 데이터셋의 경우 (모든 데이터를 소진하면) `max_steps`에 도달할 때까지 데이터셋을 반복해 학습합니다. 학습 데이터셋이 `__len__`을 구현하지 않으면(예: 스트리밍 데이터셋) 총 스텝 수를 추론할 수 없고, 학습 루프의 범위를 정하고 학습률 스케줄러를 설정하는 데 이 값이 필요하므로 양수 값으로 설정해야 합니다.

- **`warmup_steps`** (`float`, *선택*, 기본값 0):

    0에서 `learning_rate`까지의 선형 워밍업에 사용하는 스텝 수입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 0에서 `learning_rate`까지의 선형 워밍업에 사용하는 스텝의 비율로 해석합니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_lr_scheduler(name="cosine", warmup_steps=0.05)
>>> args.warmup_steps
0.05
```

#### `set_dataloader` {#transformers.TrainingArguments.set_dataloader}

```python
set_dataloader(
    train_batch_size: int = 8,
    eval_batch_size: int = 8,
    drop_last: bool = False,
    num_workers: int = 0,
    pin_memory: bool = True,
    persistent_workers: bool = False,
    prefetch_factor: int | None = None,
    multiprocessing_context: str | None = None,
    in_order: bool = True,
    auto_find_batch_size: bool = False,
    ignore_data_skip: bool = False,
    sampler_seed: int | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args.py#L2694)

데이터로더 생성과 관련된 모든 인수를 묶는 메서드입니다.

**매개변수:**

- **`drop_last`** (`bool`, *선택*, 기본값 `False`):

    마지막 불완전한 배치를 버릴지 여부입니다(데이터셋의 길이가 배치 크기로 나누어떨어지지 않는 경우).

- **`num_workers`** (`int`, *선택*, 기본값 0):

    데이터 불러오기에 사용할 하위 프로세스 수입니다(PyTorch만). 0은 데이터를 메인 프로세스에서 불러온다는 뜻입니다.

- **`pin_memory`** (`bool`, *선택*, 기본값 `True`):

    데이터로더에서 메모리를 고정할지 여부입니다. 기본값은 `True`입니다.

- **`persistent_workers`** (`bool`, *선택*, 기본값 `False`):

    True이면 데이터셋을 한 번 소비한 뒤에도 데이터로더가 워커 프로세스를 종료하지 않습니다. 이를 통해 워커의 Dataset 인스턴스를 유지할 수 있습니다. 학습 속도를 높일 수 있지만 RAM 사용량이 늘어납니다. 기본값은 `False`입니다.

- **`prefetch_factor`** (`int`, *선택*):

    각 워커가 미리 불러오는 배치 수입니다. 2는 모든 워커에 걸쳐 총 2 * num_workers개의 배치를 미리 가져온다는 뜻입니다.

- **`multiprocessing_context`** (`str`, *선택*):

    데이터 불러오기 워커에 사용할 멀티프로세싱 시작 방법입니다(`"fork"`, `"spawn"` 또는 `"forkserver"`). 기본값은 PyTorch의 기본 시작 방법입니다. 객체가 fork에 안전하지 않은 소스(예: `pyarrow`를 통한 HDFS)에서 스트리밍할 때는 `"spawn"`을 사용하세요. `"spawn"`에서는 모든 사용자 정의 `collate_fn` 또는 데이터셋 코드를 모듈 수준에서 임포트할 수 있어야 합니다(람다/클로저 불가).

- **`in_order`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 데이터로더는 워커에 작업을 전달한 순서대로 배치를 내놓습니다. 준비되는 즉시 배치를 내놓으려면 `False`로 설정하세요. 그러면 `IterableDataset` 스트리밍 워크로드의 꼬리 지연 시간을 줄일 수 있습니다. PyTorch >= 2.6이 필요합니다. auto_find_batch_size (`bool`, *선택*, 기본값 `False`) 지수 감쇠를 통해 메모리에 맞는 배치 크기를 자동으로 찾아 CUDA 메모리 부족 오류를 피할지 여부입니다. accelerate를 설치해야 합니다(`pip install accelerate`).

- **`ignore_data_skip`** (`bool`, *선택*, 기본값 `False`):

    학습을 재개할 때, 데이터 불러오기를 이전 학습과 같은 단계로 맞추기 위해 에폭과 배치를 건너뛸지 여부입니다. `True`로 설정하면 학습이 더 빨리 시작되지만(건너뛰는 단계는 오래 걸릴 수 있음) 중단된 학습과 같은 결과가 나오지 않습니다.

- **`sampler_seed`** (`int`, *선택*):

    데이터 샘플러에 사용할 무작위 시드입니다. 설정하지 않으면 데이터 샘플링용 난수 생성기는 `self.seed`와 같은 시드를 사용합니다. 모델 시드와 독립적으로 데이터 샘플링의 재현성을 보장하는 데 사용할 수 있습니다.

**예제:**

```py
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_dataloader(train_batch_size=16, eval_batch_size=64)
>>> args.per_device_train_batch_size
16
```


## Seq2SeqTrainingArguments


### `transformers.Seq2SeqTrainingArguments` {#transformers.Seq2SeqTrainingArguments}

```python
class transformers.Seq2SeqTrainingArguments(
    output_dir: str | None = None,
    per_device_train_batch_size: int = 8,
    num_train_epochs: float = 3.0,
    max_steps: int = -1,
    learning_rate: float = 5e-05,
    lr_scheduler_type: SchedulerType | str = 'linear',
    lr_scheduler_kwargs: dict | str | None = None,
    warmup_steps: float = 0,
    optim: OptimizerNames | str = default_optim,
    optim_args: str | None = None,
    weight_decay: float = 0.0,
    adam_beta1: float = 0.9,
    adam_beta2: float = 0.999,
    adam_epsilon: float = 1e-08,
    optim_target_modules: None | str | list[str] = None,
    gradient_accumulation_steps: int = 1,
    average_tokens_across_devices: bool = True,
    max_grad_norm: float = 1.0,
    label_smoothing_factor: float = 0.0,
    bf16: bool = False,
    fp16: bool = False,
    bf16_full_eval: bool = False,
    fp16_full_eval: bool = False,
    tf32: bool | None = None,
    activation_checkpointing: bool | None = None,
    activation_checkpointing_kwargs: dict[str, Any] | str | None = None,
    gradient_checkpointing: bool | None = None,
    gradient_checkpointing_kwargs: dict[str, Any] | str | None = None,
    torch_compile: bool = False,
    torch_compile_backend: str | None = None,
    torch_compile_mode: str | None = None,
    use_liger_kernel: bool = False,
    liger_kernel_config: dict[str, bool] | None = None,
    use_cache: bool = False,
    neftune_noise_alpha: float | None = None,
    torch_empty_cache_steps: int | None = None,
    auto_find_batch_size: bool = False,
    logging_strategy: IntervalStrategy | str = 'steps',
    logging_steps: float = 500,
    logging_first_step: bool = False,
    log_on_each_node: bool = True,
    logging_nan_inf_filter: bool = True,
    include_num_input_tokens_seen: str | bool = 'no',
    log_level: str = 'passive',
    log_level_replica: str = 'warning',
    disable_tqdm: bool | None = None,
    report_to: None | str | list[str] = 'none',
    run_name: str | None = None,
    project: str = 'huggingface',
    trackio_space_id: str | None = None,
    trackio_bucket_id: str | None = None,
    trackio_static_space_id: str | None | Literal[False] = None,
    eval_strategy: IntervalStrategy | str = 'no',
    eval_steps: float | None = None,
    eval_delay: float = 0,
    per_device_eval_batch_size: int = 8,
    prediction_loss_only: bool = False,
    eval_on_start: bool = False,
    eval_do_concat_batches: bool = True,
    eval_use_gather_object: bool = False,
    eval_accumulation_steps: int | None = None,
    include_for_metrics: list[str] = <factory>,
    batch_eval_metrics: bool = False,
    save_only_model: bool = False,
    save_strategy: SaveStrategy | str = 'steps',
    save_steps: float = 500,
    save_on_each_node: bool = False,
    save_total_limit: int | None = None,
    enable_jit_checkpoint: bool = False,
    push_to_hub: bool = False,
    hub_token: str | None = None,
    hub_private_repo: bool | None = None,
    hub_model_id: str | None = None,
    hub_strategy: HubStrategy | str = 'every_save',
    hub_always_push: bool = False,
    hub_revision: str | None = None,
    load_best_model_at_end: bool = False,
    metric_for_best_model: str | None = None,
    greater_is_better: bool | None = None,
    ignore_data_skip: bool = False,
    restore_callback_states_from_checkpoint: bool = False,
    full_determinism: bool = False,
    seed: int = 42,
    data_seed: int | None = None,
    use_cpu: bool = False,
    accelerator_config: dict | str | None = None,
    parallelism_config: ParallelismConfig | None = None,
    dataloader_drop_last: bool = False,
    dataloader_num_workers: int = 0,
    dataloader_pin_memory: bool = True,
    dataloader_persistent_workers: bool = False,
    dataloader_prefetch_factor: int | None = None,
    dataloader_multiprocessing_context: str | None = None,
    dataloader_in_order: bool = True,
    remove_unused_columns: bool = True,
    label_names: list[str] | None = None,
    train_sampling_strategy: str = 'random',
    length_column_name: str = 'length',
    ddp_find_unused_parameters: bool | None = None,
    ddp_bucket_cap_mb: int | None = None,
    ddp_broadcast_buffers: bool | None = None,
    ddp_static_graph: bool | None = None,
    ddp_backend: str | None = None,
    ddp_timeout: int = 1800,
    fsdp: str | None = None,
    fsdp_config: dict[str, Any] | str | None = None,
    deepspeed: dict | str | None = None,
    debug: str | list[DebugOption] = '',
    skip_memory_metrics: bool = True,
    do_train: bool = False,
    do_eval: bool = False,
    do_predict: bool = False,
    resume_from_checkpoint: str | None = None,
    local_rank: int = -1,
    sortish_sampler: bool = False,
    predict_with_generate: bool = False,
    generation_max_length: int | None = None,
    generation_num_beams: int | None = None,
    generation_config: str | Path | GenerationConfig | None = None,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args_seq2seq.py#L29)

Trainer를 사용한 모델 학습의 모든 측면을 제어하는 설정 클래스입니다. TrainingArguments는 학습에 필요한 모든 하이퍼파라미터, 최적화 설정, 로깅 기본 설정, 인프라 선택을 한곳에 모읍니다.

[`HfArgumentParser`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.HfArgumentParser)를 사용하면 이 클래스를 명령줄에서 지정할 수 있는 [argparse](https://docs.python.org/3/library/argparse#module-argparse) 인수로 바꿀 수 있습니다.

**매개변수:**

- **`output_dir`** (`str`, *선택*, 기본값 `"trainer_output"`):

    모델 예측과 체크포인트를 쓸 출력 디렉터리입니다.

> 학습 기간과 배치 크기

- **`per_device_train_batch_size`** (`int`, *선택*, 기본값 8):

    *장치당* 배치 크기입니다. **전역 배치 크기**는 다중 GPU 또는 분산 환경에서 `per_device_train_batch_size * number_of_devices`로 계산됩니다.

- **`num_train_epochs`** (`float`, *선택*, 기본값 3.0):

    수행할 총 학습 에폭 수입니다(정수가 아니면 학습을 중지하기 전에 마지막 에폭의 소수 부분 비율만큼 수행함).

- **`max_steps`** (`int`, *선택*, 기본값 -1):

    `num_train_epochs`를 재정의합니다. 양수로 설정하면 수행할 총 학습 스텝 수입니다. 유한한 데이터셋의 경우 (모든 데이터를 소진하면) `max_steps`에 도달할 때까지 데이터셋을 반복해 학습합니다. 학습 데이터셋이 `__len__`을 구현하지 않으면(예: 스트리밍 데이터셋) 총 스텝 수를 추론할 수 없고, 학습 루프의 범위를 정하고 학습률 스케줄러를 설정하는 데 이 값이 필요하므로 양수 값으로 설정해야 합니다.

> 학습률과 스케줄러

- **`learning_rate`** (`float`, *선택*, 기본값 5e-5):

    옵티마이저의 초기 학습률입니다. 워밍업이 있는 스케줄러를 사용할 때는 일반적으로 최고 학습률입니다.

- **`lr_scheduler_type`** (`str` 또는 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType), *선택*, 기본값 `"linear"`):

    사용할 학습률 스케줄러 유형입니다. 가능한 모든 값은 [`SchedulerType`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.SchedulerType)을 참고하세요. 일반적인 선택지는 다음과 같습니다.

    - "linear" = [`get_linear_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_linear_schedule_with_warmup)
    - "cosine" = [`get_cosine_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_cosine_schedule_with_warmup)
    - "constant" =  [`get_constant_schedule`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule)
    - "constant_with_warmup" = [`get_constant_schedule_with_warmup`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/optimizer_schedules#transformers.get_constant_schedule_with_warmup)

- **`lr_scheduler_kwargs`** (`dict` 또는 `str`, *선택*, 기본값 `None`):

    lr_scheduler의 추가 인수입니다. 가능한 값은 각 스케줄러의 문서를 참고하세요.

- **`warmup_steps`** (`int` 또는 `float`, *선택*, 기본값 0):

    0에서 `learning_rate`까지 선형 워밍업의 스텝 수입니다. 워밍업은 초기 단계의 학습을 안정시키는 데 도움이 됩니다. 다음 중 하나일 수 있습니다.

    - 정수: 정확한 워밍업 스텝 수
    - [0, 1) 범위의 float: 총 학습 스텝에 대한 비율로 해석

> 옵티마이저

- **`optim`** (`str` 또는 `training_args.OptimizerNames`, *선택*, 기본값 `"adamw_torch"` (torch>=2.8에서는 `"adamw_torch_fused"`)):

    사용할 옵티마이저입니다. 일반적인 옵션은 다음과 같습니다.

    - `"adamw_torch"`: PyTorch의 AdamW(권장 기본값)
    - `"adamw_torch_fused"`: 융합된 AdamW 커널
    - `"adamw_hf"`: HuggingFace의 AdamW 구현
    - `"sgd"`: 모멘텀이 있는 확률적 경사 하강법
    - `"adafactor"`: 대규모 모델을 위한 메모리 효율적 옵티마이저
    - `"adamw_8bit"`: 8비트 AdamW(bitsandbytes 필요)
        전체 목록은 `OptimizerNames`를 참고하세요.

- **`optim_args`** (`str`, *선택*):

    AnyPrecisionAdamW, AdEMAMix, GaLore 같은 옵티마이저에 제공되는 선택적 인수입니다.

- **`weight_decay`** (`float`, *선택*, 기본값 0):

    (손실 함수가 아니라) 옵티마이저가 적용하는 가중치 감쇠 계수입니다. 큰 가중치에 페널티를 주어 과적합을 방지하는 L2 정규화를 추가합니다. 편향과 LayerNorm 매개변수에서는 자동으로 제외됩니다. 일반적인 값: 0.01(표준), 0.1(더 강한 정규화), 0.0(정규화 없음).

- **`adam_beta1`** (`float`, *선택*, 기본값 0.9):

    Adam 기반 옵티마이저에서 1차 모멘트 추정값(모멘텀)의 지수 감쇠율입니다. 그래디언트 이력을 얼마나 유지할지 제어합니다.

- **`adam_beta2`** (`float`, *선택*, 기본값 0.999):

    Adam 기반 옵티마이저에서 2차 모멘트 추정값(분산)의 지수 감쇠율입니다. 적응형 학습률 스케일링을 제어합니다.

- **`adam_epsilon`** (`float`, *선택*, 기본값 1e-8):

    Adam 기반 옵티마이저에서 수치 안정성을 위한 엡실론 값입니다. 업데이트 규칙의 분모에서 0으로 나누는 것을 방지합니다.

- **`optim_target_modules`** (`Union[str, list[str]]`, *선택*):

    최적화할 대상 모듈, 즉 학습하려는 모듈의 이름입니다. 현재 [GaLore 알고리즘](https://huggingface.co/papers/2403.03507)과 [APOLLO 알고리즘](https://huggingface.co/papers/2412.05270)에 사용합니다. 자세한 내용은 [GaLore 구현](https://github.com/jiaweizzhao/GaLore)과 [APOLLO 구현](https://github.com/zhuhanqing/APOLLO)을 참고하세요. 유효한 GaLore 또는 APOLLO 옵티마이저(예: "apollo_adamw", "galore_adamw", "galore_adamw_8bit", "galore_adafactor" 중 하나)를 전달하고, 대상 모듈이 `nn.Linear` 모듈뿐인지 확인해야 합니다.

> 정규화와 학습 안정성

- **`gradient_accumulation_steps`** (`int`, *선택*, 기본값 1):

    역전파/업데이트 패스를 수행하기 전에 그래디언트를 누적할 업데이트 스텝 수입니다. 추가 메모리 없이 더 큰 배치 크기를 흉내 냅니다. 유효 배치 크기 = `per_device_train_batch_size × num_devices × gradient_accumulation_steps`.

    !!! tip

        그래디언트 누적을 사용할 때 "스텝" 하나는 역전파가 있는 스텝 하나로 셉니다. 따라서 로깅, 평가, 저장은 `gradient_accumulation_steps × xxx_step`개의 학습 예제마다 이루어집니다.


- **`average_tokens_across_devices`** (`bool`, *선택*, 기본값 `True`):

    장치 전체에서 토큰의 평균을 낼지 여부입니다. 활성화하면 정확한 손실 계산을 위해 all_reduce로 num_tokens_in_batch를 동기화합니다. 참고 자료: https://github.com/huggingface/transformers/issues/34242

- **`max_grad_norm`** (`float`, *선택*, 기본값 1.0):

    그래디언트 클리핑의 최대 그래디언트 노름입니다. 역전파 후, 옵티마이저 스텝 전에 적용됩니다. 전역 노름이
    이 임곗값을 초과하면 그래디언트를 축소해 그래디언트 폭발을 방지합니다. 클리핑을 비활성화하려면 0으로 설정하세요.
    일반적인 값: 1.0(표준), 0.5(더 보수적), 5.0(덜 공격적).

- **`label_smoothing_factor`** (`float`, *선택*, 기본값 0.0):

    과신을 방지하기 위한 레이블 평활화 계수입니다. 하드 0/1 목표를 소프트 목표로 바꿉니다. 0은 `ε/num_labels`가 되고 1은 `1 - ε + ε/num_labels`가 되며, 여기서 ε = `label_smoothing_factor`입니다. 0은 평활화하지 않는다는 뜻입니다. 일반적인 범위: 0.0~0.1.

> 혼합 정밀도 학습

- **`bf16`** (`bool`, *선택*, 기본값 `False`):

    bfloat16(BF16) 혼합 정밀도 학습을 활성화합니다. 수치 안정성이 더 좋고 손실 스케일링이 필요하지 않으므로 일반적으로 FP16보다 선호됩니다.

- **`fp16`** (`bool`, *선택*, 기본값 `False`):

    float16(FP16) 혼합 정밀도 학습을 활성화합니다. 하드웨어가 지원하면 대신 BF16을 사용하는 것을 고려하세요.

- **`bf16_full_eval`** (`bool`, *선택*, 기본값 `False`):

    평가에 (혼합 정밀도가 아니라) 전체 BF16 정밀도를 사용합니다. 더 빠르고 메모리를 절약하지만 지표 값에 약간 영향을 줄 수 있습니다. 평가 중에만 적용됩니다.

- **`fp16_full_eval`** (`bool`, *선택*, 기본값 `False`):

    평가에 (혼합 정밀도가 아니라) 전체 FP16 정밀도를 사용합니다. 더 빠르고 메모리를 절약하지만 지표 값에 약간 영향을 줄 수 있습니다. 평가 중에만 적용됩니다.

- **`tf32`** (`bool`, *선택*):

    Ampere 및 그 이후 GPU에서 TensorFloat-32(TF32) 모드를 활성화합니다. TF32는 행렬 곱셈에 (FP32의 23비트 대신) 19비트 정밀도를 사용해 무시할 만한 정확도 손실로 최대 8배의 속도 향상을 제공합니다. 기본값은 PyTorch 버전에 따라 다릅니다. [TF32 문서](https://huggingface.co/docs/transformers/perf_train_gpu_one#tf32)를 참고하세요.

> 활성화 체크포인팅

- **`activation_checkpointing`** (`bool`, *선택*, 기본값 `False`):

    계산량을 늘리는 대신 메모리를 줄이는 활성화 체크포인팅을 활성화합니다. 순전파 중에 활성화를 비우고 역전파 중에 다시 계산해 메모리 사용량을 줄입니다. 학습이 ~20% 느려지는 대신 더 큰 모델이나 배치 크기를 학습할 수 있습니다.

- **`activation_checkpointing_kwargs`** (`dict`, *선택*, 기본값 `None`):

    `activation_checkpointing_enable()`에 전달되는 키워드 인수입니다. `every_n_layers`는 모든 디코더 레이어 대신 n번째 디코더 레이어마다만 체크포인팅합니다. `1`은 일반적인 전부 아니면 전무 방식의 동작이고, 값이 클수록 메모리를 일부 내주고 속도를 얻습니다. `offload`는 저장된 활성화를 고정된 호스트 메모리에 보관해 `layers x sequence x hidden` 바이트의 장치 메모리를 확보하지만 스텝이 느려집니다. 다른 모든 키는 `torch.utils.checkpoint.checkpoint`로 전달됩니다.

- **`gradient_checkpointing`** (`bool`, *선택*):

    `activation_checkpointing`의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

- **`gradient_checkpointing_kwargs`** (`dict`, *선택*):

    `activation_checkpointing_kwargs`의 사용 중단된 별칭으로, v6에서 제거될 예정입니다.

> 컴파일

- **`torch_compile`** (`bool`, *선택*, 기본값 `False`):

    더 빠른 학습을 위해 PyTorch 2.0의 `torch.compile()`로 모델을 컴파일합니다. 코드를 변경하지 않고 20-50%의 속도 향상을 제공할 수 있습니다. `torch_compile_backend` 또는 `torch_compile_mode`를 지정하지 않으면 기본 컴파일 설정을 사용합니다.

- **`torch_compile_backend`** (`str`, *선택*):

    `torch.compile()`의 백엔드입니다. 설정하면 `torch_compile`이 자동으로 활성화됩니다. 옵션에는 `"inductor"`(기본값), `"aot_eager"`, `"cudagraphs"`가 있습니다. 백엔드는 PyTorch 버전에 따라 다르므로 사용할 수 있는 옵션은 PyTorch 문서를 참고하세요.

- **`torch_compile_mode`** (`str`, *선택*):

    `torch.compile()`의 컴파일 모드입니다. 설정하면 `torch_compile`이 자동으로 활성화됩니다. 옵션: `"default"`, `"reduce-overhead"`(파이썬 오버헤드 최소화), `"max-autotune"`(공격적인 최적화, 더 느린 컴파일 시간).

> 커널

- **`use_liger_kernel`** (`bool`, *선택*, 기본값 `False`):

    [Liger Kernel](https://github.com/linkedin/Liger-Kernel) 최적화를 활성화합니다. 다중 GPU 처리량을 ~20% 높이고 메모리 사용량을 ~60% 줄입니다. Flash Attention, FSDP, DeepSpeed와 함께 작동합니다. 현재 Llama, Mistral, Mixtral, Gemma 모델을 지원합니다.

- **`liger_kernel_config`** (`Optional[dict]`, *선택*):

    Liger Kernel의 설정입니다. `_apply_liger_kernel_to_instance()`에 kwargs로 전달됩니다. 옵션에는 일반적으로 `"rope"`, `"swiglu"`, `"cross_entropy"`, `"fused_linear_cross_entropy"`, `"rms_norm"`이 있습니다. `None`이면 기본 설정을 사용합니다.

> 추가 최적화

- **`use_cache`** (`bool`, *선택*, 기본값 `False`):

    모델의 캐시를 활성화할지 여부입니다. 학습에는 `cache`를 사용하는 일부 PEFT 방법을 제외하면 보통 필요하지 않습니다.

- **`neftune_noise_alpha`** (`Optional[float]`):

    `None`이 아니면 NEFTune 노이즈 임베딩을 활성화합니다. 이는 지시 파인튜닝에서 모델 성능을 크게 향상시킬 수 있습니다. [원 논문](https://huggingface.co/papers/2310.05914)과 [원본 코드](https://github.com/neelsjain/NEFTune)를 확인하세요. transformers의 `PreTrainedModel`과 peft의 `PeftModel`을 지원합니다. 원 논문에서는 [5.0, 15.0] 범위의 값을 사용했습니다.

- **`torch_empty_cache_steps`** (`int`, *선택*):

    `torch.<device>.empty_cache()`를 호출하기 전에 기다릴 스텝 수입니다. 설정하지 않거나 None으로 설정하면 캐시를 비우지 않습니다. 약 [10% 느린 성능](https://github.com/huggingface/transformers/issues/31372)을 대가로 최대 VRAM 사용량을 낮춰 CUDA 메모리 부족 오류를 피하는 데 도움이 될 수 있습니다. auto_find_batch_size (`bool`, *선택*, 기본값 `False`) 지수 감쇠를 통해 메모리에 맞는 학습 배치 크기를 자동으로 찾아 CUDA 메모리 부족 오류를 피할지 여부입니다. 평가 배치 크기는 조정하지 않습니다.

> 로깅과 학습 모니터링

- **`logging_strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"steps"`):

    학습 중에 사용할 로깅 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 로깅하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 로깅합니다.
    - `"steps"`: `logging_steps`마다 로깅합니다.

- **`logging_steps`** (`int` 또는 `float`, *선택*, 기본값 500):

    `logging_strategy="steps"`일 때 두 로그 사이의 업데이트 스텝 수입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`logging_first_step`** (`bool`, *선택*, 기본값 `False`):

    첫 번째 `global_step`을 로깅할지 여부입니다.

- **`log_on_each_node`** (`bool`, *선택*, 기본값 `True`):

    다중 노드 분산 학습에서 `log_level`을 사용해 노드마다 한 번 로깅할지, 메인 노드에서만 로깅할지 여부입니다.

- **`logging_nan_inf_filter`** (`bool`, *선택*, 기본값 `True`):

    로깅할 때 NaN 및 Inf 손실을 걸러냅니다. `True`이면 NaN/Inf 학습 손실을 최근의 유효한 손실 평균으로 바꾸고, NaN/Inf 배치(예: 레이블 토큰이 없는 배치)를 평가 손실에서 제외합니다. 그래디언트 계산에는 영향을 주지 않고 로깅에만 영향을 줍니다.

- **`include_num_input_tokens_seen`** (`Optional[Union[str, bool]]`, *선택*, 기본값 "no"):

    본 입력 토큰 수를 추적할지 여부입니다. ["all", "non_padding", "no"] 중 하나이거나 "all" 또는 "no"에 매핑되는 불리언 값이어야 합니다. gather 연산을 호출해야 하므로 분산 학습에서는 더 느릴 수 있습니다.

> 로깅

- **`log_level`** (`str`, *선택*, 기본값 `passive`):

    메인 프로세스의 로깅 수준입니다. 옵션: `"debug"`, `"info"`, `"warning"`, `"error"`, `"critical"` 또는 `"passive"`(현재 Transformers 로깅 수준을 변경하지 않으며, 그 기본값은 `"warning"`)

- **`log_level_replica`** (`str`, *선택*, 기본값 `"warning"`):

    분산 학습에서 복제 프로세스의 로깅 수준입니다. 옵션은 `log_level`과 같습니다.

- **`disable_tqdm`** (`bool`, *선택*):

    tqdm 진행률 표시줄을 비활성화합니다. `log_level`이 warning 이하이면 기본값은 `True`, 그렇지 않으면 `False`입니다.

> 실험 추적 통합

- **`report_to`** (`str` 또는 `list[str]`, *선택*, 기본값 `"none"`):

    결과와 로그를 보고할 통합의 리스트입니다. 지원되는 플랫폼은 `"azure_ml"`, `"clearml"`, `"codecarbon"`, `"comet_ml"`, `"dagshub"`, `"dvclive"`, `"flyte"`, `"mlflow"`, `"swanlab"`, `"tensorboard"`, `"trackio"`, `"wandb"`입니다. 설치된 모든 통합에 보고하려면 `"all"`을, 통합을 사용하지 않으려면 `"none"`을 사용하세요.

- **`run_name`** (`str`, *선택*):

    실행의 설명자입니다. 일반적으로 [trackio](https://github.com/gradio-app/trackio), [wandb](https://www.wandb.com/), [mlflow](https://www.mlflow.org/), [comet](https://www.comet.com/site), [swanlab](https://swanlab.cn) 로깅에 사용합니다.

- **`project`** (`str`, *선택*, 기본값 `"huggingface"`):

    로깅에 사용할 프로젝트의 이름입니다. 현재 Trackio만 사용합니다.

- **`trackio_space_id`** (`str` 또는 `None`, *선택*, 기본값 `None`):

    Gradio 기반 Space로 실시간 Trackio 로깅에 사용할 Hugging Face Space ID입니다. `'username/reponame'` 또는 `'orgname/reponame'` 같은 전체 Space 이름이거나 `'reponame'`만(현재 로그인한 사용자의 네임스페이스에 Space가 생성됨) 지정해야 합니다. `None`이면 지표는 **로컬** 디렉터리에만 로깅됩니다(허브에 Space 없음). 해당 Gradio Space에는 Trackio **Bucket**에 대한 **읽기 및 쓰기** 권한이 있으며, 이는 학습이 **진행 중**일 때 필요한 것입니다. 예를 들어 일부만 진행된 실행을 **재개**하거나 여러 머신의 **로그를 집계**하는 경우입니다. `hub_private_repo=True`로 설정하거나 조직의 기본값이 비공개 Space 생성이 아닌 한 Space는 **공개**됩니다.

- **`trackio_bucket_id`** (`str` 또는 `None`, *선택*, 기본값 `None`):

    Trackio의 선택적 Hugging Face Bucket id입니다. 설정하지 않으면 Trackio가 자동으로 정합니다. Gradio Space(`trackio_space_id`)와 함께, 그리고 정적 Space를 배포할 때(`trackio_static_space_id`가 `False`가 아닐 때) 사용합니다.

- **`trackio_static_space_id`** (`str`, `False` 또는 `None`, *선택*, 기본값 `None`):

    학습이 완료된 뒤 생성되는 정적 Space에 사용할 Hugging Face Space ID입니다. `'username/reponame'` 또는 `'orgname/reponame'` 같은 전체 Space 이름이거나 `'reponame'`만(현재 로그인한 사용자의 네임스페이스에 Space가 생성됨) 지정해야 합니다. False이면 정적 Space를 생성하지 않습니다. None이고 모델이 허브에 푸시되면 기본 이름으로 정적 Space가 생성되고 모델 카드에서 링크됩니다. `hub_private_repo=True`로 설정하거나 조직의 기본값이 비공개 Space 생성이 아닌 한 Space는 공개됩니다.

> 평가

- **`eval_strategy`** (`str` 또는 [`IntervalStrategy`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.IntervalStrategy), *선택*, 기본값 `"no"`):

    평가를 실행할 시점입니다. 옵션은 다음과 같습니다.

    - `"no"`: 학습 중에 평가하지 않음
    - `"steps"`: `eval_steps`마다 평가
    - `"epoch"`: 각 에폭이 끝날 때 평가

- **`eval_steps`** (`int` 또는 `float`, *선택*):

    `eval_strategy="steps"`일 때 두 평가 사이의 업데이트 스텝 수입니다. 설정하지 않으면 기본값은 `logging_steps`와 같은 값입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`eval_delay`** (`float`, *선택*):

    eval_strategy에 따라, 첫 번째 평가를 수행할 수 있을 때까지 기다릴 에폭 또는 스텝 수입니다.

- **`per_device_eval_batch_size`** (`int`, *선택*, 기본값 8):

    평가할 때 장치 가속기 코어/CPU당 배치 크기입니다.

- **`prediction_loss_only`** (`bool`, *선택*, 기본값 `False`):

    평가를 수행하고 예측을 생성할 때 손실만 반환합니다.

- **`eval_on_start`** (`bool`, *선택*, 기본값 `False`):

    검증 스텝이 올바르게 작동하는지 확인하기 위해 학습 전에 평가 스텝(기본 점검)을 수행할지 여부입니다.

- **`eval_do_concat_batches`** (`bool`, *선택*, 기본값 `True`):

    배치 전체에서 입력/손실/레이블/예측을 재귀적으로 연결할지 여부입니다. `False`이면 대신 각 배치를 분리한 상태로 리스트에 저장합니다.

- **`eval_use_gather_object`** (`bool`, *선택*, 기본값 `False`):

    모든 장치의 객체로 이루어진 중첩 리스트/튜플/딕셔너리에서 객체를 재귀적으로 모을지 여부입니다. 사용자가 텐서만 반환하는 것이 아닌 경우에만 활성화해야 하며, PyTorch는 이를 적극적으로 권장하지 않습니다. 컴퓨터 비전 작업처럼 레이블 구조가 표준이 아닐 때 유용합니다.

- **`eval_accumulation_steps`** (`int`, *선택*):

    결과를 CPU로 옮기기 전에 출력 텐서를 누적할 예측 스텝 수입니다. 설정하지 않으면 전체 예측을 장치 가속기에 누적한 뒤 CPU로 옮깁니다(더 빠르지만 메모리가 더 많이 필요함).

> 지표 계산

- **`include_for_metrics`** (`list[str]`, *선택*, 기본값 `[]`):

    지표 계산에 필요한 경우 `compute_metrics` 함수에 추가 데이터를 포함합니다. `include_for_metrics` 리스트에 추가할 수 있는 옵션은 다음과 같습니다.

    - `"inputs"`: 모델에 전달된 입력 데이터로, 입력에 의존하는 지표를 계산하기 위한 것입니다.
    - `"loss"`: 평가 중에 계산된 손실 값으로, 손실에 의존하는 지표를 계산하기 위한 것입니다.

- **`batch_eval_metrics`** (`bool`, *선택*, 기본값 `False`):

    `True`로 설정하면 평가는 모든 평가 로짓을 메모리에 저장하는 대신 각 배치가 끝날 때 compute_metrics를 호출해 통계를 누적합니다. `True`로 설정하면 불리언 인수 `compute_result`를 받는 compute_metrics 함수를 전달해야 하며, 이 인수에 `True`가 전달되면 평가 세트 전체에서 누적한 배치 수준 요약 통계로 최종 전역 요약 통계를 계산합니다.

> 체크포인트와 저장

- **`save_only_model`** (`bool`, *선택*, 기본값 `False`):

    옵티마이저/스케줄러/RNG 상태 없이 모델 가중치만 저장합니다. 체크포인트 크기를 크게 줄이지만 체크포인트에서 학습을 재개할 수 없습니다. 학습을 계속하지 않고 추론에 학습된 모델만 필요할 때 사용하세요. 이 옵션을 `True`로 설정하면 `from_pretrained`로만 모델을 불러올 수 있습니다.

- **`save_strategy`** (`str` 또는 `SaveStrategy`, *선택*, 기본값 `"steps"`):

    학습 중에 사용할 체크포인트 저장 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 저장하지 않습니다.
    - `"epoch"`: 각 에폭이 끝날 때 저장합니다.
    - `"steps"`: `save_steps`마다 저장합니다.
    - `"best"`: 새로운 `best_metric`을 달성할 때마다 저장합니다.

- **`save_steps`** (`int` 또는 `float`, *선택*, 기본값 500):

    `save_strategy="steps"`일 때 두 체크포인트 저장 사이의 업데이트 스텝 수입니다. 정수 또는 `[0,1)` 범위의 float이어야 합니다. 1보다 작으면 총 학습 스텝에 대한 비율로 해석합니다.

- **`save_on_each_node`** (`bool`, *선택*, 기본값 `False`):

    다중 노드 분산 학습을 수행할 때 각 노드에 모델과 체크포인트를 저장할지, 메인 노드에만 저장할지 여부입니다. 파일이 각 노드에서 같은 이름으로 저장되므로, 서로 다른 노드가 같은 저장소를 사용하는 경우에는 활성화하지 않아야 합니다.

- **`save_total_limit`** (`int`, *선택*):

    유지할 최대 체크포인트 수입니다. `output_dir`에서 더 오래된 체크포인트를 삭제합니다. `load_best_model_at_end=True`이면 가장 최근 체크포인트와 함께 최고 체크포인트가 항상 유지됩니다. 예를 들어 `save_total_limit=5`는 가장 최근 4개와 최고 체크포인트를 유지합니다.

- **`enable_jit_checkpoint`** (`bool`, *선택*, 기본값 `False`):

    선점 가능한 워크로드에서 정상적으로 종료하기 위해 SIGTERM 신호에 대한 적시(Just-In-Time) 체크포인팅을 활성화합니다. **중요**: 충분한 시간을 허용하도록 오케스트레이터의 정상 종료 기간을 설정하세요. Kubernetes의 경우 `terminationGracePeriodSeconds`를 설정하세요(기본값 30초는 보통 부족함). Slurm의 경우 `--signal=TERM@<seconds>`를 사용하세요. 필요한 유예 기간 ≥ 가장 긴 반복 시간 + 체크포인트 저장 시간.

> Hugging Face 허브 통합

- **`push_to_hub`** (`bool`, *선택*, 기본값 `False`):

    모델을 저장할 때마다 허브에 푸시할지 여부입니다. 활성화하면 `output_dir`은 저장소(`hub_model_id`로 결정)와 동기화되는 git 디렉터리가 되고, 저장이 실행될 때마다(`save_strategy`에 따라 다름) 내용이 푸시됩니다. [`save_model`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.save_model)을 호출해도 푸시가 실행됩니다.

- **`hub_token`** (`str`, *선택*):

    모델을 허브에 푸시하는 데 사용할 토큰입니다. 기본값은 `hf auth login`으로 얻은 캐시 폴더의 토큰입니다.

- **`hub_private_repo`** (`bool`, *선택*):

    저장소를 비공개로 만들지 여부입니다. `None`(기본값)이면 조직의 기본값이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다. Hugging Face Spaces 배포를 활성화한 Trackio에 보고하는 경우, 같은 로직이 Space의 비공개 여부를 결정합니다.

- **`hub_model_id`** (`str`, *선택*):

    로컬 *output_dir*과 동기화할 저장소의 이름입니다. 단순한 모델 ID일 수 있으며, 이 경우 모델은 사용자의 네임스페이스에 푸시됩니다. 그렇지 않으면 전체 저장소 이름(예: `"user_name/model"`)이어야 하며, 이를 통해 `"organization_name/model"`처럼 자신이 속한 조직에 푸시할 수 있습니다. 기본값은 `user_name/output_dir_name`이며, *output_dir_name*은 `output_dir`의 이름입니다.

- **`hub_strategy`** (`str` 또는 `HubStrategy`, *선택*, 기본값 `"every_save"`):

    허브에 무엇을 언제 푸시할지 정의합니다. 옵션은 다음과 같습니다.

    - `"end"`: 학습이 끝날 때만 푸시
    - `"every_save"`: 저장할 때마다 푸시(학습을 차단하지 않도록 비동기)
    - `"checkpoint"`: `"every_save"`와 같고, 쉽게 재개할 수 있도록 최신 체크포인트도 `"last-checkpoint"` 하위 폴더에 푸시
    - `"all_checkpoints"`: 체크포인트가 나타나는 대로 모두 푸시

- **`hub_always_push`** (`bool`, *선택*, 기본값 `False`):

    이 값이 `True`가 아니면 `Trainer`는 이전 푸시가 끝나지 않았을 때 체크포인트 푸시를 건너뜁니다.

- **`hub_revision`** (`str`, *선택*):

    허브에 푸시할 때 사용할 리비전입니다. 브랜치 이름, 태그 또는 커밋 해시일 수 있습니다.

> 최고 모델 추적

- **`load_best_model_at_end`** (`bool`, *선택*, 기본값 `False`):

    학습이 끝날 때 최고 체크포인트를 불러옵니다. `eval_strategy`를 설정해야 합니다. 활성화하면 최고 체크포인트가 항상 저장됩니다(`save_total_limit` 참고).

    !!! tip

        `True`이면 `save_strategy`가 `eval_strategy`와 일치해야 합니다(`save_strategy`가 `"best"`인 경우 제외). `"steps"`를 사용하는 경우 `save_steps`는 `eval_steps`의 배수여야 합니다.


- **`metric_for_best_model`** (`str`, *선택*):

    `load_best_model_at_end=True`일 때 모델을 비교하는 데 사용할 지표입니다. `"eval_"` 접두사가 있든 없든 평가가 반환하는 지표 이름이어야 합니다. 기본값은 `"loss"`입니다. 이를 설정하면 이름이 `"loss"`로 끝나지 않는 한 `greater_is_better`의 기본값은 `True`가 됩니다. 예: `"accuracy"`, `"f1"`, `"eval_bleu"`.

- **`greater_is_better`** (`bool`, *선택*):

    지표 값이 높을수록 더 좋은지 여부입니다. 기본값은 `metric_for_best_model`에 따라 달라집니다. 지표 이름이 `"loss"`로 끝나지 않으면 `True`, 그렇지 않으면 `False`입니다.

> 학습 재개

- **`ignore_data_skip`** (`bool`, *선택*, 기본값 `False`):

    학습을 재개할 때 이전 상태에 도달하기 위해 데이터셋을 빨리 감는 과정을 건너뜁니다. `True`이면 학습이 데이터셋의 처음부터 시작됩니다(더 빨리 재개되지만 결과가 중단된 학습과 일치하지 않음). `False`이면 이미 본 데이터를 건너뜁니다(더 느리게 재개되지만 정확히 이어짐).

- **`restore_callback_states_from_checkpoint`** (`bool`, *선택*, 기본값 `False`):

    재개할 때 체크포인트에서 콜백 상태를 복원합니다. `True`이면 체크포인트에 있는 경우 Trainer에 전달된 콜백을 재정의합니다.

> 재현성 full_determinism (`bool`, *선택*, 기본값 `False`)
    `True`이면 분산 학습에서 재현 가능한 결과를 보장하기 위해 [`set_seed`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.set_seed) 대신 [`enable_full_determinism`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/trainer_utils#transformers.enable_full_determinism)을
    호출합니다. 중요: 성능에 부정적인 영향을 주므로 디버깅에만 사용하세요.

- **`seed`** (`int`, *선택*, 기본값 42):

    학습이 시작될 때 설정할 무작위 시드입니다. 실행 간 재현성을 보장하려면, 모델에 무작위로 초기화되는 매개변수가 있는 경우 [`model_init`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer.model_init) 함수를 사용해 모델을 인스턴스화하세요.

- **`data_seed`** (`int`, *선택*):

    데이터 샘플러에 사용할 무작위 시드입니다. 설정하지 않으면 데이터 샘플링용 난수 생성기는 `seed`와 같은 시드를 사용합니다. 모델 시드와 독립적으로 데이터 샘플링의 재현성을 보장하는 데 사용할 수 있습니다.

> 하드웨어 설정

- **`use_cpu`** (`bool`, *선택*, 기본값 `False`):

    cpu를 사용할지 여부입니다. False로 설정하면 사용할 수 있는 torch 장치/백엔드를 사용합니다.

> Accelerate 설정

- **`accelerator_config`** (`str`, `dict` 또는 `AcceleratorConfig`, *선택*):

    내부 Accelerate 통합의 설정입니다. 다음 중 하나일 수 있습니다.

    - JSON 설정 파일의 경로: `"accelerator_config.json"`
    - 설정 옵션이 담긴 딕셔너리
    - `AcceleratorConfig` 인스턴스
        주요 옵션은 다음과 같습니다.
    - `split_batches` (`bool`, 기본값 `False`): 배치를 여러 장치에 나눌지 여부입니다.
          `True`이면 실제 배치 크기는 모든 장치에서 같습니다(총합은 num_processes로 나누어떨어져야 함).
          `False`이면 각 장치가 지정된 배치 크기를 받습니다.
    - `dispatch_batches` (`bool`): `True`이면 메인 프로세스만 데이터로더를 순회하고 배치를 장치에
          전달합니다. `IterableDataset`의 경우 기본값은 `True`, 그렇지 않으면
          `False`입니다.
    - `even_batches` (`bool`, 기본값 `True`): 모든 워커가 같은 배치 크기를 받도록 데이터셋 시작 부분의
          샘플을 복제합니다.
    - `use_seedable_sampler` (`bool`, 기본값 `True`): 재현성을 위해 시드를 완전히 설정할 수 있는 무작위
          샘플러를 사용합니다.
    - `use_configured_state` (`bool`, 기본값 `False`): 새로 생성하는 대신 미리 초기화된
          `AcceleratorState`/`PartialState`를 사용합니다. 하이퍼파라미터 튜닝에서 문제를 일으킬 수
          있습니다.

- **`parallelism_config`** (`ParallelismConfig`, *선택*):

    학습 실행의 병렬화 설정입니다. Accelerate `1.10.1`이 필요합니다.

> 데이터로더

- **`dataloader_drop_last`** (`bool`, *선택*, 기본값 `False`):

    마지막 불완전한 배치를 버릴지 여부입니다(데이터셋의 길이가 배치 크기로 나누어떨어지지 않는 경우).

- **`dataloader_num_workers`** (`int`, *선택*, 기본값 0):

    데이터 불러오기에 사용할 하위 프로세스 수입니다(PyTorch만). 0은 데이터를 메인 프로세스에서 불러온다는 뜻입니다.

- **`dataloader_pin_memory`** (`bool`, *선택*, 기본값 `True`):

    데이터로더에서 메모리를 고정할지 여부입니다. 기본값은 `True`입니다.

- **`dataloader_persistent_workers`** (`bool`, *선택*, 기본값 `False`):

    True이면 데이터셋을 한 번 소비한 뒤에도 데이터로더가 워커 프로세스를 종료하지 않습니다. 이를 통해 워커의 Dataset 인스턴스를 유지할 수 있습니다. 학습 속도를 높일 수 있지만 RAM 사용량이 늘어납니다. 기본값은 `False`입니다.

- **`dataloader_prefetch_factor`** (`int`, *선택*):

    각 워커가 미리 불러오는 배치 수입니다. 2는 모든 워커에 걸쳐 총 2 * num_workers개의 배치를 미리 가져온다는 뜻입니다.

- **`dataloader_multiprocessing_context`** (`str`, *선택*):

    데이터 불러오기 워커에 사용할 멀티프로세싱 시작 방법입니다(`"fork"`, `"spawn"` 또는 `"forkserver"`). 기본값은 PyTorch의 기본 시작 방법이지만, `dataloader_num_workers > 1`인 MPS에서는 `"fork"`가 기본값입니다. 객체가 fork에 안전하지 않은 소스(예: `pyarrow`를 통한 HDFS)에서 스트리밍할 때는 `"spawn"`을 사용하세요. `"spawn"`에서는 모든 사용자 정의 `collate_fn` 또는 데이터셋 코드를 모듈 수준에서 임포트할 수 있어야 합니다(람다/클로저 불가).

- **`dataloader_in_order`** (`bool`, *선택*, 기본값 `True`):

    `True`이면 데이터로더는 워커에 작업을 전달한 순서대로 배치를 내놓습니다. 준비되는 즉시 배치를 내놓으려면 `False`로 설정하세요. 그러면 `IterableDataset` 스트리밍 워크로드의 꼬리 지연 시간을 줄일 수 있습니다. PyTorch >= 2.6이 필요합니다.

- **`remove_unused_columns`** (`bool`, *선택*, 기본값 `True`):

    모델의 forward 메서드가 사용하지 않는 열을 자동으로 제거할지 여부입니다.

- **`label_names`** (`list[str]`, *선택*):

    입력 딕셔너리에서 레이블에 해당하는 키의 리스트입니다. 기본값은 결국 모델이 받는 인수 이름 중 "label"이라는 단어를 포함하는 이름의 리스트이지만, 사용하는 모델이 `XxxForQuestionAnswering` 중 하나이면 `["start_positions", "end_positions"]` 키도 포함합니다. 사용자 정의 레이블 이름을 사용하거나 모델의 `forward`가 여러 레이블 텐서를 소비하는 경우(예: 추출형 QA)에만 `label_names`를 지정해야 합니다.

- **`train_sampling_strategy`** (`str`, *선택*, 기본값 `"random"`):

    학습 데이터로더에 사용할 샘플러입니다. 가능한 값은 다음과 같습니다.

    - `"random"`: `RandomSampler`를 사용합니다(기본값).
    - `"sequential"`: `SequentialSampler`를 사용합니다.
    - `"group_by_length"`: `LengthGroupedSampler`를 사용해 길이가 대략 같은 샘플을 묶습니다
        (패딩을 최소화하고 효율을 높이기 위해).
    - `"batch_rebalance"`: `BatchRebalanceSampler`를 사용해 각 유효 배치 안에서 장치와 그래디언트 누적 스텝 전체의
        패딩된 토큰 비용을 균형 있게 맞추며, `"group_by_length"`에 비해 패딩 낭비와 최대 메모리를 줄입니다.
        현재는 데이터 병렬 학습에서만 지원됩니다
        (텐서 병렬화는 아직 지원되지 않음).

    참고: `IterableDataset`을 사용하면 이 인수는 무시됩니다.

- **`length_column_name`** (`str`, *선택*, 기본값 `"length"`):

    미리 계산된 길이의 열 이름입니다. 열이 있으면 길이별 그룹화는 학습 시작 시 길이를 계산하는 대신 이 값을 사용합니다. `train_sampling_strategy`가 `"group_by_length"` 또는 `"batch_rebalance"`이고 데이터셋이 `Dataset`의 인스턴스인 경우가 아니면 무시됩니다.

> DDP(DistributedDataParallel)

- **`ddp_find_unused_parameters`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `find_unused_parameters` 플래그의 값입니다. 그래디언트 체크포인팅을 사용하면 기본값은 `False`, 그렇지 않으면 `True`입니다.

- **`ddp_bucket_cap_mb`** (`int`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `bucket_cap_mb` 플래그의 값입니다.

- **`ddp_broadcast_buffers`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `broadcast_buffers` 플래그의 값입니다. 그래디언트 체크포인팅을 사용하면 기본값은 `False`, 그렇지 않으면 `True`입니다.

- **`ddp_static_graph`** (`bool`, *선택*):

    분산 학습을 사용할 때 `DistributedDataParallel`에 전달되는 `static_graph` 플래그의 값입니다.

- **`ddp_backend`** (`str`, *선택*):

    분산 학습에 사용할 백엔드입니다. `"nccl"`, `"mpi"`, `"xccl"`, `"gloo"`, `"hccl"` 중 하나여야 합니다.

- **`ddp_timeout`** (`int`, *선택*, 기본값 1800):

    `torch.distributed.init_process_group` 호출의 타임아웃으로, 분산 실행에서 느린 연산을 수행할 때 GPU 소켓 타임아웃을 피하는 데 사용합니다. 자세한 내용은 [PyTorch 문서](https://pytorch.org/docs/stable/distributed.html#torch.distributed.init_process_group)를 참고하세요.

> FSDP(완전 샤딩 데이터 병렬)

- **`fsdp`** (`bool`, *선택*, 기본값 `None`):

    분산 학습을 위해 PyTorch 완전 샤딩 데이터 병렬(FSDP)을 활성화합니다. FSDP를 활성화하려면 `True`를 전달하세요.

- **`fsdp_config`** (`str` 또는 `dict`, *선택*):

    `fsdp`를 활성화한 경우의 설정입니다. `fsdp_config.json` 같은 JSON 설정 파일의 경로 또는 이미 불러온 딕셔너리를 전달하세요.

    지원되는 키:

    - version (`int`, *선택*, 기본값 `2`):
          사용할 FSDP 버전입니다(FSDP2는 `2`, 레거시 FSDP1은 `1`).
    - reshard_after_forward (`bool`, *선택*, 기본값 `True`):
          순전파 후에 매개변수를 다시 샤딩할지 여부입니다. `False`로 설정하면 순전파와 역전파 사이에 매개변수를 모은
          상태로 유지해 다시 all-gather하지 않지만 최대 메모리 사용량이 늘어납니다.
    - cpu_offload (`bool`, *선택*, 기본값 `False`):
          GPU 메모리를 절약하기 위해 사용하지 않을 때 매개변수와 그래디언트를 CPU로 오프로드합니다.
    - activation_checkpointing (`bool`, *선택*, 기본값 `False`):
          역전파 중에 활성화를 다시 계산해 메모리를 줄이려면 `True`로 설정하세요. FSDP를 사용할 때는 역전파에서
          중복된 all-gather를 일으키는 `activation_checkpointing` 학습 인수보다 이 설정을
          사용하세요.
    - cpu_ram_efficient_loading (`bool`, *선택*, 기본값 `False`):
          사전 학습된 체크포인트를 첫 번째 프로세스에서만 불러오려면 `True`로 설정하세요. 다른 프로세스는 빈 가중치로
          시작하고 브로드캐스트로 가중치를 받습니다.
    - state_dict_type (`str`, *선택*, 기본값 `"FULL_STATE_DICT"`):
          체크포인트 형식: `"FULL_STATE_DICT"`(HF와 호환되는 단일 파일) 또는
          `"SHARDED_STATE_DICT"`(랭크당 파일 하나, 대규모 모델에서 더 빠름).
    - auto_wrap_policy (`str`, *선택*, 기본값 `"TRANSFORMER_BASED_WRAP"`):
          사용할 자동 래핑 정책입니다. `"TRANSFORMER_BASED_WRAP"`, `"SIZE_BASED_WRAP"` 또는 `"NO_WRAP"`을 선택하세요.
    - transformer_layer_cls_to_wrap (`list[str]`, *선택*):
          래핑할 트랜스포머 레이어 클래스 이름입니다(대소문자 구분). 예: `LlamaDecoderLayer`. 보통 필요하지 않습니다.
          래핑 정책은 대부분의 transformers 모델을 포괄하는 모델의 `_no_split_modules`를 대신
          사용합니다.
    - min_num_params (`int`, *선택*, 기본값 `0`):
          크기 기반 자동 래핑의 모듈당 최소 매개변수 수입니다(`auto_wrap_policy="SIZE_BASED_WRAP"`과 함께
          사용).
    - xla (`bool`, *선택*, 기본값 `False`):
          PyTorch/XLA 완전 샤딩 데이터 병렬 학습을 사용할지 여부입니다. 실험적 기능입니다.
    - xla_fsdp_settings (`dict`, *선택*):
          XLA FSDP 래핑 매개변수의 딕셔너리입니다. 전체 옵션 목록은
          [XLA FSDP 소스](https://github.com/pytorch/xla/blob/master/torch_xla/distributed/fsdp/xla_fully_sharded_data_parallel.py)를 참고하세요.
    - xla_fsdp_grad_ckpt (`bool`, *선택*, 기본값 `False`):
          중첩된 각 XLA FSDP 래핑 레이어에 그래디언트 체크포인팅을 사용하려면 `True`로 설정하세요. `xla=True`와
          자동 래핑 정책(`min_num_params` 또는 `transformer_layer_cls_to_wrap`)이 필요합니다.

> DeepSpeed 통합

- **`deepspeed`** (`str` 또는 `dict`, *선택*):

    [DeepSpeed](https://github.com/deepspeedai/DeepSpeed) 통합을 활성화합니다. 값은 다음 중 하나입니다.

    - DeepSpeed JSON 설정 파일의 경로: `"ds_config.json"`
    - 딕셔너리로 불러온 설정

    !!! tip

        ZeRO 초기화를 사용하는 경우 다음을 초기화한 *뒤에* 모델을 인스턴스화하세요.

    `TrainingArguments`. 그렇지 않으면 ZeRO가 적용되지 않습니다.

> 디버깅과 프로파일링(실험적)

- **`debug`** (`str` 또는 `DebugOption`의 리스트, *선택*, 기본값 `""`):

    하나 이상의 디버그 기능을 활성화합니다. 실험적 기능입니다. 가능한 옵션은 다음과 같습니다.

    - "underflow_overflow": 모델의 입력/출력에서 오버플로를 감지하고 해당 이벤트로 이어진 마지막 프레임을 보고합니다
    - "tpu_metrics_debug": TPU에서 디버그 지표를 출력합니다

- **`skip_memory_metrics`** (`bool`, *선택*, 기본값 `True`):

    메모리 프로파일러 보고서를 지표에 추가하는 작업을 건너뛸지 여부입니다. 학습과 평가 속도를 늦추므로 기본적으로 건너뜁니다.

> 외부 스크립트 플래그(Trainer가 사용하지 않음)

- **`do_train`** (`bool`, *선택*, 기본값 `False`):

    학습을 실행할지 여부입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`do_eval`** (`bool`, *선택*):

    검증 세트에서 평가를 실행할지 여부입니다. `eval_strategy`가 `"no"`와 다르면 `True`로 설정됩니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`do_predict`** (`bool`, *선택*, 기본값 `False`):

    테스트 세트에서 예측을 실행할지 여부입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`resume_from_checkpoint`** (`str`, *선택*):

    모델의 유효한 체크포인트가 있는 폴더의 경로입니다. 이 인수는 [`Trainer`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/trainer#transformers.Trainer)가 직접 사용하지 않으며, 대신 사용자의 학습/평가 스크립트에서 사용하기 위한 것입니다.

- **`sortish_sampler`** (`bool`, *선택*, 기본값 `False`):

    *sortish 샘플러*를 사용할지 여부입니다. 현재는 기반 데이터셋이 *Seq2SeqDataset*인 경우에만 가능하지만 가까운 미래에 일반적으로 사용할 수 있게 될 예정입니다.

    패딩 크기를 최소화하기 위해 길이에 따라 입력을 정렬하며, 학습 세트에는 약간의 무작위성을 둡니다.

- **`predict_with_generate`** (`bool`, *선택*, 기본값 `False`):

    생성 지표(ROUGE, BLEU)를 계산하는 데 generate를 사용할지 여부입니다.

- **`generation_max_length`** (`int`, *선택*):

    `predict_with_generate=True`일 때 각 평가 루프에서 사용할 `max_length`입니다. 기본값은 모델 설정의 `max_length` 값입니다.

- **`generation_num_beams`** (`int`, *선택*):

    `predict_with_generate=True`일 때 각 평가 루프에서 사용할 `num_beams`입니다. 기본값은 모델 설정의 `num_beams` 값입니다.

- **`generation_config`** (`str` 또는 `Path` 또는 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig), *선택*):

    `from_pretrained` 메서드에서 [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig)를 불러올 수 있게 합니다. 다음 중 하나일 수 있습니다.

    - 문자열: huggingface.co의 모델 저장소에 호스팅된 사전 학습된 모델 설정의 *모델 id*.
    - [`save_pretrained`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig.save_pretrained) 메서드로 저장한 설정 파일이 들어 있는 *디렉터리* 경로. 예: `./my_model_directory/`.
    - [`GenerationConfig`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/text_generation#transformers.generation.GenerationConfig) 객체.

#### `to_dict` {#transformers.Seq2SeqTrainingArguments.to_dict}

```python
to_dict()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/training_args_seq2seq.py#L84)

`Enum`을 해당 값으로, `GenerationConfig`를 딕셔너리로 바꾸면서 이 인스턴스를 직렬화합니다(JSON 직렬화 지원용). 토큰 값을 제거해 알아볼 수 없게 합니다.
