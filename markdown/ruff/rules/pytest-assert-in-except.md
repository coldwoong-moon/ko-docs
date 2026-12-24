<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-assert-in-except/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-assert-in-except (PT017)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-assert-in-except%27%20OR%20PT017)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fassertion.rs#L131" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`except` 절에 있는 `assert` 문을 검사합니다.

## 왜 나쁜가요?

예외를 테스트할 때는 `except` 절의 `assert` 문 대신 더 명시적이고 관용적인 `pytest.raises()`를 사용해야 합니다. 또한 `assert` 문과 달리 `pytest.raises()`는 예외가 발생하지 *않으면* 실패합니다.

## 예제

```python
def test_foo():
    try:
        1 / 0
    except ZeroDivisionError as e:
        assert e.args
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.raises(ZeroDivisionError) as exc_info:
        1 / 0
    assert exc_info.value.args
```

또는 pytest 8.4.0 이상에서는 다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.raises(ZeroDivisionError, check=lambda e: e.args):
        1 / 0
```

## 참고 자료

- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)
