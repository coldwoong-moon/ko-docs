<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-raises-without-exception/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-raises-without-exception (PT010)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-raises-without-exception%27%20OR%20PT010)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fraises.rs#L166" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

예상 예외가 없는 `pytest.raises` 호출을 검사합니다.

## 왜 나쁜가요?

`pytest.raises`는 첫 번째 인수로 예상 예외를 받을 것으로 기대합니다. 이를 생략하면 `pytest.raises` 호출이 런타임에 실패합니다. 이 규칙은 예상 예외가 없더라도 `match` 및/또는 `check` 키워드 인수가 있는 호출은 허용하며, 이런 호출도 pytest 버전 8.4.0부터 유효합니다.

## 예제

```python
import pytest


def test_foo():
    with pytest.raises():
        do_something()
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.raises(SomeException):
        do_something()
```

## 참고 자료

- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)
