<!-- 원문: https://docs.pydantic.dev/2.14/internals/architecture/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

!!! note
    이 섹션은 *내부 구조* 문서의 일부이며, 부분적으로 기여자를 대상으로 합니다.

Pydantic V2부터 코드베이스의 일부는 `pydantic-core`라는 별도의 패키지에 Rust로 작성되어 있습니다.
이는 부분적으로 (내부 로직의 사용자 정의와 확장성이 제한되는 대가로) 검증과 직렬화 성능을
개선하기 위해 이루어졌습니다.

이 아키텍처 문서에서는 먼저 두 패키지 `pydantic`과 `pydantic-core`가 어떻게 상호 작용하는지 다룬 다음,
여러 패턴(모델 정의, 검증, 직렬화, JSON 스키마)에 대한 아키텍처의 세부 사항을
살펴봅니다.

Pydantic 라이브러리의 사용은 두 부분으로 나눌 수 있습니다:

* 모델 정의: `pydantic` 패키지에서 수행됩니다.
* 모델 검증과 직렬화: `pydantic-core` 패키지에서 수행됩니다.

## 모델 정의

Pydantic [`BaseModel`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel)이 정의될 때마다, 메타클래스는
모델의 본문을 분석하여 여러 요소를 수집합니다:

* 모델 필드를 빌드하기 위해 정의된 어노테이션([`model_fields`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_fields) 어트리뷰트에 수집됨).
* [`model_config`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.model_config)로 설정된 모델 설정.
* 추가 검증기/직렬화기.
* 비공개 어트리뷰트, 클래스 변수, 제네릭 매개변수화 식별 등.

### `pydantic`과 `pydantic-core` 사이의 통신: 코어 스키마

그런 다음 모델 정의에서 수집된 정보를 `pydantic-core`에 전달하여 검증과 직렬화가 그에 맞게 수행되도록 하는
방법이 필요합니다. 이를 위해 Pydantic은 코어 스키마라는 개념을 사용합니다. 코어 스키마는 특정한 검증 및
직렬화 로직을 설명하는, 구조화되고 직렬화 가능한 Python 딕셔너리([`TypedDict`](../../python/library/typing.md#typing.TypedDict) 정의를 사용하여
표현됨)입니다. 이는 `pydantic`과 `pydantic-core` 패키지 사이의 통신에 사용되는 핵심 데이터 구조입니다.
모든 코어 스키마에는 필수 `type` 키가 있으며, 이 `type`에 따라 추가 속성이 있습니다.

코어 스키마의 생성은 (Pydantic 모델이든 다른 무엇이든 관계없이) 단일 위치, 즉 `GenerateSchema` 클래스에서
처리됩니다.

!!! note
    사용자 정의 코어 스키마를 정의할 수는 없습니다. 코어 스키마는 `pydantic-core` 패키지가 이해할 수 있어야 하므로,
    고정된 수의 코어 스키마 타입만 지원합니다.
    이는 `GenerateSchema`가 실제로 노출되지 않고 제대로 문서화되지 않은 이유의
    일부이기도 합니다.

    코어 스키마 정의는 [`pydantic_core.core_schema`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic_core.core_schema) 모듈에서 찾을 수 있습니다.

Pydantic 모델의 경우, 코어 스키마가 생성되어
[`__pydantic_core_schema__`](https://docs.pydantic.dev/2.14/api/base_model/#pydantic.main.BaseModel.__pydantic_core_schema__) 어트리뷰트로 설정됩니다.

코어 스키마가 어떤 모습인지 보여 주기 위해
[`bool`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic_core.core_schema.bool_schema) 코어 스키마를 예로 들어 보겠습니다:

```python {lint="skip" test="skip"}
class BoolSchema(TypedDict, total=False):
    type: Required[Literal['bool']]
    strict: bool
    ref: str
    metadata: Any
    serialization: SerSchema
```

불리언 필드가 있는 Pydantic 모델을 정의할 때:

```python
from pydantic import BaseModel, Field


class Model(BaseModel):
    foo: bool = Field(strict=True)
```

`foo` 필드의 코어 스키마는 다음과 같습니다:

```python
{
    'type': 'bool',
    'strict': True,
}
```

[`BoolSchema`](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic_core.core_schema.bool_schema) 정의에서 볼 수 있듯이,
직렬화 로직도 코어 스키마에 정의됩니다.
`foo`에 대한 사용자 정의 직렬화 함수를 정의한다면 (1), `serialization` 키는 다음과 같습니다:
{ .annotate }

1. 예를 들어 [`field_serializer`](https://docs.pydantic.dev/2.14/api/functional_serializers/#pydantic.functional_serializers.field_serializer) 데코레이터를 사용하는 경우:

    ```python {test="skip" lint="skip"}
    class Model(BaseModel):
        foo: bool = Field(strict=True)

        @field_serializer('foo', mode='plain')
        def serialize_foo(self, value: bool) -> Any:
            ...
    ```

```python {lint="skip" test="skip"}
{
    'type': 'function-plain',
    'function': <function Model.serialize_foo at 0x111>,
    'is_field_serializer': True,
    'info_arg': False,
    'return_schema': {'type': 'int'},
}
```

이것도 코어 스키마 정의이며, 단지 직렬화 중에 `pydantic-core`에만 관련된다는 점에 유의하세요.

코어 스키마는 넓은 범위를 다루며, Python 쪽과 Rust 쪽 사이에서 통신하고자 할 때마다 사용됩니다.
앞의 예제는 검증과 직렬화에 관련된 것이었지만, 이론적으로는 에러 관리, 추가 메타데이터 등
무엇에든 사용할 수 있습니다.

### JSON 스키마 생성

앞의 직렬화 코어 스키마에 `return_schema` 키가 있는 것을 눈치챘을 것입니다.
이는 코어 스키마가 해당 JSON 스키마를 생성하는 데에도 사용되기 때문입니다.

코어 스키마가 생성되는 방식과 비슷하게, JSON 스키마 생성은
[`GenerateJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema) 클래스가 처리합니다.
[`generate`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema.generate) 메서드가 주 진입점이며,
해당 모델의 코어 스키마를 받습니다.

`bool` 필드 예제로 돌아가면, [`bool_schema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema.bool_schema)
메서드는 앞서 생성된 [불리언 코어 스키마](https://docs.pydantic.dev/2.14/api/pydantic_core_schema/#pydantic_core.core_schema.bool_schema)를 받아
다음 JSON 스키마를 반환합니다:

```json
{
    {"type": "boolean"}
}
```

### 코어 스키마와 JSON 스키마 사용자 정의하기

!!! abstract "사용법 문서"
    [사용자 정의 타입](../concepts/types.md#custom-types)

    [`__get_pydantic_core_schema__` 구현하기](../concepts/json_schema.md#implementing-__get_pydantic_core_schema__)

    [`__get_pydantic_json_schema__` 구현하기](../concepts/json_schema.md#implementing-__get_pydantic_json_schema__)

`GenerateSchema`와 [`GenerateJsonSchema`](https://docs.pydantic.dev/2.14/api/json_schema/#pydantic.json_schema.GenerateJsonSchema) 클래스가 해당 스키마의 생성을
처리하지만, Pydantic은 어떤 경우 래퍼 패턴에 따라 이를 사용자 정의하는 방법을 제공합니다.
이 사용자 정의는 `__get_pydantic_core_schema__`와 `__get_pydantic_json_schema__` 메서드를 통해 이루어집니다.

이 래퍼 패턴을 이해하기 위해, `__get_pydantic_core_schema__` 메서드를 사용할 수 있는
[`Annotated`](../../python/library/typing.md#typing.Annotated)와 함께 사용되는 메타데이터 클래스를 예로 들어 보겠습니다:

```python
from typing import Annotated, Any

from pydantic_core import CoreSchema

from pydantic import GetCoreSchemaHandler, TypeAdapter


class MyStrict:
    @classmethod
    def __get_pydantic_core_schema__(
        cls, source: Any, handler: GetCoreSchemaHandler
    ) -> CoreSchema:
        schema = handler(source)  # (1)!
        schema['strict'] = True
        return schema


class MyGt:
    @classmethod
    def __get_pydantic_core_schema__(
        cls, source: Any, handler: GetCoreSchemaHandler
    ) -> CoreSchema:
        schema = handler(source)  # (2)!
        schema['gt'] = 1
        return schema


ta = TypeAdapter(Annotated[int, MyStrict(), MyGt()])
```

1. `MyStrict`는 첫 번째로 적용되는 어노테이션입니다. 이 시점에서 `schema = {'type': 'int'}`입니다.
2. `MyGt`는 마지막으로 적용되는 어노테이션입니다. 이 시점에서 `schema = {'type': 'int', 'strict': True}`입니다.

`GenerateSchema` 클래스가 `Annotated[int, MyStrict(), MyGt()]`의 코어 스키마를 빌드할 때,
`MyGt.__get_pydantic_core_schema__` 메서드에 전달할 `GetCoreSchemaHandler`의 인스턴스를 만듭니다. (1)
{ .annotate }

1. [`Annotated`](../../python/library/typing.md#typing.Annotated) 패턴의 경우 `GetCoreSchemaHandler`는 중첩된 방식으로 정의됩니다.
    이를 호출하면 `int` 어노테이션에 도달할 때까지 다른 `__get_pydantic_core_schema__` 메서드를 재귀적으로 호출하며,
    거기에서 단순한 `{'type': 'int'}` 스키마가 반환됩니다.

`source` 인자는 코어 스키마 생성 패턴에 따라 달라집니다. [`Annotated`](../../python/library/typing.md#typing.Annotated)의 경우
`source`는 어노테이션이 적용되는 타입입니다. [사용자 정의 타입을 정의](../concepts/types.md#as-a-method-on-a-custom-type)할 때
`source`는 `__get_pydantic_core_schema__`가 정의된 실제 클래스입니다.

## 모델 검증과 직렬화

모델 정의의 범위는 *클래스* 수준(즉 모델을 정의할 때)이었지만, 모델 검증과 직렬화는
*인스턴스* 수준에서 일어납니다. 이 두 개념은 모두 앞서 빌드된 코어 스키마를 사용하여 `pydantic-core`에서
처리되며, 이는 Pydantic V1에 비해 5배에서 20배의 성능 향상을 제공합니다.

`pydantic-core`는 이러한 작업을 수행하기 위해 [`SchemaValidator`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.SchemaValidator)와
[`SchemaSerializer`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.SchemaSerializer) 클래스를 노출합니다:

```python
from pydantic import BaseModel


class Model(BaseModel):
    foo: int


model = Model.model_validate({'foo': 1})  # (1)!
dumped = model.model_dump()  # (2)!
```

1. 제공된 데이터는 [`SchemaValidator.validate_python`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.SchemaValidator.validate_python) 메서드를
   사용하여 `pydantic-core`로 전송됩니다.
   `pydantic-core`는 (모델의 코어 스키마에 따라) 데이터를 검증하고 모델의
   `__dict__` 어트리뷰트를 채웁니다.
2. `model` 인스턴스는 [`SchemaSerializer.to_python`](https://docs.pydantic.dev/2.14/api/pydantic_core/#pydantic_core.SchemaSerializer.to_python) 메서드를
   사용하여 `pydantic-core`로 전송됩니다.
   `pydantic-core`는 인스턴스의 `__dict__` 어트리뷰트를 읽고
   (역시 모델의 코어 스키마에 따라) 적절한 결과를 빌드합니다.

### 검증을 둘러싼 플러그인 훅

Pydantic은 `SchemaValidator`를 플러그인 계층으로 감쌉니다. 플러그인이 설치되면 각각의 `validate_python`,
`validate_json`, `validate_strings` 호출을 가로챌 수 있어, 플러그인이 모든 검증의 입력, 결과, 에러를
관찰할 수 있습니다. 이것이 [Logfire](../integrations/logfire.md) 같은 관측성 도구의 기반이 되는 메커니즘이며,
Logfire는 이를 사용하여 호출별 계측 없이 검증을 기록합니다. 플러그인은
[`plugin_settings`](https://docs.pydantic.dev/2.14/api/config/#pydantic.ConfigDict.plugin_settings) 설정 값을 통해 모델별로
설정합니다.
