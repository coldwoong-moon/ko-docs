<!-- 원문: https://docs.astral.sh/ruff/rules/whitespace-before-open-bracket/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# whitespace-before-open-bracket (E211)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27whitespace-before-open-bracket%27%20OR%20E211)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fwhitespace_before_open_bracket.rs#L29" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

여는 소괄호나 대괄호 바로 앞의 불필요한 공백을 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 여는 소괄호와 대괄호 앞에는 공백이 없어야 합니다.

## 예제

```python
spam (1)
```

다음과 같이 고칩니다.

```python
spam(1)
```

[pep 8]: https://peps.python.org/pep-0008/#pet-peeves
