<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-erroneous-use-fixtures-on-fixture/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-erroneous-use-fixtures-on-fixture (PT025)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-erroneous-use-fixtures-on-fixture%27%20OR%20PT025)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L607" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`pytest` 픽스처에 적용된 `pytest.mark.usefixtures` 데코레이터를 검사합니다.

## 왜 나쁜가요?

`pytest.mark.usefixtures` 데코레이터는 `pytest` 픽스처에 아무 효과가 없습니다.

## 예제

```python
import pytest


@pytest.fixture()
def a():
    pass


@pytest.mark.usefixtures("a")
@pytest.fixture()
def b(a):
    pass
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def a():
    pass


@pytest.fixture()
def b(a):
    pass
```

## 참고 자료

- [`pytest` 문서: `pytest.mark.usefixtures`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-usefixtures)
