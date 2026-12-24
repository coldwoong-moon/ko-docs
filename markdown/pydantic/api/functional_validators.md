<!-- 원문: https://docs.pydantic.dev/2.14/api/functional_validators/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 함수형 검증기

<a id="pydantic.functional_validators"></a>

이 모듈은 검증과 관련된 클래스와 함수를 담고 있습니다.

## `ModelAfterValidatorWithoutInfo` {#pydantic.functional_validators.ModelAfterValidatorWithoutInfo}

`module-attribute`

```python
ModelAfterValidatorWithoutInfo: TypeAlias = Callable[[_ModelType], _ModelType]
```

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='after'`이고 함수에 info 인수가 없을 때 사용됩니다.

## `ModelAfterValidator` {#pydantic.functional_validators.ModelAfterValidator}

`module-attribute`

```python
ModelAfterValidator: TypeAlias = Callable[[_ModelType, core_schema.ValidationInfo[Any]], _ModelType]
```

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='after'`일 때 사용됩니다.

## `AfterValidator` {#pydantic.functional_validators.AfterValidator}

`dataclass`

```python
AfterValidator(
    func: core_schema.NoInfoValidatorFunction | core_schema.WithInfoValidatorFunction,
)
```

!!! abstract "사용법 문서"
    [필드 *after* 검증기](../concepts/validators.md#field-after-validator)

내부 검증 로직 **이후에** 검증을 적용해야 함을 나타내는 메타데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.NoInfoValidatorFunction \| core_schema.WithInfoValidatorFunction` | 검증기 함수입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic import AfterValidator, BaseModel, ValidationError

    MyInt = Annotated[int, AfterValidator(lambda v: v + 1)]

    class Model(BaseModel):
        a: MyInt

    print(Model(a=1).a)
    #> 2

    try:
        Model(a='a')
    except ValidationError as e:
        print(e.json(indent=2))
        '''
        [
          {
            "type": "int_parsing",
            "loc": [
              "a"
            ],
            "msg": "Input should be a valid integer, unable to parse string as an integer",
            "input": "a",
            "url": "https://errors.pydantic.dev/2/v/int_parsing"
          }
        ]
        '''
    ```

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `BeforeValidator` {#pydantic.functional_validators.BeforeValidator}

`dataclass`

```python
BeforeValidator(
    func: core_schema.NoInfoValidatorFunction | core_schema.WithInfoValidatorFunction,
    json_schema_input_type: Any = PydanticUndefined,
)
```

!!! abstract "사용법 문서"
    [필드 *before* 검증기](../concepts/validators.md#field-before-validator)

내부 검증 로직 **이전에** 검증을 적용해야 함을 나타내는 메타데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.NoInfoValidatorFunction \| core_schema.WithInfoValidatorFunction` | 검증기 함수입니다. |
| `json_schema_input_type` | `Any` | (검증 모드에서) 적절한 JSON 스키마를 생성하는 데 사용되는 입력 타입입니다. 실제 입력 타입은 `Any`입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic import BaseModel, BeforeValidator

    MyInt = Annotated[int, BeforeValidator(lambda v: v + 1)]

    class Model(BaseModel):
        a: MyInt

    print(Model(a=1).a)
    #> 2

    try:
        Model(a='a')
    except TypeError as e:
        print(e)
        #> can only concatenate str (not "int") to str
    ```

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `PlainValidator` {#pydantic.functional_validators.PlainValidator}

`dataclass`

```python
PlainValidator(
    func: core_schema.NoInfoValidatorFunction | core_schema.WithInfoValidatorFunction,
    json_schema_input_type: Any = Any,
)
```

!!! abstract "사용법 문서"
    [필드 *plain* 검증기](../concepts/validators.md#field-plain-validator)

내부 검증 로직 **대신** 검증을 적용해야 함을 나타내는 메타데이터 클래스입니다.

!!! note
    v2.9 이전에는 `PlainValidator`가 `mode='validation'`의 JSON 스키마 생성과 항상 호환되지는 않았습니다. 이제 `json_schema_input_type` 인수를 사용하여 `mode='validation'`(기본값)일 때 JSON 스키마에 사용할 함수의 입력 타입을 지정할 수 있습니다. 자세한 내용은 아래 예제를 참고하세요.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.NoInfoValidatorFunction \| core_schema.WithInfoValidatorFunction` | 검증기 함수입니다. |
| `json_schema_input_type` | `Any` | (검증 모드에서) 적절한 JSON 스키마를 생성하는 데 사용되는 입력 타입입니다. 실제 입력 타입은 `Any`입니다. |

!!! example "Example"
    ```python
    from typing import Annotated

    from pydantic import BaseModel, PlainValidator

    def validate(v: object) -> int:
        if not isinstance(v, (int, str)):
            raise ValueError(f'Expected int or str, got {type(v)}')

        return int(v) + 1

    MyInt = Annotated[
        int,
        PlainValidator(validate, json_schema_input_type=str | int),  # (1)!
    ]

    class Model(BaseModel):
        a: MyInt

    print(Model(a='1').a)
    #> 2

    print(Model(a=1).a)
    #> 2
    ```

    1. 이 예제에서는 `json_schema_input_type`을 `Union[str, int]`로 지정했습니다. 이는 검증 모드에서 `a` 필드의 입력 타입이
    [`str`](../../python/builtins/stdtypes.md#str) 또는 [`int`](../../python/builtins/functions.md#int)일 수 있음을 JSON 스키마 생성기에 알려 줍니다.

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `WrapValidator` {#pydantic.functional_validators.WrapValidator}

`dataclass`

```python
WrapValidator(
    func: core_schema.NoInfoWrapValidatorFunction | core_schema.WithInfoWrapValidatorFunction,
    json_schema_input_type: Any = PydanticUndefined,
)
```

!!! abstract "사용법 문서"
    [필드 *wrap* 검증기](../concepts/validators.md#field-wrap-validator)

내부 검증 로직을 **감싸는** 검증을 적용해야 함을 나타내는 메타데이터 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.NoInfoWrapValidatorFunction \| core_schema.WithInfoWrapValidatorFunction` | 검증기 함수입니다. |
| `json_schema_input_type` | `Any` | (검증 모드에서) 적절한 JSON 스키마를 생성하는 데 사용되는 입력 타입입니다. 실제 입력 타입은 `Any`입니다. |

```python
from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, ValidationError, WrapValidator

def validate_timestamp(v, handler):
    if v == 'now':
        # we don't want to bother with further validation, just return the new value
        return datetime.now()
    try:
        return handler(v)
    except ValidationError:
        # validation failed, in this case we want to return a default value
        return datetime(2000, 1, 1)

MyTimestamp = Annotated[datetime, WrapValidator(validate_timestamp)]

class Model(BaseModel):
    a: MyTimestamp

print(Model(a='now').a)
#> 2032-01-02 03:04:05.000006
print(Model(a='invalid').a)
#> 2000-01-01 00:00:00
```

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `ModelWrapValidatorHandler` {#pydantic.functional_validators.ModelWrapValidatorHandler}

기반 클래스: `core_schema.ValidatorFunctionWrapHandler`, `Protocol[_ModelTypeCo]`

`@model_validator` 데코레이터가 적용된 함수의 핸들러 인수 타입입니다. `mode='wrap'`일 때 사용됩니다.

## `ModelWrapValidatorWithoutInfo` {#pydantic.functional_validators.ModelWrapValidatorWithoutInfo}

기반 클래스: `Protocol[_ModelType]`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='wrap'`이고 함수에 info 인수가 없을 때 사용됩니다.

## `ModelWrapValidator` {#pydantic.functional_validators.ModelWrapValidator}

기반 클래스: `Protocol[_ModelType]`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='wrap'`일 때 사용됩니다.

## `FreeModelBeforeValidatorWithoutInfo` {#pydantic.functional_validators.FreeModelBeforeValidatorWithoutInfo}

기반 클래스: `Protocol`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='before'`이고 함수에 info 인수가 없을 때 사용됩니다.

## `ModelBeforeValidatorWithoutInfo` {#pydantic.functional_validators.ModelBeforeValidatorWithoutInfo}

기반 클래스: `Protocol`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='before'`이고 함수에 info 인수가 없을 때 사용됩니다.

## `FreeModelBeforeValidator` {#pydantic.functional_validators.FreeModelBeforeValidator}

기반 클래스: `Protocol`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='before'`일 때 사용됩니다.

## `ModelBeforeValidator` {#pydantic.functional_validators.ModelBeforeValidator}

기반 클래스: `Protocol`

`@model_validator` 데코레이터가 적용된 함수의 시그니처입니다. `mode='before'`일 때 사용됩니다.

## `InstanceOf` {#pydantic.functional_validators.InstanceOf}

`dataclass`

```python
InstanceOf()
```

주어진 클래스의 인스턴스인 타입을 어노테이션하기 위한 제네릭 타입입니다.

!!! example "Example"
    ```python
    from pydantic import BaseModel, InstanceOf

    class Foo:
        ...

    class Bar(BaseModel):
        foo: InstanceOf[Foo]

    Bar(foo=Foo())
    try:
        Bar(foo=42)
    except ValidationError as e:
        print(e)
        """
        [
        │   {
        │   │   'type': 'is_instance_of',
        │   │   'loc': ('foo',),
        │   │   'msg': 'Input should be an instance of Foo',
        │   │   'input': 42,
        │   │   'ctx': {'class': 'Foo'},
        │   │   'url': 'https://errors.pydantic.dev/0.38.0/v/is_instance_of'
        │   }
        ]
        """
    ```

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `SkipValidation` {#pydantic.functional_validators.SkipValidation}

`dataclass`

```python
SkipValidation()
```

이것을 어노테이션으로 적용하면(예: `x: Annotated[int, SkipValidation]`) 검증을 건너뜁니다. `Annotated[int, SkipValidation]`의 축약형으로 `SkipValidation[int]`를 사용할 수도 있습니다.

문서화/IDE/타입 검사 목적으로 타입 어노테이션을 사용하고 싶고, 하나 이상의 필드에서 검증을 건너뛰어도 안전하다는 것을 알고 있는 경우에 유용할 수 있습니다.

이것은 검증 스키마를 `any_schema`로 변환하므로, 이후에 어노테이션으로 적용되는 변환이 예상한 효과를 내지 않을 수 있습니다. 따라서 이 어노테이션을 사용할 때는 일반적으로 타입에 적용되는 마지막 어노테이션이어야 합니다.

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py)

## `ValidateAs` {#pydantic.functional_validators.ValidateAs}

```python
ValidateAs(
    from_type: TypeForm[_FromTypeT],
    /,
    instantiation_hook: Callable[[_FromTypeT], Any],
)
```

Pydantic이 기본으로 지원하는 타입으로부터 사용자 정의 타입을 검증하기 위한 도우미 클래스입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `from_type` | `TypeForm[_FromTypeT]` | 검증을 수행하는 데 사용할, Pydantic이 기본으로 지원하는 타입입니다. | *필수* |
| `instantiation_hook` | `Callable[[_FromTypeT], Any]` | 검증된 타입을 인수로 받아 값이 채워진 사용자 정의 타입을 반환하는 콜러블입니다. | *필수* |

!!! example "Example"
    ```python {lint="skip"}
    from typing import Annotated

    from pydantic import BaseModel, TypeAdapter, ValidateAs

    class MyCls:
        def __init__(self, a: int) -> None:
            self.a = a

        def __repr__(self) -> str:
            return f"MyCls(a={self.a})"

    class Model(BaseModel):
        a: int

    ta = TypeAdapter(
        Annotated[MyCls, ValidateAs(Model, lambda v: MyCls(a=v.a))]
    )

    print(ta.validate_python({'a': 1}))
    #> MyCls(a=1)
    ```

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py#L895-L897)

## `field_validator` {#pydantic.functional_validators.field_validator}

```python
field_validator(
    field: str,
    /,
    *fields: str,
    mode: Literal['wrap'],
    check_fields: bool | None = ...,
    json_schema_input_type: Any = ...,
) -> Callable[[_V2WrapValidatorType], _V2WrapValidatorType]
field_validator(
    field: str,
    /,
    *fields: str,
    mode: Literal['before', 'plain'],
    check_fields: bool | None = ...,
    json_schema_input_type: Any = ...,
) -> Callable[[_V2BeforeAfterOrPlainValidatorType], _V2BeforeAfterOrPlainValidatorType]
field_validator(
    field: str,
    /,
    *fields: str,
    mode: Literal['after'] = ...,
    check_fields: bool | None = ...,
) -> Callable[[_V2BeforeAfterOrPlainValidatorType], _V2BeforeAfterOrPlainValidatorType]
field_validator(
    field: str,
    /,
    *fields: str,
    mode: FieldValidatorModes = 'after',
    check_fields: bool | None = None,
    json_schema_input_type: Any = PydanticUndefined,
) -> Callable[[Any], Any]
```

!!! abstract "사용법 문서"
    [필드 검증기](../concepts/validators.md#field-validators)

클래스의 메서드에 적용하여 필드를 검증하는 데 사용해야 함을 나타내는 데코레이터입니다.

사용 예:
```python
from typing import Any

from pydantic import (
    BaseModel,
    ValidationError,
    field_validator,
)

class Model(BaseModel):
    a: str

    @field_validator('a')
    @classmethod
    def ensure_foobar(cls, v: Any):
        if 'foobar' not in v:
            raise ValueError('"foobar" not found in a')
        return v

print(repr(Model(a='this is foobar good')))
#> Model(a='this is foobar good')

try:
    Model(a='snap')
except ValidationError as exc_info:
    print(exc_info)
    '''
    1 validation error for Model
    a
      Value error, "foobar" not found in a [type=value_error, input_value='snap', input_type=str]
    '''
```

더 자세한 예제는 [필드 검증기](../concepts/validators.md#field-validators)를 참고하세요.

필드 검증기에서 발생한 오류는 모델의 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)에 포함됩니다. 실행 중인 애플리케이션에서는 [Logfire](../integrations/logfire.md)로 실패한 각 검증이 거부한 입력을 기록할 수 있습니다. [검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `*fields` | `str` | 검증기를 적용할 필드 이름입니다. | `()` |
| `mode` | `FieldValidatorModes` | 검증 전에 필드를 검증할지, 검증 후에 검증할지 지정합니다. | `'after'` |
| `check_fields` | `bool \| None` | 필드가 모델에 실제로 존재하는지 확인할지 여부입니다. | `None` |
| `json_schema_input_type` | `Any` | 함수의 입력 타입입니다. (검증 모드에서) 적절한 JSON 스키마를 생성하는 데만 사용되며, `mode`가 `'before'`, `'plain'` 또는 `'wrap'`일 때만 지정할 수 있습니다. | `PydanticUndefined` |

**예외:**

- `PydanticUserError`

    - 데코레이터를 인수 없이 사용한 경우(필드 이름을 하나 이상 제공해야 합니다).
    - 제공된 필드 이름이 문자열이 아닌 경우.
    - 지원되지 않는 `mode`와 함께 `json_schema_input_type`을 제공한 경우.
    - 데코레이터를 인스턴스 메서드에 적용한 경우.

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py#L410-L520)

## `model_validator` {#pydantic.functional_validators.model_validator}

```python
model_validator(
    *,
    mode: Literal['wrap'],
) -> Callable[[_AnyModelWrapValidator[_ModelType]], _decorators.PydanticDescriptorProxy[_decorators.ModelValidatorDecoratorInfo]]
model_validator(
    *,
    mode: Literal['before'],
) -> Callable[[_AnyModelBeforeValidator], _decorators.PydanticDescriptorProxy[_decorators.ModelValidatorDecoratorInfo]]
model_validator(
    *,
    mode: Literal['after'],
) -> Callable[[_AnyModelAfterValidator[_ModelType]], _decorators.PydanticDescriptorProxy[_decorators.ModelValidatorDecoratorInfo]]
model_validator(*, mode: Literal['wrap', 'before', 'after']) -> Any
```

!!! abstract "사용법 문서"
    [모델 검증기](../concepts/validators.md#model-validators)

검증 목적으로 모델 메서드에 적용하는 데코레이터입니다.

사용 예:
```python
from typing_extensions import Self

from pydantic import BaseModel, ValidationError, model_validator

class Square(BaseModel):
    width: float
    height: float

    @model_validator(mode='after')
    def verify_square(self) -> Self:
        if self.width != self.height:
            raise ValueError('width and height do not match')
        return self

s = Square(width=1, height=1)
print(repr(s))
#> Square(width=1.0, height=1.0)

try:
    Square(width=1, height=2)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Square
      Value error, width and height do not match [type=value_error, input_value={'width': 1, 'height': 2}, input_type=dict]
    '''
```

더 자세한 예제는 [모델 검증기](../concepts/validators.md#model-validators)를 참고하세요.

위와 같은 필드 간 규칙은 예상하지 못한 값의 조합에서 실패하는 경향이 있습니다. 그 결과로 발생하는 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)에는 실패한 입력이 포함됩니다. [Logfire](../integrations/logfire.md)는 이러한 실패를 트레이스 컨텍스트와 함께 보존하므로 실행 중인 애플리케이션에서 패턴을 조사할 수 있습니다([검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요).

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `mode` | `Literal['wrap', 'before', 'after']` | 검증 모드를 지정하는 필수 문자열 리터럴입니다. 'wrap', 'before', 'after' 중 하나일 수 있습니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 모델 검증기로 사용할 함수에 적용할 수 있는 데코레이터입니다. |

소스 코드: [`pydantic/functional_validators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_validators.py#L677-L748)
