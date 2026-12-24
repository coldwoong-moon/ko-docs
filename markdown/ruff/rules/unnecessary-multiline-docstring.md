<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-multiline-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-multiline-docstring (D200)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.68">v0.0.68</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-multiline-docstring%27%20OR%20D200)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fone_liner.rs#L44" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

여러 줄로 나뉜 한 줄짜리 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 257]에서는 일관성과 가독성을 위해 한 줄에 들어갈 수 *있는* 독스트링은 한 줄로 작성하도록 권장합니다.

## 예제

```python
def average(values: list[float]) -> float:
    """
    Return the mean of the given values.
    """
```

다음과 같이 고칩니다.

```python
def average(values: list[float]) -> float:
    """Return the mean of the given values."""
```

## 수정 안전성

특정 독스트링 서식에 의존하는 독스트링 파싱 도구, 문서 생성기, 사용자 정의 인트로스펙션 유틸리티에 영향을 줄 수 있으므로 이 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
[pep 257]: https://peps.python.org/pep-0257/
