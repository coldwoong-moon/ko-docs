<!-- 원문: https://docs.astral.sh/ruff/rules/exec/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# exec (S102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.116">v0.0.116</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27exec%27%20OR%20S102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fexec.rs#L25" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

내장 함수 `exec`의 사용을 검사합니다.

## 왜 나쁜가요?

`exec()` 함수는 임의 코드 실행을 허용하므로 안전하지 않습니다.

## 예제

```python
exec("print('Hello World')")
```

## 참고 자료

- [Python 문서: `exec`](https://docs.python.org/3/library/functions.html#exec)
- [Common Weakness Enumeration: CWE-78](https://cwe.mitre.org/data/definitions/78.html)
