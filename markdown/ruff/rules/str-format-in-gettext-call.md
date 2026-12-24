<!-- 원문: https://docs.astral.sh/ruff/rules/str-format-in-gettext-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format-in-gettext-call (INT002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.260">v0.0.260</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format-in-gettext-call%27%20OR%20INT002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_gettext%2Frules%2Fstr_format_in_gettext_call.rs#L49" target="_blank">소스 보기</a>
</small>

**[flake8-gettext](../rules.md#flake8-gettext-int)** 린터에서 가져온 규칙입니다.

## 하는 일

`gettext` 함수 호출 안의 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

`gettext` API에서 `gettext` 함수(흔히 `_`로 별칭 지정)는 번역 카탈로그에서 입력 인수를 조회하여 그 번역을 반환합니다.

서식이 적용된 문자열을 인수로 `gettext`를 호출하면 예기치 않은 동작이 발생할 수 있습니다. 서식이 적용된 문자열은 함수 호출 전에 결정되므로, 번역 카탈로그는 `str.format` 스타일의 템플릿이 아니라 서식이 적용된 문자열을 조회합니다.

대신 인수가 아니라 함수 호출이 반환한 값을 포매팅하세요.

## 예제

```python
from gettext import gettext as _

name = "Maria"
_("Hello, {}!".format(name))  # Looks for "Hello, Maria!".
```

다음과 같이 고칩니다.

```python
from gettext import gettext as _

name = "Maria"
_("Hello, %s!") % name  # Looks for "Hello, %s!".
```

## 옵션

- [`lint.flake8-gettext.function-names`][lint.flake8-gettext.function-names]

## 참고 자료

- [Python 문서: `gettext`: 다국어 국제화 서비스](https://docs.python.org/3/library/gettext.html)

[lint.flake8-gettext.function-names]: ../settings.md#lint_flake8-gettext_function-names
