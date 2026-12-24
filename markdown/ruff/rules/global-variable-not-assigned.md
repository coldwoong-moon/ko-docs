<!-- 원문: https://docs.astral.sh/ruff/rules/global-variable-not-assigned/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# global-variable-not-assigned (PLW0602)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.174">v0.0.174</a>에서 추가 ·
분류: [style](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27global-variable-not-assigned%27%20OR%20PLW0602)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fglobal_variable_not_assigned.rs#L43" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

현재 스코프에서 값이 할당되지 않은 `global` 변수를 검사합니다.

## 왜 나쁜가요?

`global` 키워드를 사용하면 안쪽 스코프에서 바깥 스코프에 선언된 변수를 수정할 수 있습니다. 안쪽 스코프에서 변수를 수정하지 않는다면 `global`을 사용할 필요가 없습니다.

## 예제

```python
DEBUG = True


def foo():
    global DEBUG
    if DEBUG:
        print("foo() called")
    ...
```

다음과 같이 고칩니다.

```python
DEBUG = True


def foo():
    if DEBUG:
        print("foo() called")
    ...
```

## 참고 자료

- [Python 문서: `global` 문](https://docs.python.org/3/reference/simple_stmts.html#the-global-statement)
