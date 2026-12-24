<!-- 원문: https://docs.astral.sh/ruff/rules/asyncio-dangling-task/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# asyncio-dangling-task (RUF006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.247">v0.0.247</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27asyncio-dangling-task%27%20OR%20RUF006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fasyncio_dangling_task.rs#L70" target="_blank">소스 보기</a>
</small>

## 하는 일

반환된 결과에 대한 참조를 저장하지 않는 `asyncio.create_task`와 `asyncio.ensure_future` 호출을 검사합니다.

## 왜 나쁜가요?

`asyncio` 문서에 따르면 이벤트 루프는 태스크에 대한 약한 참조만 유지합니다. `asyncio.create_task`와 `asyncio.ensure_future`가 반환한 태스크를 변수나 컬렉션에 저장하거나 다른 방식으로 참조하지 않으면 언제든지 가비지 컬렉션될 수 있습니다. 그러면 태스크가 끝까지 실행될 수도 있고 그렇지 않을 수도 있어 예기치 않고 일관되지 않은 동작이 발생할 수 있습니다.

## 예제

```python
import asyncio

for i in range(10):
    # This creates a weak reference to the task, which may be garbage
    # collected at any time.
    asyncio.create_task(some_coro(param=i))
```

다음과 같이 고칩니다.

```python
import asyncio

background_tasks = set()

for i in range(10):
    task = asyncio.create_task(some_coro(param=i))

    # Add task to the set. This creates a strong reference.
    background_tasks.add(task)

    # To prevent keeping references to finished tasks forever,
    # make each task remove its own reference from the set after
    # completion:
    task.add_done_callback(background_tasks.discard)
```

또는 Python 3.11 이상에서 태스크를 현재 작업의 일부로 대기해야 하는 경우에는 `asyncio.TaskGroup`으로 구조적 동시성을 사용하세요.

```python
import asyncio


async def main() -> None:
    async with asyncio.TaskGroup() as tg:
        for i in range(10):
            tg.create_task(some_coro(param=i))
```

## 참고 자료

- [_비동기 코드에 숨어 있는 하이젠버그_](https://textual.textualize.io/blog/2023/02/11/the-heisenbug-lurking-in-your-async-code/)
- [Python 문서: `asyncio.create_task`](https://docs.python.org/3/library/asyncio-task.html#asyncio.create_task)
- [Python 문서: `asyncio.TaskGroup`](https://docs.python.org/3/library/asyncio-task.html#asyncio.TaskGroup)
