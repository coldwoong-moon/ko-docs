<!-- 원문: https://docs.astral.sh/ruff/rules/missing-return-annotation-for-special-method/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-return-annotation-for-special-method (ANN204)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.105">v0.0.105</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-return-annotation-for-special-method%27%20OR%20ANN204)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_annotations%2Frules%2Fdefinition.rs#L359" target="_blank">소스 보기</a>
</small>

**[flake8-annotations](../rules.md#flake8-annotations-ann)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`__init__`, `__new__`, `__call__`과 같은 "특수" 메서드에 반환 타입 어노테이션이 있는지 검사합니다.

## 왜 나쁜가요?

타입 어노테이션은 함수의 반환 타입을 문서화하는 좋은 방법입니다. 또한 타입 검사기와 함께 사용하면 반환된 값의 타입과 호출자가 기대하는 타입이 기대와 일치하는지 확인하여 버그를 잡는 데도 도움이 됩니다.

타입 검사기는 적어도 하나의 인수에 타입 어노테이션이 있으면 `__init__` 메서드의 반환 타입 어노테이션을 생략할 수 있게 허용하는 경우가 많습니다. 이 동작을 사용하려면 `pyproject.toml` 또는 `ruff.toml` 파일에서 `mypy-init-return` 설정을 사용하세요.

```toml
[tool.ruff.lint.flake8-annotations]
mypy-init-return = true
```

## 예제

```python
class Foo:
    def __init__(self, x: int):
        self.x = x
```

다음과 같이 고칩니다.

```python
class Foo:
    def __init__(self, x: int) -> None:
        self.x = x
```

## 옵션

- [`lint.flake8-annotations.mypy-init-return`][lint.flake8-annotations.mypy-init-return]

[lint.flake8-annotations.mypy-init-return]: ../settings.md#lint_flake8-annotations_mypy-init-return
