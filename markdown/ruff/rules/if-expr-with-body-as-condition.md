<!-- 원문: https://docs.astral.sh/ruff/rules/if-expr-with-body-as-condition/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-expr-with-body-as-condition (FURB110)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-expr-with-body-as-condition%27%20OR%20FURB110)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fif_expr_with_body_as_condition.rs#L45" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`or` 연산자로 바꿀 수 있는 삼항 `if` 표현식을 검사합니다.

## 왜 나쁜가요?

삼항 `if` 표현식은 `or` 표현식과 같은 기능을 제공하면서도 더 장황합니다.

## 예제

```python
x, y = 1, 2

z = x if x else y
```

다음과 같이 고칩니다.

```python
x, y = 1, 2

z = x or y
```

## 수정 안전성

`if` 표현식의 본문에 부작용이나 주석이 있는 경우 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 (`foo()`가 참으로 평가되는 값을 반환한다고 가정하면) `foo() if foo() else bar()`에서는 `foo`가 두 번 호출되지만 `foo() or bar()`에서는 한 번만 호출됩니다.
