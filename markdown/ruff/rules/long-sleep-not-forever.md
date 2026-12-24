<!-- 원문: https://docs.astral.sh/ruff/rules/long-sleep-not-forever/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# long-sleep-not-forever (ASYNC116)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27long-sleep-not-forever%27%20OR%20ASYNC116)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Flong_sleep_not_forever.rs#L42" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

24시간보다 긴 지연으로 `trio.sleep()` 또는 `anyio.sleep()`을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

24시간보다 긴 지연으로 `sleep()`을 호출하는 것은 보통 무기한 대기하려는 의도입니다. 큰 지연값을 사용하는 대신 `trio.sleep_forever()`나 `anyio.sleep_forever()`를 사용하면 의도가 더 잘 전달됩니다.

## 예제

```python
import trio


async def func():
    await trio.sleep(86401)
```

다음과 같이 고칩니다.

```python
import trio


async def func():
    await trio.sleep_forever()
```

## 수정 안전성

이 수정은 프로그램의 동작을 바꾸므로 안전하지 않은 것으로 표시됩니다.
