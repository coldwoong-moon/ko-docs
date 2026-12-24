<!-- 원문: https://www.sbert.net/docs/package_reference/util/file_io.html | Sentence Transformers 6.3.0 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# file_io

#### `IncompleteSnapshotError` {#sentence_transformers.util.file_io.IncompleteSnapshotError}

```python
class sentence_transformers.util.file_io.IncompleteSnapshotError()
```

기반 클래스: `Exception`

캐시된 트리 목록이 없어 이 예외를 발생시키지 않는 Hub 버전을 위한 자리표시자입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L38-L39)

#### `RevisionResolutionError` {#sentence_transformers.util.file_io.RevisionResolutionError}

```python
class sentence_transformers.util.file_io.RevisionResolutionError()
```

기반 클래스: `Exception`

리비전을 확인할 수 없어 이 예외를 발생시키지 않는 Hub 버전을 위한 자리표시자입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L30-L31)

#### `disabled_tqdm` {#sentence_transformers.util.file_io.disabled_tqdm}

```python
class sentence_transformers.util.file_io.disabled_tqdm(*args, **kwargs)
```

기반 클래스: `tqdm`

진행률 표시줄이 전역적으로 비활성화된 경우 `disable` 인수를 재정의하는 클래스입니다.

출처: https://github.com/tqdm/tqdm/issues/619#issuecomment-619639324.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L45-L62)

#### `http_get` {#sentence_transformers.util.file_io.http_get}

```python
http_get(url: str, path: str) -> None
```

진행률 표시줄과 함께 URL을 로컬 파일로 다운로드합니다.

내용은 청크 단위로 스트리밍하여 먼저 임시 파일 `"<path>_part"`에 쓰고, 다운로드가 성공적으로 완료되면 원자적으로 `path`로 옮깁니다. `path`의 부모 디렉터리가 없으면 자동으로 생성합니다.

**매개변수**

- **`url`** (`str`): 다운로드할 HTTP(S) URL입니다.
- **`path`** (`str`): 로컬 파일 시스템의 대상 파일 경로입니다.

**예외**

- **`httpx.HTTPStatusError`**: HTTP 요청이 성공이 아닌 상태 코드를 반환하는 경우 발생합니다.
- **`OSError`**: 파일을 `path`에 쓸 수 없는 경우 발생합니다.

**반환값**

- None

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L316-L359)

#### `is_sentence_transformer_model` {#sentence_transformers.util.file_io.is_sentence_transformer_model}

```python
is_sentence_transformer_model(
    model_name_or_path: str,
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> bool
```

주어진 모델 이름 또는 경로가 SentenceTransformer 모델에 해당하는지 확인합니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델의 이름 또는 경로입니다.
- **`token`** (`Optional[Union[bool, str]]`): 인증에 사용할 토큰입니다. 기본값은 None입니다.
- **`cache_folder`** (`Optional[str]`): 모델 파일을 캐시할 폴더입니다. 기본값은 None입니다.
- **`revision`** (`Optional[str]`): 모델의 리비전입니다. 기본값은 None입니다.
- **`local_files_only`** (`bool`): 모델에 로컬 파일만 사용할지 여부입니다. 기본값은 False입니다.

**예외**

- **`Exception`**: "파일을 찾을 수 없음"이 아닌 Hub의 오류(예: 인증, 속도 제한, 네트워크 오류)를 전파합니다. 호출자가 불안정한 Hub를 "SentenceTransformer가 아님"으로 오해하지 않도록, 이 검사는 `False`를 반환하는 대신 의도적으로 이런 오류를 드러냅니다.

**반환값**

- (`bool`): 모델이 SentenceTransformer 모델이면 True, 모델이 존재하지만 `modules.json`이 없으면 False입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L113-L149)

#### `load_dir_path` {#sentence_transformers.util.file_io.load_dir_path}

```python
load_dir_path(
    model_name_or_path: str,
    subfolder: str,
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> str | None
```

주어진 모델 이름 또는 경로의 하위 폴더 경로를 불러옵니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델의 이름 또는 경로입니다.
- **`subfolder`** (`str`): 불러올 하위 폴더입니다.
- **`token`** (`Optional[Union[bool, str]]`): 인증에 사용할 토큰입니다.
- **`cache_folder`** (`Optional[str]`): 다운로드한 파일을 캐시할 폴더입니다.
- **`revision`** (`Optional[str], optional`): 모델의 리비전입니다. 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 사용할지 여부입니다. 기본값은 False입니다.

**예외**

- **`ValueError`**: `subfolder`가 루트에서 시작하는 경로이거나 상위 디렉터리 탐색을 포함하는 경우 발생합니다.
- **`Exception`**: "Hub에 없음"이 명백하지 않은 오류는 호출자에게 전파합니다. `HFValidationError`와 `LocalEntryNotFoundError`는 `None` 반환으로 변환합니다. 그 밖의 실패(인증, 속도 제한, 네트워크)는 캐시만 사용하는 재시도를 한 번 수행합니다. 캐시에도 파일이 없으면 원래 예외를 다시 발생시킵니다(캐시 미스가 실제 원인을 가릴 수 있기 때문입니다).

**반환값**

- (`Optional[str]`): 하위 폴더 경로입니다. 부모가 하위 폴더가 없는 로컬 디렉터리이거나 유효한 리포지토리 ID가 주어지지 않은 경우 `None`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L225-L313)

#### `load_file_path` {#sentence_transformers.util.file_io.load_file_path}

```python
load_file_path(
    model_name_or_path: str,
    filename: str | Path,
    subfolder: str = '',
    token: bool | str | None = None,
    cache_folder: str | None = None,
    revision: str | None = None,
    local_files_only: bool = False,
) -> str | None
```

로컬 또는 원격 위치에서 파일을 불러옵니다.

**매개변수**

- **`model_name_or_path`** (`str`): 모델 이름 또는 경로입니다.
- **`filename`** (`str`): 불러올 파일의 이름입니다.
- **`subfolder`** (`str`): 모델 하위 폴더 안의 하위 폴더입니다(해당하는 경우).
- **`token`** (`Optional[Union[bool, str]]`): 원격 파일에 접근할 토큰입니다(해당하는 경우).
- **`cache_folder`** (`Optional[str]`): 다운로드한 파일을 캐시할 폴더입니다(해당하는 경우).
- **`revision`** (`Optional[str], optional`): 파일의 리비전입니다(해당하는 경우). 기본값은 None입니다.
- **`local_files_only`** (`bool, optional`): 로컬 파일만 고려할지 여부입니다. 기본값은 False입니다.

**예외**

- **`ValueError`**: `subfolder` 또는 `filename`이 루트에서 시작하는 경로이거나 상위 디렉터리 탐색을 포함하는 경우 발생합니다.
- **`Exception`**: "이 파일이 Hub에 없음"이 명백하지 않은 오류는 호출자에게 전파합니다(예: 인증, 속도 제한, 네트워크). `EntryNotFoundError`, `HFValidationError`, `LocalEntryNotFoundError`만 `None` 반환으로 변환합니다.

**반환값**

- (`Optional[str]`): 불러온 파일의 경로입니다. 파일이 로컬에 없고 Hub가 리포지토리에 파일이 없음을 확인한 경우(또는 유효한 리포지토리 ID가 주어지지 않은 경우) `None`입니다.

[소스](https://github.com/huggingface/sentence-transformers/blob/v6.3.0/sentence_transformers/util/file_io.py#L161-L222)
