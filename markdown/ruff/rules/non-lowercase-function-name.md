<!-- 원문: https://docs.astral.sh/ruff/rules/non-lowercase-function-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# non-lowercase-function-name (N802)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.77">v0.0.77</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27non-lowercase-function-name%27%20OR%20N802)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpep8_naming%2Frules%2Fnon_lowercase_function_name.rs#L50" target="_blank">소스 보기</a>
</small>

**[pep8-naming](../rules.md#pep8-naming-n)** 린터에서 가져온 규칙입니다.

## 하는 일

소문자가 아닌 함수 이름을 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 함수 이름이 `snake_case`를 따르도록 권장합니다.

> 함수 이름은 소문자여야 하며, 가독성을 높이는 데 필요하면 단어를 밑줄로 구분합니다.
> mixedCase는 하위 호환성을 유지하기 위해, 이미 그것이 지배적인 스타일인
> 맥락(예: threading.py)에서만 허용됩니다.

[`lint.pep8-naming.ignore-names`][lint.pep8-naming.ignore-names] 또는 [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names] 구성 옵션을 사용하여 이름을 이 규칙에서 제외할 수 있습니다. 예를 들어 `test_`로 시작하는 모든 함수를 이 규칙에서 무시하려면 [`lint.pep8-naming.extend-ignore-names`][lint.pep8-naming.extend-ignore-names] 옵션을 `["test_*"]`로 설정하세요.

이 규칙은 [`@typing.override`][override]로 데코레이트된 메서드를 예외로 합니다. 메서드에 `@override`를 명시적으로 붙이면, 그 메서드가 슈퍼클래스 메서드를 재정의하려는 것이며 실제로 그렇게 하는지 타입 검사기가 강제한다는 것을 Ruff에 알리게 됩니다. 따라서 Ruff는 이런 메서드에 이름 지정 규칙을 강제해서는 안 된다는 것을 알 수 있습니다.

## 예제

```python
def myFunction():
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
[override]: https://docs.python.org/3/library/typing.html#typing.override
[pep 8]: https://peps.python.org/pep-0008/#function-and-variable-names
