<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fixture-incorrect-parentheses-style/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fixture-incorrect-parentheses-style (PT001)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fixture-incorrect-parentheses-style%27%20OR%20PT001)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L84" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

[`lint.flake8-pytest-style.fixture-parentheses`][lint.flake8-pytest-style.fixture-parentheses] 설정에 따라, 인수가 없는 `@pytest.fixture()` 데코레이터에 괄호가 있거나 없는 것을 검사합니다.

## 왜 나쁜가요?

`@pytest.fixture()`가 인수를 받지 않으면 괄호는 선택 사항입니다.

이런 불필요한 괄호를 제거하든 *아니면* 모든 픽스처에 괄호를 요구하든 모두 괜찮지만, 일관성을 유지하는 것이 가장 좋습니다. 이 규칙은 공식 pytest 프로젝트의 문서와 일치하도록 기본적으로 불필요한 괄호를 제거합니다.

## 예제

```python
import pytest


@pytest.fixture()
def my_fixture(): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture
def my_fixture(): ...
```

## 수정 안전성

`pytest.fixture` 데코레이터에 주석이 있으면 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

예를 들어 다음과 같은 경우 수정이 안전하지 않은 것으로 표시됩니다.

```python
import pytest


@pytest.fixture(
    # comment
    # scope = "module"
)
def my_fixture(): ...
```

## 옵션

- [`lint.flake8-pytest-style.fixture-parentheses`][lint.flake8-pytest-style.fixture-parentheses]

## 참고 자료

- [`pytest` 문서: API 레퍼런스: 픽스처](https://docs.pytest.org/en/latest/reference/reference.html#fixtures-api)

[lint.flake8-pytest-style.fixture-parentheses]: ../settings.md#lint_flake8-pytest-style_fixture-parentheses
