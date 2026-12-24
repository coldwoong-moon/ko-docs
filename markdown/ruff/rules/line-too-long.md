<!-- 원문: https://docs.astral.sh/ruff/rules/line-too-long/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# line-too-long (E501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.18">v0.0.18</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27line-too-long%27%20OR%20E501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fline_too_long.rs#L73" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

지정된 최대 문자 길이를 초과하는 줄을 검사합니다.

## 왜 나쁜가요?

지나치게 긴 줄은 가독성을 해칠 수 있습니다. 예를 들어 [PEP 8]은 줄을 79자로 제한하도록 권장합니다. 기본적으로 이 규칙은 Black 및 Ruff 포매터와의 호환성을 위해 88자 제한을 강제하지만, 이 제한은 [`line-length`][line-length] 설정으로 구성할 수 있습니다.

실용성을 위해 이 규칙은 줄이 지나치게 긴지 판단할 때 몇 가지 예외를 둡니다. 구체적으로 다음과 같습니다.

1. 단일 "단어"로만 이루어진(즉 문자 사이에 공백이 전혀 없는)
    줄을 무시합니다.
1. URL이 줄 길이 임계값 전에 시작하는 한, URL로 끝나는
    줄을 무시합니다.
1. 프라그마 주석이 줄 길이 임계값 전에 시작하는 한,
    프라그마 주석(예: `# type: ignore` 또는 `# noqa`)으로 끝나는
    줄을 무시합니다. 즉, 프라그마 주석 *때문에* 줄 길이를
    초과하는 줄은 지나치게 긴 줄로 표시되지 않습니다.
    (이 동작은 Ruff 포매터의 동작과 일치합니다.)
1. SPDX 라이선스 식별자와 저작권 고지
    (예: `# SPDX-License-Identifier: MIT`)를 무시합니다. 이들은 기계가 읽는
    것이므로 여러 줄로 나누어서는 *안 됩니다*.

[`lint.pycodestyle.ignore-overlong-task-comments`][lint.pycodestyle.ignore-overlong-task-comments]가 `true`이면 이 규칙은 지정된 [`lint.task-tags`][lint.task-tags] 중 하나로 시작하는 주석(예: `# TODO:`)도 무시합니다.

## 예제

```python
my_function(param1, param2, param3, param4, param5, param6, param7, param8, param9, param10)
```

다음과 같이 고칩니다.

```python
my_function(
    param1, param2, param3, param4, param5,
    param6, param7, param8, param9, param10
)
```

## 오류 억제

힌트: docstring과 같은 여러 줄 문자열 안에서 `E501` 오류를 억제할 때는 `noqa` 지시문을 문자열의 끝(닫는 삼중 따옴표 뒤)에 두어야 하며, 다음과 같이 문자열 전체에 적용됩니다.

```python
"""Lorem ipsum dolor sit amet.

Lorem ipsum dolor sit amet, consectetur adipiscing elit, sed do eiusmod tempor.
"""  # noqa: E501
```

## 옵션

- [`line-length`][line-length]
- [`lint.task-tags`][lint.task-tags]
- [`lint.pycodestyle.ignore-overlong-task-comments`][lint.pycodestyle.ignore-overlong-task-comments]
- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]

[line-length]: ../settings.md#line-length
[lint.pycodestyle.ignore-overlong-task-comments]: ../settings.md#lint_pycodestyle_ignore-overlong-task-comments
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
[lint.task-tags]: ../settings.md#lint_task-tags
[pep 8]: https://peps.python.org/pep-0008/#maximum-line-length
