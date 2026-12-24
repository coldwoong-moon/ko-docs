<!-- 원문: https://docs.astral.sh/ruff/rules/manual-loop-counter/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# manual-loop-counter (SIM113)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.2.0">v0.2.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27manual-loop-counter%27%20OR%20SIM113)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fmanual_loop_counter.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

## 하는 일

`enumerate()`로 바꿀 수 있는, 명시적인 루프 인덱스 변수를 사용하는 `for` 루프를 검사합니다.

[미리 보기][preview]에서 이 규칙은 리터럴 0뿐 아니라 모든 정수로 초기화된 인덱스 변수를 검사합니다.

## 왜 나쁜가요?

시퀀스를 순회할 때는 각 요소와 함께 요소의 인덱스를 추적하는 것이 바람직한 경우가 많습니다. 루프 안에서 카운터 변수를 직접 증가시키는 것보다 내장 함수 `enumerate`를 사용하세요. `enumerate`가 더 간결하고 관용적입니다.

## 예제

```python
fruits = ["apple", "banana", "cherry"]
i = 0
for fruit in fruits:
    print(f"{i + 1}. {fruit}")
    i += 1
```

다음과 같이 고칩니다.

```python
fruits = ["apple", "banana", "cherry"]
for i, fruit in enumerate(fruits):
    print(f"{i + 1}. {fruit}")
```

## 참고 자료

- [Python 문서: `enumerate`](https://docs.python.org/3/library/functions.html#enumerate)

[preview]: https://docs.astral.sh/ruff/preview/
