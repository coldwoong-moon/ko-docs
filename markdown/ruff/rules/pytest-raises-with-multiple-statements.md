<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-raises-with-multiple-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-raises-with-multiple-statements (PT012)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-raises-with-multiple-statements%27%20OR%20PT012)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fraises.rs#L54" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

여러 문이 포함된 `pytest.raises` 컨텍스트 관리자를 검사합니다.

이 규칙은 이터레이터의 동작을 테스트할 수 있도록 `pytest.raises` 본문에 본문이 빈(예: `pass` 또는 `...` 문) `for` 루프를 포함하는 것을 허용합니다.

## 왜 나쁜가요?

`pytest.raises`를 컨텍스트 관리자로 사용하면서 여러 문을 포함하면, 실제로는 실패해야 할 테스트가 통과할 수 있습니다.

`pytest.raises` 컨텍스트 관리자에는 예상 예외를 발생시키는 단순한 문 하나만 포함해야 합니다.

## 예제

```python
import pytest


def test_foo():
    with pytest.raises(MyError):
        setup()
        func_to_test()  # not executed if `setup()` raises `MyError`
        assert foo()  # not executed
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    setup()
    with pytest.raises(MyError):
        func_to_test()
    assert foo()
```

## 참고 자료

- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)
