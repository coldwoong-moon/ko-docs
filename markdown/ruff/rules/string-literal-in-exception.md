<!-- 원문: https://docs.astral.sh/ruff/rules/string-literal-in-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# string-literal-in-exception (EM101)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.183">v0.0.183</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27string-literal-in-exception%27%20OR%20EM101)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_errmsg%2Frules%2Fstring_in_exception.rs#L57" target="_blank">소스 보기</a>
</small>

**[flake8-errmsg](../rules.md#flake8-errmsg-em)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

예외 생성자에서 문자열 리터럴을 사용하는지 검사합니다.

## 왜 나쁜가요?

Python은 기본 트레이스백에 `raise`를 포함합니다(Rich와 IPython 같은 포매터도 마찬가지입니다).

문자열 리터럴을 사용하면 오류 메시지가 트레이스백에 중복되어 트레이스백을 읽기 어려워질 수 있습니다.

## 예제

다음 코드가 있다고 합시다.

```python
raise RuntimeError("'Some value' is incorrect")
```

Python은 다음과 같은 트레이스백을 생성합니다.

```console
Traceback (most recent call last):
  File "tmp.py", line 2, in <module>
    raise RuntimeError("'Some value' is incorrect")
RuntimeError: 'Some value' is incorrect
```

대신 문자열을 변수에 할당하세요.

```python
msg = "'Some value' is incorrect"
raise RuntimeError(msg)
```

그러면 다음과 같은 트레이스백이 생성됩니다.

```console
Traceback (most recent call last):
  File "tmp.py", line 3, in <module>
    raise RuntimeError(msg)
RuntimeError: 'Some value' is incorrect
```

## 옵션

- [`lint.flake8-errmsg.max-string-length`][lint.flake8-errmsg.max-string-length]

[lint.flake8-errmsg.max-string-length]: ../settings.md#lint_flake8-errmsg_max-string-length
