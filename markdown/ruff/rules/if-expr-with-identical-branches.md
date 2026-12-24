<!-- 원문: https://docs.astral.sh/ruff/rules/if-expr-with-identical-branches/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-expr-with-identical-branches (RUF034)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-expr-with-identical-branches%27%20OR%20RUF034)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fif_expr_with_identical_branches.rs#L25" target="_blank">소스 보기</a>
</small>

## 하는 일

양쪽 분기가 동일한 쓸모없는 `if`-`else` 조건을 검사합니다.

## 왜 나쁜가요?

쓸모없는 `if`-`else` 조건은 논리적 이점 없이 코드에 불필요한 복잡성을 더합니다. 값을 직접 할당하는 편이 더 명확합니다.

## 예제

```python
foo = x if y else x
```

다음과 같이 고칩니다.

```python
foo = x
```
