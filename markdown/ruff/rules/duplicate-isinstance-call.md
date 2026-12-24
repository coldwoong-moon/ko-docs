<!-- 원문: https://docs.astral.sh/ruff/rules/duplicate-isinstance-call/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# duplicate-isinstance-call (SIM101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.212">v0.0.212</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27duplicate-isinstance-call%27%20OR%20SIM101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_bool_op.rs#L47" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

같은 대상에 대한 여러 `isinstance` 호출을 검사합니다.

## 왜 나쁜가요?

내장 함수 `isinstance`의 두 번째 인수는 타입과 클래스의 튜플을 받으므로, 객체가 여러 타입이나 클래스 중 하나의 인스턴스인지 확인하기 위해 여러 `isinstance` 호출을 사용할 필요가 없습니다.

단일 `isinstance` 호출을 사용하면 더 간결한 코드와 더 명확한 의도로 같은 동작을 구현할 수 있습니다.

## 예제

```python
if isinstance(obj, int) or isinstance(obj, float):
    pass
```

다음과 같이 고칩니다.

```python
if isinstance(obj, (int, float)):
    pass
```

## 참고 자료

- [Python 문서: `isinstance`](https://docs.python.org/3/library/functions.html#isinstance)
