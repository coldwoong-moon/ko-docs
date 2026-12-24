<!-- 원문: https://docs.astral.sh/ruff/rules/ruff-unsafe-markup-use/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# ruff-unsafe-markup-use (RUF035)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.10.0">0.10.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27ruff-unsafe-markup-use%27%20OR%20RUF035)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funsafe_markup_use.rs#L76" target="_blank">소스 보기</a>
</small>

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거됨

이 규칙은 `bandit`에 구현되었으며 [S704](unsafe-markup-use.md)로 다시 매핑되었습니다.

## 하는 일

[`markupsafe.Markup`][markupsafe-markup]에 전달되는 리터럴이 아닌 문자열을 검사합니다.

## 왜 나쁜가요?

[`markupsafe.Markup`][markupsafe-markup]은 이스케이프를 전혀 수행하지 않으므로, f-문자열, 변수, 보간된 문자열 같은 동적 콘텐츠를 전달하면 XSS 취약점으로 이어질 수 있습니다.

대신 `Markup` 객체에 보간해야 합니다.

[`lint.flake8-bandit.extend-markup-names`][lint.flake8-bandit.extend-markup-names]를 사용하면 추가 객체를 `Markup`처럼 취급할 수 있습니다.

이 규칙은 원래 [flake8-markupsafe]에서 영감을 받았지만, 기본적으로 i18n 관련 호출에 대한 예외를 두지 않습니다.

[`lint.flake8-bandit.allowed-markup-calls`][lint.flake8-bandit.allowed-markup-calls]를 사용하여 예외를 지정할 수 있습니다.

## 예제

다음 코드가 있다고 합시다.

```python
from markupsafe import Markup

content = "<script>alert('Hello, world!')</script>"
html = Markup(f"<b>{content}</b>")  # XSS
```

다음과 같이 고칩니다.

```python
from markupsafe import Markup

content = "<script>alert('Hello, world!')</script>"
html = Markup("<b>{}</b>").format(content)  # Safe
```

다음 코드가 있다고 합시다.

```python
from markupsafe import Markup

lines = [
    Markup("<b>heading</b>"),
    "<script>alert('XSS attempt')</script>",
]
html = Markup("<br>".join(lines))  # XSS
```

다음과 같이 고칩니다.

```python
from markupsafe import Markup

lines = [
    Markup("<b>heading</b>"),
    "<script>alert('XSS attempt')</script>",
]
html = Markup("<br>").join(lines)  # Safe
```

## 옵션

- [`lint.flake8-bandit.extend-markup-names`][lint.flake8-bandit.extend-markup-names]
- [`lint.flake8-bandit.allowed-markup-calls`][lint.flake8-bandit.allowed-markup-calls]

## 참고 자료

- [PyPI의 MarkupSafe](https://pypi.org/project/MarkupSafe/)
- [`markupsafe.Markup` API 문서](https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup)

[flake8-markupsafe]: https://github.com/vmagamedov/flake8-markupsafe
[lint.flake8-bandit.allowed-markup-calls]: ../settings.md#lint_flake8-bandit_allowed-markup-calls
[lint.flake8-bandit.extend-markup-names]: ../settings.md#lint_flake8-bandit_extend-markup-names
[markupsafe-markup]: https://markupsafe.palletsprojects.com/en/stable/escaping/#markupsafe.Markup
