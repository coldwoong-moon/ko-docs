<!-- 원문: https://docs.astral.sh/ruff/rules/avoidable-escaped-quote/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# avoidable-escaped-quote (Q003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.88">v0.0.88</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27avoidable-escaped-quote%27%20OR%20Q003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_quotes%2Frules%2Favoidable_escaped_quote.rs#L41" target="_blank">소스 보기</a>
</small>

**[flake8-quotes](../rules.md#flake8-quotes-q)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

이스케이프된 따옴표가 포함된 문자열을 검사하고, 이스케이프할 필요가 없도록 따옴표 스타일을 변경할 것을 제안합니다.

## 왜 나쁜가요?

문자열에서는 이스케이프된 따옴표를 피하는 것이 좋습니다. 바깥쪽 따옴표 스타일을 변경하면 안쪽 따옴표를 이스케이프하지 않아도 됩니다.

## 예제

```python
foo = "bar\"s"
```

다음과 같이 고칩니다.

```python
foo = 'bar"s'
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 불필요한 이스케이프를 자동으로 제거하므로 이 규칙은 불필요해집니다.

## 옵션

- [`lint.flake8-quotes.inline-quotes`][lint.flake8-quotes.inline-quotes]

[formatter]: https://docs.astral.sh/ruff/formatter
[lint.flake8-quotes.inline-quotes]: ../settings.md#lint_flake8-quotes_inline-quotes
