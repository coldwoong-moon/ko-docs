<!-- 원문: https://docs.astral.sh/ruff/rules/bad-dunder-method-name/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-dunder-method-name (PLW3201)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-dunder-method-name%27%20OR%20PLW3201)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_dunder_method_name.rs#L48" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

Python 3에서 특별한 의미가 없는 던더 메서드를 검사합니다.

## 왜 나쁜가요?

철자가 잘못되었거나 더 이상 지원되지 않는 던더 이름의 메서드가 있으면 코드가 예상대로 동작하지 않을 수 있습니다.

던더 메서드는 Python에서 클래스의 동작을 사용자 지정하는 것과 관련되어 있으므로, 표준 Python 던더 메서드와 다른 `__foo__` 같은 던더 메서드를 도입하면 코드를 읽는 사람이 혼동할 수 있습니다.

이 규칙은 하나 이상의 밑줄로 시작하고 끝나는 모든 메서드(예: `_str_`)를 감지하지만, 알려진 던더 메서드(`__init__` 등)와 [`@override`][override]로 표시된 메서드는 무시합니다.

[`lint.pylint.allow-dunder-method-names`][lint.pylint.allow-dunder-method-names] 설정으로 추가 던더 메서드 이름을 허용할 수 있습니다.

## 예제

```python
class Foo:
    def __init_(self): ...
```

다음과 같이 고칩니다.

```python
class Foo:
    def __init__(self): ...
```

## 옵션

- [`lint.pylint.allow-dunder-method-names`][lint.pylint.allow-dunder-method-names]

[lint.pylint.allow-dunder-method-names]: ../settings.md#lint_pylint_allow-dunder-method-names
[override]: https://docs.python.org/3/library/typing.html#typing.override
