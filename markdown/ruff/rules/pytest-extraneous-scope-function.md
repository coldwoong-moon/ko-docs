<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-extraneous-scope-function/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-extraneous-scope-function (PT003)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [complexity](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-extraneous-scope-function%27%20OR%20PT003)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L178" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`scope="function"`을 사용하는 `pytest.fixture` 호출을 검사합니다.

## 왜 나쁜가요?

`scope="function"`은 기본값이므로 생략할 수 있습니다.

## 예제

```python
import pytest


@pytest.fixture(scope="function")
def my_fixture(): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def my_fixture(): ...
```

## 참고 자료

- [`pytest` 문서: `@pytest.fixture` 함수](https://docs.pytest.org/en/latest/reference/reference.html#pytest-fixture)
