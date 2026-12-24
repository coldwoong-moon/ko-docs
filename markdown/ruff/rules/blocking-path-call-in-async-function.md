<!-- 원문: https://docs.astral.sh/ruff/rules/blocking-path-call-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# blocking-path-call-in-async-function (ASYNC240)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27blocking-path-call-in-async-function%27%20OR%20ASYNC240)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fblocking_path_call_in_async_function.rs#L64" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수가 블로킹 `os.path` 함수나 `pathlib.Path` 메서드를 호출하지 않는지 검사합니다.

## 왜 나쁜가요?

비동기 함수에서 일부 `os.path` 함수나 `pathlib.Path` 메서드를 호출하면 전체 이벤트 루프가 블로킹되어 작업을 기다리는 동안 다른 태스크를 실행하지 못합니다. 이로 인해 비동기 프로그래밍의 이점이 사라집니다.

대신 블로킹 경로 작업을 별도의 스레드에서 실행하거나 `aiofiles.os.path`, `anyio.Path`, `trio.Path`처럼 비동기 경로 작업을 제공하는 API를 사용하세요.

## 예제

```python
import os


async def func():
    path = "my_file.txt"
    file_exists = os.path.exists(path)
```

Python 3.9 이상에서는 대신 다음을 사용하세요.

```python
import asyncio
import os


async def func():
    path = "my_file.txt"
    file_exists = await asyncio.to_thread(os.path.exists, path)
```

이전 Python 버전에서는 `loop.run_in_executor()`를 사용하세요.

또는 비동기 경로 API를 사용하세요.

```python
import trio


async def func():
    path = trio.Path("my_file.txt")
    file_exists = await path.exists()
```

`os.path.join()`과 `pathlib.Path.with_suffix()`처럼 순수하게 계산만 하는 경로 작업은 표시되지 않습니다.

## 참고 자료

- [Python 문서: `asyncio.to_thread`](https://docs.python.org/3/library/asyncio-task.html#asyncio.to_thread)
- [Python 문서: `loop.run_in_executor`](https://docs.python.org/3/library/asyncio-eventloop.html#asyncio.loop.run_in_executor)
- [aiofiles 문서: `aiofiles.os`](https://github.com/Tinche/aiofiles#usage)
- [AnyIO 문서: `anyio.Path`](https://anyio.readthedocs.io/en/stable/api.html#anyio.Path)
- [Trio 문서: `trio.Path`](https://trio.readthedocs.io/en/stable/reference-io.html#trio.Path)
