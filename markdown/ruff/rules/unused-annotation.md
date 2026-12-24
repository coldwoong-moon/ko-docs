<!-- 원문: https://docs.astral.sh/ruff/rules/unused-annotation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unused-annotation (F842)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.172">v0.0.172</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unused-annotation%27%20OR%20F842)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpyflakes%2Frules%2Funused_annotation.rs#L30" target="_blank">소스 보기</a>
</small>

**[Pyflakes](../rules.md#pyflakes-f)** 린터에서 가져온 규칙입니다.

## 하는 일

어노테이션이 있지만 사용되지 않는 지역 변수를 검사합니다.

## 왜 나쁜가요?

어노테이션은 정적 타입 검사기에 타입 힌트를 제공하는 데 사용합니다. 변수에 어노테이션이 있지만 사용되지 않으면 어노테이션은 불필요합니다.

## 예제

```python
def foo():
    bar: int
```

## 옵션

이 규칙은 다음 옵션으로 결정되는 더미 변수를 무시합니다.

- [`lint.dummy-variable-rgx`][lint.dummy-variable-rgx]

## 참고 자료

- [PEP 484 – Type Hints](https://peps.python.org/pep-0484/)

[lint.dummy-variable-rgx]: ../settings.md#lint_dummy-variable-rgx
