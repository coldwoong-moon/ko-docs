<!-- 원문: https://docs.astral.sh/ruff/rules/eval/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# eval (S307)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.258">v0.0.258</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27eval%27%20OR%20S307)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_bandit%2Frules%2Fsuspicious_function_call.rs#L338" target="_blank">소스 보기</a>
</small>

**[flake8-bandit](../rules.md#flake8-bandit-s)** 린터에서 가져온 규칙입니다.

## 하는 일

내장 함수 `eval()`의 사용을 검사합니다.

## 왜 나쁜가요?

`eval()` 함수는 임의 코드 실행을 가능하게 하므로 안전하지 않습니다.

문자열에서 표현식을 평가해야 한다면 대신 `ast.literal_eval()`을 사용하는 것을 고려하세요. 이 함수는 표현식이 유효한 Python 리터럴이 아니면 예외를 발생시킵니다.

[미리 보기][preview]에서 이 규칙은 `eval`에 대한 참조도 표시합니다.

## 예제

```python
x = eval(input("Enter a number: "))
```

다음과 같이 고칩니다.

```python
from ast import literal_eval

x = literal_eval(input("Enter a number: "))
```

## 참고 자료

- [Python 문서: `eval`](https://docs.python.org/3/library/functions.html#eval)
- [Python 문서: `literal_eval`](https://docs.python.org/3/library/ast.html#ast.literal_eval)
- [Ned Batchelder의 _eval은 정말로 위험합니다_](https://nedbatchelder.com/blog/201206/eval_really_is_dangerous.html)

[preview]: https://docs.astral.sh/ruff/preview/
