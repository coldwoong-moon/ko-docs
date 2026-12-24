<!-- 원문: https://docs.astral.sh/ruff/rules/unary-prefix-increment-decrement/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unary-prefix-increment-decrement (B002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.83">v0.0.83</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unary-prefix-increment-decrement%27%20OR%20B002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Funary_prefix_increment_decrement.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

단항 전위 증가 연산자(`++`)나 감소 연산자(`--`)를 사용하려는 시도를 검사합니다.

## 왜 나쁜가요?

Python은 단항 전위 증가 연산자나 감소 연산자를 지원하지 않습니다. `++n`은 `+(+(n))`과 동등하고 `--n`은 `-(-(n))`과 동등합니다. 두 경우 모두 `n`과 동등합니다.

## 예제

```python
++x
--y
```

다음과 같이 고칩니다.

```python
x += 1
y -= 1
```

## 참고 자료

- [Python 문서: 단항 산술 및 비트 연산](https://docs.python.org/3/reference/expressions.html#unary-arithmetic-and-bitwise-operations)
- [Python 문서: 증분 대입문](https://docs.python.org/3/reference/simple_stmts.html#augmented-assignment-statements)
