<!-- 원문: https://docs.pytest.org/en/stable/explanation/types.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# pytest의 타입 표기

참고

이 페이지는 독자가 Python의 타입 시스템과 그 장점을 잘 알고 있다고 가정합니다.

자세한 내용은 [Python의 타입 표기 문서](https://docs.python.org/3/library/typing.html)를 참고하세요.

## 왜 테스트에 타입을 표기하는가?

테스트에 타입을 표기하면 상당한 이점이 있습니다.

- **가독성:** 기대하는 입력과 출력을 명확히 정의해, 특히 복잡하거나 매개변수화된 테스트에서 가독성이 좋아집니다.
- **리팩터링:** 테스트에 타입을 표기할 때의 주요 이점입니다. 전체 테스트 스위트를 실행하지 않아도 타입 검사기가 프로덕션 코드와 테스트 모두에서 필요한 변경을 짚어 주므로 리팩터링에 큰 도움이 됩니다.

프로덕션 코드에서 타입 표기는 (커버리지와 관계없이) 테스트로는 전혀 잡지 못할 수도 있는 버그를 잡는 데도 도움이 됩니다. 예를 들면 다음과 같습니다.

```python
def get_caption(target: int, items: list[tuple[int, str]]) -> str:
    for value, caption in items:
        if value == target:
            return caption
```

타입 검사기는 함수가 `None`을 반환할 수 있다는 오류를 올바르게 보고하지만, 커버리지가 완전한 테스트 스위트라도 이 경우를 놓칠 수 있습니다.

```python
def test_get_caption() -> None:
    assert get_caption(10, [(1, "foo"), (10, "bar")]) == "bar"
```

위 코드는 커버리지가 100%이지만 버그를 잡지 못한다는 점에 주목하세요(물론 이 예제는 “뻔한” 것이지만 요점을 보여 주기 위한 것입니다).

## 테스트 스위트에서 타입 표기 사용하기

pytest에서 픽스처에 타입을 표기하려면 픽스처 함수에 일반적인 타입을 추가하기만 하면 됩니다. `fixture` 데코레이터가 있다고 해서 특별히 해야 할 일은 없습니다.

```python
import pytest

@pytest.fixture
def sample_fixture() -> int:
    return 38
```

마찬가지로 테스트 함수에 전달되는 픽스처에는 픽스처의 반환 타입으로 어노테이션을 붙여야 합니다.

```python
def test_sample_fixture(sample_fixture: int) -> None:
    assert sample_fixture == 38
```

타입 검사기의 관점에서는 `sample_fixture`가 실제로 pytest가 관리하는 픽스처라는 사실은 중요하지 않습니다. 중요한 것은 `sample_fixture`가 `int` 타입의 매개변수라는 점뿐입니다.

[@pytest.mark.parametrize](../how-to/parametrize.md#pytest-mark-parametrize)에도 같은 논리가 적용됩니다.

```python
@pytest.mark.parametrize("input_value, expected_output", [(1, 2), (5, 6), (10, 11)])
def test_increment(input_value: int, expected_output: int) -> None:
    assert input_value + 1 == expected_output
```

다른 픽스처를 받는 픽스처 함수에 타입을 표기할 때도 같은 논리가 적용됩니다.

```python
@pytest.fixture
def mock_env_user(monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("USER", "TestingUser")
```

`yield`를 사용하는 픽스처에는 픽스처 함수에 제너레이터의 타입으로 어노테이션을 붙입니다. 이 픽스처를 요청하는 테스트나 다른 픽스처에는 yield되는 값의 타입으로 어노테이션을 붙입니다.

```python
from collections.abc import Generator

import pytest

@pytest.fixture
def sample_yield_fixture() -> Generator[int]:
    yield 38

def test_sample_yield_fixture(sample_yield_fixture: int) -> None:
    assert sample_yield_fixture == 38
```

테스트는 제너레이터 객체가 아니라 yield된 `int`를 받습니다. `yield` 픽스처와 정리에 대한 자세한 내용은 [픽스처를 사용하는 방법](../how-to/fixtures.md#how-to-fixtures)을 참고하세요.

## 결론

pytest 테스트에 타입 표기를 도입하면 **명확성**이 높아지고, **디버깅**과 **유지보수**가 개선되며, **타입 안전성**이 보장됩니다. 이런 관행은 오류 위험을 최소화하면서 향후 변경에 더 잘 대응할 수 있는 **견고하고**, **읽기 쉽고**, **유지보수하기 쉬운** 테스트 스위트로 이어집니다.
