<!-- 원문: https://docs.astral.sh/ruff/rules/async-busy-wait/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# async-busy-wait (ASYNC110)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27async-busy-wait%27%20OR%20ASYNC110)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fasync_busy_wait.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

## 하는 일

`while` 루프에서 비동기 sleep 함수를 사용하는지 검사합니다.

## 왜 나쁜가요?

루프에서 조건을 바쁜 대기(busy-wait)로 기다리면 효율성과 지연 시간 사이의 절충이 필요합니다. sleep 시간이 짧으면 응답성이 좋아지지만 CPU 사이클이 더 낭비되고, sleep 시간이 길면 CPU 사용량이 줄지만 상태 변화에 대한 반응이 늦어집니다.

`asyncio.Event`, `trio.Event`, `anyio.Event` 같은 `Event` 객체를 기다리면 이러한 절충이 사라지고 CPU 시간 낭비를 최소화하면서 즉시 응답할 수 있습니다.

## 예제

```python
import asyncio

DONE = False


async def func():
    while not DONE:
        await asyncio.sleep(1)
```

다음과 같이 고칩니다.

```python
import asyncio

DONE = asyncio.Event()


async def func():
    await DONE.wait()
```

## 참고 자료

- [`asyncio` 이벤트](https://docs.python.org/3/library/asyncio-sync.html#asyncio.Event)
- [`anyio` 이벤트](https://anyio.readthedocs.io/en/latest/api.html#anyio.Event)
- [`trio` 이벤트](https://trio.readthedocs.io/en/latest/reference-core.html#trio.Event)
