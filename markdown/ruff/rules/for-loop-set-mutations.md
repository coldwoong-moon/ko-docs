<!-- 원문: https://docs.astral.sh/ruff/rules/for-loop-set-mutations/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# for-loop-set-mutations (FURB142)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.5">v0.3.5</a>부터) ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27for-loop-set-mutations%27%20OR%20FURB142)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Ffor_loop_set_mutations.rs#L47" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

`for` 루프로 각 요소마다 `.add()` 또는 `.discard()`를 따로 호출하여 이터러블의 내용으로 집합을 갱신하는 코드를 검사합니다.

## 왜 나쁜가요?

집합에 여러 요소를 한꺼번에 추가하거나 제거할 때는 요소를 하나씩 추가하거나 제거하는 것보다 메서드를 한 번만 호출하는 것이 더 관용적입니다.

## 예제

```python
s = set()

for x in (1, 2, 3):
    s.add(x)

for x in (1, 2, 3):
    s.discard(x)
```

다음과 같이 고칩니다.

```python
s = set()

s.update((1, 2, 3))
s.difference_update((1, 2, 3))
```

## 수정 안전성

수정을 적용할 때 주석이 삭제된다면 그 수정은 안전하지 않은 것으로 표시됩니다. 그렇지 않으면 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `set`](https://docs.python.org/3/library/stdtypes.html#set)
