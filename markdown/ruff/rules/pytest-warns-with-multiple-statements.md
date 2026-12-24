<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-warns-with-multiple-statements/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-warns-with-multiple-statements (PT031)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-warns-with-multiple-statements%27%20OR%20PT031)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fwarns.rs#L55" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

여러 문이 들어 있는 `pytest.warns` 컨텍스트 관리자를 검사합니다.

이 규칙은 이터레이터 동작을 테스트할 수 있도록 `pytest.warns` 본문에 빈 본문(예: `pass` 또는 `...` 문)을 가진 `for` 루프가 들어가는 것을 허용합니다.

## 왜 나쁜가요?

`pytest.warns`를 컨텍스트 관리자로 사용하면서 여러 문을 넣으면, 실패해야 할 테스트가 통과할 수 있습니다.

`pytest.warns` 컨텍스트 관리자에는 예상되는 경고를 일으키는 단순문 하나만 있어야 합니다.

## 예제

```python
import pytest


def test_foo_warns():
    with pytest.warns(Warning):
        setup()  # False negative if setup triggers a warning but foo does not.
        foo()
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo_warns():
    setup()
    with pytest.warns(Warning):
        foo()
```

## 참고 자료

- [`pytest` 문서: `pytest.warns`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-warns)
