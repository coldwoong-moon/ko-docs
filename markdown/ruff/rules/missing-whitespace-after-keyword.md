<!-- 원문: https://docs.astral.sh/ruff/rules/missing-whitespace-after-keyword/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# missing-whitespace-after-keyword (E275)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.269">v0.0.269</a>부터) ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27missing-whitespace-after-keyword%27%20OR%20E275)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Flogical_lines%2Fmissing_whitespace_after_keyword.rs#L30" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

키워드 뒤에 공백이 누락되었는지 검사합니다.

## 왜 나쁜가요?

키워드 뒤에 공백이 누락되면 코드를 읽기가 더 어려워집니다.

## 예제

```python
if(True):
    pass
```

다음과 같이 고칩니다.

```python
if (True):
    pass
```

## 참고 자료

- [Python 문서: 키워드](https://docs.python.org/3/reference/lexical_analysis.html#keywords)
