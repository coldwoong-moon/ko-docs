<!-- 원문: https://docs.astral.sh/ruff/rules/unexpected-spaces-around-argument-or-parameter-equals/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unexpected-spaces-around-argument-or-parameter-equals (E251)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unexpected-spaces-around-argument-or-parameter-equals%27%20OR%20E251)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fwhitespace_around_argument_or_parameter_equals.rs#L35" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

어노테이션이 없는 함수 매개변수의 기본값이나 키워드 인수에서 등호 주위의 불필요한 공백을 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 키워드 인수나 어노테이션이 없는 매개변수 기본값에서는 등호 주위에 공백이 없어야 합니다.

> 키워드 인수를 나타내거나, 어노테이션이 없는 함수 매개변수의
> 기본값을 나타내는 데 = 기호를 사용할 때는
> 그 주위에 공백을 사용하지 마세요.

## 예제

```python
def add(a = 0) -> int:
    return a + 1
```

다음과 같이 고칩니다.

```python
def add(a=0) -> int:
    return a + 1
```

[pep 8]: https://peps.python.org/pep-0008/#whitespace-in-expressions-and-statements
