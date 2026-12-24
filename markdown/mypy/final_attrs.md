<!-- 원문: https://mypy.readthedocs.io/en/stable/final_attrs.html | mypy 2.5.0 | 라이선스: MIT | 번역 상태: 완료 -->

# final 이름, 메서드, 클래스

이 절에서는 서로 관련된 다음 기능을 소개합니다.

1. *final 이름*은 초기화한 뒤에 다시 할당해서는 안 되는 변수나 어트리뷰트입니다. 상수를 선언할 때 유용합니다.
2. *final 메서드*는 서브클래스에서 재정의해서는 안 됩니다.
3. *final 클래스*는 서브클래싱해서는 안 됩니다.

이 모두는 mypy에서만, 그리고 어노테이션이 있는 코드에서만 강제됩니다. Python 런타임은 이를 강제하지 않습니다.

참고

이 페이지의 예제는 `typing` 모듈에서 `Final`과 `final`을 임포트합니다. 이 타입들은 Python 3.8에서 `typing`에 추가되었지만, `typing_extensions` 패키지를 통해 Python 3.4 - 3.7에서도 사용할 수 있습니다.

## final 이름

`typing.Final` 한정자를 사용하여 이름이나 어트리뷰트를 다시 할당하거나, 다시 정의하거나, 재정의해서는 안 된다고 나타낼 수 있습니다. 이는 모듈 수준과 클래스 수준 상수가 의도치 않게 수정되는 것을 막을 때 유용한 경우가 많습니다. Mypy는 타입 검사되는 코드에서 final 이름에 다시 할당하는 것을 막습니다.

```python
from typing import Final

RATE: Final = 3_000

class Base:
    DEFAULT_ID: Final = 0

RATE = 300  # Error: can't assign to final attribute
Base.DEFAULT_ID = 1  # Error: can't override a final attribute
```

final 어트리뷰트의 또 다른 용도는 특정 어트리뷰트가 서브클래스에서 재정의되지 않도록 보호하는 것입니다.

```python
from typing import Final

class Window:
    BORDER_WIDTH: Final = 2.5
    ...

class ListView(Window):
    BORDER_WIDTH = 3  # Error: can't override a final attribute
```

[`@property`](../python/builtins/functions.md#property "(in Python v3.15)")를 사용하여 어트리뷰트를 읽기 전용으로 만들 수 있지만, `Final`과 달리 모듈 어트리뷰트에는 작동하지 않으며 서브클래스에서 재정의하는 것을 막지 않습니다.

### 구문 변형

`Final`은 다음 형태 중 하나로 사용할 수 있습니다.

- `Final[<type>]` 구문을 사용하여 명시적 타입을 제공할 수 있습니다. 예는 다음과 같습니다.

  ```python
  ID: Final[int] = 1
  ```

  여기서 mypy는 `ID`의 타입을 `int`로 추론합니다.
- 타입을 생략할 수 있습니다.

  ```python
  ID: Final = 1
  ```

  여기서 mypy는 `ID`의 타입을 `Literal[1]`로 추론합니다. 제네릭 클래스와 달리 이는 `Final[Any]`와 같지 *않다*는 점에 유의하세요.
- 클래스 본문과 스텁 파일에서는 오른쪽을 생략하고 `ID: Final[int]`만 쓸 수 있습니다.
- 마지막으로 `self.id: Final = 1`이라고 쓸 수 있습니다(선택적으로 대괄호 안에 타입을 넣을 수도 있습니다). 인스턴스를 만들 때 final 인스턴스 어트리뷰트가 한 번만 할당되도록, 이 형태는 [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") 메서드에서*만* 허용됩니다.

### `Final` 사용의 세부 사항

final 이름을 정의하는 두 가지 주요 규칙은 다음과 같습니다.

- 주어진 어트리뷰트에 대한 final 선언은 모듈이나 클래스마다 *최대 하나*만 있을 수 있습니다. 같은 이름의 클래스 수준 상수와 인스턴스 수준 상수를 따로 둘 수 없습니다.
- final 이름에 대한 할당은 *정확히 하나*여야 합니다.

클래스 본문에서 초기화 없이 선언한 final 어트리뷰트는 [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)") 메서드에서 초기화해야 합니다(스텁 파일에서는 초기화를 생략할 수 있습니다).

```python
class ImmutablePoint:
    x: Final[int]
    y: Final[int]  # Error: final attribute without an initializer

    def __init__(self) -> None:
        self.x = 1  # Good
```

`Final`은 할당이나 변수 어노테이션에서 가장 바깥쪽 타입으로만 사용할 수 있습니다. 다른 위치에서 사용하면 오류입니다. 특히 `Final`은 함수 인자의 어노테이션에 사용할 수 없습니다.

```python
x: list[Final[int]] = []  # Error!

def fun(x: Final[list[int]]) ->  None:  # Error!
    ...
```

`Final`과 [`ClassVar`](../python/library/typing.md#typing.ClassVar "(in Python v3.15)")는 함께 사용해서는 안 됩니다. Mypy는 final 선언이 클래스 본문에서 초기화되었는지 [`__init__`](../python/reference/datamodel.md#object.__init__ "(in Python v3.15)")에서 초기화되었는지에 따라 그 스코프를 자동으로 추론합니다.

final 어트리뷰트는 서브클래스에서 재정의할 수 없습니다(다른 명시적 final 선언으로도 안 됩니다). 그러나 final 어트리뷰트가 읽기 전용 프로퍼티를 재정의할 수는 있습니다.

```python
class Base:
    @property
    def ID(self) -> int: ...

class Derived(Base):
    ID: Final = 1  # OK
```

이름을 final로 선언하면 그 이름이 다른 값에 다시 바인딩되지 않는다는 것만 보장됩니다. 값이 불변이 되는 것은 아닙니다. 불변 ABC와 컨테이너를 사용하면 그런 값의 변경을 막을 수 있습니다.

```python
x: Final = ['a', 'b']
x.append('c')  # OK

y: Final[Sequence[str]] = ['a', 'b']
y.append('x')  # Error: Sequence is immutable
z: Final = ('a', 'b')  # Also an option
```

## final 메서드

어트리뷰트와 마찬가지로 메서드가 재정의되지 않도록 보호하는 것이 유용할 때가 있습니다. 이 목적에는 `typing.final` 데코레이터를 사용할 수 있습니다.

```python
from typing import final

class Base:
    @final
    def common_name(self) -> None:
        ...

class Derived(Base):
    def common_name(self) -> None:  # Error: cannot override a final method
        ...
```

이 `@final` 데코레이터는 인스턴스 메서드, 클래스 메서드, 정적 메서드, 프로퍼티에 사용할 수 있습니다.

오버로드된 메서드를 final로 만들려면 구현에 `@final`을 추가해야 합니다(스텁에서는 첫 번째 오버로드에 추가합니다).

```python
from typing import final, overload

class Base:
    @overload
    def method(self) -> None: ...
    @overload
    def method(self, arg: int) -> int: ...
    @final
    def method(self, x=None):
        ...
```

## final 클래스

클래스에 `typing.final` 데코레이터를 적용하여 서브클래싱해서는 안 된다고 mypy에 알릴 수 있습니다.

```python
from typing import final

@final
class Leaf:
    ...

class MyLeaf(Leaf):  # Error: Leaf can't be subclassed
    ...
```

이 데코레이터는 mypy를 위한 선언(그리고 사람을 위한 문서) 역할을 하지만, 런타임에 서브클래싱을 실제로 막지는 않습니다.

final 클래스가 유용할 수 있는 상황은 다음과 같습니다.

- 클래스가 서브클래싱되도록 설계되지 않았습니다. 서브클래싱하면 예상대로 작동하지 않거나 오류가 생기기 쉬울 수 있습니다.
- 서브클래싱하면 코드를 이해하거나 유지 관리하기가 더 어려워집니다. 예를 들어 기반 클래스와 서브클래스 사이의 불필요하게 강한 결합을 막고 싶을 수 있습니다.
- 앞으로 클래스 구현을 마음대로 바꿀 자유를 유지하고 싶고, 그런 변경이 서브클래스를 깨뜨릴 수 있습니다.

추상 메서드나 프로퍼티를 하나 이상 정의하면서 `@final` 데코레이터가 붙은 추상 클래스에 대해서는 mypy가 오류를 냅니다. 그런 어트리뷰트는 결코 구현할 수 없기 때문입니다.

```python
from abc import ABCMeta, abstractmethod
from typing import final

@final
class A(metaclass=ABCMeta):  # error: Final class A has abstract attributes "f"
    @abstractmethod
    def f(self, x: int) -> None: pass
```
