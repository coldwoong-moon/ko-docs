<!-- 원문: https://docs.astral.sh/ruff/rules/bad-quotes-multiline-string/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-quotes-multiline-string (Q001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.88">v0.0.88</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-quotes-multiline-string%27%20OR%20Q001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_quotes%2Frules%2Fcheck_string_quotes.rs#L98" target="_blank">소스 보기</a>
</small>

**[flake8-quotes](../rules.md#flake8-quotes-q)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

[`lint.flake8-quotes.multiline-quotes`][lint.flake8-quotes.multiline-quotes] 설정의 값에 따라 작은따옴표 또는 큰따옴표를 사용하는 여러 줄 문자열을 검사합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 여러 줄 문자열에 작은따옴표나 큰따옴표 중 하나를 사용하되 일관되게 사용하세요.

## 예제

```python
foo = '''
bar
'''
```

`multiline-quotes`가 `double`로 설정되어 있다면 대신 다음을 사용하세요.

```python
foo = """
bar
"""
```

## 옵션

- [`lint.flake8-quotes.multiline-quotes`][lint.flake8-quotes.multiline-quotes]

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 여러 줄 문자열에 큰따옴표를 강제하므로 이 규칙은 불필요해집니다.

[formatter]: https://docs.astral.sh/ruff/formatter
[lint.flake8-quotes.multiline-quotes]: ../settings.md#lint_flake8-quotes_multiline-quotes
