<!-- 원문: https://docs.astral.sh/ruff/rules/doc-line-too-long/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# doc-line-too-long (W505)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.219">v0.0.219</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27doc-line-too-long%27%20OR%20W505)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fdoc_line_too_long.rs#L75" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

지정된 최대 문자 길이를 초과하는 문서 줄을 검사합니다.

## 왜 나쁜가요?

길게 이어지는 텍스트 블록(독스트링이나 주석)에서 지나치게 긴 줄은 가독성을 해칠 수 있습니다. 예를 들어 [PEP 8]은 이러한 줄을 72자로 제한할 것을 권장하며, 이 규칙은 [`lint.pycodestyle.max-doc-length`][lint.pycodestyle.max-doc-length] 설정으로 지정한 한도를 강제합니다. (값을 제공하지 않으면 `--select` 목록에 추가하더라도 이 규칙은 무시됩니다.)

이 규칙에서 "문서 줄"은 독립된 주석이나 독스트링 같은 독립된 문자열로 이루어진 줄로 정의됩니다.

실용성을 위해 이 규칙은 줄이 지나치게 긴지 판단할 때 몇 가지 예외를 둡니다. 구체적으로 다음과 같습니다.

1. 단일 "단어"로 이루어진(즉 문자 사이에 공백이 없는) 줄을 무시합니다.
1. URL이 줄 길이 임계값 이전에 시작하는 한, URL로 끝나는 줄을 무시합니다.
1. 프라그마 주석이 줄 길이 임계값 이전에 시작하는 한, 프라그마 주석(예: `# type: ignore` 또는 `# noqa`)으로 끝나는 줄을 무시합니다. 즉, 프라그마 주석 *때문에* 줄 길이를 초과하는 경우에는 지나치게 긴 줄로 표시되지 않습니다. (이 동작은 Ruff 포매터의 동작과 일치합니다.)

[`lint.pycodestyle.ignore-overlong-task-comments`][lint.pycodestyle.ignore-overlong-task-comments]가 `true`이면 이 규칙은 지정된 [`lint.task-tags`][lint.task-tags] 중 하나로 시작하는 주석(예: `# TODO:`)도 무시합니다.

## 예제

```python
def function(x):
    """Lorem ipsum dolor sit amet, consectetur adipiscing elit. Duis auctor purus ut ex fermentum, at maximus est hendrerit."""
```

다음과 같이 고칩니다.

```python
def function(x):
    """
    Lorem ipsum dolor sit amet, consectetur adipiscing elit.
    Duis auctor purus ut ex fermentum, at maximus est hendrerit.
    """
```

## 오류 억제

힌트: 여러 줄 문자열(독스트링 등) 안에서 `W505` 오류를 억제할 때는 `noqa` 지시문이 문자열 끝(닫는 삼중 따옴표 뒤)에 와야 하며, 다음과 같이 전체 문자열에 적용됩니다.

```python
"""Lorem ipsum dolor sit amet.

Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.
"""  # noqa: W505
```

## 옵션

- [`lint.task-tags`][lint.task-tags]
- [`lint.pycodestyle.max-doc-length`][lint.pycodestyle.max-doc-length]
- [`lint.pycodestyle.ignore-overlong-task-comments`][lint.pycodestyle.ignore-overlong-task-comments]

[lint.pycodestyle.ignore-overlong-task-comments]: ../settings.md#lint_pycodestyle_ignore-overlong-task-comments
[lint.pycodestyle.max-doc-length]: ../settings.md#lint_pycodestyle_max-doc-length
[lint.task-tags]: ../settings.md#lint_task-tags
[pep 8]: https://peps.python.org/pep-0008/#maximum-line-length
