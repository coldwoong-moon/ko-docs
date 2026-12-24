<!-- 원문: https://docs.astral.sh/ruff/rules/uncapitalized-environment-variables/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# uncapitalized-environment-variables (SIM112)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.218">v0.0.218</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27uncapitalized-environment-variables%27%20OR%20SIM112)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_simplify%2Frules%2Fast_expr.rs#L49" target="_blank">소스 보기</a>
</small>

**[flake8-simplify](../rules.md#flake8-simplify-sim)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

대문자로 쓰지 않은 환경 변수를 검사합니다.

## 왜 나쁜가요?

관례상 환경 변수는 대문자로 써야 합니다.

또한 `os.environ`은 플랫폼에 따라 다르게 동작합니다. Windows에서 `os.environ`은 환경 변수 이름을 자동으로 대문자로 변환합니다. 즉, 소문자 환경 변수(예: `foo=1`)를 정의하고 `os.environ`을 순회하면 Windows에서는 `FOO`가 나오지만 Linux와 macOS에서는 `foo`가 나옵니다. 환경 변수가 원래의 대소문자를 유지한다고 가정하는 크로스 플랫폼 코드에서는 미묘한 버그가 생길 수 있습니다.

## 예제

```python
import os

os.environ["foo"]
```

다음과 같이 고칩니다.

```python
import os

os.environ["FOO"]
```

## 수정 안전성

대부분의 Unix 계열 시스템처럼 변수 이름의 대소문자를 구분하는 환경에서는 환경 변수 이름을 자동으로 대문자로 바꾸면 프로그램의 동작이 달라질 수 있으므로 이 수정은 항상 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `os.environ`](https://docs.python.org/3/library/os.html#os.environ)
