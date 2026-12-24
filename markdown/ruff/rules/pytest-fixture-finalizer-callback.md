<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fixture-finalizer-callback/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fixture-finalizer-callback (PT021)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fixture-finalizer-callback%27%20OR%20PT021)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L495" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

## 하는 일

`pytest` 픽스처에서 불필요한 `request.addfinalizer` 사용을 검사합니다.

## 왜 나쁜가요?

`pytest`는 픽스처 코드에서 정리를 수행하는 두 가지 방법을 제공합니다. 첫 번째는 (`yield` 문을 통한) 순차적 방법이고, 두 번째는 (`request.addfinalizer`를 통한) 콜백 기반 방법입니다.

순차적 방법이 더 읽기 쉬우므로, 픽스처가 "팩토리로서의 픽스처(factory as fixture)" 패턴을 사용하는 경우가 아니라면 이 방법을 사용해야 합니다.

## 예제

```python
import pytest


@pytest.fixture()
def my_fixture(request):
    resource = acquire_resource()
    request.addfinalizer(resource.release)
    return resource
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def my_fixture():
    resource = acquire_resource()
    yield resource
    resource.release()


# "factory-as-fixture" pattern
@pytest.fixture()
def my_factory(request):
    def create_resource(arg):
        resource = acquire_resource(arg)
        request.addfinalizer(resource.release)
        return resource

    return create_resource
```

## 참고 자료

- [`pytest` 문서: 파이널라이저 직접 추가하기](https://docs.pytest.org/en/latest/how-to/fixtures.html#adding-finalizers-directly)
- [`pytest` 문서: 픽스처로서의 팩토리](https://docs.pytest.org/en/latest/how-to/fixtures.html#factories-as-fixtures)
