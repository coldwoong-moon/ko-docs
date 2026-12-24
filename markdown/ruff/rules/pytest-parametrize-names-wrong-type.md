<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-parametrize-names-wrong-type/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-parametrize-names-wrong-type (PT006)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-parametrize-names-wrong-type%27%20OR%20PT006)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fparametrize.rs#L69" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`pytest.mark.parametrize`에 전달된 매개변수 이름의 타입을 검사합니다.

## 왜 나쁜가요?

`pytest.mark.parametrize`의 `argnames` 인수는 문자열이나 문자열의 시퀀스를 받습니다. 매개변수가 하나인 경우에는 문자열을 사용하는 것이 좋습니다. 매개변수가 여러 개인 경우에는 [`lint.flake8-pytest-style.parametrize-names-type`][lint.flake8-pytest-style.parametrize-names-type] 설정으로 구성된 스타일을 사용하는 것이 좋습니다.

## 예제

```python
import pytest


# single parameter, always expecting string
@pytest.mark.parametrize(("param",), [1, 2, 3])
def test_foo(param): ...


# multiple parameters, expecting tuple
@pytest.mark.parametrize(["param1", "param2"], [(1, 2), (3, 4)])
def test_bar(param1, param2): ...


# multiple parameters, expecting tuple
@pytest.mark.parametrize("param1,param2", [(1, 2), (3, 4)])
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

- [`lint.flake8-pytest-style.parametrize-names-type`][lint.flake8-pytest-style.parametrize-names-type]

## 참고 자료

- [`pytest` 문서: 픽스처와 테스트 함수를 매개변수화하는 방법](https://docs.pytest.org/en/latest/how-to/parametrize.html#pytest-mark-parametrize)

[lint.flake8-pytest-style.parametrize-names-type]: ../settings.md#lint_flake8-pytest-style_parametrize-names-type
