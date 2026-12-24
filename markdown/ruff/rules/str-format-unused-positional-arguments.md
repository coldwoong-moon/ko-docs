<!-- 원문: https://docs.astral.sh/ruff/rules/str-format-unused-positional-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# str-format-unused-positional-arguments (F523)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.139">v0.0.139</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27str-format-unused-positional-arguments%27%20OR%20F523)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Fstrings.rs#L470" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

사용되지 않는 위치 인수가 있는 `str.format` 호출을 검사합니다.

## 왜 나쁜가요?

사용되지 않는 위치 인수는 중복이며 실수를 나타내는 경우가 많습니다. 제거해야 합니다.

## 예제

```python
"Hello, {0}".format("world", "!")
```

다음과 같이 고칩니다.

```python
"Hello, {0}".format("world")
```

## 수정 안전성

사용되지 않는 위치 인수에 부수 효과가 있을 수 있는 함수 호출이 포함되어 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다. 이러한 인수를 제거하면 코드의 동작이 바뀔 수 있기 때문입니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
"Hello, {0}".format("world", print(1))
```

## 참고 자료

- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
