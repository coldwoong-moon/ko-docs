<!-- 원문: https://docs.astral.sh/ruff/rules/multiple-statements-on-one-line-semicolon/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# multiple-statements-on-one-line-semicolon (E702)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.245">v0.0.245</a>에서 추가 ·
분류: [formatting](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27multiple-statements-on-one-line-semicolon%27%20OR%20E702)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fpycodestyle%2Frules%2Fcompound_statements.rs#L63" target="_blank">소스 보기</a>
</small>

**[pycodestyle](../rules.md#pycodestyle-e-w)** 린터에서 가져온 규칙입니다.

## 하는 일

한 줄에 있는 여러 줄 문을 검사합니다.

## 왜 나쁜가요?

[PEP 8]에 따르면 여러 절로 된 문을 같은 줄에 포함하는 것은 권장되지 않습니다.

## 예제

```python
do_one(); do_two(); do_three()
```

다음과 같이 고칩니다.

```python
do_one()
do_two()
do_three()
```

[pep 8]: https://peps.python.org/pep-0008/#other-recommendations
