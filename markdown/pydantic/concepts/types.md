<!-- 원문: https://docs.pydantic.dev/2.14/concepts/types/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 타입을 사용하여 검증과 직렬화를 어떻게 수행해야 하는지 정의합니다.
[내장 타입과 표준 라이브러리 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/)([`int`](../../python/builtins/functions.md#int),
[`str`](../../python/builtins/stdtypes.md#str), [`date`](../../python/library/datetime.md#datetime.date) 등)은 그대로 사용할 수 있습니다. 이 타입들은 [엄격성](strict_mode.md)을
제어할 수 있고 제약 조건을 적용할 수 있습니다.

그 외에도 Pydantic은 [라이브러리에 직접](https://docs.pydantic.dev/2.14/api/types/)(예: [`SecretStr`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.SecretStr)) 또는
외부 라이브러리인 [`pydantic-extra-types`](https://github.com/pydantic/pydantic-extra-types)를 통해
추가 타입을 제공합니다. 이들은 [사용자 정의 타입](#custom-types) 섹션에 설명된 패턴을 사용하여 구현되어 있습니다.
이 타입들에는 엄격성과 제약 조건을 적용할 수 *없습니다*.

[내장 타입과 표준 라이브러리 타입](https://docs.pydantic.dev/2.14/api/standard_library_types/) 문서에서는
지원되는 타입의 허용되는 값, 가능한 검증 제약 조건, [엄격성](strict_mode.md) 설정 가능 여부를
다룹니다.

각 타입에 허용되는 값의 요약은 [변환 표](conversion_table.md)도 참조하세요.

## 유틸리티 타입

Pydantic은 검증/직렬화 동작을 사용자 정의하는 데 유용한 여러 유틸리티 타입/어노테이션을 제공합니다.

### `OnErrorOmit`

*버전 v2.6에서 추가*


기본적으로 컬렉션(리스트, 딕셔너리, [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 등)의 항목이 검증에 실패하면
[`ValidationError`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.ValidationError)가 발생하고 전체 컬렉션이 버려집니다.
[`OnErrorOmit`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.OnErrorOmit) 어노테이션은 이 동작을 변경합니다. 검증에 실패한 항목은
조용히 결과에서 생략되고 유효한 항목은 유지됩니다.

```python
from pydantic import OnErrorOmit, TypeAdapter

ta = TypeAdapter(list[OnErrorOmit[int]])

print(ta.validate_python([1, 2, 'a', 3]))
#> [1, 2, 3]
```

적용할 수 있는 위치에 대한 자세한 내용은 [API 문서](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.OnErrorOmit)를 참조하세요.

### `FailFast`

*버전 v2.8에서 추가*


기본적으로 컬렉션을 검증할 때 Pydantic은 모든 항목을 검증하고 모든 에러를 한 번에 보고합니다.
[`FailFast`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.FailFast) 어노테이션을 컬렉션 타입
([`list`](../../python/builtins/stdtypes.md#list), [`tuple`](../../python/builtins/stdtypes.md#tuple), [`set`](../../python/builtins/stdtypes.md#set), [`dict`](../../python/builtins/stdtypes.md#dict) 등)에 적용하면 항목 하나가 검증에 실패하는 즉시 중단할 수 있습니다.
이렇게 하면 검증이 빨라지지만, 에러에 대한 정보를 덜 얻게 된다는 단점이 있습니다.

```python
from typing import Annotated

from pydantic import FailFast, TypeAdapter, ValidationError

ta = TypeAdapter(Annotated[list[int], FailFast()])

try:
    ta.validate_python([1, 'a', 2, 'b'])
except ValidationError as exc:
    print(exc)
    """
    1 validation error for list[int]
    1
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    """
```

### `MISSING` 센티널

*버전 v2.12에서 추가*


!!! version "버전 v2.14에서 변경"
    `MISSING` 센티널은 더 이상 실험적 기능이 아닙니다.


`MISSING` 센티널은 검증 중에 필드 값이 제공되지 않았음을 나타내는 싱글턴입니다.

이 싱글턴은 `None`이 명시적인 의미를 가질 때 `None` 대신 기본값으로 사용할 수 있습니다.
직렬화 중에 값이 `MISSING`인 필드는 출력에서 제외됩니다.

런타임에 `MISSING` 센티널은 [`sentinel`](https://docs.python.org/3.15/library/functions.html#sentinel) 인스턴스로 구현됩니다.

```python
from pydantic import MISSING, BaseModel


class Configuration(BaseModel):
    timeout: int | None | MISSING = MISSING


# configuration defaults, stored somewhere else:
defaults = {'timeout': 200}

conf = Configuration()

# `timeout` is excluded from the serialization output:
conf.model_dump()
# {}

# The `MISSING` value doesn't appear in the JSON Schema:
Configuration.model_json_schema()['properties']['timeout']
#> {'anyOf': [{'type': 'integer'}, {'type': 'null'}], 'title': 'Timeout'}


# `is` can be used to discriminate between the sentinel and other values:
timeout = conf.timeout if conf.timeout is not MISSING else defaults['timeout']
```

!!! note
    `MISSING` 센티널이 포함된 유니언에 [제약 조건을 적용](fields.md#field-constraints)할 때,
    그러한 제약 조건은 유니언의 나머지 타입에 자동으로 적용됩니다.

## 사용자 정의 타입

사용자 정의 타입을 정의하는 방법은 여러 가지입니다.

### 어노테이션 패턴 사용하기

[어노테이션 패턴](fields.md#the-annotated-pattern)을 사용하여 코드베이스 전반에서 타입을 재사용할 수 있게 만들 수 있습니다.
예를 들어 양의 정수를 나타내는 타입을 만들려면 다음과 같이 합니다:

```python
from typing import Annotated

from pydantic import Field, TypeAdapter, ValidationError

PositiveInt = Annotated[int, Field(gt=0)]  # (1)!

ta = TypeAdapter(PositiveInt)

print(ta.validate_python(1))
#> 1

try:
    ta.validate_python(-1)
except ValidationError as exc:
    print(exc)
    """
    1 validation error for constrained-int
      Input should be greater than 0 [type=greater_than, input_value=-1, input_type=int]
    """
```

1. [annotated-types](https://github.com/annotated-types/annotated-types) 라이브러리의 제약 조건을
  사용하여 Pydantic에 의존하지 않게 만들 수도 있다는 점에 유의하세요:

    ```python {test="skip" lint="skip"}
    from annotated_types import Gt

    PositiveInt = Annotated[int, Gt(0)]
    ```

#### 검증과 직렬화 추가하기

Pydantic이 내보내는 마커를 사용하여 임의의 타입에 검증, 직렬화, JSON 스키마를 추가하거나 재정의할 수
있습니다:

```python
from typing import Annotated

from pydantic import (
    AfterValidator,
    PlainSerializer,
    TypeAdapter,
    WithJsonSchema,
)

TruncatedFloat = Annotated[
    float,
    AfterValidator(lambda x: round(x, 1)),
    PlainSerializer(lambda x: f'{x:.1e}', return_type=str),
    WithJsonSchema({'type': 'string'}, mode='serialization'),
]


ta = TypeAdapter(TruncatedFloat)

input = 1.02345
assert input != 1.0

assert ta.validate_python(input) == 1.0

assert ta.dump_json(input) == b'"1.0e+00"'

assert ta.json_schema(mode='validation') == {'type': 'number'}
assert ta.json_schema(mode='serialization') == {'type': 'string'}
```

#### 제네릭

[타입 변수](../../python/library/typing.md#typing.TypeVar)를 [`Annotated`](../../python/library/typing.md#typing.Annotated) 타입 안에서 사용할 수 있습니다:

```python
from typing import Annotated, TypeVar

from annotated_types import Gt, Len

from pydantic import TypeAdapter, ValidationError

T = TypeVar('T')


ShortList = Annotated[list[T], Len(max_length=4)]


ta = TypeAdapter(ShortList[int])

v = ta.validate_python([1, 2, 3, 4])
assert v == [1, 2, 3, 4]

try:
    ta.validate_python([1, 2, 3, 4, 5])
except ValidationError as exc:
    print(exc)
    """
    1 validation error for list[int]
      List should have at most 4 items after validation, not 5 [type=too_long, input_value=[1, 2, 3, 4, 5], input_type=list]
    """


PositiveList = list[Annotated[T, Gt(0)]]

ta = TypeAdapter(PositiveList[float])

v = ta.validate_python([1.0])
assert type(v[0]) is float


try:
    ta.validate_python([-1.0])
except ValidationError as exc:
    print(exc)
    """
    1 validation error for list[constrained-float]
    0
      Input should be greater than 0 [type=greater_than, input_value=-1.0, input_type=float]
    """
```

### 이름 있는 타입 별칭

!!! version "버전 v2.11에서 추가"
    이제 이름 있는 타입 별칭이 완전히 지원됩니다.


위의 예제에서는 변수에 대입된 *암묵적* 타입 별칭을 사용합니다. 런타임에 Pydantic은 대입된 변수의 이름을
알 방법이 없으며, 이는 두 가지 이유로 문제가 될 수
있습니다:

* 별칭의 [JSON 스키마](json_schema.md)가
  [정의](https://json-schema.org/understanding-json-schema/structuring#defs)로 변환되지 않습니다.
  이는 주로 모델 정의에서 별칭을 두 번 이상 사용할 때 유용합니다.
* 대부분의 경우 [재귀적 타입 별칭](#named-recursive-types)이 동작하지 않습니다.

([PEP 695](https://peps.python.org/pep-0695/)에서 도입된) 새로운 [`type` 문](https://typing.readthedocs.io/en/latest/spec/aliases.html#type-statement)을
활용하여 다음과 같이 별칭을 정의할 수 있습니다:

=== "Python 3.10 이상"

    ```python
    from typing import Annotated

    from annotated_types import Gt
    from typing_extensions import TypeAliasType

    from pydantic import BaseModel

    PositiveIntList = TypeAliasType('PositiveIntList', list[Annotated[int, Gt(0)]])


    class Model(BaseModel):
        x: PositiveIntList
        y: PositiveIntList


    print(Model.model_json_schema())  # (1)!
    """
    {
        '$defs': {
            'PositiveIntList': {
                'items': {'exclusiveMinimum': 0, 'type': 'integer'},
                'type': 'array',
            }
        },
        'properties': {
            'x': {'$ref': '#/$defs/PositiveIntList'},
            'y': {'$ref': '#/$defs/PositiveIntList'},
        },
        'required': ['x', 'y'],
        'title': 'Model',
        'type': 'object',
    }
    """
    ```

    1. `PositiveIntList`를 암묵적 타입 별칭으로 정의했다면, 그 정의가 `'x'`와 `'y'` 모두에
       중복되었을 것입니다.

=== "Python 3.12 이상 (새 구문)"

    ```python {requires="3.12" upgrade="skip" lint="skip"}
    from typing import Annotated

    from annotated_types import Gt

    from pydantic import BaseModel

    type PositiveIntList = list[Annotated[int, Gt(0)]]


    class Model(BaseModel):
        x: PositiveIntList
        y: PositiveIntList


    print(Model.model_json_schema())  # (1)!
    """
    {
        '$defs': {
            'PositiveIntList': {
                'items': {'exclusiveMinimum': 0, 'type': 'integer'},
                'type': 'array',
            }
        },
        'properties': {
            'x': {'$ref': '#/$defs/PositiveIntList'},
            'y': {'$ref': '#/$defs/PositiveIntList'},
        },
        'required': ['x', 'y'],
        'title': 'Model',
        'type': 'object',
    }
    """
    ```

    1. `PositiveIntList`를 암묵적 타입 별칭으로 정의했다면, 그 정의가 `'x'`와 `'y'` 모두에
       중복되었을 것입니다.

<!-- markdownlint-disable-next-line no-empty-links -->
[](){#metadata-type-alias-warning}

!!! warning "이름 있는 타입 별칭을 사용해야 하는 경우"

    정적 타입 검사기에게 (이름 있는) PEP 695 타입 별칭과 암묵적 타입 별칭은 동등하도록 의도되었지만,
    Pydantic은 이름 있는 별칭 안의 필드별 메타데이터를 이해하지 *못합니다*. 즉
    `alias`, `default`, `deprecated` 같은 메타데이터는 사용할 수 *없습니다*:

    === "Python 3.10 이상"

        ```python {test="skip"}
        from typing import Annotated

        from typing_extensions import TypeAliasType

        from pydantic import BaseModel, Field

        MyAlias = TypeAliasType('MyAlias', Annotated[int, Field(default=1)])


        class Model(BaseModel):
            x: MyAlias  # This is not allowed
        ```

    === "Python 3.12 이상 (새 구문)"

        ```python {requires="3.12" upgrade="skip" lint="skip" test="skip"}
        from typing import Annotated

        from pydantic import BaseModel, Field

        type MyAlias = Annotated[int, Field(default=1)]


        class Model(BaseModel):
            x: MyAlias  # This is not allowed
        ```

    어노테이션된 타입 자체에 적용할 수 있는 메타데이터만 허용됩니다
    (예: [검증 제약 조건](fields.md#field-constraints)과 JSON 메타데이터).
    필드별 메타데이터를 지원하려면 타입 별칭의 [`__value__`](../../python/library/typing.md#typing.TypeAliasType.__value__)를 즉시 검사해야 하며,
    그렇게 되면 Pydantic이 별칭을 JSON 스키마 정의로 저장할 수
    없게 됩니다.

!!! note
    암묵적 타입 별칭과 마찬가지로, 제네릭 별칭 안에서 [타입 변수](../../python/library/typing.md#typing.TypeVar)를 사용할 수도 있습니다:

    === "Python 3.10 이상"

        ```python
        from typing import Annotated, TypeVar

        from annotated_types import Len
        from typing_extensions import TypeAliasType

        T = TypeVar('T')

        ShortList = TypeAliasType(
            'ShortList', Annotated[list[T], Len(max_length=4)], type_params=(T,)
        )
        ```

    === "Python 3.12 이상 (새 구문)"

        ```python {requires="3.12" upgrade="skip" lint="skip"}
        from typing import Annotated, TypeVar

        from annotated_types import Len

        type ShortList[T] = Annotated[list[T], Len(max_length=4)]
        ```

#### 이름 있는 재귀 타입

재귀적 타입 별칭을 정의해야 할 때는 항상 이름 있는 타입 별칭을 사용해야 합니다 (1).
{ .annotate }

1. 여러 가지 이유로 Pydantic은 암묵적 재귀 별칭을 지원할 수 없습니다. 예를 들어
   모듈을 넘나드는 [전방 어노테이션](forward_annotations.md)을
   해석할 수 없습니다.

예를 들어, 다음은 JSON 타입의 정의 예제입니다:

=== "Python 3.10 이상"

    ```python
    from typing_extensions import TypeAliasType

    from pydantic import TypeAdapter

    Json = TypeAliasType(
        'Json',
        'dict[str, Json] | list[Json] | str | int | float | bool | None',  # (1)!
    )

    ta = TypeAdapter(Json)
    print(ta.json_schema())
    """
    {
        '$defs': {
            'Json': {
                'anyOf': [
                    {
                        'additionalProperties': {'$ref': '#/$defs/Json'},
                        'type': 'object',
                    },
                    {'items': {'$ref': '#/$defs/Json'}, 'type': 'array'},
                    {'type': 'string'},
                    {'type': 'integer'},
                    {'type': 'number'},
                    {'type': 'boolean'},
                    {'type': 'null'},
                ]
            }
        },
        '$ref': '#/$defs/Json',
    }
    """
    ```

    1. 어노테이션은 즉시 평가되므로(그리고 `Json`이 아직 정의되지 않았으므로)
       따옴표로 감싸야 합니다.

=== "Python 3.12 이상 (새 구문)"

    ```python {requires="3.12" upgrade="skip" lint="skip"}
    from pydantic import TypeAdapter

    type Json = dict[str, Json] | list[Json] | str | int | float | bool | None  # (1)!

    ta = TypeAdapter(Json)
    print(ta.json_schema())
    """
    {
        '$defs': {
            'Json': {
                'anyOf': [
                    {
                        'additionalProperties': {'$ref': '#/$defs/Json'},
                        'type': 'object',
                    },
                    {'items': {'$ref': '#/$defs/Json'}, 'type': 'array'},
                    {'type': 'string'},
                    {'type': 'integer'},
                    {'type': 'number'},
                    {'type': 'boolean'},
                    {'type': 'null'},
                ]
            }
        },
        '$ref': '#/$defs/Json',
    }
    """
    ```

    1. 이름 있는 타입 별칭의 값은 지연 평가되므로 전방 어노테이션을 사용할 필요가 없습니다.

!!! tip
    Pydantic은 편의를 위해 [`JsonValue`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.JsonValue) 타입을 정의합니다.

### `__get_pydantic_core_schema__`로 검증 사용자 정의하기 <a name="customizing_validation_with_get_pydantic_core_schema"></a>

Pydantic이 사용자 정의 클래스를 처리하는 방식을 더 광범위하게 사용자 정의하려면, 특히 클래스에 접근할 수 있거나
서브클래싱할 수 있는 경우, 특수한 `__get_pydantic_core_schema__`를 구현하여 Pydantic에 `pydantic-core` 스키마를
생성하는 방법을 알려 줄 수 있습니다.

`pydantic`은 내부적으로 `pydantic-core`를 사용하여 검증과 직렬화를 처리하지만, 이는 Pydantic V2의 새로운 API이므로
향후 조정될 가능성이 가장 높은 영역 중 하나입니다. 따라서 `annotated-types`, `pydantic.Field`, `BeforeValidator` 등이
제공하는 것과 같은 내장 구성 요소를 사용하도록 노력해야 합니다.

`__get_pydantic_core_schema__`는 사용자 정의 타입과 `Annotated`에 넣을 메타데이터 모두에 구현할 수 있습니다.
두 경우 모두 API는 미들웨어와 비슷하며 "wrap" 검증기의 API와 유사합니다. `source_type`(특히 제네릭의 경우 클래스와
반드시 같지는 않음)과 `handler`를 받으며, 타입을 전달하여 `handler`를 호출하면 `Annotated`의 다음 메타데이터를 호출하거나
Pydantic의 내부 스키마 생성을 호출할 수 있습니다.

아무 작업도 하지 않는 가장 단순한 구현은 주어진 타입으로 핸들러를 호출한 다음 그것을 결과로 반환합니다. 핸들러를
호출하기 전에 타입을 수정하거나, 핸들러가 반환한 코어 스키마를 수정하거나, 핸들러를 아예 호출하지 않을 수도
있습니다.

#### 사용자 정의 타입의 메서드로

다음은 `__get_pydantic_core_schema__`를 사용하여 검증 방식을 사용자 정의하는 타입의 예제입니다.
이는 Pydantic V1에서 `__get_validators__`를 구현하는 것과 동등합니다.

```python
from typing import Any

from pydantic_core import CoreSchema, core_schema

from pydantic import GetCoreSchemaHandler, TypeAdapter


class Username(str):
    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: GetCoreSchemaHandler
    ) -> CoreSchema:
        return core_schema.no_info_after_validator_function(cls, handler(str))


ta = TypeAdapter(Username)
res = ta.validate_python('abc')
assert isinstance(res, Username)
assert res == 'abc'
```

사용자 정의 타입의 JSON 스키마를 사용자 정의하는 방법에 대한 자세한 내용은 [JSON 스키마](json_schema.md)를 참조하세요.

#### 어노테이션으로

제네릭 타입 매개변수(타입 시스템을 통해 할 수 있으며 나중에 설명합니다) 이상으로 사용자 정의 타입을 매개변수화하고 싶은 경우가 많습니다. 또는 서브클래스의 인스턴스를 만드는 데 실제로 관심이 없을 수도(또는 원하지 않을 수도) 있습니다. 실제로 원하는 것은 추가 검증만 수행된 원래 타입인 경우입니다.

예를 들어 `pydantic.AfterValidator`([검증과 직렬화 추가하기](#adding-validation-and-serialization) 참조)를 직접 구현한다면 다음과 비슷하게 할 것입니다:

```python
from collections.abc import Callable
from dataclasses import dataclass
from typing import Annotated, Any

from pydantic_core import CoreSchema, core_schema

from pydantic import BaseModel, GetCoreSchemaHandler


@dataclass(frozen=True)  # (1)!
class MyAfterValidator:
    func: Callable[[Any], Any]

    def __get_pydantic_core_schema__(
        self, source_type: Any, handler: GetCoreSchemaHandler
    ) -> CoreSchema:
        return core_schema.no_info_after_validator_function(
            self.func, handler(source_type)
        )


Username = Annotated[str, MyAfterValidator(str.lower)]


class Model(BaseModel):
    name: Username


assert Model(name='ABC').name == 'abc'  # (2)!
```

1. `frozen=True` 지정은 `MyAfterValidator`를 해시 가능하게 만듭니다. 이것이 없으면 `Username | None` 같은 유니언에서 에러가 발생합니다.
2. 이전 예제에서와 달리 타입 검사기가 `Username`에 `'ABC'`를 대입하는 것에 대해 불평하지 않는다는 점에 주목하세요. 타입 검사기는 `Username`을 `str`과 구별되는 타입으로 간주하지 않기 때문입니다.

#### 서드파티 타입 처리하기

앞 섹션의 패턴이 사용되는 또 다른 경우는 서드파티 타입을 처리하는 것입니다.

```python
from typing import Annotated, Any

from pydantic_core import core_schema

from pydantic import (
    BaseModel,
    GetCoreSchemaHandler,
    GetJsonSchemaHandler,
    ValidationError,
)
from pydantic.json_schema import JsonSchemaValue


class ThirdPartyType:
    """
    This is meant to represent a type from a third-party library that wasn't designed with Pydantic
    integration in mind, and so doesn't have a `pydantic_core.CoreSchema` or anything.
    """

    x: int

    def __init__(self):
        self.x = 0


class _ThirdPartyTypePydanticAnnotation:
    @classmethod
    def __get_pydantic_core_schema__(
        cls,
        _source_type: Any,
        _handler: GetCoreSchemaHandler,
    ) -> core_schema.CoreSchema:
        """
        We return a pydantic_core.CoreSchema that behaves in the following ways:

        * ints will be parsed as `ThirdPartyType` instances with the int as the x attribute
        * `ThirdPartyType` instances will be parsed as `ThirdPartyType` instances without any changes
        * Nothing else will pass validation
        * Serialization will always return just an int
        """

        def validate_from_int(value: int) -> ThirdPartyType:
            result = ThirdPartyType()
            result.x = value
            return result

        from_int_schema = core_schema.chain_schema(
            [
                core_schema.int_schema(),
                core_schema.no_info_plain_validator_function(validate_from_int),
            ]
        )

        return core_schema.json_or_python_schema(
            json_schema=from_int_schema,
            python_schema=core_schema.union_schema(
                [
                    # check if it's an instance first before doing any further work
                    core_schema.is_instance_schema(ThirdPartyType),
                    from_int_schema,
                ]
            ),
            serialization=core_schema.plain_serializer_function_ser_schema(
                lambda instance: instance.x
            ),
        )

    @classmethod
    def __get_pydantic_json_schema__(
        cls, _core_schema: core_schema.CoreSchema, handler: GetJsonSchemaHandler
    ) -> JsonSchemaValue:
        # Use the same schema that would be used for `int`
        return handler(core_schema.int_schema())


# We now create an `Annotated` wrapper that we'll use as the annotation for fields on `BaseModel`s, etc.
PydanticThirdPartyType = Annotated[
    ThirdPartyType, _ThirdPartyTypePydanticAnnotation
]


# Create a model class that uses this annotation as a field
class Model(BaseModel):
    third_party_type: PydanticThirdPartyType


# Demonstrate that this field is handled correctly, that ints are parsed into `ThirdPartyType`, and that
# these instances are also "dumped" directly into ints as expected.
m_int = Model(third_party_type=1)
assert isinstance(m_int.third_party_type, ThirdPartyType)
assert m_int.third_party_type.x == 1
assert m_int.model_dump() == {'third_party_type': 1}

# Do the same thing where an instance of ThirdPartyType is passed in
instance = ThirdPartyType()
assert instance.x == 0
instance.x = 10

m_instance = Model(third_party_type=instance)
assert isinstance(m_instance.third_party_type, ThirdPartyType)
assert m_instance.third_party_type.x == 10
assert m_instance.model_dump() == {'third_party_type': 10}

# Demonstrate that validation errors are raised as expected for invalid inputs
try:
    Model(third_party_type='a')
except ValidationError as e:
    print(e)
    """
    2 validation errors for Model
    third_party_type.is-instance[ThirdPartyType]
      Input should be an instance of ThirdPartyType [type=is_instance_of, input_value='a', input_type=str]
    third_party_type.chain[int,function-plain[validate_from_int()]]
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    """


assert Model.model_json_schema() == {
    'properties': {
        'third_party_type': {'title': 'Third Party Type', 'type': 'integer'}
    },
    'required': ['third_party_type'],
    'title': 'Model',
    'type': 'object',
}
```

이 접근 방식을 사용하여 예를 들어 Pandas나 Numpy 타입의 동작을 정의할 수 있습니다.

#### `GetPydanticSchema`를 사용하여 상용구 줄이기

??? api "API 문서"
    [`pydantic.types.GetPydanticSchema`](https://docs.pydantic.dev/2.14/api/types/#pydantic.types.GetPydanticSchema)<br>

마커 클래스를 만드는 위의 예제에는 상당한 양의 상용구 코드가 필요하다는 점을 알 수 있습니다.
많은 단순한 경우 `pydantic.GetPydanticSchema`를 사용하여 이를 크게 줄일 수 있습니다:

```python
from typing import Annotated

from pydantic_core import core_schema

from pydantic import BaseModel, GetPydanticSchema


class Model(BaseModel):
    y: Annotated[
        str,
        GetPydanticSchema(
            lambda tp, handler: core_schema.no_info_after_validator_function(
                lambda x: x * 2, handler(tp)
            )
        ),
    ]


assert Model(y='ab').y == 'abab'
```

#### 요약

정리해 봅시다:

1. Pydantic은 `AfterValidator`와 `Field`처럼 `Annotated`를 통해 타입을 사용자 정의하는 고수준 훅을 제공합니다. 가능하면 이를 사용하세요.
2. 내부적으로 이들은 `pydantic-core`를 사용하여 검증을 사용자 정의하며, `GetPydanticSchema` 또는 `__get_pydantic_core_schema__`가 있는 마커 클래스를 사용하여 여기에 직접 연결할 수 있습니다.
3. 정말로 사용자 정의 타입을 원한다면 타입 자체에 `__get_pydantic_core_schema__`를 구현할 수 있습니다.

### 사용자 정의 제네릭 클래스 처리하기

!!! warning
    이는 처음에는 필요하지 않을 수 있는 고급 기법입니다. 대부분의 경우 표준 Pydantic 모델로
    충분할 것입니다.

[제네릭 클래스](https://docs.python.org/3/library/typing.html#typing.Generic)를 필드 타입으로 사용하고
`__get_pydantic_core_schema__`를 사용하여 "타입 매개변수"(또는 하위 타입)에 기반한
사용자 정의 검증을 수행할 수 있습니다.

하위 타입으로 사용하는 제네릭 클래스에 클래스 메서드 `__get_pydantic_core_schema__`가 있으면,
동작하기 위해 [`arbitrary_types_allowed`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.arbitrary_types_allowed)를 사용할 필요가
없습니다.

`source_type` 매개변수는 `cls` 매개변수와 같지 않으므로, `typing.get_args`(또는 `typing_extensions.get_args`)를 사용하여 제네릭 매개변수를 추출할 수 있습니다.
그런 다음 `handler.generate_schema`를 호출하여 `handler`로 해당 매개변수의 스키마를 생성할 수 있습니다.
`handler(get_args(source_type)[0])` 같은 방식으로 하지 않는 이유는, `Annotated` 메타데이터 등 현재 컨텍스트의 영향을 받은
스키마가 아니라 해당 제네릭 매개변수에 대한 무관한 스키마를 생성하고 싶기 때문이라는 점에 유의하세요.
이는 사용자 정의 타입에서는 덜 중요하지만, 스키마 빌드를 수정하는 어노테이션 메타데이터에서는 매우 중요합니다.

```python
from dataclasses import dataclass
from typing import Any, Generic, TypeVar, get_args, get_origin

from pydantic_core import CoreSchema, core_schema

from pydantic import (
    BaseModel,
    GetCoreSchemaHandler,
    ValidationError,
    ValidatorFunctionWrapHandler,
)

ItemType = TypeVar('ItemType')


# This is not a pydantic model, it's an arbitrary generic class
@dataclass
class Owner(Generic[ItemType]):
    name: str
    item: ItemType

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: GetCoreSchemaHandler
    ) -> CoreSchema:
        origin = get_origin(source_type)
        if origin is None:  # used as `x: Owner` without params
            origin = source_type
            item_tp = Any
        else:
            item_tp = get_args(source_type)[0]
        # both calling handler(...) and handler.generate_schema(...)
        # would work, but prefer the latter for conceptual and consistency reasons
        item_schema = handler.generate_schema(item_tp)

        def val_item(
            v: Owner[Any], handler: ValidatorFunctionWrapHandler
        ) -> Owner[Any]:
            v.item = handler(v.item)
            return v

        python_schema = core_schema.chain_schema(
            # `chain_schema` means do the following steps in order:
            [
                # Ensure the value is an instance of Owner
                core_schema.is_instance_schema(cls),
                # Use the item_schema to validate `items`
                core_schema.no_info_wrap_validator_function(
                    val_item, item_schema
                ),
            ]
        )

        return core_schema.json_or_python_schema(
            # for JSON accept an object with name and item keys
            json_schema=core_schema.chain_schema(
                [
                    core_schema.typed_dict_schema(
                        {
                            'name': core_schema.typed_dict_field(
                                core_schema.str_schema()
                            ),
                            'item': core_schema.typed_dict_field(item_schema),
                        }
                    ),
                    # after validating the json data convert it to python
                    core_schema.no_info_before_validator_function(
                        lambda data: Owner(
                            name=data['name'], item=data['item']
                        ),
                        # note that we reuse the same schema here as below
                        python_schema,
                    ),
                ]
            ),
            python_schema=python_schema,
        )


class Car(BaseModel):
    color: str


class House(BaseModel):
    rooms: int


class Model(BaseModel):
    car_owner: Owner[Car]
    home_owner: Owner[House]


model = Model(
    car_owner=Owner(name='John', item=Car(color='black')),
    home_owner=Owner(name='James', item=House(rooms=3)),
)
print(model)
"""
car_owner=Owner(name='John', item=Car(color='black')) home_owner=Owner(name='James', item=House(rooms=3))
"""

try:
    # If the values of the sub-types are invalid, we get an error
    Model(
        car_owner=Owner(name='John', item=House(rooms=3)),
        home_owner=Owner(name='James', item=Car(color='black')),
    )
except ValidationError as e:
    print(e)
    """
    2 validation errors for Model
    wine
      Input should be a valid number, unable to parse string as a number [type=float_parsing, input_value='Kinda good', input_type=str]
    cheese
      Input should be a valid boolean, unable to interpret input [type=bool_parsing, input_value='yeah', input_type=str]
    """

# Similarly with JSON
model = Model.model_validate_json(
    '{"car_owner":{"name":"John","item":{"color":"black"}},"home_owner":{"name":"James","item":{"rooms":3}}}'
)
print(model)
"""
car_owner=Owner(name='John', item=Car(color='black')) home_owner=Owner(name='James', item=House(rooms=3))
"""

try:
    Model.model_validate_json(
        '{"car_owner":{"name":"John","item":{"rooms":3}},"home_owner":{"name":"James","item":{"color":"black"}}}'
    )
except ValidationError as e:
    print(e)
    """
    2 validation errors for Model
    car_owner.item.color
      Field required [type=missing, input_value={'rooms': 3}, input_type=dict]
    home_owner.item.rooms
      Field required [type=missing, input_value={'color': 'black'}, input_type=dict]
    """
```

#### 제네릭 컨테이너

같은 아이디어를 적용하여 사용자 정의 `Sequence` 타입 같은 제네릭 컨테이너 타입을 만들 수 있습니다:

```python
from collections.abc import Sequence
from typing import Any, TypeVar, get_args

from pydantic_core import ValidationError, core_schema

from pydantic import BaseModel, GetCoreSchemaHandler

T = TypeVar('T')


class MySequence(Sequence[T]):
    def __init__(self, v: Sequence[T]):
        self.v = v

    def __getitem__(self, i):
        return self.v[i]

    def __len__(self):
        return len(self.v)

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source: Any, handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        instance_schema = core_schema.is_instance_schema(cls)

        args = get_args(source)
        if args:
            # replace the type and rely on Pydantic to generate the right schema
            # for `Sequence`
            sequence_t_schema = handler.generate_schema(Sequence[args[0]])
        else:
            sequence_t_schema = handler.generate_schema(Sequence)

        non_instance_schema = core_schema.no_info_after_validator_function(
            MySequence, sequence_t_schema
        )
        return core_schema.union_schema([instance_schema, non_instance_schema])


class M(BaseModel):
    model_config = dict(validate_default=True)

    s1: MySequence = [3]


m = M()
print(m)
#> s1=<__main__.MySequence object at 0x0123456789ab>
print(m.s1.v)
#> [3]


class M(BaseModel):
    s1: MySequence[int]


M(s1=[1])
try:
    M(s1=['a'])
except ValidationError as exc:
    print(exc)
    """
    2 validation errors for M
    s1.is-instance[MySequence]
      Input should be an instance of MySequence [type=is_instance_of, input_value=['a'], input_type=list]
    s1.function-after[MySequence(), json-or-python[json=list[int],python=chain[is-instance[Sequence],function-wrap[sequence_validator()]]]].0
      Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
    """
```

### 필드 이름에 접근하기

!!!note
    이는 Pydantic V2부터 V2.3까지는 불가능했으며, Pydantic V2.4에서 [다시 추가](https://github.com/pydantic/pydantic/pull/7542)되었습니다.

Pydantic V2.4부터 `__get_pydantic_core_schema__` 안에서 `handler.field_name`을 통해 필드 이름에 접근할 수 있으며,
이를 통해 `info.field_name`에서 사용할 수 있는 필드 이름을 설정할 수 있습니다.

```python
from typing import Any

from pydantic_core import core_schema

from pydantic import BaseModel, GetCoreSchemaHandler, ValidationInfo


class CustomType:
    """Custom type that stores the field it was used in."""

    def __init__(self, value: int, field_name: str):
        self.value = value
        self.field_name = field_name

    def __repr__(self):
        return f'CustomType<{self.value} {self.field_name!r}>'

    @classmethod
    def validate(cls, value: int, info: ValidationInfo):
        return cls(value, info.field_name)

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        return core_schema.with_info_after_validator_function(
            cls.validate, handler(int)
        )


class MyModel(BaseModel):
    my_field: CustomType


m = MyModel(my_field=1)
print(m.my_field)
#> CustomType<1 'my_field'>
```

[`AfterValidator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.functional_validators.AfterValidator)처럼 `Annotated`와 함께 사용하는 마커에서도 `field_name`에 접근할 수 있습니다.

```python
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ValidationInfo


def my_validators(value: int, info: ValidationInfo):
    return f'<{value} {info.field_name!r}>'


class MyModel(BaseModel):
    my_field: Annotated[int, AfterValidator(my_validators)]


m = MyModel(my_field=1)
print(m.my_field)
#> <1 'my_field'>
```
