<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-unnecessary-asyncio-mark-on-fixture/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-unnecessary-asyncio-mark-on-fixture (PT024)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-unnecessary-asyncio-mark-on-fixture%27%20OR%20PT024)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L651" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

픽스처에 적용된 불필요한 `@pytest.mark.asyncio` 데코레이터를 검사합니다.

## 왜 나쁜가요?

`pytest.mark.asyncio`는 픽스처에 필요하지 않습니다.

## 예제

```python
import pytest


@pytest.mark.asyncio()
@pytest.fixture()
async def my_fixture():
    return 0
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
async def my_fixture():
    return 0
```

## 참고 자료

- [PyPI: `pytest-asyncio`](https://pypi.org/project/pytest-asyncio/)
