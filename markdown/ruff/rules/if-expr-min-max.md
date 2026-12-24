<!-- 원문: https://docs.astral.sh/ruff/rules/if-expr-min-max/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-expr-min-max (FURB136)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-expr-min-max%27%20OR%20FURB136)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fif_expr_min_max.rs#L42" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`min()` 또는 `max()` 호출로 바꿀 수 있는 `if` 표현식을 검사합니다.

## 왜 나쁜가요?

두 하위 표현식 중 더 작은 것이나 더 큰 것을 선택하는 `if` 표현식은 각각 `min()` 또는 `max()` 호출로 바꿀 수 있습니다. 가능하면 `min()`과 `max()`를 사용하세요. 동등한 `if` 표현식보다 더 간결하고 읽기 쉽습니다.

## 예제

```python
score1, score2 = 4, 5

highest_score = score1 if score1 > score2 else score2
```

다음과 같이 고칩니다.

```python
score1, score2 = 4, 5

highest_score = max(score2, score1)
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `min`](https://docs.python.org/3/library/functions.html#min)
- [Python 문서: `max`](https://docs.python.org/3/library/functions.html#max)
