<!-- 원문: https://docs.pydantic.dev/2.14/api/functional_serializers/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 함수형 직렬화기

<a id="pydantic.functional_serializers"></a>

이 모듈은 직렬화와 관련된 클래스와 함수를 담고 있습니다.

## `FieldPlainSerializer` {#pydantic.functional_serializers.FieldPlainSerializer}

`module-attribute`

```python
FieldPlainSerializer: TypeAlias = 'core_schema.SerializerFunction | _Partial'
```

`plain` 모드의 필드 직렬화기 메서드 또는 함수입니다.

## `FieldWrapSerializer` {#pydantic.functional_serializers.FieldWrapSerializer}

`module-attribute`

```python
FieldWrapSerializer: TypeAlias = 'core_schema.WrapSerializerFunction | _Partial'
```

`wrap` 모드의 필드 직렬화기 메서드 또는 함수입니다.

## `FieldSerializer` {#pydantic.functional_serializers.FieldSerializer}

`module-attribute`

```python
FieldSerializer: TypeAlias = 'FieldPlainSerializer | FieldWrapSerializer'
```

필드 직렬화기 메서드 또는 함수입니다.

## `ModelPlainSerializerWithInfo` {#pydantic.functional_serializers.ModelPlainSerializerWithInfo}

`module-attribute`

```python
ModelPlainSerializerWithInfo: TypeAlias = Callable[[Any, SerializationInfo[Any]], Any]
```

`info` 인수가 있는 `plain` 모드의 모델 직렬화기 메서드입니다.

## `ModelPlainSerializerWithoutInfo` {#pydantic.functional_serializers.ModelPlainSerializerWithoutInfo}

`module-attribute`

```python
ModelPlainSerializerWithoutInfo: TypeAlias = Callable[[Any], Any]
```

`info` 인수가 없는 `plain` 모드의 모델 직렬화기 메서드입니다.

## `ModelPlainSerializer` {#pydantic.functional_serializers.ModelPlainSerializer}

`module-attribute`

```python
ModelPlainSerializer: TypeAlias = 'ModelPlainSerializerWithInfo | ModelPlainSerializerWithoutInfo'
```

`plain` 모드의 모델 직렬화기 메서드입니다.

## `ModelWrapSerializerWithInfo` {#pydantic.functional_serializers.ModelWrapSerializerWithInfo}

`module-attribute`

```python
ModelWrapSerializerWithInfo: TypeAlias = Callable[[Any, SerializerFunctionWrapHandler, SerializationInfo[Any]], Any]
```

`info` 인수가 있는 `wrap` 모드의 모델 직렬화기 메서드입니다.

## `ModelWrapSerializerWithoutInfo` {#pydantic.functional_serializers.ModelWrapSerializerWithoutInfo}

`module-attribute`

```python
ModelWrapSerializerWithoutInfo: TypeAlias = Callable[[Any, SerializerFunctionWrapHandler], Any]
```

`info` 인수가 없는 `wrap` 모드의 모델 직렬화기 메서드입니다.

## `ModelWrapSerializer` {#pydantic.functional_serializers.ModelWrapSerializer}

`module-attribute`

```python
ModelWrapSerializer: TypeAlias = 'ModelWrapSerializerWithInfo | ModelWrapSerializerWithoutInfo'
```

`wrap` 모드의 모델 직렬화기 메서드입니다.

## `PlainSerializer` {#pydantic.functional_serializers.PlainSerializer}

`dataclass`

```python
PlainSerializer(
    func: core_schema.SerializerFunction,
    return_type: TypeForm[Any] = PydanticUndefined,
    when_used: WhenUsed = 'always',
)
```

plain 직렬화기는 함수를 사용하여 직렬화의 출력을 수정합니다.

어노테이션된 타입의 직렬화를 사용자 정의하려는 경우에 특히 유용합니다. 공백으로 구분된 문자열로 직렬화될 `list` 입력을 생각해 보겠습니다.

```python
from typing import Annotated

from pydantic import BaseModel, PlainSerializer

CustomStr = Annotated[
    list, PlainSerializer(lambda x: ' '.join(x), return_type=str)
]

class StudentModel(BaseModel):
    courses: CustomStr

student = StudentModel(courses=['Math', 'Chemistry', 'English'])
print(student.model_dump())
#> {'courses': 'Math Chemistry English'}
```

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.SerializerFunction` | 직렬화기 함수입니다. |
| `return_type` | `TypeForm[Any]` | 함수의 반환 타입입니다. 생략하면 타입 어노테이션에서 추론됩니다. |
| `when_used` | `WhenUsed` | 이 직렬화기를 언제 사용할지 결정합니다. `'always'`, `'unless-none'`, `'json'`, `'json-unless-none'` 값의 문자열을 받습니다. 기본값은 'always'입니다. |

소스 코드: [`pydantic/functional_serializers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_serializers.py)

## `WrapSerializer` {#pydantic.functional_serializers.WrapSerializer}

`dataclass`

```python
WrapSerializer(
    func: core_schema.WrapSerializerFunction,
    return_type: TypeForm[Any] = PydanticUndefined,
    when_used: WhenUsed = 'always',
)
```

wrap 직렬화기는 원시 입력을 표준 직렬화 로직을 적용하는 핸들러 함수와 함께 받으며, 결과 값을 직렬화의 최종 출력으로 반환하기 전에 수정할 수 있습니다.

예를 들어 다음은 wrap 직렬화기가 시간대를 UTC로 변환하면서 **동시에** 기존 `datetime` 직렬화 로직을 활용하는 시나리오입니다.

```python
from datetime import datetime, timezone
from typing import Annotated, Any

from pydantic import (
    BaseModel,
    SerializationInfo,
    SerializerFunctionWrapHandler,
    WrapSerializer,
)

def convert_to_utc(
    value: Any, handler: SerializerFunctionWrapHandler, info: SerializationInfo
):
    # Note that `handler` can actually help serialize the `value` for
    # further custom serialization in case it's a subclass.
    serialized = handler(value)
    if info.mode == 'json':
        return datetime.fromisoformat(serialized).astimezone(timezone.utc)
    else:
        return serialized.astimezone(timezone.utc)

UTCDatetime = Annotated[datetime, WrapSerializer(convert_to_utc)]

class EventModel(BaseModel):
    event_datetime: UTCDatetime

event = EventModel(event_datetime='2024-01-01T07:00:00-08:00')
print(event.model_dump())
'''
{
    'event_datetime': datetime.datetime(
        2024, 1, 1, 15, 0, tzinfo=datetime.timezone.utc
    )
}
'''

print(event.model_dump_json())
#> {"event_datetime":"2024-01-01T15:00:00Z"}
```

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `func` | `core_schema.WrapSerializerFunction` | 감쌀 직렬화기 함수입니다. |
| `return_type` | `TypeForm[Any]` | 함수의 반환 타입입니다. 생략하면 타입 어노테이션에서 추론됩니다. |
| `when_used` | `WhenUsed` | 이 직렬화기를 언제 사용할지 결정합니다. `'always'`, `'unless-none'`, `'json'`, `'json-unless-none'` 값의 문자열을 받습니다. 기본값은 'always'입니다. |

소스 코드: [`pydantic/functional_serializers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_serializers.py)

## `SerializeAsAny` {#pydantic.functional_serializers.SerializeAsAny}

`dataclass`

```python
SerializeAsAny()
```

타입이 덕 타이핑 직렬화 동작을 갖는다고 표시하는 데 사용하는 어노테이션입니다.

자세한 내용은 [사용법 문서](../concepts/serialization.md#serializing-with-duck-typing)를 참고하세요.

소스 코드: [`pydantic/functional_serializers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_serializers.py)

## `field_serializer` {#pydantic.functional_serializers.field_serializer}

```python
field_serializer(
    field: str,
    /,
    *fields: str,
    mode: Literal['wrap'],
    return_type: TypeForm[Any] = ...,
    when_used: WhenUsed = ...,
    check_fields: bool | None = ...,
) -> Callable[[_FieldWrapSerializerT], _FieldWrapSerializerT]
field_serializer(
    field: str,
    /,
    *fields: str,
    mode: Literal['plain'] = ...,
    return_type: TypeForm[Any] = ...,
    when_used: WhenUsed = ...,
    check_fields: bool | None = ...,
) -> Callable[[_FieldPlainSerializerT], _FieldPlainSerializerT]
field_serializer(
    field: str,
    /,
    *fields: str,
    mode: Literal['plain', 'wrap'] = 'plain',
    return_type: TypeForm[Any] = PydanticUndefined,
    when_used: WhenUsed = 'always',
    check_fields: bool | None = None,
) -> Callable[[_FieldWrapSerializerT], _FieldWrapSerializerT] | Callable[[_FieldPlainSerializerT], _FieldPlainSerializerT]
```

사용자 정의 필드 직렬화를 가능하게 하는 데코레이터입니다.

아래 예제에서는 중복을 줄이기 위해 `set` 타입의 필드를 사용합니다. `field_serializer`를 사용하여 데이터를 정렬된 리스트로 직렬화합니다.

```python
from pydantic import BaseModel, field_serializer

class StudentModel(BaseModel):
    name: str = 'Jane'
    courses: set[str]

    @field_serializer('courses', when_used='json')
    def serialize_courses_in_order(self, courses: set[str]):
        return sorted(courses)

student = StudentModel(courses={'Math', 'Chemistry', 'English'})
print(student.model_dump_json())
#> {"name":"Jane","courses":["Chemistry","English","Math"]}
```

자세한 내용은 [사용법 문서](../concepts/serialization.md#serializers)를 참고하세요.

데코레이터가 적용되는 직렬화기에는 네 가지 시그니처가 지원됩니다.

- `(self, value: Any, info: FieldSerializationInfo)`
- `(self, value: Any, nxt: SerializerFunctionWrapHandler, info: FieldSerializationInfo)`
- `(value: Any, info: SerializationInfo)`
- `(value: Any, nxt: SerializerFunctionWrapHandler, info: SerializationInfo)`

**매개변수:**

- **`*fields`** (`str`) (기본값: `()`)

    직렬화기를 적용할 필드 이름입니다.

- **`mode`** (`Literal['plain', 'wrap']`) (기본값: `'plain'`)

    직렬화 모드입니다.

    - `plain`은 기본 직렬화 로직 대신 함수가 호출됨을 의미합니다.
    - `wrap`은 기본 직렬화 로직을 선택적으로 호출할 수 있는 인수와 함께
       함수가 호출됨을 의미합니다.

- **`return_type`** (`TypeForm[Any]`) (기본값: `PydanticUndefined`)

    함수의 선택적 반환 타입이며, 생략하면 타입 어노테이션에서 추론됩니다.

- **`when_used`** (`WhenUsed`) (기본값: `'always'`)

    직렬화기를 직렬화에 사용할 시점을 결정합니다.

- **`check_fields`** (`bool | None`) (기본값: `None`)

    필드가 모델에 실제로 존재하는지 확인할지 여부입니다.

**예외:**

- `PydanticUserError`

    - 데코레이터를 인수 없이 사용한 경우(필드 이름을 하나 이상 제공해야 합니다).
    - 제공된 필드 이름이 문자열이 아닌 경우.

소스 코드: [`pydantic/functional_serializers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_serializers.py#L224-L306)

## `model_serializer` {#pydantic.functional_serializers.model_serializer}

```python
model_serializer(f: _ModelPlainSerializerT, /) -> _ModelPlainSerializerT
model_serializer(
    *,
    mode: Literal['wrap'],
    when_used: WhenUsed = 'always',
    return_type: TypeForm[Any] = ...,
) -> Callable[[_ModelWrapSerializerT], _ModelWrapSerializerT]
model_serializer(
    *,
    mode: Literal['plain'] = ...,
    when_used: WhenUsed = 'always',
    return_type: TypeForm[Any] = ...,
) -> Callable[[_ModelPlainSerializerT], _ModelPlainSerializerT]
model_serializer(
    f: _ModelPlainSerializerT | _ModelWrapSerializerT | None = None,
    /,
    *,
    mode: Literal['plain', 'wrap'] = 'plain',
    when_used: WhenUsed = 'always',
    return_type: TypeForm[Any] = PydanticUndefined,
) -> _ModelPlainSerializerT | Callable[[_ModelWrapSerializerT], _ModelWrapSerializerT] | Callable[[_ModelPlainSerializerT], _ModelPlainSerializerT]
```

사용자 정의 모델 직렬화를 가능하게 하는 데코레이터입니다.

모델을 사용자 정의 방식으로 직렬화해야 할 때 유용하며, 특정 필드에 국한되지 않는 유연성을 제공합니다.

예를 들어 온도를 섭씨와 같은 동일한 온도 단위로 직렬화하는 경우가 있습니다.

```python
from typing import Literal

from pydantic import BaseModel, model_serializer

class TemperatureModel(BaseModel):
    unit: Literal['C', 'F']
    value: int

    @model_serializer()
    def serialize_model(self):
        if self.unit == 'F':
            return {'unit': 'C', 'value': int((self.value - 32) / 1.8)}
        return {'unit': self.unit, 'value': self.value}

temperature = TemperatureModel(unit='F', value=212)
print(temperature.model_dump())
#> {'unit': 'C', 'value': 100}
```

기본값인 `mode='plain'`에는 두 가지 시그니처가 지원됩니다.

- `(self)`
- `(self, info: SerializationInfo)`

그리고 `mode='wrap'`에는 다른 두 가지 시그니처가 지원됩니다.

- `(self, nxt: SerializerFunctionWrapHandler)`
- `(self, nxt: SerializerFunctionWrapHandler, info: SerializationInfo)`

    자세한 내용은 [사용법 문서](../concepts/serialization.md#serializers)를 참고하세요.

**매개변수:**

- **`f`** (`_ModelPlainSerializerT | _ModelWrapSerializerT | None`) (기본값: `None`)

    데코레이터를 적용할 함수입니다.

- **`mode`** (`Literal['plain', 'wrap']`) (기본값: `'plain'`)

    직렬화 모드입니다.

    - `'plain'`은 기본 직렬화 로직 대신 함수가 호출됨을 의미합니다
    - `'wrap'`은 기본 직렬화 로직을 선택적으로 호출할 수 있는 인수와 함께 함수가
        호출됨을 의미합니다.

- **`when_used`** (`WhenUsed`) (기본값: `'always'`)

    이 직렬화기를 언제 사용할지 결정합니다.

- **`return_type`** (`TypeForm[Any]`) (기본값: `PydanticUndefined`)

    함수의 반환 타입입니다. 생략하면 타입 어노테이션에서 추론됩니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `_ModelPlainSerializerT \| Callable[[_ModelWrapSerializerT], _ModelWrapSerializerT] \| Callable[[_ModelPlainSerializerT], _ModelPlainSerializerT]` | 데코레이터 함수입니다. |

소스 코드: [`pydantic/functional_serializers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/functional_serializers.py#L355-L426)
