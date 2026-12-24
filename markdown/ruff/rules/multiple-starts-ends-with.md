<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-starts-ends-with/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-starts-ends-with (PIE810)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.243">v0.0.243</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-starts-ends-with%27%20OR%20PIE810)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Fmultiple_starts_ends_with.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

같은 값에 서로 다른 접두사나 접미사로 `startswith` 또는 `endswith`를 호출하는 것을 검사합니다.

## 왜 나쁜가요?

`startswith`와 `endswith` 메서드는 각각 접두사 또는 접미사의 튜플을 받습니다. 접두사나 접미사의 튜플을 전달하는 것이 메서드를 여러 번 호출하는 것보다 더 효율적이고 읽기 쉽습니다.

## 예제

```python
msg = "Hello, world!"
if msg.startswith("Hello") or msg.startswith("Hi"):
    print("Greetings!")
```

다음과 같이 고칩니다.

```python
msg = "Hello, world!"
if msg.startswith(("Hello", "Hi")):
    print("Greetings!")
```

## 수정 안전성

경우에 따라 기존 `.startswith` 또는 `.endswith` 호출의 인수가 튜플인지 판단할 수 없으므로 이 규칙의 수정은 안전하지 않습니다. 예를 들어 `msg.startswith(x) or msg.startswith(y)`에서 `x`나 `y`가 튜플인데 시맨틱 모델이 이를 탐지하지 못하면, 이 규칙은 런타임에 오류가 발생하는 `msg.startswith((x, y))`를 제안합니다.

## 참고 자료

- [Python 문서: `str.startswith`](https://docs.python.org/3/library/stdtypes.html#str.startswith)
- [Python 문서: `str.endswith`](https://docs.python.org/3/library/stdtypes.html#str.endswith)
