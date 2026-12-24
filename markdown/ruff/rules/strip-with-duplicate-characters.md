<!-- 원문: https://docs.astral.sh/ruff/rules/strip-with-duplicate-characters/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# strip-with-duplicate-characters (B005)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.106">v0.0.106</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27strip-with-duplicate-characters%27%20OR%20B005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fstrip_with_duplicate_characters.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

`.strip()`, `.lstrip()`, `.rstrip()` 호출에서 여러 문자로 된 문자열을 사용하는지 검사합니다.

## 왜 나쁜가요?

`.strip()`, `.lstrip()`, `.rstrip()` 호출에 지정한 모든 문자는 문자열의 앞쪽 끝과 뒤쪽 끝에서 제거됩니다. 문자열에 여러 문자가 들어 있으면 읽는 사람이 문자의 집합이 아니라 접두사나 접미사가 제거된다고 오해할 수 있습니다.

Python 3.9 이상에서는 `str.removeprefix`와 `str.removesuffix`를 사용하여 문자열에서 각각 정확한 접두사나 접미사를 제거할 수 있으며, 가능하면 이를 사용하는 것이 좋습니다.

## 알려진 문제

휴리스틱으로, 이 규칙은 여러 문자로 된 문자열 가운데 중복 문자가 포함된 것만 지적합니다. 따라서 문자열의 앞쪽 끝과 뒤쪽 끝에서 문자 `x`, `y`, `z`를 모두 제거하는 `.strip("xyz")` 같은 사용은 허용하지만 `.strip("foo")`는 허용하지 않습니다.

서로 다른 여러 문자로 된 문자열을 사용하는 것은 의도적일 수 있으며 `.strip()`, `.lstrip()`, `.rstrip()`의 취지에도 맞습니다. 반면 중복 문자가 있는 문자열을 사용하는 것은 실수일 가능성이 매우 높습니다.

## 예제

```python
"text.txt".strip(".txt")  # "e"
```

다음과 같이 고칩니다.

```python
"text.txt".removesuffix(".txt")  # "text"
```

## 미리 보기

[미리 보기][preview]에서는 진단 메시지에 실제 메서드 이름(`.strip()`, `.lstrip()`, `.rstrip()`)이 반영되며, 진단 범위가 표현식 전체가 아니라 메서드 호출만 포함합니다.

## 참고 자료

- [Python 문서: `str.strip`](https://docs.python.org/3/library/stdtypes.html#str.strip)

[preview]: https://docs.astral.sh/ruff/preview/
