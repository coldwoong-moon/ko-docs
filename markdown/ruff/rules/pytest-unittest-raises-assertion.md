<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-unittest-raises-assertion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-unittest-raises-assertion (PT027)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-unittest-raises-assertion%27%20OR%20PT027)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fassertion.rs#L373" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`unittest` 모듈의 예외 관련 단언 메서드 사용을 검사합니다.

## 왜 나쁜가요?

`pytest`가 권장하는 단언 스타일을 강제하기 위해, `assertRaises`와 같은 `unittest`의 예외 관련 단언 메서드보다 `pytest.raises`를 사용하는 것이 좋습니다.

## 예제

```python
import unittest


class TestFoo(unittest.TestCase):
    def test_foo(self):
        with self.assertRaises(ValueError):
            raise ValueError("foo")
```

다음과 같이 고칩니다.

```python
import unittest
import pytest


class TestFoo(unittest.TestCase):
    def test_foo(self):
        with pytest.raises(ValueError):
            raise ValueError("foo")
```

## 참고 자료

- [`pytest` 문서: 예상 예외에 대한 단언](https://docs.pytest.org/en/latest/how-to/assert.html#assertions-about-expected-exceptions)
