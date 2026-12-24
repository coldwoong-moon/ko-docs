<!-- 원문: https://docs.astral.sh/ruff/rules/too-many-newlines-at-end-of-file/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# too-many-newlines-at-end-of-file (W391)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.3">v0.3.3</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27too-many-newlines-at-end-of-file%27%20OR%20W391)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Ftoo_many_newlines_at_end_of_file.rs#L31" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

끝에 빈 줄이 여러 개 있는 파일을 검사합니다.

노트북의 경우 이 검사는 각 셀에 개별적으로 적용됩니다.

## 왜 나쁜가요?

파일 끝의 빈 줄은 불필요합니다.

하지만 파일의 마지막 줄은 줄바꿈으로 끝나야 합니다.

## 예제

```python
spam(1)\n\n\n
```

다음과 같이 고칩니다.

```python
spam(1)\n
```
