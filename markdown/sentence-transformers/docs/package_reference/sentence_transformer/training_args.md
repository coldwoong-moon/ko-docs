<!-- 원문: https://www.sbert.net/docs/package_reference/sentence_transformer/training_args.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 학습 인수

## SentenceTransformerTrainingArguments


### `SentenceTransformerTrainingArguments` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments}

```python
class sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments(
    prompts: Union[str, None, dict[str, str], dict[str, dict[str, str]]] = None,
    batch_sampler: Union[BatchSamplers, str, DefaultBatchSampler, Callable[..., DefaultBatchSampler]] = BatchSamplers.BATCH_SAMPLER,
    multi_dataset_batch_sampler: Union[MultiDatasetBatchSamplers, str, MultiDatasetDefaultBatchSampler, Callable[..., MultiDatasetDefaultBatchSampler]] = MultiDatasetBatchSamplers.PROPORTIONAL,
    router_mapping: Union[str, None, dict[str, str], dict[str, dict[str, str]]] = dict(),
    learning_rate_mapping: Union[str, None, dict[str, float]] = dict(),
    activation_checkpointing: bool | None = None,
    activation_checkpointing_kwargs: Union[dict[str, Any], str, None] = None,
    warmup_ratio: float | None = lambda: None if parse_version(transformers_version) >= parse_version('5.0.0') else 0.0(),
)
```

기반 클래스: `BaseTrainingArguments`

SentenceTransformerTrainingArguments는 [`BaseTrainingArguments`](../base/training_args.md#sentence_transformers.base.training_args.BaseTrainingArguments)를 확장해 Sentence Transformers에 특화된 추가 인수를 제공합니다. 사용할 수 있는 인수의 전체 목록은 `TrainingArguments`를 참고하세요.

**매개변수**

- **`output_dir`** (`str`): 모델 체크포인트가 기록될 출력 디렉터리입니다.
- **`prompts`** (`Union[Dict[str, Dict[str, str]], Dict[str, str], str], optional`): 학습, 평가, 테스트 데이터세트의 각 열에 사용할 프롬프트입니다. 다음 네 가지 형식을 사용할 수 있습니다.

    1. `str`: 데이터세트의 모든 열에 사용할 단일 프롬프트입니다. 학습/평가/테스트 데이터세트가 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)인지 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)인지는 상관없습니다.
    2. `Dict[str, str]`: 열 이름을 프롬프트에 매핑하는 딕셔너리입니다. 학습/평가/테스트 데이터세트가 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)인지 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)인지는 상관없습니다.
    3. `Dict[str, str]`: 데이터세트 이름을 프롬프트에 매핑하는 딕셔너리입니다. 학습/평가/테스트 데이터세트가 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)이거나 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)의 딕셔너리인 경우에만 사용해야 합니다.
    4. `Dict[str, Dict[str, str]]`: 데이터세트 이름을, 열 이름을 프롬프트에 매핑하는 딕셔너리에 매핑하는 딕셔너리입니다. 학습/평가/테스트 데이터세트가 [`datasets.DatasetDict`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.DatasetDict)이거나 [`datasets.Dataset`](https://huggingface.co/docs/datasets/main/en/package_reference/main_classes#datasets.Dataset)의 딕셔너리인 경우에만 사용해야 합니다.

- **`batch_sampler`** (`Union[BatchSamplers, str, DefaultBatchSampler, Callable[[...], DefaultBatchSampler]], optional`): 사용할 배치 샘플러입니다. 유효한 옵션은 [`BatchSamplers`](../base/sampler.md#sentence_transformers.base.sampler.BatchSamplers)를 참고하세요. 기본값은 `BatchSamplers.BATCH_SAMPLER`입니다.
- **`multi_dataset_batch_sampler`** (`Union[MultiDatasetBatchSamplers, str, MultiDatasetDefaultBatchSampler, Callable[[...], MultiDatasetDefaultBatchSampler]], optional`): 사용할 다중 데이터세트 배치 샘플러입니다. 유효한 옵션은 [`MultiDatasetBatchSamplers`](../base/sampler.md#sentence_transformers.base.sampler.MultiDatasetBatchSamplers)를 참고하세요. 기본값은 `MultiDatasetBatchSamplers.PROPORTIONAL`입니다.
- **`router_mapping`** (`Dict[str, str] | Dict[str, Dict[str, str]], optional`): 데이터세트 열 이름을 "query"나 "document" 같은 Router 경로에 매핑한 것입니다. 각 데이터세트에 어떤 Router 하위 모듈을 사용할지 지정하는 데 사용됩니다. 다음 두 가지 형식을 사용할 수 있습니다.

    1. `Dict[str, str]`: 열 이름을 라우트에 매핑합니다.
    2. `Dict[str, Dict[str, str]]`: 다중 데이터세트 학습/평가를 위해, 데이터세트 이름을 열 이름과 라우트의 매핑에 매핑합니다.

- **`learning_rate_mapping`** (`Dict[str, float] | None, optional`): 매개변수 이름 정규 표현식을 학습률에 매핑한 것입니다. 이를 통해 모델의 부분마다 서로 다른 학습률을 설정할 수 있습니다. 예를 들어 SparseStaticEmbedding 모듈에는 `{'SparseStaticEmbedding\.*': 1e-3}`을 사용합니다. 모델의 특정 부분을 서로 다른 학습률로 파인튜닝하려는 경우에 유용합니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/sentence_transformer/training_args.py#L9-L50)

#### `ddp_timeout_delta` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.ddp_timeout_delta}

```python
@property
ddp_timeout_delta: timedelta
```

!!! note

    이 독스트링은 [`TrainingArguments.ddp_timeout_delta`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

torch.distributed.init_process_group은 timedelta 변수를 기대하므로, 이를 위한 실제 타임아웃입니다.

#### `device` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.device}

```python
@property
device: torch.device
```

!!! note

    이 독스트링은 [`TrainingArguments.device`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 프로세스가 사용하는 장치입니다.

#### `eval_batch_size` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.eval_batch_size}

```python
@property
eval_batch_size: int
```

!!! note

    이 독스트링은 [`TrainingArguments.eval_batch_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

평가에 사용되는 실제 배치 크기입니다.

#### `get_process_log_level` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.get_process_log_level}

```python
get_process_log_level()
```

!!! note

    이 독스트링은 [`TrainingArguments.get_process_log_level`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 프로세스가 노드 0의 메인 프로세스인지, 0이 아닌 노드의 메인 프로세스인지, 메인이 아닌 프로세스인지에 따라 사용할 로그 레벨을 반환합니다.

메인 프로세스의 경우 `log_level` 인수로 재정의하지 않는 한 로그 레벨의 기본값은 설정된 로깅 레벨입니다(아무것도 하지 않았다면 `logging.WARNING`).

복제 프로세스의 경우 `log_level_replica` 인수로 재정의하지 않는 한 로그 레벨의 기본값은 `logging.WARNING`입니다.

메인 프로세스 설정과 복제 프로세스 설정 중 어느 것을 사용할지는 `should_log`의 반환값에 따라 결정됩니다.

#### `get_warmup_steps` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.get_warmup_steps}

```python
get_warmup_steps(num_training_steps: int)
```

!!! note

    이 독스트링은 [`TrainingArguments.get_warmup_steps`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

선형 워밍업에 사용되는 스텝 수를 가져옵니다.

#### `local_process_index` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.local_process_index}

```python
@property
local_process_index
```

!!! note

    이 독스트링은 [`TrainingArguments.local_process_index`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

사용 중인 로컬 프로세스의 인덱스입니다.

#### `main_process_first` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.main_process_first}

```python
main_process_first(local=True, desc='work')
```

!!! note

    이 독스트링은 [`TrainingArguments.main_process_first`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

메인 프로세스에서 어떤 작업을 하는 동안 복제 프로세스를 차단하고, 작업이 끝나면 복제 프로세스를 해제해야 하는 torch 분산 환경을 위한 컨텍스트 관리자입니다.

이러한 용도 중 하나는 `datasets`의 `map` 기능입니다. 효율을 위해 이 기능은 메인 프로세스에서 한 번만 실행해야 하며, 완료되면 결과의 캐시된 버전이 저장되고 이후 복제 프로세스가 이를 자동으로 불러옵니다.

**매개변수**

- **`local`** (`bool, optional, defaults to True`): `True`이면 먼저 실행되는 프로세스는 각 노드의 랭크 0 프로세스이고, `False`이면 노드 랭크 0의 랭크 0 프로세스입니다. 공유 파일 시스템을 사용하는 다중 노드 환경에서는 첫 번째 노드의 메인 프로세스만 처리하도록 `local=False`를 사용하는 것이 대체로 적합합니다. 그러나 파일 시스템이 공유되지 않으면 각 노드의 메인 프로세스가 처리해야 하며, 이것이 기본 동작입니다.
- **`desc`** (`str, optional, defaults to "work"`): 디버그 로그에 사용할 작업 설명입니다.

#### `n_gpu` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.n_gpu}

```python
@property
n_gpu
```

!!! note

    이 독스트링은 [`TrainingArguments.n_gpu`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 프로세스가 사용하는 GPU 수입니다.

!!! note "참고"

    사용 가능한 GPU가 여러 개이지만 분산 학습을 사용하지 않을 때만 1보다 큽니다. 분산 학습에서는 항상 1입니다.

#### `parallel_mode` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.parallel_mode}

```python
@property
parallel_mode
```

!!! note

    이 독스트링은 [`TrainingArguments.parallel_mode`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

여러 GPU/TPU 코어를 사용할 수 있는 경우 병렬화에 사용되는 현재 모드입니다. 다음 중 하나입니다.

- `ParallelMode.NOT_PARALLEL`: 병렬 처리 없음(CPU 또는 GPU 하나).
- `ParallelMode.NOT_DISTRIBUTED`: 단일 프로세스에서 여러 GPU 사용(`torch.nn.DataParallel` 사용).
- `ParallelMode.DISTRIBUTED`: 여러 GPU를 사용하며 각각 자체 프로세스를 가짐(`torch.nn.DistributedDataParallel` 사용).
- `ParallelMode.TPU`: 여러 TPU 코어 사용.

#### `place_model_on_device` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.place_model_on_device}

```python
@property
place_model_on_device: bool | None
```

!!! note

    이 독스트링은 [`TrainingArguments.place_model_on_device`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

일부 특정 통합을 위해 서브클래싱하고 재정의할 수 있습니다.

#### `process_index` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.process_index}

```python
@property
process_index
```

!!! note

    이 독스트링은 [`TrainingArguments.process_index`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 사용 중인 프로세스의 인덱스입니다.

#### `set_dataloader` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_dataloader}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_dataloader`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

데이터로더 생성과 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`drop_last`** (`bool, optional, defaults to False`): 마지막 불완전한 배치를 버릴지 여부입니다(데이터세트 길이가 배치 크기로 나누어떨어지지 않는 경우).
- **`num_workers`** (`int, optional, defaults to 0`): 데이터 로딩에 사용할 하위 프로세스 수입니다(PyTorch 전용). 0이면 데이터를 메인 프로세스에서 불러옵니다.
- **`pin_memory`** (`bool, optional, defaults to True`): 데이터 로더에서 메모리를 고정(pin)할지 여부입니다. 기본값은 `True`입니다.
- **`persistent_workers`** (`bool, optional, defaults to False`): True이면 데이터세트를 한 번 모두 소비한 뒤에도 데이터 로더가 워커 프로세스를 종료하지 않습니다. 이렇게 하면 워커의 Dataset 인스턴스를 살아 있는 상태로 유지할 수 있습니다. 학습 속도가 빨라질 수 있지만 RAM 사용량이 늘어납니다. 기본값은 `False`입니다.
- **`prefetch_factor`** (`int, optional`): 각 워커가 미리 불러오는 배치 수입니다. 2이면 모든 워커에 걸쳐 총 2 * num_workers개의 배치를 미리 가져옵니다.
- **`multiprocessing_context`** (`str, optional`): 데이터 로딩 워커에 사용할 멀티프로세싱 시작 방식(`"fork"`, `"spawn"`, `"forkserver"`)입니다. 기본값은 PyTorch의 기본 시작 방식입니다. 객체가 fork에 안전하지 않은 소스(예: `pyarrow`를 통한 HDFS)에서 스트리밍할 때는 `"spawn"`을 사용하세요. `"spawn"`에서는 사용자 지정 `collate_fn`이나 데이터세트 코드를 모듈 수준에서 임포트할 수 있어야 합니다(람다/클로저 불가).
- **`in_order`** (`bool, optional, defaults to True`): `True`이면 데이터 로더가 워커에 작업을 배정한 순서대로 배치를 생성합니다. `False`로 설정하면 준비되는 즉시 배치를 생성하며, 이는 `IterableDataset` 스트리밍 워크로드의 꼬리 지연 시간을 줄일 수 있습니다. PyTorch >= 2.6이 필요합니다.
- auto_find_batch_size (`bool`, *선택 사항*, 기본값 `False`) 지수적 감소를 통해 메모리에 맞는 배치 크기를 자동으로 찾아 CUDA 메모리 부족 오류를 피할지 여부입니다. accelerate가 설치되어 있어야 합니다(`pip install accelerate`).
- **`ignore_data_skip`** (`bool, optional, defaults to False`): 학습을 재개할 때 데이터 로딩을 이전 학습과 같은 단계로 맞추기 위해 에포크와 배치를 건너뛸지 여부입니다. `True`로 설정하면 (건너뛰는 단계가 오래 걸릴 수 있으므로) 학습이 더 빨리 시작되지만, 중단된 학습이 계속되었을 때와 같은 결과는 나오지 않습니다.
- **`sampler_seed`** (`int, optional`): 데이터 샘플러에 사용할 난수 시드입니다. 설정하지 않으면 데이터 샘플링용 난수 생성기는 `self.seed`와 같은 시드를 사용합니다. 모델 시드와 무관하게 데이터 샘플링의 재현성을 보장하는 데 사용할 수 있습니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_dataloader(train_batch_size=16, eval_batch_size=64)
>>> args.per_device_train_batch_size
16
```

#### `set_evaluate` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_evaluate}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_evaluate`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

평가와 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`strategy`** (`str or trainer_utils.IntervalStrategy, optional, defaults to "no"`): 학습 중에 채택할 평가 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 평가하지 않습니다.
    - `"steps"`: `steps`마다 평가하고 로그를 기록합니다.
    - `"epoch"`: 각 에포크가 끝날 때 평가합니다.

      `strategy`를 `"no"`가 아닌 값으로 설정하면 `self.do_eval`이 `True`로 설정됩니다.

- **`steps`** (`int, optional, defaults to 500`): `strategy="steps"`인 경우 두 평가 사이의 업데이트 스텝 수입니다.
- **`batch_size`** (`int optional, defaults to 8`): 평가에 사용되는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.
- **`accumulation_steps`** (`int, optional`): 결과를 CPU로 옮기기 전에 출력 텐서를 누적할 예측 스텝 수입니다. 설정하지 않으면 전체 예측이 GPU/TPU에 누적된 뒤 CPU로 옮겨집니다(더 빠르지만 메모리가 더 많이 필요합니다).
- **`delay`** (`float, optional`): 첫 평가를 수행하기 전에 기다릴 에포크 또는 스텝 수입니다. 단위는 eval_strategy에 따라 달라집니다.
- **`loss_only`** (`bool, optional, defaults to False`): 손실을 제외한 모든 출력을 무시합니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_evaluate(strategy="steps", steps=100)
>>> args.eval_steps
100
```

#### `set_logging` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_logging}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_logging`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

로깅과 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`strategy`** (`str or trainer_utils.IntervalStrategy, optional, defaults to "steps"`): 학습 중에 채택할 로깅 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 로그를 기록하지 않습니다.
    - `"epoch"`: 각 에포크가 끝날 때 로그를 기록합니다.
    - `"steps"`: `logging_steps`마다 로그를 기록합니다.

- **`steps`** (`int, optional, defaults to 500`): `strategy="steps"`인 경우 두 로그 사이의 업데이트 스텝 수입니다.
- **`level`** (`str, optional, defaults to "passive"`): 메인 프로세스에서 사용할 로거의 로그 레벨입니다. 문자열로 된 로그 레벨인 `"debug"`, `"info"`, `"warning"`, `"error"`, `"critical"`과, 아무것도 설정하지 않고 애플리케이션이 레벨을 설정하게 하는 `"passive"` 레벨 중에서 선택할 수 있습니다.
- **`report_to`** (`str or list[str], optional, defaults to "none"`): 결과와 로그를 보고할 통합의 리스트입니다. 지원되는 플랫폼은 `"azure_ml"`, `"clearml"`, `"codecarbon"`, `"comet_ml"`, `"dagshub"`, `"dvclive"`, `"flyte"`, `"mlflow"`, `"swanlab"`, `"tensorboard"`, `"trackio"`, `"wandb"`입니다. 설치된 모든 통합에 보고하려면 `"all"`을, 통합을 사용하지 않으려면 `"none"`을 사용하세요.
- **`first_step`** (`bool, optional, defaults to False`): 첫 번째 `global_step`에서 로그를 기록하고 평가할지 여부입니다.
- **`nan_inf_filter`** (`bool, optional, defaults to True`): 로깅할 때 `nan` 및 `inf` 손실을 걸러낼지 여부입니다. `True`로 설정하면 손실이 `nan` 또는 `inf`인 모든 스텝의 손실을 걸러내고, 대신 현재 로깅 구간의 평균 손실을 사용합니다.

    !!! tip

        `nan_inf_filter`는 손실 값의 로깅에만 영향을 주며, 기울기를 계산하거나 모델에 적용하는 동작은 바꾸지 않습니다.

- **`on_each_node`** (`bool, optional, defaults to True`): 다중 노드 분산 학습에서 `log_level`을 사용해 노드마다 한 번씩 로그를 기록할지, 아니면 메인 노드에서만 기록할지 여부입니다.
- **`replica_level`** (`str, optional, defaults to "passive"`): 복제 프로세스에서 사용할 로거의 로그 레벨입니다. 선택지는 `log_level`과 같습니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_logging(strategy="steps", steps=100)
>>> args.logging_steps
100
```

#### `set_lr_scheduler` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_lr_scheduler}

```python
set_lr_scheduler(
    name: str | SchedulerType = 'linear',
    num_epochs: float = 3.0,
    max_steps: int = -1,
    warmup_steps: float = 0,
)
```

!!! note

    이 독스트링은 [`TrainingArguments.set_lr_scheduler`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습률 스케줄러 및 그 하이퍼파라미터와 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`name`** (`str or SchedulerType, optional, defaults to "linear"`): 사용할 스케줄러 유형입니다. 가능한 모든 값은 `SchedulerType` 문서를 참고하세요.
- **`num_epochs`** (`float, optional, defaults to 3.0`): 수행할 총 학습 에포크 수입니다(정수가 아니면 학습을 멈추기 전에 마지막 에포크에서 소수 부분에 해당하는 비율만큼 수행합니다).
- **`max_steps`** (`int, optional, defaults to -1`): 양수로 설정하면 수행할 총 학습 스텝 수입니다. `num_train_epochs`를 재정의합니다. 유한한 데이터세트의 경우 (모든 데이터가 소진되면) `max_steps`에 도달할 때까지 데이터세트를 반복하며 학습합니다. 학습 데이터세트가 `__len__`을 구현하지 않으면(예: 스트리밍 데이터세트) 반드시 양수로 설정해야 합니다. 이 경우 총 스텝 수를 추론할 수 없는데, 이 값은 학습 루프의 범위를 제한하고 학습률 스케줄러를 설정하는 데 필요하기 때문입니다.
- **`warmup_steps`** (`float, optional, defaults to 0`): 0에서 `learning_rate`까지의 선형 워밍업에 사용되는 스텝 수입니다. 정수이거나 `[0,1)` 범위의 실수여야 합니다. 1보다 작으면 0에서 `learning_rate`까지의 선형 워밍업에 사용되는 스텝의 비율로 해석됩니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_lr_scheduler(name="cosine", warmup_steps=0.05)
>>> args.warmup_steps
0.05
```

#### `set_optimizer` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_optimizer}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_optimizer`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

옵티마이저 및 그 하이퍼파라미터와 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`name`** (`str or training_args.OptimizerNames, optional, defaults to "adamw_torch"`): 사용할 옵티마이저로, `"adamw_torch"`, `"adamw_torch_fused"`, `"adamw_anyprecision"`, `"adafactor"` 중 하나입니다.
- **`learning_rate`** (`float, optional, defaults to 5e-5`): 초기 학습률입니다.
- **`weight_decay`** (`float, optional, defaults to 0`): 모든 편향과 LayerNorm 가중치를 제외한 모든 레이어에 적용할 가중치 감쇠입니다(0이 아닌 경우).
- **`beta1`** (`float, optional, defaults to 0.9`): adam 옵티마이저 또는 그 변형의 beta1 하이퍼파라미터입니다.
- **`beta2`** (`float, optional, defaults to 0.999`): adam 옵티마이저 또는 그 변형의 beta2 하이퍼파라미터입니다.
- **`epsilon`** (`float, optional, defaults to 1e-8`): adam 옵티마이저 또는 그 변형의 epsilon 하이퍼파라미터입니다.
- **`args`** (`str, optional`): AnyPrecisionAdamW에 전달되는 선택적 인수입니다(`optim="adamw_anyprecision"`일 때만 유용합니다).

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_optimizer(name="adamw_torch", beta1=0.8)
>>> args.optim
'adamw_torch'
```

#### `set_push_to_hub` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_push_to_hub}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_push_to_hub`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

체크포인트를 Hub와 동기화하는 것과 관련된 모든 인수를 한데 모은 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.push_to_hub`가 `True`로 설정됩니다. 이는 `output_dir`이 (`model_id`로 결정되는) 저장소와 동기화되는 git 디렉터리로 시작하고, (`self.save_strategy`에 따라) 저장이 트리거될 때마다 내용이 푸시된다는 뜻입니다. `Trainer.save_model`을 호출해도 푸시가 트리거됩니다.

**매개변수**

- **`model_id`** (`str`): 로컬 *output_dir*과 동기화할 저장소의 이름입니다. 단순한 모델 ID일 수 있으며, 이 경우 모델은 사용자의 네임스페이스에 푸시됩니다. 그렇지 않으면 `"user_name/model"`처럼 전체 저장소 이름이어야 하며, 이를 통해 `"organization_name/model"`과 같이 자신이 속한 조직에 푸시할 수 있습니다.
- **`strategy`** (`str or trainer_utils.HubStrategy, optional, defaults to "every_save"`): Hub에 푸시할 대상의 범위와 시점을 정의합니다. 가능한 값은 다음과 같습니다.

    - `"end"`: `Trainer.save_model` 메서드가 호출될 때 모델, 모델 구성, processing_class(예: 토크나이저, `Trainer`에 전달된 경우), 모델 카드 초안을 푸시합니다.
    - `"every_save"`: 모델이 저장될 때마다 모델, 모델 구성, processing_class(예: 토크나이저, `Trainer`에 전달된 경우), 모델 카드 초안을 푸시합니다. 학습을 막지 않도록 푸시는 비동기로 이루어지며, 저장이 매우 잦은 경우 이전 푸시가 끝났을 때만 새 푸시를 시도합니다. 마지막 푸시는 학습이 끝날 때 최종 모델로 이루어집니다.
    - `"checkpoint"`: `"every_save"`와 같지만 최신 체크포인트도 last-checkpoint라는 하위 폴더에 푸시되어, `trainer.train(resume_from_checkpoint="last-checkpoint")`로 쉽게 학습을 재개할 수 있습니다.
    - `"all_checkpoints"`: `"checkpoint"`와 같지만 모든 체크포인트가 출력 폴더에 나타나는 그대로 푸시됩니다(따라서 최종 저장소에는 폴더마다 체크포인트 폴더가 하나씩 생깁니다).

- **`token`** (`str, optional`): 모델을 Hub에 푸시하는 데 사용할 토큰입니다. 기본값은 `hf auth login`으로 얻은, 캐시 폴더에 있는 토큰입니다.
- **`private_repo`** (`bool, optional, defaults to False`): 저장소를 비공개로 할지 여부입니다. `None`(기본값)이면 조직의 기본값이 비공개가 아닌 한 저장소는 공개됩니다. 저장소가 이미 있으면 이 값은 무시됩니다.
- **`always_push`** (`bool, optional, defaults to False`): `True`가 아니면 이전 푸시가 끝나지 않았을 때 `Trainer`가 체크포인트 푸시를 건너뜁니다.
- **`revision`** (`str, optional`): Hub에 푸시할 때 사용할 리비전입니다. 브랜치 이름, 태그 또는 커밋 해시일 수 있습니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_push_to_hub("me/awesome-model")
>>> args.hub_model_id
'me/awesome-model'
```

#### `set_save` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_save}

```python
set_save(
    strategy: str | IntervalStrategy = 'steps',
    steps: int = 500,
    total_limit: int | None = None,
    on_each_node: bool = False,
)
```

!!! note

    이 독스트링은 [`TrainingArguments.set_save`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

체크포인트 저장과 관련된 모든 인수를 한데 모은 메서드입니다.

**매개변수**

- **`strategy`** (`str or trainer_utils.IntervalStrategy, optional, defaults to "steps"`): 학습 중에 채택할 체크포인트 저장 전략입니다. 가능한 값은 다음과 같습니다.

    - `"no"`: 학습 중에 저장하지 않습니다.
    - `"epoch"`: 각 에포크가 끝날 때 저장합니다.
    - `"steps"`: `save_steps`마다 저장합니다.

- **`steps`** (`int, optional, defaults to 500`): `strategy="steps"`인 경우 두 체크포인트 저장 사이의 업데이트 스텝 수입니다.
- **`total_limit`** (`int, optional`): 값을 전달하면 체크포인트의 총개수를 제한합니다. `output_dir`에서 오래된 체크포인트를 삭제합니다.
- **`on_each_node`** (`bool, optional, defaults to False`): 다중 노드 분산 학습을 할 때 모델과 체크포인트를 각 노드에 저장할지, 아니면 메인 노드에만 저장할지 여부입니다.

      서로 다른 노드가 같은 저장소를 사용하는 경우에는 각 노드의 파일이 같은 이름으로 저장되므로 이 옵션을 활성화하면 안 됩니다.


예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_save(strategy="steps", steps=100)
>>> args.save_steps
100
```

#### `set_testing` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_testing}

```python
set_testing(batch_size: int = 8, loss_only: bool = False)
```

!!! note

    이 독스트링은 [`TrainingArguments.set_testing`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

따로 떼어 둔(held-out) 데이터세트에서의 테스트와 관련된 모든 기본 인수를 한데 모은 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.do_predict`가 자동으로 `True`로 설정됩니다.

**매개변수**

- **`batch_size`** (`int optional, defaults to 8`): 테스트에 사용되는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.
- **`loss_only`** (`bool, optional, defaults to False`): 손실을 제외한 모든 출력을 무시합니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_testing(batch_size=32)
>>> args.per_device_eval_batch_size
32
```

#### `set_training` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.set_training}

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

!!! note

    이 독스트링은 [`TrainingArguments.set_training`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습과 관련된 모든 기본 인수를 한데 모은 메서드입니다.

!!! tip

    이 메서드를 호출하면 `self.do_train`이 자동으로 `True`로 설정됩니다.

**매개변수**

- **`learning_rate`** (`float, optional, defaults to 5e-5`): 옵티마이저의 초기 학습률입니다.
- **`batch_size`** (`int optional, defaults to 8`): 학습에 사용되는 장치(GPU/TPU 코어/CPU 등)당 배치 크기입니다.
- **`weight_decay`** (`float, optional, defaults to 0`): 옵티마이저에서 모든 편향과 LayerNorm 가중치를 제외한 모든 레이어에 적용할 가중치 감쇠입니다(0이 아닌 경우).
- **`num_epochs`** (`float, optional, defaults to 3.0`): 수행할 총 학습 에포크 수입니다(정수가 아니면 학습을 멈추기 전에 마지막 에포크에서 소수 부분에 해당하는 비율만큼 수행합니다).
- **`max_steps`** (`int, optional, defaults to -1`): 양수로 설정하면 수행할 총 학습 스텝 수입니다. `num_train_epochs`를 재정의합니다. 유한한 데이터세트의 경우 (모든 데이터가 소진되면) `max_steps`에 도달할 때까지 데이터세트를 반복하며 학습합니다. 학습 데이터세트가 `__len__`을 구현하지 않으면(예: 스트리밍 데이터세트) 반드시 양수로 설정해야 합니다. 이 경우 총 스텝 수를 추론할 수 없는데, 이 값은 학습 루프의 범위를 제한하고 학습률 스케줄러를 설정하는 데 필요하기 때문입니다.
- **`gradient_accumulation_steps`** (`int, optional, defaults to 1`): 역전파/업데이트 패스를 수행하기 전에 그래디언트를 누적할 업데이트 스텝 수입니다.

    !!! tip

        기울기 누적을 사용할 때는 역전파가 있는 한 스텝을 한 스텝으로 셉니다. 따라서 로깅, 평가, 저장은 학습 예제 `gradient_accumulation_steps * xxx_step`개마다 수행됩니다.

- **`seed`** (`int, optional, defaults to 42`): 학습을 시작할 때 설정되는 난수 시드입니다. 무작위로 초기화되는 매개변수가 모델에 있는 경우, 실행 간 재현성을 보장하려면 `Trainer.model_init` 함수로 모델을 인스턴스화하세요.
- **`activation_checkpointing`** (`bool, optional, defaults to False`): True이면 활성화 체크포인팅을 사용해 역전파가 느려지는 대신 메모리를 절약합니다.
- **`gradient_checkpointing`** (`bool, optional`): `activation_checkpointing`의 사용 중단된 별칭이며 v6에서 제거될 예정입니다.

예제:

```python
>>> from transformers import TrainingArguments

>>> args = TrainingArguments("working_dir")
>>> args = args.set_training(learning_rate=1e-4, batch_size=32)
>>> args.learning_rate
1e-4
```

#### `should_log` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.should_log}

```python
@property
should_log
```

!!! note

    이 독스트링은 [`TrainingArguments.should_log`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 프로세스가 로그를 생성해야 하는지 여부입니다.

#### `should_save` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.should_save}

```python
@property
should_save
```

!!! note

    이 독스트링은 [`TrainingArguments.should_save`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

현재 프로세스가 모델과 체크포인트 저장 등을 위해 디스크에 기록해야 하는지 여부입니다.

#### `to_dict` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.to_dict}

```python
to_dict()
```

!!! note

    이 독스트링은 [`TrainingArguments.to_dict`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 인스턴스를 직렬화하면서 `Enum`을 해당 값으로 바꿉니다(JSON 직렬화 지원을 위해). 토큰 값은 값을 제거해 숨깁니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/base/training_args.py#L281-L287)

#### `to_json_string` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.to_json_string}

```python
to_json_string()
```

!!! note

    이 독스트링은 [`TrainingArguments.to_json_string`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

이 인스턴스를 JSON 문자열로 직렬화합니다.

#### `to_sanitized_dict` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.to_sanitized_dict}

```python
to_sanitized_dict() -> dict[str, Any]
```

!!! note

    이 독스트링은 [`TrainingArguments.to_sanitized_dict`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

TensorBoard의 hparams와 함께 사용하기 위한 정제된 직렬화입니다.

#### `train_batch_size` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.train_batch_size}

```python
@property
train_batch_size: int
```

!!! note

    이 독스트링은 [`TrainingArguments.train_batch_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

학습에 사용되는 실제 배치 크기입니다.

#### `world_size` {#sentence_transformers.sentence_transformer.training_args.SentenceTransformerTrainingArguments.world_size}

```python
@property
world_size
```

!!! note

    이 독스트링은 [`TrainingArguments.world_size`](https://huggingface.co/docs/transformers/main/en/index)에서 상속되었습니다.

병렬로 사용되는 프로세스 수입니다.
