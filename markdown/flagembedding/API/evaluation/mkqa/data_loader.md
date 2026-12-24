<!-- 원문: https://bge-model.com/API/evaluation/mkqa/data_loader.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터 로더

### `MKQAEvalDataLoader` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader}

```python
class FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader(
    eval_name: str,
    dataset_dir: Optional[str] = None,
    cache_dir: Optional[str] = None,
    token: Optional[str] = None,
    force_redownload: bool = False,
)
```

기반 클래스: `AbsEvalDataLoader`

MKQA용 데이터 로더 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L15-L228)

## 메서드

### `available_dataset_names` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader.available_dataset_names}

```python
available_dataset_names() -> List[str]
```

사용할 수 있는 데이터세트 이름을 구합니다.

**반환값**

- (`List[str]`): 사용할 수 있는 모든 데이터세트 이름입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L19-L26)

### `available_splits` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader.available_splits}

```python
available_splits(dataset_name: Optional[str] = None) -> List[str]
```

사용할 수 있는 분할을 구합니다.

**매개변수**

- **`dataset_name`** (`str`): 데이터세트 이름입니다.

**반환값**

- (`List[str]`): 데이터세트에서 사용할 수 있는 모든 분할입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L28-L38)

### `load_corpus` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader.load_corpus}

```python
load_corpus(dataset_name: Optional[str] = None) -> datasets.DatasetDict
```

말뭉치를 로드합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 None입니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 말뭉치의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L40-L54)

### `_load_local_qrels` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader._load_local_qrels}

```python
_load_local_qrels(
    save_dir: str,
    dataset_name: Optional[str] = None,
    split: str = 'test',
) -> datasets.DatasetDict
```

로컬 데이터세트에서 qrels 로드를 시도합니다.

**매개변수**

- **`save_dir`** (`str`): 데이터 파일을 저장하는 디렉터리입니다.
- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 데이터세트의 분할입니다. 기본값은 `'test'`입니다.

**예외**

- **`ValueError`**: 로컬 qrels를 찾을 수 없어 원격에서 내려받기를 시도합니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 qrels의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L56-L87)

### `_load_remote_corpus` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader._load_remote_corpus}

```python
_load_remote_corpus(
    dataset_name: Optional[str] = None,
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

https://arxiv.org/pdf/2402.03216 을 참고하세요. BeIR 데이터세트의 말뭉치를 사용합니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L89-L130)

### `_load_remote_qrels` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader._load_remote_qrels}

```python
_load_remote_qrels(
    dataset_name: str,
    split: str = 'test',
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

HF에서 원격 qrels를 로드합니다.

**매개변수**

- **`dataset_name`** (`str`): 데이터세트의 이름입니다.
- **`split`** (`str, optional`): 데이터세트의 분할입니다. 기본값은 `'test'`입니다.
- **`save_dir`** (`Optional[str], optional`): 데이터세트를 저장할 디렉터리입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 qrel의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L132-L181)

### `_load_remote_queries` {#FlagEmbedding.evaluation.mkqa.MKQAEvalDataLoader._load_remote_queries}

```python
_load_remote_queries(
    dataset_name: str,
    split: str = 'test',
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

HF에서 쿼리를 로드합니다.

**매개변수**

- **`dataset_name`** (`str`): 데이터세트의 이름입니다.
- **`split`** (`str, optional`): 데이터세트의 분할입니다. 기본값은 `'test'`입니다.
- **`save_dir`** (`Optional[str], optional`): 데이터세트를 저장할 디렉터리입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 쿼리의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/mkqa/data_loader.py#L183-L228)
