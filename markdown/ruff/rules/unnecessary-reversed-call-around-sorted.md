<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-reversed-call-around-sorted/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-reversed-call-around-sorted

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.8">0.17.8</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-reversed-call-around-sorted%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_call_around_sorted.rs#L97" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`sorted()` 호출을 감싸는 `reversed()` 호출을 검사합니다.

## 왜 나쁜가요?

`sorted()`는 `reverse` 인수를 통해 직접 내림차순으로 정렬할 수 있습니다.

## 예제

```python
reversed(sorted(iterable))
```

다음과 같이 고칩니다.

```python
sorted(iterable, reverse=True)
```

## 수정 안전성

`reversed()`는 이터레이터를 반환하지만 `sorted()`는 리스트를 반환하므로 이 수정은 안전하지 않은 것으로 표시됩니다. 또한 `reverse=True`는 정렬 키가 같은 요소의 상대적 순서를 보존하지만 `reversed()`는 이를 뒤집습니다.

## 함께 보기

안정 모드에서는 \[`unnecessary-list-call-around-sorted`\][unnecessary-list-call-around-sorted](https://docs.astral.sh/ruff/rules/`C413`/)가 이 경우를 다룹니다.

\[`unnecessary-list-call-around-sorted`\]\[unnecessary-list-call-around-sorted\]: https://docs.astral.sh/ruff/rules/unnecessary-list-call-around-sorted/
