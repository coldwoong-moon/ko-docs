<!-- 원문: https://docs.astral.sh/ruff/rules/raise-without-from-inside-except/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# raise-without-from-inside-except (B904)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.138">v0.0.138</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27raise-without-from-inside-except%27%20OR%20B904)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bugbear%2Frules%2Fraise_without_from_inside_except.rs#L52" target="_blank">소스 보기</a>
</small>

**[flake8-bugbear](../rules.md#flake8-bugbear-b)** 린터에서 가져온 규칙입니다.

## 하는 일

예외 처리기 안에서 `from` 절이 없는 `raise` 문을 검사합니다.

## 왜 나쁜가요?

Python에서 `raise`는 현재 예외의 원인이 된 예외를 지정하거나 지정하지 않고 사용할 수 있습니다. 이를 예외 연쇄(exception chaining)라고 합니다. 스택 트레이스를 출력할 때 연쇄된 예외는 근본 원인까지 추적하기 쉬운 방식으로 표시됩니다.

`except` 절 안에서 새 예외를 발생시킬 때는 `from` 절을 포함하여 예외의 원인을 명시적으로 설정하는 것이 좋습니다. 이 절이 없으면 Python이 현재 예외로부터 암시적으로 연쇄하지만(`__context__`를 설정), `__cause__` 어트리뷰트는 설정되지 않으므로 디버깅이 조금 더 어려워질 수 있습니다.

## 예제

```python
try:
    ...
except FileNotFoundError:
    if ...:
        raise RuntimeError("...")
    else:
        raise UserWarning("...")
```

다음과 같이 고칩니다.

```python
try:
    ...
except FileNotFoundError as exc:
    if ...:
        raise RuntimeError("...") from None
    else:
        raise UserWarning("...") from exc
```

## 참고 자료

- [Python 문서: `raise` 문](https://docs.python.org/3/reference/simple_stmts.html#the-raise-statement)
