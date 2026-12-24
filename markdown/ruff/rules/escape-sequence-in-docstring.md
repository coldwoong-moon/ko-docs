<!-- 원문: https://docs.astral.sh/ruff/rules/escape-sequence-in-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# escape-sequence-in-docstring (D301)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.172">v0.0.172</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27escape-sequence-in-docstring%27%20OR%20D301)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpydocstyle%2Frules%2Fbackslashes.rs#L49" target="_blank">소스 보기</a>
</small>

**[pydocstyle](../rules.md#pydocstyle-d)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

역슬래시를 포함하지만 raw 문자열 리터럴로 정의되지 않은 독스트링을 검사합니다.

## 왜 나쁜가요?

Python에서 역슬래시는 일반적으로 문자열의 문자를 이스케이프하는 데 사용됩니다. 그러나 raw 문자열(`r` 접두사가 붙은 문자열)에서는 역슬래시가 리터럴 문자로 취급됩니다.

[PEP 257](https://peps.python.org/pep-0257/#what-is-a-docstring)은 역슬래시를 포함하는 독스트링에 raw 문자열(즉 `r"""raw triple double quotes"""`)을 사용할 것을 권장합니다. raw 문자열을 사용하면 모든 역슬래시가 이스케이프 시퀀스가 아니라 리터럴 문자로 취급되어 혼란을 피할 수 있습니다.

## 예제

```python
def foobar():
    """Docstring for foo\bar."""


foobar.__doc__  # "Docstring for foar."
```

다음과 같이 고칩니다.

```python
def foobar():
    r"""Docstring for foo\bar."""


foobar.__doc__  # "Docstring for foo\bar."
```

## 옵션

- [`lint.pydocstyle.ignore-decorators`][lint.pydocstyle.ignore-decorators]

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [Python 문서: 문자열과 바이트열 리터럴](https://docs.python.org/3/reference/lexical_analysis.html#string-and-bytes-literals)

[lint.pydocstyle.ignore-decorators]: ../settings.md#lint_pydocstyle_ignore-decorators
