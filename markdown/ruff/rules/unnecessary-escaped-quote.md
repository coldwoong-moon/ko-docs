<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-escaped-quote/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-escaped-quote (Q004)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-escaped-quote%27%20OR%20Q004)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_quotes%2Frules%2Funnecessary_escaped_quote.rs#L36" target="_blank">소스 보기</a>
</small>

**[flake8-quotes](../rules.md#flake8-quotes-q)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요하게 이스케이프된 따옴표가 포함된 문자열을 검사합니다.

## 왜 나쁜가요?

문자열에 사용한 따옴표 문자와 일치하지 않는 이스케이프된 따옴표가 문자열에 있으면, 이스케이프는 불필요하며 제거할 수 있습니다.

## 예제

```python
foo = "bar\'s"
```

다음과 같이 고칩니다.

```python
foo = "bar's"
```

## 포매터 호환성

이 규칙을 [포매터][formatter]와 함께 사용하지 않는 것이 좋습니다. 포매터가 불필요한 이스케이프를 자동으로 제거하므로 이 규칙은 불필요해집니다.

[formatter]: https://docs.astral.sh/ruff/formatter
