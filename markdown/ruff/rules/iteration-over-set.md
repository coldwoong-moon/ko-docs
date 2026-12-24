<!-- 원문: https://docs.astral.sh/ruff/rules/iteration-over-set/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# iteration-over-set (PLC0208)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.271">v0.0.271</a>에서 추가 ·
분류: [performance](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27iteration-over-set%27%20OR%20PLC0208)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fiteration_over_set.rs#L33" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

각 요소가 리터럴인 `set` 리터럴에 대한 순회를 검사합니다.

## 왜 나쁜가요?

`set`을 순회하는 것은 `list`나 `tuple`과 같은 시퀀스 타입을 순회하는 것보다 효율이 떨어집니다.

## 예제

```python
for number in {1, 2, 3}:
    ...
```

다음과 같이 고칩니다.

```python
for number in (1, 2, 3):
    ...
```

## 참고 자료

- [Python 문서: `set`](https://docs.python.org/3/library/stdtypes.html#set)
