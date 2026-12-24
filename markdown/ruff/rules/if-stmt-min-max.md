<!-- 원문: https://docs.astral.sh/ruff/rules/if-stmt-min-max/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-stmt-min-max (PLR1730)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.6.0">0.6.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-stmt-min-max%27%20OR%20PLR1730)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fif_stmt_min_max.rs#L49" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`min()` 또는 `max()` 호출로 바꿀 수 있는 `if` 문을 검사합니다.

## 왜 나쁜가요?

두 하위 표현식 중 더 작은 것이나 더 큰 것을 선택하는 `if` 문은 각각 `min()` 또는 `max()` 호출로 바꿀 수 있습니다. 가능하면 `min()`과 `max()`를 사용하세요. 동등한 `if` 문보다 더 간결하고 읽기 쉽습니다.

## 예제

```python
if score > highest_score:
    highest_score = score
```

다음과 같이 고칩니다.

```python
highest_score = max(highest_score, score)
```

## 수정 안전성

이 수정이 교체 범위 안의 주석을 삭제한다면 안전하지 않은 것으로 표시됩니다.

다음은 주석이 보존되는 곳과 보존되지 않는 곳을 보여 주는 예입니다.

```py
a, b = 0, 10

if a >= b: # deleted comment
    # deleted comment
    a = b # preserved comment
```

## 참고 자료

- [Python 문서: `max`](https://docs.python.org/3/library/functions.html#max)
- [Python 문서: `min`](https://docs.python.org/3/library/functions.html#min)
