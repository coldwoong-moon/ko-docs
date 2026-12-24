<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-list-call-around-sorted/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-list-call-around-sorted (C413)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.73">v0.0.73</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-list-call-around-sorted%27%20OR%20C413)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_comprehensions%2Frules%2Funnecessary_call_around_sorted.rs#L53" target="_blank">소스 보기</a>
</small>

**[flake8-comprehensions](../rules.md#flake8-comprehensions-c4)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`sorted()`를 감싸는 불필요한 `list()` 호출을 검사합니다. 안정 모드에서 이 규칙은 `sorted()`를 감싸는 `reversed()` 호출도 검사합니다.

## 왜 나쁜가요?

`sorted()`는 이미 리스트를 반환하므로 이를 `list()`로 감쌀 필요가 없습니다.

`sorted()`에는 추가 `reversed()` 호출 대신 사용할 수 있는 `reverse` 인수가 있으므로 `reversed()`로 감쌀 필요도 없습니다.

두 경우 모두 중복된 호출을 피하는 것이 더 명확합니다. `list()`를 제거하면 리스트 전체를 복사하지 않아도 됩니다.

## 예제

```python
list(sorted(iterable))
```

다음과 같이 고칩니다.

```python
sorted(iterable)
```

## 수정 안전성

`reversed()` 사례에서 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 사용자 정의 정렬 키나 동등성 함수가 있으면 `reversed()`와 `reverse=True`의 결과가 다르기 때문입니다. 구체적으로 `reversed()`는 컬렉션의 순서를 뒤집지만, `reverse=True`를 지정한 `sorted()`는 안정적인 역순 정렬을 수행하여 같다고 비교되는 요소의 순서를 보존합니다.

`sorted()`를 감싸는 `list()`를 제거해도 동작이 바뀌지 않으므로 `list()` 사례에서는 수정이 안전한 것으로 표시됩니다.

## 함께 보기

[미리 보기][preview]에서 이 규칙은 `list()` 호출만 검사합니다. `reversed()` 호출에 대해서는 \[`unnecessary-reversed-call-around-sorted`\][unnecessary-reversed-call-around-sorted]를 참고하세요.

\[`unnecessary-reversed-call-around-sorted`\]\[unnecessary-reversed-call-around-sorted\]: https://docs.astral.sh/ruff/rules/unnecessary-reversed-call-around-sorted/

[preview]: https://docs.astral.sh/ruff/preview/
