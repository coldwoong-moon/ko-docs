<!-- 원문: https://docs.pydantic.dev/2.14/concepts/json_schema/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

??? api "API 문서"
    [`pydantic.json_schema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema)<br>

Pydantic을 사용하면 모델에서 JSON 스키마를 자동으로 생성하고 사용자 정의할 수 있습니다.
생성된 JSON 스키마는 다음 명세를 준수합니다:

* [JSON Schema Draft 2020-12](https://json-schema.org/draft/2020-12/release-notes.html)
* [OpenAPI Specification v3.1.0](https://github.com/OAI/OpenAPI-Specification).

## JSON 스키마 생성하기

다음 함수를 사용하여 JSON 스키마를 생성합니다:

* [`BaseModel.model_json_schema`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema)는 모델 스키마의 JSON화 가능한 딕셔너리를 반환합니다.
* [`TypeAdapter.json_schema`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema)는 어댑트된 타입 스키마의 JSON화 가능한 딕셔너리를 반환합니다.

!!! note
    이 메서드들을 각각 모델 또는 어댑트된 타입의 인스턴스를 직렬화하는
    [`BaseModel.model_dump_json`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_dump_json) 및
    [`TypeAdapter.dump_json`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.dump_json)과 혼동해서는 안 됩니다. 후자의 메서드들은 JSON 문자열을 반환합니다. 이에 비해
    [`BaseModel.model_json_schema`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema)와
    [`TypeAdapter.json_schema`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema)는 각각 모델 또는 어댑트된 타입의 JSON 스키마를
    나타내는 JSON화 가능한 딕셔너리를 반환합니다.

!!! note "JSON 스키마의 "JSON화 가능한" 성질에 대하여"
    [`model_json_schema`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema) 결과의 "JSON화 가능한" 성질과 관련하여,
    어떤 `BaseModel` `m`에 대해 `json.dumps(m.model_json_schema())`를 호출하면 유효한 JSON 문자열이 반환됩니다. 마찬가지로
    [`TypeAdapter.json_schema`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema)의 경우
    `json.dumps(TypeAdapter(<some_type>).json_schema())`를 호출하면 유효한 JSON 문자열이 반환됩니다.

!!! tip
    Pydantic은 다음 두 가지를 모두 지원합니다:

    1. [JSON 스키마 사용자 정의하기](#customizing-json-schema)
    2. [JSON 스키마 생성 과정 사용자 정의하기](#customizing-the-json-schema-generation-process)

    첫 번째 접근 방식은 일반적으로 범위가 더 좁으며, 더 구체적인 경우와 타입에 대해 JSON 스키마를
    사용자 정의할 수 있습니다. 두 번째 접근 방식은 일반적으로 범위가 더 넓으며, JSON 스키마 생성 과정 전반을
    사용자 정의할 수 있습니다. 어느 접근 방식으로도 같은 효과를 얻을 수 있지만,
    사용 사례에 따라 한쪽이 다른 쪽보다 더 간단한 해결책을 제공할 수 있습니다.

다음은 `BaseModel`에서 JSON 스키마를 생성하는 예제입니다:

```python {output="json"}
import json
from enum import Enum
from typing import Annotated

from pydantic import BaseModel, Field
from pydantic.config import ConfigDict


class FooBar(BaseModel):
    count: int
    size: float | None = None


class Gender(str, Enum):
    male = 'male'
    female = 'female'
    other = 'other'
    not_given = 'not_given'


class MainModel(BaseModel):
    """
    This is the description of the main model
    """

    model_config = ConfigDict(title='Main')

    foo_bar: FooBar
    gender: Annotated[Gender | None, Field(alias='Gender')] = None
    snap: int = Field(
        default=42,
        title='The Snap',
        description='this is the value of snap',
        gt=30,
        lt=50,
    )


main_model_schema = MainModel.model_json_schema()  # (1)!
print(json.dumps(main_model_schema, indent=2))  # (2)!
```

JSON 출력:

```json
{
  "$defs": {
    "FooBar": {
      "properties": {
        "count": {
          "title": "Count",
          "type": "integer"
        },
        "size": {
          "anyOf": [
            {
              "type": "number"
            },
            {
              "type": "null"
            }
          ],
          "default": null,
          "title": "Size"
        }
      },
      "required": [
        "count"
      ],
      "title": "FooBar",
      "type": "object"
    },
    "Gender": {
      "enum": [
        "male",
        "female",
        "other",
        "not_given"
      ],
      "title": "Gender",
      "type": "string"
    }
  },
  "description": "This is the description of the main model",
  "properties": {
    "foo_bar": {
      "$ref": "#/$defs/FooBar"
    },
    "Gender": {
      "anyOf": [
        {
          "$ref": "#/$defs/Gender"
        },
        {
          "type": "null"
        }
      ],
      "default": null
    },
    "snap": {
      "default": 42,
      "description": "this is the value of snap",
      "exclusiveMaximum": 50,
      "exclusiveMinimum": 30,
      "title": "The Snap",
      "type": "integer"
    }
  },
  "required": [
    "foo_bar"
  ],
  "title": "Main",
  "type": "object"
}
```


1. `MainModel` 스키마의 "JSON화 가능한" 딕셔너리를 생성합니다.
2. 스키마 딕셔너리에 `json.dumps`를 호출하면 JSON 문자열이 생성됩니다.

[`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter) 클래스를 사용하면 임의의 타입에 대해 검증, 직렬화,
JSON 스키마 생성을 수행하는 메서드를 가진 객체를 만들 수 있습니다. 이는 Pydantic V1의 `schema_of`(현재 사용 중단됨)를
완전히 대체합니다.

다음은 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)에서 JSON 스키마를 생성하는 예제입니다:

```python
from pydantic import TypeAdapter

adapter = TypeAdapter(list[int])
print(adapter.json_schema())
#> {'items': {'type': 'integer'}, 'type': 'array'}
```

다음 예제와 같이 [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)과 [`TypeAdapter`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter)의
조합에 대해서도 JSON 스키마를 생성할 수 있습니다:

```python {output="json"}
import json

from pydantic import BaseModel, TypeAdapter


class Cat(BaseModel):
    name: str
    color: str


class Dog(BaseModel):
    name: str
    breed: str


ta = TypeAdapter(Cat | Dog)
ta_schema = ta.json_schema()
print(json.dumps(ta_schema, indent=2))
```

JSON 출력:

```json
{
  "$defs": {
    "Cat": {
      "properties": {
        "name": {
          "title": "Name",
          "type": "string"
        },
        "color": {
          "title": "Color",
          "type": "string"
        }
      },
      "required": [
        "name",
        "color"
      ],
      "title": "Cat",
      "type": "object"
    },
    "Dog": {
      "properties": {
        "name": {
          "title": "Name",
          "type": "string"
        },
        "breed": {
          "title": "Breed",
          "type": "string"
        }
      },
      "required": [
        "name",
        "breed"
      ],
      "title": "Dog",
      "type": "object"
    }
  },
  "anyOf": [
    {
      "$ref": "#/$defs/Cat"
    },
    {
      "$ref": "#/$defs/Dog"
    }
  ]
}
```


### `JsonSchemaMode` 설정하기

[`model_json_schema`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema)와
[`TypeAdapter.json_schema`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema) 메서드의 `mode` 매개변수를 통해
JSON 스키마 생성 모드를 지정합니다. 기본적으로 모드는 `'validation'`으로 설정되며, 이는 모델의
검증 스키마에 대응하는 JSON 스키마를 생성합니다.

[`JsonSchemaMode`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.JsonSchemaMode)는 `mode` 매개변수에 사용할 수 있는 옵션을 나타내는 타입 별칭입니다:

* `'validation'`
* `'serialization'`

다음은 `mode` 매개변수를 지정하는 방법과 그것이 생성된 JSON 스키마에 미치는 영향을 보여 주는 예제입니다:

```python
from decimal import Decimal

from pydantic import BaseModel


class Model(BaseModel):
    a: Decimal = Decimal('12.34')


print(Model.model_json_schema(mode='validation'))
"""
{
    'properties': {
        'a': {
            'anyOf': [{'type': 'number'}, {'type': 'string'}],
            'default': '12.34',
            'title': 'A',
        }
    },
    'title': 'Model',
    'type': 'object',
}
"""

print(Model.model_json_schema(mode='serialization'))
"""
{
    'properties': {'a': {'default': '12.34', 'title': 'A', 'type': 'string'}},
    'title': 'Model',
    'type': 'object',
}
"""
```

## JSON 스키마 사용자 정의하기

생성된 JSON 스키마는 [필드 수준](#field-level-customization)과 [모델 수준](#model-level-customization) 모두에서 사용자 정의할 수 있습니다.

필드 수준과 모델 수준 모두에서 [`json_schema_extra` 옵션](#using-json_schema_extra)을 사용하여 JSON 스키마에 추가 정보를 더할 수 있습니다.

사용자 정의 타입을 위해 Pydantic은 JSON 스키마 생성을 사용자 정의하는 다른 도구를 제공합니다:

1. [`WithJsonSchema` 어노테이션](#withjsonschema-annotation)
2. [`SkipJsonSchema` 어노테이션](#skipjsonschema-annotation)
3. [`__get_pydantic_core_schema__` 구현하기](#implementing_get_pydantic_core_schema)
4. [`__get_pydantic_json_schema__` 구현하기](#implementing_get_pydantic_json_schema)

### 필드 수준 사용자 정의

[필드](fields.md)의 JSON 스키마를 사용자 정의할 수 있습니다. 이는 보통 [`Field()`](https://docs.pydantic.dev/2.14/api/fields/#pydantic.fields.Field)
함수를 사용하여 수행합니다.

일부 필드 매개변수는 생성된 JSON 스키마를 사용자 정의하는 데에만 사용됩니다:

* `title`: 필드의 제목.
* `description`: 필드의 설명.
* `examples`: 필드의 예시.
* `json_schema_extra`: 필드에 추가할 추가 JSON 스키마 속성([전용 문서](#using-json_schema_extra) 참조).
* `field_title_generator`: 필드의 이름과 정보를 기반으로 필드의 제목을 프로그래밍 방식으로 설정하는 함수.

예를 들면 다음과 같습니다:

```python {output="json"}
import json
from typing import Annotated

from pydantic import BaseModel, EmailStr, Field, SecretStr


class User(BaseModel):
    age: int = Field(description='Age of the user')
    email: Annotated[EmailStr, Field(examples=['marcelo@mail.com'])]  # (1)!
    name: str = Field(title='Username')
    password: SecretStr = Field(
        json_schema_extra={
            'title': 'Password',
            'description': 'Password of the user',
            'examples': ['123456'],
        }
    )


print(json.dumps(User.model_json_schema(), indent=2))
```

JSON 출력:

```json
{
  "properties": {
    "age": {
      "description": "Age of the user",
      "title": "Age",
      "type": "integer"
    },
    "email": {
      "examples": [
        "marcelo@mail.com"
      ],
      "format": "email",
      "title": "Email",
      "type": "string"
    },
    "name": {
      "title": "Username",
      "type": "string"
    },
    "password": {
      "description": "Password of the user",
      "examples": [
        "123456"
      ],
      "format": "password",
      "title": "Password",
      "type": "string",
      "writeOnly": true
    }
  },
  "required": [
    "age",
    "email",
    "name",
    "password"
  ],
  "title": "User",
  "type": "object"
}
```


1. [어노테이션 패턴](fields.md#the-annotated-pattern)도 사용할 수 있습니다.

### 프로그래밍 방식의 필드 제목 생성

`field_title_generator` 매개변수를 사용하여 필드의 이름과 정보를 기반으로 필드의 제목을 프로그래밍 방식으로 생성할 수 있습니다.

다음 예제를 참조하세요:

```python
import json

from pydantic import BaseModel, Field
from pydantic.fields import FieldInfo


def make_title(field_name: str, field_info: FieldInfo) -> str:
    return field_name.upper()


class Person(BaseModel):
    name: str = Field(field_title_generator=make_title)
    age: int = Field(field_title_generator=make_title)


print(json.dumps(Person.model_json_schema(), indent=2))
"""
{
  "properties": {
    "name": {
      "title": "NAME",
      "type": "string"
    },
    "age": {
      "title": "AGE",
      "type": "integer"
    }
  },
  "required": [
    "name",
    "age"
  ],
  "title": "Person",
  "type": "object"
}
"""
```

### 모델 수준 사용자 정의

[모델 설정](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict)을 사용하여 모델의 JSON 스키마 생성을 사용자 정의할 수도 있습니다.
구체적으로 다음 설정 옵션이 관련됩니다:

* [`title`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.title)
* [`json_schema_extra`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.json_schema_extra)
* [`json_schema_mode_override`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.json_schema_mode_override)
* [`field_title_generator`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.field_title_generator)
* [`model_title_generator`](https://docs.pydantic.dev/2.14/api/config/#pydantic.config.ConfigDict.model_title_generator)

### `json_schema_extra` 사용하기

`json_schema_extra` 옵션을 사용하여 [필드 수준](#field-level-customization)이나 [모델 수준](#model-level-customization)에서
JSON 스키마에 추가 정보를 더할 수 있습니다.
`json_schema_extra`에는 `dict`나 `Callable`을 전달할 수 있습니다.

#### `dict`와 함께 `json_schema_extra` 사용하기

`json_schema_extra`에 `dict`를 전달하여 JSON 스키마에 추가 정보를 더할 수 있습니다:

```python {output="json"}
import json

from pydantic import BaseModel, ConfigDict


class Model(BaseModel):
    a: str

    model_config = ConfigDict(json_schema_extra={'examples': [{'a': 'Foo'}]})


print(json.dumps(Model.model_json_schema(), indent=2))
```

JSON 출력:

```json
{
  "examples": [
    {
      "a": "Foo"
    }
  ],
  "properties": {
    "a": {
      "title": "A",
      "type": "string"
    }
  },
  "required": [
    "a"
  ],
  "title": "Model",
  "type": "object"
}
```


#### `Callable`과 함께 `json_schema_extra` 사용하기

`json_schema_extra`에 `Callable`을 전달하여 함수로 JSON 스키마를 수정할 수 있습니다:

```python {output="json"}
import json

from pydantic import BaseModel, Field


def pop_default(s):
    s.pop('default')


class Model(BaseModel):
    a: int = Field(default=1, json_schema_extra=pop_default)


print(json.dumps(Model.model_json_schema(), indent=2))
```

JSON 출력:

```json
{
  "properties": {
    "a": {
      "title": "A",
      "type": "integer"
    }
  },
  "title": "Model",
  "type": "object"
}
```


#### `json_schema_extra` 병합하기

v2.9부터 Pydantic은 어노테이션된 타입의 `json_schema_extra` 딕셔너리를 병합합니다.
이 패턴은 이전의 재정의 동작보다 더 누적적인 병합 접근 방식을 제공합니다.
이는 여러 타입에 걸쳐 json 스키마 추가 정보를 재사용하는 경우 상당히 도움이 될 수 있습니다.

우리는 이 변경을 주로 버그 수정으로 보았습니다. `BaseModel` 인스턴스와 `TypeAdapter` 인스턴스 사이의
`json_schema_extra` 병합 동작에 있던 의도하지 않은 차이를 해결하기 때문입니다. 자세한 내용은
[이 이슈](https://github.com/pydantic/pydantic/issues/9210)를 참조하세요.

```python
import json
from typing import Annotated, TypeAlias

from pydantic import Field, TypeAdapter

ExternalType: TypeAlias = Annotated[
    int, Field(json_schema_extra={'key1': 'value1'})
]

ta = TypeAdapter(
    Annotated[ExternalType, Field(json_schema_extra={'key2': 'value2'})]
)
print(json.dumps(ta.json_schema(), indent=2))
"""
{
  "key1": "value1",
  "key2": "value2",
  "type": "integer"
}
"""
```

!!! note
    우리는 `dict` 타입과 `callable` 타입의 `json_schema_extra` 지정을 섞어 합성하는 것을 더 이상 지원하지 않습니다(완전히 지원한 적도 없습니다).
    사용 사례에 이것이 꼭 필요하다면 [pydantic 이슈를 열어](https://github.com/pydantic/pydantic/issues/new/choose) 상황을 설명해 주세요. 설득력 있는 사례가 제시되면 기꺼이 이 결정을 재고하겠습니다.

### `WithJsonSchema` 어노테이션

!!! tip
    사용자 정의 타입에는 [`__get_pydantic_json_schema__()`를 구현하는 것](#implementing_get_pydantic_json_schema)보다
    [`WithJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.WithJsonSchema)를 사용하는 것이 더 단순하고 오류가 발생할 가능성이 적으므로
    권장됩니다.

타입의 JSON 스키마를 재정의하는 데 사용되는 어노테이션입니다.

이는 기본적으로 어떤 JSON 스키마도 생성하지 않는 타입(예: [`Callable`](../../python/library/collections.abc.md#collections.abc.Callable))에 JSON 스키마를
설정하고 싶을 때 유용합니다. 이것은 해당 타입에 대해 생성된 전체 JSON 스키마를 재정의한다는 점에
유의하세요(다음 예제에서는 `'type'`도 제공해야 합니다).

```python {output="json"}
import json
from typing import Annotated

from pydantic import BaseModel, WithJsonSchema

MyInt = Annotated[
    int,
    WithJsonSchema({'type': 'integer', 'examples': [1, 0, -1]}),
]


class Model(BaseModel):
    a: MyInt


print(json.dumps(Model.model_json_schema(), indent=2))
```

JSON 출력:

```json
{
  "properties": {
    "a": {
      "examples": [
        1,
        0,
        -1
      ],
      "title": "A",
      "type": "integer"
    }
  },
  "required": [
    "a"
  ],
  "title": "Model",
  "type": "object"
}
```


자세한 내용은 [API 문서](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.WithJsonSchema)를 참조하세요.

!!! note
    [검증기](validators.md)가 연결된 필드의 JSON 스키마를 미세 조정하기 위해
    [`WithJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.WithJsonSchema) 어노테이션을 사용하고 싶을 수 있습니다. 그 대신
    [`json_schema_input_type` 인자](validators.md#json-schema-and-field-validators)를 사용하는 것이 좋습니다.

### `SkipJsonSchema` 어노테이션

??? api "API 문서"
    [`pydantic.json_schema.SkipJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.SkipJsonSchema)<br>

[`SkipJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.SkipJsonSchema) 어노테이션을 사용하여 포함된 필드(또는 필드 명세의 일부)를
생성된 JSON 스키마에서 건너뛸 수 있습니다. 자세한 내용은 API 문서를 참조하세요.

### `__get_pydantic_core_schema__` 구현하기 <a name="implementing_get_pydantic_core_schema"></a>

(`field_name: TheType` 또는 `field_name: Annotated[TheType, ...]`로 사용되는) 사용자 정의 타입과
(`field_name: Annotated[int, SomeMetadata]`로 사용되는) `Annotated` 메타데이터는
`__get_pydantic_core_schema__`를 구현하여 생성된 스키마를 수정하거나 재정의할 수 있습니다.
이 메서드는 두 개의 위치 인자를 받습니다:

1. 이 타입에 대응하는 타입 어노테이션(즉 `TheType[T](../../python/builtins/functions.md#int)`의 경우 `TheType[int]`가 됩니다).
2. `__get_pydantic_core_schema__`의 다음 구현체를 호출하는 핸들러/콜백.

핸들러 시스템은 [*wrap* 필드 검증기](validators.md#field-wrap-validator)와 똑같이 동작합니다.
이 경우 입력은 타입이고 출력은 `core_schema`입니다.

다음은 생성된 `core_schema`를 *재정의*하는 사용자 정의 타입의 예제입니다:

```python
from dataclasses import dataclass
from typing import Any

from pydantic_core import core_schema

from pydantic import BaseModel, GetCoreSchemaHandler


@dataclass
class CompressedString:
    dictionary: dict[int, str]
    text: list[int]

    def build(self) -> str:
        return ' '.join([self.dictionary[key] for key in self.text])

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source: type[Any], handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        assert source is CompressedString
        return core_schema.no_info_after_validator_function(
            cls._validate,
            core_schema.str_schema(),
            serialization=core_schema.plain_serializer_function_ser_schema(
                cls._serialize,
                info_arg=False,
                return_schema=core_schema.str_schema(),
            ),
        )

    @staticmethod
    def _validate(value: str) -> 'CompressedString':
        inverse_dictionary: dict[str, int] = {}
        text: list[int] = []
        for word in value.split(' '):
            if word not in inverse_dictionary:
                inverse_dictionary[word] = len(inverse_dictionary)
            text.append(inverse_dictionary[word])
        return CompressedString(
            {v: k for k, v in inverse_dictionary.items()}, text
        )

    @staticmethod
    def _serialize(value: 'CompressedString') -> str:
        return value.build()


class MyModel(BaseModel):
    value: CompressedString


print(MyModel.model_json_schema())
"""
{
    'properties': {'value': {'title': 'Value', 'type': 'string'}},
    'required': ['value'],
    'title': 'MyModel',
    'type': 'object',
}
"""
print(MyModel(value='fox fox fox dog fox'))
"""
value = CompressedString(dictionary={0: 'fox', 1: 'dog'}, text=[0, 0, 0, 1, 0])
"""

print(MyModel(value='fox fox fox dog fox').model_dump(mode='json'))
#> {'value': 'fox fox fox dog fox'}
```

Pydantic은 `CompressedString`의 스키마를 생성하는 방법을 알지 못하므로, `__get_pydantic_core_schema__` 메서드에서
`handler(source)`를 호출하면 `pydantic.errors.PydanticSchemaGenerationError` 에러가 발생합니다.
대부분의 사용자 정의 타입이 이에 해당하므로, 사용자 정의 타입에서는 `handler`를 호출하고 싶은 경우가 거의 없습니다.

`Annotated` 메타데이터의 과정도 거의 같지만, 일반적으로 `handler`를 호출하여 Pydantic이 스키마 생성을
처리하게 할 수 있다는 점이 다릅니다.

```python
from collections.abc import Sequence
from dataclasses import dataclass
from typing import Annotated, Any

from pydantic_core import core_schema

from pydantic import BaseModel, GetCoreSchemaHandler, ValidationError


@dataclass
class RestrictCharacters:
    alphabet: Sequence[str]

    def __get_pydantic_core_schema__(
        self, source: type[Any], handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        if not self.alphabet:
            raise ValueError('Alphabet may not be empty')
        schema = handler(
            source
        )  # get the CoreSchema from the type / inner constraints
        if schema['type'] != 'str':
            raise TypeError('RestrictCharacters can only be applied to strings')
        return core_schema.no_info_after_validator_function(
            self.validate,
            schema,
        )

    def validate(self, value: str) -> str:
        if any(c not in self.alphabet for c in value):
            raise ValueError(
                f'{value!r} is not restricted to {self.alphabet!r}'
            )
        return value


class MyModel(BaseModel):
    value: Annotated[str, RestrictCharacters('ABC')]


print(MyModel.model_json_schema())
"""
{
    'properties': {'value': {'title': 'Value', 'type': 'string'}},
    'required': ['value'],
    'title': 'MyModel',
    'type': 'object',
}
"""
print(MyModel(value='CBA'))
#> value='CBA'

try:
    MyModel(value='XYZ')
except ValidationError as e:
    print(e)
    """
    1 validation error for MyModel
    value
      Value error, 'XYZ' is not restricted to 'ABC' [type=value_error, input_value='XYZ', input_type=str]
    """
```

지금까지는 스키마를 감쌌지만, 단지 *수정*하거나 *무시*하고 싶다면 그렇게 할 수도 있습니다.

스키마를 수정하려면 먼저 핸들러를 호출한 다음 결과를 변경합니다:

```python
from typing import Annotated, Any

from pydantic_core import ValidationError, core_schema

from pydantic import BaseModel, GetCoreSchemaHandler


class SmallString:
    def __get_pydantic_core_schema__(
        self,
        source: type[Any],
        handler: GetCoreSchemaHandler,
    ) -> core_schema.CoreSchema:
        schema = handler(source)
        assert schema['type'] == 'str'
        schema['max_length'] = 10  # modify in place
        return schema


class MyModel(BaseModel):
    value: Annotated[str, SmallString()]


try:
    MyModel(value='too long!!!!!')
except ValidationError as e:
    print(e)
    """
    1 validation error for MyModel
    value
      String should have at most 10 characters [type=string_too_long, input_value='too long!!!!!', input_type=str]
    """
```

!!! tip
    제자리에서 변경하기만 하는 경우에도 *반드시* 스키마를 반환해야 한다는 점에 유의하세요.

스키마를 완전히 재정의하려면 핸들러를 호출하지 말고 자체 `CoreSchema`를
반환합니다:

```python
from typing import Annotated, Any

from pydantic_core import ValidationError, core_schema

from pydantic import BaseModel, GetCoreSchemaHandler


class AllowAnySubclass:
    def __get_pydantic_core_schema__(
        self, source: type[Any], handler: GetCoreSchemaHandler
    ) -> core_schema.CoreSchema:
        # we can't call handler since it will fail for arbitrary types
        def validate(value: Any) -> Any:
            if not isinstance(value, source):
                raise ValueError(
                    f'Expected an instance of {source}, got an instance of {type(value)}'
                )
            return value

        return core_schema.no_info_plain_validator_function(validate)


class Foo:
    pass


class Model(BaseModel):
    f: Annotated[Foo, AllowAnySubclass()]


print(Model(f=Foo()))
#> f=<__main__.Foo object at 0x0123456789ab>


class NotFoo:
    pass


try:
    Model(f=NotFoo())
except ValidationError as e:
    print(e)
    """
    1 validation error for Model
    f
      Value error, Expected an instance of <class '__main__.Foo'>, got an instance of <class '__main__.NotFoo'> [type=value_error, input_value=<__main__.NotFoo object at 0x0123456789ab>, input_type=NotFoo]
    """
```

### `__get_pydantic_json_schema__` 구현하기 <a name="implementing_get_pydantic_json_schema"></a>

`__get_pydantic_json_schema__`를 구현하여 생성된 json 스키마를 수정하거나 재정의할 수도 있습니다.
이 메서드를 수정하는 것은 JSON 스키마에만 영향을 미치며, 검증과 직렬화에 사용되는 코어 스키마에는 영향을 미치지 않습니다.

다음은 생성된 JSON 스키마를 수정하는 예제입니다:

```python {output="json"}
import json
from typing import Any

from pydantic_core import core_schema as cs

from pydantic import GetCoreSchemaHandler, GetJsonSchemaHandler, TypeAdapter
from pydantic.json_schema import JsonSchemaValue


class Person:
    name: str
    age: int

    def __init__(self, name: str, age: int):
        self.name = name
        self.age = age

    @classmethod
    def __get_pydantic_core_schema__(
        cls, source_type: Any, handler: GetCoreSchemaHandler
    ) -> cs.CoreSchema:
        return cs.typed_dict_schema(
            {
                'name': cs.typed_dict_field(cs.str_schema()),
                'age': cs.typed_dict_field(cs.int_schema()),
            },
        )

    @classmethod
    def __get_pydantic_json_schema__(
        cls, core_schema: cs.CoreSchema, handler: GetJsonSchemaHandler
    ) -> JsonSchemaValue:
        json_schema = handler(core_schema)
        json_schema = handler.resolve_ref_schema(json_schema)
        json_schema['examples'] = [
            {
                'name': 'John Doe',
                'age': 25,
            }
        ]
        json_schema['title'] = 'Person'
        return json_schema


print(json.dumps(TypeAdapter(Person).json_schema(), indent=2))
```

JSON 출력:

```json
{
  "examples": [
    {
      "age": 25,
      "name": "John Doe"
    }
  ],
  "properties": {
    "name": {
      "title": "Name",
      "type": "string"
    },
    "age": {
      "title": "Age",
      "type": "integer"
    }
  },
  "required": [
    "name",
    "age"
  ],
  "title": "Person",
  "type": "object"
}
```


### `field_title_generator` 사용하기

`field_title_generator` 매개변수를 사용하여 필드의 이름과 정보를 기반으로 필드의 제목을 프로그래밍 방식으로 생성할 수 있습니다.
이는 필드 수준의 `field_title_generator`와 비슷하지만, `ConfigDict` 옵션은 클래스의 모든 필드에 적용됩니다.

다음 예제를 참조하세요:

```python
import json

from pydantic import BaseModel, ConfigDict


class Person(BaseModel):
    model_config = ConfigDict(
        field_title_generator=lambda field_name, field_info: field_name.upper()
    )
    name: str
    age: int


print(json.dumps(Person.model_json_schema(), indent=2))
"""
{
  "properties": {
    "name": {
      "title": "NAME",
      "type": "string"
    },
    "age": {
      "title": "AGE",
      "type": "integer"
    }
  },
  "required": [
    "name",
    "age"
  ],
  "title": "Person",
  "type": "object"
}
"""
```

### `model_title_generator` 사용하기

`model_title_generator` 설정 옵션은 `field_title_generator` 옵션과 비슷하지만, 모델 자체의 제목에 적용되며
모델 클래스를 입력으로 받습니다.

다음 예제를 참조하세요:

```python
import json

from pydantic import BaseModel, ConfigDict


def make_title(model: type) -> str:
    return f'Title-{model.__name__}'


class Person(BaseModel):
    model_config = ConfigDict(model_title_generator=make_title)
    name: str
    age: int


print(json.dumps(Person.model_json_schema(), indent=2))
"""
{
  "properties": {
    "name": {
      "title": "Name",
      "type": "string"
    },
    "age": {
      "title": "Age",
      "type": "integer"
    }
  },
  "required": [
    "name",
    "age"
  ],
  "title": "Title-Person",
  "type": "object"
}
"""
```

## JSON 스키마 타입

타입, 사용자 정의 필드 타입, (`max_length` 같은) 제약 조건은 (동등한 것이 있는 경우) 다음 우선순위에 따라
해당하는 명세 형식에 매핑됩니다:

1. [JSON Schema Core](https://json-schema.org/draft/2020-12/json-schema-core)
2. [JSON Schema Validation](https://json-schema.org/draft/2020-12/json-schema-validation)
3. [OpenAPI Data Types](https://github.com/OAI/OpenAPI-Specification/blob/master/versions/3.0.2.md#data-types)
4. 표준 `format` JSON 필드는 더 복잡한 `string` 하위 타입에 대한 Pydantic 확장을 정의하는 데 사용됩니다.

Python 또는 Pydantic에서 JSON 스키마로의 필드 스키마 매핑은 다음과 같이 이루어집니다:

| Python 타입 | JSON 스키마 타입 | 추가 JSON 스키마 | 정의된 곳 | 비고 |
| - | - | - | - | - |
| `None` | `null` |  | JSON Schema Core | `type(None)` 또는 `Literal[None]`도 같습니다 |
| `bool` | `boolean` |  | JSON Schema Core |  |
| `str` | `string` |  | JSON Schema Core |  |
| `float` | `number` |  | JSON Schema Core |  |
| `int` | `integer` |  | JSON Schema Validation |  |
| `dict` | `object` |  | JSON Schema Core |  |
| `list` | `array` | `{"items": {}}` | JSON Schema Core |  |
| `tuple-positional` | `array` | `{"items": {}}` | JSON Schema Core |  |
| `tuple-variable` | `array` | `{"items": {}}` | JSON Schema Core |  |
| `set` | `array` | `{"uniqueItems": true, "items": {}}` | JSON Schema Validation |  |
| `frozenset` | `array` | `{"uniqueItems": true, "items": {}}` | JSON Schema Validation |  |
| `List[str]` | `array` | `{"items": {"type": "string"}}` | JSON Schema Validation | 다른 모든 하위 타입에 대해서도 동등합니다. 예: `List[int]`. |
| `Tuple[str, ...]` | `array` | `{"items": {"type": "string"}}` | JSON Schema Validation | 다른 모든 하위 타입에 대해서도 동등합니다. 예: `Tuple[int, ...]`. |
| `Tuple[str, int]` | `array` | `{"minItems": 2, "maxItems": 2, "prefixItems": [{"type": "string"}, {"type": "integer"}]}` | JSON Schema Validation | 다른 모든 하위 타입 집합에 대해서도 동등합니다. 참고: OpenAPI용 스키마를 사용한다면 이 선언을 사용해서는 안 됩니다. (JSON 스키마에서는 유효하지만) OpenAPI에서는 유효하지 않기 때문입니다. |
| `Dict[str, int]` | `object` | `{"additionalProperties": {"type": "integer"}}` | JSON Schema Validation | 딕셔너리의 다른 모든 하위 필드에 대해서도 동등합니다. Pydantic에서는 딕셔너리의 키로 다른 타입을 사용할 수 있지만, JSON에서는 문자열만 유효한 키이므로 JSON 스키마 키 타입으로는 str만 유효하다는 점을 유의하세요. |
| `Union[str, int]` | `anyOf` | `{"anyOf": [{"type": "string"}, {"type": "integer"}]}` | JSON Schema Validation | 유니언의 다른 모든 하위 필드에 대해서도 동등합니다. |
| `Enum` | `enum` | `{"enum": [...]}` | JSON Schema Validation | enum의 모든 리터럴 값이 정의에 포함됩니다. |
| `SecretStr` | `string` | `{"format": "password", "writeOnly": true}` | JSON Schema Validation |  |
| `SecretBytes` | `string` | `{"format": "password", "writeOnly": true}` | JSON Schema Validation |  |
| `EmailStr` | `string` | `{"format": "email"}` | JSON Schema Validation |  |
| `NameEmail` | `string` | `{"format": "name-email"}` | Pydantic standard "format" extension |  |
| `AnyUrl` | `string` | `{"format": "uri"}` | JSON Schema Validation |  |
| `Pattern` | `string` | `{"format": "regex"}` | JSON Schema Validation |  |
| `bytes` | `string` | `{"format": "binary"}` | OpenAPI |  |
| `Decimal` | `anyOf` | `{"anyOf": [{"type": "number"}, {"type": "string"}]}` | JSON Schema Core | 검증할 때는 숫자와 문자열이 모두 허용됩니다. 직렬화 모드에서는 decimal이 문자열로 직렬화되므로 스키마가 `{"type": "string"}`입니다. |
| `UUID1` | `string` | `{"format": "uuid1"}` | Pydantic standard "format" extension |  |
| `UUID3` | `string` | `{"format": "uuid3"}` | Pydantic standard "format" extension |  |
| `UUID4` | `string` | `{"format": "uuid4"}` | Pydantic standard "format" extension |  |
| `UUID5` | `string` | `{"format": "uuid5"}` | Pydantic standard "format" extension |  |
| `UUID` | `string` | `{"format": "uuid"}` | Pydantic standard "format" extension | OpenAPI에서 제안됨. |
| `FilePath` | `string` | `{"format": "file-path"}` | Pydantic standard "format" extension |  |
| `DirectoryPath` | `string` | `{"format": "directory-path"}` | Pydantic standard "format" extension |  |
| `Path` | `string` | `{"format": "path"}` | Pydantic standard "format" extension |  |
| `datetime` | `string` | `{"format": "date-time"}` | JSON Schema Validation |  |
| `date` | `string` | `{"format": "date"}` | JSON Schema Validation |  |
| `time` | `string` | `{"format": "time"}` | JSON Schema Validation |  |
| `timedelta` | `string` | `{"format": "duration"}` | JSON Schema Validation | ISO 8601 기간. `ser_json_timedelta='float'`인 직렬화 모드에서는 스키마가 대신 `{"type": "number"}`입니다. |
| `Json` | `string` | `{"contentMediaType": "application/json", "contentSchema": {}}` | JSON Schema Validation | `contentSchema`는 감싸진 타입의 스키마입니다. 예를 들어 `Json[int]`의 경우 `{"type": "integer"}`입니다. |
| `IPv4Address` | `string` | `{"format": "ipv4"}` | JSON Schema Validation |  |
| `IPv6Address` | `string` | `{"format": "ipv6"}` | JSON Schema Validation |  |
| `IPvAnyAddress` | `string` | `{"format": "ipvanyaddress"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv4 또는 IPv6 주소 |
| `IPv4Interface` | `string` | `{"format": "ipv4interface"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv4 인터페이스 |
| `IPv6Interface` | `string` | `{"format": "ipv6interface"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv6 인터페이스 |
| `IPvAnyInterface` | `string` | `{"format": "ipvanyinterface"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv4 또는 IPv6 인터페이스 |
| `IPv4Network` | `string` | `{"format": "ipv4network"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv4 네트워크 |
| `IPv6Network` | `string` | `{"format": "ipv6network"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv6 네트워크 |
| `IPvAnyNetwork` | `string` | `{"format": "ipvanynetwork"}` | Pydantic standard "format" extension | `ipaddress` 모듈에서 사용되는 IPv4 또는 IPv6 네트워크 |
| `StrictBool` | `boolean` |  | JSON Schema Core |  |
| `StrictStr` | `string` |  | JSON Schema Core |  |
| `ConstrainedStr` | `string` |  | JSON Schema Core | 타입에 제약 조건 값이 선언되어 있으면 검증으로 포함됩니다. 아래의 `constr` 매핑을 참조하세요. |
| `constr(pattern='^text$', min_length=2, max_length=10)` | `string` | `{"pattern": "^text$", "minLength": 2, "maxLength": 10}` | JSON Schema Validation | 함수에 전달되지 않은(정의되지 않은) 인자는 스키마에 포함되지 않습니다. |
| `ConstrainedInt` | `integer` |  | JSON Schema Core | 타입에 제약 조건 값이 선언되어 있으면 검증으로 포함됩니다. 아래의 `conint` 매핑을 참조하세요. |
| `conint(gt=1, ge=2, lt=6, le=5, multiple_of=2)` | `integer` | `{"maximum": 5, "exclusiveMaximum": 6, "minimum": 2, "exclusiveMinimum": 1, "multipleOf": 2}` |  | 함수에 전달되지 않은(정의되지 않은) 인자는 스키마에 포함되지 않습니다. |
| `PositiveInt` | `integer` | `{"exclusiveMinimum": 0}` | JSON Schema Validation |  |
| `NegativeInt` | `integer` | `{"exclusiveMaximum": 0}` | JSON Schema Validation |  |
| `NonNegativeInt` | `integer` | `{"minimum": 0}` | JSON Schema Validation |  |
| `NonPositiveInt` | `integer` | `{"maximum": 0}` | JSON Schema Validation |  |
| `ConstrainedFloat` | `number` |  | JSON Schema Core | 타입에 제약 조건 값이 선언되어 있으면 검증으로 포함됩니다. 아래의 `confloat` 매핑을 참조하세요. |
| `confloat(gt=1, ge=2, lt=6, le=5, multiple_of=2)` | `number` | `{"maximum": 5, "exclusiveMaximum": 6, "minimum": 2, "exclusiveMinimum": 1, "multipleOf": 2}` | JSON Schema Validation | 함수에 전달되지 않은(정의되지 않은) 인자는 스키마에 포함되지 않습니다. |
| `PositiveFloat` | `number` | `{"exclusiveMinimum": 0}` | JSON Schema Validation |  |
| `NegativeFloat` | `number` | `{"exclusiveMaximum": 0}` | JSON Schema Validation |  |
| `NonNegativeFloat` | `number` | `{"minimum": 0}` | JSON Schema Validation |  |
| `NonPositiveFloat` | `number` | `{"maximum": 0}` | JSON Schema Validation |  |
| `ConstrainedDecimal` | `number` |  | JSON Schema Core | 타입에 제약 조건 값이 선언되어 있으면 검증으로 포함됩니다. 아래의 `condecimal` 매핑을 참조하세요. |
| `condecimal(gt=1, ge=2, lt=6, le=5, multiple_of=2)` | `number` | `{"maximum": 5, "exclusiveMaximum": 6, "minimum": 2, "exclusiveMinimum": 1, "multipleOf": 2}` | JSON Schema Validation | 함수에 전달되지 않은(정의되지 않은) 인자는 스키마에 포함되지 않습니다. |
| `BaseModel` | `object` |  | JSON Schema Core | 정의된 모든 속성은 하위 모델을 포함하여 표준 JSON 스키마로 정의됩니다. |
| `Color` | `string` | `{"format": "color"}` | Pydantic standard "format" extension |  |


## 최상위 스키마 생성

모델 목록과 관련 하위 모델만 `$defs`에 포함하는 최상위 JSON 스키마를
생성할 수도 있습니다:

```python {output="json"}
import json

from pydantic import BaseModel
from pydantic.json_schema import models_json_schema


class Foo(BaseModel):
    a: str = None


class Model(BaseModel):
    b: Foo


class Bar(BaseModel):
    c: int


_, top_level_schema = models_json_schema(
    [(Model, 'validation'), (Bar, 'validation')], title='My Schema'
)
print(json.dumps(top_level_schema, indent=2))
```

JSON 출력:

```json
{
  "$defs": {
    "Bar": {
      "properties": {
        "c": {
          "title": "C",
          "type": "integer"
        }
      },
      "required": [
        "c"
      ],
      "title": "Bar",
      "type": "object"
    },
    "Foo": {
      "properties": {
        "a": {
          "default": null,
          "title": "A",
          "type": "string"
        }
      },
      "title": "Foo",
      "type": "object"
    },
    "Model": {
      "properties": {
        "b": {
          "$ref": "#/$defs/Foo"
        }
      },
      "required": [
        "b"
      ],
      "title": "Model",
      "type": "object"
    }
  },
  "title": "My Schema"
}
```


## JSON 스키마 생성 과정 사용자 정의하기

??? api "API 문서"
    [`pydantic.json_schema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema)<br>

사용자 정의 스키마 생성이 필요하다면 `schema_generator`를 사용하고, 애플리케이션에 필요한 대로
[`GenerateJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema) 클래스를 수정할 수 있습니다.

JSON 스키마를 생성하는 데 사용할 수 있는 여러 메서드는 키워드 인자 `schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema`를 받으며, 사용자 정의 서브클래스를 이 메서드들에 전달하여 자체 JSON 스키마 생성 접근 방식을 사용할 수 있습니다.

`GenerateJsonSchema`는 타입의 `pydantic-core` 스키마를 JSON 스키마로 변환하는 과정을 구현합니다.
설계상 이 클래스는 JSON 스키마 생성 과정을 더 작은 메서드로 나누며, 서브클래스에서 이를 쉽게 재정의하여
JSON 스키마를 생성하는 "전역적인" 접근 방식을 수정할 수 있습니다.

```python
from pydantic import BaseModel
from pydantic.json_schema import GenerateJsonSchema


class MyGenerateJsonSchema(GenerateJsonSchema):
    def generate(self, schema, mode='validation'):
        json_schema = super().generate(schema, mode=mode)
        json_schema['title'] = 'Customize title'
        json_schema['$schema'] = self.schema_dialect
        return json_schema


class MyModel(BaseModel):
    x: int


print(MyModel.model_json_schema(schema_generator=MyGenerateJsonSchema))
"""
{
    'properties': {'x': {'title': 'X', 'type': 'integer'}},
    'required': ['x'],
    'title': 'Customize title',
    'type': 'object',
    '$schema': 'https://json-schema.org/draft/2020-12/schema',
}
"""
```

아래는 유효한 json 스키마가 없는 필드를 스키마에서 제외하는 데 사용할 수 있는 접근 방식입니다:

```python
from collections.abc import Callable

from pydantic_core import PydanticOmit, core_schema

from pydantic import BaseModel
from pydantic.json_schema import GenerateJsonSchema, JsonSchemaValue


class MyGenerateJsonSchema(GenerateJsonSchema):
    def handle_invalid_for_json_schema(
        self, schema: core_schema.CoreSchema, error_info: str
    ) -> JsonSchemaValue:
        raise PydanticOmit


def example_callable():
    return 1


class Example(BaseModel):
    name: str = 'example'
    function: Callable = example_callable


instance_example = Example()

validation_schema = instance_example.model_json_schema(
    schema_generator=MyGenerateJsonSchema, mode='validation'
)
print(validation_schema)
"""
{
    'properties': {
        'name': {'default': 'example', 'title': 'Name', 'type': 'string'}
    },
    'title': 'Example',
    'type': 'object',
}
"""
```

### JSON 스키마 정렬

기본적으로 Pydantic은 키를 알파벳순으로 정렬하여 JSON 스키마를 재귀적으로 정렬합니다. 특히 모델에 정의된 필드의 순서를 유지하기 위해
`properties` 키의 값은 정렬하지 않습니다.

이 동작을 사용자 정의하고 싶다면 사용자 정의 `GenerateJsonSchema` 서브클래스에서 `sort` 메서드를 재정의할 수 있습니다. 아래 예제는
아무 작업도 하지 않는 `sort` 메서드를 사용하여 정렬을 완전히 비활성화하며, 이는 모델 필드와 `json_schema_extra` 키의 순서가 유지되는 것에 반영됩니다:

```python
import json

from pydantic import BaseModel, Field
from pydantic.json_schema import GenerateJsonSchema, JsonSchemaValue


class MyGenerateJsonSchema(GenerateJsonSchema):
    def sort(
        self, value: JsonSchemaValue, parent_key: str | None = None
    ) -> JsonSchemaValue:
        """No-op, we don't want to sort schema values at all."""
        return value


class Bar(BaseModel):
    c: str
    b: str
    a: str = Field(json_schema_extra={'c': 'hi', 'b': 'hello', 'a': 'world'})


json_schema = Bar.model_json_schema(schema_generator=MyGenerateJsonSchema)
print(json.dumps(json_schema, indent=2))
"""
{
  "type": "object",
  "properties": {
    "c": {
      "type": "string",
      "title": "C"
    },
    "b": {
      "type": "string",
      "title": "B"
    },
    "a": {
      "type": "string",
      "c": "hi",
      "b": "hello",
      "a": "world",
      "title": "A"
    }
  },
  "required": [
    "c",
    "b",
    "a"
  ],
  "title": "Bar"
}
"""
```

## JSON 스키마의 `$ref` 사용자 정의하기

`$ref`의 형식은 `ref_template` 키워드 인자와 함께 [`model_json_schema()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema)
또는 [`TypeAdapter.json_schema()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema)를 호출하여 변경할 수 있습니다.
정의는 항상 `$defs` 키 아래에 저장되지만, 참조에는 지정된 접두사를 사용할 수 있습니다.

이는 JSON 스키마의 기본 정의 위치를 확장하거나 수정해야 할 때 유용합니다. 예를 들어 OpenAPI의 경우는 다음과 같습니다:

```python {output="json"}
import json

from pydantic import BaseModel
from pydantic.type_adapter import TypeAdapter


class Foo(BaseModel):
    a: int


class Model(BaseModel):
    a: Foo


adapter = TypeAdapter(Model)

print(
    json.dumps(
        adapter.json_schema(ref_template='#/components/schemas/{model}'),
        indent=2,
    )
)
```

JSON 출력:

```json
{
  "$defs": {
    "Foo": {
      "properties": {
        "a": {
          "title": "A",
          "type": "integer"
        }
      },
      "required": [
        "a"
      ],
      "title": "Foo",
      "type": "object"
    }
  },
  "properties": {
    "a": {
      "$ref": "#/components/schemas/Foo"
    }
  },
  "required": [
    "a"
  ],
  "title": "Model",
  "type": "object"
}
```


## JSON 스키마 생성에 대한 기타 참고 사항

* `Optional` 필드의 JSON 스키마는 `null` 값이 허용됨을 나타냅니다.
* `Decimal` 타입은 JSON 스키마에서 문자열로 노출되며, 문자열로 직렬화됩니다.
* JSON에는 `namedtuple` 타입이 존재하지 않으므로, 모델의 JSON 스키마는 `namedtuple`을 `namedtuple`로 보존하지 않습니다.
* 사용된 하위 모델은 명세에 따라 `$defs` JSON 어트리뷰트에 추가되고 참조됩니다.
* 사용자 정의 제목, 설명, 기본값처럼 (`Field` 클래스를 통한) 수정 사항이 있는 하위 모델은
    참조되는 대신 재귀적으로 포함됩니다.
* 모델의 `description`은 클래스의 독스트링이나 `Field` 클래스의 `description` 인자에서
    가져옵니다.
* 스키마는 기본적으로 별칭을 키로 사용하여 생성되지만, `by_alias=False` 키워드 인자와 함께
    [`model_json_schema()`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_json_schema) 또는
    [`TypeAdapter.json_schema()`](https://docs.pydantic.dev/2.14/api/type_adapter/#pydantic.type_adapter.TypeAdapter.json_schema)를 호출하여
    필드 이름을 대신 사용해 생성할 수 있습니다.
