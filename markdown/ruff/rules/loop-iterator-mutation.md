<!-- 원문: https://docs.astral.sh/ruff/rules/loop-iterator-mutation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# loop-iterator-mutation (B909)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.7">v0.3.7</a>부터) ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27loop-iterator-mutation%27%20OR%20B909)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Floop_iterator_mutation.rs#L40" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

루프 반복 중에 이터러블을 변경하는 것을 검사합니다.

## 왜 나쁜가요?

이터러블을 순회하는 동안 그 이터러블을 변경하면 요소를 건너뛰거나 무한 루프에 빠지는 등 예상치 못한 동작으로 이어질 수 있습니다.

## 예제

```python
items = [1, 2, 3]

for item in items:
    print(item)

    # Create an infinite loop by appending to the list.
    items.append(item)
```

## 참고 자료

- [Python 문서: 가변 시퀀스 타입](https://docs.python.org/3/library/stdtypes.html#typesseq-mutable)
