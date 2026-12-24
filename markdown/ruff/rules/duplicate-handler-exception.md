<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-handler-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-handler-exception (B014)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.67">v0.0.67</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-handler-exception%27%20OR%20B014)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fduplicate_exceptions.rs#L94" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

중복된 예외를 잡는 예외 핸들러를 검사합니다.

## 왜 나쁜가요?

같은 핸들러에 같은 예외를 여러 번 포함하는 것은 불필요합니다. 첫 번째 예외가 해당 예외를 잡으므로 두 번째 예외에는 도달할 수 없기 때문입니다. 예외 계층 구조에도 마찬가지입니다. 부모 예외(`Exception` 등)의 핸들러는 자식 예외(`ValueError` 등)도 잡기 때문입니다.

## 예제

```python
try:
    ...
except (ValueError, ValueError):
    ...
```

다음과 같이 고칩니다.

```python
try:
    ...
except ValueError:
    ...
```

## 참고 자료

- [Python 문서: `except` 절](https://docs.python.org/3/reference/compound_stmts.html#except-clause)
- [Python 문서: 예외 계층 구조](https://docs.python.org/3/library/exceptions.html#exception-hierarchy)
