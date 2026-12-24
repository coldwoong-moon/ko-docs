<!-- 원문: https://docs.astral.sh/ruff/rules/invalid-escape-sequence/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# invalid-escape-sequence (W605)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.85">v0.0.85</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27invalid-escape-sequence%27%20OR%20W605)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Finvalid_escape_sequence.rs#L44" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

유효하지 않은 이스케이프 시퀀스를 검사합니다.

## 왜 나쁜가요?

유효하지 않은 이스케이프 시퀀스는 Python 3.6에서 사용 중단되었습니다.

## 예제

```python
regex = "\.png$"
```

다음과 같이 고칩니다.

```python
regex = r"\.png$"
```

또는 문자열에 이미 유효한 이스케이프 시퀀스가 포함되어 있다면 다음과 같습니다.

```python
value = "new line\nand invalid escape \_ here"
```

다음과 같이 고칩니다.

```python
value = "new line\nand invalid escape \\_ here"
```

## 참고 자료

- [Python 문서: 문자열과 바이트열 리터럴](https://docs.python.org/3/reference/lexical_analysis.html#string-and-bytes-literals)
