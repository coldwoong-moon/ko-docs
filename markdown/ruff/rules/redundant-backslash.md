<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-backslash/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-backslash (E502)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.3.3">v0.3.3</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-backslash%27%20OR%20E502)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fredundant_backslash.rs#L33" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

괄호 사이의 중복된 백슬래시를 검사합니다.

## 왜 나쁜가요?

괄호 사이에서는 백슬래시를 사용한 명시적 줄 결합이 불필요합니다.

## 예제

```python
x = (2 + \
    2)
```

다음과 같이 고칩니다.

```python
x = (2 +
    2)
```
