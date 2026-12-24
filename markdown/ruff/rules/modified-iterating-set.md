<!-- 원문: https://docs.astral.sh/ruff/rules/modified-iterating-set/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# modified-iterating-set (PLE4703)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.5">v0.3.5</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27modified-iterating-set%27%20OR%20PLE4703)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fmodified_iterating_set.rs#L49" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

순회 중에 `set`이 수정되는 루프를 검사합니다.

## 왜 나쁜가요?

순회 중에 `set`을 수정하면 `RuntimeError`가 발생합니다.

루프 안에서 `set`을 수정해야 한다면 대신 `set`의 복사본을 순회하는 것을 고려하세요.

## 알려진 문제

이 규칙은 거짓 양성보다 거짓 음성을 택합니다. 구체적으로, 지역 타입 추론을 바탕으로 `set` 타입임을 추론할 수 있는 변수만 탐지하며, 다른 함수 호출 안에서의 수정(예: `some_function(set)`)이 아니라 변수 자체에 직접 가해지는 수정(예: `set.add()`)만 탐지합니다.

## 예제

```python
nums = {1, 2, 3}
for num in nums:
    nums.add(num + 5)
```

다음과 같이 고칩니다.

```python
nums = {1, 2, 3}
for num in nums.copy():
    nums.add(num + 5)
```

## 수정 안전성

이 수정은 프로그램의 동작을 바꾸므로 항상 안전하지 않습니다. 순회할 때 원래 집합을 복사본으로 바꾸면, 이전에는 `RuntimeError`를 발생시켰을 코드가 오류 없이 실행됩니다.

## 참고 자료

- [Python 문서: `set`](https://docs.python.org/3/library/stdtypes.html#set)
