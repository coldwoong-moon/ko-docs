<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-useless-yield-fixture/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-useless-yield-fixture (PT022)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-useless-yield-fixture%27%20OR%20PT022)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L549" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`pytest` 픽스처에서 불필요한 `yield` 표현식을 검사합니다.

## 왜 나쁜가요?

`pytest` 픽스처에서 `yield` 표현식은 테스트 함수의 실행이 끝난 뒤 픽스처를 정리하는 해체(teardown) 코드가 포함된 픽스처에만 사용해야 합니다.

## 예제

```python
import pytest


@pytest.fixture()
def my_fixture():
    resource = acquire_resource()
    yield resource
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def my_fixture_with_teardown():
    resource = acquire_resource()
    yield resource
    resource.release()


@pytest.fixture()
def my_fixture_without_teardown():
    resource = acquire_resource()
    return resource
```

## 수정 안전성

이 규칙의 수정은 항상 안전하지 않은 것으로 표시됩니다. `yield`를 제거하면 값이 가비지 컬렉션될 때처럼 암시적 정리에 의존하는 코드의 동작이 바뀔 수 있기 때문입니다.

## 참고 자료

- [`pytest` 문서: Teardown/Cleanup](https://docs.pytest.org/en/latest/how-to/fixtures.html#teardown-cleanup-aka-fixture-finalization)
