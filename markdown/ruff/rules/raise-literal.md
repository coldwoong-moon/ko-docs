<!-- 원문: https://docs.astral.sh/ruff/rules/raise-literal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-literal (B016)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.102">v0.0.102</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-literal%27%20OR%20B016)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fraise_literal.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

리터럴 값을 발생시키는 `raise` 문을 검사합니다.

## 왜 나쁜가요?

`raise` 뒤에는 예외 인스턴스나 예외 클래스가 와야 하며, 예외는 `BaseException` 또는 그 서브클래스의 인스턴스여야 합니다. 리터럴을 발생시키면 런타임에 `TypeError`가 발생합니다.

## 예제

```python
raise "foo"
```

다음과 같이 고칩니다.

```python
raise Exception("foo")
```

## 참고 자료

- [Python 문서: `raise` 문](https://docs.python.org/3/reference/simple_stmts.html#the-raise-statement)
