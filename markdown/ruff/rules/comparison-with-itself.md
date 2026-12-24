<!-- 원문: https://docs.astral.sh/ruff/rules/comparison-with-itself/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# comparison-with-itself (PLR0124)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.273">v0.0.273</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27comparison-with-itself%27%20OR%20PLR0124)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fcomparison_with_itself.rs#L32" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

이름을 자기 자신과 비교하는 연산을 검사합니다.

## 왜 나쁜가요?

이름을 자기 자신과 비교하면 일반적으로 참으로 평가되는 값이 나오며, 실수일 가능성이 높습니다.

## 예제

```python
foo == foo
```

어떤 경우에는 float가 NaN인지 판별하는 데 자기 자신과의 비교를 사용합니다. 대신 `math.isnan`을 사용하는 것이 좋습니다.

```python
import math

math.isnan(foo)
```

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
