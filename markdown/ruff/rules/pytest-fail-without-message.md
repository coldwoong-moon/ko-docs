<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fail-without-message/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fail-without-message (PT016)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fail-without-message%27%20OR%20PT016)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffail.rs#L50" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

메시지가 없는 `pytest.fail` 호출을 검사합니다.

## 왜 나쁜가요?

메시지가 없는 `pytest.fail` 호출은 테스트 실패를 이해하고 디버깅하기 어렵게 만듭니다.

## 예제

```python
import pytest


def test_foo():
    pytest.fail()


def test_bar():
    pytest.fail("")


def test_baz():
    pytest.fail(reason="")
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    pytest.fail("...")


def test_bar():
    pytest.fail(reason="...")
```

## 참고 자료

- [`pytest` 문서: `pytest.fail`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-fail)
