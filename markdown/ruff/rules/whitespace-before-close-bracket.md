<!-- 원문: https://docs.astral.sh/ruff/rules/whitespace-before-close-bracket/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# whitespace-before-close-bracket (E202)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27whitespace-before-close-bracket%27%20OR%20E202)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fextraneous_whitespace.rs#L74" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

")", "\]", "}" 앞에 불필요한 공백을 사용하는지 검사합니다.

## 왜 나쁜가요?

[PEP 8]에서는 다음과 같은 경우에 공백을 생략하도록 권장합니다.

- "소괄호, 대괄호, 중괄호의 바로 안쪽."
- "쉼표, 세미콜론, 콜론의 바로 앞."

## 예제

```python
spam(ham[1], {eggs: 2} )
spam(ham[1 ], {eggs: 2})
spam(ham[1], {eggs: 2 })
```

다음과 같이 고칩니다.

```python
spam(ham[1], {eggs: 2})
```

[pep 8]: https://peps.python.org/pep-0008/#pet-peeves
