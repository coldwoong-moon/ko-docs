<!-- 원문: https://docs.astral.sh/ruff/rules/no-indented-block-comment/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# no-indented-block-comment (E115)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27no-indented-block-comment%27%20OR%20E115)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Findentation.rs#L150" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

코드 블록에서 들여쓰기가 없는 주석을 검사합니다.

## 왜 나쁜가요?

들여쓴 블록 안의 주석은 그 블록의 일부임을 나타내기 위해 주석 자체도 들여써야 합니다.

## 예제

```python
for item in items:
# Hi
    pass
```

다음과 같이 고칩니다.

```python
for item in items:
    # Hi
    pass
```
