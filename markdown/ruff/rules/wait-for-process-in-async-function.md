<!-- 원문: https://docs.astral.sh/ruff/rules/wait-for-process-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# wait-for-process-in-async-function (ASYNC222)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27wait-for-process-in-async-function%27%20OR%20ASYNC222)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fblocking_process_invocation.rs#L125" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수가 블로킹 메서드로 프로세스를 기다리지 않는지 검사합니다.

## 왜 나쁜가요?

블로킹 호출로 비동기 함수를 블로킹하면 전체 이벤트 루프가 블로킹되어 호출이 완료되기를 기다리는 동안 다른 태스크를 실행하지 못하므로 비동기 프로그래밍의 이점이 사라집니다.

블로킹 호출을 하는 대신 [`trio.to_thread.run_sync()`](https://trio.readthedocs.io/en/latest/reference-core.html#trio.to_thread.run_sync)나 [`anyio.to_thread.run_sync()`](https://anyio.readthedocs.io/en/latest/api.html#anyio.to_thread.run_sync) 같은 동등한 비동기 라이브러리나 함수를 사용하세요.

## 예제

```python
import os


async def foo():
    os.waitpid(0)
```

다음과 같이 고칩니다.

```python
import asyncio
import os


def wait_for_process():
    os.waitpid(0)


async def foo():
    await asyncio.loop.run_in_executor(None, wait_for_process)
```
