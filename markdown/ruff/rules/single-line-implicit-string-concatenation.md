<!-- 원문: https://docs.astral.sh/ruff/rules/single-line-implicit-string-concatenation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# single-line-implicit-string-concatenation (ISC001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.201">v0.0.201</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27single-line-implicit-string-concatenation%27%20OR%20ISC001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_implicit_str_concat%2Frules%2Fimplicit.rs#L37" target="_blank">소스 보기</a>
</small>

**[flake8-implicit-str-concat](../rules.md#flake8-implicit-str-concat-isc)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

한 줄에서 암시적으로 연결된 문자열을 검사합니다.

## 왜 나쁜가요?

여러 문자열 또는 바이트 리터럴을 (공백 구분자를 통해) 암시적으로 연결하는 것은 유효한 Python 문법이지만, 불필요하며 코드 가독성에 부정적인 영향을 줍니다.

코드 포매터가 긴 줄을 합칠 때 한 줄짜리 암시적 연결을 만들 수 있으므로, 경우에 따라 암시적 연결이 의도하지 않은 것일 수도 있습니다.

## 예제

```python
z = "The quick " "brown fox."
```

다음과 같이 고칩니다.

```python
z = "The quick brown fox."
```
