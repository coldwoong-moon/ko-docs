<!-- 원문: https://docs.pytest.org/en/stable/explanation/fixtures.html | pytest 9.2.0 | 라이선스: MIT | 번역 상태: 완료 -->

# 픽스처에 대하여

더 보기

[픽스처를 사용하는 방법](../how-to/fixtures.md#how-to-fixtures)

더 보기

[Fixtures reference](../reference/fixtures.md#reference-fixtures)

pytest 픽스처는 명시적이고 모듈식이며 확장 가능하도록 설계되었습니다.

## 픽스처란 무엇인가

테스트에서 [픽스처](https://en.wikipedia.org/wiki/Test_fixture#Software)는 테스트에 명확히 정의되고 신뢰할 수 있으며 일관된 컨텍스트를 제공합니다. 여기에는 환경(예: 알려진 매개변수로 설정한 데이터베이스)이나 콘텐츠(예: 데이터셋)가 포함될 수 있습니다.

픽스처는 테스트의 *준비* 단계를 구성하는 절차와 데이터를 정의합니다([테스트의 구조](anatomy.md#test-anatomy) 참고). pytest에서 픽스처는 이 목적을 위해 정의하는 함수입니다. 테스트의 *실행* 단계를 정의하는 데도 사용할 수 있으며, 이는 더 복잡한 테스트를 설계하는 강력한 기법입니다.

픽스처가 설정한 서비스, 상태, 기타 운영 환경은 테스트 함수가 인수를 통해 접근합니다. 테스트 함수가 사용하는 각 픽스처에 대해, 대개 테스트 함수 정의에 (픽스처의 이름을 딴) 매개변수가 하나씩 있습니다.

특정 함수를 [`@pytest.fixture`](../reference/reference.md#pytest.fixture "pytest.fixture")로 데코레이트하면 그 함수가 픽스처라는 것을 pytest에 알릴 수 있습니다. 다음은 pytest의 픽스처가 어떤 모습인지 보여 주는 간단한 예제입니다.

```python
import pytest

class Fruit:
    def __init__(self, name):
        self.name = name

    def __eq__(self, other):
        return self.name == other.name

@pytest.fixture
def my_fruit():
    return Fruit("apple")

@pytest.fixture
def fruit_basket(my_fruit):
    return [Fruit("banana"), my_fruit]

def test_my_fruit_in_basket(my_fruit, fruit_basket):
    assert my_fruit in fruit_basket
```

테스트가 하나의 픽스처만 사용해야 하는 것도 아닙니다. 테스트는 원하는 만큼 많은 픽스처에 의존할 수 있고, 픽스처도 다른 픽스처를 사용할 수 있습니다. pytest의 픽스처 시스템이 진가를 발휘하는 부분입니다.

## xUnit 스타일 준비/정리 함수보다 개선된 점

pytest 픽스처는 고전적인 xUnit 스타일의 준비/정리 함수에 비해 크게 개선되었습니다.

- 픽스처에는 명시적인 이름이 있으며, 테스트 함수, 모듈, 클래스, 프로젝트 전체에서 사용한다고 선언하면 활성화됩니다.
- 각 픽스처 이름은 *픽스처 함수*를 실행하고 이 함수 자체도 다른 픽스처를 사용할 수 있으므로, 픽스처는 모듈식으로 구현됩니다.
- 픽스처 관리는 간단한 단위 테스트부터 복잡한 기능 테스트까지 확장됩니다. 설정과 컴포넌트 옵션에 따라 픽스처와 테스트를 매개변수화하거나, 함수, 클래스, 모듈, 전체 테스트 세션 스코프에서 픽스처를 재사용할 수 있습니다.
- 픽스처를 몇 개나 사용하든, 오류를 일일이 신경 써서 처리하거나 정리 단계를 추가하는 순서를 세세하게 관리할 필요 없이 정리 로직을 쉽고 안전하게 관리할 수 있습니다.

또한 pytest는 [xunit 스타일 준비를 구현하는 방법](../how-to/xunit_setup.md#xunitsetup)을 계속 지원합니다. 두 스타일을 섞어 쓰면서 원하는 대로 고전적인 스타일에서 새로운 스타일로 점진적으로 옮겨 갈 수 있습니다. 기존의 [unittest.TestCase 스타일](../how-to/unittest.md#unittest-testcase)에서 시작할 수도 있습니다.

## 픽스처 오류

pytest는 주어진 테스트의 모든 픽스처를 선형 순서로 배치해, 어떤 픽스처가 첫 번째, 두 번째, 세 번째로 실행되는지 등을 알 수 있도록 최선을 다합니다. 하지만 앞선 픽스처에 문제가 있어 예외가 발생하면, pytest는 그 테스트의 픽스처 실행을 중단하고 테스트에 오류가 있다고 표시합니다.

테스트에 오류가 있다고 표시되었다고 해서 테스트가 실패했다는 뜻은 아닙니다. 테스트가 의존하는 것 중 하나에 문제가 있어 테스트를 시도조차 할 수 없었다는 뜻일 뿐입니다.

주어진 테스트에서 불필요한 의존성을 가능한 한 많이 없애는 것이 좋은 이유 중 하나가 이것입니다. 그러면 관련 없는 것의 문제 때문에 무엇에 문제가 있고 없는지 불완전하게 파악하는 일이 생기지 않습니다.

이를 설명하는 데 도움이 되는 간단한 예제를 살펴보겠습니다.

```python
import pytest

@pytest.fixture
def order():
    return []

@pytest.fixture
def append_first(order):
    order.append(1)

@pytest.fixture
def append_second(order, append_first):
    order.extend([2])

@pytest.fixture(autouse=True)
def append_third(order, append_second):
    order += [3]

def test_order(order):
    assert order == [1, 2, 3]
```

어떤 이유로든 `order.append(1)`에 버그가 있어 예외가 발생한다면, `order.extend([2])`나 `order += [3]`에도 문제가 있는지 알 수 없습니다. `append_first`가 예외를 던지면 pytest는 `test_order`를 위한 픽스처를 더 이상 실행하지 않으며 `test_order` 자체도 실행하려 하지 않습니다. 실행되는 것은 `order`와 `append_first`뿐입니다.

## 테스트 데이터 공유하기

파일에 있는 테스트 데이터를 테스트에서 사용할 수 있게 하려면, 테스트에서 사용할 픽스처에서 데이터를 로드하는 것이 좋은 방법입니다. 이렇게 하면 pytest의 자동 캐싱 메커니즘을 활용할 수 있습니다.

데이터 파일을 `tests` 디렉터리에 추가하는 것도 좋은 방법입니다. 테스트의 이런 측면을 관리하는 데 도움이 되는 [pytest-datadir](https://pypi.org/project/pytest-datadir), [pytest-datafiles](https://pypi.org/project/pytest-datafiles) 같은 커뮤니티 플러그인도 있습니다.

## 픽스처 정리에 대한 참고 사항

pytest는 [`SIGTERM`](../../python/library/signal.md#signal.SIGTERM "(python에서)")과 `SIGQUIT` 시그널을 특별히 처리하지 않습니다([`SIGINT`](../../python/library/signal.md#signal.SIGINT "(python에서)")는 Python 런타임이 [`KeyboardInterrupt`](../../python/builtins/exceptions.md#KeyboardInterrupt "(python에서)")를 통해 자연스럽게 처리합니다). 따라서 (이런 시그널로) Python 프로세스가 종료될 때 반드시 정리해야 하는 외부 자원을 관리하는 픽스처는 자원을 누수할 수 있습니다.

pytest가 픽스처 정리를 위해 이런 시그널을 처리하지 않는 이유는, 시그널 핸들러가 전역이어서 이를 변경하면 실행 중인 코드에 지장을 줄 수 있기 때문입니다.

스위트의 픽스처가 이런 상황의 종료와 관련해 특별히 주의해야 한다면, 가능한 우회 방법은 이슈 트래커의 [이 댓글](https://github.com/pytest-dev/pytest/issues/5243#issuecomment-491522595)을 참고하세요.
