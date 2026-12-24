<!-- 원문: https://docs.astral.sh/ruff/rules/async-zero-sleep/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# async-zero-sleep (ASYNC115)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27async-zero-sleep%27%20OR%20ASYNC115)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_async%2Frules%2Fasync_zero_sleep.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-async](../rules.md#flake8-async-async)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`trio.sleep(0)` 또는 `anyio.sleep(0)`의 사용을 검사합니다.

## 왜 나쁜가요?

`trio.sleep(0)`은 `trio.lowlevel.checkpoint()`를 호출하는 것과 같습니다. 그러나 후자가 코드의 의도를 더 잘 전달합니다.

## 예제

```python
import trio


async def func():
    await trio.sleep(0)
```

다음과 같이 고칩니다.

```python
import trio.lowlevel


async def func():
    await trio.lowlevel.checkpoint()
```

## 수정 안전성

`trio.sleep(0)` 표현식에 주석이 있으면 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
import trio


async def func():
    await trio.sleep(  # comment
        # comment
        0
    )
```
