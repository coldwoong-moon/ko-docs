<!-- 원문: https://docs.astral.sh/ruff/rules/f-string-docstring/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# f-string-docstring (B021)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27f-string-docstring%27%20OR%20B021)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Ff_string_docstring.rs#L34" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

f-문자열로 작성된 독스트링을 검사합니다.

## 왜 나쁜가요?

Python은 f-문자열을 독스트링이 아니라 결합된 문자열로 해석합니다. 따라서 이 "독스트링"은 `__doc__` 어트리뷰트로 접근할 수 없으며 자동화된 문서화 도구도 인식하지 못합니다.

## 예제

```python
def foo():
    f"""Not a docstring."""
```

다음과 같이 고칩니다.

```python
def foo():
    """A docstring."""
```

## 참고 자료

- [PEP 257 – 독스트링 규약](https://peps.python.org/pep-0257/)
- [Python 문서: 포맷 문자열 리터럴](https://docs.python.org/3/reference/lexical_analysis.html#f-strings)
