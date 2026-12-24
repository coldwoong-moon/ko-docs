<!-- 원문: https://bge-model.com/API/abc/evaluation/data_loader.html | FlagEmbedding, BGE-M3 1.4.2 | 라이선스: MIT | 번역 상태: 완료 -->

# 데이터세트 로더

### `AbsEvalDataLoader` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader}

```python
class FlagEmbedding.abc.evaluation.AbsEvalDataLoader(
    eval_name: str,
    dataset_dir: Optional[str] = None,
    cache_dir: Optional[str] = None,
    token: Optional[str] = None,
    force_redownload: bool = False,
)
```

기반 클래스: `ABC`

평가용 데이터 로더의 기반 클래스입니다.

**매개변수**

- **`eval_name`** (`str`): 현재 평가의 실험 이름입니다.
- **`dataset_dir`** (`str, optional`): 데이터세트의 경로입니다. 기본값은 `None`입니다.
- **`cache_dir`** (`str, optional`): HuggingFace 캐시 디렉터리의 경로입니다. 기본값은 `None`입니다.
- **`token`** (`str, optional`): HF의 비공개 데이터세트와 모델에 접근하기 위한 HF_TOKEN입니다. 기본값은 `None`입니다.
- **`force_redownload`**: True이면 데이터세트를 강제로 다시 내려받아 로컬 데이터세트를 덮어씁니다. 기본값은 `False`입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L14-L423)

## 메서드

### `available_dataset_names` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.available_dataset_names}

```python
available_dataset_names() -> List[str]
```

반환값: List[str]: 사용할 수 있는 데이터세트 이름입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L42-L46)

### `available_splits` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.available_splits}

```python
@abstractmethod
available_splits(dataset_name: Optional[str] = None) -> List[str]
```

반환값: List[str]: 데이터세트에서 사용할 수 있는 분할입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L48-L53)

### `check_dataset_names` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.check_dataset_names}

```python
check_dataset_names(dataset_names: Union[str, List[str]]) -> List[str]
```

데이터세트 이름이 유효한지 확인합니다.

**매개변수**

- **`dataset_names`** (`Union[str, List[str]]`): 데이터세트 이름(str) 또는 데이터세트 이름의 리스트(List[str])입니다.

**예외**

- ValueError

**반환값**

- (`List[str]`): 유효한 데이터세트 이름의 리스트입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L55-L74)

### `check_splits` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.check_splits}

```python
check_splits(
    splits: Union[str, List[str]],
    dataset_name: Optional[str] = None,
) -> List[str]
```

데이터세트에서 해당 분할을 사용할 수 있는지 확인합니다.

**매개변수**

- **`splits`** (`Union[str, List[str]]`): 확인할 분할입니다.
- **`dataset_name`** (`Optional[str], optional`): 확인할 데이터세트의 이름입니다. 기본값은 `None`입니다.

**반환값**

- (`List[str]`): 사용할 수 있는 분할입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L76-L95)

### `load_corpus` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.load_corpus}

```python
load_corpus(dataset_name: Optional[str] = None) -> datasets.DatasetDict
```

데이터세트에서 말뭉치를 로드합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): id를 키로, 제목과 텍스트를 값으로 하는 말뭉치 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L97-L113)

### `load_qrels` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.load_qrels}

```python
load_qrels(
    dataset_name: Optional[str] = None,
    split: str = 'test',
) -> datasets.DatasetDict
```

데이터세트에서 qrels를 로드합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 관련성 정보를 로드할 분할입니다. 기본값은 `'test'`입니다.

**예외**

- ValueError

**반환값**

- (`datasets.DatasetDict`): 쿼리와 문서의 관련성 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L115-L141)

### `load_queries` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader.load_queries}

```python
load_queries(
    dataset_name: Optional[str] = None,
    split: str = 'test',
) -> datasets.DatasetDict
```

데이터세트에서 쿼리를 로드합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 쿼리를 로드할 분할입니다. 기본값은 `'test'`입니다.

**예외**

- ValueError

**반환값**

- (`datasets.DatasetDict`): id를 키로, 쿼리 텍스트를 값으로 하는 쿼리 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L143-L169)

### `_load_remote_corpus` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_remote_corpus}

```python
_load_remote_corpus(
    dataset_name: Optional[str] = None,
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

원격 데이터세트에서 말뭉치를 로드하는 추상 메서드로, 자식 클래스에서 재정의해야 합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`save_dir`** (`Optional[str], optional`): 새로 내려받은 말뭉치를 저장할 경로입니다. 기본값은 `None`입니다.

**예외**

- **`NotImplementedError`**: 원격 말뭉치 로드가 구현되지 않았습니다.

**반환값**

- (`datasets.DatasetDict`): id를 키로, 제목과 텍스트를 값으로 하는 말뭉치 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L171-L188)

### `_load_remote_qrels` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_remote_qrels}

```python
_load_remote_qrels(
    dataset_name: Optional[str] = None,
    split: str = 'test',
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

원격 데이터세트에서 관련성 정보를 로드하는 추상 메서드로, 자식 클래스에서 재정의해야 합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 원격 데이터세트에서 로드할 분할입니다. 기본값은 `'test'`입니다.
- **`save_dir`** (`Optional[str], optional`): 새로 내려받은 관련성 정보를 저장할 경로입니다. 기본값은 `None`입니다.

**예외**

- **`NotImplementedError`**: 원격 qrels 로드가 구현되지 않았습니다.

**반환값**

- (`datasets.DatasetDict`): 쿼리와 문서의 관련성 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L190-L209)

### `_load_remote_queries` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_remote_queries}

```python
_load_remote_queries(
    dataset_name: Optional[str] = None,
    split: str = 'test',
    save_dir: Optional[str] = None,
) -> datasets.DatasetDict
```

원격 데이터세트에서 쿼리를 로드하는 추상 메서드로, 자식 클래스에서 재정의해야 합니다.

**매개변수**

- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 원격 데이터세트에서 로드할 분할입니다. 기본값은 `'test'`입니다.
- **`save_dir`** (`Optional[str], optional`): 새로 내려받은 쿼리를 저장할 경로입니다. 기본값은 `None`입니다.

**예외**

- NotImplementedError

**반환값**

- (`datasets.DatasetDict`): id를 키로, 쿼리 텍스트를 값으로 하는 쿼리 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L211-L230)

### `_load_local_corpus` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_local_corpus}

```python
_load_local_corpus(
    save_dir: str,
    dataset_name: Optional[str] = None,
) -> datasets.DatasetDict
```

로컬 데이터세트에서 말뭉치를 로드합니다.

**매개변수**

- **`save_dir`** (`str`): 로드한 말뭉치를 저장할 경로입니다.
- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.

**반환값**

- (`datasets.DatasetDict`): id를 키로, 제목과 텍스트를 값으로 하는 말뭉치 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L232-L253)

### `_load_local_qrels` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_local_qrels}

```python
_load_local_qrels(
    save_dir: str,
    dataset_name: Optional[str] = None,
    split: str = 'test',
) -> datasets.DatasetDict
```

로컬 데이터세트에서 관련성 정보를 로드합니다.

**매개변수**

- **`save_dir`** (`str`): 로드한 관련성 정보를 저장할 경로입니다.
- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 로컬 데이터세트에서 로드할 분할입니다. 기본값은 `'test'`입니다.

**예외**

- ValueError

**반환값**

- (`datasets.DatasetDict`): 쿼리와 문서의 관련성 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L255-L288)

### `_load_local_queries` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._load_local_queries}

```python
_load_local_queries(
    save_dir: str,
    dataset_name: Optional[str] = None,
    split: str = 'test',
) -> datasets.DatasetDict
```

로컬 데이터세트에서 쿼리를 로드합니다.

**매개변수**

- **`save_dir`** (`str`): 로드한 쿼리를 저장할 경로입니다.
- **`dataset_name`** (`Optional[str], optional`): 데이터세트의 이름입니다. 기본값은 `None`입니다.
- **`split`** (`str, optional`): 로컬 데이터세트에서 로드할 분할입니다. 기본값은 `'test'`입니다.

**예외**

- ValueError

**반환값**

- (`datasets.DatasetDict`): id를 키로, 쿼리 텍스트를 값으로 하는 쿼리 딕셔너리입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L290-L317)

### `_download_file` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._download_file}

```python
_download_file(download_url: str, save_dir: str)
```

제공된 URL에서 파일을 내려받습니다.

**매개변수**

- **`download_url`** (`str`): 파일의 원본 URL입니다.
- **`save_dir`** (`str`): zip 파일을 저장할 디렉터리의 경로입니다.

**예외**

- FileNotFoundError

**반환값**

- (`str`): 내려받은 파일의 경로입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L319-L348)

### `_get_fpath_size` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._get_fpath_size}

```python
_get_fpath_size(fpath: str) -> int
```

제공된 경로에 있는 파일의 전체 크기를 구합니다.

**매개변수**

- **`fpath`** (`str`): 크기를 계산할 파일의 경로입니다.

**반환값**

- (`int`): 바이트 단위의 전체 크기입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L350-L367)

### `_download_gz_file` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._download_gz_file}

```python
_download_gz_file(download_url: str, save_dir: str)
```

제공된 URL에서 gzip 파일을 내려받아 압축을 풉니다.

**매개변수**

- **`download_url`** (`str`): gzip 파일의 원본 URL입니다.
- **`save_dir`** (`str`): gzip 파일을 저장할 디렉터리의 경로입니다.

**예외**

- FileNotFoundError

**반환값**

- (`str`): 압축을 푼 파일의 경로입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L369-L393)

### `_download_zip_file` {#FlagEmbedding.abc.evaluation.AbsEvalDataLoader._download_zip_file}

```python
_download_zip_file(download_url: str, save_dir: str)
```

제공된 URL에서 zip 파일을 내려받아 압축을 풉니다.

**매개변수**

- **`download_url`** (`str`): zip 파일의 원본 URL입니다.
- **`save_dir`** (`str`): zip 파일을 저장할 디렉터리의 경로입니다.

**예외**

- FileNotFoundError

**반환값**

- (`str`): 압축을 푼 파일의 경로입니다.

[소스](https://github.com/FlagOpen/FlagEmbedding/blob/v1.4.2/FlagEmbedding/abc/evaluation/data_loader.py#L395-L423)
