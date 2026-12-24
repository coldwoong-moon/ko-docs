<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-subscript-reversal/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-subscript-reversal (C415)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.64">v0.0.64</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-subscript-reversal%27%20OR%20C415)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_subscript_reversal.rs#L31" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

## 하는 일

첨자를 사용하여 이터러블을 불필요하게 뒤집는지 검사합니다.

## 왜 나쁜가요?

`reversed()`, `set()`, `sorted()` 함수는 요소의 순서를 다시 변경하므로 이러한 함수에 이터러블을 전달할 때 순서를 뒤집을 필요는 대개 없습니다. 리스트를 슬라이싱하면 전체 복사본도 만들어집니다.

## 예제

```python
sorted(iterable[::-1])
set(iterable[::-1])
reversed(iterable[::-1])
```

다음과 같이 고칩니다.

```python
sorted(iterable)
set(iterable)
iterable
```
