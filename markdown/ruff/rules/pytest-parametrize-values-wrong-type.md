<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-parametrize-values-wrong-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-parametrize-values-wrong-type (PT007)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-parametrize-values-wrong-type%27%20OR%20PT007)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fparametrize.rs#L204" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

`pytest.mark.parametrize`에 전달된 매개변수 값의 타입을 검사합니다.

## 왜 나쁜가요?

`pytest.mark.parametrize`의 `argvalues` 인수는 매개변수 값의 이터레이터를 받으며, 이는 리스트나 튜플로 제공할 수 있습니다.

가독성을 높이려면 값 행의 목록에, 그리고 매개변수가 여러 개인 경우에는 각 값 행에도 일관된 스타일을 사용하는 것이 권장됩니다.

값 행의 목록에 대한 스타일은 [`lint.flake8-pytest-style.parametrize-values-type`][lint.flake8-pytest-style.parametrize-values-type] 설정으로, 각 값 행에 대한 스타일은 [`lint.flake8-pytest-style.parametrize-values-row-type`][lint.flake8-pytest-style.parametrize-values-row-type] 설정으로 구성할 수 있습니다.

예를 들어 [`lint.flake8-pytest-style.parametrize-values-type`][lint.flake8-pytest-style.parametrize-values-type]에 따라 다음과 같은 형태가 기대됩니다.

- `tuple`: `@pytest.mark.parametrize("value", ("a", "b", "c"))`
- `list`: `@pytest.mark.parametrize("value", ["a", "b", "c"])`

마찬가지로 [`lint.flake8-pytest-style.parametrize-values-row-type`][lint.flake8-pytest-style.parametrize-values-row-type]에 따라 다음과 같은 형태가 기대됩니다.

- `tuple`: `@pytest.mark.parametrize(("key", "value"), [("a", "b"), ("c", "d")])`
- `list`: `@pytest.mark.parametrize(("key", "value"), [["a", "b"], ["c", "d"]])`

## 예제

```python
import pytest


# expected list, got tuple
@pytest.mark.parametrize("param", (1, 2))
def test_foo(param): ...


# expected top-level list, got tuple
@pytest.mark.parametrize(
    ("param1", "param2"),
    (
        (1, 2),
        (3, 4),
    ),
)
def test_bar(param1, param2): ...


# expected individual rows to be tuples, got lists
@pytest.mark.parametrize(
    ("param1", "param2"),
    [
        [1, 2],
        [3, 4],
    ],
)
def test_baz(param1, param2): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.mark.parametrize("param", [1, 2, 3])
def test_foo(param): ...


@pytest.mark.parametrize(("param1", "param2"), [(1, 2), (3, 4)])
def test_bar(param1, param2): ...
```

## 옵션

- [`lint.flake8-pytest-style.parametrize-values-type`][lint.flake8-pytest-style.parametrize-values-type]
- [`lint.flake8-pytest-style.parametrize-values-row-type`][lint.flake8-pytest-style.parametrize-values-row-type]

## 참고 자료

- [`pytest` 문서: 픽스처와 테스트 함수를 매개변수화하는 방법](https://docs.pytest.org/en/latest/how-to/parametrize.html#pytest-mark-parametrize)

[lint.flake8-pytest-style.parametrize-values-row-type]: ../settings.md#lint_flake8-pytest-style_parametrize-values-row-type
[lint.flake8-pytest-style.parametrize-values-type]: ../settings.md#lint_flake8-pytest-style_parametrize-values-type
