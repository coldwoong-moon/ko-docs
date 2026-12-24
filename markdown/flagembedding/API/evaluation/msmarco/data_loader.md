<!-- 원문: https://bge-model.com/API/evaluation/msmarco/data_loader.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터 로더

### `MSMARCOEvalDataLoader` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader}

```python
class FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader(
    eval_name: str,
    dataset_dir: Optional[str] = None,
    cache_dir: Optional[str] = None,
    token: Optional[str] = None,
    force_redownload: bool = False,
)
```

기반 클래스: `AbsEvalDataLoader`

MSMARCO용 데이터 로더 클래스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L13-L277)

## 메서드

### `available_dataset_names` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader.available_dataset_names}

```python
available_dataset_names() -> List[str]
```

사용할 수 있는 데이터세트 이름을 구합니다.

**반환값**

- (`List[str]`): 사용할 수 있는 모든 데이터세트 이름입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L17-L24)

### `available_splits` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader.available_splits}

```python
available_splits(dataset_name: Optional[str] = None) -> List[str]
```

사용할 수 있는 분할을 구합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트 이름입니다. 기본값은 `None`입니다.

**반환값**

- (`List[str]`): 데이터세트에서 사용할 수 있는 모든 분할입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L26-L36)

### `_load_remote_corpus` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader._load_remote_corpus}

```python
_load_remote_corpus(
    dataset_name: str,
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

HF에서 말뭉치 데이터세트를 로드합니다.

**매개변수**

- **`dataset_name`** (`str`): 데이터세트의 이름입니다.
- **`save_dir`** (`Optional[str], optional`): 데이터세트를 저장할 디렉터리입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 말뭉치의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L38-L102)

### `_load_remote_qrels` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader._load_remote_qrels}

```python
_load_remote_qrels(
    dataset_name: Optional[str] = None,
    split: str = 'dev',
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

HF에서 qrels를 로드합니다.

**매개변수**

- **`dataset_name`** (`str`): 데이터세트의 이름입니다.
- **`split`** (`str, optional`): 데이터세트의 분할입니다. 기본값은 `'dev'`입니다.
- **`save_dir`** (`Optional[str], optional`): 데이터세트를 저장할 디렉터리입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): 로드한 qrel의 datasets 인스턴스입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L104-L196)

### `_load_remote_queries` {#FlagEmbedding.evaluation.msmarco.MSMARCOEvalDataLoader._load_remote_queries}

```python
_load_remote_queries(
    dataset_name: Optional[str] = None,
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

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/evaluation/msmarco/data_loader.py#L198-L277)
