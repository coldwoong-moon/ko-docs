<!-- 원문: https://docs.astral.sh/ruff/rules/multi-line-implicit-string-concatenation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multi-line-implicit-string-concatenation (ISC002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.201">v0.0.201</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multi-line-implicit-string-concatenation%27%20OR%20ISC002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_implicit_str_concat%2Frules%2Fimplicit.rs#L95" target="_blank">소스 보기</a>
</small>

**[flake8-implicit-str-concat](../rules.md#flake8-implicit-str-concat-isc)** 린터에서 가져온 규칙입니다.

## 하는 일

여러 줄에 걸쳐 암시적으로 연결된 문자열을 검사합니다.

## 왜 나쁜가요?

여러 줄로 나뉘는 문자열 리터럴의 경우, [PEP 8]은 줄 이어 쓰기에 백슬래시를 사용하는 대신 괄호 안에서 암시적 문자열 연결을 사용하도록 권장합니다. 괄호를 사용하는 쪽이 더 읽기 쉽기 때문입니다.

기본적으로 이 규칙은 문자열 리터럴이 백슬래시로 연결된 경우에만 적용됩니다. 암시적 문자열 연결을 완전히 금지하려면 [`lint.flake8-implicit-str-concat.allow-multiline`][lint.flake8-implicit-str-concat.allow-multiline] 옵션을 `false`로 설정하세요.

## 예제

```python
z = "The quick brown fox jumps over the lazy "\
    "dog."
```

다음과 같이 고칩니다.

```python
z = (
    "The quick brown fox jumps over the lazy "
    "dog."
)
```

## 옵션

- [`lint.flake8-implicit-str-concat.allow-multiline`][lint.flake8-implicit-str-concat.allow-multiline]

## 포매터 호환성

[포매터][formatter]가 새로운 여러 줄 암시적 연결 문자열을 만들 수 있으므로, 이 규칙을 `allow-multiline = false`와 함께 사용하면 포매터와 호환되지 않을 수 있습니다. 다음 중 하나를 권장합니다.

- `ISC001`을 활성화하여 암시적으로 연결된 문자열을 모두 금지
- `allow-multiline = true`로 설정

[formatter]: https://docs.astral.sh/ruff/formatter/
[lint.flake8-implicit-str-concat.allow-multiline]: ../settings.md#lint_flake8-implicit-str-concat_allow-multiline
[pep 8]: https://peps.python.org/pep-0008/#maximum-line-length
