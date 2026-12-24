<!-- 원문: https://docs.astral.sh/ruff/rules/exception-class-without-error-suffix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# exception-class-without-error-suffix (N818)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.89">v0.0.89</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27exception-class-without-error-suffix%27%20OR%20N818)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fexception_class_without_error_suffix.rs#L38" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

`Error` 접미사를 생략한 사용자 정의 예외 정의를 검사합니다.

## 왜 나쁜가요?

`Error` 접미사는 [PEP 8]에서 권장합니다.

> 예외는 클래스여야 하므로 여기에도 클래스 명명 규칙이 적용됩니다.
> 다만 예외 이름에는 (예외가 실제로 오류인 경우) `"Error"` 접미사를
> 사용해야 합니다.

## 예제

```python
class Validation(Exception): ...
```

다음과 같이 고칩니다.

```python
class ValidationError(Exception): ...
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/#exception-names
