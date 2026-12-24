<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-leading-hashes-for-block-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-leading-hashes-for-block-comment (E266)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-leading-hashes-for-block-comment%27%20OR%20E266)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fwhitespace_before_comment.rs#L156" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

여러 개의 `#` 문자로 시작하는 블록 주석을 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 "블록 주석은 일반적으로 완전한 문장으로 이루어진 하나 이상의 단락으로 구성되며, 각 문장은 마침표로 끝납니다."

블록 주석의 각 줄은 `#`과 그 뒤의 공백 한 칸으로 시작해야 합니다.

셔뱅(파일 맨 위에 있는 `#!`로 시작하는 줄)은 이 규칙에서 제외됩니다.

## 예제

```python
### Block comment
```

다음과 같이 고칩니다.

```python
# Block comment
```

한편 이 규칙은 다음과 같이 `#` 문자로만 이루어진 주석을 예외로 합니다.

```python
##############
# Block header
##############
```

[pep 8]: https://peps.python.org/pep-0008/#comments
