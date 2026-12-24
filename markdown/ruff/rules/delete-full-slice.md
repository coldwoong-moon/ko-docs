<!-- 원문: https://docs.astral.sh/ruff/rules/delete-full-slice/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# delete-full-slice (FURB131)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.287">v0.0.287</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27delete-full-slice%27%20OR%20FURB131)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fdelete_full_slice.rs#L49" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

리스트의 전체 슬라이스를 삭제하는 `del` 문을 검사합니다.

## 왜 나쁜가요?

`clear()` 메서드로 모든 항목을 제거하는 편이 더 빠르고 간결합니다.

## 알려진 문제

이 규칙은 리터럴로 생성되었거나 타입 어노테이션이 있는 리스트만 감지하므로, 타입 추론의 한계로 인해 거짓 음성이 나오기 쉽습니다.

## 예제

```python
nums = [1, 2, 3]

del nums[:]
```

다음과 같이 고칩니다.

```python
nums = [1, 2, 3]

nums.clear()
```

## 수정 안전성

전체 슬라이스 삭제를 `clear()`로 바꾸면 `__delitem__`이나 `clear`를 재정의하는 `list` 하위 클래스나, `list`로 어노테이션되었지만 `clear`를 구현하지 않는 객체의 런타임 동작이 바뀔 수 있으므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. 또한 `del` 문 안의 모든 주석이 제거됩니다.

## 참고 자료

- [Python 문서: 가변 시퀀스 타입](https://docs.python.org/3/library/stdtypes.html#typesseq-mutable)
- [Python 문서: `list.clear()`](https://docs.python.org/3/library/stdtypes.html#sequence.clear)
