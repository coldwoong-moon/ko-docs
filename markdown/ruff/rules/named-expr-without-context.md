<!-- 원문: https://docs.astral.sh/ruff/rules/named-expr-without-context/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# named-expr-without-context (PLW0131)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.270">v0.0.270</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27named-expr-without-context%27%20OR%20PLW0131)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fnamed_expr_without_context.rs#L28" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

일반 할당문(예: `a = 42`)으로 바꿀 수 있는 이름 있는 표현식(예: `a := 42`)의 사용을 검사합니다.

## 왜 나쁜가요?

최상위 수준의 이름 있는 표현식은 문법적으로나 의미적으로 유효하지만 일반 할당문보다 명확하지 않습니다. 이름 있는 표현식은 할당문이 허용되지 않는 컴프리헨션과 제너레이터 표현식에서 사용하기 위한 것입니다.

## 예제

```python
(a := 42)
```

다음과 같이 고칩니다.

```python
a = 42
```
