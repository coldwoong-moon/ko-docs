<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/trainer.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Trainer

## SentenceTransformerTrainer


### `SentenceTransformerTrainer` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer}

```python
class sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer(
    model: SentenceTransformer | None = None,
    args: SentenceTransformerTrainingArguments | None = None,
    train_dataset: Dataset | DatasetDict | IterableDataset | dict[str, Dataset] | None = None,
    eval_dataset: Dataset | DatasetDict | IterableDataset | dict[str, Dataset] | None = None,
    loss: nn.Module | dict[str, nn.Module] | Callable[[SentenceTransformer], torch.nn.Module] | dict[str, Callable[[SentenceTransformer], torch.nn.Module]] | None = None,
    evaluator: BaseEvaluator | list[BaseEvaluator] | None = None,
    data_collator: SentenceTransformerDataCollator | None = None,
    processing_class: PreTrainedTokenizerBase | BaseImageProcessor | FeatureExtractionMixin | ProcessorMixin | None = None,
    model_init: Callable[[], SentenceTransformer] | None = None,
    compute_metrics: Callable[[EvalPrediction], dict] | None = None,
    callbacks: list[TrainerCallback] | None = None,
    optimizers: tuple[torch.optim.Optimizer, torch.optim.lr_scheduler.LambdaLR] = (None, None),
    optimizer_cls_and_kwargs: tuple[type[torch.optim.Optimizer], dict[str, Any]] | None = None,
    preprocess_logits_for_metrics: Callable[[torch.Tensor, torch.Tensor], torch.Tensor] | None = None,
)
```

기반 클래스: `BaseTrainer`

SentenceTransformerTrainer는 🤗 Transformers [`Trainer`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.Trainer)를 기반으로 하는, 단순하지만 필요한 기능을 모두 갖춘 PyTorch용 학습 및 평가 루프입니다.

이 트레이너는 다음과 같은 다양한 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 서브클래스를 통합 지원합니다.

- [`WandbCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.WandbCallback): `wandb`가 설치되어 있으면 학습 지표를 W&B에 자동으로 기록합니다.
- [`TensorBoardCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.TensorBoardCallback): `tensorboard`를 사용할 수 있으면 학습 지표를 TensorBoard에 기록합니다.
- [`CodeCarbonCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/callback#transformers.integrations.CodeCarbonCallback): `codecarbon`이 설치되어 있으면 학습 중 모델의 탄소 배출량을 추적합니다.

    - 참고: 이 탄소 배출량은 자동으로 생성되는 모델 카드에 포함됩니다.

통합된 콜백과 직접 콜백을 작성하는 방법에 대한 자세한 내용은 Transformers의 [콜백](https://huggingface.co/docs/transformers/main/en/main_classes/callback) 문서를 참고하세요.

**매개변수**

- **`model`** (`SentenceTransformer, optional`): 학습, 평가하거나 예측에 사용할 모델입니다. 제공하지 않으면 `model_init`을 전달해야 합니다.
- **`args`** (`SentenceTransformerTrainingArguments, optional`): 학습을 조정하기 위한 인수입니다. 제공하지 않으면 `output_dir`이 현재 디렉터리의 `"tmp_trainer"`라는 디렉터리로 설정된 기본 [`SentenceTransformerTrainingArguments`](training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments) 인스턴스가 사용됩니다.
- **`train_dataset`** (`Union[datasets.Dataset, datasets.DatasetDict, datasets.IterableDataset, Dict[str, datasets.Dataset]], optional`): 학습에 사용할 데이터세트입니다. 손실 함수가 받을 수 있는 형식이어야 합니다. [학습 개요 > 데이터세트 형식](../../sentence_transformer/training_overview.md#dataset-format)을 참고하세요.
- **`eval_dataset`** (`Union[datasets.Dataset, datasets.DatasetDict, datasets.IterableDataset, Dict[str, datasets.Dataset]], optional`): 평가에 사용할 데이터세트입니다. 손실 함수가 받을 수 있는 형식이어야 합니다. [학습 개요 > 데이터세트 형식](../../sentence_transformer/training_overview.md#dataset-format)을 참고하세요.
- **`loss`** (`Optional[Union[torch.nn.Module, Dict[str, torch.nn.Module], Callable[[SentenceTransformer], torch.nn.Module], Dict[str, Callable[[SentenceTransformer]]]], optional`): 학습에 사용할 손실 함수입니다. 손실 클래스 인스턴스, 데이터세트 이름을 손실 클래스 인스턴스에 매핑하는 딕셔너리, 모델을 받아 손실 클래스 인스턴스를 반환하는 함수, 또는 데이터세트 이름을 모델을 받아 손실 클래스 인스턴스를 반환하는 함수에 매핑하는 딕셔너리일 수 있습니다. 실제로 뒤의 두 가지는 주로 하이퍼파라미터 최적화에 사용됩니다. `loss`를 제공하지 않으면 기본값은 [`CoSENTLoss`](losses.md#sentence_transformers.sentence_transformer.losses.CoSENTLoss)입니다.
- **`evaluator`** (`Union[BaseEvaluator, List[BaseEvaluator]], optional`): 학습 중 유용한 평가 지표를 얻기 위한 평가기 인스턴스입니다. `evaluator`는 `eval_dataset`과 함께 사용할 수도 있고 없이 사용할 수도 있으며, 그 반대도 마찬가지입니다. 일반적으로 `evaluator`가 반환하는 지표가 `eval_dataset`에서 반환되는 손실 값보다 더 유용합니다. 평가기 리스트는 순차적으로 실행되도록 [`SequentialEvaluator`](../base/evaluation.md#sentence_transformers.base.evaluation.SequentialEvaluator)로 감싸집니다.
- **`callbacks`** (`List of [transformers.TrainerCallback], optional`): 학습 루프를 사용자 지정하기 위한 콜백 리스트입니다. [여기](https://huggingface.co/docs/optimum-onnx/en/main_classes/callback)에 자세히 설명된 기본 콜백 리스트에 추가됩니다.

      사용되는 기본 콜백 중 하나를 제거하려면 [`remove_callback()`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.Trainer.remove_callback) 메서드를 사용하세요.

- **`optimizers`** (`Tuple[torch.optim.Optimizer, torch.optim.lr_scheduler.LambdaLR], optional, defaults to (None, None)`): 사용할 옵티마이저와 스케줄러를 담은 튜플입니다. 기본값은 모델에 대한 [`torch.optim.AdamW`](https://pytorch.org/docs/stable/generated/torch.optim.AdamW.html) 인스턴스와, `args`로 제어되며 `transformers.get_linear_schedule_with_warmup()`이 제공하는 스케줄러입니다.

주요 어트리뷰트는 다음과 같습니다.

- **model**: 항상 학습할 [`SentenceTransformer`](model.md#sentence_transformers.sentence_transformer.model.SentenceTransformer) 모델을 가리킵니다.
- **model_wrapped**: 하나 이상의 다른 모듈이 원래 모델을 감싸는 경우 항상 가장 바깥쪽 모델을 가리킵니다. 순전파에 사용해야 하는 모델입니다. 예를 들어 `DeepSpeed`에서는 내부 모델이 `DeepSpeed`로 감싸진 다음 다시 [`DistributedDataParallel`](https://pytorch.org/docs/stable/generated/torch.nn.parallel.DistributedDataParallel.html)로 감싸집니다. 내부 모델이 감싸지지 않았다면 `self.model_wrapped`는 `self.model`과 같습니다.
- **is_model_parallel**: 모델이 모델 병렬 모드로 전환되었는지 여부입니다(데이터 병렬과는 다르며, 모델 레이어 일부가 서로 다른 GPU에 나뉘어 있음을 뜻합니다).
- **place_model_on_device**: 모델을 자동으로 장치에 배치할지 여부입니다. 모델 병렬이나 deepspeed를 사용하거나, 기본 [`place_model_on_device`](training_args.md#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.place_model_on_device)가 `False`를 반환하도록 재정의되면 `False`로 설정됩니다.
- **is_in_train**: 모델이 현재 [`train()`](#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.train)을 실행 중인지 여부입니다(예: [`train()`](#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.train) 도중에 [`evaluate()`](#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.evaluate)가 호출된 경우).

전체 과정 예제는 다음과 같습니다.

- [임베딩 모델 학습 및 파인튜닝](https://huggingface.co/blog/train-sentence-transformers): 기반 모델 및 다른 임베딩 모델과의 벤치마크 비교가 포함된 전체 과정 학습 예제입니다.
- [멀티모달 임베딩 및 리랭커 모델 학습 및 파인튜닝](https://huggingface.co/blog/train-multimodal-sentence-transformers): 멀티모달 학습 예제(Visual Document Retrieval)입니다.
- [400배 빠른 정적 임베딩 모델 학습](https://huggingface.co/blog/static-embeddings): 처리량이 높은 CPU 추론을 위해 어텐션이 없는 정적 임베딩 모델을 학습합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/trainer.py#L36-L168)

#### `add_callback` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.add_callback}

```python
add_callback(callback: type[TrainerCallback] | TrainerCallback) -> None
```

!!! note

    이 독스트링은 [`Trainer.add_callback`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 리스트에 콜백을 추가합니다.

**매개변수**

- **`callback`** (`type or [transformers.TrainerCallback]`): [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 클래스 또는 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback)의 인스턴스입니다. 첫 번째 경우에는 해당 클래스의 멤버를 인스턴스화합니다.

#### `add_dataset_name_transform` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.add_dataset_name_transform}

```python
@staticmethod
add_dataset_name_transform(
    batch: dict[str, list[Any]],
    dataset_name: str | None = None,
    transform: Callable[[dict[str, list[Any]]], dict[str, list[Any]]] | None = None,
    **kwargs,
) -> dict[str, list[Any]]
```

배치에 데이터세트 이름을 추가하는 변환/매핑 함수입니다.

**매개변수**

- **`batch`** (`dict[str, list[Any]]`): 데이터 배치입니다. 각 키는 열 이름이고 각 값은 값의 리스트입니다.
- **`dataset_name`** (`str | None, optional`): 이 데이터세트의 이름입니다. 서로 다른 손실을 사용하는 데이터세트가 여러 개일 때만 사용합니다. 기본값은 None입니다.
- **`transform`** (`Callable[[dict[str, list[Any]]], dict[str, list[Any]]], optional`): 데이터세트 이름을 추가하기 전에 배치에 적용할 선택적 변환 함수입니다. 기본값은 None입니다.

**반환값**

- (`dict[str, list[Any]]`): 데이터세트 이름이 추가된, "즉석에서(just-in-time)" 변환된 배치입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L1196-L1228)

#### `add_model_card_callback` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.add_model_card_callback}

```python
add_model_card_callback(default_args_dict: dict[str, Any]) -> None
```

자동 모델 카드 생성에 필요한 데이터를 자동으로 추적하는 콜백을 추가합니다.

이 메서드는 트레이너 서브클래스의 `__init__` 메서드에서 호출됩니다.

**매개변수**

- **`default_args_dict`** (`Dict[str, Any]`): 기본 학습 인수의 딕셔너리입니다. 모델 카드를 위해 어떤 인수가 변경되었는지 판단하는 데 사용합니다.

!!! note

    사용자 지정 사용 사례에서는 트레이너를 서브클래싱해 이 메서드를 재정의하여 이 콜백을 제거하거나 사용자 지정할 수 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L396-L413)

#### `call_model_init` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.call_model_init}

```python
call_model_init(trial=None) -> BaseModel
```

!!! note

    이 독스트링은 [`Trainer.call_model_init`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

`model_init`을 호출해 새 모델 인스턴스를 얻습니다. 선택적으로 하이퍼파라미터 시행(trial)을 조건으로 할 수 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L415-L438)

#### `compute_loss` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.compute_loss}

```python
compute_loss(
    model: BaseModel,
    inputs: dict[str, torch.Tensor | Any],
    return_outputs: bool = False,
    num_items_in_batch=None,
) -> torch.Tensor | tuple[torch.Tensor, dict[str, Any]]
```

BaseModel 모델의 손실을 계산합니다.

`self.loss`를 사용해 손실을 계산합니다. 이 값은 단일 손실 함수이거나 서로 다른 데이터세트에 대한 손실 함수의 딕셔너리일 수 있습니다. 손실이 딕셔너리이면 데이터세트 이름이 입력의 "dataset_name" 키로 전달되어야 합니다. 이는 `add_dataset_name_column` 메서드에서 자동으로 처리됩니다. BaseModel 손실은 출력을 반환하지 않으므로 `return_outputs = True`이더라도 출력은 비어 있다는 점에 유의하세요.

**매개변수**

- **`model`** (`BaseModel`): BaseModel 모델입니다.
- **`inputs`** (`Dict[str, Union[torch.Tensor, Any]]`): 모델의 입력 데이터입니다.
- **`return_outputs`** (`bool, optional`): 손실과 함께 출력을 반환할지 여부입니다. 기본값은 False입니다.
- **`num_items_in_batch`** (`int, optional`): 배치에 있는 항목 수입니다. 기본값은 None입니다. 사용되지 않지만 transformers Trainer에 필요합니다.

**반환값**

- (`Union[torch.Tensor, Tuple[torch.Tensor, Dict[str, Any]]]`): 계산된 손실입니다. `return_outputs`가 True이면 손실과 출력의 튜플을 반환합니다. 그렇지 않으면 손실만 반환합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L472-L522)

#### `create_accelerator_and_postprocess` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.create_accelerator_and_postprocess}

```python
create_accelerator_and_postprocess() -> None
```

!!! note

    이 독스트링은 [`Trainer.create_accelerator_and_postprocess`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

accelerator를 생성하고 생성 후 설정(FSDP, DeepSpeed 등)을 수행합니다.

#### `create_model_card` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.create_model_card}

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
    **kwargs,
) -> None
```

!!! note

    이 독스트링은 [`Trainer.create_model_card`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

`Trainer`에서 사용할 수 있는 정보로 모델 카드 초안을 만듭니다.

**매개변수**

- **`language`** (`str, optional`): 모델의 언어입니다(해당하는 경우).
- **`license`** (`str, optional`): 모델의 라이선스입니다. `Trainer`에 전달된 원래 모델이 Hub의 저장소에서 온 경우, 기본값은 사용한 사전 학습 모델의 라이선스입니다.
- **`tags`** (`str or list[str], optional`): 모델 카드의 메타데이터에 포함할 태그입니다.
- **`model_name`** (`str, optional`): 모델의 이름입니다.
- **`finetuned_from`** (`str, optional`): 이 모델을 파인튜닝하는 데 사용한 모델의 이름입니다(해당하는 경우). 기본값은 `Trainer`에 전달된 원래 모델의 저장소 이름입니다(Hub에서 온 경우).
- **`tasks`** (`str or list[str], optional`): 모델 카드의 메타데이터에 포함할 하나 이상의 작업 식별자입니다.
- **`dataset_tags`** (`str or list[str], optional`): 모델 카드의 메타데이터에 포함할 하나 이상의 데이터세트 태그입니다.
- **`dataset`** (`str or list[str], optional`): 모델 카드의 메타데이터에 포함할 하나 이상의 데이터세트 식별자입니다.
- **`dataset_args`** (`str or list[str], optional`): 모델 카드의 메타데이터에 포함할 하나 이상의 데이터세트 인수입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L1230-L1253)

#### `create_optimizer` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.create_optimizer}

```python
create_optimizer(model=None) -> torch.optim.Optimizer
```

!!! note

    이 독스트링은 [`Trainer.create_optimizer`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

옵티마이저를 설정합니다.

잘 작동하는 적절한 기본값을 제공합니다. 다른 것을 사용하려면 Trainer의 init에 `optimizers`로 튜플을 전달하거나, 서브클래스를 만들어 이 메서드를 재정의하면 됩니다.

**반환값**

- (`torch.optim.Optimizer`): 옵티마이저 인스턴스입니다.

#### `create_optimizer_and_scheduler` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.create_optimizer_and_scheduler}

```python
create_optimizer_and_scheduler(num_training_steps: int) -> None
```

!!! note

    이 독스트링은 [`Trainer.create_optimizer_and_scheduler`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

옵티마이저와 학습률 스케줄러를 설정합니다.

잘 작동하는 적절한 기본값을 제공합니다. 다른 것을 사용하려면 Trainer의 init에 `optimizers`로 튜플을 전달하거나, 서브클래스를 만들어 이 메서드(또는 `create_optimizer`와 `create_scheduler` 중 하나 이상)를 재정의하면 됩니다.

#### `create_scheduler` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.create_scheduler}

```python
create_scheduler(
    num_training_steps: int,
    optimizer: torch.optim.Optimizer | None = None,
) -> torch.optim.lr_scheduler.LRScheduler
```

!!! note

    이 독스트링은 [`Trainer.create_scheduler`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

스케줄러를 설정합니다. 트레이너의 옵티마이저는 이 메서드가 호출되기 전에 설정되어 있거나 인수로 전달되어야 합니다.

**매개변수**

- **`num_training_steps`** (`int`): 수행할 학습 스텝 수입니다.

**반환값**

- (`torch.optim.lr_scheduler.LRScheduler`): 학습률 스케줄러 인스턴스입니다.

#### `end` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.end}

```python
end()
```

!!! note

    이 독스트링은 [`Trainer.end`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

추적기를 종료하고 분산 프로세스 그룹을 파기합니다.

스크립트의 맨 끝에서, 다른 프로세스가 필요한 모든 작업이 끝난 뒤에 한 번 호출하세요. `Trainer.train`, `Trainer.evaluate`, `Trainer.predict`, `Trainer.save_model`, `Trainer.push_to_hub`는 모두 프로세스 간에 통신하며, 그룹이 사라지면 실패합니다.

예제:

```python
trainer.train()
trainer.evaluate()
trainer.push_to_hub()
trainer.end()
```

#### `evaluate` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.evaluate}

```python
evaluate(
    eval_dataset: str | Dataset | dict[str, Dataset] | None = None,
    ignore_keys: list[str] | None = None,
    metric_key_prefix: str = 'eval',
) -> dict[str, float]
```

!!! note

    이 독스트링은 [`Trainer.evaluate`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

평가를 실행하고 지표를 반환합니다.

지표는 작업에 따라 다르므로, 지표를 계산하는 메서드는 호출하는 스크립트가 제공해야 합니다(init의 `compute_metrics` 인수로 전달하세요).

서브클래스를 만들어 이 메서드를 재정의하면 사용자 지정 동작을 넣을 수도 있습니다.

**매개변수**

- **`eval_dataset`** (`Dataset | dict[str, Dataset], optional`): `self.eval_dataset`을 재정의하려면 데이터세트를 전달하세요. `datasets.Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. 딕셔너리이면 각 데이터세트를 평가하며, 지표 이름 앞에 딕셔너리 키를 붙입니다.

    !!! tip

        데이터세트 이름을 키로, 데이터세트를 값으로 갖는 딕셔너리를 전달하면 evaluate는 각 데이터세트에 대해 별도로 평가를 실행합니다. 이는 학습이 다른 데이터세트에 어떤 영향을 미치는지 모니터링하거나 단순히 더 세분화된 평가를 얻는 데 유용할 수 있습니다. `load_best_model_at_end`와 함께 사용할 때는 `metric_for_best_model`이 데이터세트 중 정확히 하나를 참조하도록 하세요. 예를 들어 두 데이터세트 `data1`과 `data2`에 대해 `{"data1": data1, "data2": data2}`를 전달하는 경우, `data1`의 손실을 사용하려면 `metric_for_best_model="eval_data1_loss"`를, `data2`의 손실을 사용하려면 `metric_for_best_model="eval_data2_loss"`를 지정할 수 있습니다.

- **`ignore_keys`** (`list[str], optional`): 모델의 출력이 딕셔너리인 경우, 예측을 수집할 때 무시해야 하는 출력 키의 리스트입니다.
- **`metric_key_prefix`** (`str, optional, defaults to "eval"`): 지표 키의 접두어로 사용할 선택적 접두어입니다. 예를 들어 접두어가 "eval"(기본값)이면 지표 "bleu"의 이름은 "eval_bleu"가 됩니다.

**반환값**

- 평가 손실과 예측에서 계산된 지표(있는 경우)를 담은 딕셔너리입니다. 학습 상태에서 가져온 에포크 번호도 포함됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L631-L640)

#### `get_batch_sampler` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_batch_sampler}

```python
get_batch_sampler(
    dataset: Dataset,
    batch_size: int,
    drop_last: bool,
    valid_label_columns: list[str] | None = None,
    generator: torch.Generator | None = None,
    seed: int = 0,
) -> BatchSampler | None
```

`self.args`의 `batch_sampler` 인수에 따라 적절한 배치 샘플러를 반환합니다. 이 배치 샘플러 클래스는 `__len__`과 `__iter__` 메서드를 지원하며, [`torch.utils.data.DataLoader`](https://pytorch.org/docs/stable/generated/torch.utils.data.DataLoader.html)를 만들 때 `batch_sampler`로 사용됩니다.

!!! note

    사용자 지정 배치 샘플러를 제공하려면 이 메서드를 재정의하세요.

**매개변수**

- **`dataset`** (`Dataset`): 샘플을 추출할 데이터세트입니다.
- **`batch_size`** (`int`): 배치당 샘플 수입니다.
- **`drop_last`** (`bool`): True이면 데이터세트 크기가 배치 크기로 나누어떨어지지 않을 때 마지막 불완전한 배치를 버립니다.
- **`valid_label_columns`** (`List[str]`): 레이블인지 확인할 열 이름의 리스트입니다. `valid_label_columns` 중 데이터세트에서 처음으로 발견된 열 이름이 레이블 열로 사용됩니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int`): 재현성을 보장하기 위한 난수 생성기의 시드입니다. 기본값은 0입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L731-L794)

#### `get_batch_samples` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_batch_samples}

```python
get_batch_samples(
    epoch_iterator: Iterator,
    num_batches: int,
    device: torch.device,
) -> tuple[list, torch.Tensor | int | None]
```

!!! note

    이 독스트링은 [`Trainer.get_batch_samples`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

에포크 이터레이터에서 지정된 수의 배치를 수집하고, 손실을 올바르게 스케일링하기 위해 선택적으로 배치에 있는 항목 수를 셉니다.

#### `get_cp_size` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_cp_size}

```python
get_cp_size() -> int
```

!!! note

    이 독스트링은 [`Trainer.get_cp_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

컨텍스트 병렬 크기를 가져옵니다.

#### `get_data_collator` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_data_collator}

```python
get_data_collator(
    model: BaseModel,
    args: BaseTrainingArguments,
    processing_class: PreTrainedTokenizerBase | BaseImageProcessor | FeatureExtractionMixin | ProcessorMixin | None = None,
) -> BaseDataCollator
```

트레이너의 데이터 콜레이터를 불러옵니다.

**매개변수**

- **`model`** (`BaseModel`): 학습, 평가하거나 예측에 사용할 모델입니다.
- **`args`** (`BaseTrainingArguments`): 학습을 조정하기 위한 인수입니다.
- **`processing_class`** (`Union[transformers.PreTrainedTokenizerBase, transformers.BaseImageProcessor, transformers.FeatureExtractionMixin, transformers.ProcessorMixin], optional`): 토큰화 또는 이미지 처리에 사용할 처리 클래스입니다.

**반환값**

- (`class:BaseDataCollator`): 트레이너에 사용할 데이터 콜레이터입니다.

!!! note

    사용자 지정 데이터 콜레이터를 사용하려면 트레이너를 서브클래싱해 이 메서드를 재정의하면 됩니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L353-L394)

#### `get_eval_dataloader` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_eval_dataloader}

```python
get_eval_dataloader(
    eval_dataset: str | Dataset | DatasetDict | IterableDataset | None = None,
) -> DataLoader
```

평가용 `torch.utils.data.DataLoader`를 반환합니다.

사용자 지정 동작을 넣으려면 서브클래스를 만들어 이 메서드를 재정의하세요.

**매개변수**

- **`eval_dataset`** (`str or torch.utils.data.Dataset, optional`): `str`이면 `self.eval_dataset[eval_dataset]`을 평가 데이터세트로 사용합니다. 그 밖의 값을 제공하면 `self.eval_dataset`을 재정의합니다. `datasets.Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. `__len__`을 구현해야 합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L951-L995)

#### `get_learning_rates` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_learning_rates}

```python
get_learning_rates(self) -> list[float]
```

!!! note

    이 독스트링은 [`trainer_pt_utils.get_learning_rates`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

self.optimizer에서 각 매개변수의 학습률을 반환합니다.

#### `get_multi_dataset_batch_sampler` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_multi_dataset_batch_sampler}

```python
get_multi_dataset_batch_sampler(
    dataset: ConcatDataset,
    batch_samplers: list[BatchSampler],
    generator: torch.Generator | None = None,
    seed: int | None = 0,
) -> BatchSampler
```

`self.args`의 `multi_dataset_batch_sampler` 인수에 따라 적절한 다중 데이터세트 배치 샘플러를 반환합니다. 이 배치 샘플러 클래스는 `__len__`과 `__iter__` 메서드를 지원하며, [`torch.utils.data.DataLoader`](https://pytorch.org/docs/stable/generated/torch.utils.data.DataLoader.html)를 만들 때 `batch_sampler`로 사용됩니다.

!!! note

    사용자 지정 다중 데이터세트 배치 샘플러를 제공하려면 이 메서드를 재정의하세요.

**매개변수**

- **`dataset`** (`ConcatDataset`): 모든 데이터세트를 연결한 것입니다.
- **`batch_samplers`** (`List[BatchSampler]`): 연결된 데이터세트에 포함된 각 데이터세트의 배치 샘플러 리스트입니다.
- **`generator`** (`torch.Generator, optional`): 인덱스를 섞기 위한 선택적 난수 생성기입니다.
- **`seed`** (`int, optional`): 난수 생성기의 선택적 시드입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L796-L838)

#### `get_num_trainable_parameters` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_num_trainable_parameters}

```python
get_num_trainable_parameters(self) -> int
```

!!! note

    이 독스트링은 [`trainer_pt_utils.get_num_trainable_parameters`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습 가능한 매개변수의 수를 가져옵니다.

#### `get_optimizer_group` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_optimizer_group}

```python
get_optimizer_group(self, param: str | torch.nn.parameter.Parameter | None = None)
```

!!! note

    이 독스트링은 [`trainer_pt_utils.get_optimizer_group`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

매개변수가 주어지면 해당 매개변수의 옵티마이저 그룹을 반환하고, 그렇지 않으면 매개변수의 모든 옵티마이저 그룹을 반환합니다.

**매개변수**

- **`param`** (`str or torch.nn.parameter.Parameter, optional`): 옵티마이저 그룹을 반환받을 매개변수입니다.

#### `get_resumed_dataloader` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_resumed_dataloader}

```python
get_resumed_dataloader(dataloader: DataLoader, num_batches: int) -> DataLoader
```

!!! note

    이 독스트링은 [`Trainer.get_resumed_dataloader`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

에포크 도중의 체크포인트에서 재개할 때 처음 `num_batches`개 배치를 건너뛰는 데이터로더를 반환합니다.

기본적으로 accelerate의 `skip_first_batches`를 사용합니다. 동작을 사용자 지정하려면(예: 이 방식으로 건너뛸 수 없는 상태 저장 또는 스트리밍 데이터로더의 경우) 서브클래스를 만들어 이 메서드를 재정의하세요.

**매개변수**

- **`dataloader`** (`torch.utils.data.DataLoader`): 배치를 건너뛸 학습용 데이터로더입니다.
- **`num_batches`** (`int`): 건너뛸 배치 수입니다.

#### `get_sp_size` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_sp_size}

```python
get_sp_size() -> int
```

!!! note

    이 독스트링은 [`Trainer.get_sp_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

시퀀스 병렬 크기를 가져옵니다.

#### `get_test_dataloader` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_test_dataloader}

```python
get_test_dataloader(test_dataset: Dataset | DatasetDict | IterableDataset) -> DataLoader
```

테스트용 `torch.utils.data.DataLoader`를 반환합니다.

사용자 지정 동작을 넣으려면 서브클래스를 만들어 이 메서드를 재정의하세요.

**매개변수**

- **`test_dataset`** (`torch.utils.data.Dataset, optional`): 사용할 테스트 데이터세트입니다. `datasets.Dataset`이면 `model.forward()` 메서드가 받지 않는 열은 자동으로 제거됩니다. `__len__`을 구현해야 합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L997-L1014)

#### `get_total_train_batch_size` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_total_train_batch_size}

```python
get_total_train_batch_size(args: TrainingArguments) -> int
```

!!! note

    이 독스트링은 [`Trainer.get_total_train_batch_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

총 배치 크기(micro_batch * grad_accum * dp_world_size)를 계산합니다.

모든 병렬 차원(TP, CP, SP)을 고려합니다.

공식: dp_world_size = world_size // (tp_size * cp_size * sp_size)

각 항목은 다음과 같습니다.

- TP(텐서 병렬, Tensor Parallelism): 모델 레이어를 여러 GPU에 나눕니다.
- CP(컨텍스트 병렬, Context Parallelism): Ring Attention으로 시퀀스를 나눕니다(FSDP2).
- SP(시퀀스 병렬, Sequence Parallelism): ALST/Ulysses로 시퀀스를 나눕니다(DeepSpeed).

모든 차원은 서로 별개이며 곱해집니다: world_size = dp_size * tp_size * cp_size * sp_size

#### `get_tp_size` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_tp_size}

```python
get_tp_size() -> int
```

!!! note

    이 독스트링은 [`Trainer.get_tp_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

모델 또는 DeepSpeed 설정에서 텐서 병렬 크기를 가져옵니다.

#### `get_train_dataloader` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.get_train_dataloader}

```python
get_train_dataloader() -> DataLoader
```

학습용 `torch.utils.data.DataLoader`를 반환합니다.

`train_dataset`이 `__len__`을 구현하지 않으면 샘플러를 사용하지 않고, 그렇지 않으면 무작위 샘플러(필요한 경우 분산 학습에 맞게 조정됨)를 사용합니다.

사용자 지정 동작을 넣으려면 서브클래스를 만들어 이 메서드를 재정의하세요.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L930-L949)

#### `hyperparameter_search` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.hyperparameter_search}

```python
hyperparameter_search(
    hp_space: Callable[[optuna.Trial], dict[str, float]] | None = None,
    compute_objective: Callable[[dict[str, float]], float] | None = None,
    n_trials: int = 20,
    direction: str | list[str] = 'minimize',
    backend: str | HPSearchBackend | None = None,
    hp_name: Callable[[optuna.Trial], str] | None = None,
    **kwargs,
) -> BestRun | list[BestRun]
```

!!! note

    이 독스트링은 [`Trainer.hyperparameter_search`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

`optuna` 또는 `Ray Tune`을 사용해 하이퍼파라미터 탐색을 시작합니다. 최적화할 값은 `compute_objective`가 결정하며, 기본값은 지표가 제공되지 않으면 평가 손실을, 그렇지 않으면 모든 지표의 합을 반환하는 함수입니다.

!!! tip

    이 메서드를 사용하려면 `Trainer`를 초기화할 때 `model_init`을 제공했어야 합니다. 새로 실행할 때마다 모델을 다시 초기화해야 하기 때문입니다. 이는 `optimizers` 인수와 호환되지 않으므로, 사용자 지정 옵티마이저/스케줄러를 사용하려면 `Trainer`의 서브클래스를 만들고 `Trainer.create_optimizer_and_scheduler` 메서드를 재정의해야 합니다.

**매개변수**

- **`hp_space`** (`Callable[["optuna.Trial"], dict[str, float]], optional`): 하이퍼파라미터 탐색 공간을 정의하는 함수입니다. 기본값은 백엔드에 따라 `trainer_utils.default_hp_space_optuna` 또는 `trainer_utils.default_hp_space_ray`입니다.
- **`compute_objective`** (`Callable[[dict[str, float]], float], optional`): `evaluate` 메서드가 반환한 지표에서 최소화하거나 최대화할 목표를 계산하는 함수입니다. 기본값은 `trainer_utils.default_compute_objective`입니다.
- **`n_trials`** (`int, optional, defaults to 100`): 테스트할 시행 횟수입니다.
- **`direction`** (`str or list[str], optional, defaults to "minimize"`): 단일 목표 최적화이면 direction은 `str`이며 `"minimize"` 또는 `"maximize"`일 수 있습니다. 검증 손실을 최적화할 때는 `"minimize"`를, 하나 이상의 지표를 최적화할 때는 `"maximize"`를 선택해야 합니다. 다중 목표 최적화이면 direction은 `list[str]`이며 `"minimize"`와 `"maximize"`의 리스트일 수 있습니다. 검증 손실을 최적화할 때는 `"minimize"`를, 하나 이상의 지표를 최적화할 때는 `"maximize"`를 선택해야 합니다.
- **`backend`** (`str or training_utils.HPSearchBackend, optional`): 하이퍼파라미터 탐색에 사용할 백엔드입니다. 기본값은 설치된 것에 따라 optuna 또는 Ray Tune입니다. 모두 설치되어 있으면 기본값은 optuna입니다.
- **`hp_name`** (`Callable[["optuna.Trial"], str]], optional`): 시행/실행 이름을 정의하는 함수입니다. 기본값은 None입니다.
- **`kwargs`** (`dict[str, Any], optional`): 각 백엔드에 대한 추가 키워드 인수입니다.

    - `optuna`: [optuna.study.create_study](https://optuna.readthedocs.io/en/stable/reference/generated/optuna.study.create_study.html)의 매개변수, 그리고 [optuna.study.Study.optimize](https://optuna.readthedocs.io/en/stable/reference/generated/optuna.study.Study.html#optuna.study.Study.optimize)의 매개변수인 `timeout`, `n_jobs`, `gc_after_trial`입니다.
    - `ray`: [tune.run](https://docs.ray.io/en/latest/tune/api_docs/execution.html#tune-run)의 매개변수입니다. `kwargs`에 `resources_per_trial`이 설정되지 않으면 기본값은 CPU 코어 1개와 (사용 가능한 경우) GPU 1개입니다. `kwargs`에 `progress_reporter`가 설정되지 않으면 [ray.tune.CLIReporter](https://docs.ray.io/en/latest/tune/api/doc/ray.tune.CLIReporter.html)가 사용됩니다.


**반환값**

- (`[trainer_utils.BestRun or list[trainer_utils.BestRun]]`): 최고의 실행, 또는 다중 목표 최적화의 경우 최고의 실행들에 대한 모든 정보입니다. Ray 백엔드의 경우 실험 요약은 `run_summary` 어트리뷰트에서 찾을 수 있습니다.

#### `is_local_process_zero` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.is_local_process_zero}

```python
is_local_process_zero() -> bool
```

!!! note

    이 독스트링은 [`Trainer.is_local_process_zero`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 프로세스가 로컬 메인 프로세스인지 여부입니다(예: 여러 머신에서 분산 방식으로 학습하는 경우 한 머신에서의 메인 프로세스).

#### `is_world_process_zero` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.is_world_process_zero}

```python
is_world_process_zero() -> bool
```

!!! note

    이 독스트링은 [`Trainer.is_world_process_zero`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 프로세스가 전역 메인 프로세스인지 여부입니다(여러 머신에서 분산 방식으로 학습할 때는 하나의 프로세스에서만 `True`입니다).

#### `log` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.log}

```python
log(logs: dict[str, float], start_time: float | None = None) -> None
```

!!! note

    이 독스트링은 [`Trainer.log`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습을 관찰하는 여러 객체에 `logs`를 기록합니다.

사용자 지정 동작을 넣으려면 서브클래스를 만들어 이 메서드를 재정의하세요.

**매개변수**

- **`logs`** (`dict[str, float]`): 기록할 값입니다.
- **`start_time`** (`Optional[float]`): 학습 시작 시각입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L547-L586)

#### `pop_callback` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.pop_callback}

```python
pop_callback(
    callback: type[TrainerCallback] | TrainerCallback,
) -> TrainerCallback | None
```

!!! note

    이 독스트링은 [`Trainer.pop_callback`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 리스트에서 콜백을 제거하고 그 콜백을 반환합니다.

콜백을 찾을 수 없으면 `None`을 반환합니다(오류는 발생하지 않습니다).

**매개변수**

- **`callback`** (`type or [transformers.TrainerCallback]`): [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 클래스 또는 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback)의 인스턴스입니다. 첫 번째 경우에는 콜백 리스트에서 발견된 해당 클래스의 첫 번째 멤버를 꺼냅니다.

**반환값**

- (`transformers.TrainerCallback`): 찾은 경우, 제거된 콜백입니다.

#### `preprocess_dataset` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.preprocess_dataset}

```python
preprocess_dataset(
    dataset: DatasetDict | Dataset | None = None,
    dataset_name: str | None = None,
) -> DatasetDict | Dataset | None
```

선택적으로 데이터세트 이름 열을 지연 방식으로 추가해 데이터세트를 전처리합니다. 이 열은 여러 손실을 사용하는 다중 데이터세트 학습이나 데이터세트별 라우터 매핑에 필요합니다.

**매개변수**

- **`dataset`** (`DatasetDict | Dataset | None`): 전처리할 데이터세트입니다. None이면 전처리하지 않습니다.
- **`dataset_name`** (`str | None`): 데이터세트의 이름입니다. 여러 손실을 사용하는 다중 데이터세트 학습에 사용됩니다.

**반환값**

- (`DatasetDict | Dataset | None`): 전처리된 데이터세트입니다. 데이터세트 이름이 지연 열로 추가되어 있을 수 있습니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L1098-L1123)

#### `push_to_hub` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.push_to_hub}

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

!!! note

    이 독스트링은 [`Trainer.push_to_hub`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

`self.model`과 `self.processing_class`를 🤗 모델 허브의 `self.args.hub_model_id` 저장소에 업로드합니다.

**매개변수**

- **`commit_message`** (`str, optional, defaults to "End of training"`): 푸시할 때 사용할 커밋 메시지입니다.
- **`blocking`** (`bool, optional, defaults to True`): `git push`가 완료되었을 때만 함수가 반환되어야 하는지 여부입니다.
- **`token`** (`str, optional, defaults to None`): Trainer의 원래 인수를 덮어쓸, 쓰기 권한이 있는 토큰입니다.
- **`revision`** (`str, optional`): 커밋할 git 리비전입니다. 기본값은 "main" 브랜치의 헤드입니다.
- **`private`** (`bool, optional`): 저장소를 만들 때 비공개로 할지 여부입니다. 기본값은 `args.hub_private_repo`입니다. 저장소가 이미 있으면 효과가 없습니다.
- **`kwargs`** (`dict[str, Any], optional`): `Trainer.create_model_card`에 전달되는 추가 키워드 인수입니다.

**반환값**

- `blocking=False`이면 모델이 푸시된 저장소의 URL이고, `blocking=True`이면 커밋의 진행 상황을 추적하는 `Future` 객체입니다.

#### `remove_callback` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.remove_callback}

```python
remove_callback(callback: type[TrainerCallback] | TrainerCallback) -> None
```

!!! note

    이 독스트링은 [`Trainer.remove_callback`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 리스트에서 콜백을 제거합니다.

**매개변수**

- **`callback`** (`type or [transformers.TrainerCallback]`): [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback) 클래스 또는 [`transformers.TrainerCallback`](https://huggingface.co/docs/transformers/main/en/main_classes/trainer#transformers.TrainerCallback)의 인스턴스입니다. 첫 번째 경우에는 콜백 리스트에서 발견된 해당 클래스의 첫 번째 멤버를 제거합니다.

#### `save_model` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.save_model}

```python
save_model(output_dir: str | None = None, _internal_call: bool = False) -> None
```

!!! note

    이 독스트링은 [`Trainer.save_model`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

`from_pretrained()`로 다시 불러올 수 있도록 모델을 저장합니다.

메인 프로세스에서만 저장합니다.

#### `set_initial_training_values` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.set_initial_training_values}

```python
set_initial_training_values(
    args: TrainingArguments,
    dataloader: DataLoader,
) -> tuple[int, int, int, int, int, int | None, int]
```

!!! note

    이 독스트링은 [`Trainer.set_initial_training_values`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

다음 값을 계산해 반환합니다.

- `num_train_epochs`
- `num_update_steps_per_epoch`
- `num_examples`
- `num_train_samples`
- `total_train_batch_size`
- `steps_in_epoch`(에포크당 총 배치 수)
- `max_steps`

#### `should_dataset_name_column_be_added` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.should_dataset_name_column_be_added}

```python
should_dataset_name_column_be_added(
    dataset: DatasetDict | Dataset | None,
    args: BaseTrainingArguments,
    loss: nn.Module | dict[str, nn.Module],
) -> bool
```

데이터세트가 DatasetDict이고, *동시에* 다음 중 하나에 해당하면 데이터세트에 데이터세트 이름 열을 추가해야 합니다.

a. 손실이 딕셔너리인 경우, b. 프롬프트에 데이터세트 이름의 매핑이 포함된 경우, 또는 c. router_mapping에 데이터세트 이름의 매핑이 포함된 경우.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/trainer.py#L1125-L1146)

#### `store_flos` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.store_flos}

```python
store_flos() -> None
```

!!! note

    이 독스트링은 [`Trainer.store_flos`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

모델에 들어간 부동소수점 연산의 수를 저장합니다.

#### `train` {#sentence_transformers.sentence_transformer.trainer.SentenceTransformerTrainer.train}

```python
train(
    resume_from_checkpoint: str | bool | None = None,
    trial: optuna.Trial | dict[str, Any] | None = None,
    ignore_keys_for_eval: list[str] | None = None,
) -> TrainOutput
```

!!! note

    이 독스트링은 [`Trainer.train`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습의 주 진입점입니다.

**매개변수**

- **`resume_from_checkpoint`** (`str or bool, optional`): `str`이면 이전 `Trainer` 인스턴스가 저장한 체크포인트의 로컬 경로입니다. `bool`이고 `True`이면 이전 `Trainer` 인스턴스가 *args.output_dir*에 저장한 마지막 체크포인트를 불러옵니다. 값이 있으면 여기서 불러온 모델/옵티마이저/스케줄러 상태에서 학습을 재개합니다.
- **`trial`** (`optuna.Trial or dict[str, Any], optional`): 시행 실행 또는 하이퍼파라미터 탐색을 위한 하이퍼파라미터 딕셔너리입니다.
- ignore_keys_for_eval (`list[str]`, *선택 사항*) 모델의 출력이 딕셔너리인 경우, 학습 중 평가를 위해 예측을 수집할 때 무시해야 하는 출력 키의 리스트입니다.

**반환값**

- (`trainer_utils.TrainOutput`): 전역 스텝 수, 학습 손실, 지표를 담은 객체입니다.
