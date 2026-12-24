<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-dict-kwargs/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-dict-kwargs (PIE804)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.231">v0.0.231</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-dict-kwargs%27%20OR%20PIE804)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Funnecessary_dict_kwargs.rs#L73" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 `dict` 키워드 인수(kwargs)를 검사합니다.

## 왜 나쁜가요?

`dict`의 키가 유효한 식별자이면 불필요한 딕셔너리를 만들지 않고 키워드 인수로 직접 전달할 수 있습니다. 타입 검사기는 동적 키워드 인수를 정확하게 검증하지 못하는 경우가 많으므로 이렇게 하면 코드의 타입 안전성도 높아집니다.

## 예제

```python
def foo(bar):
    return bar + 1


print(foo(**{"bar": 2}))  # prints 3

# No typing errors, but results in an exception at runtime.
print(foo(**{"bar": 2, "baz": 3}))
```

다음과 같이 고칩니다.

```python
def foo(bar):
    return bar + 1


print(foo(bar=2))  # prints 3

# Typing error detected: No parameter named "baz".
print(foo(bar=2, baz=3))
```

## 수정 안전성

항목 사이에 주석이 끼어 있는 딕셔너리의 경우 주석이 제거될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
foo(
    **{
        # comment
        "x": 1.0,
        # comment
        "y": 2.0,
    }
)
```

이 코드는 주석이 모두 빠진 `foo(x=1.0, y=2.0)`으로 변환되기 때문입니다.

## 참고 자료

- [Python 문서: 딕셔너리 디스플레이](https://docs.python.org/3/reference/expressions.html#dictionary-displays)
- [Python 문서: 호출](https://docs.python.org/3/reference/expressions.html#calls)
