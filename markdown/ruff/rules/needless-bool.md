<!-- 원문: https://docs.astral.sh/ruff/rules/needless-bool/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# needless-bool (SIM103)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.214">v0.0.214</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27needless-bool%27%20OR%20SIM103)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fneedless_bool.rs#L59" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`bool`로 바꿀 수 있는 `if` 문을 검사합니다.

## 왜 나쁜가요?

조건이 참이면 `True`를, 거짓이면 `False`를 반환하는 `if` 문은 불리언 변환으로 바꿀 수 있습니다.

## 예제

다음 코드가 있다고 합시다.

```python
def foo(x: int) -> bool:
    if x > 0:
        return True
    else:
        return False
```

다음과 같이 고칩니다.

```python
def foo(x: int) -> bool:
    return x > 0
```

또는 다음과 같은 코드가 있다고 합시다.

```python
def foo(x: int) -> bool:
    if x > 0:
        return True
    return False
```

다음과 같이 고칩니다.

```python
def foo(x: int) -> bool:
    return x > 0
```

## 수정 안전성

조건이 정식 불리언을 반환하지 않으면 프로그램의 동작이 바뀔 수 있으므로 이 수정은 안전하지 않은 것으로 표시됩니다. 수정은 불리언이 아닌 값을 bool 호출로 감싸려고 시도하지만, `__eq__`와 같은 비교 함수를 사용자 정의로 구현한 경우에는 bool 호출이 적용되지 않아 동작이 달라질 수 있습니다.

## 참고 자료

- [Python 문서: 진릿값 검사](https://docs.python.org/3/library/stdtypes.html#truth-value-testing)
