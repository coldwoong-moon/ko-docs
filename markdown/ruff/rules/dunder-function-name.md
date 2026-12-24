<!-- 원문: https://docs.astral.sh/ruff/rules/dunder-function-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# dunder-function-name (N807)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.82">v0.0.82</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27dunder-function-name%27%20OR%20N807)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fdunder_function_name.rs#L41" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

문서화되지 않은 "던더" 이름(즉 앞뒤에 밑줄이 두 개씩 있는 이름)을 가진 함수를 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 문서화된 "던더" 메서드만 사용할 것을 권장합니다.

> ...사용자가 제어하는 네임스페이스에 있는 "매직" 객체 또는 어트리뷰트입니다.
> 예: `__init__`, `__import__`, `__file__`. 이러한 이름을 절대 새로 만들지 말고,
> 문서화된 대로만 사용하세요.

## 예제

```python
def __my_function__():
    pass
```

다음과 같이 고칩니다.

```python
def my_function():
    pass
```

## 옵션

- [`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names]
- [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names]

[lint.pep8-naming.extend-ignore-names]: ../settings.md#lint_pep8-naming_extend-ignore-names
[lint.pep8-naming.ignore-names]: ../settings.md#lint_pep8-naming_ignore-names
[pep 8]: https://peps.python.org/pep-0008/
