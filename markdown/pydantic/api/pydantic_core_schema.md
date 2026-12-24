<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_core_schema/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# pydantic_core.core_schema

<a id="pydantic_core.core_schema"></a>

이 모듈은 `pydantic_core`가 검증하고 직렬화할 수 있는 스키마를 만들기 위한 정의를 담고 있습니다.

## `WhenUsed` {#pydantic_core.core_schema.WhenUsed}

`module-attribute`

```python
WhenUsed: TypeAlias = Literal['always', 'unless-none', 'json', 'json-unless-none']
```

각 값의 의미는 다음과 같습니다.

* `'always'`는 항상 사용함을 의미합니다
* `'unless-none'`은 값이 `None`이 아니면 사용함을 의미합니다
* `'json'`은 JSON으로 직렬화할 때 사용함을 의미합니다
* `'json-unless-none'`은 JSON으로 직렬화하고 값이 `None`이 아닐 때 사용함을 의미합니다

## `SerSchema` {#pydantic_core.core_schema.SerSchema}

`module-attribute`

```python
SerSchema: TypeAlias = 'SimpleSerSchema | PlainSerializerFunctionSerSchema | WrapSerializerFunctionSerSchema | FormatSerSchema | ToStringSerSchema | ModelSerSchema | CoreSchema'
```

코어 스키마의 `serialization` 키로 사용할 수 있는 스키마입니다.

## `CoreConfig` {#pydantic_core.core_schema.CoreConfig}

기반 클래스: `TypedDict`

스키마 구성 옵션의 기반 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `title` | `str` | 구성의 이름입니다. |
| `strict` | `bool` | 구성이 지정된 규칙을 엄격하게 준수해야 하는지 여부입니다. |
| `extra_fields_behavior` | `ExtraBehavior` | 추가 필드를 처리하는 동작입니다. |
| `typed_dict_total` | `bool` | TypedDict를 total로 간주할지 여부입니다. 기본값은 `True`입니다. |
| `from_attributes` | `bool` | 모델, 데이터클래스, 태그된 유니온의 키에 어트리뷰트를 사용할지 여부입니다. |
| `loc_by_alias` | `bool` | 오류의 `loc`를 구성할 때 `field_names` 대신 사용된 별칭(또는 "field required" 오류의 경우 첫 번째 별칭)을 사용할지 여부입니다. 기본값은 `True`입니다. |
| `revalidate_instances` | `Literal['always', 'never', 'subclass-instances']` | 모델과 데이터클래스의 인스턴스를 재검증할지 여부입니다. 기본값은 'never'입니다. |
| `validate_default` | `bool` | 검증 중 기본값을 검증할지 여부입니다. 기본값은 `False`입니다. |
| `str_max_length` | `int` | 문자열 필드의 최대 길이입니다. |
| `str_min_length` | `int` | 문자열 필드의 최소 길이입니다. |
| `str_strip_whitespace` | `bool` | 문자열 필드에서 공백을 제거할지 여부입니다. |
| `str_to_lower` | `bool` | 문자열 필드를 소문자로 변환할지 여부입니다. |
| `str_to_upper` | `bool` | 문자열 필드를 대문자로 변환할지 여부입니다. |
| `allow_inf_nan` | `bool` | float 필드에 무한대와 NaN 값을 허용할지 여부입니다. 기본값은 `True`입니다. |
| `ser_json_timedelta` | `Literal['iso8601', 'float']` | `timedelta` 값의 직렬화 옵션입니다. 기본값은 'iso8601'입니다. ser_json_temporal이 설정되어 있으면 이 매개변수는 무시됩니다. |
| `ser_json_temporal` | `Literal['iso8601', 'seconds', 'milliseconds']` | datetime류 값의 직렬화 옵션입니다. 기본값은 'iso8601'입니다. datetime, date, time, timedelta 타입이 대상입니다. 설정하면 ser_json_timedelta보다 우선합니다. |
| `ser_json_bytes` | `Literal['utf8', 'base64', 'hex']` | `bytes` 값의 직렬화 옵션입니다. 기본값은 'utf8'입니다. |
| `ser_json_inf_nan` | `Literal['null', 'constants', 'strings']` | float 필드의 무한대 및 NaN 값의 직렬화 옵션입니다. 기본값은 'null'입니다. |
| `val_json_bytes` | `Literal['utf8', 'base64', 'hex']` | `bytes` 값의 검증 옵션으로, ser_json_bytes를 보완합니다. 기본값은 'utf8'입니다. |
| `hide_input_in_errors` | `bool` | `ValidationError`의 표현에서 입력 데이터를 숨길지 여부입니다. |
| `validation_error_cause` | `bool` | 사용자의 Python 예외를 ValidationError의 __cause__에 추가할지 여부입니다. Python 3.11 이전에는 exceptiongroup 백포트가 필요합니다. |
| `coerce_numbers_to_str` | `bool` | 모든 `Number` 타입을 `str`로 강제 변환할 수 있게 할지 여부입니다(`strict` 모드에서는 적용되지 않습니다). |
| `regex_engine` | `Literal['rust-regex', 'python-re']` | 정규식 패턴 검증에 사용할 정규식 엔진입니다. 기본값은 'rust-regex'입니다. `StringSchema`를 참고하세요. |
| `cache_strings` | `bool \| Literal['all', 'keys', 'none']` | 문자열을 캐시할지 여부입니다. 기본값은 `True`입니다. 검증기는 자신이 키 안에 있는지 값 안에 있는지 알지 못하므로, 일반 검증 중에 문자열을 캐시하려면 `True` 또는 `'all'`이 필요합니다. |
| `validate_by_alias` | `bool` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. 기본값은 `True`입니다. |
| `validate_by_name` | `bool` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. 기본값은 `False`입니다. `populate_by_name`을 대체합니다. |
| `serialize_by_alias` | `bool` | 별칭으로 직렬화할지 여부입니다. 기본값은 `False`이며, V3에서 `True`로 바뀔 예정입니다. |
| `polymorphic_serialization` | `bool` | 모델과 데이터클래스의 다형적 직렬화를 활성화할지 여부입니다. 기본값은 `False`입니다. |
| `url_preserve_empty_path` | `bool` | URL 타입의 값을 검증할 때 빈 URL 경로를 유지할지 여부입니다. 기본값은 `False`입니다. |

## `SerializationInfo` {#pydantic_core.core_schema.SerializationInfo}

기반 클래스: `Protocol[ContextT]`

직렬화 중에 사용되는 추가 데이터입니다.

### `include` {#pydantic_core.core_schema.SerializationInfo.include}

`property`

```python
include: IncExCall
```

직렬화 중 설정된 `include` 인수입니다.

### `exclude` {#pydantic_core.core_schema.SerializationInfo.exclude}

`property`

```python
exclude: IncExCall
```

직렬화 중 설정된 `exclude` 인수입니다.

### `context` {#pydantic_core.core_schema.SerializationInfo.context}

`property`

```python
context: ContextT
```

현재 직렬화 컨텍스트입니다.

### `mode` {#pydantic_core.core_schema.SerializationInfo.mode}

`property`

```python
mode: Literal['python', 'json'] | str
```

직렬화 중 설정된 직렬화 모드입니다.

### `by_alias` {#pydantic_core.core_schema.SerializationInfo.by_alias}

`property`

```python
by_alias: bool
```

직렬화 중 설정된 `by_alias` 인수입니다.

### `exclude_unset` {#pydantic_core.core_schema.SerializationInfo.exclude_unset}

`property`

```python
exclude_unset: bool
```

직렬화 중 설정된 `exclude_unset` 인수입니다.

### `exclude_defaults` {#pydantic_core.core_schema.SerializationInfo.exclude_defaults}

`property`

```python
exclude_defaults: bool
```

직렬화 중 설정된 `exclude_defaults` 인수입니다.

### `exclude_none` {#pydantic_core.core_schema.SerializationInfo.exclude_none}

`property`

```python
exclude_none: bool
```

직렬화 중 설정된 `exclude_none` 인수입니다.

### `exclude_computed_fields` {#pydantic_core.core_schema.SerializationInfo.exclude_computed_fields}

`property`

```python
exclude_computed_fields: bool
```

직렬화 중 설정된 `exclude_computed_fields` 인수입니다.

### `serialize_as_any` {#pydantic_core.core_schema.SerializationInfo.serialize_as_any}

`property`

```python
serialize_as_any: bool
```

직렬화 중 설정된 `serialize_as_any` 인수입니다.

### `polymorphic_serialization` {#pydantic_core.core_schema.SerializationInfo.polymorphic_serialization}

`property`

```python
polymorphic_serialization: bool | None
```

직렬화 중 설정된 경우의 `polymorphic_serialization` 인수입니다.

### `round_trip` {#pydantic_core.core_schema.SerializationInfo.round_trip}

`property`

```python
round_trip: bool
```

직렬화 중 설정된 `round_trip` 인수입니다.

## `FieldSerializationInfo` {#pydantic_core.core_schema.FieldSerializationInfo}

기반 클래스: `SerializationInfo[ContextT]`, `Protocol`

필드 직렬화 중에 사용되는 추가 데이터입니다.

### `field_name` {#pydantic_core.core_schema.FieldSerializationInfo.field_name}

`property`

```python
field_name: str
```

현재 직렬화 중인 필드의 이름입니다.

## `ValidationInfo` {#pydantic_core.core_schema.ValidationInfo}

기반 클래스: `Protocol[ContextT]`

검증 중에 사용되는 추가 데이터입니다.

### `context` {#pydantic_core.core_schema.ValidationInfo.context}

`property`

```python
context: ContextT
```

현재 검증 컨텍스트입니다.

### `config` {#pydantic_core.core_schema.ValidationInfo.config}

`property`

```python
config: CoreConfig | None
```

이 검증에 적용되는 CoreConfig입니다.

### `mode` {#pydantic_core.core_schema.ValidationInfo.mode}

`property`

```python
mode: Literal['python', 'json']
```

현재 검증 중인 입력 데이터의 유형입니다.

### `data` {#pydantic_core.core_schema.ValidationInfo.data}

`property`

```python
data: dict[str, Any]
```

이 모델에 대해 검증 중인 데이터입니다.

### `field_name` {#pydantic_core.core_schema.ValidationInfo.field_name}

`property`

```python
field_name: str | None
```

이 검증기가 모델 필드에 연결되어 있는 경우, 현재 검증 중인 필드의 이름입니다.

## `simple_ser_schema` {#pydantic_core.core_schema.simple_ser_schema}

```python
simple_ser_schema(type: ExpectedSerializationTypes) -> SimpleSerSchema
```

사용자 정의 타입을 사용하는 직렬화 스키마를 반환합니다.

모든 코어 스키마를 직렬화 스키마로 사용할 수 있습니다. 예를 들어 `int_schema()`는 `simple_ser_schema('int')`와 동일합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `type` | `ExpectedSerializationTypes` | 직렬화에 사용할 타입입니다. | *필수* |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L281-L291)

## `plain_serializer_function_ser_schema` {#pydantic_core.core_schema.plain_serializer_function_ser_schema}

```python
plain_serializer_function_ser_schema(
    function: SerializerFunction,
    *,
    is_field_serializer: bool | None = None,
    info_arg: bool | None = None,
    return_schema: CoreSchema | None = None,
    when_used: WhenUsed = 'always',
) -> PlainSerializerFunctionSerSchema
```

함수를 사용하는 직렬화 스키마를 반환합니다. "일반(general)" 함수 또는 "필드(field)" 함수일 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `SerializerFunction` | 직렬화에 사용할 함수입니다. | *필수* |
| `is_field_serializer` | `bool \| None` | 직렬화기가 필드용인지 여부입니다. 필드용이면 예를 들어 `model`을 첫 번째 인수로 받고 `info`에 `field_name`이 포함됩니다. | `None` |
| `info_arg` | `bool \| None` | 함수가 `info` 인수를 받는지 여부입니다. | `None` |
| `return_schema` | `CoreSchema \| None` | 반환값을 직렬화하는 데 사용할 스키마입니다. | `None` |
| `when_used` | `WhenUsed` | 함수를 호출할 시점입니다. | `'always'` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L329-L358)

## `wrap_serializer_function_ser_schema` {#pydantic_core.core_schema.wrap_serializer_function_ser_schema}

```python
wrap_serializer_function_ser_schema(
    function: WrapSerializerFunction,
    *,
    is_field_serializer: bool | None = None,
    info_arg: bool | None = None,
    schema: CoreSchema | None = None,
    return_schema: CoreSchema | None = None,
    when_used: WhenUsed = 'always',
) -> WrapSerializerFunctionSerSchema
```

래핑 함수를 사용하는 직렬화 스키마를 반환합니다. "일반(general)" 함수 또는 "필드(field)" 함수일 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `WrapSerializerFunction` | 직렬화에 사용할 함수입니다. | *필수* |
| `is_field_serializer` | `bool \| None` | 직렬화기가 필드용인지 여부입니다. 필드용이면 예를 들어 `model`을 첫 번째 인수로 받고 `info`에 `field_name`이 포함됩니다. | `None` |
| `info_arg` | `bool \| None` | 함수가 `info` 인수를 받는지 여부입니다. | `None` |
| `schema` | `CoreSchema \| None` | 내부 직렬화에 사용할 스키마입니다. | `None` |
| `return_schema` | `CoreSchema \| None` | 반환값을 직렬화하는 데 사용할 스키마입니다. | `None` |
| `when_used` | `WhenUsed` | 함수를 호출할 시점입니다. | `'always'` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L395-L427)

## `format_ser_schema` {#pydantic_core.core_schema.format_ser_schema}

```python
format_ser_schema(
    formatting_string: str,
    *,
    when_used: WhenUsed = 'json-unless-none',
) -> FormatSerSchema
```

Python의 `format` 메서드를 사용하는 직렬화 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `formatting_string` | `str` | 사용할 형식을 정의하는 문자열입니다. | *필수* |
| `when_used` | `WhenUsed` | [general_function_plain_ser_schema]에서와 의미가 같지만 기본값이 다릅니다. | `'json-unless-none'` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L436-L447)

## `to_string_ser_schema` {#pydantic_core.core_schema.to_string_ser_schema}

```python
to_string_ser_schema(
    *,
    when_used: WhenUsed = 'json-unless-none',
) -> ToStringSerSchema
```

Python의 `str()` / `__str__` 메서드를 사용하는 직렬화 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `when_used` | `WhenUsed` | [general_function_plain_ser_schema]에서와 의미가 같지만 기본값이 다릅니다. | `'json-unless-none'` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L455-L466)

## `model_ser_schema` {#pydantic_core.core_schema.model_ser_schema}

```python
model_ser_schema(cls: type[Any], schema: CoreSchema) -> ModelSerSchema
```

모델을 사용하는 직렬화 스키마를 반환합니다.

모든 코어 스키마를 직렬화 스키마로 사용할 수 있습니다. 예를 들어 `model_schema()`를 대신 사용할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[Any]` | 예상되는 클래스 타입이며, 잘못된 타입이 전달되면 경고를 생성하는 데 사용됩니다. | *필수* |
| `schema` | `CoreSchema` | 모델 딕셔너리를 직렬화하는 데 사용할 내부 스키마입니다. | *필수* |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L475-L486)

## `invalid_schema` {#pydantic_core.core_schema.invalid_schema}

```python
invalid_schema(
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
) -> InvalidSchema
```

스키마가 유효하지 않음을 나타내는 데 사용되는 유효하지 않은 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L503-L512)

## `computed_field` {#pydantic_core.core_schema.computed_field}

```python
computed_field(
    property_name: str,
    return_schema: CoreSchema,
    *,
    alias: str | None = None,
    serialization_exclude_if: Callable[[Any], bool] | None = None,
    metadata: dict[str, Any] | None = None,
) -> ComputedField
```

ComputedField는 직렬화에 포함되는 모델 또는 데이터클래스의 프로퍼티입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `property_name` | `str` | 모델 또는 데이터클래스에 있는 프로퍼티의 이름입니다. | *필수* |
| `return_schema` | `CoreSchema` | 계산 필드가 반환하는 타입에 사용되는 스키마입니다. | *필수* |
| `alias` | `str \| None` | 직렬화된 출력에 사용할 이름입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L524-L548)

## `any_schema` {#pydantic_core.core_schema.any_schema}

```python
any_schema(
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> AnySchema
```

모든 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.any_schema()
v = SchemaValidator(schema)
assert v.validate_python(1) == 1
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L558-L577)

## `none_schema` {#pydantic_core.core_schema.none_schema}

```python
none_schema(
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> NoneSchema
```

None 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.none_schema()
v = SchemaValidator(schema)
assert v.validate_python(None) is None
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L587-L606)

## `bool_schema` {#pydantic_core.core_schema.bool_schema}

```python
bool_schema(
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BoolSchema
```

bool 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.bool_schema()
v = SchemaValidator(schema)
assert v.validate_python('True') is True
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 bool이어야 하는지, 아니면 bool로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L617-L640)

## `int_schema` {#pydantic_core.core_schema.int_schema}

```python
int_schema(
    *,
    multiple_of: int | None = None,
    le: int | None = None,
    ge: int | None = None,
    lt: int | None = None,
    gt: int | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> IntSchema
```

int 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.int_schema(multiple_of=2, le=6, ge=2)
v = SchemaValidator(schema)
assert v.validate_python('4') == 4
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `multiple_of` | `int \| None` | 값이 이 수의 배수여야 합니다. | `None` |
| `le` | `int \| None` | 값이 이 수보다 작거나 같아야 합니다. | `None` |
| `ge` | `int \| None` | 값이 이 수보다 크거나 같아야 합니다. | `None` |
| `lt` | `int \| None` | 값이 이 수보다 엄격히 작아야 합니다. | `None` |
| `gt` | `int \| None` | 값이 이 수보다 엄격히 커야 합니다. | `None` |
| `strict` | `bool \| None` | 값이 int여야 하는지, 아니면 int로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L656-L701)

## `float_schema` {#pydantic_core.core_schema.float_schema}

```python
float_schema(
    *,
    allow_inf_nan: bool | None = None,
    multiple_of: float | None = None,
    le: float | None = None,
    ge: float | None = None,
    lt: float | None = None,
    gt: float | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> FloatSchema
```

float 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.float_schema(le=0.8, ge=0.2)
v = SchemaValidator(schema)
assert v.validate_python('0.5') == 0.5
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `allow_inf_nan` | `bool \| None` | inf와 nan 값을 허용할지 여부입니다. | `None` |
| `multiple_of` | `float \| None` | 값이 이 수의 배수여야 합니다. | `None` |
| `le` | `float \| None` | 값이 이 수보다 작거나 같아야 합니다. | `None` |
| `ge` | `float \| None` | 값이 이 수보다 크거나 같아야 합니다. | `None` |
| `lt` | `float \| None` | 값이 이 수보다 엄격히 작아야 합니다. | `None` |
| `gt` | `float \| None` | 값이 이 수보다 엄격히 커야 합니다. | `None` |
| `strict` | `bool \| None` | 값이 float여야 하는지, 아니면 float로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L718-L766)

## `decimal_schema` {#pydantic_core.core_schema.decimal_schema}

```python
decimal_schema(
    *,
    allow_inf_nan: bool | None = None,
    multiple_of: Decimal | None = None,
    le: Decimal | None = None,
    ge: Decimal | None = None,
    lt: Decimal | None = None,
    gt: Decimal | None = None,
    max_digits: int | None = None,
    decimal_places: int | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> DecimalSchema
```

decimal 값과 일치하는 스키마를 반환합니다. 예:

```py
from decimal import Decimal
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.decimal_schema(le=0.8, ge=0.2)
v = SchemaValidator(schema)
assert v.validate_python('0.5') == Decimal('0.5')
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `allow_inf_nan` | `bool \| None` | inf와 nan 값을 허용할지 여부입니다. | `None` |
| `multiple_of` | `Decimal \| None` | 값이 이 수의 배수여야 합니다. | `None` |
| `le` | `Decimal \| None` | 값이 이 수보다 작거나 같아야 합니다. | `None` |
| `ge` | `Decimal \| None` | 값이 이 수보다 크거나 같아야 합니다. | `None` |
| `lt` | `Decimal \| None` | 값이 이 수보다 엄격히 작아야 합니다. | `None` |
| `gt` | `Decimal \| None` | 값이 이 수보다 엄격히 커야 합니다. | `None` |
| `max_digits` | `int \| None` | 허용되는 최대 십진 자릿수입니다. | `None` |
| `decimal_places` | `int \| None` | 허용되는 최대 소수 자릿수입니다. | `None` |
| `strict` | `bool \| None` | 값이 float여야 하는지, 아니면 float로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L785-L840)

## `fraction_schema` {#pydantic_core.core_schema.fraction_schema}

```python
fraction_schema(
    *,
    multiple_of: Fraction | None = None,
    le: Fraction | None = None,
    ge: Fraction | None = None,
    lt: Fraction | None = None,
    gt: Fraction | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> FractionSchema
```

fraction 값과 일치하는 스키마를 반환합니다. 예:

```py
from fractions import Fraction
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.fraction_schema(le=Fraction(3, 4), ge=Fraction(1, 4))
v = SchemaValidator(schema)
assert v.validate_python('1/2') == Fraction(1, 2)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `multiple_of` | `Fraction \| None` | 값이 이 수의 배수여야 합니다. | `None` |
| `le` | `Fraction \| None` | 값이 이 수보다 작거나 같아야 합니다. | `None` |
| `ge` | `Fraction \| None` | 값이 이 수보다 크거나 같아야 합니다. | `None` |
| `lt` | `Fraction \| None` | 값이 이 수보다 엄격히 작아야 합니다. | `None` |
| `gt` | `Fraction \| None` | 값이 이 수보다 엄격히 커야 합니다. | `None` |
| `strict` | `bool \| None` | 값이 Fraction이어야 하는지, 아니면 Fraction으로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L856-L902)

## `complex_schema` {#pydantic_core.core_schema.complex_schema}

```python
complex_schema(
    *,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ComplexSchema
```

complex 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.complex_schema()
v = SchemaValidator(schema)
assert v.validate_python('1+2j') == complex(1, 2)
assert v.validate_python(complex(1, 2)) == complex(1, 2)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 complex 객체 인스턴스여야 하는지, 아니면 complex 객체로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L913-L944)

## `str_schema` {#pydantic_core.core_schema.str_schema}

```python
str_schema(
    *,
    pattern: str | Pattern[str] | None = None,
    max_length: int | None = None,
    min_length: int | None = None,
    strip_whitespace: bool | None = None,
    to_lower: bool | None = None,
    to_upper: bool | None = None,
    ascii_only: bool | None = None,
    regex_engine: Literal['rust-regex', 'python-re'] | None = None,
    strict: bool | None = None,
    coerce_numbers_to_str: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> StringSchema
```

문자열 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.str_schema(max_length=10, min_length=2)
v = SchemaValidator(schema)
assert v.validate_python('hello') == 'hello'
```

**매개변수:**

- **`pattern`** (`str | Pattern[str] | None`) (기본값: `None`)

    값이 일치해야 하는 정규식 패턴입니다.

- **`max_length`** (`int | None`) (기본값: `None`)

    값의 길이가 최대 이 값이어야 합니다.

- **`min_length`** (`int | None`) (기본값: `None`)

    값의 길이가 최소 이 값이어야 합니다.

- **`strip_whitespace`** (`bool | None`) (기본값: `None`)

    값에서 공백을 제거할지 여부입니다.

- **`to_lower`** (`bool | None`) (기본값: `None`)

    값을 소문자로 변환할지 여부입니다.

- **`to_upper`** (`bool | None`) (기본값: `None`)

    값을 대문자로 변환할지 여부입니다.

- **`ascii_only`** (`bool | None`) (기본값: `None`)

    값이 ASCII 문자만 포함해야 하는지 여부입니다.

- **`regex_engine`** (`Literal['rust-regex', 'python-re'] | None`) (기본값: `None`)

    패턴 검증에 사용할 정규식 엔진입니다. 기본값은 'rust-regex'입니다.

    - `rust-regex`는 [`regex`](https://docs.rs/regex) Rust 크레이트를
      사용합니다. 역추적을 하지 않으므로 DDoS에 더 강하지만,
      모든 정규식 기능을 지원하지는 않습니다.
    - `python-re`는 [`re`](https://docs.python.org/3/library/re.html) 모듈을 사용하며,
      모든 정규식 기능을 지원하지만 더 느릴 수 있습니다.

- **`strict`** (`bool | None`) (기본값: `None`)

    값이 문자열이어야 하는지, 아니면 문자열로 변환할 수 있는 값이어도 되는지 여부입니다.

- **`coerce_numbers_to_str`** (`bool | None`) (기본값: `None`)

    모든 `Number` 타입을 `str`로 강제 변환할 수 있게 할지 여부입니다(`strict` 모드에서는 적용되지 않습니다).

- **`ref`** (`str | None`) (기본값: `None`)

    스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다.

- **`metadata`** (`dict[str, Any] | None`) (기본값: `None`)

    스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다.

- **`serialization`** (`SerSchema | None`) (기본값: `None`)

    사용자 정의 직렬화 스키마입니다.

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L964-L1026)

## `bytes_schema` {#pydantic_core.core_schema.bytes_schema}

```python
bytes_schema(
    *,
    max_length: int | None = None,
    min_length: int | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BytesSchema
```

bytes 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.bytes_schema(max_length=10, min_length=2)
v = SchemaValidator(schema)
assert v.validate_python(b'hello') == b'hello'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `max_length` | `int \| None` | 값의 길이가 최대 이 값이어야 합니다. | `None` |
| `min_length` | `int \| None` | 값의 길이가 최소 이 값이어야 합니다. | `None` |
| `strict` | `bool \| None` | 값이 bytes여야 하는지, 아니면 bytes로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1039-L1075)

## `date_schema` {#pydantic_core.core_schema.date_schema}

```python
date_schema(
    *,
    strict: bool | None = None,
    le: date | None = None,
    ge: date | None = None,
    lt: date | None = None,
    gt: date | None = None,
    now_op: Literal['past', 'future'] | None = None,
    now_utc_offset: int | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> DateSchema
```

date 값과 일치하는 스키마를 반환합니다. 예:

```py
from datetime import date
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.date_schema(le=date(2020, 1, 1), ge=date(2019, 1, 1))
v = SchemaValidator(schema)
assert v.validate_python(date(2019, 6, 1)) == date(2019, 6, 1)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 date여야 하는지, 아니면 date로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `le` | `date \| None` | 값이 이 날짜보다 이전이거나 같아야 합니다. | `None` |
| `ge` | `date \| None` | 값이 이 날짜보다 이후이거나 같아야 합니다. | `None` |
| `lt` | `date \| None` | 값이 이 날짜보다 엄격히 이전이어야 합니다. | `None` |
| `gt` | `date \| None` | 값이 이 날짜보다 엄격히 이후여야 합니다. | `None` |
| `now_op` | `Literal['past', 'future'] \| None` | 값이 현재 날짜를 기준으로 과거 또는 미래여야 합니다. | `None` |
| `now_utc_offset` | `int \| None` | 값이 이 UTC 오프셋을 적용한 현재 날짜를 기준으로 과거 또는 미래여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1094-L1143)

## `time_schema` {#pydantic_core.core_schema.time_schema}

```python
time_schema(
    *,
    strict: bool | None = None,
    le: time | None = None,
    ge: time | None = None,
    lt: time | None = None,
    gt: time | None = None,
    tz_constraint: Literal['aware', 'naive'] | int | None = None,
    microseconds_precision: Literal['truncate', 'error'] = 'truncate',
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> TimeSchema
```

time 값과 일치하는 스키마를 반환합니다. 예:

```py
from datetime import time
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.time_schema(le=time(12, 0, 0), ge=time(6, 0, 0))
v = SchemaValidator(schema)
assert v.validate_python(time(9, 0, 0)) == time(9, 0, 0)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 time이어야 하는지, 아니면 time으로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `le` | `time \| None` | 값이 이 시각보다 이전이거나 같아야 합니다. | `None` |
| `ge` | `time \| None` | 값이 이 시각보다 이후이거나 같아야 합니다. | `None` |
| `lt` | `time \| None` | 값이 이 시각보다 엄격히 이전이어야 합니다. | `None` |
| `gt` | `time \| None` | 값이 이 시각보다 엄격히 이후여야 합니다. | `None` |
| `tz_constraint` | `Literal['aware', 'naive'] \| int \| None` | 값에 시간대 정보가 있어야 하는지 없어야 하는지를 나타내며, 정수이면 필요한 시간대 오프셋을 나타냅니다. | `None` |
| `microseconds_precision` | `Literal['truncate', 'error']` | 초가 6자리를 넘거나 마이크로초가 너무 클 때의 동작입니다. | `'truncate'` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1160-L1209)

## `datetime_schema` {#pydantic_core.core_schema.datetime_schema}

```python
datetime_schema(
    *,
    strict: bool | None = None,
    le: datetime | None = None,
    ge: datetime | None = None,
    lt: datetime | None = None,
    gt: datetime | None = None,
    now_op: Literal['past', 'future'] | None = None,
    tz_constraint: Literal['aware', 'naive'] | int | None = None,
    now_utc_offset: int | None = None,
    microseconds_precision: Literal['truncate', 'error'] = 'truncate',
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> DatetimeSchema
```

datetime 값과 일치하는 스키마를 반환합니다. 예:

```py
from datetime import datetime
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.datetime_schema()
v = SchemaValidator(schema)
now = datetime.now()
assert v.validate_python(str(now)) == now
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 datetime이어야 하는지, 아니면 datetime으로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `le` | `datetime \| None` | 값이 이 datetime보다 이전이거나 같아야 합니다. | `None` |
| `ge` | `datetime \| None` | 값이 이 datetime보다 이후이거나 같아야 합니다. | `None` |
| `lt` | `datetime \| None` | 값이 이 datetime보다 엄격히 이전이어야 합니다. | `None` |
| `gt` | `datetime \| None` | 값이 이 datetime보다 엄격히 이후여야 합니다. | `None` |
| `now_op` | `Literal['past', 'future'] \| None` | 값이 현재 datetime을 기준으로 과거 또는 미래여야 합니다. | `None` |
| `tz_constraint` | `Literal['aware', 'naive'] \| int \| None` | 값에 시간대 정보가 있어야 하는지 없어야 하는지를 나타내며, 정수이면 필요한 시간대 오프셋을 나타냅니다. TODO: datetime에 따라 오프셋이 바뀌는 tzinfo의 사용은 아직 지원되지 않습니다. | `None` |
| `now_utc_offset` | `int \| None` | 값이 이 UTC 오프셋을 적용한 현재 datetime을 기준으로 과거 또는 미래여야 합니다. | `None` |
| `microseconds_precision` | `Literal['truncate', 'error']` | 초가 6자리를 넘거나 마이크로초가 너무 클 때의 동작입니다. | `'truncate'` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1230-L1287)

## `timedelta_schema` {#pydantic_core.core_schema.timedelta_schema}

```python
timedelta_schema(
    *,
    strict: bool | None = None,
    multiple_of: timedelta | None = None,
    le: timedelta | None = None,
    ge: timedelta | None = None,
    lt: timedelta | None = None,
    gt: timedelta | None = None,
    microseconds_precision: Literal['truncate', 'error'] = 'truncate',
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> TimedeltaSchema
```

timedelta 값과 일치하는 스키마를 반환합니다. 예:

```py
from datetime import timedelta
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.timedelta_schema(le=timedelta(days=1), ge=timedelta(days=0))
v = SchemaValidator(schema)
assert v.validate_python(timedelta(hours=12)) == timedelta(hours=12)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 값이 timedelta여야 하는지, 아니면 timedelta로 변환할 수 있는 값이어도 되는지 여부입니다. | `None` |
| `multiple_of` | `timedelta \| None` | 값이 이 timedelta의 배수여야 합니다. | `None` |
| `le` | `timedelta \| None` | 값이 이 timedelta보다 작거나 같아야 합니다. | `None` |
| `ge` | `timedelta \| None` | 값이 이 timedelta보다 크거나 같아야 합니다. | `None` |
| `lt` | `timedelta \| None` | 값이 이 timedelta보다 엄격히 작아야 합니다. | `None` |
| `gt` | `timedelta \| None` | 값이 이 timedelta보다 엄격히 커야 합니다. | `None` |
| `microseconds_precision` | `Literal['truncate', 'error']` | 초가 6자리를 넘거나 마이크로초가 너무 클 때의 동작입니다. | `'truncate'` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1304-L1353)

## `literal_schema` {#pydantic_core.core_schema.literal_schema}

```python
literal_schema(
    expected: list[Any],
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> LiteralSchema
```

리터럴 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.literal_schema(['hello', 'world'])
v = SchemaValidator(schema)
assert v.validate_python('hello') == 'hello'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `expected` | `list[Any]` | 값이 이 값들 중 하나여야 합니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1364-L1388)

## `enum_schema` {#pydantic_core.core_schema.enum_schema}

```python
enum_schema(
    cls: Any,
    members: list[Any],
    *,
    sub_type: Literal['str', 'int', 'float'] | None = None,
    missing: Callable[[Any], Any] | None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> EnumSchema
enum_schema(
    cls: Any,
    members: list[Any],
    *,
    sub_type: Literal['str', 'int', 'float'] | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> EnumSchema
enum_schema(
    cls: Any,
    members: list[Any],
    *,
    sub_type: Literal['str', 'int', 'float'] | None = None,
    missing: Callable[[Any], Any] | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> EnumSchema
```

열거형 값과 일치하는 스키마를 반환합니다. 예:

```py
from enum import Enum
from pydantic_core import SchemaValidator, core_schema

class Color(Enum):
    RED = 1
    GREEN = 2
    BLUE = 3

schema = core_schema.enum_schema(Color, list(Color.__members__.values()))
v = SchemaValidator(schema)
assert v.validate_python(2) is Color.GREEN
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `Any` | 열거형 클래스입니다. | *필수* |
| `members` | `list[Any]` | 열거형의 멤버이며, 일반적으로 `list(MyEnum.__members__.values())`입니다. | *필수* |
| `sub_type` | `Literal['str', 'int', 'float'] \| None` | 열거형의 타입으로 'str' 또는 'int'이며, 일반 열거형이면 None입니다. | `None` |
| `missing` | `Callable[[Any], Any] \| None` | 사용 중단되어 더 이상 사용되지 않습니다. 이제 열거형 클래스의 `_missing_` 훅은 열거형 검증기가 호출합니다. | `None` |
| `strict` | `bool \| None` | 엄격 모드를 사용할지 여부이며, 기본값은 False입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1431-L1486)

## `missing_sentinel_schema` {#pydantic_core.core_schema.missing_sentinel_schema}

```python
missing_sentinel_schema(
    schema: CoreSchema | None = None,
    *,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> MissingSentinelSchema
```

`MISSING` 센티널과 일치하는 스키마, 또는 제공된 경우 감싼 스키마와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import MISSING, SchemaValidator, core_schema

schema = core_schema.missing_sentinel_schema(core_schema.int_schema())
v = SchemaValidator(schema)
assert v.validate_python(MISSING) is MISSING
assert v.validate_python(1) == 1
```

스키마를 제공하지 않으면 `MISSING` 센티널만 유효한 입력입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema \| None` | 감쌀 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1496-L1527)

## `ellipsis_schema` {#pydantic_core.core_schema.ellipsis_schema}

```python
ellipsis_schema(
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> EllipsisSchema
```

[`Ellipsis`](../../python/builtins/constants.md#Ellipsis) 리터럴의 스키마를 반환합니다.

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1536-L1546)

## `is_instance_schema` {#pydantic_core.core_schema.is_instance_schema}

```python
is_instance_schema(
    cls: Any,
    *,
    cls_repr: str | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> IsInstanceSchema
```

값이 클래스의 인스턴스인지 확인하는 스키마를 반환합니다. Python의 `isinstance` 메서드와 동일합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

class A:
    pass

schema = core_schema.is_instance_schema(cls=A)
v = SchemaValidator(schema)
v.validate_python(A())
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `Any` | 값이 이 클래스의 인스턴스여야 합니다. | *필수* |
| `cls_repr` | `str \| None` | 제공하면 검증기 이름에 `repr(cls)` 대신 이 문자열이 사용됩니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1562-L1593)

## `is_subclass_schema` {#pydantic_core.core_schema.is_subclass_schema}

```python
is_subclass_schema(
    cls: type[Any],
    *,
    cls_repr: str | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> IsInstanceSchema
```

값이 클래스의 하위 타입인지 확인하는 스키마를 반환합니다. Python의 `issubclass` 메서드와 동일합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

class A:
    pass

class B(A):
    pass

schema = core_schema.is_subclass_schema(cls=A)
v = SchemaValidator(schema)
v.validate_python(B)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[Any]` | 값이 이 클래스의 서브클래스여야 합니다. | *필수* |
| `cls_repr` | `str \| None` | 제공하면 검증기 이름에 `repr(cls)` 대신 이 문자열이 사용됩니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1605-L1639)

## `callable_schema` {#pydantic_core.core_schema.callable_schema}

```python
callable_schema(
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> CallableSchema
```

값이 콜러블인지 확인하는 스키마를 반환합니다. Python의 `callable` 메서드와 동일합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.callable_schema()
v = SchemaValidator(schema)
v.validate_python(min)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1649-L1668)

## `list_schema` {#pydantic_core.core_schema.list_schema}

```python
list_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> ListSchema
```

list 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.list_schema(core_schema.int_schema(), min_length=0, max_length=10)
v = SchemaValidator(schema)
assert v.validate_python(['4']) == [4]
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 list여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 list여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 list여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 list여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1718-L1760)

## `deque_schema` {#pydantic_core.core_schema.deque_schema}

```python
deque_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> DequeSchema
```

[`collections.deque`](../../python/library/collections.md#collections.deque) 값과 일치하는 스키마를 반환합니다. 예:

```py
from collections import deque

from pydantic_core import SchemaValidator, core_schema

schema = core_schema.deque_schema(core_schema.int_schema(), min_length=0, max_length=10)
v = SchemaValidator(schema)
assert v.validate_python(['4']) == deque([4])
```

느슨한 모드에서는 (문자열, 바이트, 매핑을 제외한) 모든 이터러블을 받아 deque로 변환합니다. 입력이 deque 인스턴스이면 출력에서도 `maxlen`이 유지됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 deque여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 deque여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 deque여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 deque 인스턴스여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1775-L1822)

## `tuple_positional_schema` {#pydantic_core.core_schema.tuple_positional_schema}

```python
tuple_positional_schema(
    items_schema: list[CoreSchema],
    *,
    extras_schema: CoreSchema | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> TupleSchema
```

스키마들의 튜플과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.tuple_positional_schema(
    [core_schema.int_schema(), core_schema.str_schema()]
)
v = SchemaValidator(schema)
assert v.validate_python((1, 'hello')) == (1, 'hello')
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `list[CoreSchema]` | 값이 이 스키마들과 일치하는 항목의 튜플이어야 합니다. | *필수* |
| `extras_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 튜플이어야 합니다. 이는 JSON 스키마의 `prefixItems`와 `items` 필드에서 영감을 받았습니다. Python의 `typing.Tuple`에서는 "추가" 항목의 타입을 지정할 수 없습니다. 길이가 가변이면 모두 같은 타입이어야 합니다. 따라서 이 필드는 pydantic 모델의 `typing.Tuple` 어노테이션에서 설정되지 않습니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1826-L1871)

## `tuple_variable_schema` {#pydantic_core.core_schema.tuple_variable_schema}

```python
tuple_variable_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> TupleSchema
```

주어진 스키마의 튜플과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.tuple_variable_schema(
    items_schema=core_schema.int_schema(), min_length=0, max_length=10
)
v = SchemaValidator(schema)
assert v.validate_python(('1', 2, 3)) == (1, 2, 3)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 튜플이어야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1875-L1916)

## `tuple_schema` {#pydantic_core.core_schema.tuple_schema}

```python
tuple_schema(
    items_schema: list[CoreSchema],
    *,
    variadic_item_index: int | None = None,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> TupleSchema
```

선택적으로 가변 항목을 가질 수 있는 스키마들의 튜플과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.tuple_schema(
    [core_schema.int_schema(), core_schema.str_schema(), core_schema.float_schema()],
    variadic_item_index=1,
)
v = SchemaValidator(schema)
assert v.validate_python((1, 'hello', 'world', 1.5)) == (1, 'hello', 'world', 1.5)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `list[CoreSchema]` | 값이 이 스키마들과 일치하는 항목의 튜플이어야 합니다. | *필수* |
| `variadic_item_index` | `int \| None` | `items_schema`에서 (PEP 646에 따라) 가변으로 취급할 스키마의 인덱스입니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 튜플이어야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1932-L1980)

## `set_schema` {#pydantic_core.core_schema.set_schema}

```python
set_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> SetSchema
```

주어진 스키마의 set과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.set_schema(
    items_schema=core_schema.int_schema(), min_length=0, max_length=10
)
v = SchemaValidator(schema)
assert v.validate_python({1, '2', 3}) == {1, 2, 3}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 set이어야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 set이어야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 set이어야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 set이어야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L1995-L2039)

## `frozenset_schema` {#pydantic_core.core_schema.frozenset_schema}

```python
frozenset_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> FrozenSetSchema
```

주어진 스키마의 frozenset과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.frozenset_schema(
    items_schema=core_schema.int_schema(), min_length=0, max_length=10
)
v = SchemaValidator(schema)
assert v.validate_python(frozenset(range(3))) == frozenset({0, 1, 2})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 frozenset이어야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 frozenset이어야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 frozenset이어야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 항목이 정확히 이 개수만큼 있는 frozenset이어야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2054-L2098)

## `generator_schema` {#pydantic_core.core_schema.generator_schema}

```python
generator_schema(
    items_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: IncExSeqOrElseSerSchema | None = None,
) -> GeneratorSchema
```

제너레이터 값과 일치하는 스키마를 반환합니다. 예:

```py
from typing import Iterator
from pydantic_core import SchemaValidator, core_schema

def gen() -> Iterator[int]:
    yield 1

schema = core_schema.generator_schema(items_schema=core_schema.int_schema())
v = SchemaValidator(schema)
v.validate_python(gen())
```

다른 타입과 달리 검증된 제너레이터는 ValidationError를 즉시 발생시키지 않고, 위반하는 값을 제너레이터에서 실제로 읽을 때 ValidationError를 발생시킵니다. "검증된" 제너레이터가 지연 평가의 이점을 유지하도록 하기 위해서입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `items_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 항목의 제너레이터여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 최소 이 개수만큼 항목을 내놓는(yield) 제너레이터여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 최대 이 개수만큼 항목을 내놓는(yield) 제너레이터여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `IncExSeqOrElseSerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2111-L2155)

## `dict_schema` {#pydantic_core.core_schema.dict_schema}

```python
dict_schema(
    keys_schema: CoreSchema | None = None,
    values_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> DictSchema
```

dict 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.dict_schema(
    keys_schema=core_schema.str_schema(), values_schema=core_schema.int_schema()
)
v = SchemaValidator(schema)
assert v.validate_python({'a': '1', 'b': 2}) == {'a': 1, 'b': 2}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `keys_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 키를 가진 dict여야 합니다. | `None` |
| `values_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 값을 가진 dict여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 dict여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 dict여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 키와 값을 엄격 모드로 검증할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2187-L2234)

## `frozendict_schema` {#pydantic_core.core_schema.frozendict_schema}

```python
frozendict_schema(
    keys_schema: CoreSchema | None = None,
    values_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> FrozenDictSchema
```

`frozendict` 값과 일치하는 스키마를 반환합니다. 예:

```py {requires="3.15" lint="skip"}
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.frozendict_schema(
    keys_schema=core_schema.str_schema(), values_schema=core_schema.int_schema()
)
v = SchemaValidator(schema)
assert v.validate_python({'a': '1', 'b': 2}) == frozendict({'a': 1, 'b': 2})
```

!!! note
    내장 타입 `frozendict`는 Python 3.15 이상에서만 사용할 수 있습니다. 이전 Python 버전에서 이 스키마를 사용하면 검증기 또는 직렬화기를 빌드할 때 [`SchemaError`](pydantic_core.md#pydantic_core.SchemaError)가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `keys_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 키를 가진 frozendict여야 합니다. | `None` |
| `values_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 값을 가진 frozendict여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 frozendict여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 frozendict여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 입력을 엄격 모드로 검증할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2250-L2302)

## `ordered_dict_schema` {#pydantic_core.core_schema.ordered_dict_schema}

```python
ordered_dict_schema(
    keys_schema: CoreSchema | None = None,
    values_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> OrderedDictSchema
```

[`collections.OrderedDict`](../../python/library/collections.md#collections.OrderedDict) 값과 일치하는 스키마를 반환합니다. 예:

```py
from collections import OrderedDict

from pydantic_core import SchemaValidator, core_schema

schema = core_schema.ordered_dict_schema(
    keys_schema=core_schema.str_schema(), values_schema=core_schema.int_schema()
)
v = SchemaValidator(schema)
assert v.validate_python({'a': '1', 'b': 2}) == OrderedDict({'a': 1, 'b': 2})
```

느슨한 모드에서는 모든 매핑을 받아 `OrderedDict`로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `keys_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 키를 가진 `OrderedDict`여야 합니다. | `None` |
| `values_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 값을 가진 `OrderedDict`여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 `OrderedDict`여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 `OrderedDict`여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 `OrderedDict` 인스턴스여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2318-L2369)

## `counter_schema` {#pydantic_core.core_schema.counter_schema}

```python
counter_schema(
    keys_schema: CoreSchema | None = None,
    values_schema: CoreSchema | None = None,
    *,
    min_length: int | None = None,
    max_length: int | None = None,
    fail_fast: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> CounterSchema
```

[`collections.Counter`](../../python/library/collections.md#collections.Counter) 값과 일치하는 스키마를 반환합니다. 예:

```py
from collections import Counter

from pydantic_core import SchemaValidator, core_schema

schema = core_schema.counter_schema(
    keys_schema=core_schema.str_schema(), values_schema=core_schema.int_schema()
)
v = SchemaValidator(schema)
assert v.validate_python({'a': '1', 'b': 2}) == Counter({'a': 1, 'b': 2})
```

느슨한 모드에서는 모든 매핑을 받아 `Counter`로 변환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `keys_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 키를 가진 `Counter`여야 합니다. | `None` |
| `values_schema` | `CoreSchema \| None` | 값이 이 스키마와 일치하는 값을 가진 `Counter`여야 합니다. | `None` |
| `min_length` | `int \| None` | 값이 항목이 최소 이 개수만큼 있는 `Counter`여야 합니다. | `None` |
| `max_length` | `int \| None` | 값이 항목이 최대 이 개수만큼 있는 `Counter`여야 합니다. | `None` |
| `fail_fast` | `bool \| None` | 첫 번째 오류에서 검증을 중지합니다. | `None` |
| `strict` | `bool \| None` | 값이 `Counter` 인스턴스여야 합니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2385-L2436)

## `no_info_before_validator_function` {#pydantic_core.core_schema.no_info_before_validator_function}

```python
no_info_before_validator_function(
    function: NoInfoValidatorFunction,
    schema: CoreSchema,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BeforeValidatorFunctionSchema
```

검증 전에 검증기 함수를 호출하는 스키마를 반환합니다. `info` 인수는 제공되지 않습니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: bytes) -> str:
    return v.decode() + 'world'

func_schema = core_schema.no_info_before_validator_function(
    function=fn, schema=core_schema.str_schema()
)
schema = core_schema.typed_dict_schema({'a': core_schema.typed_dict_field(func_schema)})

v = SchemaValidator(schema)
assert v.validate_python({'a': b'hello '}) == {'a': 'hello world'}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `NoInfoValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `schema` | `CoreSchema` | 검증기 함수의 출력을 검증할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2474-L2517)

## `with_info_before_validator_function` {#pydantic_core.core_schema.with_info_before_validator_function}

```python
with_info_before_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BeforeValidatorFunctionSchema
with_info_before_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BeforeValidatorFunctionSchema
with_info_before_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None = None,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> BeforeValidatorFunctionSchema
```

검증 전에 검증기 함수를 호출하는 스키마를 반환합니다. 함수는 `info` 인수와 함께 호출됩니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: bytes, info: core_schema.ValidationInfo) -> str:
    assert info.data is not None
    assert info.field_name is not None
    return v.decode() + 'world'

func_schema = core_schema.with_info_before_validator_function(
    function=fn, schema=core_schema.str_schema()
)
schema = core_schema.typed_dict_schema({'a': core_schema.typed_dict_field(func_schema)})

v = SchemaValidator(schema)
assert v.validate_python({'a': b'hello '}) == {'a': 'hello world'}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `WithInfoValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `field_name` | `str \| None` | 이 검증기가 적용되는 필드의 이름이며, 있는 경우에만 해당합니다(사용 중단). | `None` |
| `schema` | `CoreSchema` | 검증기 함수의 출력을 검증할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2549-L2604)

## `no_info_after_validator_function` {#pydantic_core.core_schema.no_info_after_validator_function}

```python
no_info_after_validator_function(
    function: NoInfoValidatorFunction,
    schema: CoreSchema,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> AfterValidatorFunctionSchema
```

검증 후에 검증기 함수를 호출하는 스키마를 반환합니다. `info` 인수는 제공되지 않습니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str) -> str:
    return v + 'world'

func_schema = core_schema.no_info_after_validator_function(fn, core_schema.str_schema())
schema = core_schema.typed_dict_schema({'a': core_schema.typed_dict_field(func_schema)})

v = SchemaValidator(schema)
assert v.validate_python({'a': b'hello '}) == {'a': 'hello world'}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `NoInfoValidatorFunction` | 스키마가 검증된 후 호출할 검증기 함수입니다. | *필수* |
| `schema` | `CoreSchema` | 검증기 함수 전에 검증할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2611-L2652)

## `with_info_after_validator_function` {#pydantic_core.core_schema.with_info_after_validator_function}

```python
with_info_after_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> AfterValidatorFunctionSchema
with_info_after_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> AfterValidatorFunctionSchema
with_info_after_validator_function(
    function: WithInfoValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> AfterValidatorFunctionSchema
```

검증 후에 검증기 함수를 호출하는 스키마를 반환합니다. 함수는 `info` 인수와 함께 호출됩니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str, info: core_schema.ValidationInfo) -> str:
    assert info.data is not None
    assert info.field_name is not None
    return v + 'world'

func_schema = core_schema.with_info_after_validator_function(
    function=fn, schema=core_schema.str_schema()
)
schema = core_schema.typed_dict_schema({'a': core_schema.typed_dict_field(func_schema)})

v = SchemaValidator(schema)
assert v.validate_python({'a': b'hello '}) == {'a': 'hello world'}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `WithInfoValidatorFunction` | 스키마가 검증된 후 호출할 검증기 함수입니다. | *필수* |
| `schema` | `CoreSchema` | 검증기 함수 전에 검증할 스키마입니다. | *필수* |
| `field_name` | `str \| None` | 이 검증기가 적용되는 필드의 이름이며, 있는 경우에만 해당합니다(사용 중단). | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2682-L2734)

## `no_info_wrap_validator_function` {#pydantic_core.core_schema.no_info_wrap_validator_function}

```python
no_info_wrap_validator_function(
    function: NoInfoWrapValidatorFunction,
    schema: CoreSchema,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> WrapValidatorFunctionSchema
```

`validator` 콜러블 인수와 함께 함수를 호출하는 스키마를 반환합니다. 이 인수를 사용하여 함수 로직에서 내부 검증을 선택적으로 호출할 수 있습니다. 많은 인기 웹 프레임워크의 "양파"식 미들웨어 구현과 매우 비슷합니다. `info` 인수는 전달되지 않습니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(
    v: str,
    validator: core_schema.ValidatorFunctionWrapHandler,
) -> str:
    return validator(input_value=v) + 'world'

schema = core_schema.no_info_wrap_validator_function(
    function=fn, schema=core_schema.str_schema()
)
v = SchemaValidator(schema)
assert v.validate_python('hello ') == 'hello world'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `NoInfoWrapValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `schema` | `CoreSchema` | 검증기 함수의 출력을 검증할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2774-L2820)

## `with_info_wrap_validator_function` {#pydantic_core.core_schema.with_info_wrap_validator_function}

```python
with_info_wrap_validator_function(
    function: WithInfoWrapValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None,
    json_schema_input_schema: CoreSchema | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> WrapValidatorFunctionSchema
with_info_wrap_validator_function(
    function: WithInfoWrapValidatorFunction,
    schema: CoreSchema,
    *,
    json_schema_input_schema: CoreSchema | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> WrapValidatorFunctionSchema
with_info_wrap_validator_function(
    function: WithInfoWrapValidatorFunction,
    schema: CoreSchema,
    *,
    field_name: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> WrapValidatorFunctionSchema
```

`validator` 콜러블 인수와 함께 함수를 호출하는 스키마를 반환합니다. 이 인수를 사용하여 함수 로직에서 내부 검증을 선택적으로 호출할 수 있습니다. 많은 인기 웹 프레임워크의 "양파"식 미들웨어 구현과 매우 비슷합니다. `info` 인수도 전달됩니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(
    v: str,
    validator: core_schema.ValidatorFunctionWrapHandler,
    info: core_schema.ValidationInfo,
) -> str:
    return validator(input_value=v) + 'world'

schema = core_schema.with_info_wrap_validator_function(
    function=fn, schema=core_schema.str_schema()
)
v = SchemaValidator(schema)
assert v.validate_python('hello ') == 'hello world'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `WithInfoWrapValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `schema` | `CoreSchema` | 검증기 함수의 출력을 검증할 스키마입니다. | *필수* |
| `field_name` | `str \| None` | 이 검증기가 적용되는 필드의 이름이며, 있는 경우에만 해당합니다(사용 중단). | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2852-L2908)

## `no_info_plain_validator_function` {#pydantic_core.core_schema.no_info_plain_validator_function}

```python
no_info_plain_validator_function(
    function: NoInfoValidatorFunction,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> PlainValidatorFunctionSchema
```

제공된 함수를 검증에 사용하는 스키마를 반환합니다. `info` 인수는 전달되지 않습니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str) -> str:
    assert 'hello' in v
    return v + 'world'

schema = core_schema.no_info_plain_validator_function(function=fn)
v = SchemaValidator(schema)
assert v.validate_python('hello ') == 'hello world'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `NoInfoValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2920-L2957)

## `with_info_plain_validator_function` {#pydantic_core.core_schema.with_info_plain_validator_function}

```python
with_info_plain_validator_function(
    function: WithInfoValidatorFunction,
    *,
    field_name: str | None,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> PlainValidatorFunctionSchema
with_info_plain_validator_function(
    function: WithInfoValidatorFunction,
    *,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> PlainValidatorFunctionSchema
with_info_plain_validator_function(
    function: WithInfoValidatorFunction,
    *,
    field_name: str | None = None,
    ref: str | None = None,
    json_schema_input_schema: CoreSchema | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> PlainValidatorFunctionSchema
```

제공된 함수를 검증에 사용하는 스키마를 반환합니다. `info` 인수가 전달됩니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str, info: core_schema.ValidationInfo) -> str:
    assert 'hello' in v
    return v + 'world'

schema = core_schema.with_info_plain_validator_function(function=fn)
v = SchemaValidator(schema)
assert v.validate_python('hello ') == 'hello world'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `function` | `WithInfoValidatorFunction` | 호출할 검증기 함수입니다. | *필수* |
| `field_name` | `str \| None` | 이 검증기가 적용되는 필드의 이름이며, 있는 경우에만 해당합니다(사용 중단). | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `json_schema_input_schema` | `CoreSchema \| None` | 해당하는 JSON 스키마 입력 타입을 생성하는 데 사용할 코어 스키마입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L2987-L3033)

## `with_default_schema` {#pydantic_core.core_schema.with_default_schema}

```python
with_default_schema(
    schema: CoreSchema,
    *,
    default: Any = PydanticUndefined,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any] | None = None,
    default_factory_takes_data: bool | None = None,
    on_error: Literal['raise', 'omit', 'default'] | None = None,
    validate_default: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> WithDefaultSchema
```

주어진 스키마에 기본값을 추가하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.with_default_schema(core_schema.str_schema(), default='hello')
wrapper_schema = core_schema.typed_dict_schema(
    {'a': core_schema.typed_dict_field(schema)}
)
v = SchemaValidator(wrapper_schema)
assert v.validate_python({}) == v.validate_python({'a': 'hello'})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 기본값을 추가할 스키마입니다. | *필수* |
| `default` | `Any` | 사용할 기본값입니다. | `PydanticUndefined` |
| `default_factory` | `Callable[[], Any] \| Callable[[dict[str, Any]], Any] \| None` | 사용할 기본값을 반환하는 콜러블입니다. | `None` |
| `default_factory_takes_data` | `bool \| None` | 기본값 팩토리가 검증된 데이터 인수를 받는지 여부입니다. | `None` |
| `on_error` | `Literal['raise', 'omit', 'default'] \| None` | 스키마 검증에 실패했을 때 수행할 동작입니다. 'raise', 'omit', 'default' 중 하나입니다. | `None` |
| `validate_default` | `bool \| None` | 기본값을 검증해야 하는지 여부입니다. | `None` |
| `strict` | `bool \| None` | 내부 스키마를 엄격 모드로 검증할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3050-L3103)

## `nullable_schema` {#pydantic_core.core_schema.nullable_schema}

```python
nullable_schema(
    schema: CoreSchema,
    *,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> NullableSchema
```

null을 허용하는 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.nullable_schema(core_schema.str_schema())
v = SchemaValidator(schema)
assert v.validate_python(None) is None
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 감쌀 스키마입니다. | *필수* |
| `strict` | `bool \| None` | 내부 스키마를 엄격 모드로 검증할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3115-L3143)

## `union_schema` {#pydantic_core.core_schema.union_schema}

```python
union_schema(
    choices: list[CoreSchema | tuple[CoreSchema, str]],
    *,
    auto_collapse: bool | None = None,
    custom_error_type: str | None = None,
    custom_error_message: str | None = None,
    custom_error_context: dict[str, str | int] | None = None,
    mode: Literal['smart', 'left_to_right'] | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> UnionSchema
```

유니온 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.union_schema([core_schema.str_schema(), core_schema.int_schema()])
v = SchemaValidator(schema)
assert v.validate_python('hello') == 'hello'
assert v.validate_python(1) == 1
```

**매개변수:**

- **`choices`** (`list[CoreSchema | tuple[CoreSchema, str]]`)

    일치시킬 스키마입니다. 튜플이면 두 번째 항목이 해당 경우의 레이블로 사용됩니다.

- **`auto_collapse`** (`bool | None`) (기본값: `None`)

    요소가 하나인 유니온을 내부 검증기로 자동 축약할지 여부이며, 기본값은 true입니다.

- **`custom_error_type`** (`str | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 타입입니다.

- **`custom_error_message`** (`str | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 메시지입니다.

- **`custom_error_context`** (`dict[str, str | int] | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 컨텍스트입니다.

- **`mode`** (`Literal['smart', 'left_to_right'] | None`) (기본값: `None`)

    어떤 선택지를 반환할지 고르는 방법입니다.

    * `smart`(기본값)는 입력 값과 가장 가깝게 일치하는 선택지를 반환하려고 시도합니다
    * `left_to_right`는 `choices`에서 검증에 성공하는 첫 번째 선택지를 반환합니다

- **`ref`** (`str | None`) (기본값: `None`)

    스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다.

- **`metadata`** (`dict[str, Any] | None`) (기본값: `None`)

    스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다.

- **`serialization`** (`SerSchema | None`) (기본값: `None`)

    사용자 정의 직렬화 스키마입니다.

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3161-L3209)

## `tagged_union_schema` {#pydantic_core.core_schema.tagged_union_schema}

```python
tagged_union_schema(
    choices: dict[Any, CoreSchema],
    discriminator: str | list[str | int] | list[list[str | int]] | Callable[[Any], Any],
    *,
    custom_error_type: str | None = None,
    custom_error_message: str | None = None,
    custom_error_context: dict[str, int | str | float] | None = None,
    strict: bool | None = None,
    from_attributes: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> TaggedUnionSchema
```

태그된 유니온 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

apple_schema = core_schema.typed_dict_schema(
    {
        'foo': core_schema.typed_dict_field(core_schema.str_schema()),
        'bar': core_schema.typed_dict_field(core_schema.int_schema()),
    }
)
banana_schema = core_schema.typed_dict_schema(
    {
        'foo': core_schema.typed_dict_field(core_schema.str_schema()),
        'spam': core_schema.typed_dict_field(
            core_schema.list_schema(items_schema=core_schema.int_schema())
        ),
    }
)
schema = core_schema.tagged_union_schema(
    choices={
        'apple': apple_schema,
        'banana': banana_schema,
    },
    discriminator='foo',
)
v = SchemaValidator(schema)
assert v.validate_python({'foo': 'apple', 'bar': '123'}) == {'foo': 'apple', 'bar': 123}
assert v.validate_python({'foo': 'banana', 'spam': [1, 2, 3]}) == {
    'foo': 'banana',
    'spam': [1, 2, 3],
}
```

**매개변수:**

- **`choices`** (`dict[Any, CoreSchema]`)

    일치시킬 스키마입니다. 판별자 값을 사용하여 `choices`에서 스키마를 가져올 때, 그 값이 str이면 스키마를 얻을 때까지 다시 `choices` 맵에 넣어야 합니다. (이 방식은 Rust에서 하나의 스키마를 여러 곳에서 소유하는 것을 방지하기 위한 것입니다.)

- **`discriminator`** (`str | list[str | int] | list[list[str | int]] | Callable[[Any], Any]`)

    사용할 스키마를 결정하는 데 사용할 판별자입니다.

    * `discriminator`가 str이면 판별자로 사용할 어트리뷰트의 이름입니다
    * `discriminator`가 int/str의 리스트이면 판별자에 접근하기 위한 "경로"로 사용해야 합니다
    * `discriminator`가 리스트의 리스트이면 각 내부 리스트가 경로이며, 존재하는 첫 번째 경로가 사용됩니다
    * `discriminator`가 콜러블이면 검증할 값에 대해 호출했을 때 판별자를 반환해야 합니다.
      콜러블은 입력에 일치하는 판별자가 없음을 나타내기 위해 `None`을 반환할 수 있습니다

- **`custom_error_type`** (`str | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 타입입니다.

- **`custom_error_message`** (`str | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 메시지입니다.

- **`custom_error_context`** (`dict[str, int | str | float] | None`) (기본값: `None`)

    검증에 실패한 경우 사용할 사용자 정의 오류 컨텍스트입니다.

- **`strict`** (`bool | None`) (기본값: `None`)

    내부 스키마들을 엄격 모드로 검증할지 여부입니다.

- **`from_attributes`** (`bool | None`) (기본값: `None`)

    판별자 값을 가져올 때 객체의 어트리뷰트를 사용할지 여부입니다.

- **`ref`** (`str | None`) (기본값: `None`)

    스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다.

- **`metadata`** (`dict[str, Any] | None`) (기본값: `None`)

    스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다.

- **`serialization`** (`SerSchema | None`) (기본값: `None`)

    사용자 정의 직렬화 스키마입니다.

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3226-L3306)

## `chain_schema` {#pydantic_core.core_schema.chain_schema}

```python
chain_schema(
    steps: list[CoreSchema],
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ChainSchema
```

제공된 검증 스키마들을 연결하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str, info: core_schema.ValidationInfo) -> str:
    assert 'hello' in v
    return v + ' world'

fn_schema = core_schema.with_info_plain_validator_function(function=fn)
schema = core_schema.chain_schema(
    [fn_schema, fn_schema, fn_schema, core_schema.str_schema()]
)
v = SchemaValidator(schema)
assert v.validate_python('hello') == 'hello world world world'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `steps` | `list[CoreSchema]` | 연결할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3317-L3348)

## `lax_or_strict_schema` {#pydantic_core.core_schema.lax_or_strict_schema}

```python
lax_or_strict_schema(
    lax_schema: CoreSchema,
    strict_schema: CoreSchema,
    *,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> LaxOrStrictSchema
```

느슨한 스키마 또는 엄격한 스키마를 사용하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

def fn(v: str, info: core_schema.ValidationInfo) -> str:
    assert 'hello' in v
    return v + ' world'

lax_schema = core_schema.int_schema(strict=False)
strict_schema = core_schema.int_schema(strict=True)

schema = core_schema.lax_or_strict_schema(
    lax_schema=lax_schema, strict_schema=strict_schema, strict=True
)
v = SchemaValidator(schema)
assert v.validate_python(123) == 123

schema = core_schema.lax_or_strict_schema(
    lax_schema=lax_schema, strict_schema=strict_schema, strict=False
)
v = SchemaValidator(schema)
assert v.validate_python('123') == 123
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `lax_schema` | `CoreSchema` | 사용할 느슨한 스키마입니다. | *필수* |
| `strict_schema` | `CoreSchema` | 사용할 엄격한 스키마입니다. | *필수* |
| `strict` | `bool \| None` | 엄격한 스키마를 사용해야 하는지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3361-L3412)

## `json_or_python_schema` {#pydantic_core.core_schema.json_or_python_schema}

```python
json_or_python_schema(
    json_schema: CoreSchema,
    python_schema: CoreSchema,
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> JsonOrPythonSchema
```

입력에 따라 Json 스키마 또는 Python 스키마를 사용하는 스키마를 반환합니다.

```py
from pydantic_core import SchemaValidator, ValidationError, core_schema

v = SchemaValidator(
    core_schema.json_or_python_schema(
        json_schema=core_schema.int_schema(),
        python_schema=core_schema.int_schema(strict=True),
    )
)

assert v.validate_json('"123"') == 123

try:
    v.validate_python('123')
except ValidationError:
    pass
else:
    raise AssertionError('Validation should have failed')
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `json_schema` | `CoreSchema` | Json 입력에 사용할 스키마입니다. | *필수* |
| `python_schema` | `CoreSchema` | Python 입력에 사용할 스키마입니다. | *필수* |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3424-L3469)

## `typed_dict_field` {#pydantic_core.core_schema.typed_dict_field}

```python
typed_dict_field(
    schema: CoreSchema,
    *,
    required: bool | None = None,
    validation_alias: str | list[str | int] | list[list[str | int]] | None = None,
    serialization_alias: str | None = None,
    serialization_exclude: bool | None = None,
    metadata: dict[str, Any] | None = None,
    serialization_exclude_if: Callable[[Any], bool] | None = None,
) -> TypedDictField
```

TypedDict 필드와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import core_schema

field = core_schema.typed_dict_field(schema=core_schema.int_schema(), required=True)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 필드에 사용할 스키마입니다. | *필수* |
| `required` | `bool \| None` | 필드가 필수인지 여부이며, 지정하지 않으면 TypedDict의 `total` 값을 사용합니다. | `None` |
| `validation_alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 검증 데이터에서 필드를 찾는 데 사용할 별칭(하나 또는 여러 개)입니다. | `None` |
| `serialization_alias` | `str \| None` | 직렬화할 때 키로 사용할 별칭입니다. | `None` |
| `serialization_exclude` | `bool \| None` | 직렬화할 때 필드를 제외할지 여부입니다. | `None` |
| `serialization_exclude_if` | `Callable[[Any], bool] \| None` | 직렬화할 때 필드의 값에 따라 필드를 제외할지 결정하는 콜러블입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3483-L3520)

## `typed_dict_schema` {#pydantic_core.core_schema.typed_dict_schema}

```python
typed_dict_schema(
    fields: dict[str, TypedDictField],
    *,
    cls: type[Any] | None = None,
    cls_name: str | None = None,
    computed_fields: list[ComputedField] | None = None,
    strict: bool | None = None,
    extras_schema: CoreSchema | None = None,
    extra_behavior: ExtraBehavior | None = None,
    total: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
    config: CoreConfig | None = None,
) -> TypedDictSchema
```

TypedDict와 일치하는 스키마를 반환합니다. 예:

```py
from typing_extensions import TypedDict

from pydantic_core import SchemaValidator, core_schema

class MyTypedDict(TypedDict):
    a: str

wrapper_schema = core_schema.typed_dict_schema(
    {'a': core_schema.typed_dict_field(core_schema.str_schema())}, cls=MyTypedDict
)
v = SchemaValidator(wrapper_schema)
assert v.validate_python({'a': 'hello'}) == {'a': 'hello'}
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `fields` | `dict[str, TypedDictField]` | TypedDict에 사용할 필드입니다. | *필수* |
| `cls` | `type[Any] \| None` | TypedDict에 사용할 클래스입니다. | `None` |
| `cls_name` | `str \| None` | 오류 위치에 사용할 이름입니다. 없으면 `cls.__name__`을 사용하고, 클래스가 제공되지 않으면 검증기 이름을 사용합니다. | `None` |
| `computed_fields` | `list[ComputedField] \| None` | 모델을 직렬화할 때 사용할 계산 필드이며, 모델 바로 안에 있을 때만 적용됩니다. | `None` |
| `strict` | `bool \| None` | TypedDict가 엄격한지 여부입니다. | `None` |
| `extras_schema` | `CoreSchema \| None` | TypedDict에 사용할 추가 검증기입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `extra_behavior` | `ExtraBehavior \| None` | TypedDict에 사용할 추가 데이터 동작입니다. | `None` |
| `total` | `bool \| None` | TypedDict가 total인지 여부이며, 지정하지 않으면 구성의 `typed_dict_total`을 사용합니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3540-L3601)

## `model_field` {#pydantic_core.core_schema.model_field}

```python
model_field(
    schema: CoreSchema,
    *,
    validation_alias: str | list[str | int] | list[list[str | int]] | None = None,
    serialization_alias: str | None = None,
    serialization_exclude: bool | None = None,
    serialization_exclude_if: Callable[[Any], bool] | None = None,
    frozen: bool | None = None,
    metadata: dict[str, Any] | None = None,
) -> ModelField
```

모델 필드의 스키마를 반환합니다. 예:

```py
from pydantic_core import core_schema

field = core_schema.model_field(schema=core_schema.int_schema())
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 필드에 사용할 스키마입니다. | *필수* |
| `validation_alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 검증 데이터에서 필드를 찾는 데 사용할 별칭(하나 또는 여러 개)입니다. | `None` |
| `serialization_alias` | `str \| None` | 직렬화할 때 키로 사용할 별칭입니다. | `None` |
| `serialization_exclude` | `bool \| None` | 직렬화할 때 필드를 제외할지 여부입니다. | `None` |
| `serialization_exclude_if` | `Callable[[Any], bool] \| None` | 직렬화 중 필드의 값에 따라 필드를 제외할지 결정하는 콜러블입니다. | `None` |
| `frozen` | `bool \| None` | 필드가 동결되었는지 여부입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3615-L3652)

## `model_fields_schema` {#pydantic_core.core_schema.model_fields_schema}

```python
model_fields_schema(
    fields: dict[str, ModelField],
    *,
    model_name: str | None = None,
    computed_fields: list[ComputedField] | None = None,
    strict: bool | None = None,
    extras_schema: CoreSchema | None = None,
    extras_keys_schema: CoreSchema | None = None,
    extra_behavior: ExtraBehavior | None = None,
    from_attributes: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ModelFieldsSchema
```

Pydantic 모델의 필드들과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

wrapper_schema = core_schema.model_fields_schema(
    {'a': core_schema.model_field(core_schema.str_schema())}
)
v = SchemaValidator(wrapper_schema)
print(v.validate_python({'a': 'hello'}))
#> ({'a': 'hello'}, None, {'a'})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `fields` | `dict[str, ModelField]` | 모델의 필드입니다. | *필수* |
| `model_name` | `str \| None` | 오류 메시지에 사용되는 모델의 이름이며, 기본값은 "Model"입니다. | `None` |
| `computed_fields` | `list[ComputedField] \| None` | 모델을 직렬화할 때 사용할 계산 필드이며, 모델 바로 안에 있을 때만 적용됩니다. | `None` |
| `strict` | `bool \| None` | 모델이 엄격한지 여부입니다. | `None` |
| `extras_schema` | `CoreSchema \| None` | 추가 입력 데이터를 검증할 때 사용할 스키마입니다. | `None` |
| `extras_keys_schema` | `CoreSchema \| None` | 추가 입력 데이터의 키를 검증할 때 사용할 스키마입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `extra_behavior` | `ExtraBehavior \| None` | 모델 필드에 사용할 추가 데이터 동작입니다. | `None` |
| `from_attributes` | `bool \| None` | 모델 필드를 어트리뷰트에서 채울지 여부입니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3670-L3724)

## `model_schema` {#pydantic_core.core_schema.model_schema}

```python
model_schema(
    cls: type[Any],
    schema: CoreSchema,
    *,
    generic_origin: type[Any] | None = None,
    custom_init: bool | None = None,
    root_model: bool | None = None,
    post_init: str | None = None,
    revalidate_instances: Literal['always', 'never', 'subclass-instances'] | None = None,
    strict: bool | None = None,
    frozen: bool | None = None,
    extra_behavior: ExtraBehavior | None = None,
    config: CoreConfig | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ModelSchema
```

모델 스키마는 일반적으로 typed-dict 스키마를 포함합니다. TypedDict 검증기를 실행한 다음 새 클래스를 만들고, TypedDict 검증기에서 반환된 딕셔너리와 설정된 필드 집합을 각각 `__dict__`와 `__pydantic_fields_set__`에 설정합니다.

예:

```py
from pydantic_core import CoreConfig, SchemaValidator, core_schema

class MyModel:
    __slots__ = (
        '__dict__',
        '__pydantic_extra__',
        '__pydantic_fields_set__',
        '__pydantic_private__',
    )

schema = core_schema.model_schema(
    cls=MyModel,
    config=CoreConfig(str_max_length=5),
    schema=core_schema.model_fields_schema(
        fields={'a': core_schema.model_field(core_schema.str_schema())},
    ),
)
v = SchemaValidator(schema)
assert v.isinstance_python({'a': 'hello'}) is True
assert v.isinstance_python({'a': 'too long'}) is False
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[Any]` | 모델에 사용할 클래스입니다. | *필수* |
| `schema` | `CoreSchema` | 모델에 사용할 스키마입니다. | *필수* |
| `generic_origin` | `type[Any] \| None` | 매개변수화된 제네릭인 경우 이 모델에 사용된 원본 타입입니다. 예를 들어 이 모델 스키마가 `SomeModel[int]`를 나타내면 generic_origin은 `SomeModel`입니다. | `None` |
| `custom_init` | `bool \| None` | 모델에 사용자 정의 init 메서드가 있는지 여부입니다. | `None` |
| `root_model` | `bool \| None` | 모델이 `RootModel`인지 여부입니다. | `None` |
| `post_init` | `str \| None` | 모델에 사용할, init 이후의 호출입니다. | `None` |
| `revalidate_instances` | `Literal['always', 'never', 'subclass-instances'] \| None` | 모델과 데이터클래스의 인스턴스(서브클래스 인스턴스 포함)를 재검증할지 여부입니다. 기본값은 config.revalidate_instances이며, 없으면 'never'입니다. | `None` |
| `strict` | `bool \| None` | 모델이 엄격한지 여부입니다. | `None` |
| `frozen` | `bool \| None` | 모델이 동결되었는지 여부입니다. | `None` |
| `extra_behavior` | `ExtraBehavior \| None` | 모델에 사용할 추가 데이터 동작이며, 직렬화에 사용됩니다. | `None` |
| `config` | `CoreConfig \| None` | 모델에 사용할 구성입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3745-L3827)

## `dataclass_field` {#pydantic_core.core_schema.dataclass_field}

```python
dataclass_field(
    name: str,
    schema: CoreSchema,
    *,
    kw_only: bool | None = None,
    init: bool | None = None,
    init_only: bool | None = None,
    validation_alias: str | list[str | int] | list[list[str | int]] | None = None,
    serialization_alias: str | None = None,
    serialization_exclude: bool | None = None,
    metadata: dict[str, Any] | None = None,
    serialization_exclude_if: Callable[[Any], bool] | None = None,
    frozen: bool | None = None,
) -> DataclassField
```

데이터클래스 필드의 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

field = core_schema.dataclass_field(
    name='a', schema=core_schema.str_schema(), kw_only=False
)
schema = core_schema.dataclass_args_schema('Foobar', [field])
v = SchemaValidator(schema)
assert v.validate_python({'a': 'hello'}) == ({'a': 'hello'}, None)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 인수 매개변수에 사용할 이름입니다. | *필수* |
| `schema` | `CoreSchema` | 인수 매개변수에 사용할 스키마입니다. | *필수* |
| `kw_only` | `bool \| None` | 필드를 키워드 인수뿐 아니라 위치 인수로도 설정할 수 있는지 여부입니다. | `None` |
| `init` | `bool \| None` | 초기화 중 필드를 검증할지 여부입니다. | `None` |
| `init_only` | `bool \| None` | 필드를 `__dict__`에서 생략하고 `__post_init__`에 전달할지 여부입니다. | `None` |
| `validation_alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 검증 데이터에서 필드를 찾는 데 사용할 별칭(하나 또는 여러 개)입니다. | `None` |
| `serialization_alias` | `str \| None` | 직렬화할 때 키로 사용할 별칭입니다. | `None` |
| `serialization_exclude` | `bool \| None` | 직렬화할 때 필드를 제외할지 여부입니다. | `None` |
| `serialization_exclude_if` | `Callable[[Any], bool] \| None` | 직렬화할 때 필드의 값에 따라 필드를 제외할지 결정하는 콜러블입니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `frozen` | `bool \| None` | 필드가 동결되었는지 여부입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3845-L3899)

## `dataclass_args_schema` {#pydantic_core.core_schema.dataclass_args_schema}

```python
dataclass_args_schema(
    dataclass_name: str,
    fields: list[DataclassField],
    *,
    computed_fields: list[ComputedField] | None = None,
    collect_init_only: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
    extra_behavior: ExtraBehavior | None = None,
) -> DataclassArgsSchema
```

데이터클래스 인수를 검증하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

field_a = core_schema.dataclass_field(
    name='a', schema=core_schema.str_schema(), kw_only=False
)
field_b = core_schema.dataclass_field(
    name='b', schema=core_schema.bool_schema(), kw_only=False
)
schema = core_schema.dataclass_args_schema('Foobar', [field_a, field_b])
v = SchemaValidator(schema)
assert v.validate_python({'a': 'hello', 'b': True}) == ({'a': 'hello', 'b': True}, None)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dataclass_name` | `str` | 검증 중인 데이터클래스의 이름입니다. | *필수* |
| `fields` | `list[DataclassField]` | 데이터클래스에 사용할 필드입니다. | *필수* |
| `computed_fields` | `list[ComputedField] \| None` | 데이터클래스를 직렬화할 때 사용할 계산 필드입니다. | `None` |
| `collect_init_only` | `bool \| None` | init 전용 필드를 딕셔너리로 수집하여 `__post_init__`에 전달할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |
| `extra_behavior` | `ExtraBehavior \| None` | 추가 필드를 처리하는 방법입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3914-L3962)

## `dataclass_schema` {#pydantic_core.core_schema.dataclass_schema}

```python
dataclass_schema(
    cls: type[Any],
    schema: CoreSchema,
    fields: list[str],
    *,
    generic_origin: type[Any] | None = None,
    cls_name: str | None = None,
    post_init: bool | None = None,
    revalidate_instances: Literal['always', 'never', 'subclass-instances'] | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
    frozen: bool | None = None,
    slots: bool | None = None,
    config: CoreConfig | None = None,
) -> DataclassSchema
```

데이터클래스의 스키마를 반환합니다. `ModelSchema`와 마찬가지로 이 스키마는 루트 타입이 아니라 다른 스키마 안의 필드로만 사용할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[Any]` | 데이터클래스 타입이며, 서브클래스 확인을 수행하는 데 사용됩니다. | *필수* |
| `schema` | `CoreSchema` | 데이터클래스 필드에 사용할 스키마입니다. | *필수* |
| `fields` | `list[str]` | 데이터클래스의 필드이며, 직렬화와 재검증 중의 검증, 그리고 할당을 검증할 때 사용됩니다. | *필수* |
| `generic_origin` | `type[Any] \| None` | 매개변수화된 제네릭인 경우 이 데이터클래스에 사용된 원본 타입입니다. 예를 들어 이 모델 스키마가 `SomeDataclass[int]`를 나타내면 generic_origin은 `SomeDataclass`입니다. | `None` |
| `cls_name` | `str \| None` | 오류 loc 등에 사용할 이름이며, 제네릭에 유용합니다(기본값: `cls.__name__`). | `None` |
| `post_init` | `bool \| None` | 검증 후 `__post_init__`을 호출할지 여부입니다. | `None` |
| `revalidate_instances` | `Literal['always', 'never', 'subclass-instances'] \| None` | 모델과 데이터클래스의 인스턴스(서브클래스 인스턴스 포함)를 재검증할지 여부입니다. 기본값은 config.revalidate_instances이며, 없으면 'never'입니다. | `None` |
| `strict` | `bool \| None` | 정확히 `cls`의 인스턴스를 요구할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |
| `frozen` | `bool \| None` | 데이터클래스가 동결되었는지 여부입니다. | `None` |
| `slots` | `bool \| None` | 데이터클래스에 `slots=True`가 지정되었는지 여부입니다. 지정되면 단순히 `__dict__`를 설정하는 대신 각 필드가 독립적으로 할당됩니다. 기본값은 false입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L3983-L4039)

## `named_tuple_field` {#pydantic_core.core_schema.named_tuple_field}

```python
named_tuple_field(
    name: str,
    schema: CoreSchema,
    *,
    validation_alias: str | list[str | int] | list[list[str | int]] | None = None,
    metadata: dict[str, Any] | None = None,
) -> NamedTupleField
```

네임드 튜플 필드의 스키마를 반환합니다. 예:

```py
from pydantic_core import core_schema

field = core_schema.named_tuple_field(name='x', schema=core_schema.int_schema())
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 필드의 이름입니다. | *필수* |
| `schema` | `CoreSchema` | 필드에 사용할 스키마입니다. | *필수* |
| `validation_alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 검증 데이터에서 필드를 찾는 데 사용할 별칭(하나 또는 여러 개)이며, 딕셔너리 또는 매핑에서 검증할 때만 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4050-L4079)

## `named_tuple_schema` {#pydantic_core.core_schema.named_tuple_schema}

```python
named_tuple_schema(
    cls: type[Any],
    fields: list[NamedTupleField],
    *,
    cls_name: str | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> NamedTupleSchema
```

네임드 튜플의 스키마를 반환합니다. 예:

```py
from typing import NamedTuple

from pydantic_core import SchemaValidator, core_schema

class Point(NamedTuple):
    x: int
    y: int

schema = core_schema.named_tuple_schema(
    Point,
    [
        core_schema.named_tuple_field(name='x', schema=core_schema.int_schema()),
        core_schema.named_tuple_field(name='y', schema=core_schema.int_schema()),
    ],
)
v = SchemaValidator(schema)
assert v.validate_python((1, '2')) == Point(x=1, y=2)
```

필드는 입력이 (네임드) 튜플, 리스트 또는 JSON 배열이면 위치로, 딕셔너리, 매핑 또는 JSON 객체이면 이름으로 검증됩니다. `cls`의 인스턴스는 항상 재검증됩니다. 엄격 모드는 현재 무시되며, 이는 이전에 네임드 튜플에 사용되던 `'call'` 코어 스키마의 동작과 일치합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[Any]` | 네임드 튜플 클래스이며, 인스턴스를 생성하고 인스턴스 확인을 수행하는 데 사용됩니다. | *필수* |
| `fields` | `list[NamedTupleField]` | 네임드 튜플에 사용할 필드이며, 순서대로 지정합니다. | *필수* |
| `cls_name` | `str \| None` | 오류 loc 등에 사용할 이름이며, 제네릭에 유용합니다(기본값: `cls.__name__`). | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4092-L4145)

## `arguments_parameter` {#pydantic_core.core_schema.arguments_parameter}

```python
arguments_parameter(
    name: str,
    schema: CoreSchema,
    *,
    mode: Literal['positional_only', 'positional_or_keyword', 'keyword_only'] | None = None,
    alias: str | list[str | int] | list[list[str | int]] | None = None,
) -> ArgumentsParameter
```

인수 매개변수와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

param = core_schema.arguments_parameter(
    name='a', schema=core_schema.str_schema(), mode='positional_only'
)
schema = core_schema.arguments_schema([param])
v = SchemaValidator(schema)
assert v.validate_python(('hello',)) == (('hello',), {})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 인수 매개변수에 사용할 이름입니다. | *필수* |
| `schema` | `CoreSchema` | 인수 매개변수에 사용할 스키마입니다. | *필수* |
| `mode` | `Literal['positional_only', 'positional_or_keyword', 'keyword_only'] \| None` | 인수 매개변수에 사용할 모드입니다. | `None` |
| `alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 인수 매개변수에 사용할 별칭입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4155-L4182)

## `arguments_schema` {#pydantic_core.core_schema.arguments_schema}

```python
arguments_schema(
    arguments: list[ArgumentsParameter],
    *,
    validate_by_name: bool | None = None,
    validate_by_alias: bool | None = None,
    var_args_schema: CoreSchema | None = None,
    var_kwargs_mode: VarKwargsMode | None = None,
    var_kwargs_schema: CoreSchema | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ArgumentsSchema
```

인수 스키마와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

param_a = core_schema.arguments_parameter(
    name='a', schema=core_schema.str_schema(), mode='positional_only'
)
param_b = core_schema.arguments_parameter(
    name='b', schema=core_schema.bool_schema(), mode='positional_only'
)
schema = core_schema.arguments_schema([param_a, param_b])
v = SchemaValidator(schema)
assert v.validate_python(('hello', True)) == (('hello', True), {})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `arguments` | `list[ArgumentsParameter]` | 인수 스키마에 사용할 인수입니다. | *필수* |
| `validate_by_name` | `bool \| None` | 매개변수 이름으로 채울지 여부이며, 기본값은 `False`입니다. | `None` |
| `validate_by_alias` | `bool \| None` | 매개변수 별칭으로 채울지 여부이며, 기본값은 `True`입니다. | `None` |
| `var_args_schema` | `CoreSchema \| None` | 인수 스키마에 사용할 가변 위치 인수 스키마입니다. | `None` |
| `var_kwargs_mode` | `VarKwargsMode \| None` | 가변 키워드 인수에 사용할 검증 모드입니다. `'uniform'`이면 키워드 인수의 모든 값이 `var_kwargs_schema` 스키마에 대해 검증됩니다. `'unpacked-typed-dict'`이면 `var_kwargs_schema` 인수가 [`typed_dict_schema`](#pydantic_core.core_schema.typed_dict_schema)여야 합니다. | `None` |
| `var_kwargs_schema` | `CoreSchema \| None` | 인수 스키마에 사용할 가변 키워드 인수 스키마입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4201-L4254)

## `arguments_v3_parameter` {#pydantic_core.core_schema.arguments_v3_parameter}

```python
arguments_v3_parameter(
    name: str,
    schema: CoreSchema,
    *,
    mode: Literal['positional_only', 'positional_or_keyword', 'keyword_only', 'var_args', 'var_kwargs_uniform', 'var_kwargs_unpacked_typed_dict'] | None = None,
    alias: str | list[str | int] | list[list[str | int]] | None = None,
) -> ArgumentsV3Parameter
```

인수 매개변수와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

param = core_schema.arguments_v3_parameter(
    name='a', schema=core_schema.str_schema(), mode='positional_only'
)
schema = core_schema.arguments_v3_schema([param])
v = SchemaValidator(schema)
assert v.validate_python({'a': 'hello'}) == (('hello',), {})
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 인수 매개변수에 사용할 이름입니다. | *필수* |
| `schema` | `CoreSchema` | 인수 매개변수에 사용할 스키마입니다. | *필수* |
| `mode` | `Literal['positional_only', 'positional_or_keyword', 'keyword_only', 'var_args', 'var_kwargs_uniform', 'var_kwargs_unpacked_typed_dict'] \| None` | 인수 매개변수에 사용할 모드입니다. | `None` |
| `alias` | `str \| list[str \| int] \| list[list[str \| int]] \| None` | 인수 매개변수에 사용할 별칭입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4271-L4306)

## `arguments_v3_schema` {#pydantic_core.core_schema.arguments_v3_schema}

```python
arguments_v3_schema(
    arguments: list[ArgumentsV3Parameter],
    *,
    validate_by_name: bool | None = None,
    validate_by_alias: bool | None = None,
    extra_behavior: Literal['forbid', 'ignore'] | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> ArgumentsV3Schema
```

인수 스키마와 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

param_a = core_schema.arguments_v3_parameter(
    name='a', schema=core_schema.str_schema(), mode='positional_only'
)
param_b = core_schema.arguments_v3_parameter(
    name='kwargs', schema=core_schema.bool_schema(), mode='var_kwargs_uniform'
)
schema = core_schema.arguments_v3_schema([param_a, param_b])
v = SchemaValidator(schema)
assert v.validate_python({'a': 'hi', 'kwargs': {'b': True}}) == (('hi',), {'b': True})
```

이 스키마는 현재 다른 Pydantic 구성 요소에서 사용되지 않습니다. V3에서는 `'call'` 스키마의 기본 인수 스키마가 될 가능성이 높습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `arguments` | `list[ArgumentsV3Parameter]` | 인수 스키마에 사용할 인수입니다. | *필수* |
| `validate_by_name` | `bool \| None` | 매개변수 이름으로 채울지 여부이며, 기본값은 `False`입니다. | `None` |
| `validate_by_alias` | `bool \| None` | 매개변수 별칭으로 채울지 여부이며, 기본값은 `True`입니다. | `None` |
| `extra_behavior` | `Literal['forbid', 'ignore'] \| None` | 사용할 추가 데이터 동작입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4320-L4368)

## `call_schema` {#pydantic_core.core_schema.call_schema}

```python
call_schema(
    arguments: CoreSchema,
    function: Callable[..., Any],
    *,
    function_name: str | None = None,
    return_schema: CoreSchema | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> CallSchema
```

인수 스키마와 일치시킨 다음 함수를 호출하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

param_a = core_schema.arguments_parameter(
    name='a', schema=core_schema.str_schema(), mode='positional_only'
)
param_b = core_schema.arguments_parameter(
    name='b', schema=core_schema.bool_schema(), mode='positional_only'
)
args_schema = core_schema.arguments_schema([param_a, param_b])

schema = core_schema.call_schema(
    arguments=args_schema,
    function=lambda a, b: a + str(not b),
    return_schema=core_schema.str_schema(),
)
v = SchemaValidator(schema)
assert v.validate_python(('hello', True)) == 'helloFalse'
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `arguments` | `CoreSchema` | 인수 스키마에 사용할 인수입니다. | *필수* |
| `function` | `Callable[..., Any]` | 호출 스키마에 사용할 함수입니다. | *필수* |
| `function_name` | `str \| None` | 호출 스키마에 사용할 함수 이름이며, 제공되지 않으면 `function.__name__`이 사용됩니다. | `None` |
| `return_schema` | `CoreSchema \| None` | 호출 스키마에 사용할 반환 스키마입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4382-L4433)

## `custom_error_schema` {#pydantic_core.core_schema.custom_error_schema}

```python
custom_error_schema(
    schema: CoreSchema,
    custom_error_type: str,
    *,
    custom_error_message: str | None = None,
    custom_error_context: dict[str, Any] | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> CustomErrorSchema
```

사용자 정의 오류 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.custom_error_schema(
    schema=core_schema.int_schema(),
    custom_error_type='MyError',
    custom_error_message='Error msg',
)
v = SchemaValidator(schema)
v.validate_python(1)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 사용자 정의 오류 스키마에 사용할 스키마입니다. | *필수* |
| `custom_error_type` | `str` | 사용자 정의 오류 스키마에 사용할 사용자 정의 오류 타입입니다. | *필수* |
| `custom_error_message` | `str \| None` | 사용자 정의 오류 스키마에 사용할 사용자 정의 오류 메시지입니다. | `None` |
| `custom_error_context` | `dict[str, Any] \| None` | 사용자 정의 오류 스키마에 사용할 사용자 정의 오류 컨텍스트입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4447-L4490)

## `json_schema` {#pydantic_core.core_schema.json_schema}

```python
json_schema(
    schema: CoreSchema | None = None,
    *,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> JsonSchema
```

JSON 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

dict_schema = core_schema.model_fields_schema(
    {
        'field_a': core_schema.model_field(core_schema.str_schema()),
        'field_b': core_schema.model_field(core_schema.bool_schema()),
    },
)

class MyModel:
    __slots__ = (
        '__dict__',
        '__pydantic_extra__',
        '__pydantic_fields_set__',
        '__pydantic_private__',
    )
    field_a: str
    field_b: bool

json_schema = core_schema.json_schema(schema=dict_schema)
schema = core_schema.model_schema(cls=MyModel, schema=json_schema)
v = SchemaValidator(schema)
m = v.validate_python('{"field_a": "hello", "field_b": true}')
assert isinstance(m, MyModel)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema \| None` | JSON 스키마에 사용할 스키마입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4501-L4544)

## `url_schema` {#pydantic_core.core_schema.url_schema}

```python
url_schema(
    *,
    max_length: int | None = None,
    allowed_schemes: list[str] | None = None,
    host_required: bool | None = None,
    default_host: str | None = None,
    default_port: int | None = None,
    default_path: str | None = None,
    preserve_empty_path: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> UrlSchema
```

URL 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.url_schema()
v = SchemaValidator(schema)
print(v.validate_python('https://example.com'))
#> https://example.com/
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `max_length` | `int \| None` | URL의 최대 길이입니다. | `None` |
| `allowed_schemes` | `list[str] \| None` | 허용되는 URL 스킴입니다. | `None` |
| `host_required` | `bool \| None` | URL에 호스트가 있어야 하는지 여부입니다. | `None` |
| `default_host` | `str \| None` | URL에 호스트가 없는 경우 사용할 기본 호스트입니다. | `None` |
| `default_port` | `int \| None` | URL에 포트가 없는 경우 사용할 기본 포트입니다. | `None` |
| `default_path` | `str \| None` | URL에 경로가 없는 경우 사용할 기본 경로입니다. | `None` |
| `preserve_empty_path` | `bool \| None` | 빈 경로를 유지할지, 아니면 '/'로 변환할지 여부이며, 기본값은 False입니다. | `None` |
| `strict` | `bool \| None` | 엄격한 URL 파싱을 사용할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4561-L4613)

## `multi_host_url_schema` {#pydantic_core.core_schema.multi_host_url_schema}

```python
multi_host_url_schema(
    *,
    max_length: int | None = None,
    allowed_schemes: list[str] | None = None,
    host_required: bool | None = None,
    default_host: str | None = None,
    default_port: int | None = None,
    default_path: str | None = None,
    preserve_empty_path: bool | None = None,
    strict: bool | None = None,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> MultiHostUrlSchema
```

여러 호스트가 있을 수 있는 URL 값과 일치하는 스키마를 반환합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.multi_host_url_schema()
v = SchemaValidator(schema)
print(v.validate_python('redis://localhost,0.0.0.0,127.0.0.1'))
#> redis://localhost,0.0.0.0,127.0.0.1
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `max_length` | `int \| None` | URL의 최대 길이입니다. | `None` |
| `allowed_schemes` | `list[str] \| None` | 허용되는 URL 스킴입니다. | `None` |
| `host_required` | `bool \| None` | URL에 호스트가 있어야 하는지 여부입니다. | `None` |
| `default_host` | `str \| None` | URL에 호스트가 없는 경우 사용할 기본 호스트입니다. | `None` |
| `default_port` | `int \| None` | URL에 포트가 없는 경우 사용할 기본 포트입니다. | `None` |
| `default_path` | `str \| None` | URL에 경로가 없는 경우 사용할 기본 경로입니다. | `None` |
| `preserve_empty_path` | `bool \| None` | 빈 경로를 유지할지, 아니면 '/'로 변환할지 여부이며, 기본값은 False입니다. | `None` |
| `strict` | `bool \| None` | 엄격한 URL 파싱을 사용할지 여부입니다. | `None` |
| `ref` | `str \| None` | 스키마의 선택적 고유 식별자이며, 다른 곳에서 스키마를 참조하는 데 사용됩니다. | `None` |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4630-L4682)

## `definitions_schema` {#pydantic_core.core_schema.definitions_schema}

```python
definitions_schema(
    schema: CoreSchema,
    definitions: list[CoreSchema],
) -> DefinitionsSchema
```

내부 스키마와, 내부 스키마 안에서 사용할 수 있는 정의 리스트를 모두 포함하는 스키마를 만듭니다.

```py
from pydantic_core import SchemaValidator, core_schema

schema = core_schema.definitions_schema(
    core_schema.list_schema(core_schema.definition_reference_schema('foobar')),
    [core_schema.int_schema(ref='foobar')],
)
v = SchemaValidator(schema)
assert v.validate_python([1, 2, '3']) == [1, 2, 3]
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 내부 스키마입니다. | *필수* |
| `definitions` | `list[CoreSchema]` | 내부 스키마 안에서 참조할 수 있는 정의의 리스트입니다. | *필수* |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4693-L4713)

## `definition_reference_schema` {#pydantic_core.core_schema.definition_reference_schema}

```python
definition_reference_schema(
    schema_ref: str,
    ref: str | None = None,
    metadata: dict[str, Any] | None = None,
    serialization: SerSchema | None = None,
) -> DefinitionReferenceSchema
```

"정의(definitions)"에 저장된 스키마를 가리키는 스키마를 반환합니다. 중첩된 재귀 모델에 유용하며, 검증기를 메인 스키마와 분리하여 정의하려는 경우에도 유용합니다. 예:

```py
from pydantic_core import SchemaValidator, core_schema

schema_definition = core_schema.definition_reference_schema('list-schema')
schema = core_schema.definitions_schema(
    schema=schema_definition,
    definitions=[
        core_schema.list_schema(items_schema=schema_definition, ref='list-schema'),
    ],
)
v = SchemaValidator(schema)
assert v.validate_python([()]) == [[]]
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema_ref` | `str` | 정의 참조 스키마에 사용할 스키마 참조입니다. | *필수* |
| `metadata` | `dict[str, Any] \| None` | 스키마에 포함하고 싶은 그 밖의 정보이며, pydantic-core에서는 사용하지 않습니다. | `None` |
| `serialization` | `SerSchema \| None` | 사용자 정의 직렬화 스키마입니다. | `None` |

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L4724-L4755)

## `iter_union_choices` {#pydantic_core.core_schema.iter_union_choices}

```python
iter_union_choices(union_schema: UnionSchema) -> Generator[CoreSchema]
```

`'union'` 스키마의 선택지를 순회합니다.

소스 코드: [`pydantic-core/python/pydantic_core/core_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic-core/python/pydantic_core/core_schema.py#L5017-L5023)
