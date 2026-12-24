<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-raises-too-broad/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-raises-too-broad (PT011)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-raises-too-broad%27%20OR%20PT011)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fraises.rs#L117" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`match` 또는 `check` 매개변수가 없는 `pytest.raises` 호출을 검사합니다.

## 왜 나쁜가요?

`pytest.raises(Error)`는 모든 `Error`를 잡으므로 테스트 대상 코드와 관련 없는 오류까지 잡을 수 있습니다. 이를 피하려면 (예외 메시지를 제한하는) `match` 매개변수나 (예외 자체를 제한하는) `check` 매개변수를 사용하여 `pytest.raises`를 호출해야 합니다. `match` 또는 `check` 매개변수가 필요한 예외 이름은 [`lint.flake8-pytest-style.raises-require-match-for`][lint.flake8-pytest-style.raises-require-match-for] 및 [`lint.flake8-pytest-style.raises-extend-require-match-for`][lint.flake8-pytest-style.raises-extend-require-match-for] 설정으로 구성할 수 있습니다.

## 예제

```python
import pytest


def test_foo():
    with pytest.raises(ValueError):
        ...

    # empty string is also an error
    with pytest.raises(ValueError, match=""):
        ...
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.raises(ValueError, match="expected message"):
        ...
```

또는 pytest 8.4.0 이상에서는 다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.raises(OSError, check=lambda e: e.errno == 42):
        ...
```

## 옵션

- [`lint.flake8-pytest-style.raises-require-match-for`][lint.flake8-pytest-style.raises-require-match-for]
- [`lint.flake8-pytest-style.raises-extend-require-match-for`][lint.flake8-pytest-style.raises-extend-require-match-for]

## 참고 자료

- [`pytest` 문서: `pytest.raises`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-raises)

[lint.flake8-pytest-style.raises-extend-require-match-for]: ../settings.md#lint_flake8-pytest-style_raises-extend-require-match-for
[lint.flake8-pytest-style.raises-require-match-for]: ../settings.md#lint_flake8-pytest-style_raises-require-match-for
