<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-duplicate-parametrize-test-cases/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-duplicate-parametrize-test-cases (PT014)

<small>
<a href="https://github.com/astral-sh/ruff/releases/tag/v0.0.285">v0.0.285</a>에서 추가 ·
분류: [correctness](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-duplicate-parametrize-test-cases%27%20OR%20PT014)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fflake8_pytest_style%2Frules%2Fparametrize.rs#L286" target="_blank">소스 보기</a>
</small>

**[flake8-pytest-style](../rules.md#flake8-pytest-style-pt)** 린터에서 가져온 규칙입니다.

경우에 따라 자동으로 수정할 수 있습니다.

## 하는 일

`pytest.mark.parametrize`의 중복된 테스트 케이스를 검사합니다.

## 왜 나쁜가요?

중복된 테스트 케이스는 불필요하므로 제거해야 합니다.

## 예제

```python
import pytest


@pytest.mark.parametrize(
    ("param1", "param2"),
    [
        (1, 2),
        (1, 2),
    ],
)
def test_foo(param1, param2): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.mark.parametrize(
    ("param1", "param2"),
    [
        (1, 2),
    ],
)
def test_foo(param1, param2): ...
```

## 수정 안전성

가변 전역 상태에 의존하는 테스트는 중복된 테스트 케이스를 제거하면 영향을 받을 수 있으므로, 이 규칙의 수정은 안전하지 않은 것으로 표시됩니다.

## 참고 자료

- [`pytest` 문서: 픽스처와 테스트 함수를 매개변수화하는 방법](https://docs.pytest.org/en/latest/how-to/parametrize.html#pytest-mark-parametrize)
