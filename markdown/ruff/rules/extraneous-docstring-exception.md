<!-- 원문: https://docs.astral.sh/ruff/rules/extraneous-docstring-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# extraneous-docstring-exception (DOC502)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.5">0.5.5</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27extraneous-docstring-exception%27%20OR%20DOC502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydoclint%2Frules%2Fcheck_docstring.rs#L453" target="_blank">소스 보기</a>
</small>

**[pydoclint](../rules.md#pydoclint-doc)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

함수 본문에서 직접 발생시키지 않는 예외가 발생할 수 있다고 명시한 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

일부 규약에서는 명시적이지 않은 예외를 독스트링에서 생략하는 것을 선호합니다.

이 규칙은 추상 메서드에는 적용되지 않습니다. 또한 본문이 `pass`, `...`, `raise NotImplementedError` 등으로만 이루어진 함수인 "스텁 함수"에서도 무시됩니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.

    Returns:
        Speed as distance divided by time.

    Raises:
        ZeroDivisionError: Divided by zero.
    """
    return distance / time
```

다음과 같이 고칩니다.

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.
        time: Time spent traveling.

    Returns:
        Speed as distance divided by time.
    """
    return distance / time
```

## 알려진 문제

함수 본문에서 `raise` 문으로 명시적으로 발생시키지 않는 예외까지 포함하여, 함수가 발생시킬 가능성이 있는 *모든* 예외를 문서화하는 것이 바람직한 경우가 많을 수 있습니다.

## 옵션

- [`lint.pydoclint.ignore-one-line-docstrings`][lint.pydoclint.ignore-one-line-docstrings]
- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

[lint.pydoclint.ignore-one-line-docstrings]: ../settings.md#lint_pydoclint_ignore-one-line-docstrings
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
