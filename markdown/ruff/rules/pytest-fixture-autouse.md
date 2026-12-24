<!-- 원문: https://docs.astral.sh/ruff/rules/pytest-fixture-autouse/ | Ruff 0.17.8 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest-fixture-autouse

<small>
미리 보기(<a href="https://github.com/astral-sh/ruff/releases/tag/0.16.5">0.16.5</a>부터) ·
분류: [restriction](../rules.md) ·
<a href="https://github.com/astral-sh/ruff/issues?q=sort%3Aupdated-desc%20is%3Aissue%20is%3Aopen%20(%27pytest-fixture-autouse%27)" target="_blank">관련 이슈</a> ·
<a href="https://github.com/astral-sh/ruff/blob/main/crates%2Fruff_linter%2Fsrc%2Frules%2Fruff%2Frules%2Fpytest_fixture_autouse.rs#L63" target="_blank">소스 보기</a>
</small>

[미리 보기](../preview.md) 단계의 불안정한 규칙입니다. 사용하려면 `--preview` 플래그가 필요합니다.

## 하는 일

데코레이터 생성자에서 매개변수 `autouse=True`를 설정한 `pytest` 픽스처를 검사합니다.

## 왜 나쁜가요?

autouse 픽스처는 암시적으로 실행되므로 일반적으로 테스트의 동작을 추론하기 어렵게 만들 수 있으며, `conftest.py` 파일에 정의된 경우에는 특히 그렇습니다. `conftest.py` 파일의 autouse 픽스처는 해당 디렉터리 구조의 모든 테스트에 대해 자동으로 실행되므로, 숨은 부작용을 일으키고 테스트 스위트를 느리게 하며 디버깅을 어렵게 만들 수 있습니다.

대신 픽스처가 필요한 테스트, 테스트 클래스 또는 다른 픽스처에서 함수 매개변수로 선언하여 픽스처를 명시적으로 요청하거나 주입하세요.

## 예제

```python
import pytest


@pytest.fixture(autouse=True)
def my_fixture(): ...
```

다음과 같이 고칩니다.

```python
import pytest


@pytest.fixture()
def my_fixture(): ...


def test_foo(my_fixture): ...
```

## 참고

이 규칙은 유효한 `pytest` 패턴을 제한하는 까다로운 규칙입니다. autouse 픽스처는 전역적으로 정의될 때 가장 문제가 되므로, 이 규칙을 활성화하기로 했다면 `conftest.py` 이외의 파일에서는 무시하는 것이 좋을 수 있습니다.

[`lint.per-file-ignores`][lint.per-file-ignores]를 구성하여 이렇게 할 수 있습니다.

```toml
[tool.ruff.lint.per-file-ignores]
"!**/conftest.py" = ["pytest-fixture-autouse"]
```

## 참고 자료

- [`pytest` 문서: 클래스, 모듈, 패키지 또는 세션 간 픽스처 공유](https://docs.pytest.org/en/stable/how-to/fixtures.html#scope-sharing-fixtures-across-classes-modules-packages-or-session)
- [`pytest` 문서: 픽스처는 다른 픽스처를 요청할 수 있음](https://docs.pytest.org/en/stable/how-to/fixtures.html#fixtures-can-request-other-fixtures)

[lint.per-file-ignores]: ../settings.md#lint_per-file-ignores
