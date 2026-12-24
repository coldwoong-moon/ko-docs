<!-- 원문: https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils | Transformers 5.27.1 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# 파이프라인 유틸리티

이 페이지는 라이브러리가 파이프라인을 위해 제공하는 모든 유틸리티 함수를 나열합니다.

대부분은 라이브러리에 있는 모델의 코드를 살펴볼 때만 유용합니다.

## 인수 처리


### `transformers.pipelines.ArgumentHandler` {#transformers.pipelines.ArgumentHandler}

```python
class transformers.pipelines.ArgumentHandler()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L392)

각 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)의 인수를 처리하기 위한 기본 인터페이스입니다.


### `transformers.pipelines.ZeroShotClassificationArgumentHandler` {#transformers.pipelines.ZeroShotClassificationArgumentHandler}

```python
class transformers.pipelines.ZeroShotClassificationArgumentHandler()
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/zero_shot_classification.py#L13)

가능한 각 레이블을 NLI 전제/가설 쌍으로 바꿔 텍스트 분류용 제로샷의 인수를 처리합니다.


## 데이터 형식


### `transformers.pipelines.PipelineDataFormat` {#transformers.pipelines.PipelineDataFormat}

```python
class transformers.pipelines.PipelineDataFormat(
    output_path: str | None,
    input_path: str | None,
    column: str | None,
    overwrite: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L402)

파이프라인이 읽기와 쓰기 모두에서 지원하는 모든 데이터 형식의 기본 클래스입니다. 현재 지원하는 데이터 형식은 다음과 같습니다.

- JSON
- CSV
- stdin/stdout(파이프)

`PipelineDataFormat`에는 `dataset_kwarg_1=dataset_column_1` 형식으로 데이터셋 열을 파이프라인 키워드 인수에 매핑하는 것처럼 여러 열을 다루는 유틸리티도 있습니다.

**매개변수:**

- **`output_path`** (`str`):

    나가는 데이터를 저장할 위치입니다.

- **`input_path`** (`str`):

    입력 데이터를 찾을 위치입니다.

- **`column`** (`str`):

    읽을 열입니다.

- **`overwrite`** (`bool`, *선택*, 기본값 `False`):

    `output_path`를 덮어쓸지 여부입니다.

#### `save` {#transformers.pipelines.PipelineDataFormat.save}

```python
save(data: dict | list[dict])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L452)

제공된 데이터 객체를 현재 [`PipelineDataFormat`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.PipelineDataFormat)의 표현으로 저장합니다.

**매개변수:**

- **`data`** (`dict` or list of `dict`):

    저장할 데이터입니다.

#### `save_binary` {#transformers.pipelines.PipelineDataFormat.save_binary}

```python
save_binary(data: dict | list[dict]) -> str
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L461)

제공된 데이터 객체를 pickle 형식의 이진 데이터로 디스크에 저장합니다.

**매개변수:**

- **`data`** (`dict` or list of `dict`):

    저장할 데이터입니다.

**반환값:** `str`

데이터가 저장된 경로.

#### `from_str` {#transformers.pipelines.PipelineDataFormat.from_str}

```python
from_str(
    format: str,
    output_path: str | None,
    input_path: str | None,
    column: str | None,
    overwrite=False,
) -> PipelineDataFormat
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L480)

`format`에 따라 [`PipelineDataFormat`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.PipelineDataFormat)의 알맞은 서브클래스 인스턴스를 생성합니다.

**매개변수:**

- **`format`** (`str`):

    원하는 파이프라인의 형식입니다. 사용할 수 있는 값은 `"json"`, `"csv"`, `"pipe"`입니다.

- **`output_path`** (`str`, *선택*):

    나가는 데이터를 저장할 위치입니다.

- **`input_path`** (`str`, *선택*):

    입력 데이터를 찾을 위치입니다.

- **`column`** (`str`, *선택*):

    읽을 열입니다.

- **`overwrite`** (`bool`, *선택*, 기본값 `False`):

    `output_path`를 덮어쓸지 여부입니다.

**반환값:** [`PipelineDataFormat`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.PipelineDataFormat)

알맞은 데이터 형식.


### `transformers.pipelines.CsvPipelineDataFormat` {#transformers.pipelines.CsvPipelineDataFormat}

```python
class transformers.pipelines.CsvPipelineDataFormat(
    output_path: str | None,
    input_path: str | None,
    column: str | None,
    overwrite=False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L515)

CSV 데이터 형식을 사용하는 파이프라인을 지원합니다.

**매개변수:**

- **`output_path`** (`str`):

    나가는 데이터를 저장할 위치입니다.

- **`input_path`** (`str`):

    입력 데이터를 찾을 위치입니다.

- **`column`** (`str`):

    읽을 열입니다.

- **`overwrite`** (`bool`, *선택*, 기본값 `False`):

    `output_path`를 덮어쓸지 여부입니다.

#### `save` {#transformers.pipelines.CsvPipelineDataFormat.save}

```python
save(data: list[dict])
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L545)

제공된 데이터 객체를 현재 [`PipelineDataFormat`](https://huggingface.co/docs/transformers/v5.27.1/en/internal/pipelines_utils#transformers.pipelines.PipelineDataFormat)의 표현으로 저장합니다.

**매개변수:**

- **`data`** (`list[dict]`):

    저장할 데이터입니다.


### `transformers.pipelines.JsonPipelineDataFormat` {#transformers.pipelines.JsonPipelineDataFormat}

```python
class transformers.pipelines.JsonPipelineDataFormat(
    output_path: str | None,
    input_path: str | None,
    column: str | None,
    overwrite=False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L559)

JSON 파일 형식을 사용하는 파이프라인을 지원합니다.

**매개변수:**

- **`output_path`** (`str`):

    나가는 데이터를 저장할 위치입니다.

- **`input_path`** (`str`):

    입력 데이터를 찾을 위치입니다.

- **`column`** (`str`):

    읽을 열입니다.

- **`overwrite`** (`bool`, *선택*, 기본값 `False`):

    `output_path`를 덮어쓸지 여부입니다.

#### `save` {#transformers.pipelines.JsonPipelineDataFormat.save}

```python
save(data: dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L590)

제공된 데이터 객체를 json 파일에 저장합니다.

**매개변수:**

- **`data`** (`dict`):

    저장할 데이터입니다.


### `transformers.pipelines.PipedPipelineDataFormat` {#transformers.pipelines.PipedPipelineDataFormat}

```python
class transformers.pipelines.PipedPipelineDataFormat(
    output_path: str | None,
    input_path: str | None,
    column: str | None,
    overwrite: bool = False,
)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L601)

파이썬 프로세스로 파이프된 입력에서 데이터를 읽습니다. 여러 열의 데이터인 경우 열은 다음으로 구분해야 합니다.       

열을 제공하면 출력은 {column_x: value_x} 형식의 딕셔너리가 됩니다.

**매개변수:**

- **`output_path`** (`str`):

    나가는 데이터를 저장할 위치입니다.

- **`input_path`** (`str`):

    입력 데이터를 찾을 위치입니다.

- **`column`** (`str`):

    읽을 열입니다.

- **`overwrite`** (`bool`, *선택*, 기본값 `False`):

    `output_path`를 덮어쓸지 여부입니다.

#### `save` {#transformers.pipelines.PipedPipelineDataFormat.save}

```python
save(data: dict)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L630)

데이터를 출력합니다.

**매개변수:**

- **`data`** (`dict`):

    저장할 데이터입니다.


## 유틸리티


### `transformers.pipelines.PipelineException` {#transformers.pipelines.PipelineException}

```python
class transformers.pipelines.PipelineException(task: str, model: str, reason: str)
```

[소스](https://github.com/huggingface/transformers/blob/v5.27.1/src/transformers/pipelines/base.py#L375)

__call__을 처리할 때 [`Pipeline`](https://huggingface.co/docs/transformers/v5.27.1/en/main_classes/pipelines#transformers.Pipeline)이 발생시킵니다.

**매개변수:**

- **`task`** (`str`):

    파이프라인의 작업입니다.

- **`model`** (`str`):

    파이프라인이 사용하는 모델입니다.

- **`reason`** (`str`):

    표시할 오류 메시지입니다.
