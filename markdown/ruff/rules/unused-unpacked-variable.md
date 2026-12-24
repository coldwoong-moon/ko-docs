<!-- 원문: https://docs.astral.sh/ruff/rules/unused-unpacked-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-unpacked-variable (RUF059)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.13.0">0.13.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-unpacked-variable%27%20OR%20RUF059)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Funused_unpacked_variable.rs#L55" target="_blank">소스 보기</a>
</small>

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

언패킹 대입에 사용되지 않는 변수가 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 변수는 읽는 사람을 혼란스럽게 할 수 있습니다.

의도적으로 정의만 하고 사용하지 않는 변수에는 밑줄이나 [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx] 패턴을 따르는 다른 값을 접두사로 붙여야 합니다.

## 예제

```python
def get_pair():
    return 1, 2


def foo():
    x, y = get_pair()
    return x
```

다음과 같이 고칩니다.

```python
def foo():
    x, _ = get_pair()
    return x
```

## 수정 안전성

변수 이름을 바꾸면 이름으로 지역 변수를 동적으로 참조하는 코드(예: `eval()` 또는 `pandas.DataFrame.query()` 같은 문자열 기반 쿼리를 통한 참조)가 깨질 수 있으므로 이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다.

## 함께 보기

이 규칙은 언패킹 대입에만 적용됩니다. 일반 대입에 대해서는 [`unused-variable`][f841]을 참고하세요.

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[f841]: https://docs.astral.sh/ruff/rules/unused-variable/
[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
