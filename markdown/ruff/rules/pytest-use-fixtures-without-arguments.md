<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-use-fixtures-without-arguments/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-use-fixtures-without-arguments (PT026)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.208">v0.0.208</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-use-fixtures-without-arguments%27%20OR%20PT026)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fmarks.rs#L123" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

항상 자동으로 수정할 수 있습니다.

## 하는 일

인수를 전달하지 않은 `@pytest.mark.usefixtures()` 데코레이터를 검사합니다.

## 왜 나쁜가요?

인수를 전달하지 않은 `@pytest.mark.usefixtures()` 데코레이터는 쓸모가 없으므로 제거해야 합니다.

## 예제

```python
import pytest


@pytest.mark.usefixtures()
def test_something(): ...
```

다음과 같이 고칩니다.

```python
def test_something(): ...
```

## 참고 자료

- [`pytest` 문서: `pytest.mark.usefixtures`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-mark-usefixtures)
