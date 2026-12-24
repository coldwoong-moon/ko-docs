<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-assert-always-false/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-assert-always-false (PT015)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-assert-always-false%27%20OR%20PT015)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fassertion.rs#L173" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

검사 표현식이 거짓으로 평가되는 값인 `assert` 문을 검사합니다.

## 왜 나쁜가요?

`pytest.fail`은 `assert falsy_value`보다 의도를 더 명확하게 전달합니다.

## 예제

```python
def test_foo():
    if some_condition:
        assert False, "some_condition was True"
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    if some_condition:
        pytest.fail("some_condition was True")
    ...
```

## 참고 자료

- [`pytest` 문서: `pytest.fail`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-fail)
