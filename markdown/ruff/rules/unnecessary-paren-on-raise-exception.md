<!-- 원문: https://docs.astral.sh/ruff/rules/unnecessary-paren-on-raise-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# unnecessary-paren-on-raise-exception (RSE102)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.239">v0.0.239</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27unnecessary-paren-on-raise-exception%27%20OR%20RSE102)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_raise%2Frules%2Funnecessary_paren_on_raise_exception.rs#L46" target="_blank">소스 보기</a>
</small>

**[flake8-raise](../rules.md#flake8-raise-rse)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

발생시키는 예외에 붙은 불필요한 괄호를 검사합니다.

## 왜 나쁜가요?

`raise` 문은 예외 인스턴스나 예외 클래스(이 경우 암시적으로 인스턴스화됨)를 받으므로, 인수 없이 예외를 발생시킬 때는 괄호가 필요하지 않습니다.

괄호를 제거하면 코드가 더 간결해집니다.

## 알려진 문제

괄호는 예외가 함수 호출이 아니라 클래스인 경우에만 생략할 수 있습니다. 이 규칙이 둘을 항상 구별할 수 있는 것은 아닙니다.

예를 들어 다른 모듈에서 `module.get_exception` 함수를 임포트하고 `module.get_exception`이 예외 객체를 반환하는 경우, 이 규칙은 `raise module.get_exception()`의 괄호를 불필요한 것으로 잘못 표시합니다.

## 예제

```python
raise TypeError()
```

다음과 같이 고칩니다.

```python
raise TypeError
```

## 수정 안전성

괄호를 제거할 때 주석도 제거되거나 표현식이 클래스인지 함수 호출인지 분명하지 않으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [Python 문서: `raise` 문](https://docs.python.org/3/reference/simple_stmts.html#the-raise-statement)
