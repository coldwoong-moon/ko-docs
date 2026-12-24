<!-- 원문: https://docs.pydantic.dev/2.14/api/config/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 구성

<a id="pydantic.config"></a>

Pydantic 모델의 구성입니다.

## `ConfigDict` {#pydantic.config.ConfigDict}

기반 클래스: `TypedDict`

Pydantic의 동작을 구성하기 위한 TypedDict입니다.

### `title` {#pydantic.config.ConfigDict.title}

`instance-attribute`

```python
title: str | None
```

생성된 JSON 스키마의 제목이며, 기본값은 모델의 이름입니다.

### `model_title_generator` {#pydantic.config.ConfigDict.model_title_generator}

`instance-attribute`

```python
model_title_generator: Callable[[type], str] | None
```

모델 클래스를 받아 그 제목을 반환하는 콜러블입니다. 기본값은 `None`입니다.

### `field_title_generator` {#pydantic.config.ConfigDict.field_title_generator}

`instance-attribute`

```python
field_title_generator: Callable[[str, FieldInfo | ComputedFieldInfo], str] | None
```

필드의 이름과 정보를 받아 그 제목을 반환하는 콜러블입니다. 기본값은 `None`입니다.

### `str_to_lower` {#pydantic.config.ConfigDict.str_to_lower}

`instance-attribute`

```python
str_to_lower: bool
```

str 타입의 모든 문자를 소문자로 변환할지 여부입니다. 기본값은 `False`입니다.

### `str_to_upper` {#pydantic.config.ConfigDict.str_to_upper}

`instance-attribute`

```python
str_to_upper: bool
```

str 타입의 모든 문자를 대문자로 변환할지 여부입니다. 기본값은 `False`입니다.

### `str_strip_whitespace` {#pydantic.config.ConfigDict.str_strip_whitespace}

`instance-attribute`

```python
str_strip_whitespace: bool
```

str 타입의 앞뒤 공백을 제거할지 여부입니다.

### `str_min_length` {#pydantic.config.ConfigDict.str_min_length}

`instance-attribute`

```python
str_min_length: int
```

str 타입의 최소 길이입니다. 기본값은 `0`입니다.

### `str_max_length` {#pydantic.config.ConfigDict.str_max_length}

`instance-attribute`

```python
str_max_length: int | None
```

str 타입의 최대 길이입니다. 기본값은 `None`입니다.

### `extra` {#pydantic.config.ConfigDict.extra}

`instance-attribute`

```python
extra: ExtraValues | None
```

모델 초기화 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 기본값은 `'ignore'`입니다.

세 가지 구성 값을 사용할 수 있습니다.

- `'ignore'`: 추가 데이터를 제공해도 무시됩니다(기본값).
  ```python
  from pydantic import BaseModel, ConfigDict

  class User(BaseModel):
      model_config = ConfigDict(extra='ignore')  # (1)!

      name: str

  user = User(name='John Doe', age=20)  # (2)!
  print(user)
  #> name='John Doe'
  ```

    1. 이것이 기본 동작입니다.
    2. `age` 인수는 무시됩니다.

- `'forbid'`: 추가 데이터를 제공하는 것이 허용되지 않으며, 제공하는 경우
  [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.
  ```python
  from pydantic import BaseModel, ConfigDict, ValidationError

  class Model(BaseModel):
      x: int

      model_config = ConfigDict(extra='forbid')

  try:
      Model(x=1, y='a')
  except ValidationError as exc:
      print(exc)
      """
      1 validation error for Model
      y
        Extra inputs are not permitted [type=extra_forbidden, input_value='a', input_type=str]
      """
  ```

- `'allow'`: 추가 데이터를 제공하는 것이 허용되며 `__pydantic_extra__` 딕셔너리 어트리뷰트에 저장됩니다.
  ```python
  from pydantic import BaseModel, ConfigDict

  class Model(BaseModel):
      x: int

      model_config = ConfigDict(extra='allow')

  m = Model(x=1, y='a')
  assert m.__pydantic_extra__ == {'y': 'a'}
  ```
  기본적으로 이러한 추가 항목에는 검증이 적용되지 않지만, `__pydantic_extra__`의 타입 어노테이션을 재정의하여 값의 타입을 설정할 수 있습니다.
  ```python
  from pydantic import BaseModel, ConfigDict, Field, ValidationError

  class Model(BaseModel):
      __pydantic_extra__: dict[str, int] = Field(init=False)  # (1)!

      x: int

      model_config = ConfigDict(extra='allow')

  try:
      Model(x=1, y='a')
  except ValidationError as exc:
      print(exc)
      """
      1 validation error for Model
      y
        Input should be a valid integer, unable to parse string as an integer [type=int_parsing, input_value='a', input_type=str]
      """

  m = Model(x=1, y='2')
  assert m.x == 1
  assert m.y == 2
  assert m.model_dump() == {'x': 1, 'y': 2}
  assert m.__pydantic_extra__ == {'y': 2}
  ```

    1. `= Field(init=False)`는 런타임에는 아무 효과가 없지만, 타입 검사기가 `__pydantic_extra__` 필드를 모델의
       `__init__` 메서드 매개변수에 포함하지 않도록 합니다.

모델에 `extra` 구성 값을 지정하는 것 외에, 검증 메서드의 인수로 제공할 수도 있습니다. 이렇게 하면 모델에 설정된 `extra` 구성 값이 재정의됩니다.
```python
from pydantic import BaseModel, ConfigDict, ValidationError

class Model(BaseModel):
    x: int
    model_config = ConfigDict(extra="allow")

try:
    # Override model config and forbid extra fields just this time
    Model.model_validate({"x": 1, "y": 2}, extra="forbid")
except ValidationError as exc:
    print(exc)
    """
    1 validation error for Model
    y
      Extra inputs are not permitted [type=extra_forbidden, input_value=2, input_type=int]
    """
```

### `frozen` {#pydantic.config.ConfigDict.frozen}

`instance-attribute`

```python
frozen: bool
```

모델이 유사 불변(faux-immutable)인지, 즉 `__setattr__`이 허용되는지 여부이며, 모델의 `__hash__()` 메서드도 생성합니다. 이렇게 하면 모든 어트리뷰트가 해시 가능한 경우 모델의 인스턴스도 해시 가능해질 수 있습니다. 기본값은 `False`입니다.

!!! note "Note"
    V1에서는 이 설정의 반대 설정을 `allow_mutation`이라고 했으며, 기본값은 `True`였습니다.

### `populate_by_name` {#pydantic.config.ConfigDict.populate_by_name}

`instance-attribute`

```python
populate_by_name: bool
```

별칭이 있는 필드를 별칭뿐 아니라 모델 어트리뷰트로 주어진 이름으로도 채울 수 있는지 여부입니다. 기본값은 `False`입니다.

!!! warning
    `populate_by_name`은 v2.11 이상에서 사용이 권장되지 않으며 v3에서 사용 중단될 예정입니다. 대신 [`validate_by_name`](#pydantic.config.ConfigDict.validate_by_name) 구성 설정을 사용해야 합니다.

    `validate_by_name=True`이고 `validate_by_alias=True`이면 이전의 `populate_by_name=True` 동작과 엄밀하게 동일합니다.

    v2.11에서는 검증 동작을 더 세밀하게 제어할 수 있는 [`validate_by_alias`](#pydantic.config.ConfigDict.validate_by_alias) 설정도 도입했습니다.

    새 설정을 사용하여 같은 동작을 얻는 방법은 다음과 같습니다.

    ```python
    from pydantic import BaseModel, ConfigDict, Field

    class Model(BaseModel):
        model_config = ConfigDict(validate_by_name=True, validate_by_alias=True)

        my_field: str = Field(alias='my_alias')  # (1)!

    m = Model(my_alias='foo')  # (2)!
    print(m)
    #> my_field='foo'

    m = Model(my_field='foo')  # (3)!
    print(m)
    #> my_field='foo'
    ```

    1. 필드 `'my_field'`에는 별칭 `'my_alias'`가 있습니다.
    2. 모델이 별칭 `'my_alias'`로 채워집니다.
    3. 모델이 어트리뷰트 이름 `'my_field'`로 채워집니다.

### `use_enum_values` {#pydantic.config.ConfigDict.use_enum_values}

`instance-attribute`

```python
use_enum_values: bool
```

원시 열거형 대신 열거형의 [`value`](../../python/library/enum.md#enum.Enum.value) 프로퍼티로 모델을 채울지 여부입니다. 나중에 값을 직렬화하려는 경우에 유용할 수 있습니다. 기본값은 `False`입니다.

!!! note
    열거형으로 타입이 지정된 필드에 기본값이 있는 경우, `use_enum_values` 플래그가 기본값에 적용되도록 하려면 [`validate_default`](#pydantic.config.ConfigDict.validate_default) 구성을 설정해야 합니다. 열거형의 값을 추출하는 작업은 직렬화가 아니라 검증 중에 이루어지기 때문입니다.

```python
from enum import Enum

from pydantic import BaseModel, ConfigDict, Field

class SomeEnum(Enum):
    FOO = 'foo'
    BAR = 'bar'
    BAZ = 'baz'

class SomeModel(BaseModel):
    model_config = ConfigDict(use_enum_values=True)

    some_enum: SomeEnum
    another_enum: SomeEnum | None = Field(
        default=SomeEnum.FOO, validate_default=True
    )

model1 = SomeModel(some_enum=SomeEnum.BAR)
print(model1.model_dump())
#> {'some_enum': 'bar', 'another_enum': 'foo'}

model2 = SomeModel(some_enum=SomeEnum.BAR, another_enum=SomeEnum.BAZ)
print(model2.model_dump())
#> {'some_enum': 'bar', 'another_enum': 'baz'}
```

### `validate_assignment` {#pydantic.config.ConfigDict.validate_assignment}

`instance-attribute`

```python
validate_assignment: bool
```

모델이 변경될 때 데이터를 검증할지 여부입니다. 기본값은 `False`입니다.

Pydantic의 기본 동작은 모델이 생성될 때 데이터를 검증하는 것입니다.

모델이 생성된 후 사용자가 데이터를 변경해도 모델은 다시 검증되지 *않습니다*.

```python
from pydantic import BaseModel

class User(BaseModel):
    name: str

user = User(name='John Doe')  # (1)!
print(user)
#> name='John Doe'
user.name = 123  # (1)!
print(user)
#> name=123
```

1. 검증은 모델이 생성될 때만 이루어집니다.
2. 데이터가 변경될 때는 검증이 이루어지지 않습니다.

데이터가 변경될 때 모델을 다시 검증하려면 `validate_assignment=True`를 사용할 수 있습니다.

```python
from pydantic import BaseModel, ValidationError

class User(BaseModel, validate_assignment=True):  # (1)!
    name: str

user = User(name='John Doe')  # (2)!
print(user)
#> name='John Doe'
try:
    user.name = 123  # (3)!
except ValidationError as e:
    print(e)
    '''
    1 validation error for User
    name
      Input should be a valid string [type=string_type, input_value=123, input_type=int]
    '''
```

1. 클래스 키워드 인수 또는 `model_config`를 사용하여 `validate_assignment=True`를 설정할 수 있습니다.
2. 모델이 생성될 때 검증이 이루어집니다.
3. 데이터가 변경될 때*도* 검증이 이루어집니다.

### `arbitrary_types_allowed` {#pydantic.config.ConfigDict.arbitrary_types_allowed}

`instance-attribute`

```python
arbitrary_types_allowed: bool
```

필드 타입에 임의의 타입을 허용할지 여부입니다. 기본값은 `False`입니다.

```python
from pydantic import BaseModel, ConfigDict, ValidationError

# This is not a pydantic model, it's an arbitrary class
class Pet:
    def __init__(self, name: str):
        self.name = name

class Model(BaseModel):
    model_config = ConfigDict(arbitrary_types_allowed=True)

    pet: Pet
    owner: str

pet = Pet(name='Hedwig')
# A simple check of instance type is used to validate the data
model = Model(owner='Harry', pet=pet)
print(model)
#> pet=<__main__.Pet object at 0x0123456789ab> owner='Harry'
print(model.pet)
#> <__main__.Pet object at 0x0123456789ab>
print(model.pet.name)
#> Hedwig
print(type(model.pet))
#> <class '__main__.Pet'>
try:
    # If the value is not an instance of the type, it's invalid
    Model(owner='Harry', pet='Hedwig')
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    pet
      Input should be an instance of Pet [type=is_instance_of, input_value='Hedwig', input_type=str]
    '''

# Nothing in the instance of the arbitrary type is checked
# Here name probably should have been a str, but it's not validated
pet2 = Pet(name=42)
model2 = Model(owner='Harry', pet=pet2)
print(model2)
#> pet=<__main__.Pet object at 0x0123456789ab> owner='Harry'
print(model2.pet)
#> <__main__.Pet object at 0x0123456789ab>
print(model2.pet.name)
#> 42
print(type(model2.pet))
#> <class '__main__.Pet'>
```

### `from_attributes` {#pydantic.config.ConfigDict.from_attributes}

`instance-attribute`

```python
from_attributes: bool
```

모델을 구성하고 태그된 유니온의 판별자를 찾을 때 Python 객체의 어트리뷰트를 사용할지 여부입니다.

### `loc_by_alias` {#pydantic.config.ConfigDict.loc_by_alias}

`instance-attribute`

```python
loc_by_alias: bool
```

오류의 `loc`에 필드의 이름 대신 데이터에 제공된 실제 키(예: 별칭)를 사용할지 여부입니다. 기본값은 `True`입니다.

### `alias_generator` {#pydantic.config.ConfigDict.alias_generator}

`instance-attribute`

```python
alias_generator: Callable[[str], str] | AliasGenerator | None
```

필드 이름을 받아 그 별칭을 반환하는 콜러블 또는 [`AliasGenerator`](aliases.md#pydantic.aliases.AliasGenerator)의 인스턴스입니다. 기본값은 `None`입니다.

콜러블을 사용하면 별칭 생성기가 검증과 직렬화 모두에 사용됩니다. 검증과 직렬화에 서로 다른 별칭 생성기를 사용하려면 대신 [`AliasGenerator`](aliases.md#pydantic.aliases.AliasGenerator)를 사용할 수 있습니다.

데이터 소스의 필드 이름이 코드 스타일과 맞지 않는 경우(예: CamelCase 필드), `alias_generator`를 사용하여 별칭을 자동으로 생성할 수 있습니다. 다음은 기본적인 콜러블을 사용하는 예제입니다.

```python
from pydantic import BaseModel, ConfigDict
from pydantic.alias_generators import to_pascal

class Voice(BaseModel):
    model_config = ConfigDict(alias_generator=to_pascal)

    name: str
    language_code: str

voice = Voice(Name='Filiz', LanguageCode='tr-TR')
print(voice.language_code)
#> tr-TR
print(voice.model_dump(by_alias=True))
#> {'Name': 'Filiz', 'LanguageCode': 'tr-TR'}
```

검증과 직렬화에 서로 다른 별칭 생성기를 사용하려면 [`AliasGenerator`](aliases.md#pydantic.aliases.AliasGenerator)를 사용할 수 있습니다.

```python
from pydantic import AliasGenerator, BaseModel, ConfigDict
from pydantic.alias_generators import to_camel, to_pascal

class Athlete(BaseModel):
    first_name: str
    last_name: str
    sport: str

    model_config = ConfigDict(
        alias_generator=AliasGenerator(
            validation_alias=to_camel,
            serialization_alias=to_pascal,
        )
    )

athlete = Athlete(firstName='John', lastName='Doe', sport='track')
print(athlete.model_dump(by_alias=True))
#> {'FirstName': 'John', 'LastName': 'Doe', 'Sport': 'track'}
```

!!! note "Note"
    Pydantic은 세 가지 내장 별칭 생성기 [`to_pascal`](#pydantic.alias_generators.to_pascal), [`to_camel`](#pydantic.alias_generators.to_camel), [`to_snake`](#pydantic.alias_generators.to_snake)를 제공합니다.

### `ignored_types` {#pydantic.config.ConfigDict.ignored_types}

`instance-attribute`

```python
ignored_types: tuple[type, ...]
```

어노테이션이 없는 클래스 어트리뷰트의 값으로 나타날 수 있는 타입의 튜플입니다. 일반적으로 사용자 정의 디스크립터(`property`처럼 동작하는 클래스)에 사용됩니다. 클래스에 어노테이션 없이 설정된 어트리뷰트의 타입이 이 튜플에 없거나 *pydantic*이 달리 인식하지 못하면 오류가 발생합니다. 기본값은 `()`입니다.

### `allow_inf_nan` {#pydantic.config.ConfigDict.allow_inf_nan}

`instance-attribute`

```python
allow_inf_nan: bool
```

float 및 decimal 필드에 무한대(`+inf`와 `-inf`)와 NaN 값을 허용할지 여부입니다. 기본값은 `True`입니다.

### `json_schema_extra` {#pydantic.config.ConfigDict.json_schema_extra}

`instance-attribute`

```python
json_schema_extra: JsonDict | JsonSchemaExtraCallable | None
```

추가 JSON 스키마 프로퍼티를 제공하는 딕셔너리 또는 콜러블입니다. 기본값은 `None`입니다.

### `json_encoders` {#pydantic.config.ConfigDict.json_encoders}

`instance-attribute`

```python
json_encoders: dict[type[object], JsonEncoder] | None
```

특정 타입에 대한 사용자 정의 JSON 인코더의 `dict`입니다. 기본값은 `None`입니다.

!!! version "버전 v2에서 사용 중단"
    이 구성 옵션은 v1에서 이어진 것입니다. 원래 v2에서 제거할 계획이었지만 일대일로 대체할 수단이 없어 당분간 유지하고 있습니다. 여전히 사용 중단된 상태이며 앞으로 제거될 가능성이 높습니다.

### `strict` {#pydantic.config.ConfigDict.strict}

`instance-attribute`

```python
strict: bool
```

모델의 모든 필드에 엄격한 검증을 적용할지 여부입니다.

기본적으로 Pydantic은 가능한 경우 값을 올바른 타입으로 강제 변환하려고 시도합니다.

이 동작을 비활성화하고, 값의 타입이 필드의 타입 어노테이션과 일치하지 않으면 오류를 발생시키고 싶은 상황이 있을 수 있습니다.

모델의 모든 필드에 엄격 모드를 구성하려면 모델에 `strict=True`를 설정하면 됩니다.

```python
from pydantic import BaseModel, ConfigDict

class Model(BaseModel):
    model_config = ConfigDict(strict=True)

    name: str
    age: int
```

자세한 내용은 [엄격 모드](../concepts/strict_mode.md)를 참고하세요.

Pydantic이 엄격 모드와 느슨한 모드에서 데이터를 변환하는 방법에 대한 자세한 내용은 [변환 표](../concepts/conversion_table.md)를 참고하세요.

!!! version "버전 v2에서 추가"

### `revalidate_instances` {#pydantic.config.ConfigDict.revalidate_instances}

`instance-attribute`

```python
revalidate_instances: Literal['always', 'never', 'subclass-instances']
```

검증 중 모델과 데이터클래스를 언제, 어떻게 재검증할지 지정합니다. 다음 중 하나일 수 있습니다.

- `'never'`: 검증 중 모델과 데이터클래스를 재검증하지 *않습니다*
- `'always'`: 검증 중 모델과 데이터클래스를 재검증합니다
- `'subclass-instances'`: 인스턴스가 모델 또는 데이터클래스의 서브클래스이면 검증 중 모델과
    데이터클래스를 재검증합니다

기본값은 `'never'`(재검증하지 않음)입니다.

이 구성은 적용된 *현재 모델*에만 영향을 주며, 필드에서 참조하는 모델로는 전파되지 *않습니다*.

```python
from pydantic import BaseModel

class User(BaseModel, revalidate_instances='never'):  # (1)!
    name: str

class Transaction(BaseModel):
    user: User

my_user = User(name='John')
t = Transaction(user=my_user)

my_user.name = 1  # (2)!
t = Transaction(user=my_user)  # (3)!
print(t)
#> user=User(name=1)
```

1. 이것이 기본 동작입니다.
2. 구성에서 [`validate_assignment`](#pydantic.config.ConfigDict.validate_assignment)를 설정하지 않는 한 할당은 검증되지 *않습니다*.
3. `revalidate_instances`가 `'never'`로 설정되어 있으므로 user 인스턴스는 재검증되지 않습니다.

다음은 `'subclass-instances'`의 동작을 보여주는 예제입니다.

```python
from pydantic import BaseModel

class User(BaseModel, revalidate_instances='subclass-instances'):
    name: str

class SubUser(User):
    age: int

class Transaction(BaseModel):
    user: User

my_user = User(name='John')
my_user.name = 1  # (1)!
t = Transaction(user=my_user)  # (2)!
print(t)
#> user=User(name=1)

my_sub_user = SubUser(name='John', age=20)
t = Transaction(user=my_sub_user)
print(t)  # (3)!
#> user=User(name='John')
```

1. 구성에서 [`validate_assignment`](#pydantic.config.ConfigDict.validate_assignment)를 설정하지 않는 한 할당은 검증되지 *않습니다*.
2. `my_user`는 `User`의 "직접적인" 인스턴스이므로 재검증되지 *않습니다*. `revalidate_instances`가 `'always'`로
  설정되어 있었다면 재검증되었을 것입니다.
3. `my_sub_user`는 `User` 서브클래스의 인스턴스이므로 재검증됩니다. 이 경우 Pydantic은 `my_sub_user`를 `Transaction`에 정의된
   `User` 클래스로 강제 변환합니다. 필드 중 하나에 유효하지 않은 값이 있었다면 검증 오류가 발생했을 것입니다.

!!! version "버전 v2에서 추가"

### `ser_json_timedelta` {#pydantic.config.ConfigDict.ser_json_timedelta}

`instance-attribute`

```python
ser_json_timedelta: Literal['iso8601', 'float']
```

JSON으로 직렬화되는 timedelta의 형식입니다. 문자열 값 `'iso8601'`과 `'float'`를 받습니다. 기본값은 `'iso8601'`입니다.

- `'iso8601'`은 timedelta를 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
- `'float'`는 timedelta를 총 초 수로 직렬화합니다.

!!! version "버전 v2.12에서 변경"
    이제는 [`ser_json_temporal`](#pydantic.config.ConfigDict.ser_json_temporal) 설정을 사용하는 것이 권장됩니다. `ser_json_timedelta`는 v3에서 사용 중단될 예정입니다.

### `ser_json_temporal` {#pydantic.config.ConfigDict.ser_json_temporal}

`instance-attribute`

```python
ser_json_temporal: Literal['iso8601', 'seconds', 'milliseconds']
```

[`datetime`](../../python/library/datetime.md#module-datetime) 모듈의 시간 관련 타입을 JSON으로 직렬화할 때의 형식입니다. 여기에는 다음이 포함됩니다.

- [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime)
- [`datetime.date`](../../python/library/datetime.md#datetime.date)
- [`datetime.time`](../../python/library/datetime.md#datetime.time)
- [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta)

다음 중 하나일 수 있습니다.

- `'iso8601'`은 날짜류 타입을 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
- `'milliseconds'`는 날짜류 타입을 에포크 이후의 밀리초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.
- `'seconds'`는 날짜류 타입을 에포크 이후의 초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.

기본값은 `'iso8601'`입니다.

!!! version "버전 v2.12에서 추가"
    이 설정은 v3에서 사용 중단될 예정인 [`ser_json_timedelta`](#pydantic.config.ConfigDict.ser_json_timedelta)를 대체합니다. `ser_json_temporal`은 다른 시간 관련 타입에 대해 더 많은 구성 가능성을 제공합니다. 이 설정은 `ser_json_timedelta`보다 우선합니다.

### `val_temporal_unit` {#pydantic.config.ConfigDict.val_temporal_unit}

`instance-attribute`

```python
val_temporal_unit: Literal['seconds', 'milliseconds', 'infer']
```

datetime류 타입([`datetime.datetime`](../../python/library/datetime.md#datetime.datetime)과 [`datetime.date`](../../python/library/datetime.md#datetime.date))의 숫자 입력을 검증할 때 가정할 단위입니다. 다음 중 하나일 수 있습니다.

- `'seconds'`는 날짜 또는 시간의 숫자 입력을 [epoch] 이후의 초로 검증합니다.
- `'milliseconds'`는 날짜 또는 시간의 숫자 입력을 [epoch] 이후의 밀리초로 검증합니다.
- `'infer'`는 유닉스 시간 문자열 숫자 입력에서 다음과 같이 단위를 추론합니다.

    * $-2^{10} <= v <= 2^{10}$이면 [epoch] 이후의 초
    * ($v < -2^{10}$ 또는 $v > 2^{10}$이면) [epoch] 이후의 밀리초.

기본값은 `'infer'`입니다.

!!! version "버전 v2.12에서 추가"

[epoch]: https://en.wikipedia.org/wiki/Unix_time

### `ser_json_bytes` {#pydantic.config.ConfigDict.ser_json_bytes}

`instance-attribute`

```python
ser_json_bytes: Literal['utf8', 'base64', 'hex']
```

JSON으로 직렬화되는 바이트의 인코딩입니다. 기본값은 `'utf8'`입니다. 직렬화 왕복 후 같은 값을 얻으려면 `val_json_bytes`와 같게 설정하세요.

- `'utf8'`은 바이트를 UTF-8 문자열로 직렬화합니다.
- `'base64'`는 바이트를 URL에 안전한 base64 문자열로 직렬화합니다.
- `'hex'`는 바이트를 16진수 문자열로 직렬화합니다.

### `val_json_bytes` {#pydantic.config.ConfigDict.val_json_bytes}

`instance-attribute`

```python
val_json_bytes: Literal['utf8', 'base64', 'hex']
```

!!! version "버전 v2.9에서 추가"

디코딩할, JSON으로 직렬화된 바이트의 인코딩입니다. 기본값은 `'utf8'`입니다. 직렬화 왕복 후 같은 값을 얻으려면 `ser_json_bytes`와 같게 설정하세요.

- `'utf8'`은 UTF-8 문자열을 바이트로 역직렬화합니다.
- `'base64'`는 URL에 안전한 base64 문자열을 바이트로 역직렬화합니다.
- `'hex'`는 16진수 문자열을 바이트로 역직렬화합니다.

### `ser_json_inf_nan` {#pydantic.config.ConfigDict.ser_json_inf_nan}

`instance-attribute`

```python
ser_json_inf_nan: Literal['null', 'constants', 'strings']
```

JSON으로 직렬화되는 무한대 및 NaN float 값의 인코딩입니다. 기본값은 `'null'`입니다.

- `'null'`은 무한대와 NaN 값을 `null`로 직렬화합니다.
- `'constants'`는 무한대와 NaN 값을 `Infinity`와 `NaN`으로 직렬화합니다.
- `'strings'`는 무한대를 문자열 `"Infinity"`로, NaN을 문자열 `"NaN"`으로 직렬화합니다.

### `validate_default` {#pydantic.config.ConfigDict.validate_default}

`instance-attribute`

```python
validate_default: bool
```

검증 중 기본값을 검증할지 여부입니다. 기본값은 `False`입니다.

### `validate_return` {#pydantic.config.ConfigDict.validate_return}

`instance-attribute`

```python
validate_return: bool
```

호출 검증기의 반환값을 검증할지 여부입니다. 기본값은 `False`입니다.

### `protected_namespaces` {#pydantic.config.ConfigDict.protected_namespaces}

`instance-attribute`

```python
protected_namespaces: tuple[str | Pattern[str], ...]
```

모델이 기존 멤버/메서드와 충돌하는 이름의 필드를 갖지 못하게 하는 문자열 및/또는 정규식 패턴의 튜플입니다.

문자열은 접두사 기준으로 일치 여부를 판단합니다. 예를 들어 `'dog'`를 지정하면 `'dog_name'`이라는 이름의 필드를 가질 수 없습니다.

정규식 패턴은 전체 필드 이름을 기준으로 일치 여부를 판단합니다. 예를 들어 `'^dog$'` 패턴을 지정하면 `'dog'`라는 이름의 필드는 허용되지 않지만 `'dog_name'`은 허용됩니다.

기본값은 `('model_validate', 'model_dump')`입니다. 이 기본값은 기존의(그리고 앞으로 추가될 수 있는) [검증](../concepts/models.md#validating-data) 및 [직렬화](../concepts/serialization.md#serializing-data) 메서드와의 충돌을 방지하기 위해 사용됩니다.

```python
import warnings

from pydantic import BaseModel

warnings.filterwarnings('error')  # Raise warnings as errors

try:

    class Model(BaseModel):
        model_dump_something: str

except UserWarning as e:
    print(e)
    '''
    Field 'model_dump_something' in 'Model' conflicts with protected namespace 'model_dump'.

    You may be able to solve this by setting the 'protected_namespaces' configuration to ('model_validate',).
    '''
```

`protected_namespaces` 설정을 사용하여 이 동작을 사용자 정의할 수 있습니다.

```python {test="skip"}
import re
import warnings

from pydantic import BaseModel, ConfigDict

with warnings.catch_warnings(record=True) as caught_warnings:
    warnings.simplefilter('always')  # Catch all warnings

    class Model(BaseModel):
        safe_field: str
        also_protect_field: str
        protect_this: str

        model_config = ConfigDict(
            protected_namespaces=(
                'protect_me_',
                'also_protect_',
                re.compile('^protect_this$'),
            )
        )

for warning in caught_warnings:
    print(f'{warning.message}')
    '''
    Field 'also_protect_field' in 'Model' conflicts with protected namespace 'also_protect_'.
    You may be able to solve this by setting the 'protected_namespaces' configuration to ('protect_me_', re.compile('^protect_this$'))`.

    Field 'protect_this' in 'Model' conflicts with protected namespace 're.compile('^protect_this$')'.
    You may be able to solve this by setting the 'protected_namespaces' configuration to ('protect_me_', 'also_protect_')`.
    '''
```

항목이 보호된 네임스페이스에 있지만 실제로 충돌하지 않는 경우 Pydantic은 경고만 내보내지만, 기존 어트리뷰트와 실제로 충돌하면 오류가 *발생합니다*.

```python
from pydantic import BaseModel, ConfigDict

try:

    class Model(BaseModel):
        model_validate: str

        model_config = ConfigDict(protected_namespaces=('model_',))

except ValueError as e:
    print(e)
    '''
    Field 'model_validate' conflicts with member <bound method BaseModel.model_validate of <class 'pydantic.main.BaseModel'>> of protected namespace 'model_'.
    '''
```

!!! version "버전 v2.10에서 변경"
    `model_id`, `model_name` 같은 필드를 사용할 수 있도록 기본 보호 네임스페이스가 `('model_',)`에서 `('model_validate', 'model_dump')`로 변경되었습니다.

### `hide_input_in_errors` {#pydantic.config.ConfigDict.hide_input_in_errors}

`instance-attribute`

```python
hide_input_in_errors: bool
```

오류를 출력할 때 입력을 숨길지 여부입니다. 기본값은 `False`입니다.

Pydantic은 검증 중 `ValidationError`를 발생시킬 때 입력 값과 타입을 표시합니다.

```python
from pydantic import BaseModel, ValidationError

class Model(BaseModel):
    a: str

try:
    Model(a=123)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    a
      Input should be a valid string [type=string_type, input_value=123, input_type=int]
    '''
```

`hide_input_in_errors` 구성을 `True`로 설정하면 입력 값과 타입을 숨길 수 있습니다.

```python
from pydantic import BaseModel, ConfigDict, ValidationError

class Model(BaseModel):
    a: str
    model_config = ConfigDict(hide_input_in_errors=True)

try:
    Model(a=123)
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    a
      Input should be a valid string [type=string_type]
    '''
```

### `defer_build` {#pydantic.config.ConfigDict.defer_build}

`instance-attribute`

```python
defer_build: bool
```

첫 모델 검증 때까지 모델 검증기와 직렬화기의 구성을 미룰지 여부입니다. 기본값은 False입니다.

다른 모델 안에 중첩되어서만 사용되는 모델을 빌드하는 오버헤드를 피하거나, [`Model.model_rebuild(_types_namespace=...)`](base_model.md#pydantic.BaseModel.model_rebuild)를 통해 타입 네임스페이스를 직접 정의하려는 경우에 유용할 수 있습니다.

!!! version "버전 v2.10에서 변경"
    이 설정은 [Pydantic 데이터클래스](../concepts/dataclasses.md)와 [타입 어댑터](../concepts/type_adapter.md)에도 적용됩니다.

### `plugin_settings` {#pydantic.config.ConfigDict.plugin_settings}

`instance-attribute`

```python
plugin_settings: dict[str, object] | None
```

플러그인 설정의 `dict`입니다. 기본값은 `None`입니다.

### `schema_generator` {#pydantic.config.ConfigDict.schema_generator}

`instance-attribute`

```python
schema_generator: type[_GenerateSchema] | None
```

코어 스키마를 생성하는 동안 사용할 `GenerateSchema` 클래스입니다.

!!! version "버전 v2.10에서 사용 중단"
    `GenerateSchema` 클래스는 비공개이며 변경될 가능성이 매우 높습니다. 이 설정은 더 이상 아무 효과가 없습니다.

### `json_schema_serialization_defaults_required` {#pydantic.config.ConfigDict.json_schema_serialization_defaults_required}

`instance-attribute`

```python
json_schema_serialization_defaults_required: bool
```

직렬화 스키마에서 기본값이 있는 필드를 필수로 표시할지 여부입니다. 기본값은 `False`입니다.

이렇게 하면 기본값이 있는 필드는 검증에 필수가 아니더라도 모델을 직렬화할 때 항상 존재한다는 사실이 직렬화 스키마에 반영됩니다.

그러나 이것이 바람직하지 않은 상황도 있습니다. 특히 검증과 직렬화에서 스키마를 공유하고자 하고, 직렬화 중에 기본값이 있는 필드가 필수가 아닌 것으로 표시되어도 괜찮은 경우가 그렇습니다. 자세한 내용은 [#7209](https://github.com/pydantic/pydantic/issues/7209)를 참고하세요.

```python
from pydantic import BaseModel, ConfigDict

class Model(BaseModel):
    a: str = 'a'

    model_config = ConfigDict(json_schema_serialization_defaults_required=True)

print(Model.model_json_schema(mode='validation'))
'''
{
    'properties': {'a': {'default': 'a', 'title': 'A', 'type': 'string'}},
    'title': 'Model',
    'type': 'object',
}
'''
print(Model.model_json_schema(mode='serialization'))
'''
{
    'properties': {'a': {'default': 'a', 'title': 'A', 'type': 'string'}},
    'required': ['a'],
    'title': 'Model',
    'type': 'object',
}
'''
```

!!! version "버전 v2.4에서 추가"

### `json_schema_mode_override` {#pydantic.config.ConfigDict.json_schema_mode_override}

`instance-attribute`

```python
json_schema_mode_override: Literal['validation', 'serialization', None]
```

`None`이 아니면 함수 호출에 전달된 `mode`와 관계없이 지정된 모드를 사용하여 JSON 스키마를 생성합니다. 기본값은 `None`입니다.

이를 통해 JSON 스키마 생성이 특정 모드를 반영하도록 강제할 수 있습니다. 예를 들어 항상 검증 스키마를 사용하도록 할 수 있습니다.

동일한 스키마에서 모두 참조해야 하는 검증용 스키마와 직렬화용 스키마를 서로 다르게 생성할 수 있는 프레임워크(예: FastAPI)를 사용할 때 유용할 수 있습니다. 이런 경우 검증 스키마의 정의 참조에는 `-Input`을, 직렬화 스키마의 정의 참조에는 `-Output`을 자동으로 덧붙입니다. 하지만 `json_schema_mode_override`를 지정하면 (둘 다 지정된 스키마를 사용하므로) 검증 스키마와 직렬화 스키마 사이의 충돌이 방지되고, 따라서 정의 참조에 접미사가 추가되지 않습니다.

```python
from pydantic import BaseModel, ConfigDict, Json

class Model(BaseModel):
    a: Json[int]  # requires a string to validate, but will dump an int

print(Model.model_json_schema(mode='serialization'))
'''
{
    'properties': {'a': {'title': 'A', 'type': 'integer'}},
    'required': ['a'],
    'title': 'Model',
    'type': 'object',
}
'''

class ForceInputModel(Model):
    # the following ensures that even with mode='serialization', we
    # will get the schema that would be generated for validation.
    model_config = ConfigDict(json_schema_mode_override='validation')

print(ForceInputModel.model_json_schema(mode='serialization'))
'''
{
    'properties': {
        'a': {
            'contentMediaType': 'application/json',
            'contentSchema': {'type': 'integer'},
            'title': 'A',
            'type': 'string',
        }
    },
    'required': ['a'],
    'title': 'ForceInputModel',
    'type': 'object',
}
'''
```

!!! version "버전 v2.4에서 추가"

### `coerce_numbers_to_str` {#pydantic.config.ConfigDict.coerce_numbers_to_str}

`instance-attribute`

```python
coerce_numbers_to_str: bool
```

`True`이면 "느슨한"(엄격하지 않은) 모드에서 모든 `Number` 타입을 `str`로 자동 강제 변환할 수 있게 합니다. 기본값은 `False`입니다.

Pydantic은 기본적으로 숫자 타입(`int`, `float`, `Decimal`)을 `str` 타입으로 강제 변환하는 것을 허용하지 않습니다.

```python
from decimal import Decimal

from pydantic import BaseModel, ConfigDict, ValidationError

class Model(BaseModel):
    value: str

try:
    print(Model(value=42))
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    value
      Input should be a valid string [type=string_type, input_value=42, input_type=int]
    '''

class Model(BaseModel):
    model_config = ConfigDict(coerce_numbers_to_str=True)

    value: str

repr(Model(value=42).value)
#> "42"
repr(Model(value=42.13).value)
#> "42.13"
repr(Model(value=Decimal('42.13')).value)
#> "42.13"
```

### `regex_engine` {#pydantic.config.ConfigDict.regex_engine}

`instance-attribute`

```python
regex_engine: Literal['rust-regex', 'python-re']
```

패턴 검증에 사용할 정규식 엔진입니다. 기본값은 `'rust-regex'`입니다.

- `'rust-regex'`는 [`regex`](https://docs.rs/regex) Rust 크레이트를 사용합니다.
  역추적을 하지 않으므로 DDoS에 더 강하지만, 모든 정규식 기능을 지원하지는 않습니다.
- `'python-re'`는 [`re`](../../python/library/re.md#module-re) 모듈을 사용하며, 모든 정규식 기능을 지원하지만 더 느릴 수 있습니다.

!!! note
    컴파일된 정규식 패턴을 사용하면 이 설정과 관계없이 `'python-re'` 엔진이 사용됩니다. [`re.IGNORECASE`](../../python/library/re.md#re.IGNORECASE) 같은 플래그가 반영되도록 하기 위해서입니다.

```python
from pydantic import BaseModel, ConfigDict, Field, ValidationError

class Model(BaseModel):
    model_config = ConfigDict(regex_engine='python-re')

    value: str = Field(pattern=r'^abc(?=def)')

print(Model(value='abcdef').value)
#> abcdef

try:
    print(Model(value='abxyzcdef'))
except ValidationError as e:
    print(e)
    '''
    1 validation error for Model
    value
      String should match pattern '^abc(?=def)' [type=string_pattern_mismatch, input_value='abxyzcdef', input_type=str]
    '''
```

!!! version "버전 v2.5에서 추가"

### `validation_error_cause` {#pydantic.config.ConfigDict.validation_error_cause}

`instance-attribute`

```python
validation_error_cause: bool
```

`True`이면 검증 실패에 포함된 Python 예외가 원인(cause)으로서 예외 그룹으로 표시됩니다. 디버깅에 유용할 수 있습니다. 기본값은 `False`입니다.

!!! note "Note"
    Python 3.10 이하는 예외 그룹을 기본으로 지원하지 않습니다. 3.10 이하에서는 백포트를 설치해야 합니다: `pip install exceptiongroup`.

!!! note "Note"
    검증 오류의 구조는 향후 Pydantic 버전에서 변경될 가능성이 높습니다. Pydantic은 그 구조에 대해 어떤 보장도 하지 않습니다. 트레이스백을 눈으로 보며 디버깅하는 용도로만 사용해야 합니다.

!!! version "버전 v2.5에서 추가"

### `use_attribute_docstrings` {#pydantic.config.ConfigDict.use_attribute_docstrings}

`instance-attribute`

```python
use_attribute_docstrings: bool
```

어트리뷰트의 docstring(어트리뷰트 선언 바로 다음에 오는 단독 문자열 리터럴)을 필드 설명으로 사용할지 여부입니다. 기본값은 `False`입니다.

```python
from pydantic import BaseModel, ConfigDict, Field

class Model(BaseModel):
    model_config = ConfigDict(use_attribute_docstrings=True)

    x: str
    """
    Example of an attribute docstring
    """

    y: int = Field(description="Description in Field")
    """
    Description in Field overrides attribute docstring
    """

print(Model.model_fields["x"].description)
# > Example of an attribute docstring
print(Model.model_fields["y"].description)
# > Description in Field
```
이 기능을 사용하려면 런타임에 클래스의 소스 코드를 사용할 수 있어야 합니다(따라서 대화형 인터프리터 셸에서는 동작하지 않습니다).

!!! warning "`TypedDict` 및 표준 라이브러리 데이터클래스와 함께 사용하기"
    현재의 제한 사항으로 인해 [`TypedDict`](../../python/library/typing.md#typing.TypedDict)와 표준 라이브러리 데이터클래스를 사용할 때 어트리뷰트 docstring 감지가 예상대로 동작하지 않을 수 있습니다. 특히 다음과 같은 경우가 그렇습니다.

    - 상속을 사용하는 경우.
    - 같은 소스 파일에 이름이 같은 클래스가 여러 개 있는 경우(Python 3.13 이상을 사용하는 경우는 제외).

!!! version "버전 v2.7에서 추가"

### `cache_strings` {#pydantic.config.ConfigDict.cache_strings}

`instance-attribute`

```python
cache_strings: bool | Literal['all', 'keys', 'none']
```

새 Python 객체를 만들지 않도록 문자열을 캐시할지 여부입니다. 기본값은 True입니다.

이 설정을 활성화하면 메모리 사용량이 약간 늘어나는 대신 검증 성능이 크게 향상됩니다.

- `True` 또는 `'all'`(기본값): 모든 문자열을 캐시합니다
- `'keys'`: 딕셔너리 키만 캐시합니다
- `False` 또는 `'none'`: 캐시하지 않습니다

!!! note
    검증기는 자신이 키 안에 있는지 값 안에 있는지 알지 못하므로, 일반 검증 중에 문자열을 캐시하려면 `True` 또는 `'all'`이 필요합니다.

!!! tip
    반복되는 문자열이 드물다면 메모리 사용량을 줄이기 위해 `'keys'` 또는 `'none'`을 사용하는 것이 권장됩니다. 반복되는 문자열이 드물면 성능 차이가 매우 작기 때문입니다.

!!! version "버전 v2.7에서 추가"

### `validate_by_alias` {#pydantic.config.ConfigDict.validate_by_alias}

`instance-attribute`

```python
validate_by_alias: bool
```

별칭이 있는 필드를 별칭으로 채울 수 있는지 여부입니다. 기본값은 `True`입니다.

다음은 별칭에 의한 검증을 비활성화하는 예제입니다.

```py
from pydantic import BaseModel, ConfigDict, Field

class Model(BaseModel):
    model_config = ConfigDict(validate_by_name=True, validate_by_alias=False)

    my_field: str = Field(validation_alias='my_alias')  # (1)!

m = Model(my_field='foo')  # (2)!
print(m)
#> my_field='foo'
```

1. 필드 `'my_field'`에는 별칭 `'my_alias'`가 있습니다.
2. 모델은 어트리뷰트 이름 `'my_field'`로만 채울 수 있습니다.

!!! warning
    `validate_by_alias`와 `validate_by_name`을 모두 `False`로 설정할 수는 없습니다. 그렇게 하면 어트리뷰트를 채우는 것이 불가능해집니다.

    예제는 [사용 오류](../errors/usage_errors.md#validate-by-alias-and-name-false)를 참고하세요.

    `validate_by_alias`를 `False`로 설정하면, 검증이 여전히 이루어질 수 있도록 Pydantic이 내부적으로 `validate_by_name`을 `True`로 동적으로 설정합니다.

!!! version "버전 v2.11에서 추가"
    이 설정은 사용자가 검증을 더 세밀하게 제어할 수 있도록 [`validate_by_name`](#pydantic.config.ConfigDict.validate_by_name)과 함께 도입되었습니다.

### `validate_by_name` {#pydantic.config.ConfigDict.validate_by_name}

`instance-attribute`

```python
validate_by_name: bool
```

별칭이 있는 필드를 모델 어트리뷰트로 주어진 이름으로 채울 수 있는지 여부입니다. 기본값은 `False`입니다.

```python
from pydantic import BaseModel, ConfigDict, Field

class Model(BaseModel):
    model_config = ConfigDict(validate_by_name=True, validate_by_alias=True)

    my_field: str = Field(validation_alias='my_alias')  # (1)!

m = Model(my_alias='foo')  # (2)!
print(m)
#> my_field='foo'

m = Model(my_field='foo')  # (3)!
print(m)
#> my_field='foo'
```

1. 필드 `'my_field'`에는 별칭 `'my_alias'`가 있습니다.
2. 모델이 별칭 `'my_alias'`로 채워집니다.
3. 모델이 어트리뷰트 이름 `'my_field'`로 채워집니다.

!!! warning
    `validate_by_alias`와 `validate_by_name`을 모두 `False`로 설정할 수는 없습니다. 그렇게 하면 어트리뷰트를 채우는 것이 불가능해집니다.

    예제는 [사용 오류](../errors/usage_errors.md#validate-by-alias-and-name-false)를 참고하세요.

!!! version "버전 v2.11에서 추가"
    이 설정은 사용자가 검증을 더 세밀하게 제어할 수 있도록 [`validate_by_alias`](#pydantic.config.ConfigDict.validate_by_alias)와 함께 도입되었습니다. 이름**과** 별칭 모두에 의한 검증을 활성화하는 [`populate_by_name`](#pydantic.config.ConfigDict.populate_by_name)의 대안입니다.

### `serialize_by_alias` {#pydantic.config.ConfigDict.serialize_by_alias}

`instance-attribute`

```python
serialize_by_alias: bool
```

별칭이 있는 필드를 별칭으로 직렬화할지 여부입니다. 기본값은 `False`입니다.

참고: v2.11에서 `serialize_by_alias`는 검증과 직렬화 설정의 별칭 동작을 일관되게 해 달라는 [많은 요청](https://github.com/pydantic/pydantic/issues/8379)에 대응하기 위해 도입되었습니다. v3에서는 검증의 기본값과 일관되도록 기본값이 `True`로 바뀔 예정입니다.

```python
from pydantic import BaseModel, ConfigDict, Field

class Model(BaseModel):
    model_config = ConfigDict(serialize_by_alias=True)

    my_field: str = Field(serialization_alias='my_alias')  # (1)!

m = Model(my_field='foo')
print(m.model_dump())  # (2)!
#> {'my_alias': 'foo'}
```

1. 필드 `'my_field'`에는 별칭 `'my_alias'`가 있습니다.
2. 모델은 `'my_field'` 어트리뷰트에 별칭 `'my_alias'`를 사용하여 직렬화됩니다.

!!! version "버전 v2.11에서 추가"
    이 설정은 검증과 직렬화의 별칭 동작을 일관되게 해 달라는 [많은 요청](https://github.com/pydantic/pydantic/issues/8379)에 대응하기 위해 도입되었습니다.

    v3에서는 검증의 기본값과 일관되도록 기본값이 `True`로 바뀔 예정입니다.

### `url_preserve_empty_path` {#pydantic.config.ConfigDict.url_preserve_empty_path}

`instance-attribute`

```python
url_preserve_empty_path: bool
```

URL 타입의 값을 검증할 때 빈 URL 경로를 유지할지 여부입니다. 기본값은 `False`입니다.

```python
from pydantic import AnyUrl, BaseModel, ConfigDict

class Model(BaseModel):
    model_config = ConfigDict(url_preserve_empty_path=True)

    url: AnyUrl

m = Model(url='https://example.com')
print(m.url)
#> https://example.com
```

!!! version "버전 v2.12에서 추가"

### `polymorphic_serialization` {#pydantic.config.ConfigDict.polymorphic_serialization}

`instance-attribute`

```python
polymorphic_serialization: bool
```

모델 또는 Pydantic 데이터클래스의 서브클래스에 다형적 직렬화를 사용할지 여부입니다. 기본값은 `False`입니다.

## `with_config` {#pydantic.config.with_config}

```python
with_config(*, config: ConfigDict) -> Callable[[_TypeT], _TypeT]
with_config(config: ConfigDict, /) -> Callable[[_TypeT], _TypeT]
with_config(**config: Unpack[ConfigDict]) -> Callable[[_TypeT], _TypeT]
with_config(
    config: ConfigDict | None = None,
    /,
    **kwargs: Any,
) -> Callable[[_TypeT], _TypeT]
```

!!! abstract "사용법 문서"
    [다른 타입의 구성](../concepts/config.md#configuration-on-other-supported-types)

표준 라이브러리의 `TypedDict` 또는 `dataclass`에 [Pydantic 구성](#)을 설정하는 편의 데코레이터입니다.

`__pydantic_config__` 어트리뷰트를 사용하여 구성을 설정할 수도 있지만, 이 방법은 타입 검사기, 특히 `TypedDict`와 잘 맞지 않습니다.

!!! example "사용법"

    ```python
    from typing_extensions import TypedDict

    from pydantic import ConfigDict, TypeAdapter, with_config

    @with_config(ConfigDict(str_to_lower=True))
    class TD(TypedDict):
        x: str

    ta = TypeAdapter(TD)

    print(ta.validate_python({'x': 'ABC'}))
    #> {'x': 'abc'}
    ```

!!! version "버전 v2.11에서 사용 중단, 버전 v3에서 제거"
    `config`를 키워드 인수로 전달하는 방식입니다.

!!! version "버전 v2.11에서 변경"
    구성 딕셔너리 대신 키워드 인수를 직접 제공할 수 있습니다.

소스 코드: [`pydantic/config.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/config.py#L1231-L1292)

## `ExtraValues` {#pydantic.config.ExtraValues}

`module-attribute`

```python
ExtraValues = Literal['allow', 'ignore', 'forbid']
```

## `pydantic.alias_generators` {#pydantic.alias_generators}

서로 다른 대소문자 표기 규칙 사이를 변환하는 별칭 생성기입니다.

### `to_pascal` {#pydantic.alias_generators.to_pascal}

```python
to_pascal(snake: str) -> str
```

snake_case 문자열을 PascalCase로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `snake` | `str` | 변환할 문자열입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | PascalCase 문자열입니다. |

소스 코드: [`pydantic/alias_generators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/alias_generators.py#L12-L22)

### `to_camel` {#pydantic.alias_generators.to_camel}

```python
to_camel(snake: str) -> str
```

snake_case 문자열을 camelCase로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `snake` | `str` | 변환할 문자열입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 변환된 camelCase 문자열입니다. |

소스 코드: [`pydantic/alias_generators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/alias_generators.py#L25-L40)

### `to_snake` {#pydantic.alias_generators.to_snake}

```python
to_snake(camel: str) -> str
```

PascalCase, camelCase 또는 kebab-case 문자열을 snake_case로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `camel` | `str` | 변환할 문자열입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | snake_case로 변환된 문자열입니다. |

소스 코드: [`pydantic/alias_generators.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/alias_generators.py#L43-L62)
