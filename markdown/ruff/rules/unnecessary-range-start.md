<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-range-start/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-range-start (PIE808)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.286">v0.0.286</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-range-start%27%20OR%20PIE808)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pie%2Frules%2Funnecessary_range_start.rs#L30" target="_blank">소스 보기</a>
</small>

**[flake8-pie](../rules.md#flake8-pie-pie)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 `start` 인수가 있는 `range` 호출을 검사합니다.

## 왜 나쁜가요?

`0`은 `start` 인수의 기본값이므로 `range(0, x)`는 `range(x)`와 동등합니다. `start` 인수를 생략하면 코드가 더 간결하고 관용적이 됩니다.

## 예제

```python
range(0, 3)
```

다음과 같이 고칩니다.

```python
range(3)
```

## 참고 자료

- [Python 문서: `range`](https://docs.python.org/3/library/stdtypes.html#range)
