<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fixture-parameter-without-value/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fixture-parameter-without-value (PT019)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fixture-parameter-without-value%27%20OR%20PT019)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L368" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`@pytest.mark.usefixtures`로 데코레이트해야 하는 `pytest` 테스트 함수를 검사합니다.

## 왜 나쁜가요?

`pytest`에서는 픽스처 주입을 사용하여 테스트 함수에서 픽스처를 활성화합니다.

픽스처는 테스트 함수에 매개변수로 전달하거나 `@pytest.mark.usefixtures` 데코레이터를 사용하여 주입할 수 있습니다.

테스트 함수가 픽스처의 활성화에 의존하지만 테스트 본문에서 픽스처를 사용하거나 다른 방식으로 그 반환값에 의존하지 않는다면, `@pytest.mark.usefixtures` 데코레이터를 사용하여 의존성을 명시적으로 나타내고 사용되지 않는 인수로 인한 혼란을 피하세요.

## 예제

```python
import pytest


@pytest.fixture
def _patch_something(): ...


def test_foo(_patch_something): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture
def _patch_something(): ...


@pytest.mark.usefixtures("_patch_something")
def test_foo(): ...
```

## 참고 자료

- [`pytest` 문서: `pytest.mark.usefixtures`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-usefixtures)
