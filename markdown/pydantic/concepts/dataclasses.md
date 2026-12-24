<!-- 원문: https://docs.pydantic.dev/2.14/concepts/dataclasses/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`@pydantic.dataclasses.dataclass`](https://docs.pydantic.dev/2.14/api/dataclasses/#pydantic.dataclasses.dataclass)<br>

Pydantic의 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel)을 사용하고 싶지 않다면, 표준 [데이터클래스](../../python/library/dataclasses.md#module-dataclasses)에서
같은 데이터 검증을 사용할 수 있습니다.

```python
from datetime import datetime

from pydantic.dataclasses import dataclass


@dataclass
class User:
    id: int
    name: str = 'John Doe'
    signup_ts: datetime | None = None


user = User(id='42', signup_ts='2032-06-21T12:00')
print(user)
"""
User(id=42, name='John Doe', signup_ts=datetime.datetime(2032, 6, 21, 12, 0))
"""
```

!!! note
    Pydantic 데이터클래스는 [Pydantic 모델](models.md)의 대체품이 **아니라는** 점을 명심하세요.
    표준 라이브러리 데이터클래스와 비슷한 기능에 Pydantic 검증을 추가하여 제공합니다.

    Pydantic 모델을 사용하는 편이 더 나은 경우도 있습니다.

    자세한 정보와 논의는
    [pydantic/pydantic#710](https://github.com/pydantic/pydantic/issues/710)을 참조하세요.

Pydantic 데이터클래스와 모델은 다음을 지원한다는 점에서 비슷합니다:

* [설정](#dataclass-config) 지원(데이터클래스는 Pydantic 모델과 달리 `model_config` 어트리뷰트를 지원하지 않는다는 점에 유의하세요)
* [중첩](models.md#nested-models) 클래스
* 데이터클래스를 인스턴스화하는 데 사용된 인자도 [복사](models.md#attribute-copies)됩니다.

Pydantic 데이터클래스와 모델의 차이점은 다음과 같습니다:

* 검증, 덤프, JSON 스키마 생성을 위한 [다양한 메서드](models.md#model-methods-and-properties)를 사용할 수 없습니다. 대신
  데이터클래스를 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)로 감싸고 그 메서드를 사용할 수 있습니다:

    ```python
    from pydantic import TypeAdapter
    from pydantic.dataclasses import dataclass


    @dataclass
    class Foo:
        f: int


    foo = Foo(f=1)

    TypeAdapter(Foo).dump_python(foo)
    #> {'f': 1}
    TypeAdapter(Foo).validate_python({'f': 1})
    #> Foo(f=1)
    ```

* 검증기([전용 섹션](#validators-and-initialization-hooks) 참조).
* [`extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.extra) 설정 동작:
    * 추가 데이터는 [직렬화](serialization.md#serializing-data)에 포함되지 않습니다.
    * [`__pydantic_extra__` 어트리뷰트를 사용](models.md#extra-data)하여 추가 값의 검증을 사용자 정의할 방법이 없습니다.
* 제네릭 데이터클래스가 지원되지만, 다른 표준 라이브러리 제네릭 타입과 마찬가지로 매개변수화된 데이터클래스를 사용하면 예상대로 동작하지 않습니다:

    === "Python 3.10 이상"

        ```python {upgrade="skip"}
        from typing import Generic, TypeVar

        from pydantic.dataclasses import dataclass

        T = TypeVar('T')


        @dataclass
        class Foo(Generic[T]):
            f: T


        Foo[int](f='not_an_int')  # (1)!
        #> Foo(f='not_an_int')
        ```

        1. [제네릭 Pydantic 모델](models.md#generic-models)과 달리, `Foo[int]`는 [제네릭 별칭](../../python/builtins/stdtypes.md#types-genericalias)이며 제대로 된 타입 객체가 아닙니다.
           따라서 현재 Pydantic은 `Foo[int]`를 `Foo[Any]`와 똑같이 취급하며
           `f`에 대한 검증을 수행하지 않습니다.

    === "Python 3.12 이상 (새 구문)"

        ```python {requires="3.12" upgrade="skip" lint="skip"}
        from pydantic.dataclasses import dataclass


        @dataclass
        class Foo[T]:
            f: T


        Foo[int](f='not_an_int')  # (1)!
        #> Foo(f='not_an_int')
        ```

        1. [제네릭 Pydantic 모델](models.md#generic-models)과 달리, `Foo[int]`는 [제네릭 별칭](../../python/builtins/stdtypes.md#types-genericalias)이며 제대로 된 타입 객체가 아닙니다.
           따라서 현재 Pydantic은 검증을 수행하지 않습니다.

    대신 매개변수화된 클래스 `Foo[int]`를 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)로 감쌀 수 있습니다.

Pydantic의 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.Field) 함수와 표준 라이브러리의 [`field()`](../../python/library/dataclasses.md#dataclasses.field) 함수를 모두 사용할 수 있습니다:

```python
import dataclasses

from pydantic import Field
from pydantic.dataclasses import dataclass


@dataclass
class User:
    id: int
    name: str = 'John Doe'
    friends: list[int] = dataclasses.field(default_factory=lambda: [0])
    age: int | None = dataclasses.field(
        default=None,
        metadata={'title': 'The age of the user', 'description': 'do not lie!'},
    )
    height: int | None = Field(
        default=None, title='The height in cm', ge=50, le=300
    )


user = User(id='42', height='250')
print(user)
#> User(id=42, name='John Doe', friends=[0], age=None, height=250)
```

Pydantic의 [`@dataclass`](https://docs.pydantic.dev/2.14/api/dataclasses/#pydantic.dataclasses.dataclass) 데코레이터는 표준 데코레이터와 같은 인자를 받으며,
`config` 매개변수가 추가되어 있습니다.

## 데이터클래스 설정

[`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel)에서처럼 설정을 수정하고 싶다면 두 가지 옵션이 있습니다:

* 데코레이터의 `config` 매개변수를 사용합니다.
* `__pydantic_config__` 어트리뷰트로 설정을 정의합니다.

```python
from pydantic import ConfigDict
from pydantic.dataclasses import dataclass


# Option 1 -- using the decorator argument:
@dataclass(config=ConfigDict(validate_assignment=True))  # (1)!
class MyDataclass1:
    a: int


# Option 2 -- using an attribute:
@dataclass
class MyDataclass2:
    a: int

    __pydantic_config__ = ConfigDict(validate_assignment=True)
```

1. `validate_assignment`에 대한 자세한 내용은 [API 레퍼런스](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.validate_assignment)에서 읽을 수 있습니다.

## 데이터클래스 스키마 다시 빌드하기

[`rebuild_dataclass()`](https://docs.pydantic.dev/2.14/api/dataclasses/#pydantic.dataclasses.rebuild_dataclass) 함수를 사용하여 데이터클래스의 코어 스키마를 다시 빌드할 수 있습니다.
자세한 내용은 [모델 스키마 다시 빌드하기](models.md#rebuilding-model-schema) 섹션을 참조하세요.

## 표준 라이브러리 데이터클래스와 Pydantic 데이터클래스

### 표준 라이브러리 데이터클래스 상속하기

표준 라이브러리 데이터클래스(중첩 여부와 관계없이)도 상속할 수 있으며, Pydantic은 상속된 모든 필드를
자동으로 검증합니다.

```python
import dataclasses

import pydantic


@dataclasses.dataclass
class Z:
    z: int


@dataclasses.dataclass
class Y(Z):
    y: int = 0


@pydantic.dataclasses.dataclass
class X(Y):
    x: int = 0


foo = X(x=b'1', y='2', z='3')
print(foo)
#> X(z=3, y=2, x=1)

try:
    X(z='pika')
except pydantic.ValidationError as e:
    print(e)
    """
    1 validation error for X
    z
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='pika', input_type=str]
    """
```

Pydantic 데이터클래스는 모델과 똑같이 입력을 검증하므로 같은 관측성이 적용됩니다.
[Logfire](../integrations/logfire.md)를 사용하면 Pydantic 데이터클래스의 검증이
[모델 검증과 함께 기록](../errors/troubleshooting.md)되며, 거부된 값은 구조화된 에러에
포함됩니다.

데코레이터를 표준 라이브러리 데이터클래스에 직접 적용할 수도 있으며, 이 경우 새 서브클래스가 만들어집니다:

```python
import dataclasses

import pydantic


@dataclasses.dataclass
class A:
    a: int


PydanticA = pydantic.dataclasses.dataclass(A)
print(PydanticA(a='1'))
#> A(a=1)
```

### `BaseModel`과 함께 표준 라이브러리 데이터클래스 사용하기

표준 라이브러리 데이터클래스를 Pydantic 모델, Pydantic 데이터클래스 또는 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.TypeAdapter) 안에서 사용하면
검증이 적용됩니다(그리고 [설정](#dataclass-config)은 그대로 유지됩니다). 즉 표준 라이브러리 데이터클래스나 Pydantic 데이터클래스를
필드 어노테이션으로 사용하는 것은 기능적으로 동등합니다.

```python
import dataclasses

from pydantic import BaseModel, ConfigDict, ValidationError


@dataclasses.dataclass(frozen=True)
class User:
    name: str


class Foo(BaseModel):
    # Required so that pydantic revalidates the model attributes:
    model_config = ConfigDict(revalidate_instances='always')

    user: User | None = None


# nothing is validated as expected:
user = User(name=['not', 'a', 'string'])
print(user)
#> User(name=['not', 'a', 'string'])


try:
    Foo(user=user)
except ValidationError as e:
    print(e)
    """
    1 validation error for Foo
    user.name
      Input should be a valid string [type=string_type, input_value=['not', 'a', 'string'], input_type=list]
    """

foo = Foo(user=User(name='pika'))
try:
    foo.user.name = 'bulbi'
except dataclasses.FrozenInstanceError as e:
    print(e)
    #> cannot assign to field 'name'
```

### 사용자 정의 타입 사용하기

위에서 말했듯이 표준 라이브러리 데이터클래스에는 검증이 적용됩니다. 사용자 정의 타입을 사용하면
데이터클래스를 참조하려고 할 때 에러가 발생합니다. 이 문제를 우회하려면 데이터클래스에
[`arbitrary_types_allowed`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.arbitrary_types_allowed) 설정 값을
지정하면 됩니다:

```python
import dataclasses

from pydantic import BaseModel, ConfigDict
from pydantic.errors import PydanticSchemaGenerationError


class ArbitraryType:
    def __init__(self, value):
        self.value = value

    def __repr__(self):
        return f'ArbitraryType(value={self.value!r})'


@dataclasses.dataclass
class DC:
    a: ArbitraryType
    b: str


# valid as it is a stdlib dataclass without validation:
my_dc = DC(a=ArbitraryType(value=3), b='qwe')

try:

    class Model(BaseModel):
        dc: DC
        other: str

    # invalid as dc is now validated with pydantic, and ArbitraryType is not a known type
    Model(dc=my_dc, other='other')

except PydanticSchemaGenerationError as e:
    print(e.message)
    """
    Unable to generate pydantic-core schema for <class '__main__.ArbitraryType'>. Set `arbitrary_types_allowed=True` in the model_config to ignore this error or implement `__get_pydantic_core_schema__` on your type to fully support it.

    If you got this error by calling handler(<some type>) within `__get_pydantic_core_schema__` then you likely need to call `handler.generate_schema(<some type>)` since we do not call `__get_pydantic_core_schema__` on `<some type>` otherwise to avoid infinite recursion.
    """


# valid as we set arbitrary_types_allowed=True, and that config pushes down to the nested vanilla dataclass
class Model(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    dc: DC
    other: str


m = Model(dc=my_dc, other='other')
print(repr(m))
#> Model(dc=DC(a=ArbitraryType(value=3), b='qwe'), other='other')
```

### 데이터클래스가 Pydantic 데이터클래스인지 확인하기

Pydantic 데이터클래스는 여전히 데이터클래스로 간주되므로, [`dataclasses.is_dataclass()`](../../python/library/dataclasses.md#dataclasses.is_dataclass)를
사용하면 `True`가 반환됩니다. 타입이 구체적으로 Pydantic 데이터클래스인지 확인하려면
[`is_pydantic_dataclass()`](https://docs.pydantic.dev/2.14/api/dataclasses/#pydantic.dataclasses.is_pydantic_dataclass) 함수를 사용할 수 있습니다.

```python
import dataclasses

import pydantic


@dataclasses.dataclass
class StdLibDataclass:
    id: int


PydanticDataclass = pydantic.dataclasses.dataclass(StdLibDataclass)

print(dataclasses.is_dataclass(StdLibDataclass))
#> True
print(pydantic.dataclasses.is_pydantic_dataclass(StdLibDataclass))
#> False

print(dataclasses.is_dataclass(PydanticDataclass))
#> True
print(pydantic.dataclasses.is_pydantic_dataclass(PydanticDataclass))
#> True
```

## 검증기와 초기화 훅

검증기는 Pydantic 데이터클래스에서도 동작합니다:

```python
from pydantic import field_validator
from pydantic.dataclasses import dataclass


@dataclass
class DemoDataclass:
    product_id: str  # should be a five-digit string, may have leading zeros

    @field_validator('product_id', mode='before')
    @classmethod
    def convert_int_serial(cls, v):
        if isinstance(v, int):
            v = str(v).zfill(5)
        return v


print(DemoDataclass(product_id='01234'))
#> DemoDataclass(product_id='01234')
print(DemoDataclass(product_id=2468))
#> DemoDataclass(product_id='02468')
```

<!-- markdownlint-disable-next-line strong-style -->
데이터클래스의 [`__post_init__()`](../../python/library/dataclasses.md#dataclasses.__post_init__) 메서드도 지원되며,
*before* 모델 검증기와 *after* 모델 검증기 호출 사이에 호출됩니다.

??? example "예제"

    ```python
    from pydantic_core import ArgsKwargs
    from typing_extensions import Self

    from pydantic import model_validator
    from pydantic.dataclasses import dataclass


    @dataclass
    class Birth:
        year: int
        month: int
        day: int


    @dataclass
    class User:
        birth: Birth

        @model_validator(mode='before')
        @classmethod
        def before(cls, values: ArgsKwargs) -> ArgsKwargs:
            print(f'First: {values}')  # (1)!
            """
            First: ArgsKwargs((), {'birth': {'year': 1995, 'month': 3, 'day': 2}})
            """
            return values

        @model_validator(mode='after')
        def after(self) -> Self:
            print(f'Third: {self}')
            #> Third: User(birth=Birth(year=1995, month=3, day=2))
            return self

        def __post_init__(self):
            print(f'Second: {self.birth}')
            #> Second: Birth(year=1995, month=3, day=2)


    user = User(**{'birth': {'year': 1995, 'month': 3, 'day': 2}})
    ```

    1. Pydantic 모델과 달리 `values` 매개변수는 [`ArgsKwargs`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ArgsKwargs) 타입입니다
