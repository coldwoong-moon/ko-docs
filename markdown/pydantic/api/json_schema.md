<!-- 원문: https://docs.pydantic.dev/2.14/api/json_schema/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# JSON 스키마

<a id="pydantic.json_schema"></a>

!!! abstract "사용법 문서"
    [JSON 스키마](../concepts/json_schema.md)

`json_schema` 모듈은 [JSON 스키마](https://json-schema.org/)가 생성되는 방식을 사용자 정의할 수 있게 하는 클래스와 함수를 담고 있습니다.

일반적으로 이 모듈을 직접 사용할 필요는 없습니다. 대신 [`BaseModel.model_json_schema`](base_model.md#pydantic.BaseModel.model_json_schema)와 [`TypeAdapter.json_schema`](type_adapter.md#pydantic.type_adapter.TypeAdapter.json_schema)를 사용할 수 있습니다.

## `CoreSchemaOrFieldType` {#pydantic.json_schema.CoreSchemaOrFieldType}

`module-attribute`

```python
CoreSchemaOrFieldType = Literal[core_schema.CoreSchemaType, core_schema.CoreSchemaFieldType]
```

정의된 스키마 타입의 타입 별칭으로, `core_schema.CoreSchemaType`과 `core_schema.CoreSchemaFieldType`의 유니온을 나타냅니다.

## `JsonSchemaValue` {#pydantic.json_schema.JsonSchemaValue}

`module-attribute`

```python
JsonSchemaValue = dict[str, Any]
```

JSON 스키마 값의 타입 별칭입니다. 문자열 키와 임의의 JSON 값으로 이루어진 딕셔너리입니다.

## `JsonSchemaMode` {#pydantic.json_schema.JsonSchemaMode}

`module-attribute`

```python
JsonSchemaMode = Literal['validation', 'serialization']
```

JSON 스키마의 모드를 나타내는 타입 별칭으로, 'validation' 또는 'serialization'입니다.

일부 타입의 경우 검증의 입력이 직렬화의 출력과 다릅니다. 예를 들어 계산 필드는 직렬화할 때만 존재하며 검증할 때는 제공하지 않아야 합니다. 이 플래그를 사용하면 검증 입력에 필요한 JSON 스키마를 원하는지, 아니면 직렬화 출력과 일치하는 JSON 스키마를 원하는지 나타낼 수 있습니다.

## `JsonSchemaWarningKind` {#pydantic.json_schema.JsonSchemaWarningKind}

`module-attribute`

```python
JsonSchemaWarningKind = Literal['skipped-choice', 'non-serializable-default', 'skipped-discriminator']
```

JSON 스키마 생성 중에 내보낼 수 있는 경고의 종류를 나타내는 타입 별칭입니다.

자세한 내용은 [`GenerateJsonSchema.render_warning_message`](#pydantic.json_schema.GenerateJsonSchema.render_warning_message)를 참고하세요.

## `NoDefault` {#pydantic.json_schema.NoDefault}

`module-attribute`

```python
NoDefault = object()
```

기본값이 있는 코어 스키마의 JSON 스키마를 생성할 때 기본값을 사용하지 않아야 함을 나타내는 센티널 값입니다.

## `DEFAULT_REF_TEMPLATE` {#pydantic.json_schema.DEFAULT_REF_TEMPLATE}

`module-attribute`

```python
DEFAULT_REF_TEMPLATE = '#/$defs/{model}'
```

참조 이름을 생성하는 데 사용되는 기본 형식 문자열입니다.

## `PydanticJsonSchemaWarning` {#pydantic.json_schema.PydanticJsonSchemaWarning}

기반 클래스: `UserWarning`

이 클래스는 JSON 스키마 생성 중에 만들어진 경고를 내보내는 데 사용됩니다. 자세한 내용은 [`GenerateJsonSchema.emit_warning`](#pydantic.json_schema.GenerateJsonSchema.emit_warning)과 [`GenerateJsonSchema.render_warning_message`](#pydantic.json_schema.GenerateJsonSchema.render_warning_message) 메서드를 참고하세요. 이 메서드들을 재정의하여 경고 동작을 제어할 수 있습니다.

## `GenerateJsonSchema` {#pydantic.json_schema.GenerateJsonSchema}

```python
GenerateJsonSchema(
    by_alias: bool | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
)
```

!!! abstract "사용법 문서"
    [JSON 스키마 생성 과정 사용자 정의하기](../concepts/json_schema.md#customizing-the-json-schema-generation-process)

JSON 스키마를 생성하는 클래스입니다.

이 클래스는 구성된 매개변수를 기반으로 JSON 스키마를 생성합니다. 기본 스키마 방언은 [https://json-schema.org/draft/2020-12/schema](https://json-schema.org/draft/2020-12/schema)입니다. 이 클래스는 `by_alias`를 사용하여 이름이 여러 개인 필드의 처리 방법을 구성하고, `ref_template`을 사용하여 참조 이름의 형식을 지정합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `schema_dialect` |  | 스키마를 생성하는 데 사용되는 JSON 스키마 방언입니다. 방언에 대한 자세한 내용은 JSON 스키마 문서의 [방언 선언하기](https://json-schema.org/understanding-json-schema/reference/schema.html#id4)를 참고하세요. |
| `ignored_warning_kinds` | `set[JsonSchemaWarningKind]` | 스키마를 생성할 때 무시할 경고입니다. 인수 `kind`가 `ignored_warning_kinds`에 있으면 `self.render_warning_message`는 아무 일도 하지 않습니다. 서브클래스에서 이 값을 수정하여 어떤 경고를 내보낼지 쉽게 제어할 수 있습니다. |
| `by_alias` |  | 스키마를 생성할 때 필드 별칭을 사용할지 여부입니다. |
| `ref_template` |  | 참조 이름을 생성할 때 사용되는 형식 문자열입니다. |
| `core_to_json_refs` | `dict[CoreModeRef, JsonRef]` | 코어 참조에서 JSON 참조로의 매핑입니다. |
| `core_to_defs_refs` | `dict[CoreModeRef, DefsRef]` | 코어 참조에서 정의 참조로의 매핑입니다. |
| `defs_to_core_refs` | `dict[DefsRef, CoreModeRef]` | 정의 참조에서 코어 참조로의 매핑입니다. |
| `json_to_defs_refs` | `dict[JsonRef, DefsRef]` | JSON 참조에서 정의 참조로의 매핑입니다. |
| `definitions` | `dict[DefsRef, JsonSchemaValue]` | 스키마의 정의입니다. |

**매개변수:**

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    참조 이름을 생성할 때 사용할 형식 문자열입니다.

- **`union_format`** (`Literal['any_of', 'primitive_type_array']`) (기본값: `'any_of'`)

    유니온의 스키마를 하나로 결합할 때 사용할 형식입니다. 다음 중 하나일 수 있습니다.

    - `'any_of'`: [`anyOf`](https://json-schema.org/understanding-json-schema/reference/combining#anyOf)
      키워드를 사용하여 스키마를 결합합니다(기본값).
    - `'primitive_type_array'`: [`type`](https://json-schema.org/understanding-json-schema/reference/type)
      키워드를 조합의 각 타입을 담은 문자열 배열로 사용합니다. 스키마 중 하나라도 기본 타입(`string`, `boolean`,
      `null`, `integer` 또는 `number`)이 아니거나 제약 조건/메타데이터를 포함하면 `any_of`로 대체됩니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaError` | 스키마를 생성한 후 클래스의 인스턴스를 실수로 재사용한 경우입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L274-L316)

### `ValidationsMapping` {#pydantic.json_schema.GenerateJsonSchema.ValidationsMapping}

이 클래스는 core_schema 어트리뷰트 이름과 그에 대응하는 JSON 스키마 어트리뷰트 이름의 매핑만 담고 있습니다. 필요할 가능성은 낮다고 생각하지만, 원칙적으로는 GenerateJsonSchema의 서브클래스에서 (GenerateJsonSchema.ValidationsMapping을 상속하여) 이 클래스를 재정의해 매핑을 변경할 수 있습니다.

### `build_schema_type_to_method` {#pydantic.json_schema.GenerateJsonSchema.build_schema_type_to_method}

```python
build_schema_type_to_method(
) -> dict[CoreSchemaOrFieldType, Callable[[CoreSchemaOrField], JsonSchemaValue]]
```

필드를 JSON 스키마 생성 메서드에 매핑하는 딕셔너리를 만듭니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[CoreSchemaOrFieldType, Callable[[CoreSchemaOrField], JsonSchemaValue]]` | `CoreSchemaOrFieldType`과 핸들러 메서드의 매핑을 담은 딕셔너리입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `TypeError` | 주어진 pydantic 코어 스키마 타입의 JSON 스키마를 생성하는 메서드가 정의되지 않은 경우입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L329-L353)

### `generate_definitions` {#pydantic.json_schema.GenerateJsonSchema.generate_definitions}

```python
generate_definitions(
    inputs: Sequence[tuple[JsonSchemaKeyT, JsonSchemaMode, core_schema.CoreSchema]],
) -> tuple[dict[tuple[JsonSchemaKeyT, JsonSchemaMode], JsonSchemaValue], dict[DefsRef, JsonSchemaValue]]
```

코어 스키마 리스트에서 JSON 스키마 정의를 생성하고, 생성된 정의를 입력 키와 정의 참조를 연결하는 매핑과 짝지어 반환합니다.

**매개변수:**

- **`inputs`** (`Sequence[tuple[JsonSchemaKeyT, JsonSchemaMode, core_schema.CoreSchema]]`)

    튜플의 시퀀스이며, 각 튜플은 다음과 같습니다.

    - 첫 번째 요소는 JSON 스키마 키 타입입니다.
    - 두 번째 요소는 JSON 모드로, 'validation' 또는 'serialization'입니다.
    - 세 번째 요소는 코어 스키마입니다.

**반환값:**

- `tuple[dict[tuple[JsonSchemaKeyT, JsonSchemaMode], JsonSchemaValue], dict[DefsRef, JsonSchemaValue]]`

    다음으로 이루어진 튜플입니다.

    - 첫 번째 요소는 키가 JSON 스키마 키 타입과 JSON 모드의 튜플이고, 값이 그 입력 쌍에 대응하는
        JSON 스키마인 딕셔너리입니다. (이 스키마에는 두 번째로 반환되는 요소에 정의된 정의를 가리키는
        JsonRef 참조가 있을 수 있습니다.)
    - 두 번째 요소는 키가 첫 번째로 반환되는 요소의 JSON 스키마에 대한 정의 참조이고,
        값이 실제 JSON 스키마 정의인 딕셔너리입니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticUserError` | JSON 스키마 생성기가 이미 JSON 스키마를 생성하는 데 사용된 경우 발생합니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L355-L402)

### `generate` {#pydantic.json_schema.GenerateJsonSchema.generate}

```python
generate(
    schema: CoreSchema,
    mode: JsonSchemaMode = 'validation',
) -> JsonSchemaValue
```

지정된 모드에서 지정된 스키마의 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | Pydantic 모델입니다. | *필수* |
| `mode` | `JsonSchemaMode` | 스키마를 생성할 모드입니다. 기본값은 'validation'입니다. | `'validation'` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 지정된 스키마를 나타내는 JSON 스키마입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticUserError` | JSON 스키마 생성기가 이미 JSON 스키마를 생성하는 데 사용된 경우입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L404-L451)

### `generate_inner` {#pydantic.json_schema.GenerateJsonSchema.generate_inner}

```python
generate_inner(schema: CoreSchemaOrField) -> JsonSchemaValue
```

주어진 코어 스키마의 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchemaOrField` | 주어진 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

TODO: 여기의 중첩 함수 정의는 좋지 않은 방식으로 보이며, 향후 PR에서 풀어내고 싶습니다. JSON 스키마 생성의 호출 스택을 조금 줄일 수 있다면 좋을 것이고, 여기에 그럴 여지가 있다고 생각합니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L453-L592)

### `sort` {#pydantic.json_schema.GenerateJsonSchema.sort}

```python
sort(value: JsonSchemaValue, parent_key: str | None = None) -> JsonSchemaValue
```

JSON 스키마의 정렬을 사용자 정의하려면 이 메서드를 재정의하세요(예: 전혀 정렬하지 않기, 모든 키를 무조건 정렬하기 등).

기본적으로 JSON 스키마의 키를 알파벳순으로 정렬하되, 필드 정의 순서를 유지하기 위해 'properties'와 'default' 키는 건너뜁니다. 이 정렬은 재귀적이므로 중첩된 딕셔너리도 모두 정렬합니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L594-L606)

### `invalid_schema` {#pydantic.json_schema.GenerateJsonSchema.invalid_schema}

```python
invalid_schema(schema: core_schema.InvalidSchema) -> JsonSchemaValue
```

자리표시자이며 호출되어서는 안 됩니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L626-L629)

### `any_schema` {#pydantic.json_schema.GenerateJsonSchema.any_schema}

```python
any_schema(schema: core_schema.AnySchema) -> JsonSchemaValue
```

모든 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.AnySchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L631-L640)

### `none_schema` {#pydantic.json_schema.GenerateJsonSchema.none_schema}

```python
none_schema(schema: core_schema.NoneSchema) -> JsonSchemaValue
```

`None`과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.NoneSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L642-L651)

### `bool_schema` {#pydantic.json_schema.GenerateJsonSchema.bool_schema}

```python
bool_schema(schema: core_schema.BoolSchema) -> JsonSchemaValue
```

bool 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.BoolSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L653-L662)

### `int_schema` {#pydantic.json_schema.GenerateJsonSchema.int_schema}

```python
int_schema(schema: core_schema.IntSchema) -> JsonSchemaValue
```

int 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.IntSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L664-L676)

### `float_schema` {#pydantic.json_schema.GenerateJsonSchema.float_schema}

```python
float_schema(schema: core_schema.FloatSchema) -> JsonSchemaValue
```

float 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.FloatSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L678-L690)

### `fraction_schema` {#pydantic.json_schema.GenerateJsonSchema.fraction_schema}

```python
fraction_schema(schema: core_schema.FractionSchema) -> JsonSchemaValue
```

fraction 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.FractionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L692-L721)

### `decimal_schema` {#pydantic.json_schema.GenerateJsonSchema.decimal_schema}

```python
decimal_schema(schema: core_schema.DecimalSchema) -> JsonSchemaValue
```

decimal 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DecimalSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L723-L757)

### `get_decimal_pattern` {#pydantic.json_schema.GenerateJsonSchema.get_decimal_pattern}

```python
get_decimal_pattern(schema: core_schema.DecimalSchema) -> str | None
```

decimal의 문자열 표현에 적용할 정규식 패턴을 가져옵니다.

기본적으로 패턴은 적용되지 않습니다(`None`이 반환됩니다). 서브클래스에서 이 메서드를 재정의하여 사용자 정의 패턴을 반환하거나, [`build_decimal_pattern()`](#pydantic.json_schema.GenerateJsonSchema.build_decimal_pattern)을 사용하여 `max_digits`와 `decimal_places` 제약 조건을 반영하는 패턴을 얻을 수 있습니다.

```python
from pydantic.json_schema import GenerateJsonSchema

class MyGenerateJsonSchema(GenerateJsonSchema):
    def get_decimal_pattern(self, schema):
        return self.build_decimal_pattern(schema)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DecimalSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | 정규식 패턴이며, 패턴을 적용하지 않아야 하는 경우 `None`입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L759-L780)

### `build_decimal_pattern` {#pydantic.json_schema.GenerateJsonSchema.build_decimal_pattern}

```python
build_decimal_pattern(schema: core_schema.DecimalSchema) -> str
```

decimal의 문자열 표현에 대한 정규식 패턴을 만듭니다.

이 패턴은 `max_digits` 및 `decimal_places` 제약 조건과 현재 모드를 고려합니다.

- `'validation'` 모드에서 패턴은 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 생성자가 이해하는 문자열 구문을
  허용합니다. `max_digits`와 `decimal_places` 제약 조건은 지수가 *없는* 문자열에만 반영됩니다.
  지수를 사용하는 문자열은 구문상 유효하기만 하면 허용되는데,
  이 경우 제약 조건을 정규식으로 표현할 수 없기 때문입니다.
- `'serialization'` 모드에서 패턴은 제약 조건을 충족하는 decimal에 대해 pydantic이 만드는 문자열
  (즉 `str(decimal)`로 만든 문자열)을 정확히 나타내며,
  과학적 표기법을 사용하는 문자열(예: `'1E-7'`, `'1.5E+3'`)도 포함합니다.

두 모드 모두에서 소수부의 뒤쪽 0은 계산에 포함되지 않으며(예: `decimal_places=1`일 때 `'1.10'`이 허용됩니다), 이는 검증 동작과 일치합니다. (코어 스키마 또는 구성에서) `allow_inf_nan`이 활성화되어 있으면 무한대와 NaN의 문자열 표현도 허용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DecimalSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 정규식 패턴입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L782-L814)

### `str_schema` {#pydantic.json_schema.GenerateJsonSchema.str_schema}

```python
str_schema(schema: core_schema.StringSchema) -> JsonSchemaValue
```

문자열 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.StringSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L816-L834)

### `bytes_schema` {#pydantic.json_schema.GenerateJsonSchema.bytes_schema}

```python
bytes_schema(schema: core_schema.BytesSchema) -> JsonSchemaValue
```

바이트 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.BytesSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L836-L847)

### `date_schema` {#pydantic.json_schema.GenerateJsonSchema.date_schema}

```python
date_schema(schema: core_schema.DateSchema) -> JsonSchemaValue
```

date 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DateSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L849-L858)

### `time_schema` {#pydantic.json_schema.GenerateJsonSchema.time_schema}

```python
time_schema(schema: core_schema.TimeSchema) -> JsonSchemaValue
```

time 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TimeSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L860-L869)

### `datetime_schema` {#pydantic.json_schema.GenerateJsonSchema.datetime_schema}

```python
datetime_schema(schema: core_schema.DatetimeSchema) -> JsonSchemaValue
```

datetime 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DatetimeSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L871-L880)

### `timedelta_schema` {#pydantic.json_schema.GenerateJsonSchema.timedelta_schema}

```python
timedelta_schema(schema: core_schema.TimedeltaSchema) -> JsonSchemaValue
```

timedelta 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TimedeltaSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L882-L897)

### `literal_schema` {#pydantic.json_schema.GenerateJsonSchema.literal_schema}

```python
literal_schema(schema: core_schema.LiteralSchema) -> JsonSchemaValue
```

리터럴 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.LiteralSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L907-L937)

### `missing_sentinel_schema` {#pydantic.json_schema.GenerateJsonSchema.missing_sentinel_schema}

```python
missing_sentinel_schema(
    schema: core_schema.MissingSentinelSchema,
) -> JsonSchemaValue
```

`MISSING` 센티널 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.MissingSentinelSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L939-L951)

### `ellipsis_schema` {#pydantic.json_schema.GenerateJsonSchema.ellipsis_schema}

```python
ellipsis_schema(schema: core_schema.EllipsisSchema) -> JsonSchemaValue
```

값이 [`Ellipsis`](../../python/builtins/constants.md#Ellipsis) 리터럴인지 확인하는 코어 스키마의 JSON 스키마 생성을 처리합니다.

서브클래스에서 재정의하지 않으면 오류가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.EllipsisSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L953-L964)

### `enum_schema` {#pydantic.json_schema.GenerateJsonSchema.enum_schema}

```python
enum_schema(schema: core_schema.EnumSchema) -> JsonSchemaValue
```

Enum 값과 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.EnumSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L966-L1000)

### `is_instance_schema` {#pydantic.json_schema.GenerateJsonSchema.is_instance_schema}

```python
is_instance_schema(schema: core_schema.IsInstanceSchema) -> JsonSchemaValue
```

값이 클래스의 인스턴스인지 확인하는 코어 스키마의 JSON 스키마 생성을 처리합니다.

서브클래스에서 재정의하지 않으면 오류가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.IsInstanceSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1002-L1013)

### `is_subclass_schema` {#pydantic.json_schema.GenerateJsonSchema.is_subclass_schema}

```python
is_subclass_schema(schema: core_schema.IsSubclassSchema) -> JsonSchemaValue
```

값이 클래스의 서브클래스인지 확인하는 코어 스키마의 JSON 스키마 생성을 처리합니다.

v1과의 하위 호환성을 위해 오류를 발생시키지 않지만, 재정의하여 이를 변경할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.IsSubclassSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1015-L1027)

### `callable_schema` {#pydantic.json_schema.GenerateJsonSchema.callable_schema}

```python
callable_schema(schema: core_schema.CallableSchema) -> JsonSchemaValue
```

콜러블 값과 일치하는 JSON 스키마를 생성합니다.

서브클래스에서 재정의하지 않으면 오류가 발생합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.CallableSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1029-L1040)

### `list_schema` {#pydantic.json_schema.GenerateJsonSchema.list_schema}

```python
list_schema(schema: core_schema.ListSchema) -> JsonSchemaValue
```

list 스키마와 일치하는 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ListSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1042-L1054)

### `deque_schema` {#pydantic.json_schema.GenerateJsonSchema.deque_schema}

```python
deque_schema(schema: core_schema.DequeSchema) -> JsonSchemaValue
```

deque 스키마와 일치하는 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DequeSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1056-L1068)

### `tuple_positional_schema` {#pydantic.json_schema.GenerateJsonSchema.tuple_positional_schema}

```python
tuple_positional_schema(schema: core_schema.TupleSchema) -> JsonSchemaValue
```

`tuple_schema`로 대체되었습니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1070-L1079)

### `tuple_variable_schema` {#pydantic.json_schema.GenerateJsonSchema.tuple_variable_schema}

```python
tuple_variable_schema(schema: core_schema.TupleSchema) -> JsonSchemaValue
```

`tuple_schema`로 대체되었습니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1081-L1090)

### `tuple_schema` {#pydantic.json_schema.GenerateJsonSchema.tuple_schema}

```python
tuple_schema(schema: core_schema.TupleSchema) -> JsonSchemaValue
```

`tuple[int, str, bool]` 또는 `tuple[int, ...]` 같은 튜플 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TupleSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1092-L1125)

### `set_schema` {#pydantic.json_schema.GenerateJsonSchema.set_schema}

```python
set_schema(schema: core_schema.SetSchema) -> JsonSchemaValue
```

set 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.SetSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1127-L1136)

### `frozenset_schema` {#pydantic.json_schema.GenerateJsonSchema.frozenset_schema}

```python
frozenset_schema(schema: core_schema.FrozenSetSchema) -> JsonSchemaValue
```

frozenset 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.FrozenSetSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1138-L1147)

### `generator_schema` {#pydantic.json_schema.GenerateJsonSchema.generator_schema}

```python
generator_schema(schema: core_schema.GeneratorSchema) -> JsonSchemaValue
```

제공된 GeneratorSchema를 나타내는 JSON 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.GeneratorSchema` | 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1155-L1167)

### `dict_schema` {#pydantic.json_schema.GenerateJsonSchema.dict_schema}

```python
dict_schema(schema: core_schema.DictSchema) -> JsonSchemaValue
```

dict 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DictSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1169-L1178)

### `frozendict_schema` {#pydantic.json_schema.GenerateJsonSchema.frozendict_schema}

```python
frozendict_schema(schema: core_schema.FrozenDictSchema) -> JsonSchemaValue
```

frozendict 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.FrozenDictSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1180-L1189)

### `ordered_dict_schema` {#pydantic.json_schema.GenerateJsonSchema.ordered_dict_schema}

```python
ordered_dict_schema(schema: core_schema.OrderedDictSchema) -> JsonSchemaValue
```

`OrderedDict` 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.OrderedDictSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1191-L1200)

### `counter_schema` {#pydantic.json_schema.GenerateJsonSchema.counter_schema}

```python
counter_schema(schema: core_schema.CounterSchema) -> JsonSchemaValue
```

`Counter` 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.CounterSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1202-L1211)

### `function_before_schema` {#pydantic.json_schema.GenerateJsonSchema.function_before_schema}

```python
function_before_schema(
    schema: core_schema.BeforeValidatorFunctionSchema,
) -> JsonSchemaValue
```

function-before 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.BeforeValidatorFunctionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1259-L1271)

### `function_after_schema` {#pydantic.json_schema.GenerateJsonSchema.function_after_schema}

```python
function_after_schema(
    schema: core_schema.AfterValidatorFunctionSchema,
) -> JsonSchemaValue
```

function-after 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.AfterValidatorFunctionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1273-L1282)

### `function_plain_schema` {#pydantic.json_schema.GenerateJsonSchema.function_plain_schema}

```python
function_plain_schema(
    schema: core_schema.PlainValidatorFunctionSchema,
) -> JsonSchemaValue
```

function-plain 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.PlainValidatorFunctionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1284-L1298)

### `function_wrap_schema` {#pydantic.json_schema.GenerateJsonSchema.function_wrap_schema}

```python
function_wrap_schema(
    schema: core_schema.WrapValidatorFunctionSchema,
) -> JsonSchemaValue
```

function-wrap 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.WrapValidatorFunctionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1300-L1312)

### `default_schema` {#pydantic.json_schema.GenerateJsonSchema.default_schema}

```python
default_schema(schema: core_schema.WithDefaultSchema) -> JsonSchemaValue
```

기본값이 있는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.WithDefaultSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1314-L1375)

### `get_default_value` {#pydantic.json_schema.GenerateJsonSchema.get_default_value}

```python
get_default_value(schema: core_schema.WithDefaultSchema) -> Any
```

기본값이 있는 코어 스키마의 JSON 스키마를 생성할 때 사용할 기본값을 가져옵니다.

기본 구현은 정적으로 정의된 기본값을 사용합니다. 기본값 팩토리를 활용하려면 이 메서드를 재정의할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.WithDefaultSchema` | `'with-default'` 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 사용할 기본값이며, 사용할 수 있는 기본값이 없으면 [`NoDefault`](#pydantic.json_schema.NoDefault)입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1377-L1390)

### `nullable_schema` {#pydantic.json_schema.GenerateJsonSchema.nullable_schema}

```python
nullable_schema(schema: core_schema.NullableSchema) -> JsonSchemaValue
```

null 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.NullableSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1392-L1407)

### `union_schema` {#pydantic.json_schema.GenerateJsonSchema.union_schema}

```python
union_schema(schema: core_schema.UnionSchema) -> JsonSchemaValue
```

주어진 스키마 중 하나와 일치하는 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.UnionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1409-L1429)

### `get_union_of_schemas` {#pydantic.json_schema.GenerateJsonSchema.get_union_of_schemas}

```python
get_union_of_schemas(schemas: list[JsonSchemaValue]) -> JsonSchemaValue
```

제공된 JSON 스키마들의 유니온에 대한 JSON 스키마 표현을 반환합니다.

결과는 구성된 `'union_format'`에 따라 달라집니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schemas` | `list[JsonSchemaValue]` | 유니온에 포함할 JSON 스키마의 리스트입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 스키마의 유니온을 나타내는 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1431-L1465)

### `tagged_union_schema` {#pydantic.json_schema.GenerateJsonSchema.tagged_union_schema}

```python
tagged_union_schema(schema: core_schema.TaggedUnionSchema) -> JsonSchemaValue
```

주어진 스키마 중 하나와 일치하는 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다. 이때 스키마에는 값을 검증하는 데 어느 스키마를 사용해야 하는지 나타내는 판별자 필드로 태그가 지정되어 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TaggedUnionSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1467-L1508)

### `chain_schema` {#pydantic.json_schema.GenerateJsonSchema.chain_schema}

```python
chain_schema(schema: core_schema.ChainSchema) -> JsonSchemaValue
```

core_schema.ChainSchema와 일치하는 JSON 스키마를 생성합니다.

검증용 스키마를 생성할 때는 체인의 첫 번째 단계에 대한 검증 JSON 스키마를 반환합니다. 직렬화의 경우 체인의 마지막 단계에 대한 직렬화 JSON 스키마를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ChainSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1555-L1568)

### `lax_or_strict_schema` {#pydantic.json_schema.GenerateJsonSchema.lax_or_strict_schema}

```python
lax_or_strict_schema(schema: core_schema.LaxOrStrictSchema) -> JsonSchemaValue
```

느슨한(lax) 스키마 또는 엄격한(strict) 스키마와 일치하는 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.LaxOrStrictSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1570-L1587)

### `json_or_python_schema` {#pydantic.json_schema.GenerateJsonSchema.json_or_python_schema}

```python
json_or_python_schema(schema: core_schema.JsonOrPythonSchema) -> JsonSchemaValue
```

JSON 스키마 또는 Python 스키마와 일치하는 값을 허용하는 스키마와 일치하는 JSON 스키마를 생성합니다.

Python 스키마 대신 JSON 스키마가 사용됩니다. Python 스키마를 사용하려면 이 메서드를 재정의해야 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.JsonOrPythonSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1589-L1602)

### `typed_dict_schema` {#pydantic.json_schema.GenerateJsonSchema.typed_dict_schema}

```python
typed_dict_schema(schema: core_schema.TypedDictSchema) -> JsonSchemaValue
```

TypedDict를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TypedDictSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1604-L1653)

### `typed_dict_field_schema` {#pydantic.json_schema.GenerateJsonSchema.typed_dict_field_schema}

```python
typed_dict_field_schema(schema: core_schema.TypedDictField) -> JsonSchemaValue
```

TypedDict 필드를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.TypedDictField` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1710-L1719)

### `dataclass_field_schema` {#pydantic.json_schema.GenerateJsonSchema.dataclass_field_schema}

```python
dataclass_field_schema(schema: core_schema.DataclassField) -> JsonSchemaValue
```

데이터클래스 필드를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DataclassField` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1721-L1730)

### `model_field_schema` {#pydantic.json_schema.GenerateJsonSchema.model_field_schema}

```python
model_field_schema(schema: core_schema.ModelField) -> JsonSchemaValue
```

모델 필드를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ModelField` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1732-L1741)

### `computed_field_schema` {#pydantic.json_schema.GenerateJsonSchema.computed_field_schema}

```python
computed_field_schema(schema: core_schema.ComputedField) -> JsonSchemaValue
```

계산 필드를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ComputedField` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1743-L1752)

### `model_schema` {#pydantic.json_schema.GenerateJsonSchema.model_schema}

```python
model_schema(schema: core_schema.ModelSchema) -> JsonSchemaValue
```

모델을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ModelSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1754-L1773)

### `resolve_ref_schema` {#pydantic.json_schema.GenerateJsonSchema.resolve_ref_schema}

```python
resolve_ref_schema(json_schema: JsonSchemaValue) -> JsonSchemaValue
```

JsonSchemaValue가 $ref 스키마이면 ref가 아닌 스키마로 해석합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `json_schema` | `JsonSchemaValue` | 해석할 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 해석된 스키마입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `RuntimeError` | 스키마 참조를 정의에서 찾을 수 없는 경우입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1858-L1876)

### `model_fields_schema` {#pydantic.json_schema.GenerateJsonSchema.model_fields_schema}

```python
model_fields_schema(schema: core_schema.ModelFieldsSchema) -> JsonSchemaValue
```

모델의 필드들을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ModelFieldsSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1878-L1899)

### `field_is_present` {#pydantic.json_schema.GenerateJsonSchema.field_is_present}

```python
field_is_present(field: CoreSchemaField) -> bool
```

생성된 JSON 스키마에 필드를 포함해야 하는지 여부입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `CoreSchemaField` | 필드 자체의 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 생성된 JSON 스키마에 필드를 포함해야 하면 `True`, 그렇지 않으면 `False`입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1901-L1917)

### `field_is_required` {#pydantic.json_schema.GenerateJsonSchema.field_is_required}

```python
field_is_required(
    field: core_schema.ModelField | core_schema.DataclassField | core_schema.TypedDictField,
    total: bool,
) -> bool
```

생성된 JSON 스키마에서 필드를 필수로 표시해야 하는지 여부입니다. (필드가 JSON 스키마에 없으면 이 값은 의미가 없습니다.)

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `field` | `core_schema.ModelField \| core_schema.DataclassField \| core_schema.TypedDictField` | 필드 자체의 스키마입니다. | *필수* |
| `total` | `bool` | `TypedDictField`에만 적용됩니다. 이 필드가 속한 `TypedDict`가 total인지 나타내며, total인 경우 `required=False`를 명시적으로 지정하지 않은 모든 필드가 필수입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 생성된 JSON 스키마에서 필드를 필수로 표시해야 하면 `True`, 그렇지 않으면 `False`입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1919-L1948)

### `dataclass_args_schema` {#pydantic.json_schema.GenerateJsonSchema.dataclass_args_schema}

```python
dataclass_args_schema(
    schema: core_schema.DataclassArgsSchema,
) -> JsonSchemaValue
```

데이터클래스의 생성자 인수를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DataclassArgsSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1950-L1966)

### `dataclass_schema` {#pydantic.json_schema.GenerateJsonSchema.dataclass_schema}

```python
dataclass_schema(schema: core_schema.DataclassSchema) -> JsonSchemaValue
```

데이터클래스를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DataclassSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1968-L1993)

### `named_tuple_field_schema` {#pydantic.json_schema.GenerateJsonSchema.named_tuple_field_schema}

```python
named_tuple_field_schema(schema: core_schema.NamedTupleField) -> JsonSchemaValue
```

네임드 튜플 필드를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.NamedTupleField` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L1995-L2004)

### `named_tuple_schema` {#pydantic.json_schema.GenerateJsonSchema.named_tuple_schema}

```python
named_tuple_schema(schema: core_schema.NamedTupleSchema) -> JsonSchemaValue
```

네임드 튜플을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.NamedTupleSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2006-L2042)

### `arguments_schema` {#pydantic.json_schema.GenerateJsonSchema.arguments_schema}

```python
arguments_schema(schema: core_schema.ArgumentsSchema) -> JsonSchemaValue
```

함수의 인수를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ArgumentsSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2044-L2078)

### `kw_arguments_schema` {#pydantic.json_schema.GenerateJsonSchema.kw_arguments_schema}

```python
kw_arguments_schema(
    arguments: list[core_schema.ArgumentsParameter],
    var_kwargs_schema: CoreSchema | None,
) -> JsonSchemaValue
```

함수의 키워드 인수를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `arguments` | `list[core_schema.ArgumentsParameter]` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2080-L2116)

### `p_arguments_schema` {#pydantic.json_schema.GenerateJsonSchema.p_arguments_schema}

```python
p_arguments_schema(
    arguments: list[core_schema.ArgumentsParameter],
    var_args_schema: CoreSchema | None,
) -> JsonSchemaValue
```

함수의 위치 인수를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `arguments` | `list[core_schema.ArgumentsParameter]` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2118-L2159)

### `get_argument_name` {#pydantic.json_schema.GenerateJsonSchema.get_argument_name}

```python
get_argument_name(
    argument: core_schema.ArgumentsParameter | core_schema.ArgumentsV3Parameter,
) -> str
```

인수의 이름을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `argument` | `core_schema.ArgumentsParameter \| core_schema.ArgumentsV3Parameter` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 인수의 이름입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2161-L2177)

### `arguments_v3_schema` {#pydantic.json_schema.GenerateJsonSchema.arguments_v3_schema}

```python
arguments_v3_schema(schema: core_schema.ArgumentsV3Schema) -> JsonSchemaValue
```

함수의 인수를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ArgumentsV3Schema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2179-L2216)

### `call_schema` {#pydantic.json_schema.GenerateJsonSchema.call_schema}

```python
call_schema(schema: core_schema.CallSchema) -> JsonSchemaValue
```

함수 호출을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.CallSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2218-L2227)

### `custom_error_schema` {#pydantic.json_schema.GenerateJsonSchema.custom_error_schema}

```python
custom_error_schema(schema: core_schema.CustomErrorSchema) -> JsonSchemaValue
```

사용자 정의 오류를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.CustomErrorSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2229-L2238)

### `json_schema` {#pydantic.json_schema.GenerateJsonSchema.json_schema}

```python
json_schema(schema: core_schema.JsonSchema) -> JsonSchemaValue
```

JSON 객체를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.JsonSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2240-L2255)

### `url_schema` {#pydantic.json_schema.GenerateJsonSchema.url_schema}

```python
url_schema(schema: core_schema.UrlSchema) -> JsonSchemaValue
```

URL을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.UrlSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2257-L2268)

### `multi_host_url_schema` {#pydantic.json_schema.GenerateJsonSchema.multi_host_url_schema}

```python
multi_host_url_schema(schema: core_schema.MultiHostUrlSchema) -> JsonSchemaValue
```

여러 호스트와 함께 사용할 수 있는 URL을 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.MultiHostUrlSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2270-L2282)

### `uuid_schema` {#pydantic.json_schema.GenerateJsonSchema.uuid_schema}

```python
uuid_schema(schema: core_schema.UuidSchema) -> JsonSchemaValue
```

UUID와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.UuidSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2284-L2293)

### `definitions_schema` {#pydantic.json_schema.GenerateJsonSchema.definitions_schema}

```python
definitions_schema(schema: core_schema.DefinitionsSchema) -> JsonSchemaValue
```

정의가 있는 JSON 객체를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DefinitionsSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2295-L2311)

### `definition_ref_schema` {#pydantic.json_schema.GenerateJsonSchema.definition_ref_schema}

```python
definition_ref_schema(
    schema: core_schema.DefinitionReferenceSchema,
) -> JsonSchemaValue
```

정의를 참조하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.DefinitionReferenceSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2313-L2324)

### `ser_schema` {#pydantic.json_schema.GenerateJsonSchema.ser_schema}

```python
ser_schema(
    schema: core_schema.SerSchema | core_schema.IncExSeqSerSchema | core_schema.IncExDictSerSchema,
) -> JsonSchemaValue | None
```

직렬화된 객체를 정의하는 스키마와 일치하는 JSON 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.SerSchema \| core_schema.IncExSeqSerSchema \| core_schema.IncExDictSerSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue \| None` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2326-L2349)

### `complex_schema` {#pydantic.json_schema.GenerateJsonSchema.complex_schema}

```python
complex_schema(schema: core_schema.ComplexSchema) -> JsonSchemaValue
```

복소수와 일치하는 JSON 스키마를 생성합니다.

JSON에는 복소수를 표현하는 표준 방법이 없습니다. 복소수는 숫자 타입이 아닙니다. 여기서는 Python이 정의한 규칙에 따라 복소수를 문자열로 표현합니다. 예를 들어 '1+2j'는 허용되는 복소수 문자열입니다. 자세한 내용은 [Python의 `complex` 문서](../../python/builtins/functions.md#complex)에서 찾을 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `core_schema.ComplexSchema` | 코어 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2351-L2365)

### `get_title_from_name` {#pydantic.json_schema.GenerateJsonSchema.get_title_from_name}

```python
get_title_from_name(name: str) -> str
```

이름에서 제목을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 제목을 가져올 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 제목입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2369-L2378)

### `field_title_should_be_set` {#pydantic.json_schema.GenerateJsonSchema.field_title_should_be_set}

```python
field_title_should_be_set(schema: CoreSchemaOrField) -> bool
```

주어진 스키마를 가진 필드가 필드 이름을 기반으로 제목을 설정해야 하면 참을 반환합니다.

직관적으로, 자체 제목을 제공하지 않는 스키마(예: int, float, str)에는 참을, 자체 제목을 제공하는 스키마(예: BaseModel 서브클래스)에는 거짓을 반환하고자 합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchemaOrField` | 확인할 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 필드에 제목을 설정해야 하면 `True`, 그렇지 않으면 `False`입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2380-L2415)

### `normalize_name` {#pydantic.json_schema.GenerateJsonSchema.normalize_name}

```python
normalize_name(name: str) -> str
```

딕셔너리의 키로 사용할 수 있도록 이름을 정규화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `name` | `str` | 정규화할 이름입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 정규화된 이름입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2417-L2426)

### `get_defs_ref` {#pydantic.json_schema.GenerateJsonSchema.get_defs_ref}

```python
get_defs_ref(core_mode_ref: CoreModeRef) -> DefsRef
```

코어 참조에서 정의 키가 생성되는 방식을 변경하려면 이 메서드를 재정의하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `core_mode_ref` | `CoreModeRef` | 코어 참조입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `DefsRef` | 정의 키입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2428-L2474)

### `get_cache_defs_ref_schema` {#pydantic.json_schema.GenerateJsonSchema.get_cache_defs_ref_schema}

```python
get_cache_defs_ref_schema(core_ref: CoreRef) -> tuple[DefsRef, JsonSchemaValue]
```

이 메서드는 get_defs_ref 메서드를 캐시 조회/저장 로직으로 감싸며, 만들어진 defs_ref와 올바른 정의를 참조할 JSON 스키마를 모두 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `core_ref` | `CoreRef` | 정의 참조를 가져올 코어 참조입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `tuple[DefsRef, JsonSchemaValue]` | 정의 참조와 이를 참조할 JSON 스키마의 튜플입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2476-L2502)

### `handle_ref_overrides` {#pydantic.json_schema.GenerateJsonSchema.handle_ref_overrides}

```python
handle_ref_overrides(json_schema: JsonSchemaValue) -> JsonSchemaValue
```

참조된 스키마와 중복되는 형제 키를 제거합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `json_schema` | `JsonSchemaValue` | 중복되는 형제 키를 제거할 스키마입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `JsonSchemaValue` | 중복되는 형제 키가 제거된 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2504-L2529)

### `encode_default` {#pydantic.json_schema.GenerateJsonSchema.encode_default}

```python
encode_default(dft: Any) -> Any
```

기본값을 JSON으로 직렬화할 수 있는 값으로 인코딩합니다.

생성된 JSON 스키마에서 필드의 기본값을 인코딩하는 데 사용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `dft` | `Any` | 인코딩할 기본값입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 인코딩된 기본값입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2542-L2570)

### `update_with_validations` {#pydantic.json_schema.GenerateJsonSchema.update_with_validations}

```python
update_with_validations(
    json_schema: JsonSchemaValue,
    core_schema: CoreSchema,
    mapping: dict[str, str],
) -> None
```

제공된 매핑을 사용하여 core_schema의 키를 JSON 스키마에 적합한 키로 변환하면서, core_schema에 지정된 해당 검증으로 json_schema를 업데이트합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `json_schema` | `JsonSchemaValue` | 업데이트할 JSON 스키마입니다. | *필수* |
| `core_schema` | `CoreSchema` | 검증을 가져올 코어 스키마입니다. | *필수* |
| `mapping` | `dict[str, str]` | core_schema 어트리뷰트 이름에서 대응하는 JSON 스키마 어트리뷰트 이름으로의 매핑입니다. | *필수* |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2572-L2585)

### `get_json_ref_counts` {#pydantic.json_schema.GenerateJsonSchema.get_json_ref_counts}

```python
get_json_ref_counts(json_schema: JsonSchemaValue) -> dict[JsonRef, int]
```

json_schema 안의 모든 위치에서 '$ref' 키에 대응하는 모든 값을 가져옵니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2631-L2665)

### `emit_warning` {#pydantic.json_schema.GenerateJsonSchema.emit_warning}

```python
emit_warning(kind: JsonSchemaWarningKind, detail: str) -> None
```

이 메서드는 `warning_message` 메서드의 처리에 따라 PydanticJsonSchemaWarning을 내보내기만 합니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2670-L2674)

### `render_warning_message` {#pydantic.json_schema.GenerateJsonSchema.render_warning_message}

```python
render_warning_message(kind: JsonSchemaWarningKind, detail: str) -> str | None
```

이 메서드는 원하는 대로 경고를 무시하고 경고 메시지의 형식을 지정하는 역할을 합니다.

GenerateJsonSchema의 서브클래스에서 `ignored_warning_kinds`의 값을 재정의하여 어떤 경고가 생성될지 수정할 수 있습니다. 더 많은 제어가 필요하면 이 메서드를 재정의할 수 있습니다. 경고를 내보내고 싶지 않은 상황에서는 None을 반환하면 됩니다.

**매개변수:**

- **`kind`** (`JsonSchemaWarningKind`)

    렌더링할 경고의 종류입니다. 다음 중 하나일 수 있습니다.

    - 'skipped-choice': 유효한 선택지가 없어 선택 필드를 건너뛰었습니다.
    - 'non-serializable-default': JSON으로 직렬화할 수 없어 기본값을 건너뛰었습니다.

- **`detail`** (`str`)

    경고에 대한 추가 세부 정보를 담은 문자열입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str \| None` | 형식이 지정된 경고 메시지이며, 경고를 내보내지 않아야 하는 경우 `None`입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2676-L2695)

## `WithJsonSchema` {#pydantic.json_schema.WithJsonSchema}

`dataclass`

```python
WithJsonSchema(
    json_schema: JsonSchemaValue | None,
    mode: Literal['validation', 'serialization'] | None = None,
)
```

!!! abstract "사용법 문서"
    [`WithJsonSchema` 어노테이션](../concepts/json_schema.md#withjsonschema-annotation)

타입의 JSON 스키마를 재정의하는 데 사용하는 어노테이션입니다.

기본적으로 JSON 스키마를 만들지 않는 타입(예: [`Callable`](../../python/library/collections.abc.md#collections.abc.Callable))에 JSON 스키마를 설정하려는 경우에 유용합니다.

`mode`를 설정하면 해당 스키마 생성 모드에만 적용되므로, 검증과 직렬화에 서로 다른 JSON 스키마를 설정할 수 있습니다.

!!! note
    `WithJsonSchema` 어노테이션을 [`Field()`](fields.md#pydantic.fields.Field) 함수와 함께 사용하면 재정의 동작은 위치에 따라 달라집니다.

    * [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터가 "최상위" 필드에 지정된 경우, `title`과 `description` 같은 `Field()`의 메타데이터 인수
      ([제약 조건](../concepts/fields.md#field-constraints) 제외)는 순서와 관계없이
      `WithJsonSchema` 위에 적용됩니다.

        ```python
        from typing import Annotated

        from pydantic import BaseModel, Field, WithJsonSchema

        class Model(BaseModel):
            field: Annotated[
                int,
                Field(title='My Field'),
                WithJsonSchema({'type': 'integer', 'extra': 'data'}),
            ]

        Model.model_json_schema()['properties']['field']
        #> {'type': 'integer', 'extra': 'data', 'title': 'My Field'}
        ```

    * [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터가 특정 내부 타입에 지정된 경우, `WithJsonSchema`는 무조건
      JSON 스키마를 재정의합니다.

        ```python
        from typing import Annotated

        from pydantic import BaseModel, Field, WithJsonSchema

        class Model(BaseModel):
            field: list[
                Annotated[
                    int,
                    Field(title='My Field'),
                    WithJsonSchema({'type': 'integer', 'extra': 'data'}),
                ]
            ]

        Model.model_json_schema()['properties']['field']
        #> {'items': {'extra': 'data', 'type': 'integer'}, 'title': 'Field', 'type': 'array'}
        ```

    [어노테이션 패턴](../concepts/fields.md#the-annotated-pattern)에 관한 문서도 참고하세요.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py)

## `Examples` {#pydantic.json_schema.Examples}

```python
Examples(
    examples: dict[str, Any],
    mode: Literal['validation', 'serialization'] | None = None,
)
Examples(
    examples: list[Any],
    mode: Literal['validation', 'serialization'] | None = None,
)
Examples(
    examples: dict[str, Any] | list[Any],
    mode: Literal['validation', 'serialization'] | None = None,
)
```

JSON 스키마에 예시를 추가합니다.

JSON 스키마에 이미 예시가 있으면 제공된 예시가 덧붙여집니다.

`mode`를 설정하면 해당 스키마 생성 모드에만 적용되므로, 검증과 직렬화에 서로 다른 예시를 추가할 수 있습니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L3092-L3102)

## `SkipJsonSchema` {#pydantic.json_schema.SkipJsonSchema}

`dataclass`

```python
SkipJsonSchema()
```

!!! abstract "사용법 문서"
    [`SkipJsonSchema` 어노테이션](../concepts/json_schema.md#skipjsonschema-annotation)

필드의 JSON 스키마 생성을 건너뛰려면 이것을 필드의 어노테이션으로 추가하세요.

!!! example "Example"
    ```python
    from pprint import pprint

    from pydantic import BaseModel
    from pydantic.json_schema import SkipJsonSchema

    class Model(BaseModel):
        a: int | None = None  # (1)!
        b: int | SkipJsonSchema[None] = None  # (2)!
        c: SkipJsonSchema[int | None] = None  # (3)!

    pprint(Model.model_json_schema())
    '''
    {
        'properties': {
            'a': {
                'anyOf': [
                    {'type': 'integer'},
                    {'type': 'null'}
                ],
                'default': None,
                'title': 'A'
            },
            'b': {
                'default': None,
                'title': 'B',
                'type': 'integer'
            }
        },
        'title': 'Model',
        'type': 'object'
    }
    '''
    ```

    1. 정수 타입과 null 타입이 모두 `a`의 스키마에 포함됩니다.
    2. `b`의 스키마에는 정수 타입만 포함됩니다.
    3. `c` 필드 전체가 스키마에서 생략됩니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py)

## `model_json_schema` {#pydantic.json_schema.model_json_schema}

```python
model_json_schema(
    cls: type[BaseModel] | type[PydanticDataclass],
    by_alias: bool | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
    schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema,
    mode: JsonSchemaMode = 'validation',
) -> dict[str, Any]
```

모델의 JSON 스키마를 생성하는 유틸리티 함수입니다.

**매개변수:**

- **`cls`** (`type[BaseModel] | type[PydanticDataclass]`)

    JSON 스키마를 생성할 모델 클래스입니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    JSON 스키마 참조를 생성하는 데 사용할 템플릿입니다.

- **`union_format`** (`Literal['any_of', 'primitive_type_array']`) (기본값: `'any_of'`)

    유니온의 스키마를 하나로 결합할 때 사용할 형식입니다. 다음 중 하나일 수 있습니다.

    - `'any_of'`: [`anyOf`](https://json-schema.org/understanding-json-schema/reference/combining#anyOf)
      키워드를 사용하여 스키마를 결합합니다(기본값).
    - `'primitive_type_array'`: [`type`](https://json-schema.org/understanding-json-schema/reference/type)
      키워드를 조합의 각 타입을 담은 문자열 배열로 사용합니다. 스키마 중 하나라도 기본 타입(`string`, `boolean`,
      `null`, `integer` 또는 `number`)이 아니거나 제약 조건/메타데이터를 포함하면 `any_of`로 대체됩니다.

- **`schema_generator`** (`type[GenerateJsonSchema]`) (기본값: `GenerateJsonSchema`)

    JSON 스키마를 생성하는 데 사용할 클래스입니다.

- **`mode`** (`JsonSchemaMode`) (기본값: `'validation'`)

    JSON 스키마를 생성하는 데 사용할 모드입니다. 다음 중 하나일 수 있습니다.

    - 'validation': 데이터 검증용 JSON 스키마를 생성합니다.
    - 'serialization': 데이터 직렬화용 JSON 스키마를 생성합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any]` | 생성된 JSON 스키마입니다. |

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2729-L2775)

## `models_json_schema` {#pydantic.json_schema.models_json_schema}

```python
models_json_schema(
    models: Sequence[tuple[type[BaseModel] | type[PydanticDataclass], JsonSchemaMode]],
    *,
    by_alias: bool | None = None,
    title: str | None = None,
    description: str | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
    schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema,
) -> tuple[dict[tuple[type[BaseModel] | type[PydanticDataclass], JsonSchemaMode], JsonSchemaValue], JsonSchemaValue]
```

여러 모델의 JSON 스키마를 생성하는 유틸리티 함수입니다.

**매개변수:**

- **`models`** (`Sequence[tuple[type[BaseModel] | type[PydanticDataclass], JsonSchemaMode]]`)

    (model, mode) 형식의 튜플 시퀀스입니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`title`** (`str | None`) (기본값: `None`)

    생성된 JSON 스키마의 제목입니다.

- **`description`** (`str | None`) (기본값: `None`)

    생성된 JSON 스키마의 설명입니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    JSON 스키마 참조를 생성하는 데 사용할 참조 템플릿입니다.

- **`union_format`** (`Literal['any_of', 'primitive_type_array']`) (기본값: `'any_of'`)

    유니온의 스키마를 하나로 결합할 때 사용할 형식입니다. 다음 중 하나일 수 있습니다.

    - `'any_of'`: [`anyOf`](https://json-schema.org/understanding-json-schema/reference/combining#anyOf)
      키워드를 사용하여 스키마를 결합합니다(기본값).
    - `'primitive_type_array'`: [`type`](https://json-schema.org/understanding-json-schema/reference/type)
      키워드를 조합의 각 타입을 담은 문자열 배열로 사용합니다. 스키마 중 하나라도 기본 타입(`string`, `boolean`,
      `null`, `integer` 또는 `number`)이 아니거나 제약 조건/메타데이터를 포함하면 `any_of`로 대체됩니다.

- **`schema_generator`** (`type[GenerateJsonSchema]`) (기본값: `GenerateJsonSchema`)

    JSON 스키마를 생성하는 데 사용할 스키마 생성기입니다.

**반환값:**

- `tuple[dict[tuple[type[BaseModel] | type[PydanticDataclass], JsonSchemaMode], JsonSchemaValue], JsonSchemaValue]`

    다음으로 이루어진 튜플입니다.

    - 첫 번째 요소는 키가 JSON 스키마 키 타입과 JSON 모드의 튜플이고, 값이 그 입력 쌍에 대응하는
        JSON 스키마인 딕셔너리입니다. (이 스키마에는 두 번째로 반환되는 요소에 정의된 정의를 가리키는
        JsonRef 참조가 있을 수 있습니다.)
    - 두 번째 요소는 첫 번째로 반환되는 요소에서 참조하는 모든 정의와 선택적인 title 및
            description 키를 담은 JSON 스키마입니다.

소스 코드: [`pydantic/json_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/json_schema.py#L2778-L2834)
