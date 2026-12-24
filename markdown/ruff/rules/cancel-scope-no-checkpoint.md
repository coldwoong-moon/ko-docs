<!-- 원문: https://docs.astral.sh/ruff/rules/cancel-scope-no-checkpoint/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# cancel-scope-no-checkpoint (ASYNC100)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27cancel-scope-no-checkpoint%27%20OR%20ASYNC100)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fcancel_scope_no_checkpoint.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

체크포인트가 없는 타임아웃 컨텍스트 관리자를 검사합니다.

제어를 넘겨받는 호출자에서 체크포인트가 발생할 수 있으므로, 이 검사에서는 `yield`를 체크포인트로 간주합니다.

## 왜 나쁜가요?

`asyncio.timeout`과 `trio.move_on_after` 같은 일부 비동기 컨텍스트 관리자는 체크포인트가 들어 있지 않으면 효과가 없습니다. `await`, `async with`, `async for` 문 없이 이러한 컨텍스트 관리자를 사용하는 것은 실수일 가능성이 높습니다.

## 예제

```python
import asyncio


async def func():
    async with asyncio.timeout(2):
        do_something()
```

다음과 같이 고칩니다.

```python
import asyncio


async def func():
    async with asyncio.timeout(2):
        do_something()
        await awaitable()
```

## 참고 자료

- [`asyncio` 타임아웃](https://docs.python.org/3/library/asyncio-task.html#timeouts)
- [`anyio` 타임아웃](https://anyio.readthedocs.io/en/stable/cancellation.html)
- [`trio` 타임아웃](https://trio.readthedocs.io/en/stable/reference-core.html#cancellation-and-timeouts)
