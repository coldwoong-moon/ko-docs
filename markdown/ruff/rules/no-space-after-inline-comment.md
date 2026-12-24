<!-- 원문: https://docs.astral.sh/ruff/rules/no-space-after-inline-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# no-space-after-inline-comment (E262)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27no-space-after-inline-comment%27%20OR%20E262)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fwhitespace_before_comment.rs#L71" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

인라인 주석 뒤에 공백 한 칸을 사용했는지 검사합니다.

## 왜 나쁜가요?

인라인 주석은 문과 같은 줄에 있는 주석입니다.

[PEP 8]에 따르면 인라인 주석은 #과 공백 한 칸으로 시작해야 합니다.

## 예제

```python
x = x + 1  #Increment x
x = x + 1  #  Increment x
x = x + 1  # \xa0Increment x
```

다음과 같이 고칩니다.

```python
x = x + 1  # Increment x
x = x + 1    # Increment x
```

[pep 8]: https://peps.python.org/pep-0008/#comments
