<!-- 원문: https://bge-model.com/API/abc/finetune/embedder/AbsDataset.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# AbsDataset

## AbsEmbedderTrainDataset

### `AbsEmbedderTrainDataset` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainDataset}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainDataset(
    args: AbsEmbedderDataArguments,
    tokenizer: PreTrainedTokenizer,
)
```

기반 클래스: `Dataset`

학습 데이터세트의 추상 클래스입니다.

**매개변수**

- **`args`** (`AbsEmbedderDataArguments`): 데이터 인수입니다.
- **`tokenizer`** (`PreTrainedTokenizer`): 사용할 토크나이저입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L23-L151)

### 메서드

### `_load_dataset` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainDataset._load_dataset}

```python
_load_dataset(file_path: str)
```

경로에서 데이터세트를 로드합니다.

**매개변수**

- **`file_path`** (`str`): 데이터세트를 로드할 경로입니다.

**예외**

- **`ValueError`**:

      학습 데이터의 특성에서 `pos_scores`와 `neg_scores`를 찾을 수 없습니다.


**반환값**

- (`datasets.Dataset`): 로드한 HF 데이터세트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L54-L81)

### `_shuffle_text` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderTrainDataset._shuffle_text}

```python
_shuffle_text(text)
```

입력 텍스트를 섞습니다.

**매개변수**

- **`text`** (`str`): 입력 텍스트입니다.

**반환값**

- (`str`): 섞은 텍스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L83-L100)

## AbsEmbedderCollator

### `AbsEmbedderCollator` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderCollator}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderCollator(
    query_max_len: int = 32,
    passage_max_len: int = 128,
    sub_batch_size: int = -1,
)
```

기반 클래스: `DataCollatorWithPadding`

추상 임베더 콜레이터입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L153-L242)

## AbsEmbedderSameDatasetTrainDataset

### `AbsEmbedderSameDatasetTrainDataset` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset(
    args: AbsEmbedderDataArguments,
    default_batch_size: int,
    seed: int,
    tokenizer: PreTrainedTokenizer,
    process_index: int = 0,
    num_processes: int = 1,
)
```

기반 클래스: `AbsEmbedderTrainDataset`

같은 데이터세트에서 배치를 샘플링하는 학습 데이터세트의 추상 클래스입니다.

**매개변수**

- **`args`** (`AbsEmbedderDataArguments`): 데이터 인수입니다.
- **`default_batch_size`** (`int`): 학습에 쓰는 기본 배치 크기입니다.
- **`seed`** (`int`): 난수 시드입니다.
- **`tokenizer`** (`PreTrainedTokenizer`): 사용할 토크나이저입니다.
- **`process_index`** (`int, optional`): 현재 프로세스의 인덱스입니다. 기본값은 0입니다.
- **`num_processes`** (`int, optional`): 전체 프로세스 수입니다. 기본값은 1입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L245-L510)

### 메서드

### `refresh_epoch` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset.refresh_epoch}

```python
refresh_epoch()
```

에포크에 맞게 데이터를 새로 고칩니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L379-L401)

### `_load_dataset` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset._load_dataset}

```python
_load_dataset(file_path: str)
```

주어진 경로에서 데이터세트를 로드합니다.

**매개변수**

- **`file_path`** (`str`): 로드할 경로 또는 HF 허브에서 내려받을 경로입니다.

**반환값**

- (`datasets.Dataset`): 로드한 데이터세트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L337-L358)

### `_get_file_batch_size` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset._get_file_batch_size}

```python
@staticmethod
_get_file_batch_size(temp_dataset: datasets.Dataset, default_batch_size: int)
```

데이터세트에 알맞은 배치 크기를 구합니다.

**매개변수**

- **`temp_dataset`** (`datasets.Dataset`): 로드한 `datasets.Dataset` 객체입니다.
- **`default_batch_size`** (`int`): 데이터세트에 지정되어 있지 않을 때 사용할 기본 배치 크기입니다.

**반환값**

- (`int`): 사용할 최종 배치 크기입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L360-L377)

### `_get_train_group_size` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset._get_train_group_size}

```python
_get_train_group_size(batch_raw_data)
```

학습 그룹 크기와 데이터 유형을 구합니다.

**매개변수**

- **`batch_raw_data`** (`datasets.Dataset`): 원시 데이터의 한 배치입니다.

**반환값**

- (`int`): 학습 그룹 크기입니다. str: 태스크의 데이터 유형입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L415-L439)

### `_create_batch_data` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetTrainDataset._create_batch_data}

```python
_create_batch_data(batch_raw_data)
```

쿼리, 문서, 교사 점수를 갖춘 온전한 데이터 배치를 만듭니다.

**매개변수**

- **`batch_raw_data`** (`datasets.Dataset`): 원시 데이터의 한 배치입니다.

**반환값**

- (`List[str]`): 지시문 형식을 적용한 쿼리입니다. List[str]: 지시문 형식을 적용한 문서입니다. List[float]: 모델 증류를 위한 교사 점수입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L441-L510)

## AbsEmbedderSameDatasetCollator

### `AbsEmbedderSameDatasetCollator` {#FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetCollator}

```python
class FlagEmbedding.abc.finetune.embedder.AbsEmbedderSameDatasetCollator(
    query_max_len: int = 32,
    passage_max_len: int = 128,
    sub_batch_size: int = -1,
)
```

기반 클래스: `DataCollatorWithPadding`

SameDataset용 EmbedCollator입니다. 이 콜레이터를 사용한 뒤에는 training_args를 다음과 같이 설정해야 합니다.

`training_args.per_device_train_batch_size = 1`

`training_args.dataloader_num_workers = 0    # avoid multi-processing`

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L513-L604)

## EmbedderTrainerCallbackForDataRefresh

### `EmbedderTrainerCallbackForDataRefresh` {#FlagEmbedding.abc.finetune.embedder.EmbedderTrainerCallbackForDataRefresh}

```python
class FlagEmbedding.abc.finetune.embedder.EmbedderTrainerCallbackForDataRefresh(
    train_dataset: AbsEmbedderSameDatasetTrainDataset,
)
```

기반 클래스: `TrainerCallback`

학습 루프의 상태를 살펴보고 결정을 내리는 콜백 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L607-L624)

### 메서드

### `on_epoch_end` {#FlagEmbedding.abc.finetune.embedder.EmbedderTrainerCallbackForDataRefresh.on_epoch_end}

```python
on_epoch_end(
    args: AbsEmbedderTrainingArguments,
    state: TrainerState,
    control: TrainerControl,
    **kwargs,
)
```

에포크가 끝날 때 호출되는 이벤트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/finetune/embedder/AbsDataset.py#L614-L624)
