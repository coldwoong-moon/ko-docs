<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-blank-lines/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-blank-lines (E303)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.2">v0.2.2</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-blank-lines%27%20OR%20E303)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fblank_lines.rs#L187" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

불필요한 빈 줄을 검사합니다.

## 왜 나쁜가요?

PEP 8은 빈 줄을 다음과 같이 사용하도록 권장합니다.

- 최상위 문 사이의 빈 줄은 두 줄 이하여야 합니다.
- 최상위가 아닌 문 사이의 빈 줄은 한 줄 이하여야 합니다.

## 예제

```python
def func1():
    pass



def func2():
    pass
```

다음과 같이 고칩니다.

```python
def func1():
    pass


def func2():
    pass
```

## 타입 스텁 파일(`.pyi`)

이 규칙은 타입 지정 스타일 가이드의 권장 사항에 따라 타입 스텁 파일에서 빈 줄을 최대 한 줄 허용합니다.

참고: 이 규칙은 두 문 사이에 허용되는 최대 빈 줄 수를 결정할 때 다음 `isort` 설정을 따릅니다.

- [`lint.isort.lines-after-imports`][lint.isort.lines-after-imports]: For top-level statements directly following an import statement.
- [`lint.isort.lines-between-types`][lint.isort.lines-between-types]: For `import` statements directly following a `from ... import ...` statement or vice versa.

## 옵션

- [`lint.isort.lines-after-imports`][lint.isort.lines-after-imports]
- [`lint.isort.lines-between-types`][lint.isort.lines-between-types]

## 참고 자료

- [PEP 8: Blank Lines](https://peps.python.org/pep-0008/#blank-lines)
- [Flake 8 규칙](https://www.flake8rules.com/rules/E303.html)
- [Typing Style Guide](https://typing.python.org/en/latest/guides/writing_stubs.html#blank-lines)

[lint.isort.lines-after-imports]: ../settings.md#lint_isort_lines-after-imports
[lint.isort.lines-between-types]: ../settings.md#lint_isort_lines-between-types
