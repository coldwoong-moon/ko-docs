<!-- 원문: https://docs.astral.sh/ruff/rules/undocumented-parameter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# undocumented-parameter (D417)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.73">v0.0.73</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27undocumented-parameter%27%20OR%20D417)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fsections.rs#L1247" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

함수의 모든 매개변수에 대한 문서를 포함하지 않는 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

이 규칙은 Google 스타일 독스트링을 미완성이거나 불완전한 상태로 남겨 두지 않도록 도와줍니다. 여러 줄로 된 Google 스타일 독스트링은 문서화하는 함수의 모든 매개변수를 설명해야 합니다.

여러 줄로 된 독스트링은 일반적으로 요약 줄, 빈 줄, 그리고 각각 섹션 헤더와 섹션 본문이 있는 일련의 섹션으로 구성됩니다. 함수 독스트링에는 함수 인수에 대한 섹션이 포함되는 경우가 많으며, 이 규칙은 해당 섹션만 다룹니다. 이 규칙은 인수 섹션(예: `Args`)이 있는 독스트링만 검사합니다.

이 규칙은 `google` 규약을 사용할 때 활성화되고, `pep257`과 `numpy` 규약을 사용할 때 비활성화됩니다.

`typing.Unpack`으로 어노테이션된 매개변수는 이 규칙에서 제외됩니다. 이는 키워드 인수 언패킹에 대한 Python 타입 지정 명세를 따른 것입니다.

## 예제

```python
def calculate_speed(distance: float, time: float) -> float:
    """Calculate speed as distance divided by time.

    Args:
        distance: Distance traveled.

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

다음과 같이 고칩니다.

```python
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

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]
- [`lint.pydocstyle.ignore-var-parameters`][lint.pydocstyle.ignore-var-parameters]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)
- [PEP 287 – reStructuredText Docstring Format](https://peps.python.org/pep-0287/)
- [Google Python 스타일 가이드 - 독스트링](https://google.github.io/styleguide/pyguide.html#38-comments-and-docstrings)
- [Python - 키워드 인수를 위한 Unpack](https://typing.python.org/en/latest/spec/callables.html#unpack-kwargs)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[lint.pydocstyle.ignore-var-parameters]: ../settings.md#lint_pydocstyle_ignore-var-parameters
