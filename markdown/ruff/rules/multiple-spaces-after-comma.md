<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-spaces-after-comma/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-spaces-after-comma (E241)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.281">v0.0.281</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-spaces-after-comma%27%20OR%20E241)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fspace_around_operator.rs#L190" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

쉼표 뒤의 불필요한 공백을 검사합니다.

## 왜 나쁜가요?

일관성은 좋은 것입니다. 이 규칙은 프로젝트 전체에서 서식 스타일을 일관되게 유지하는 데 도움이 됩니다.

## 예제

```python
a = 4,    5
```

다음과 같이 고칩니다.

```python
a = 4, 5
```
