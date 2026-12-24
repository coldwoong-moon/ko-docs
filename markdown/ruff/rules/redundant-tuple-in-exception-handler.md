<!-- 원문: https://docs.astral.sh/ruff/rules/redundant-tuple-in-exception-handler/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# redundant-tuple-in-exception-handler (B013)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.89">v0.0.89</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27redundant-tuple-in-exception-handler%27%20OR%20B013)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fredundant_tuple_in_exception_handler.rs#L43" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

예외 처리기에서 요소가 하나뿐인 튜플(예: `except (ValueError,):`)을 검사합니다.

참고: 별표 표현식으로 이루어진 단일 요소 튜플은 허용됩니다.

## 왜 나쁜가요?

요소가 하나뿐인 튜플은 단일 값으로 더 간결하고 관용적으로 표현할 수 있습니다.

## 예제

```python
try:
    ...
except (ValueError,):
    ...
```

다음과 같이 고칩니다.

```python
try:
    ...
except ValueError:
    ...
```

## 수정 안전성

예외 핸들러에 주석이 포함되어 있지 않으면 이 규칙의 수정은 안전한 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `except` 절](https://docs.python.org/3/reference/compound_stmts.html#except-clause)
