<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-return-none/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-return-none (RET501)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.154">v0.0.154</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-return-none%27%20OR%20RET501)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_return%2Frules%2Ffunction.rs#L65" target="_blank">소스 보기</a>
</small>

**[flake8-return](../rules.md#flake8-return-ret)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`None`이 유일하게 가능한 반환값일 때 `return None` 문이 있는지 검사합니다.

## 왜 나쁜가요?

명시적인 `return` 값을 생략하면 Python은 암시적으로 `return None`으로 간주합니다. 따라서 주어진 함수의 모든 코드 경로에서 `None`이 유일하게 가능한 `return` 값인 경우 이를 명시적으로 반환하는 것은 중복이며 피해야 합니다.

## 예제

```python
def foo(bar):
    if not bar:
        return
    return None
```

다음과 같이 고칩니다.

```python
def foo(bar):
    if not bar:
        return
    return
```

## 수정 안전성

`return` 문에서 주석이 누락되는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 옵션

이 규칙은 프로퍼티로 표시된 함수를 무시합니다.

- [`lint.pydocstyle.property-decorators`][lint.pydocstyle.property-decorators]

[lint.pydocstyle.property-decorators]: ../settings.md#lint_pydocstyle_property-decorators
