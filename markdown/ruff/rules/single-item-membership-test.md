<!-- 원문: https://docs.astral.sh/ruff/rules/single-item-membership-test/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# single-item-membership-test (FURB171)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.15.0">0.15.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27single-item-membership-test%27%20OR%20FURB171)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fsingle_item_membership_test.rs#L45" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

항목이 하나뿐인 컨테이너에 대한 멤버십 테스트를 검사합니다.

## 왜 나쁜가요?

항목이 하나뿐인 컨테이너(`list`나 `set` 등)에 대해 멤버십 테스트를 수행하는 것은 해당 항목과 직접 비교하는 것보다 읽기 어렵고 효율도 떨어집니다.

## 예제

```python
1 in [1]
```

다음과 같이 고칩니다.

```python
1 == 1
```

## 수정 안전성

이 수정은 항상 안전하지 않은 것으로 표시됩니다.

오른쪽이 문자열이면 이 수정이 프로그램의 동작을 바꿀 수 있습니다. `c in "a"`는 `c`가 `"a"`일 때뿐 아니라 `c`가 빈 문자열일 때도 참이기 때문입니다.

또한 항목이 하나뿐인 컨테이너에 대한 `in`/`not in`을 `==`/`!=`로 변환하면 런타임 동작이 바뀔 수 있습니다. `in`은 동일성(예: `NaN`)을 고려할 수 있고 항상 `bool`을 산출하기 때문입니다.

대체 범위 안의 주석도 제거됩니다.

## 참고 자료

- [Python 문서: 비교](https://docs.python.org/3/reference/expressions.html#comparisons)
- [Python 문서: 멤버십 테스트 연산](https://docs.python.org/3/reference/expressions.html#membership-test-operations)
