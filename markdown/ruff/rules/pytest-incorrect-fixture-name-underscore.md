<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-incorrect-fixture-name-underscore/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-incorrect-fixture-name-underscore (PT005)

<small>
제거됨(<a href="https://github.com/astral-sh/ruff/releases/tag/0.8.0">0.8.0</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-incorrect-fixture-name-underscore%27%20OR%20PT005)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Ffixture.rs#L307" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

**경고: 이 규칙은 제거되었으며 문서는 기록 목적으로만 제공됩니다.**

## 제거

값을 반환하지 않는 픽스처를 밑줄로 표시하는 것은 pytest 커뮤니티에서 권장하는 방식이 아니므로 이 규칙은 제거되었습니다.

## 하는 일

값을 반환하지만 이름이 선행 밑줄로 시작하는 `pytest` 픽스처를 검사합니다.

## 왜 나쁜가요?

관례상 값을 반환하지 않는 픽스처의 이름은 선행 밑줄로 시작해야 하고, 값을 반환하는 픽스처의 이름은 그렇지 않아야 합니다.

이 규칙은 추상 픽스처를 무시합니다.

## 예제

```python
import pytest


@pytest.fixture()
def _some_object():
    return SomeClass()


@pytest.fixture()
def _some_object_with_cleanup():
    obj = SomeClass()
    yield obj
    obj.cleanup()
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def some_object():
    return SomeClass()


@pytest.fixture()
def some_object_with_cleanup():
    obj = SomeClass()
    yield obj
    obj.cleanup()
```

## 참고 자료

- [`pytest` 문서: `@pytest.fixture` 함수](https://docs.pytest.org/en/latest/reference/reference.html#pytest-fixture)
