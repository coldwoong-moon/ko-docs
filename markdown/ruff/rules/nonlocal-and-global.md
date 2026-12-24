<!-- 원문: https://docs.astral.sh/ruff/rules/nonlocal-and-global/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# nonlocal-and-global (PLE0115)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27nonlocal-and-global%27%20OR%20PLE0115)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnonlocal_and_global.rs#L44" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`nonlocal`과 `global` 모두로 선언된 변수를 검사합니다.

## 왜 나쁜가요?

`nonlocal` 변수는 가장 가까운 바깥 스코프에 정의되었지만 전역 스코프에 정의된 것은 아닌 변수이고, `global` 변수는 전역 스코프에 정의된 변수입니다.

변수를 `nonlocal`과 `global` 모두로 선언하는 것은 모순이며 `SyntaxError`가 발생합니다.

## 예제

```python
counter = 0


def increment():
    global counter
    nonlocal counter
    counter += 1
```

다음과 같이 고칩니다.

```python
counter = 0


def increment():
    global counter
    counter += 1
```

## 참고 자료

- [Python 문서: `global` 문](https://docs.python.org/3/reference/simple_stmts.html#the-global-statement)
- [Python 문서: `nonlocal` 문](https://docs.python.org/3/reference/simple_stmts.html#nonlocal)
