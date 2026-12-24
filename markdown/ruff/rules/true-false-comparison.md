<!-- 원문: https://docs.astral.sh/ruff/rules/true-false-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# true-false-comparison (E712)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.28">v0.0.28</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27true-false-comparison%27%20OR%20E712)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fliteral_comparisons.rs#L123" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불리언 리터럴과의 동등 비교를 검사합니다.

## 왜 나쁜가요?

[PEP 8]에서는 값을 `True`나 `False`와 비교할 때 동등 연산자 `==`와 `!=`를 사용하지 않도록 권장합니다.

대신 `if cond:` 또는 `if not cond:`를 사용하여 진릿값을 확인하세요.

값이 불리언 리터럴 `True` 또는 `False`인지 확인하려는 경우에는 `is` 또는 `is not`을 사용하여 동일성을 확인하는 것을 고려하세요.

## 예제

```python
if foo == True:
    ...

if bar == False:
    ...
```

다음과 같이 고칩니다.

```python
if foo:
    ...

if not bar:
    ...
```

## 수정 안전성

이 규칙의 수정은 `==`/`__eq__` 또는 `!=`/`__ne__` 연산자를 재정의하는 라이브러리와 함께 사용할 때 런타임 동작을 바꿀 수 있으므로 안전하지 않은 것으로 표시됩니다. 이런 경우 `is`/`is not`은 `==`/`!=`와 동등하지 않을 수 있습니다. 자세한 내용은 [이 이슈][this issue]를 참고하세요.

[pep 8]: https://peps.python.org/pep-0008/#programming-recommendations
[this issue]: https://github.com/astral-sh/ruff/issues/4560
