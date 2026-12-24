<!-- 원문: https://docs.pydantic.dev/2.14/api/base_model/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# BaseModel

Pydantic 모델은 `BaseModel`을 상속하고 필드를 어노테이션이 있는 어트리뷰트로 정의하는 클래스입니다.

<a id="pydantic.main.BaseModel"></a>

## `pydantic.BaseModel` {#pydantic.BaseModel}

!!! abstract "사용법 문서"
    [모델](../concepts/models.md)

Pydantic 모델을 만들기 위한 기반 클래스입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `__class_vars__` | `set[str]` | 모델에 정의된 클래스 변수의 이름입니다. |
| `__private_attributes__` | `Dict[str, ModelPrivateAttr]` | 모델의 비공개 어트리뷰트에 관한 메타데이터입니다. |
| `__signature__` | `Signature` | 모델의 합성된 `__init__` [`Signature`](../../python/library/inspect.md#inspect.Signature)입니다. |
| `__pydantic_complete__` | `bool` | 모델 구성이 완료되었는지, 아니면 아직 정의되지 않은 필드가 있는지 여부입니다. |
| `__pydantic_core_schema__` | `CoreSchema` | 모델의 코어 스키마입니다. |
| `__pydantic_custom_init__` | `bool` | 모델에 사용자 정의 `__init__` 함수가 있는지 여부입니다. |
| `__pydantic_decorators__` | `_decorators.DecoratorInfos` | 모델에 정의된 데코레이터를 담은 메타데이터입니다. Pydantic V1의 `Model.__validators__`와 `Model.__root_validators__`를 대체합니다. |
| `__pydantic_generic_metadata__` | `_generics.PydanticGenericMetadata` | 제네릭 Pydantic 모델에 관한 메타데이터를 담은 딕셔너리입니다. `origin`과 `args` 항목은 [제네릭 별칭](../../python/builtins/stdtypes.md#types-genericalias)의 [`__origin__`](../../python/builtins/stdtypes.md#genericalias.__origin__)과 [`__args__`](../../python/builtins/stdtypes.md#genericalias.__args__) 어트리뷰트에 대응하고, `parameter` 항목은 제네릭 클래스의 `__parameter__` 어트리뷰트에 대응합니다. |
| `__pydantic_parent_namespace__` | `Dict[str, Any] \| None` | 모델의 부모 네임스페이스로, 모델을 자동으로 다시 빌드할 때 사용됩니다. |
| `__pydantic_post_init__` | `None \| Literal['model_post_init']` | 정의되어 있는 경우, 모델의 post-init 메서드 이름입니다. |
| `__pydantic_root_model__` | `bool` | 모델이 [`RootModel`](root_model.md#pydantic.root_model.RootModel)인지 여부입니다. |
| `__pydantic_serializer__` | `SchemaSerializer` | 모델의 인스턴스를 덤프하는 데 사용되는 `pydantic-core`의 `SchemaSerializer`입니다. |
| `__pydantic_validator__` | `SchemaValidator \| PluggableSchemaValidator` | 모델의 인스턴스를 검증하는 데 사용되는 `pydantic-core`의 `SchemaValidator`입니다. |
| `__pydantic_fields__` | `Dict[str, FieldInfo]` | 필드 이름과 그에 대응하는 [`FieldInfo`](fields.md#pydantic.fields.FieldInfo) 객체의 딕셔너리입니다. |
| `__pydantic_computed_fields__` | `Dict[str, ComputedFieldInfo]` | 계산 필드 이름과 그에 대응하는 [`ComputedFieldInfo`](fields.md#pydantic.fields.ComputedFieldInfo) 객체의 딕셔너리입니다. |
| `__pydantic_extra__` | `Dict[str, Any] \| None` | [`extra`](config.md#pydantic.config.ConfigDict.extra)가 `'allow'`로 설정된 경우 추가 값을 담는 딕셔너리입니다. |
| `__pydantic_fields_set__` | `set[str]` | 인스턴스 생성 시 명시적으로 설정된 필드의 이름입니다. |
| `__pydantic_private__` | `Dict[str, Any] \| None` | 모델 인스턴스에 설정된 비공개 어트리뷰트의 값입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L136-L1765)

<a id="pydantic.main.BaseModel.__init__"></a>

<a id="pydantic.BaseModel.__init__"></a>

### `__init__`

```python
__init__(**data: Any)
```

입력 데이터를 검증하여 유효한 모델을 만들 수 없으면 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 발생합니다.

`self`를 필드 이름으로 사용할 수 있도록 `self`는 명시적으로 위치 전용입니다.

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L270-L287)

<a id="pydantic.main.BaseModel.model_config"></a>

### `model_config` {#pydantic.BaseModel.model_config}

`class-attribute`

```python
model_config: ConfigDict = ConfigDict()
```

모델의 구성으로, [`ConfigDict`](config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

<a id="pydantic.main.BaseModel.model_fields"></a>

### `model_fields` {#pydantic.BaseModel.model_fields}

`classmethod`

```python
model_fields() -> Dict[str, FieldInfo]
```

필드 이름과 해당 [`FieldInfo`](fields.md#pydantic.fields.FieldInfo) 인스턴스의 매핑입니다.

!!! warning
    모델 인스턴스에서 이 어트리뷰트에 접근하는 것은 사용 중단되었으며 Pydantic V3에서는 동작하지 않습니다. 대신 모델 클래스에서 이 어트리뷰트에 접근해야 합니다.

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L292-L301)

<a id="pydantic.main.BaseModel.model_computed_fields"></a>

### `model_computed_fields` {#pydantic.BaseModel.model_computed_fields}

`classmethod`

```python
model_computed_fields() -> Dict[str, ComputedFieldInfo]
```

계산 필드 이름과 해당 [`ComputedFieldInfo`](fields.md#pydantic.fields.ComputedFieldInfo) 인스턴스의 매핑입니다.

!!! warning
    모델 인스턴스에서 이 어트리뷰트에 접근하는 것은 사용 중단되었으며 Pydantic V3에서는 동작하지 않습니다. 대신 모델 클래스에서 이 어트리뷰트에 접근해야 합니다.

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L303-L312)

<a id="pydantic.main.BaseModel.__pydantic_core_schema__"></a>

<a id="pydantic.BaseModel.__pydantic_core_schema__"></a>

### `__pydantic_core_schema__`

`class-attribute`

```python
__pydantic_core_schema__: CoreSchema
```

모델의 코어 스키마입니다.

<a id="pydantic.main.BaseModel.model_extra"></a>

### `model_extra` {#pydantic.BaseModel.model_extra}

`property`

```python
model_extra: Dict[str, Any] | None
```

검증 중에 설정된 추가 필드를 가져옵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, Any] \| None` | 추가 필드의 딕셔너리이며, `config.extra`가 `"allow"`로 설정되지 않은 경우 `None`입니다. |

<a id="pydantic.main.BaseModel.model_fields_set"></a>

### `model_fields_set` {#pydantic.BaseModel.model_fields_set}

`property`

```python
model_fields_set: set[str]
```

이 모델 인스턴스에 명시적으로 설정된 필드의 집합을 반환합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `set[str]` | 설정된 필드, 즉 기본값으로 채워지지 않은 필드를 나타내는 문자열의 집합입니다. |

<a id="pydantic.main.BaseModel.model_construct"></a>

### `model_construct` {#pydantic.BaseModel.model_construct}

`classmethod`

```python
model_construct(_fields_set: set[str] | None = None, **values: Any) -> Self
```

검증된 데이터로 `Model` 클래스의 새 인스턴스를 만듭니다.

신뢰할 수 있거나 미리 검증된 데이터로 `__dict__`와 `__pydantic_fields_set__`을 설정하여 새 모델을 만듭니다. 기본값은 반영되지만 그 밖의 검증은 수행되지 않습니다.

!!! note
    `model_construct()`는 일반적으로 제공된 모델의 `model_config.extra` 설정을 따릅니다. 즉 `model_config.extra == 'allow'`이면 전달된 모든 추가 값이 모델 인스턴스의 `__dict__`와 `__pydantic_extra__` 필드에 추가됩니다. `model_config.extra == 'ignore'`(기본값)이면 전달된 모든 추가 값이 무시됩니다. `model_construct()` 호출에서는 검증이 수행되지 않으므로, `model_config.extra == 'forbid'`여도 추가 값이 전달되었을 때 오류가 발생하지 않고 그 값은 무시됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `_fields_set` | `set[str] \| None` | 인스턴스 생성 시 원래 명시적으로 설정된 필드 이름의 집합입니다. 제공되면 [`model_fields_set`](#pydantic.BaseModel.model_fields_set) 어트리뷰트에 그대로 사용됩니다. 그렇지 않으면 `values` 인수의 필드 이름이 사용됩니다. | `None` |
| `values` | `Any` | 신뢰할 수 있거나 미리 검증된 데이터 딕셔너리입니다. | `{}` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 검증된 데이터를 가진 `Model` 클래스의 새 인스턴스입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L333-L408)

<a id="pydantic.main.BaseModel.model_copy"></a>

### `model_copy` {#pydantic.BaseModel.model_copy}

```python
model_copy(
    *,
    update: Mapping[str, Any] | None = None,
    deep: bool = False,
) -> Self
```

!!! abstract "사용법 문서"
    [`model_copy`](../concepts/models.md#model-copy)

모델의 사본을 반환합니다.

!!! note
    내부 인스턴스의 [`__dict__`](../../python/reference/datamodel.md#object.__dict__) 어트리뷰트가 복사됩니다. 모델 필드 외에 다른 것(예: [캐시된 프로퍼티](../../python/library/functools.md#functools.cached_property)의 값)을 여기에 저장하면 예기치 않은 부작용이 생길 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `update` | `Mapping[str, Any] \| None` | 복사된 모델을 업데이트할 값의 매핑입니다. 업데이트는 재귀적으로 적용되지 *않으며*, 업데이트된 값에 대해서는 검증이 수행되지 않습니다. 알려진 필드만 업데이트됩니다(알 수 없는 키가 전달되고 모델의 [`extra`](config.md#pydantic.config.ConfigDict.extra)가 `'allow'`로 설정되어 있으면 추가 데이터로 추가됩니다). | `None` |
| `deep` | `bool` | 모델의 [깊은 복사](../../python/library/copy.md#copy.deepcopy)를 수행할지 여부입니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 새 모델 인스턴스입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L410-L470)

<a id="pydantic.main.BaseModel.model_dump"></a>

### `model_dump` {#pydantic.BaseModel.model_dump}

```python
model_dump(
    *,
    mode: Literal['json', 'python'] | str = 'python',
    include: IncEx | None = None,
    exclude: IncEx | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    exclude_unset: bool = False,
    exclude_defaults: bool = False,
    exclude_none: bool = False,
    exclude_computed_fields: bool = False,
    round_trip: bool = False,
    warnings: bool | Literal['none', 'warn', 'error'] = True,
    fallback: Callable[[Any], Any] | None = None,
    serialize_as_any: bool = False,
    polymorphic_serialization: bool | None = None,
) -> Dict[str, Any]
```

!!! abstract "사용법 문서"
    [`model_dump`](../concepts/serialization.md#python-mode)

모델의 딕셔너리 표현을 생성하며, 포함하거나 제외할 필드를 선택적으로 지정할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `mode` | `Literal['json', 'python'] \| str` | `to_python`이 실행될 모드입니다. 모드가 'json'이면 출력에는 JSON으로 직렬화할 수 있는 타입만 포함됩니다. 모드가 'python'이면 출력에 JSON으로 직렬화할 수 없는 Python 객체가 포함될 수 있습니다. | `'python'` |
| `include` | `IncEx \| None` | 출력에 포함할 필드의 집합입니다. | `None` |
| `exclude` | `IncEx \| None` | 출력에서 제외할 필드의 집합입니다. | `None` |
| `context` | `Any \| None` | 직렬화기에 전달할 추가 컨텍스트입니다. | `None` |
| `by_alias` | `bool \| None` | 필드의 별칭이 정의되어 있는 경우 딕셔너리 키에 별칭을 사용할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 명시적으로 설정되지 않은 필드를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값으로 설정된 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 `None`인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. 왕복 변환(round-tripping)에 유용할 수 있지만, 일반적으로는 전용 `round_trip` 매개변수를 대신 사용하는 것이 권장됩니다. | `False` |
| `round_trip` | `bool` | True이면 덤프된 값은 Json[T] 같은 비멱등 타입의 입력으로 유효해야 합니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 직렬화 오류를 처리하는 방법입니다. False/"none"은 오류를 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수입니다. 제공되지 않으면 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, Any]` | 모델의 딕셔너리 표현입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L472-L536)

<a id="pydantic.main.BaseModel.model_dump_json"></a>

### `model_dump_json` {#pydantic.BaseModel.model_dump_json}

```python
model_dump_json(
    *,
    indent: int | None = None,
    ensure_ascii: bool = False,
    include: IncEx | None = None,
    exclude: IncEx | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    exclude_unset: bool = False,
    exclude_defaults: bool = False,
    exclude_none: bool = False,
    exclude_computed_fields: bool = False,
    round_trip: bool = False,
    warnings: bool | Literal['none', 'warn', 'error'] = True,
    fallback: Callable[[Any], Any] | None = None,
    serialize_as_any: bool = False,
    polymorphic_serialization: bool | None = None,
) -> str
```

!!! abstract "사용법 문서"
    [`model_dump_json`](../concepts/serialization.md#json-mode)

Pydantic의 `to_json` 메서드를 사용하여 모델의 JSON 표현을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `indent` | `int \| None` | JSON 출력에 사용할 들여쓰기입니다. None이 전달되면 출력은 압축된 형태가 됩니다. | `None` |
| `ensure_ascii` | `bool` | `True`이면 출력에서 입력의 모든 비ASCII 문자가 이스케이프됨이 보장됩니다. `False`(기본값)이면 이러한 문자는 있는 그대로 출력됩니다. | `False` |
| `include` | `IncEx \| None` | JSON 출력에 포함할 필드입니다. | `None` |
| `exclude` | `IncEx \| None` | JSON 출력에서 제외할 필드입니다. | `None` |
| `context` | `Any \| None` | 직렬화기에 전달할 추가 컨텍스트입니다. | `None` |
| `by_alias` | `bool \| None` | 필드 별칭을 사용하여 직렬화할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 명시적으로 설정되지 않은 필드를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값으로 설정된 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 `None`인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. 왕복 변환(round-tripping)에 유용할 수 있지만, 일반적으로는 전용 `round_trip` 매개변수를 대신 사용하는 것이 권장됩니다. | `False` |
| `round_trip` | `bool` | True이면 덤프된 값은 Json[T] 같은 비멱등 타입의 입력으로 유효해야 합니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 직렬화 오류를 처리하는 방법입니다. False/"none"은 오류를 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수입니다. 제공되지 않으면 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | 모델의 JSON 문자열 표현입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L538-L604)

<a id="pydantic.main.BaseModel.model_json_schema"></a>

### `model_json_schema` {#pydantic.BaseModel.model_json_schema}

`classmethod`

```python
model_json_schema(
    by_alias: bool | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema,
    mode: JsonSchemaMode = 'validation',
    *,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
) -> Dict[str, Any]
```

모델 클래스의 JSON 스키마를 생성합니다.

**매개변수:**

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    참조 템플릿입니다.

- **`union_format`** (`Literal['any_of', 'primitive_type_array']`) (기본값: `'any_of'`)

    유니온의 스키마를 하나로 결합할 때 사용할 형식입니다. 다음 중 하나일 수 있습니다.

    - `'any_of'`: [`anyOf`](https://json-schema.org/understanding-json-schema/reference/combining#anyOf)
    키워드를 사용하여 스키마를 결합합니다(기본값).
    - `'primitive_type_array'`: [`type`](https://json-schema.org/understanding-json-schema/reference/type)
    키워드를 조합의 각 타입을 담은 문자열 배열로 사용합니다. 스키마 중 하나라도 기본 타입(`string`, `boolean`,
    `null`, `integer` 또는 `number`)이 아니거나 제약 조건/메타데이터를 포함하면 `any_of`로 대체됩니다.

- **`schema_generator`** (`type[GenerateJsonSchema]`) (기본값: `GenerateJsonSchema`)

    JSON 스키마 생성에 사용되는 로직을 재정의하기 위한 것으로, 원하는 수정 사항을 담은 `GenerateJsonSchema`의 서브클래스입니다.

- **`mode`** (`JsonSchemaMode`) (기본값: `'validation'`)

    스키마를 생성할 모드입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Dict[str, Any]` | 주어진 모델 클래스의 JSON 스키마입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L606-L645)

<a id="pydantic.main.BaseModel.model_parametrized_name"></a>

### `model_parametrized_name` {#pydantic.BaseModel.model_parametrized_name}

`classmethod`

```python
model_parametrized_name(params: tuple[TypeForm[Any], ...]) -> str
```

제네릭 클래스를 매개변수화한 클래스의 이름을 계산합니다.

제네릭 BaseModel에 사용자 정의 이름 규칙을 적용하기 위해 이 메서드를 재정의할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `params` | `tuple[TypeForm[Any], ...]` | 클래스의 타입 튜플입니다. 타입 변수가 2개인 제네릭 클래스 `Model`과 구체적인 모델 `Model[str, int]`가 있을 때, `params`에는 값 `(str, int)`가 전달됩니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | `params`가 타입 변수로 `cls`에 전달된 새 클래스를 나타내는 문자열입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `TypeError` | 제네릭이 아닌 모델에 대해 구체적인 이름을 생성하려고 할 때 발생합니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L647-L672)

<a id="pydantic.main.BaseModel.model_post_init"></a>

### `model_post_init` {#pydantic.BaseModel.model_post_init}

```python
model_post_init(context: Any, /) -> None
```

`__init__`과 `model_construct` 이후에 추가 초기화를 수행하려면 이 메서드를 재정의하세요. 모델 전체가 초기화되어 있어야 하는 검증을 수행하려는 경우에 유용합니다.

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L674-L677)

<a id="pydantic.main.BaseModel.model_rebuild"></a>

### `model_rebuild` {#pydantic.BaseModel.model_rebuild}

`classmethod`

```python
model_rebuild(
    *,
    force: bool = False,
    raise_errors: bool = True,
    _parent_namespace_depth: int = 2,
    _types_namespace: MappingNamespace | None = None,
) -> bool | None
```

모델의 pydantic-core 스키마를 다시 빌드하려고 시도합니다.

스키마를 처음 빌드하려고 할 때 해석할 수 없었던 ForwardRef가 어노테이션 중에 있고 자동 재빌드가 실패한 경우에 필요할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `force` | `bool` | 모델 스키마의 재빌드를 강제할지 여부이며, 기본값은 `False`입니다. | `False` |
| `raise_errors` | `bool` | 오류를 발생시킬지 여부이며, 기본값은 `True`입니다. | `True` |
| `_parent_namespace_depth` | `int` | 부모 네임스페이스의 깊이 수준이며, 기본값은 2입니다. | `2` |
| `_types_namespace` | `MappingNamespace \| None` | 타입 네임스페이스이며, 기본값은 `None`입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool \| None` | 스키마가 이미 "완전"하여 재빌드가 필요하지 않았으면 `None`을 반환합니다. |
| `bool \| None` | 재빌드가 *필요했으면*, 재빌드에 성공한 경우 `True`를, 그렇지 않으면 `False`를 반환합니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L679-L746)

<a id="pydantic.main.BaseModel.model_validate"></a>

### `model_validate` {#pydantic.BaseModel.model_validate}

`classmethod`

```python
model_validate(
    obj: Any,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    from_attributes: bool | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Self
```

pydantic 모델 인스턴스를 검증합니다.

검증에 실패하면 그 결과로 발생한 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 거부된 위치와 값을 보고합니다. [Logfire](../integrations/logfire.md)는 프로덕션 디버깅을 위해 전체 검증 입력과 주변 트레이스 컨텍스트를 보존할 수 있습니다([검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요).

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `obj` | `Any` | 검증할 객체입니다. | *필수* |
| `strict` | `bool \| None` | 타입을 엄격하게 강제할지 여부입니다. | `None` |
| `extra` | `ExtraValues \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요. | `None` |
| `from_attributes` | `bool \| None` | 객체의 어트리뷰트에서 데이터를 추출할지 여부입니다. | `None` |
| `context` | `Any \| None` | 검증기에 전달할 추가 컨텍스트입니다. | `None` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 객체를 검증할 수 없는 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 검증된 모델 인스턴스입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L748-L800)

<a id="pydantic.main.BaseModel.model_validate_json"></a>

### `model_validate_json` {#pydantic.BaseModel.model_validate_json}

`classmethod`

```python
model_validate_json(
    json_data: str | bytes | bytearray,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Self
```

!!! abstract "사용법 문서"
    [JSON 파싱](../concepts/json.md#json-parsing)

주어진 JSON 데이터를 Pydantic 모델에 대해 검증합니다.

여기서 발생하는 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)는 거부된 위치와 값을 보고하지만, 전체 원본 문서를 보존하지 않을 수 있습니다. [Logfire](../integrations/logfire.md)로 검증을 기록하면 전체 JSON 입력이 오류와 함께 보관됩니다. [검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `json_data` | `str \| bytes \| bytearray` | 검증할 JSON 데이터입니다. | *필수* |
| `strict` | `bool \| None` | 타입을 엄격하게 강제할지 여부입니다. | `None` |
| `extra` | `ExtraValues \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요. | `None` |
| `context` | `Any \| None` | 검증기에 전달할 추가 변수입니다. | `None` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 검증된 Pydantic 모델입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | `json_data`가 JSON 문자열이 아니거나 객체를 검증할 수 없는 경우입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L802-L849)

<a id="pydantic.main.BaseModel.model_validate_strings"></a>

### `model_validate_strings` {#pydantic.BaseModel.model_validate_strings}

`classmethod`

```python
model_validate_strings(
    obj: Any,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Self
```

문자열 데이터를 가진 주어진 객체를 Pydantic 모델에 대해 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `obj` | `Any` | 검증할 문자열 데이터를 담은 객체입니다. | *필수* |
| `strict` | `bool \| None` | 타입을 엄격하게 강제할지 여부입니다. | `None` |
| `extra` | `ExtraValues \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요. | `None` |
| `context` | `Any \| None` | 검증기에 전달할 추가 변수입니다. | `None` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 검증된 Pydantic 모델입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L851-L887)

<a id="pydantic.main.create_model"></a>

## `pydantic.create_model` {#pydantic.create_model}

```python
create_model(
    model_name: str,
    /,
    *,
    __config__: ConfigDict | None = None,
    __doc__: str | None = None,
    __base__: None = None,
    __module__: str = __name__,
    __validators__: dict[str, Callable[..., Any]] | None = None,
    __namespace__: dict[str, Any] | None = None,
    __cls_kwargs__: dict[str, Any] | None = None,
    __qualname__: str | None = None,
    **field_definitions: TypeForm[Any] | tuple[TypeForm[Any], Any],
) -> type[BaseModel]
create_model(
    model_name: str,
    /,
    *,
    __config__: ConfigDict | None = None,
    __doc__: str | None = None,
    __base__: type[ModelT] | tuple[type[ModelT], ...],
    __module__: str = __name__,
    __validators__: dict[str, Callable[..., Any]] | None = None,
    __namespace__: dict[str, Any] | None = None,
    __cls_kwargs__: dict[str, Any] | None = None,
    __qualname__: str | None = None,
    **field_definitions: TypeForm[Any] | tuple[TypeForm[Any], Any],
) -> type[ModelT]
create_model(
    model_name: str,
    /,
    *,
    __config__: ConfigDict | None = None,
    __doc__: str | None = None,
    __base__: type[ModelT] | tuple[type[ModelT], ...] | None = None,
    __module__: str | None = None,
    __validators__: dict[str, Callable[..., Any]] | None = None,
    __namespace__: dict[str, Any] | None = None,
    __cls_kwargs__: dict[str, Any] | None = None,
    __qualname__: str | None = None,
    **field_definitions: TypeForm[Any] | tuple[TypeForm[Any], Any],
) -> type[ModelT]
```

!!! abstract "사용법 문서"
    [동적 모델 생성](../concepts/models.md#dynamic-model-creation)

새 Pydantic 모델을 동적으로 만들어 반환합니다. 즉 `create_model()`은 [`BaseModel`](#pydantic.BaseModel)의 서브클래스를 동적으로 만듭니다.

!!! warning
    문자열 참조를 평가해야 하는 경우, 이 함수는 필드 어노테이션에 포함된 임의의 코드를 실행할 수 있습니다.

    자세한 내용은 [어노테이션 인트로스펙션의 보안 영향](https://docs.python.org/3/library/annotationlib.html#annotationlib-security)을 참고하세요.

**매개변수:**

- **`model_name`** (`str`)

    새로 만들어지는 모델의 이름입니다.

- **`__config__`** (`ConfigDict | None`) (기본값: `None`)

    새 모델의 구성입니다.

- **`__doc__`** (`str | None`) (기본값: `None`)

    새 모델의 docstring입니다.

- **`__base__`** (`type[ModelT] | tuple[type[ModelT], ...] | None`) (기본값: `None`)

    새 모델의 기반 클래스(하나 또는 여러 개)입니다.

- **`__module__`** (`str | None`) (기본값: `None`)

    모델이 속한 모듈의 이름입니다. `None`이면 `sys._getframe(1)`에서 값을 가져옵니다.

- **`__validators__`** (`dict[str, Callable[..., Any]] | None`) (기본값: `None`)

    필드를 검증하는 메서드의 딕셔너리입니다. 키는 모델에 추가할 검증 메서드의 이름이고, 값은 검증 메서드 자체입니다. 함수형 검증기에 대한 자세한 내용은 [여기](../concepts/validators.md#field-validators)에서 읽을 수 있습니다.

    !!! version "버전 v2.14에서 변경"
        이제는 검증기로 제한되지 않는 `__namespace__` 인수를 사용하는 것이 권장됩니다. `__validators__`는 v3에서 사용 중단될 예정입니다.

- **`__namespace__`** (`dict[str, Any] | None`) (기본값: `None`)

    [검증기](../concepts/validators.md), 메서드, [계산 필드](fields.md#pydantic.fields.computed_field)처럼 새 모델의 클래스 네임스페이스에 추가할 어트리뷰트의 딕셔너리입니다. 여기의 키는 `__validators__`의 키보다 우선하며, 필드 이름이나 전용 인수가 있는 어트리뷰트(`__annotations__`, `__module__`, `__qualname__`, `__doc__`, `model_config`)와 충돌해서는 안 됩니다.

    !!! version "버전 v2.14에서 추가"
        이 인수는 v3에서 사용 중단될 예정인 `__validators__`를 대체합니다.

- **`__cls_kwargs__`** (`dict[str, Any] | None`) (기본값: `None`)

    `metaclass`처럼 클래스 생성에 사용할 키워드 인수의 딕셔너리입니다.

- **`__qualname__`** (`str | None`) (기본값: `None`)

    새로 만들어지는 모델의 정규화된 이름(qualified name)입니다.

- **`**field_definitions`** (`TypeForm[Any] | tuple[TypeForm[Any], Any]`) (기본값: `{}`)

    새 모델의 필드 정의입니다. 다음 중 하나입니다.

    - 필드의 타입 어노테이션을 나타내는 단일 요소.
    - 첫 번째 요소가 타입이고 두 번째 요소가 할당된 값(기본값 또는 [`Field()`](fields.md#pydantic.fields.Field) 함수)인
      2-튜플.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `type[ModelT]` | 새 [모델](#pydantic.BaseModel)입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticUserError` | `__base__`와 `__config__`가 모두 전달되었거나, `__namespace__`의 키가 필드 이름 또는 전용 인수가 있는 어트리뷰트와 충돌하는 경우입니다. |

소스 코드: [`pydantic/main.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/main.py#L1814-L1944)
