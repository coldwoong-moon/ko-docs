<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-deprecated-yield-fixture/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-deprecated-yield-fixture (PT020)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [suspicious](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-deprecated-yield-fixture%27%20OR%20PT020)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L429" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`pytest.yield_fixture`의 사용을 검사합니다.

## 왜 나쁜가요?

`pytest.fixture`가 pytest 3.0부터 `yield`를 지원하면서 `pytest.yield_fixture`는 단순한 별칭으로 남게 되었습니다. 이 별칭은 pytest 6.2부터 사용 중단되었고, 현재는 `PytestRemovedIn10Warning`을 발생시키며, pytest 10에서 제거될 예정입니다.

둘은 같은 함수이므로 `pytest.fixture`로 전환하는 것은 다른 영향이 없는 단순한 이름 변경입니다.

## 예제

```python
import pytest


@pytest.yield_fixture()
def my_fixture():
    obj = SomeClass()
    yield obj
    obj.cleanup()
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def my_fixture():
    obj = SomeClass()
    yield obj
    obj.cleanup()
```

## 수정 안전성

이 규칙의 수정은 데코레이터에 수정으로 제거될 주석이 포함된 경우를 제외하고 안전한 것으로 표시됩니다. `pytest.yield_fixture`와 `pytest.fixture`는 같은 함수이며, 동작상의 유일한 차이는 `pytest.yield_fixture`가 내보내는 사용 중단 경고입니다.

## 참고 자료

- [`pytest` 문서: `yield_fixture` 함수/데코레이터](https://docs.pytest.org/en/stable/deprecations.html#the-yield-fixture-function-decorator)
