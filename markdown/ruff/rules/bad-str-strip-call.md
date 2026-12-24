<!-- 원문: https://docs.astral.sh/ruff/rules/bad-str-strip-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# bad-str-strip-call (PLE1310)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.242">v0.0.242</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27bad-str-strip-call%27%20OR%20PLE1310)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpylint%2Frules%2Fbad_str_strip_call.rs#L51" target="_blank">소스 보기</a>
</small>

**[Pylint](../rules.md#pylint-pl)** 린터에서 가져온 규칙입니다.

## 하는 일

`str.strip` 호출의 중복된 문자를 검사합니다.

## 왜 나쁜가요?

`str.strip` 호출에 있는 모든 문자는 문자열의 앞쪽 끝과 뒤쪽 끝 양쪽에서 제거됩니다. 호출에 중복된 문자를 포함하는 것은 불필요하며 실수를 나타내는 경우가 많습니다.

Python 3.9 이상에서는 `str.removeprefix`와 `str.removesuffix`를 사용하여 문자열에서 각각 정확한 접두사나 접미사를 제거할 수 있으며, 가능하면 이를 사용하는 것이 좋습니다.

## 예제

```python
# Evaluates to "foo".
"bar foo baz".strip("bar baz ")
```

다음과 같이 고칩니다.

```python
# Evaluates to "foo".
"bar foo baz".strip("abrz ")  # "foo"
```

또는:

```python
# Evaluates to "foo".
"bar foo baz".removeprefix("bar ").removesuffix(" baz")
```

## 옵션

- [`target-version`][target-version]

## 참고 자료

- [Python 문서: `str.strip`](https://docs.python.org/3/library/stdtypes.html#str.strip)

[target-version]: ../settings.md#target-version
