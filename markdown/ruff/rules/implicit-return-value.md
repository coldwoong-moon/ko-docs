<!-- 원문: https://docs.astral.sh/ruff/rules/implicit-return-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# implicit-return-value (RET502)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.154">v0.0.154</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27implicit-return-value%27%20OR%20RET502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_return%2Frules%2Ffunction.rs#L107" target="_blank">소스 보기</a>
</small>

**[flake8-return](../rules.md#flake8-return-ret)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

다른 곳에서 `None`이 아닌 값을 반환하는 함수에 명시적 값이 없는 `return` 문이 있는지 검사합니다.

## 왜 나쁜가요?

함수의 다른 `return` 문이 `None`이 아닌 값을 반환하는데 명시적 값이 없는 `return` 문을 포함하면 혼란을 줄 수 있습니다. 다른 반환값이 없으면 Python은 암시적으로 `None` 반환으로 간주합니다. 명시적인 `return None`을 추가하면 의도가 분명해져 코드의 가독성을 높일 수 있습니다.

## 예제

```python
def foo(bar):
    if not bar:
        return
    return 1
```

다음과 같이 고칩니다.

```python
def foo(bar):
    if not bar:
        return None
    return 1
```
