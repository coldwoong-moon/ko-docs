<!-- 원문: https://docs.astral.sh/ruff/rules/yoda-conditions/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# yoda-conditions (SIM300)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.207">v0.0.207</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27yoda-conditions%27%20OR%20SIM300)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fyoda_conditions.rs#L51" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

비교 연산자의 오른쪽이 아니라 왼쪽에 상수를 두는 조건을 검사합니다.

## 왜 나쁜가요?

이러한 조건("요다 조건(Yoda conditions)"이라고도 함)은 비교 연산자의 왼쪽에 변수를 두는 조건보다 읽기 어렵습니다.

일부 언어에서는 조건에서 실수로 대입하는 것(즉, `==` 연산자 대신 실수로 `=` 연산자를 사용하는 것)을 막기 위해 요다 조건을 사용합니다. 그러나 Python은 `:=` 연산자를 사용하지 않는 한 조건에서 대입을 허용하지 않으므로 이 점에서 요다 조건은 아무런 이점이 없습니다.

## 예제

```python
if "Foo" == foo:
    ...
```

다음과 같이 고칩니다.

```python
if foo == "Foo":
    ...
```

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
- [Python 문서: 대입문](https://docs.python.org/3/reference/simple_stmts.html#assignment-statements)
