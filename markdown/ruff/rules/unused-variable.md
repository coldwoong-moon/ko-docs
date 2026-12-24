<!-- 원문: https://docs.astral.sh/ruff/rules/unused-variable/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-variable (F841)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.22">v0.0.22</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-variable%27%20OR%20F841)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Funused_variable.rs#L61" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

함수 스코프에 사용되지 않는 변수가 있는지 검사합니다.

## 왜 나쁜가요?

정의되었지만 사용되지 않는 변수는 실수일 가능성이 높으며 혼란을 피하기 위해 제거해야 합니다.

의도적으로 정의만 하고 사용하지 않는 변수에는 밑줄이나 [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx] 패턴을 따르는 다른 값을 접두사로 붙여야 합니다.

이 규칙은 디버거와 트레이스백 도구가 런타임에 함수의 지역 변수에서 읽는 다음 변수를 무시합니다. `__tracebackhide__`, `__traceback_hide__`, `__traceback_info__`, `__traceback_supplement__`, `__debuggerskip__`.

## 예제

```python
def foo():
    x = 1
    y = 2
    return x
```

다음과 같이 고칩니다.

```python
def foo():
    x = 1
    return x
```

## 수정 안전성

사용되지 않는 변수 대입을 제거하면 대입에 붙은 주석이 삭제될 수 있으므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 함께 보기

이 규칙은 언패킹 대입의 바인딩(예: `x, y = 1, 2`)에는 적용되지 않습니다. 이 경우에 대해서는 [`unused-unpacked-variable`][ruf059]을 참고하세요.

## 옵션

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
[ruf059]: https://docs.astral.sh/ruff/rules/unused-unpacked-variable/
