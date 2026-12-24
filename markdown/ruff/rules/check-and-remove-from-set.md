<!-- 원문: https://docs.astral.sh/ruff/rules/check-and-remove-from-set/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# check-and-remove-from-set (FURB132)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27check-and-remove-from-set%27%20OR%20FURB132)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fcheck_and_remove_from_set.rs#L43" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`set.discard`로 대체할 수 있는 `set.remove`의 사용을 검사합니다.

## 왜 나쁜가요?

요소가 집합에 있을 때 제거해야 한다면 `discard`를 사용하는 편이 더 간결하고 관용적입니다.

## 알려진 문제

이 규칙은 리터럴로 생성되었거나 타입 어노테이션이 있는 집합만 감지하므로, 타입 추론의 한계로 인해 거짓 음성이 나오기 쉽습니다.

## 예제

```python
nums = {123, 456}

if 123 in nums:
    nums.remove(123)
```

다음과 같이 고칩니다.

```python
nums = {123, 456}

nums.discard(123)
```

## 참고 자료

- [Python 문서: `set.discard()`](https://docs.python.org/3/library/stdtypes.html#set.discard)
