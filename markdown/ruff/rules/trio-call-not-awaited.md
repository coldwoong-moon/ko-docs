<!-- 원문: https://docs.astral.sh/ruff/rules/trio-call-not-awaited/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# trio-call-not-awaited (ASYNC105)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27trio-call-not-awaited%27%20OR%20ASYNC105)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Ftrio_call_not_awaited.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

즉시 await하지 않은 trio 함수 호출을 검사합니다.

## 왜 나쁜가요?

trio가 제공하는 함수 중 다수는 비동기이며, await해야 효과가 있습니다. `await` 없이 trio 함수를 호출하면 `RuntimeWarning` 진단과 예기치 않은 동작이 발생할 수 있습니다.

## 예제

```python
import trio


async def double_sleep(x):
    trio.sleep(2 * x)
```

다음과 같이 고칩니다.

```python
import trio


async def double_sleep(x):
    await trio.sleep(2 * x)
```

## 수정 안전성

함수 호출에 `await`를 추가하면 의미와 런타임 동작이 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.
