<!-- 원문: https://docs.astral.sh/ruff/rules/load-before-global-declaration/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# load-before-global-declaration (PLE0118)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.174">v0.0.174</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27load-before-global-declaration%27%20OR%20PLE0118)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fload_before_global_declaration.rs#L40" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

관련 `global` 선언보다 앞에서 `global`로 선언된 이름을 사용하는 것을 검사합니다.

## 왜 나쁜가요?

`global` 선언은 스코프 전체에 적용됩니다. 주어진 스코프에서 `global`로 선언된 이름을 관련 `global` 선언보다 앞에서 사용하면 `SyntaxError`가 발생합니다.

## 예제

```python
counter = 1


def increment():
    print(f"Adding 1 to {counter}")
    global counter
    counter += 1
```

다음과 같이 고칩니다.

```python
counter = 1


def increment():
    global counter
    print(f"Adding 1 to {counter}")
    counter += 1
```

## 참고 자료

- [Python 문서: `global` 문](https://docs.python.org/3/reference/simple_stmts.html#the-global-statement)
