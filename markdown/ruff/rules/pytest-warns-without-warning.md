<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-warns-without-warning/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-warns-without-warning (PT029)

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.9.2">0.9.2</a>부터) ·
분류: [pedantic](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-warns-without-warning%27%20OR%20PT029)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fwarns.rs#L154" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

예상되는 경고를 지정하지 않은 `pytest.warns` 호출을 검사합니다.

## 왜 나쁜가요?

인수 없이 호출하면 `pytest.warns`는 기본값인 `Warning`을 사용하여 모든 경고 타입을 받아들입니다. 예상되는 경고 타입을 지정하면 테스트가 더 정밀해지고, 관련 없는 경고 때문에 테스트가 예기치 않게 통과하는 일을 막을 수 있습니다.

## 예제

```python
import pytest


def test_foo():
    with pytest.warns():
        do_something()
```

다음과 같이 고칩니다.

```python
import pytest


def test_foo():
    with pytest.warns(SomeWarning):
        do_something()
```

## 참고 자료

- [`pytest` 문서: `pytest.warns`](https://docs.pytest.org/en/latest/reference/reference.html#pytest-warns)
