<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-comprehension-in-reduction/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-comprehension-in-reduction

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.17.8">0.17.8</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-comprehension-in-reduction%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_comprehension_in_reduction.rs#L47" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`sum()`, `min()`, `max()`에 전달된 리스트 컴프리헨션과 `min()` 또는 `max()`에 전달된 집합 컴프리헨션을 검사합니다.

## 왜 나쁜가요?

제너레이터 표현식을 사용하면 메모리에 임시 리스트나 집합을 만들지 않아도 됩니다. 이는 입력이 클 때 유용할 수 있습니다. 그러나 `sum()`, `min()`, `max()`는 항상 이터러블 전체를 소비하므로 제너레이터 표현식이 리스트 컴프리헨션보다 느릴 수 있습니다.

중복 값을 제거하면 결과가 바뀔 수 있으므로 이 규칙은 `sum()`에 전달된 집합 컴프리헨션을 허용합니다.

## 예제

```python
sum([item.price for item in items])
```

다음과 같이 고칩니다.

```python
sum(item.price for item in items)
```

## 수정 안전성

이 수정은 부수 효과의 순서를 바꿀 수 있으므로 안전하지 않은 것으로 표시됩니다. 예를 들어 `sum()`은 제너레이터가 값을 모두 생성하기 전에 값을 더하기 시작합니다. 수정 과정에서 주석이 누락될 수도 있습니다.

## 함께 보기

`any()`와 `all()`에 대해서는 \[`unnecessary-comprehension-in-any-or-all`\][unnecessary-comprehension-in-any-or-all](https://docs.astral.sh/ruff/rules/`C419`/)을 참고하세요.

\[`unnecessary-comprehension-in-any-or-all`\]\[unnecessary-comprehension-in-any-or-all\]: https://docs.astral.sh/ruff/rules/unnecessary-comprehension-in-any-or-all/
