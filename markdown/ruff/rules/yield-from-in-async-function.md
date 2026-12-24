<!-- 원문: https://docs.astral.sh/ruff/rules/yield-from-in-async-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yield-from-in-async-function (PLE1700)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yield-from-in-async-function%27%20OR%20PLE1700)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fyield_from_in_async_function.rs#L27" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

비동기 함수에서 `yield from`을 사용하는지 검사합니다.

## 왜 나쁜가요?

Python은 비동기 함수에서 `yield from`을 사용하는 것을 지원하지 않으며, 이 경우 `SyntaxError`가 발생합니다.

대신 `async for` 루프를 사용하도록 코드를 리팩터링하는 것을 고려하세요.

## 예제

```python
async def numbers():
    yield from [1, 2, 3, 4, 5]
```

다음과 같이 고칩니다.

```python
async def numbers():
    async for number in [1, 2, 3, 4, 5]:
        yield number
```
