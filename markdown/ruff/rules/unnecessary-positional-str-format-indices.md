<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-positional-str-format-indices/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-positional-str-format-indices (UP030)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.218">v0.0.218</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-positional-str-format-indices%27%20OR%20UP030)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyupgrade%2Frules%2Funnecessary_positional_str_format_indices.rs#L50" target="_blank">소스 보기</a>
</small>

**[pyupgrade](../rules.md#pyupgrade-up)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

형식 문자열에서 불필요한 위치 인덱스를 검사합니다.

## 왜 나쁜가요?

Python 3.1 이상에서는 형식 문자열에 암시적 위치 참조를 사용할 수 있습니다. 예를 들어 `"{0}, {1}".format("Hello", "World")`는 `"{}, {}".format("Hello", "World")`로 다시 작성할 수 있습니다.

위치 인덱스가 정확히 순서대로 나타나면 이를 생략하고 자동 인덱스를 사용하여 가독성을 높일 수 있습니다.

## 예제

```python
"{0}, {1}".format("Hello", "World")  # "Hello, World"
```

다음과 같이 고칩니다.

```python
"{}, {}".format("Hello", "World")  # "Hello, World"
```

이 수정은 다음과 같은 이유로 안전하지 않은 것으로 표시됩니다.

- 인수에 붙은 주석은 이동하지 않으므로 주석이 실제 인수와 맞지 않게 될 수 있습니다.
- 인수에 부수 효과(예: print)가 있으면 순서 변경으로 프로그램의 동작이 바뀔 수 있습니다.

## 참고 자료

- [Python 문서: 포맷 문자열 문법](https://docs.python.org/3/library/string.html#format-string-syntax)
- [Python 문서: `str.format`](https://docs.python.org/3/library/stdtypes.html#str.format)
