<!-- 원문: https://docs.astral.sh/ruff/rules/docstring-starts-with-this/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# docstring-starts-with-this (D404)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.71">v0.0.71</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27docstring-starts-with-this%27%20OR%20D404)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fstarts_with_this.rs#L43" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

## 하는 일

`This`로 시작하는 독스트링을 검사합니다.

## 왜 나쁜가요?

[PEP 257]은 일관성을 위해 독스트링의 첫 줄을 명령형으로 작성할 것을 권장합니다.

힌트: 독스트링을 명령형으로 다시 쓰려면 첫 줄을 명령인 것처럼 표현하세요.

이 규칙은 모든 프로젝트에 적용되지 않을 수 있으며, 적용 여부는 규약의 문제입니다. 기본적으로 이 규칙은 `numpy` 규약을 사용할 때 활성화되고, `google`과 `pep257` 규약을 사용할 때 비활성화됩니다.

## 예제

```python
def average(values: list[float]) -> float:
    """This function returns the mean of the given values."""
```

다음과 같이 고칩니다.

```python
def average(values: list[float]) -> float:
    """Return the mean of the given values."""
```

## 옵션

- [`lint.pydocstyle.convention`][lint.pydocstyle.convention]

## 참고 자료

- [PEP 257 – Docstring Conventions](https://peps.python.org/pep-0257/)

[lint.pydocstyle.convention]: ../settings.md#lint_pydocstyle_convention
[pep 257]: https://peps.python.org/pep-0257/
