<!-- 원문: https://docs.astral.sh/ruff/rules/extraneous-docstring-yields-section/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# extraneous-docstring-yields-section (DOC403)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.7">0.5.7</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27extraneous-docstring-yields-section%27%20OR%20DOC403)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydoclint%2Frules%2Fcheck_docstring.rs#L303" target="_blank">소스 보기</a>
</small>

**[pydoclint](../rules.md#pydoclint-doc)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

불필요한 "Yields" 섹션이 있는 함수 독스트링을 검사합니다.

## 왜 나쁜가요?

아무것도 yield하지 않는 함수의 독스트링에는 "Yields" 섹션이 없어야 합니다.

이 규칙은 추상 메서드에는 적용되지 않습니다. 또한 본문이 `pass`, `...`, `raise NotImplementedError` 등으로만 이루어진 함수인 "스텁 함수"에서도 무시됩니다.

## 예제

```python
def say_hello(n: int) -> None:
    """Says hello to the user.

    Args:
        n: Number of times to say hello.

    Yields:
        Doesn't yield anything.
    """
    for _ in range(n):
        print("Hello!")
```

다음과 같이 고칩니다.

```python
def say_hello(n: int) -> None:
    """Says hello to the user.

    Args:
        n: Number of times to say hello.
    """
    for _ in range(n):
        print("Hello!")
```

## 옵션

- [`lint.pydoclint.ignore-one-line-docstrings`][lint.pydoclint.ignore-one-line-docstrings]
- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

[lint.pydoclint.ignore-one-line-docstrings]: ../settings.md#lint_pydoclint_ignore-one-line-docstrings
[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
