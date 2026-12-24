<!-- 원문: https://docs.astral.sh/ruff/rules/none-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# none-comparison (E711)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27none-comparison%27%20OR%20E711)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fliteral_comparisons.rs#L60" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`is` 연산자를 사용하지 않는 `None`과의 비교를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 "None과 같은 싱글턴과의 비교는 항상 `is` 또는 `is not`으로 해야 하며, 절대 동등 연산자를 사용해서는 안 됩니다."

## 예제

```python
if arg != None:
    pass
if None == arg:
    pass
```

다음과 같이 고칩니다.

```python
if arg is not None:
    pass
```

## 수정 안전성

이 규칙의 수정은 `==`/`__eq__` 또는 `!=`/`__ne__` 연산자를 재정의하는 라이브러리와 함께 사용할 때 런타임 동작을 바꿀 수 있으므로 안전하지 않은 것으로 표시됩니다. 이런 경우 `is`/`is not`은 `==`/`!=`와 동등하지 않을 수 있습니다. 자세한 내용은 [이 이슈][this issue]를 참고하세요.

[pep 8]: https://peps.python.org/pep-0008/#programming-recommendations
[this issue]: https://github.com/astral-sh/ruff/issues/4560
