<!-- 원문: https://docs.pydantic.dev/2.14/errors/usage_errors/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

Pydantic은 유용한 에러를 제공하려고 합니다. 다음 섹션에서는 개발자가 Pydantic으로 작업할 때 접할 수 있는
흔한 에러에 대한 세부 정보와 에러 상황을 해결하기 위한 제안을 제공합니다.

## 클래스가 완전히 정의되지 않음 {#class-not-fully-defined}

이 에러는 pydantic이 검증하는 타입(`BaseModel`의 서브클래스나 pydantic `dataclass` 등)의
어노테이션에서 참조된 타입이 정의되지 않았을 때 발생합니다:

```python
from typing import ForwardRef

from pydantic import BaseModel, PydanticUserError

UndefinedType = ForwardRef('UndefinedType')


class Foobar(BaseModel):
    a: UndefinedType


try:
    Foobar(a=1)
except PydanticUserError as exc_info:
    assert exc_info.code == 'class-not-fully-defined'
```

또는 타입이 사용된 후에 정의되었을 때 발생합니다:

```python
from typing import Optional

from pydantic import BaseModel, PydanticUserError


class Foo(BaseModel):
    a: Optional['Bar'] = None


try:
    # this doesn't work, see raised error
    foo = Foo(a={'b': {'a': None}})
except PydanticUserError as exc_info:
    assert exc_info.code == 'class-not-fully-defined'


class Bar(BaseModel):
    b: 'Foo'


# this works, though
foo = Foo(a={'b': {'a': None}})
```

BaseModel 서브클래스의 경우, 타입을 정의한 다음 `.model_rebuild()`를 호출하여 해결할 수 있습니다:

```python
from typing import Optional

from pydantic import BaseModel


class Foo(BaseModel):
    a: Optional['Bar'] = None


class Bar(BaseModel):
    b: 'Foo'


Foo.model_rebuild()

foo = Foo(a={'b': {'a': None}})
```

다른 경우에는 에러 메시지에 적절한 타입을 정의하여 클래스를 다시 빌드하는 방법이 표시됩니다.

## 사용자 정의 JSON 스키마 {#custom-json-schema}

`__modify_schema__` 메서드는 V2에서 더 이상 지원되지 않습니다. 대신 `__get_pydantic_json_schema__` 메서드를 사용해야 합니다.

`__modify_schema__`는 JSON 스키마를 나타내는 단일 인자를 받았습니다. 아래 예제를 참조하세요:

```python {title="Old way"}
from pydantic import BaseModel, PydanticUserError

try:

    class Model(BaseModel):
        @classmethod
        def __modify_schema__(cls, field_schema):
            field_schema.update(examples=['example'])

except PydanticUserError as exc_info:
    assert exc_info.code == 'custom-json-schema'
```

새로운 메서드 `__get_pydantic_json_schema__`는 두 개의 인자를 받습니다. 첫 번째는 `CoreSchema`로 표시되는 딕셔너리이고,
두 번째는 `CoreSchema`를 매개변수로 받아 JSON 스키마를 반환하는 콜러블 `handler`입니다. 아래 예제를
참조하세요:

```python {title="New way"}
from typing import Any

from pydantic_core import CoreSchema

from pydantic import BaseModel, GetJsonSchemaHandler


class Model(BaseModel):
    @classmethod
    def __get_pydantic_json_schema__(
        cls, core_schema: CoreSchema, handler: GetJsonSchemaHandler
    ) -> dict[str, Any]:
        json_schema = super().__get_pydantic_json_schema__(core_schema, handler)
        json_schema = handler.resolve_ref_schema(json_schema)
        json_schema.update(examples=['example'])
        return json_schema


print(Model.model_json_schema())
"""
{'examples': ['example'], 'properties': {}, 'title': 'Model', 'type': 'object'}
"""
```

## 유효하지 않은 데코레이터 필드 {#decorator-invalid-fields}

이 에러는 [`@field_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.field_validator) 또는
[`@field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.field_serializer) 데코레이터에 제공된 필드 이름이 문자열이 아닐 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: str
        b: str

        @field_validator(['a', 'b'])
        @classmethod
        def check_fields(cls, v):
            return v

except PydanticUserError as exc_info:
    assert exc_info.code == 'decorator-invalid-fields'
```

필드는 별개의 문자열 인자로 제공해야 합니다:

```python
from pydantic import BaseModel, field_validator


class Model(BaseModel):
    a: str
    b: str

    @field_validator('a', 'b')
    @classmethod
    def check_fields(cls, v):
        return v
```

## 필드가 없는 데코레이터 {#decorator-missing-arguments}

이 에러는 [`@field_validator`](https://docs.pydantic.dev/2.14/api/functional_validators/#pydantic.field_validator)나 [`@field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.field_serializer)
데코레이터를 인자 없이 그대로 사용할 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: str

        @field_validator
        @classmethod
        def checker(cls, v):
            return v

except PydanticUserError as exc_info:
    assert exc_info.code == 'decorator-missing-arguments'
```

적어도 하나의 필드 이름(그리고 선택적으로 다른 필드 이름과 키워드 인자)을 제공해야 합니다.

```python
from pydantic import BaseModel, field_validator


class Model(BaseModel):
    a: str

    @field_validator('a')
    @classmethod
    def checker(cls, v):
        return v
```

## 존재하지 않는 필드에 대한 데코레이터 {#decorator-missing-field}

이 에러는 유효하지 않은 필드로 데코레이터를 정의할 때 발생합니다.

```python
from typing import Any

from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: str

        @field_validator('b')
        def check_b(cls, v: Any):
            return v

except PydanticUserError as exc_info:
    assert exc_info.code == 'decorator-missing-field'
```

모델을 상속하고 있으며 이것을 의도했다면 `check_fields=False`를 사용할 수 있습니다.

```python
from typing import Any

from pydantic import BaseModel, create_model, field_validator


class Model(BaseModel):
    @field_validator('a', check_fields=False)
    def check_a(cls, v: Any):
        return v


model = create_model('FooModel', a=(str, 'cake'), __base__=Model)
```

## 판별자 필드 없음 {#discriminator-no-field}

이 에러는 판별 유니언의 모델이 판별자 필드를 정의하지 않을 때 발생합니다.

```python
from typing import Literal

from pydantic import BaseModel, Field, PydanticUserError


class Cat(BaseModel):
    c: str


class Dog(BaseModel):
    pet_type: Literal['dog']
    d: str


try:

    class Model(BaseModel):
        pet: Cat | Dog = Field(discriminator='pet_type')
        number: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'discriminator-no-field'
```

## 판별자 별칭 타입 {#discriminator-alias-type}

이 에러는 판별자 필드에 문자열이 아닌 별칭을 정의할 때 발생합니다.

```python
from typing import Literal

from pydantic import AliasChoices, BaseModel, Field, PydanticUserError


class Cat(BaseModel):
    pet_type: Literal['cat'] = Field(
        validation_alias=AliasChoices('Pet', 'PET')
    )
    c: str


class Dog(BaseModel):
    pet_type: Literal['dog']
    d: str


try:

    class Model(BaseModel):
        pet: Cat | Dog = Field(discriminator='pet_type')
        number: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'discriminator-alias-type'
```

## 판별자에는 리터럴이 필요함 {#discriminator-needs-literal}

이 에러는 판별자 필드에 `Literal`이 아닌 타입을 정의할 때 발생합니다.

```python
from typing import Literal

from pydantic import BaseModel, Field, PydanticUserError


class Cat(BaseModel):
    pet_type: int
    c: str


class Dog(BaseModel):
    pet_type: Literal['dog']
    d: str


try:

    class Model(BaseModel):
        pet: Cat | Dog = Field(discriminator='pet_type')
        number: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'discriminator-needs-literal'
```

## 판별자 별칭 {#discriminator-alias}

이 에러는 판별자 필드에 서로 다른 별칭을 정의할 때 발생합니다.

```python
from typing import Literal

from pydantic import BaseModel, Field, PydanticUserError


class Cat(BaseModel):
    pet_type: Literal['cat'] = Field(validation_alias='PET')
    c: str


class Dog(BaseModel):
    pet_type: Literal['dog'] = Field(validation_alias='Pet')
    d: str


try:

    class Model(BaseModel):
        pet: Cat | Dog = Field(discriminator='pet_type')
        number: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'discriminator-alias'
```

## 유효하지 않은 판별자 검증기 {#discriminator-validator}

이 에러는 판별자 필드에 before, wrap, plain 검증기를 사용할 때 발생합니다.

판별자 필드는 검증에 사용할 모델의 타입을 결정하는 데 사용되므로 그 값을 변경할 수 있는 검증기를 사용할 수 없으며,
따라서 이는 허용되지 않습니다.

```python
from typing import Literal

from pydantic import BaseModel, Field, PydanticUserError, field_validator


class Cat(BaseModel):
    pet_type: Literal['cat']

    @field_validator('pet_type', mode='before')
    @classmethod
    def validate_pet_type(cls, v):
        if v == 'kitten':
            return 'cat'
        return v


class Dog(BaseModel):
    pet_type: Literal['dog']


try:

    class Model(BaseModel):
        pet: Cat | Dog = Field(discriminator='pet_type')
        number: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'discriminator-validator'
```

판별자를 제거하고 표준 유니언을 사용하여 이를 우회할 수 있습니다:

```python
from typing import Literal

from pydantic import BaseModel, field_validator


class Cat(BaseModel):
    pet_type: Literal['cat']

    @field_validator('pet_type', mode='before')
    @classmethod
    def validate_pet_type(cls, v):
        if v == 'kitten':
            return 'cat'
        return v


class Dog(BaseModel):
    pet_type: Literal['dog']


class Model(BaseModel):
    pet: Cat | Dog


assert Model(pet={'pet_type': 'kitten'}).pet.pet_type == 'cat'
```

## 태그가 없는 콜러블 판별자 경우 {#callable-discriminator-no-tag}

이 에러는 콜러블 `Discriminator`를 사용하는 유니언의 모든 경우에 `Tag` 어노테이션이 있지 않을 때 발생합니다.

```python
from typing import Annotated

from pydantic import BaseModel, Discriminator, PydanticUserError, Tag


def model_x_discriminator(v):
    if isinstance(v, str):
        return 'str'
    if isinstance(v, (dict, BaseModel)):
        return 'model'


# tag missing for both union choices
try:

    class DiscriminatedModel(BaseModel):
        x: Annotated[
            'str | DiscriminatedModel',
            Discriminator(model_x_discriminator),
        ]

except PydanticUserError as exc_info:
    assert exc_info.code == 'callable-discriminator-no-tag'

# tag missing for `'DiscriminatedModel'` union choice
try:

    class DiscriminatedModel(BaseModel):
        x: Annotated[
            "Annotated[str, Tag('str')] | DiscriminatedModel",
            Discriminator(model_x_discriminator),
        ]

except PydanticUserError as exc_info:
    assert exc_info.code == 'callable-discriminator-no-tag'

# tag missing for `str` union choice
try:

    class DiscriminatedModel(BaseModel):
        x: Annotated[
            "str | Annotated[DiscriminatedModel, Tag('model')]",
            Discriminator(model_x_discriminator),
        ]

except PydanticUserError as exc_info:
    assert exc_info.code == 'callable-discriminator-no-tag'
```

## `TypedDict` 버전 {#typed-dict-version}

이 에러는 Python < 3.12에서 `typing_extensions.TypedDict` 대신
[typing.TypedDict](../../python/library/typing.md#typing.TypedDict)를 사용할 때 발생합니다.

## 모델 부모 필드가 재정의됨 {#model-field-overridden}

이 에러는 베이스 클래스에 정의된 필드가 어노테이션이 없는 어트리뷰트로 재정의되었을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError


class Foo(BaseModel):
    a: float


try:

    class Bar(Foo):
        x: float = 12.3
        a = 123.0

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-field-overridden'
```

## 모델 필드에 어노테이션 누락 {#model-field-missing-annotation}

이 에러는 필드에 어노테이션이 없을 때 발생합니다.

```python
from pydantic import BaseModel, Field, PydanticUserError

try:

    class Model(BaseModel):
        a = Field('foobar')
        b = None

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-field-missing-annotation'
```

필드로 의도한 것이 아니라면 `ClassVar`로 어노테이션을 지정하여 에러를
해결할 수 있습니다:

```python
from typing import ClassVar

from pydantic import BaseModel


class Model(BaseModel):
    a: ClassVar[str]
```

또는 `model_config['ignored_types']`를 업데이트하여 해결할 수 있습니다:

```python
from pydantic import BaseModel, ConfigDict


class IgnoredType:
    pass


class MyModel(BaseModel):
    model_config = ConfigDict(ignored_types=(IgnoredType,))

    _a = IgnoredType()
    _b: int = IgnoredType()
    _c: IgnoredType
    _d: IgnoredType = IgnoredType()
```

## `Config`와 `model_config`가 모두 정의됨 {#config-both}

이 에러는 `class Config`와 `model_config`를 함께 사용할 때 발생합니다.

```python
from pydantic import BaseModel, ConfigDict, PydanticUserError

try:

    class Model(BaseModel):
        model_config = ConfigDict(from_attributes=True)

        a: str

        class Config:
            from_attributes = True

except PydanticUserError as exc_info:
    assert exc_info.code == 'config-both'
```

## 제거된 키워드 인자 {#removed-kwargs}

이 에러는 Pydantic V2에서 사용할 수 없는 키워드 인자를 사용할 때 발생합니다.

예를 들어 `regex`는 Pydantic V2에서 제거되었습니다:

```python
from pydantic import BaseModel, Field, PydanticUserError

try:

    class Model(BaseModel):
        x: str = Field(regex='test')

except PydanticUserError as exc_info:
    assert exc_info.code == 'removed-kwargs'
```

## 순환 참조 스키마 {#circular-reference-schema}

이 에러는 그대로 두면 무한 재귀를 일으킬 순환 참조가 발견될 때 발생합니다.

예를 들어 다음은 유효한 타입 별칭입니다:

```python {test="skip" lint="skip" upgrade="skip"}
type A = list[A] | None
```

반면 다음은 유효하지 않습니다:

```python {test="skip" lint="skip" upgrade="skip"}
type A = A

type B = C
type C = B
```

## JSON 스키마의 유효하지 않은 타입 {#invalid-for-json-schema}

이 에러는 Pydantic이 어떤 `CoreSchema`에 대한 JSON 스키마를 생성하지 못할 때 발생합니다.

```python
from collections.abc import Callable

from pydantic import BaseModel, PydanticUserError


class Model(BaseModel):
    a: Callable[..., object]


try:
    Model.model_json_schema()
except PydanticUserError as exc_info:
    assert exc_info.code == 'invalid-for-json-schema'
```

## 이미 사용된 JSON 스키마 {#json-schema-already-used}

이 에러는 JSON 스키마 생성기가 이미 JSON 스키마를 생성하는 데 사용되었을 때 발생합니다.
새 JSON 스키마를 생성하려면 새 인스턴스를 만들어야 합니다.

## 인스턴스화된 BaseModel {#base-model-instantiated}

이 에러는 `BaseModel`을 직접 인스턴스화할 때 발생합니다. Pydantic 모델은 `BaseModel`을 상속해야 합니다.

```python
from pydantic import BaseModel, PydanticUserError

try:
    BaseModel()
except PydanticUserError as exc_info:
    assert exc_info.code == 'base-model-instantiated'
```

## 정의되지 않은 어노테이션 {#undefined-annotation}

이 에러는 `CoreSchema` 생성 중에 정의되지 않은 어노테이션을 처리할 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUndefinedAnnotation


class Model(BaseModel):
    a: 'B'  # noqa F821


try:
    Model.model_rebuild()
except PydanticUndefinedAnnotation as exc_info:
    assert exc_info.code == 'undefined-annotation'
```

## 알 수 없는 타입의 스키마 {#schema-for-unknown-type}

이 에러는 Pydantic이 어떤 타입에 대한 `CoreSchema`를 생성하지 못할 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError

try:

    class Model(BaseModel):
        x: 43 = 123

except PydanticUserError as exc_info:
    assert exc_info.code == 'schema-for-unknown-type'
```

## 임포트 에러 {#import-error}

이 에러는 Pydantic V1에서 사용할 수 있었지만 Pydantic V2에서 제거된 객체를 임포트하려고 할 때
발생합니다.

자세한 내용은 [마이그레이션 가이드](../migration.md)를 참조하세요.

## `create_model` 필드 정의 {#create-model-field-definitions}

이 에러는 [`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model)에 유효하지 않은 필드 정의를 제공할 때 발생합니다.

```python
from pydantic import PydanticUserError, create_model

try:
    create_model('FooModel', foo=(str, 'default value', 'more'))
except PydanticUserError as exc_info:
    assert exc_info.code == 'create-model-field-definitions'
```

필드 정의 구문은 [동적 모델 생성](../concepts/models.md#dynamic-model-creation) 문서에서 찾을 수 있습니다.

## `create_model` 네임스페이스 {#create-model-namespace}

이 에러는 [`create_model()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.create_model)의 `__namespace__` 인자의 키가 필드 이름과
충돌할 때 발생합니다:

```python
from pydantic import PydanticUserError, create_model

try:
    create_model('FooModel', foo=int, __namespace__={'foo': 1})
except PydanticUserError as exc_info:
    assert exc_info.code == 'create-model-namespace'
```

`__namespace__` 인자의 키가 전용 인자가 있는 어트리뷰트(`__annotations__`, `__module__`, `__qualname__`,
`__doc__`, `model_config`)일 때도 발생합니다:

```python
from pydantic import ConfigDict, PydanticUserError, create_model

try:
    create_model(
        'FooModel', __namespace__={'model_config': ConfigDict(strict=True)}
    )
except PydanticUserError as exc_info:
    assert exc_info.code == 'create-model-namespace'
```

대신 `__config__` 인자를 사용하세요.

## 인스턴스 메서드에 적용된 검증기 {#validator-instance-method}

이 에러는 인스턴스 메서드에 검증기를 적용할 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: int = 1

        @field_validator('a')
        def check_a(self, value):
            return value

except PydanticUserError as exc_info:
    assert exc_info.code == 'validator-instance-method'
```

## 잘못된 모드에서 사용된 `json_schema_input_type` {#validator-input-type}

이 에러는 `json_schema_input_type` 인자에 명시적으로 값을 지정하면서 `mode`를
`'before'`, `'plain'`, `'wrap'` 중 하나로 설정하지 않았을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: int = 1

        @field_validator('a', mode='after', json_schema_input_type=int)
        @classmethod
        def check_a(self, value):
            return value

except PydanticUserError as exc_info:
    assert exc_info.code == 'validator-input-type'
```

JSON 스키마 입력 타입을 문서화하는 것은 주어진 값이 무엇이든 될 수 있는 검증기에서만
가능합니다. 그래서 값이 먼저 타입 어노테이션에 대해 검증되는 `after` 검증기에서는
사용할 수 없습니다.

## 루트 검증기, `pre`, `skip_on_failure` {#root-validator-pre-skip}

`pre=False`(기본값)로 `@root_validator`를 사용한다면 반드시 `skip_on_failure=True`를 지정해야 합니다.
`skip_on_failure=False` 옵션은 더 이상 사용할 수 없습니다.

`skip_on_failure=False`를 설정하려던 것이 아니라면 `skip_on_failure=True`를 안전하게 설정할 수 있습니다.
그렇게 하면 필드 중 하나라도 검증에 실패했을 때 이 루트 검증기는 더 이상 호출되지 않습니다.

자세한 내용은 [마이그레이션 가이드](../migration.md)를 참조하세요.

## `model_serializer` 인스턴스 메서드 {#model-serializer-instance-method}

`@model_serializer`는 인스턴스 메서드에 적용해야 합니다.

이 에러는 `self`가 없는 인스턴스 메서드에 `model_serializer`를 적용할 때 발생합니다:

```python
from pydantic import BaseModel, PydanticUserError, model_serializer

try:

    class MyModel(BaseModel):
        a: int

        @model_serializer
        def _serialize(slf, x, y, z):
            return slf

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-serializer-instance-method'
```

또는 클래스 메서드에 적용할 때 발생합니다:

```python
from pydantic import BaseModel, PydanticUserError, model_serializer

try:

    class MyModel(BaseModel):
        a: int

        @model_serializer
        @classmethod
        def _serialize(self, x, y, z):
            return self

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-serializer-instance-method'
```

## `validator`, `field`, `config`, `info` {#validator-field-config-info}

`field`와 `config` 매개변수는 Pydantic V2에서 사용할 수 없습니다.
대신 `info` 매개변수를 사용하세요.

`info.config`를 통해 설정에 접근할 수 있지만,
Pydantic V1에서처럼 객체가 아니라 딕셔너리입니다.

`field` 인자는 더 이상 사용할 수 없습니다.

## Pydantic V1 검증기 시그니처 {#validator-v1-signature}

이 에러는 Pydantic V1 스타일 검증기에 지원되지 않는 시그니처를 사용할 때 발생합니다.

```python
import warnings

from pydantic import BaseModel, PydanticUserError, validator

warnings.filterwarnings('ignore', category=DeprecationWarning)

try:

    class Model(BaseModel):
        a: int

        @validator('a')
        def check_a(cls, value, foo):
            return value

except PydanticUserError as exc_info:
    assert exc_info.code == 'validator-v1-signature'
```

## 인식할 수 없는 `field_validator` 시그니처 {#validator-signature}

이 에러는 `field_validator` 또는 `model_validator` 함수의 시그니처가 잘못되었을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_validator

try:

    class Model(BaseModel):
        a: str

        @field_validator('a')
        @classmethod
        def check_a(cls):
            return 'a'

except PydanticUserError as exc_info:
    assert exc_info.code == 'validator-signature'
```

## 인식할 수 없는 `field_serializer` 시그니처 {#field-serializer-signature}

이 에러는 `field_serializer` 함수의 시그니처가 잘못되었을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_serializer

try:

    class Model(BaseModel):
        x: int

        @field_serializer('x')
        def no_args():
            return 'x'

except PydanticUserError as exc_info:
    assert exc_info.code == 'field-serializer-signature'
```

유효한 필드 직렬화기 시그니처는 다음과 같습니다:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic import FieldSerializationInfo, SerializerFunctionWrapHandler, field_serializer

# an instance method with the default mode or `mode='plain'`
@field_serializer('x')  # or @field_serializer('x', mode='plain')
def ser_x(self, value: Any, info: FieldSerializationInfo): ...

# a static method or function with the default mode or `mode='plain'`
@field_serializer('x')  # or @field_serializer('x', mode='plain')
@staticmethod
def ser_x(value: Any, info: FieldSerializationInfo): ...

# equivalent to
def ser_x(value: Any, info: FieldSerializationInfo): ...
serializer('x')(ser_x)

# an instance method with `mode='wrap'`
@field_serializer('x', mode='wrap')
def ser_x(self, value: Any, nxt: SerializerFunctionWrapHandler, info: FieldSerializationInfo): ...

# a static method or function with `mode='wrap'`
@field_serializer('x', mode='wrap')
@staticmethod
def ser_x(value: Any, nxt: SerializerFunctionWrapHandler, info: FieldSerializationInfo): ...

# equivalent to
def ser_x(value: Any, nxt: SerializerFunctionWrapHandler, info: FieldSerializationInfo): ...
serializer('x')(ser_x)

# For all of these, you can also choose to omit the `info` argument, for example:
@field_serializer('x')
def ser_x(self, value: Any): ...

@field_serializer('x', mode='wrap')
def ser_x(self, value: Any, handler: SerializerFunctionWrapHandler): ...
```

## 인식할 수 없는 `model_serializer` 시그니처 {#model-serializer-signature}

이 에러는 `model_serializer` 함수의 시그니처가 잘못되었을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, model_serializer

try:

    class MyModel(BaseModel):
        a: int

        @model_serializer
        def _serialize(self, x, y, z):
            return self

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-serializer-signature'
```

유효한 모델 직렬화기 시그니처는 다음과 같습니다:

```python {test="skip" lint="skip" upgrade="skip"}
from pydantic import SerializerFunctionWrapHandler, SerializationInfo, model_serializer

# an instance method with the default mode or `mode='plain'`
@model_serializer  # or model_serializer(mode='plain')
def mod_ser(self, info: SerializationInfo): ...

# an instance method with `mode='wrap'`
@model_serializer(mode='wrap')
def mod_ser(self, handler: SerializerFunctionWrapHandler, info: SerializationInfo): ...

# For all of these, you can also choose to omit the `info` argument, for example:
@model_serializer(mode='plain')
def mod_ser(self): ...

@model_serializer(mode='wrap')
def mod_ser(self, handler: SerializerFunctionWrapHandler): ...
```

## 여러 필드 직렬화기 {#multiple-field-serializers}

이 에러는 한 필드에 대해 여러 `model_serializer` 함수가 정의되었을 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError, field_serializer

try:

    class MyModel(BaseModel):
        x: int
        y: int

        @field_serializer('x', 'y')
        def serializer1(v):
            return f'{v:,}'

        @field_serializer('x')
        def serializer2(v):
            return v

except PydanticUserError as exc_info:
    assert exc_info.code == 'multiple-field-serializers'
```

## 유효하지 않은 어노테이션된 타입 {#invalid-annotated-type}

이 에러는 어노테이션이 타입에 적용될 수 없을 때 발생합니다.

```python
from typing import Annotated

from pydantic import BaseModel, FutureDate, PydanticUserError

try:

    class Model(BaseModel):
        foo: Annotated[str, FutureDate()]

except PydanticUserError as exc_info:
    assert exc_info.code == 'invalid-annotated-type'
```

## `TypeAdapter`에서 `config`가 사용되지 않음 {#type-adapter-config-unused}

타입이 재정의할 수 없는 자체 설정을 가진 타입(현재는 `BaseModel`, `TypedDict`, `dataclass`만 해당)일 때
`TypeAdapter`에 `config`를 전달하려고 하면 이 에러가 발생합니다:

```python
from typing_extensions import TypedDict

from pydantic import ConfigDict, PydanticUserError, TypeAdapter


class MyTypedDict(TypedDict):
    x: int


try:
    TypeAdapter(MyTypedDict, config=ConfigDict(strict=True))
except PydanticUserError as exc_info:
    assert exc_info.code == 'type-adapter-config-unused'
```

대신 타입을 서브클래싱하고 그 타입에서 설정을 재정의하거나 설정해야 합니다:

```python
from typing_extensions import TypedDict

from pydantic import ConfigDict, TypeAdapter


class MyTypedDict(TypedDict):
    x: int

    # or `model_config = ...` for BaseModel
    __pydantic_config__ = ConfigDict(strict=True)


TypeAdapter(MyTypedDict)  # ok
```

## `RootModel`에는 `model_config['extra']`를 지정할 수 없음 {#root-model-extra}

`RootModel`은 초기화 중에 추가 필드를 저장하거나 받을 수조차 없으므로, `RootModel`의 서브클래스를 만들 때
설정 `'extra'`의 값을 지정하려고 하면 에러가 발생합니다:

```python
from pydantic import PydanticUserError, RootModel

try:

    class MyRootModel(RootModel):
        model_config = {'extra': 'allow'}
        root: int

except PydanticUserError as exc_info:
    assert exc_info.code == 'root-model-extra'
```

## 타입 어노테이션을 평가할 수 없음 {#unevaluable-type-annotation}

타입 어노테이션은 대입 *이후에* 평가되므로, 필드 중 하나와 충돌하는 타입 어노테이션 이름을 사용하면 예상치 못한 결과를 얻을 수
있습니다. 다음과 같은 경우 에러가 발생합니다:

```python {test="skip"}
from datetime import date

from pydantic import BaseModel, Field


class Model(BaseModel):
    date: date = Field(description='A date')
```

우회 방법으로 별칭을 사용하거나 임포트를 변경할 수 있습니다:

```python {lint="skip"}
import datetime
# Or `from datetime import date as _date`

from pydantic import BaseModel, Field


class Model(BaseModel):
    date: datetime.date = Field(description='A date')
```

## 호환되지 않는 `dataclass`의 `init`와 `extra` 설정 {#dataclass-init-false-extra-allow}

Pydantic은 필드 중 하나라도 `init=False`가 설정되어 있으면
데이터클래스에 `extra='allow'` 설정을 지정하는 것을 허용하지 않습니다.

따라서 다음과 같이 할 수 없습니다:

```python {test="skip"}
from pydantic import ConfigDict, Field
from pydantic.dataclasses import dataclass


@dataclass(config=ConfigDict(extra='allow'))
class A:
    a: int = Field(init=False, default=1)
```

위의 코드 조각은 `A` 데이터클래스의 스키마 빌드 중에 다음 에러를 발생시킵니다:

```output
pydantic.errors.PydanticUserError: Field a has `init=False` and dataclass has config setting `extra="allow"`.
This combination is not allowed.
```

## `dataclass` 필드의 호환되지 않는 `init`와 `init_var` 설정 {#clashing-init-and-init-var}

`init=False`와 `init_var=True` 설정은 상호 배타적입니다. 함께 사용하면 아래 예제와 같은 `PydanticUserError`가 발생합니다.

```python {test="skip"}
from pydantic import Field
from pydantic.dataclasses import dataclass


@dataclass
class Foo:
    bar: str = Field(init=False, init_var=True)


"""
pydantic.errors.PydanticUserError: Dataclass field bar has init=False and init_var=True, but these are mutually exclusive.
"""
```

## `model_config`가 모델 필드로 사용됨 {#model-config-invalid-field-name}

이 에러는 `model_config`를 필드의 이름으로 사용할 때 발생합니다.

```python
from pydantic import BaseModel, PydanticUserError

try:

    class Model(BaseModel):
        model_config: str

except PydanticUserError as exc_info:
    assert exc_info.code == 'model-config-invalid-field-name'
```

## `BaseModel` 서브클래스에 사용된 [`with_config`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.with_config) {#with-config-on-model}

이 에러는 이미 Pydantic 모델인 클래스에 [`with_config`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.with_config) 데코레이터를 사용할 때 발생합니다(대신 `model_config` 어트리뷰트를 사용하세요).

```python
from pydantic import BaseModel, PydanticUserError, with_config

try:

    @with_config({'allow_inf_nan': True})
    class Model(BaseModel):
        bar: str

except PydanticUserError as exc_info:
    assert exc_info.code == 'with-config-on-model'
```

## `BaseModel` 서브클래스에 사용된 `dataclass` {#dataclass-on-model}

이 에러는 이미 Pydantic 모델인 클래스에 Pydantic `dataclass` 데코레이터를 사용할 때
발생합니다.

```python
from pydantic import BaseModel, PydanticUserError
from pydantic.dataclasses import dataclass

try:

    @dataclass
    class Model(BaseModel):
        bar: str

except PydanticUserError as exc_info:
    assert exc_info.code == 'dataclass-on-model'
```

## `validate_call`에서 지원되지 않는 타입 {#validate-call-type}

`validate_call`은 검증할 수 있는 콜러블에 몇 가지 제한이 있습니다. 이 에러는 지원되지 않는 콜러블에 사용하려고 할 때 발생합니다.
현재 지원되는 콜러블은 함수(람다는 포함하지만 내장 함수는 제외)와 메서드, 그리고 [`partial`](../../python/library/functools.md#functools.partial)의 인스턴스입니다.
[`partial`](../../python/library/functools.md#functools.partial)의 경우, 부분 적용되는 함수는 지원되는 콜러블 중 하나여야 합니다.

### `@classmethod`, `@staticmethod`, `@property`

이 데코레이터들은 `validate_call` 앞에 두어야 합니다.

```python
from pydantic import PydanticUserError, validate_call

# error
try:

    class A:
        @validate_call
        @classmethod
        def f1(cls): ...

except PydanticUserError as exc_info:
    assert exc_info.code == 'validate-call-type'


# correct
@classmethod
@validate_call
def f2(cls): ...
```

### 클래스

클래스 자체도 콜러블이지만, `validate_call`은 타입 어노테이션을 가져오기 위해 어떤 메서드(`__init__` 또는 `__new__`)를 사용할지 알아야 하므로 클래스에 적용할 수 없습니다. 클래스의 생성자를 검증하고 싶다면 대신 적절한 메서드 위에 `validate_call`을 두어야 합니다.

```python
from pydantic import PydanticUserError, validate_call

# error
try:

    @validate_call
    class A1: ...

except PydanticUserError as exc_info:
    assert exc_info.code == 'validate-call-type'


# correct
class A2:
    @validate_call
    def __init__(self): ...

    @validate_call
    def __new__(cls): ...
```

### 콜러블 인스턴스

`__call__` 메서드를 구현하면 인스턴스도 콜러블이 될 수 있지만, 현재 이러한 타입의 인스턴스는 `validate_call`로 검증할 수 없습니다.
이는 향후 변경될 수 있지만, 지금은 대신 `__call__`에 명시적으로 `validate_call`을 사용해야 합니다.

```python
from pydantic import PydanticUserError, validate_call

# error
try:

    class A1:
        def __call__(self): ...

    validate_call(A1())

except PydanticUserError as exc_info:
    assert exc_info.code == 'validate-call-type'


# correct
class A2:
    @validate_call
    def __call__(self): ...
```

### 유효하지 않은 시그니처

일반적으로 덜 흔하지만, 가능한 이유는 인자(보통 `self`)가 적어도 하나 없는 메서드를 검증하려고 하기 때문입니다.

```python
from pydantic import PydanticUserError, validate_call

try:

    class A:
        def f(): ...

    validate_call(A().f)
except PydanticUserError as exc_info:
    assert exc_info.code == 'validate-call-type'
```

## [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 없이 사용된 [`Unpack`](../../python/library/typing.md#typing.Unpack) {#unpack-typed-dict}

이 에러는 가변 키워드 매개변수에 타입 힌트를 지정하기 위해 [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 클래스 객체가 아닌 것과
함께 [`Unpack`](../../python/library/typing.md#typing.Unpack)을 사용할 때 발생합니다.

참고로 [관련 명세 섹션][related specification section]과 [PEP 692]를 참조하세요.

```python
from typing_extensions import Unpack

from pydantic import PydanticUserError, validate_call

try:

    @validate_call
    def func(**kwargs: Unpack[int]):
        pass

except PydanticUserError as exc_info:
    assert exc_info.code == 'unpack-typed-dict'
```

## 언패킹된 [`TypedDict`](../../python/library/typing.md#typing.TypedDict) 필드와 인자의 중복 {#overlapping-unpack-typed-dict}

이 에러는 가변 키워드 매개변수에 타입 힌트를 지정하는 데 사용된 타입이 지정된 딕셔너리의 필드 이름이
다른 매개변수와 겹칠 때 발생합니다([위치 전용](../../python/glossary.md#positional-only-parameter)인 경우는 제외).

참고로 [관련 명세 섹션][related specification section]과 [PEP 692]를 참조하세요.

```python
from typing_extensions import TypedDict, Unpack

from pydantic import PydanticUserError, validate_call


class TD(TypedDict):
    a: int


try:

    @validate_call
    def func(a: int, **kwargs: Unpack[TD]):
        pass

except PydanticUserError as exc_info:
    assert exc_info.code == 'overlapping-unpack-typed-dict'
```

[related specification section]: https://typing.readthedocs.io/en/latest/spec/callables.html#unpack-for-keyword-arguments
[PEP 692]: https://peps.python.org/pep-0692/

## 유효하지 않은 `Self` 타입 {#invalid-self-type}

현재 [`Self`](../../python/library/typing.md#typing.Self)는 클래스(구체적으로 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.BaseModel), [`NamedTuple`](../../python/library/typing.md#typing.NamedTuple), [`TypedDict`](../../python/library/typing.md#typing.TypedDict)의 서브클래스 또는 데이터클래스)의 필드에 어노테이션을 지정하는 데에만 사용할 수 있습니다. [`Self`](../../python/library/typing.md#typing.Self)를 다른 방식으로 사용하려고 하면 이 에러가 발생합니다.

```python
from typing_extensions import Self

from pydantic import PydanticUserError, validate_call

try:

    @validate_call
    def func(self: Self):
        pass

except PydanticUserError as exc_info:
    assert exc_info.code == 'invalid-self-type'
```

다음의 [`validate_call()`](https://docs.pydantic.dev/2.14/api/validate_call/#pydantic.validate_call) 예제도 타입 검사 관점에서는 올바르지만 이 에러를 발생시킵니다. 이는 향후 지원될 수 있습니다.

```python
from typing_extensions import Self

from pydantic import BaseModel, PydanticUserError, validate_call

try:

    class A(BaseModel):
        @validate_call
        def func(self, arg: Self):
            pass

except PydanticUserError as exc_info:
    assert exc_info.code == 'invalid-self-type'
```

## `validate_by_alias`와 `validate_by_name`이 모두 `False`로 설정됨 {#validate-by-alias-and-name-false}

이 에러는 설정에서 `validate_by_alias`와 `validate_by_name`을 `False`로 설정할 때 발생합니다.

이렇게 하면 어트리뷰트를 채우는 것이 불가능해지므로 허용되지 않습니다.

```python
from pydantic import BaseModel, ConfigDict, Field, PydanticUserError

try:

    class Model(BaseModel):
        a: int = Field(alias='A')

        model_config = ConfigDict(
            validate_by_alias=False, validate_by_name=False
        )

except PydanticUserError as exc_info:
    assert exc_info.code == 'validate-by-alias-and-name-false'
```
