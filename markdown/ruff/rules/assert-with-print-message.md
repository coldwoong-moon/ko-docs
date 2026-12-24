<!-- 원문: https://docs.astral.sh/ruff/rules/assert-with-print-message/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# assert-with-print-message (RUF030)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27assert-with-print-message%27%20OR%20RUF030)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fassert_with_print_message.rs#L41" target="_blank">소스 보기</a>
</small>

항상 자동으로 수정할 수 있습니다.

## 하는 일

`assert expression, print(message)`의 사용을 검사합니다.

## 왜 나쁜가요?

`assert x, y` 단언이 실패하면 Python 인터프리터는 `AssertionError`를 발생시키며, `y`를 평가한 값이 그 단언 오류의 내용으로 사용됩니다. 그러나 `print` 함수는 항상 `None`을 반환하므로 `print` 호출을 평가한 값은 항상 `None`입니다.

따라서 이 컨텍스트에서 `print` 호출을 사용하면 빈 `AssertionError(None)`이 발생하기 전에 메시지가 `stdout`에 출력됩니다. 대신 `print`를 제거하고 메시지를 두 번째 표현식으로 직접 전달하여 `stderr`가 잘 구성된 컨텍스트에서 메시지를 담을 수 있게 하세요.

## 예제

```python
assert False, print("This is a message")
```

다음과 같이 고칩니다.

```python
assert False, "This is a message"
```

## 수정 안전성

두 번째 표현식을 변경하면 다른 `AssertionError` 메시지가 발생하고 `stdout` 출력도 바뀌므로 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `assert`](https://docs.python.org/3/reference/simple_stmts.html#the-assert-statement)
