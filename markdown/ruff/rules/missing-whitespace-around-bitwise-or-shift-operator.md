<!-- 원문: https://docs.astral.sh/ruff/rules/missing-whitespace-around-bitwise-or-shift-operator/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-whitespace-around-bitwise-or-shift-operator (E227)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-whitespace-around-bitwise-or-shift-operator%27%20OR%20E227)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fmissing_whitespace_around_operator.rs#L113" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

비트 연산자와 시프트 연산자 주위에 공백이 누락되었는지 검사합니다.

## 왜 나쁜가요?

[PEP 8]은 이항 연산자 양쪽에 공백을 한 칸보다 많이 사용하지 말고 항상 같은 양의 공백을 두도록 권장합니다.

일관성을 위해 이 규칙은 비트 연산자와 시프트 연산자(`<<`, `>>`, `&`, `|`, `^`)의 앞뒤에 공백 한 칸을 두도록 강제합니다.

([PEP 8]은 우선순위가 가장 낮은 연산자 주위에만 공백을 추가하는 것을 제안하면서도, 작성자가 "스스로 판단"하도록 한다는 점에 유의하세요.)

## 예제

```python
x = 128<<1
```

다음과 같이 고칩니다.

```python
x = 128 << 1
```

[pep 8]: https://peps.python.org/pep-0008/#other-recommendations
