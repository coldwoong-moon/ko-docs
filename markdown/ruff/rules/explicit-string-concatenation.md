<!-- 원문: https://docs.astral.sh/ruff/rules/explicit-string-concatenation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# explicit-string-concatenation (ISC003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.201">v0.0.201</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27explicit-string-concatenation%27%20OR%20ISC003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_implicit_str_concat%2Frules%2Fexplicit.rs#L48" target="_blank">소스 보기</a>
</small>

**[flake8-implicit-str-concat](../rules.md#flake8-implicit-str-concat-isc)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

(`+` 연산자를 사용하여) 명시적으로 연결된 문자열 리터럴을 검사합니다.

## 왜 나쁜가요?

여러 줄에 걸친 문자열 리터럴의 경우 `+` 연산자를 사용한 명시적 연결보다 괄호 안의 암시적 문자열 연결이 더 읽기 쉬우므로 선호됩니다.

## 예제

```python
z = (
    "The quick brown fox jumps over the lazy "
    + "dog"
)
```

다음과 같이 고칩니다.

```python
z = (
    "The quick brown fox jumps over the lazy "
    "dog"
)
```

## 수정 안전성

수정으로 인해 독스트링이 만들어지는 경우 이 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

`lint.flake8-implicit-str-concat.allow-multiline = false`로 설정하면 여러 줄 문자열을 작성할 수 있는 허용된 방법이 남지 않게 되므로 이 규칙이 비활성화됩니다.

- [`lint.flake8-implicit-str-concat.allow-multiline`][lint.flake8-implicit-str-concat.allow-multiline]

[lint.flake8-implicit-str-concat.allow-multiline]: ../settings.md#lint_flake8-implicit-str-concat_allow-multiline
