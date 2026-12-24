<!-- 원문: https://docs.astral.sh/ruff/rules/list-reverse-copy/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# list-reverse-copy (FURB187)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.5.0">0.5.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27list-reverse-copy%27%20OR%20FURB187)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Flist_reverse_copy.rs#L50" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

새 리스트를 만드는 대신 제자리에서 수행할 수 있는 리스트 뒤집기를 검사합니다.

## 왜 나쁜가요?

원래 리스트가 더 이상 필요하지 않다면, 리스트를 뒤집을 때 새 리스트를 만드는 것보다 제자리 메서드 `.reverse()`를 사용하는 것이 더 효율적입니다.

## 예제

```python
l = [1, 2, 3]
l = reversed(l)

l = [1, 2, 3]
l = list(reversed(l))

l = [1, 2, 3]
l = l[::-1]
```

다음과 같이 고칩니다.

```python
l = [1, 2, 3]
l.reverse()
```

## 수정 안전성

새 리스트를 만들고 원래 리스트를 그대로 두는 `reversed`와 달리, 리스트에 `.reverse()`를 호출하면 리스트가 제자리에서 변경되므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

리스트를 다른 곳에서 참조하고 있다면 예상치 못한 동작으로 이어질 수 있습니다.

## 참고 자료

- [Python 문서: 리스트 더 보기](https://docs.python.org/3/tutorial/datastructures.html#more-on-lists)
