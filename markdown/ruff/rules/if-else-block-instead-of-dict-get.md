<!-- 원문: https://docs.astral.sh/ruff/rules/if-else-block-instead-of-dict-get/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# if-else-block-instead-of-dict-get (SIM401)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.219">v0.0.219</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27if-else-block-instead-of-dict-get%27%20OR%20SIM401)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fif_else_block_instead_of_dict_get.rs#L64" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`dict.get` 호출로 바꿀 수 있는 `if` 문을 검사합니다.

## 왜 나쁜가요?

두 분기 모두에서 변수에 값을 할당하고 키를 찾지 못하면 기본값으로 대체하는 `if` 문은 `dict.get()` 호출로 바꿀 수 있습니다. 가능하면 `dict.get`을 사용하는 것이 더 간결하고 관용적입니다.

[미리 보기 모드](https://docs.astral.sh/ruff/preview)에서 이 규칙은 `if`-`else` *표현식*을 `dict.get` 호출로 바꾸는 것도 제안합니다.

## 예제

```python
foo = {}
if "bar" in foo:
    value = foo["bar"]
else:
    value = 0
```

다음과 같이 고칩니다.

```python
foo = {}
value = foo.get("bar", 0)
```

미리 보기 모드가 활성화된 경우에는 다음과 같습니다.

```python
value = foo["bar"] if "bar" in foo else 0
```

다음과 같이 고칩니다.

```python
value = foo.get("bar", 0)
```

## 옵션

이 규칙은 바꾼 `dict.get` 호출이 다음 옵션으로 결정되는 구성된 줄 길이를 초과하는 경우에는 표시하지 않습니다.

- [`lint.pycodestyle.max-line-length`][lint.pycodestyle.max-line-length]
- [`indent-width`][indent-width]

## 참고 자료

- [Python 문서: 매핑 타입](https://docs.python.org/3/library/stdtypes.html#mapping-types-dict)

[indent-width]: ../settings.md#indent-width
[lint.pycodestyle.max-line-length]: ../settings.md#lint_pycodestyle_max-line-length
