<!-- 원문: https://docs.astral.sh/ruff/rules/useless-semicolon/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# useless-semicolon (E703)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27useless-semicolon%27%20OR%20E703)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fcompound_statements.rs#L89" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

불필요한 세미콜론으로 끝나는 문을 검사합니다.

## 왜 나쁜가요?

후행 세미콜론은 불필요하며 제거해야 합니다.

## 예제

```python
do_four();  # useless semicolon
```

다음과 같이 고칩니다.

```python
do_four()
```
