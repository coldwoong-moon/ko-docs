<!-- 원문: https://docs.astral.sh/ruff/rules/unexpected-indentation/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unexpected-indentation (E113)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unexpected-indentation%27%20OR%20E113)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Findentation.rs#L180" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

예상하지 못한 들여쓰기를 검사합니다.

## 왜 나쁜가요?

코드 블록 밖의 들여쓰기는 유효한 Python 문법이 아닙니다.

## 예제

```python
a = 1
    b = 2
```

다음과 같이 고칩니다.

```python
a = 1
b = 2
```
