<!-- 원문: https://docs.astral.sh/ruff/rules/repeated-equality-comparison/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# repeated-equality-comparison (PLR1714)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.279">v0.0.279</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27repeated-equality-comparison%27%20OR%20PLR1714)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Frepeated_equality_comparison.rs#L56" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

멤버십 테스트로 다시 작성할 수 있는 반복된 동등 비교를 검사합니다.

이 규칙은 값이 해시 가능한지 판단하려고 시도하며, 해시 가능하면 수정에 `set`을 사용합니다. 판단할 수 없으면 수정에 `tuple`을 사용하고 `set`을 사용하도록 제안합니다.

## 왜 나쁜가요?

변수가 여러 값 중 하나와 같은지 확인하기 위해 일련의 동등 비교(예: `foo == "bar" or foo == "baz"`)를 작성하는 경우가 흔합니다.

대신 값을 하나의 컬렉션으로 묶고 `in` 연산자로 멤버십을 확인하는 것이 좋습니다. 성능이 더 좋고 더 간결합니다. 항목이 해시 가능하면 효율을 위해 `set`을 사용하고, 그렇지 않으면 `tuple`을 사용하세요.

## 수정 안전성

이 규칙은 항상 안전하지 않습니다. 리터럴 집합과 튜플은 멤버를 즉시 평가하지만 `or` 비교는 단락 평가되기 때문입니다. 따라서 부수 효과가 있는 경우 수정이 동작을 바꿀 수 있습니다.

## 예제

```python
foo == "bar" or foo == "baz" or foo == "qux"
```

다음과 같이 고칩니다.

```python
foo in {"bar", "baz", "qux"}
```

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
- [Python 문서: 멤버십 테스트 연산](https://docs.python.org/3/reference/expressions.html#membership-test-operations)
- [Python 문서: `set`](https://docs.python.org/3/library/stdtypes.html#set)
