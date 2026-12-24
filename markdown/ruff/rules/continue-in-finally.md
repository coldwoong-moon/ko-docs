<!-- 원문: https://docs.astral.sh/ruff/rules/continue-in-finally/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# continue-in-finally (PLE0116)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.257">v0.0.257</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27continue-in-finally%27%20OR%20PLE0116)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fcontinue_in_finally.rs#L40" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`finally` 안의 `continue` 문을 검사합니다.

## 왜 나쁜가요?

Python 3.8 이전에는 `finally` 절 안에서 `continue` 문이 허용되지 않았습니다. `finally` 절 안에서 `continue` 문을 사용하면 `SyntaxError`가 발생할 수 있습니다.

## 예제

```python
while True:
    try:
        pass
    finally:
        continue
```

다음과 같이 고칩니다.

```python
while True:
    try:
        pass
    except Exception:
        pass
    else:
        continue
```

## 옵션

- [`target-version`][target-version]

[target-version]: ../settings.md#target-version
