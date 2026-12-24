<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-unittest-assertion/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-unittest-assertion (PT009)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-unittest-assertion%27%20OR%20PT009)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fassertion.rs#L213" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`unittest` 모듈의 단언 메서드 사용을 검사합니다.

## 왜 나쁜가요?

`pytest`의 단언 재작성을 활용하려면 `unittest`의 단언 메서드보다 일반 `assert` 문을 사용하는 것이 좋습니다.

## 예제

```python
import unittest


class TestFoo(unittest.TestCase):
    def test_foo(self):
        self.assertEqual(a, b)
```

다음과 같이 고칩니다.

```python
import unittest


class TestFoo(unittest.TestCase):
    def test_foo(self):
        assert a == b
```

## 참고 자료

- [`pytest` 문서: 단언 인트로스펙션 세부 정보](https://docs.pytest.org/en/7.1.x/how-to/assert.html#assertion-introspection-details)
