<!-- 원문: https://docs.astral.sh/ruff/rules/slice-to-remove-prefix-or-suffix/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# slice-to-remove-prefix-or-suffix (FURB188)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.0">0.9.0</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27slice-to-remove-prefix-or-suffix%27%20OR%20FURB188)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Frefurb%2Frules%2Fslice_to_remove_prefix_or_suffix.rs#L45" target="_blank">소스 보기</a>
</small>

**[refurb](../rules.md#refurb-furb)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

[`str.removeprefix()`](https://docs.python.org/3/library/stdtypes.html#str.removeprefix) 또는 [`str.removesuffix()`](https://docs.python.org/3/library/stdtypes.html#str.removesuffix)를 사용하여 더 관용적으로 작성할 수 있는 코드를 검사합니다.

구체적으로 이 규칙은 `str.startswith()` 또는 `str.endswith()`를 사용하는 `if` 테스트 다음에 슬라이스 연산으로 접두사나 접미사를 조건부로 제거하는 코드를 지적합니다.

이 규칙은 프로젝트의 대상이 Python 3.9 이상인 경우에만 적용됩니다.

## 왜 나쁜가요?

Python 3.9에서 도입된 [`str.removeprefix()`](https://docs.python.org/3/library/stdtypes.html#str.removeprefix) 및 [`str.removesuffix()`](https://docs.python.org/3/library/stdtypes.html#str.removesuffix) 메서드는 동작이 같으면서 더 읽기 쉽고 효율적입니다.

## 예제

```python
def example(filename: str, text: str):
    filename = filename[:-4] if filename.endswith(".txt") else filename

    if text.startswith("pre"):
        text = text[3:]
```

다음과 같이 고칩니다.

```python
def example(filename: str, text: str):
    filename = filename.removesuffix(".txt")
    text = text.removeprefix("pre")
```

## 수정 안전성

표현식에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.
