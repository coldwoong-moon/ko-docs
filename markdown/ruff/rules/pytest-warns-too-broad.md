<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-warns-too-broad/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-warns-too-broad (PT030)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/0.12.0">0.12.0</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-warns-too-broad%27%20OR%20PT030)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fwarns.rs#L107" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`match` 매개변수가 없는 `pytest.warns` 호출을 검사합니다.

## 왜 나쁜가요?

`pytest.warns(Warning)`은 모든 `Warning`을 잡으므로 테스트 대상 코드와 무관한 경고까지 잡을 수 있습니다. 이를 피하려면 `pytest.warns`를 `match` 매개변수와 함께 호출해야 합니다. `match` 매개변수가 필요한 경고 이름은 [`lint.flake8-pytest-style.warns-require-match-for`][lint.flake8-pytest-style.warns-require-match-for] 및 [`lint.flake8-pytest-style.warns-extend-require-match-for`][lint.flake8-pytest-style.warns-extend-require-match-for] 설정으로 구성할 수 있습니다.

## 예제

```python
import pytest


def test_foo():
    with pytest.warns(Warning):
        ...

    # empty string is also an error
    with pytest.warns(Warning, match=""):
        ...
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.warns(Warning, match="expected message"):
        ...
```

## 옵션

- [`lint.flake8-pytest-style.warns-require-match-for`][lint.flake8-pytest-style.warns-require-match-for]
- [`lint.flake8-pytest-style.warns-extend-require-match-for`][lint.flake8-pytest-style.warns-extend-require-match-for]

## 참고 자료

- [`pytest` 문서: `pytest.warns`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-warns)

[lint.flake8-pytest-style.warns-extend-require-match-for]: ../settings.md#lint_flake8-pytest-style_warns-extend-require-match-for
[lint.flake8-pytest-style.warns-require-match-for]: ../settings.md#lint_flake8-pytest-style_warns-require-match-for
