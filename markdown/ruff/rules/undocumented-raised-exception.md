<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-raised-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-raised-exception (DOC501)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.5">0.5.5</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-raised-exception%27%20OR%20DOC501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydoclint%2Frules%2Fcheck_docstring.rs#L380" target="_blank">소스 보기</a>
</small>

**[pydoclint](../rules.md#pydoclint-doc)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

명시적으로 발생시키는 모든 예외를 문서화하지 않은 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

함수는 특정 상황에서 직접 발생시키는 모든 예외를 문서화해야 합니다. 발생할 수 있는 예외를 문서화하지 않으면 사용자에게 오해를 줄 수 있으며, 문서가 불완전하다는 신호일 수도 있습니다.

이 규칙은 추상 메서드에는 적용되지 않습니다. 또한 본문이 `pass`, `...`, `raise NotImplementedError` 등으로만 이루어진 함수인 "스텁 함수"에서도 무시됩니다.

## 예제

```python
class FasterThanLightError(ArithmeticError): ...


def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.

    Returns:
        Speed as distance divided by time.
    """
    try:
        return distance / time
    except ZeroDivisionError as exc:
        raise FasterThanLightError from exc
```

다음과 같이 고칩니다.

```python
class FasterThanLightError(ArithmeticError): ...


def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.

    Returns:
        Speed as distance divided by time.

    Raises:
        FasterThanLightError: If speed is greater than the speed of light.
    """
    try:
        return distance / time
    except ZeroDivisionError as exc:
        raise FasterThanLightError from exc
```

## 옵션

- [`lint.pydoclint.ignore-one-line-docstrings`][lint.pydoclint.ignore-one-line-docstrings]
- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

[lint.pydoclint.ignore-one-line-docstrings]: ../settings.md#lint_pydoclint_ignore-one-line-docstrings
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
