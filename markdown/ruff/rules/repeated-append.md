<!-- 원문: https://docs.astral.sh/ruff/rules/repeated-append/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# repeated-append (FURB113)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.287">v0.0.287</a>부터) ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27repeated-append%27%20OR%20FURB113)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Frepeated_append.rs#L48" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

연속된 `append` 호출을 검사합니다.

## 왜 나쁜가요?

연속된 `append` 호출은 하나의 `extend`로 묶는 것보다 효율이 떨어질 수 있습니다. `append`는 호출할 때마다 개별적으로 리스트의 크기를 조정하지만, `extend`는 모든 요소에 대해 한 번만 크기를 조정할 수 있습니다.

## 알려진 문제

이 규칙은 리터럴로 생성되었거나 타입 어노테이션이 있는 리스트만 감지하므로, 타입 추론의 한계로 인해 거짓 음성이 나오기 쉽습니다.

## 예제

```python
nums = [1, 2, 3]

nums.append(4)
nums.append(5)
nums.append(6)
```

다음과 같이 고칩니다.

```python
nums = [1, 2, 3]

nums.extend((4, 5, 6))
```

## 참고 자료

- [Python 문서: 리스트 더 보기](https://docs.python.org/3/tutorial/datastructures.html#more-on-lists)
