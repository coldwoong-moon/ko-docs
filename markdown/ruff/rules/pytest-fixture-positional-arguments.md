<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fixture-positional-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fixture-positional-arguments (PT002)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fixture-positional-arguments%27%20OR%20PT002)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L136" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

위치 인수를 사용하는 `pytest.fixture` 호출을 검사합니다.

## 왜 나쁜가요?

명확성과 일관성을 위해 픽스처 구성을 지정할 때는 키워드 인수를 사용하세요.

## 예제

```python
import pytest


@pytest.fixture("module")
def my_fixture(): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture(scope="module")
def my_fixture(): ...
```

## 참고 자료

- [`pytest` 문서: `@pytest.fixture` 함수](https://docs.pytest.org/en/latest/reference/reference.html#pytest-fixture)
