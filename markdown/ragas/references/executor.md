<!-- 원문: https://docs.ragas.io/en/stable/references/executor/ | Ragas 0.4.4 | 라이선스: Apache-2.0 | 번역 상태: 완료 -->

# Executor


<a id="ragas.executor"></a>

## `Executor` {#ragas.executor.Executor}

`dataclass`

```python
Executor(
    desc: str = 'Evaluating',
    show_progress: bool = True,
    keep_progress_bar: bool = True,
    jobs: t.List[t.Any] = list(),
    raise_exceptions: bool = False,
    batch_size: t.Optional[int] = None,
    run_config: t.Optional[RunConfig] = None,
    pbar: t.Optional[tqdm] = None,
    _jobs_processed: int = 0,
    _cancel_event: threading.Event = threading.Event(),
)
```

진행 상황 추적과 오류 처리를 갖추고 비동기 작업을 실행하는 Executor 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `desc` | `str` | 진행 표시줄의 설명 |
| `show_progress` | `bool` | 진행 표시줄을 표시할지 여부 |
| `keep_progress_bar` | `bool` | 완료 후 진행 표시줄을 유지할지 여부 |
| `jobs` | `List[Any]` | 실행할 작업의 리스트 |
| `raise_exceptions` | `bool` | 예외를 발생시킬지 아니면 로그로 남길지 여부 |
| `batch_size` | `int` | (큰) 작업 리스트를 배치로 처리할지 여부 |
| `run_config` | `RunConfig` | 실행 구성 |
| `_nest_asyncio_applied` | `bool` | nest_asyncio가 적용되었는지 여부 |
| `_cancel_event` | `threading.Event` | 취소를 알리는 이벤트 |

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py)의 소스 코드

### `cancel` {#ragas.executor.Executor.cancel}

```python
cancel() -> None
```

모든 작업의 실행을 취소합니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L56-L58)의 소스 코드

### `is_cancelled` {#ragas.executor.Executor.is_cancelled}

```python
is_cancelled() -> bool
```

실행이 취소되었는지 확인합니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L60-L62)의 소스 코드

### `submit` {#ragas.executor.Executor.submit}

```python
submit(
    callable: t.Callable,
    *args,
    name: t.Optional[str] = None,
    **kwargs,
) -> None
```

실행할 작업을 제출합니다. 콜러블을 오류 처리와 인덱싱으로 감싸 작업 인덱스를 추적합니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L88-L103)의 소스 코드

### `clear_jobs` {#ragas.executor.Executor.clear_jobs}

```python
clear_jobs() -> None
```

제출된 모든 작업을 지우고 카운터를 재설정합니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L105-L108)의 소스 코드

### `aresults` {#ragas.executor.Executor.aresults}

`async`

```python
aresults() -> t.List[t.Any]
```

제출된 모든 작업을 실행하고 결과를 비동기로 반환합니다. 결과는 작업을 제출한 순서대로 반환됩니다.

이미 비동기 컨텍스트 안에 있을 때 비동기 작업을 실행하기 위한 비동기 진입점입니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L193-L202)의 소스 코드

### `results` {#ragas.executor.Executor.results}

```python
results() -> t.List[t.Any]
```

제출된 모든 작업을 실행하고 결과를 반환합니다. 결과는 작업을 제출한 순서대로 반환됩니다.

비동기 작업을 실행하기 위한 주된 동기 진입점입니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L204-L215)의 소스 코드

## `run_async_batch` {#ragas.executor.run_async_batch}

```python
run_async_batch(
    desc: str,
    func: t.Callable,
    kwargs_list: t.List[t.Dict],
    batch_size: t.Optional[int] = None,
)
```

같은 비동기 함수를 서로 다른 인수로 병렬 실행하는 기능을 제공합니다.

[`ragas/executor.py`](https://github.com/explodinggradients/ragas/blob/v0.4.4/src/ragas/executor.py#L218-L239)의 소스 코드

