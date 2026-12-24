<!-- 원문: https://docs.pydantic.dev/2.14/api/pydantic_core/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# pydantic_core

<a id="pydantic_core"></a>

<a id="pydantic_core._pydantic_core.__version__"></a>

<a id="pydantic_core.__version__"></a>

## `__version__`

`module-attribute`

```python
__version__: str
```

<a id="pydantic_core._pydantic_core.SchemaValidator"></a>

## `SchemaValidator` {#pydantic_core.SchemaValidator}

```python
SchemaValidator(
    schema: CoreSchema,
    config: CoreConfig | None = None,
    _use_prebuilt: bool = True,
)
```

`SchemaValidator`는 `pydantic-core`의 Rust 검증 로직을 감싼 Python 래퍼입니다. 내부적으로 하나의 `CombinedValidator`를 소유하며, 이것이 다시 여러 `CombinedValidator`를 소유하여 전체 스키마 검증기를 구성할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 검증에 사용할 `CoreSchema`입니다. | *필수* |
| `config` | `CoreConfig \| None` | 검증을 구성하는 선택적 [`CoreConfig`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)입니다. | `None` |
| `_use_prebuilt` | `bool` | 미리 빌드된 검증기를 사용할지 여부입니다(재빌드 중에는 오래된 참조를 피하기 위해 False). | `True` |

<a id="pydantic_core._pydantic_core.SchemaValidator.title"></a>

### `title` {#pydantic_core.SchemaValidator.title}

`property`

```python
title: str
```

스키마의 제목으로, [`ValidationError.__str__()`](#pydantic_core.ValidationError)의 제목에 사용됩니다.

<a id="pydantic_core._pydantic_core.SchemaValidator.validate_python"></a>

### `validate_python` {#pydantic_core.SchemaValidator.validate_python}

```python
validate_python(
    input: Any,
    *,
    strict: bool | None = None,
    extra: ExtraBehavior | None = None,
    from_attributes: bool | None = None,
    context: Any | None = None,
    self_instance: Any | None = None,
    allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Any
```

Python 객체를 스키마에 대해 검증하고 검증된 객체를 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `Any` | 검증할 Python 객체입니다. | *필수* |
| `strict` | `bool \| None` | 객체를 엄격 모드에서 검증할지 여부입니다. `None`이면 [`CoreConfig.strict`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `extra` | `ExtraBehavior \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. `None`이면 [`CoreConfig.extra_fields_behavior`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `from_attributes` | `bool \| None` | 어트리뷰트를 추출하여 객체를 모델의 입력으로 검증할지 여부입니다. `None`이면 [`CoreConfig.from_attributes`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `context` | `Any \| None` | 검증에 사용할 컨텍스트이며, 함수형 검증기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.ValidationInfo.context)로 전달됩니다. | `None` |
| `self_instance` | `Any \| None` | 검증에서 나온 어트리뷰트를 설정할 모델의 인스턴스이며, 모델의 `__init__` 메서드에서 검증을 실행할 때 사용됩니다. | `None` |
| `allow_partial` | `bool \| Literal['off', 'on', 'trailing-strings']` | 부분 검증을 허용할지 여부입니다. `True`이면 시퀀스와 매핑의 마지막 요소에서 발생한 오류가 무시됩니다. `'trailing-strings'`는 끝나지 않은 마지막 JSON 문자열이 결과에 포함됨을 의미합니다. | `False` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 검증에 실패한 경우입니다. |
| `Exception` | 내부 오류가 발생하면 다른 오류 타입이 발생할 수 있습니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 검증된 객체입니다. |

<a id="pydantic_core._pydantic_core.SchemaValidator.isinstance_python"></a>

### `isinstance_python` {#pydantic_core.SchemaValidator.isinstance_python}

```python
isinstance_python(
    input: Any,
    *,
    strict: bool | None = None,
    extra: ExtraBehavior | None = None,
    from_attributes: bool | None = None,
    context: Any | None = None,
    self_instance: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> bool
```

[`validate_python()`](#pydantic_core.SchemaValidator.validate_python)과 비슷하지만 불리언을 반환합니다.

인수는 `validate_python()`과 같습니다. 이 메서드는 `ValidationError`를 발생시키지 않지만 내부 오류는 발생시킵니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 검증에 성공하면 `True`, 실패하면 `False`입니다. |

<a id="pydantic_core._pydantic_core.SchemaValidator.validate_json"></a>

### `validate_json` {#pydantic_core.SchemaValidator.validate_json}

```python
validate_json(
    input: str | bytes | bytearray,
    *,
    strict: bool | None = None,
    extra: ExtraBehavior | None = None,
    context: Any | None = None,
    self_instance: Any | None = None,
    allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Any
```

JSON 데이터를 스키마에 대해 직접 검증하고 검증된 Python 객체를 반환합니다.

이 메서드는 중간 Python 객체를 만들 필요가 없으므로 `validate_python(json.loads(json_data))`보다 훨씬 빠릅니다.

또한 `validate_python(json.loads(json_data))`가 검증에 실패할 엄격 모드에서도 올바른 Python 타입을 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `str \| bytes \| bytearray` | 검증할 JSON 데이터입니다. | *필수* |
| `strict` | `bool \| None` | 객체를 엄격 모드에서 검증할지 여부입니다. `None`이면 [`CoreConfig.strict`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `extra` | `ExtraBehavior \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. `None`이면 [`CoreConfig.extra_fields_behavior`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `context` | `Any \| None` | 검증에 사용할 컨텍스트이며, 함수형 검증기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.ValidationInfo.context)로 전달됩니다. | `None` |
| `self_instance` | `Any \| None` | 검증에서 나온 어트리뷰트를 설정할 모델의 인스턴스입니다. | `None` |
| `allow_partial` | `bool \| Literal['off', 'on', 'trailing-strings']` | 부분 검증을 허용할지 여부입니다. `True`이면 불완전한 JSON도 성공적으로 파싱되고 시퀀스와 매핑의 마지막 요소에서 발생한 오류가 무시됩니다. `'trailing-strings'`는 끝나지 않은 마지막 JSON 문자열이 결과에 포함됨을 의미합니다. | `False` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 검증에 실패했거나 JSON 데이터가 유효하지 않은 경우입니다. |
| `Exception` | 내부 오류가 발생하면 다른 오류 타입이 발생할 수 있습니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 검증된 Python 객체입니다. |

<a id="pydantic_core._pydantic_core.SchemaValidator.validate_strings"></a>

### `validate_strings` {#pydantic_core.SchemaValidator.validate_strings}

```python
validate_strings(
    input: _StringInput,
    *,
    strict: bool | None = None,
    extra: ExtraBehavior | None = None,
    context: Any | None = None,
    allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> Any
```

문자열을 스키마에 대해 검증하고 검증된 Python 객체를 반환합니다.

`validate_json`과 비슷하지만 URL 프래그먼트, 쿼리 매개변수처럼 입력이 문자열이면서 JSON 데이터는 아닌 상황에 적용됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `input` | `_StringInput` | 문자열 입력이며, `strict=False`이면 bytes/bytearray도 가능합니다. | *필수* |
| `strict` | `bool \| None` | 객체를 엄격 모드에서 검증할지 여부입니다. `None`이면 [`CoreConfig.strict`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `extra` | `ExtraBehavior \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. `None`이면 [`CoreConfig.extra_fields_behavior`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `context` | `Any \| None` | 검증에 사용할 컨텍스트이며, 함수형 검증기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.ValidationInfo.context)로 전달됩니다. | `None` |
| `allow_partial` | `bool \| Literal['off', 'on', 'trailing-strings']` | 부분 검증을 허용할지 여부입니다. `True`이면 시퀀스와 매핑의 마지막 요소에서 발생한 오류가 무시됩니다. `'trailing-strings'`는 끝나지 않은 마지막 JSON 문자열이 결과에 포함됨을 의미합니다. | `False` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 검증에 실패했거나 JSON 데이터가 유효하지 않은 경우입니다. |
| `Exception` | 내부 오류가 발생하면 다른 오류 타입이 발생할 수 있습니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 검증된 Python 객체입니다. |

<a id="pydantic_core._pydantic_core.SchemaValidator.validate_assignment"></a>

### `validate_assignment` {#pydantic_core.SchemaValidator.validate_assignment}

```python
validate_assignment(
    obj: Any,
    field_name: str,
    field_value: Any,
    *,
    strict: bool | None = None,
    extra: ExtraBehavior | None = None,
    from_attributes: bool | None = None,
    context: Any | None = None,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> dict[str, Any] | tuple[dict[str, Any], dict[str, Any] | None, set[str]]
```

모델의 필드에 대한 할당을 검증합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `obj` | `Any` | 할당 대상 모델 인스턴스입니다. | *필수* |
| `field_name` | `str` | 할당을 검증할 필드의 이름입니다. | *필수* |
| `field_value` | `Any` | 필드에 할당할 값입니다. | *필수* |
| `strict` | `bool \| None` | 객체를 엄격 모드에서 검증할지 여부입니다. `None`이면 [`CoreConfig.strict`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `extra` | `ExtraBehavior \| None` | 모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. `None`이면 [`CoreConfig.extra_fields_behavior`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `from_attributes` | `bool \| None` | 어트리뷰트를 추출하여 객체를 모델의 입력으로 검증할지 여부입니다. `None`이면 [`CoreConfig.from_attributes`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `context` | `Any \| None` | 검증에 사용할 컨텍스트이며, 함수형 검증기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.ValidationInfo.context)로 전달됩니다. | `None` |
| `by_alias` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다. | `None` |
| `by_name` | `bool \| None` | 제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 검증에 실패한 경우입니다. |
| `Exception` | 내부 오류가 발생하면 다른 오류 타입이 발생할 수 있습니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `dict[str, Any] \| tuple[dict[str, Any], dict[str, Any] \| None, set[str]]` | 모델 딕셔너리 또는 `(model_data, model_extra, fields_set)` 튜플입니다. |

<a id="pydantic_core._pydantic_core.SchemaValidator.get_default_value"></a>

### `get_default_value` {#pydantic_core.SchemaValidator.get_default_value}

```python
get_default_value(
    *,
    strict: bool | None = None,
    context: Any = None,
) -> Some | None
```

기본값 검증 실행을 포함하여 스키마의 기본값을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 기본값을 엄격 모드에서 검증할지 여부입니다. `None`이면 [`CoreConfig.strict`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)의 값이 사용됩니다. | `None` |
| `context` | `Any` | 검증에 사용할 컨텍스트이며, 함수형 검증기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.ValidationInfo.context)로 전달됩니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValidationError` | 검증에 실패한 경우입니다. |
| `Exception` | 내부 오류가 발생하면 다른 오류 타입이 발생할 수 있습니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Some \| None` | 스키마에 기본값이 없으면 `None`이고, 그렇지 않으면 기본값을 담은 [`Some`](#pydantic_core.Some)입니다. |

<a id="pydantic_core._pydantic_core.SchemaSerializer"></a>

## `SchemaSerializer` {#pydantic_core.SchemaSerializer}

```python
SchemaSerializer(
    schema: CoreSchema,
    config: CoreConfig | None = None,
    _use_prebuilt: bool = True,
)
```

`SchemaSerializer`는 `pydantic-core`의 Rust 직렬화 로직을 감싼 Python 래퍼입니다. 내부적으로 하나의 `CombinedSerializer`를 소유하며, 이것이 다시 여러 `CombinedSerializer`를 소유하여 전체 스키마 직렬화기를 구성할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `schema` | `CoreSchema` | 직렬화에 사용할 `CoreSchema`입니다. | *필수* |
| `config` | `CoreConfig \| None` | 직렬화를 구성하는 선택적 [`CoreConfig`](pydantic_core_schema.md#pydantic_core.core_schema.CoreConfig)입니다. | `None` |
| `_use_prebuilt` | `bool` | 미리 빌드된 검증기를 사용할지 여부입니다(재빌드 중에는 오래된 참조를 피하기 위해 False). | `True` |

<a id="pydantic_core._pydantic_core.SchemaSerializer.to_python"></a>

### `to_python` {#pydantic_core.SchemaSerializer.to_python}

```python
to_python(
    value: Any,
    *,
    mode: str | None = None,
    include: _IncEx | None = None,
    exclude: _IncEx | None = None,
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
    context: Any | None = None,
) -> Any
```

데이터 변환과 필터링을 포함하여 Python 객체를 Python 객체로 직렬화/마샬링합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `Any` | 직렬화할 Python 객체입니다. | *필수* |
| `mode` | `str \| None` | 사용할 직렬화 모드로 `'python'` 또는 `'json'`이며, 기본값은 `'python'`입니다. JSON 모드에서는 모든 값이 JSON 호환 타입(예: `None`, `int`, `float`, `str`, `list`, `dict`)으로 변환됩니다. | `None` |
| `include` | `_IncEx \| None` | 포함할 필드의 집합이며, `None`이면 모든 필드가 포함됩니다. | `None` |
| `exclude` | `_IncEx \| None` | 제외할 필드의 집합이며, `None`이면 어떤 필드도 제외되지 않습니다. | `None` |
| `by_alias` | `bool \| None` | 필드의 별칭 이름을 사용할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 설정되지 않은 필드(예: `__pydantic_fields_set__`에 포함되지 않은 필드)를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값과 같은 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 `None`인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. | `False` |
| `round_trip` | `bool` | 직렬화와 검증의 왕복 변환 지원을 활성화할지 여부입니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 유효하지 않은 필드를 처리하는 방법입니다. False/"none"은 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수이며, `None`이면 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |
| `context` | `Any \| None` | 직렬화에 사용할 컨텍스트이며, 함수형 직렬화기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.SerializationInfo.context)로 전달됩니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticSerializationError` | 직렬화에 실패했고 `fallback` 함수가 제공되지 않은 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 직렬화된 Python 객체입니다. |

<a id="pydantic_core._pydantic_core.SchemaSerializer.to_json"></a>

### `to_json` {#pydantic_core.SchemaSerializer.to_json}

```python
to_json(
    value: Any,
    *,
    indent: int | None = None,
    ensure_ascii: bool = False,
    include: _IncEx | None = None,
    exclude: _IncEx | None = None,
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
    context: Any | None = None,
) -> bytes
```

데이터 변환과 필터링을 포함하여 Python 객체를 JSON으로 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `value` | `Any` | 직렬화할 Python 객체입니다. | *필수* |
| `indent` | `int \| None` | `None`이면 JSON이 압축된 형태가 되고, 그렇지 않으면 제공된 들여쓰기로 보기 좋게 출력됩니다. | `None` |
| `ensure_ascii` | `bool` | `True`이면 출력에서 입력의 모든 비ASCII 문자가 이스케이프됨이 보장됩니다. `False`(기본값)이면 이러한 문자는 있는 그대로 출력됩니다. | `False` |
| `include` | `_IncEx \| None` | 포함할 필드의 집합이며, `None`이면 모든 필드가 포함됩니다. | `None` |
| `exclude` | `_IncEx \| None` | 제외할 필드의 집합이며, `None`이면 어떤 필드도 제외되지 않습니다. | `None` |
| `by_alias` | `bool \| None` | 필드의 별칭 이름을 사용할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 설정되지 않은 필드(예: `__pydantic_fields_set__`에 포함되지 않은 필드)를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값과 같은 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 `None`인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. | `False` |
| `round_trip` | `bool` | 직렬화와 검증의 왕복 변환 지원을 활성화할지 여부입니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 유효하지 않은 필드를 처리하는 방법입니다. False/"none"은 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수이며, `None`이면 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |
| `context` | `Any \| None` | 직렬화에 사용할 컨텍스트이며, 함수형 직렬화기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.SerializationInfo.context)로 전달됩니다. | `None` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticSerializationError` | 직렬화에 실패했고 `fallback` 함수가 제공되지 않은 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | JSON 바이트입니다. |

<a id="pydantic_core._pydantic_core.ValidationError"></a>

## `ValidationError` {#pydantic_core.ValidationError}

기반 클래스: `ValueError`

`ValidationError`는 검증에 실패했을 때 `pydantic-core`가 발생시키는 예외로, 검증에 실패한 이유를 자세히 설명하는 오류 리스트를 담고 있습니다.

<a id="pydantic_core._pydantic_core.ValidationError.title"></a>

### `title` {#pydantic_core.ValidationError.title}

`property`

```python
title: str
```

오류의 제목으로, `str(validation_error)`의 제목에 사용됩니다.

<a id="pydantic_core._pydantic_core.ValidationError.from_exception_data"></a>

### `from_exception_data` {#pydantic_core.ValidationError.from_exception_data}

`classmethod`

```python
from_exception_data(
    title: str,
    line_errors: list[InitErrorDetails],
    input_type: Literal['python', 'json'] = 'python',
    hide_input: bool = False,
) -> Self
```

Validation Error의 Python 생성자입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `title` | `str` | 오류의 제목으로, `str(validation_error)`의 제목에 사용됩니다. | *필수* |
| `line_errors` | `list[InitErrorDetails]` | 검증 중 발생한 오류에 대한 정보를 담은 [`InitErrorDetails`](#pydantic_core.InitErrorDetails)의 리스트입니다. | *필수* |
| `input_type` | `Literal['python', 'json']` | 오류가 Python 객체에 대한 것인지 JSON에 대한 것인지 여부입니다. | `'python'` |
| `hide_input` | `bool` | 오류 메시지에서 입력 값을 숨길지 여부입니다. | `False` |

<a id="pydantic_core._pydantic_core.ValidationError.error_count"></a>

### `error_count` {#pydantic_core.ValidationError.error_count}

```python
error_count() -> int
```

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `int` | 검증 오류에 포함된 오류의 수입니다. |

<a id="pydantic_core._pydantic_core.ValidationError.errors"></a>

### `errors` {#pydantic_core.ValidationError.errors}

```python
errors(
    *,
    include_url: bool = True,
    include_context: bool = True,
    include_input: bool = True,
) -> list[ErrorDetails]
```

검증 오류에 포함된 각 오류의 세부 정보입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `include_url` | `bool` | 각 오류에 오류 문서의 URL을 포함할지 여부입니다. | `True` |
| `include_context` | `bool` | 각 오류의 컨텍스트를 포함할지 여부입니다. | `True` |
| `include_input` | `bool` | 각 오류의 입력 값을 포함할지 여부입니다. | `True` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[ErrorDetails]` | 검증 오류에 포함된 각 오류에 대한 [`ErrorDetails`](#pydantic_core.ErrorDetails)의 리스트입니다. |

<a id="pydantic_core._pydantic_core.ValidationError.json"></a>

### `json` {#pydantic_core.ValidationError.json}

```python
json(
    *,
    indent: int | None = None,
    include_url: bool = True,
    include_context: bool = True,
    include_input: bool = True,
) -> str
```

[`errors()`](#pydantic_core.ValidationError.errors)와 같지만 JSON 문자열을 반환합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `indent` | `int \| None` | JSON을 들여쓸 공백의 수이며, `None`이면 들여쓰지 않은 압축 JSON입니다. | `None` |
| `include_url` | `bool` | 각 오류에 오류 문서의 URL을 포함할지 여부입니다. | `True` |
| `include_context` | `bool` | 각 오류의 컨텍스트를 포함할지 여부입니다. | `True` |
| `include_input` | `bool` | 각 오류의 입력 값을 포함할지 여부입니다. | `True` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `str` | JSON 문자열입니다. |

## `ErrorDetails` {#pydantic_core.ErrorDetails}

기반 클래스: `_TypedDict`

### `type` {#pydantic_core.ErrorDetails.type}

`instance-attribute`

```python
type: str
```

발생한 오류의 타입입니다. 거의 또는 전혀 바뀌지 않는, 프로그램에서 사용하도록 설계된 식별자입니다.

`type`은 각 오류 메시지마다 고유하므로 사용자 정의 오류 메시지를 만들기 위한 식별자로 사용할 수 있습니다.

### `loc` {#pydantic_core.ErrorDetails.loc}

`instance-attribute`

```python
loc: tuple[int | str, ...]
```

스키마에서 오류가 발생한 위치를 식별하는 문자열과 정수의 튜플입니다.

### `msg` {#pydantic_core.ErrorDetails.msg}

`instance-attribute`

```python
msg: str
```

사람이 읽을 수 있는 오류 메시지입니다.

### `input` {#pydantic_core.ErrorDetails.input}

`instance-attribute`

```python
input: _Any
```

이 `loc`에서 오류를 일으킨 입력 데이터입니다.

### `ctx` {#pydantic_core.ErrorDetails.ctx}

`instance-attribute`

```python
ctx: _NotRequired[dict[str, _Any]]
```

오류 메시지를 렌더링하는 데 필요한 값이므로 사용자 정의 오류 메시지를 렌더링할 때 유용할 수 있습니다. 사용자 정의 오류 데이터를 전달하는 데도 유용합니다.

### `url` {#pydantic_core.ErrorDetails.url}

`instance-attribute`

```python
url: _NotRequired[str]
```

오류에 대한 정보를 제공하는 문서 URL입니다. [`PydanticCustomError`](#pydantic_core.PydanticCustomError)를 사용한 경우에는 URL을 사용할 수 없습니다.

## `InitErrorDetails` {#pydantic_core.InitErrorDetails}

기반 클래스: `_TypedDict`

### `type` {#pydantic_core.InitErrorDetails.type}

`instance-attribute`

```python
type: str | PydanticCustomError
```

발생한 오류의 타입입니다. 거의 또는 전혀 바뀌지 않는 "슬러그" 식별자여야 합니다.

### `loc` {#pydantic_core.InitErrorDetails.loc}

`instance-attribute`

```python
loc: _NotRequired[tuple[int | str, ...]]
```

스키마에서 오류가 발생한 위치를 식별하는 문자열과 정수의 튜플입니다.

### `input` {#pydantic_core.InitErrorDetails.input}

`instance-attribute`

```python
input: _Any
```

이 `loc`에서 오류를 일으킨 입력 데이터입니다.

### `ctx` {#pydantic_core.InitErrorDetails.ctx}

`instance-attribute`

```python
ctx: _NotRequired[dict[str, _Any]]
```

오류 메시지를 렌더링하는 데 필요한 값이므로 사용자 정의 오류 메시지를 렌더링할 때 유용할 수 있습니다. 사용자 정의 오류 데이터를 전달하는 데도 유용합니다.

<a id="pydantic_core._pydantic_core.SchemaError"></a>

## `SchemaError` {#pydantic_core.SchemaError}

기반 클래스: `Exception`

[`SchemaValidator`](#pydantic_core.SchemaValidator) 또는 [`SchemaSerializer`](#pydantic_core.SchemaSerializer)를 빌드하는 동안 발생하는 오류에 대한 정보입니다.

<a id="pydantic_core._pydantic_core.SchemaError.error_count"></a>

### `error_count` {#pydantic_core.SchemaError.error_count}

```python
error_count() -> int
```

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `int` | 스키마에 있는 오류의 수입니다. |

<a id="pydantic_core._pydantic_core.SchemaError.errors"></a>

### `errors` {#pydantic_core.SchemaError.errors}

```python
errors() -> list[ErrorDetails]
```

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `list[ErrorDetails]` | 스키마에 있는 각 오류에 대한 [`ErrorDetails`](#pydantic_core.ErrorDetails)의 리스트입니다. |

<a id="pydantic_core._pydantic_core.PydanticCustomError"></a>

## `PydanticCustomError` {#pydantic_core.PydanticCustomError}

```python
PydanticCustomError(
    error_type: LiteralString,
    message_template: LiteralString,
    context: dict[str, Any] | None = None,
    /,
)
```

기반 클래스: `ValueError`

Pydantic 검증기에 유연한 오류 처리를 제공하는 사용자 정의 예외입니다.

오류의 타입, 메시지, 컨텍스트를 유연하게 지정하고 싶을 때 사용자 정의 검증기에서 이 오류를 발생시킬 수 있습니다.

!!! example "Example"
    ```py
    from pydantic_core import PydanticCustomError

    def custom_validator(v) -> None:
        if v <= 10:
            raise PydanticCustomError('custom_value_error', 'Value must be greater than {value}', {'value': 10, 'extra_context': 'extra_data'})
        return v
    ```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `error_type` | `LiteralString` | 오류 타입입니다. | *필수* |
| `message_template` | `LiteralString` | 메시지 템플릿입니다. | *필수* |
| `context` | `dict[str, Any] \| None` | 메시지 템플릿에 주입할 데이터입니다. | `None` |

<a id="pydantic_core._pydantic_core.PydanticCustomError.context"></a>

### `context` {#pydantic_core.PydanticCustomError.context}

`property`

```python
context: dict[str, Any] | None
```

오류 메시지를 렌더링하는 데 필요한 값이므로 오류 데이터를 전달하는 데 유용할 수 있습니다.

<a id="pydantic_core._pydantic_core.PydanticCustomError.type"></a>

### `type` {#pydantic_core.PydanticCustomError.type}

`property`

```python
type: str
```

오류와 연관된 오류 타입입니다. Pydantic과의 일관성을 위해 일반적으로 snake_case 문자열입니다.

<a id="pydantic_core._pydantic_core.PydanticCustomError.message_template"></a>

### `message_template` {#pydantic_core.PydanticCustomError.message_template}

`property`

```python
message_template: str
```

오류와 연관된 메시지 템플릿입니다. `{curly_braces}` 안의 컨텍스트 변수로 형식을 지정할 수 있는 문자열입니다.

<a id="pydantic_core._pydantic_core.PydanticCustomError.message"></a>

### `message` {#pydantic_core.PydanticCustomError.message}

```python
message() -> str
```

오류와 연관된, 형식이 지정된 메시지입니다. 컨텍스트 변수가 적절히 주입된 메시지 템플릿으로 표시됩니다.

<a id="pydantic_core._pydantic_core.PydanticKnownError"></a>

## `PydanticKnownError` {#pydantic_core.PydanticKnownError}

```python
PydanticKnownError(
    error_type: ErrorType,
    context: dict[str, Any] | None = None,
    /,
)
```

기반 클래스: `ValueError`

Pydantic의 내장 예외를 모방하면서 컨텍스트를 더 유연하게 지정할 수 있는 예외를 발생시키기 위한 도우미 클래스입니다.

[`PydanticCustomError`](#pydantic_core.PydanticCustomError)와 달리 `error_type` 인수는 알려진 `ErrorType`이어야 합니다.

!!! example "Example"
    ```py
    from pydantic_core import PydanticKnownError

    def custom_validator(v) -> None:
        if v <= 10:
            raise PydanticKnownError('greater_than', {'gt': 10})
        return v
    ```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `error_type` | `ErrorType` | 오류 타입입니다. | *필수* |
| `context` | `dict[str, Any] \| None` | 메시지 템플릿에 주입할 데이터입니다. | `None` |

<a id="pydantic_core._pydantic_core.PydanticKnownError.context"></a>

### `context` {#pydantic_core.PydanticKnownError.context}

`property`

```python
context: dict[str, Any] | None
```

오류 메시지를 렌더링하는 데 필요한 값이므로 오류 데이터를 전달하는 데 유용할 수 있습니다.

<a id="pydantic_core._pydantic_core.PydanticKnownError.type"></a>

### `type` {#pydantic_core.PydanticKnownError.type}

`property`

```python
type: ErrorType
```

오류의 타입입니다.

<a id="pydantic_core._pydantic_core.PydanticKnownError.message_template"></a>

### `message_template` {#pydantic_core.PydanticKnownError.message_template}

`property`

```python
message_template: str
```

제공된 오류 타입과 연관된 메시지 템플릿입니다. `{curly_braces}` 안의 컨텍스트 변수로 형식을 지정할 수 있는 문자열입니다.

<a id="pydantic_core._pydantic_core.PydanticKnownError.message"></a>

### `message` {#pydantic_core.PydanticKnownError.message}

```python
message() -> str
```

오류와 연관된, 형식이 지정된 메시지입니다. 컨텍스트 변수가 적절히 주입된 메시지 템플릿으로 표시됩니다.

<a id="pydantic_core._pydantic_core.PydanticOmit"></a>

## `PydanticOmit` {#pydantic_core.PydanticOmit}

기반 클래스: `Exception`

생성된 결과에서 필드를 생략해야 함을 알리는 예외입니다.

JSON 스키마에서 필드를 생략하는 것부터 직렬화된 결과에서 필드를 생략하는 것까지 해당할 수 있습니다. 예정: 사용자 정의 직렬화기에서 PydanticOmit을 사용하기 위한 더 견고한 지원은 아직 개발 중입니다. 현재는 주로 JSON 스키마 생성 과정에서 사용됩니다.

!!! example "Example"
    ```py
    from typing import Callable

    from pydantic_core import PydanticOmit

    from pydantic import BaseModel
    from pydantic.json_schema import GenerateJsonSchema, JsonSchemaValue

    class MyGenerateJsonSchema(GenerateJsonSchema):
        def handle_invalid_for_json_schema(self, schema, error_info) -> JsonSchemaValue:
            raise PydanticOmit

    class Predicate(BaseModel):
        name: str = 'no-op'
        func: Callable = lambda x: x

    instance_example = Predicate()

    validation_schema = instance_example.model_json_schema(schema_generator=MyGenerateJsonSchema, mode='validation')
    print(validation_schema)
    '''
    {'properties': {'name': {'default': 'no-op', 'title': 'Name', 'type': 'string'}}, 'title': 'Predicate', 'type': 'object'}
    '''
    ```

더 자세한 예제와 설명은 [JSON 스키마 사용자 정의](../concepts/json_schema.md#customizing-the-json-schema-generation-process) 문서를 참고하세요.

<a id="pydantic_core._pydantic_core.PydanticUseDefault"></a>

## `PydanticUseDefault` {#pydantic_core.PydanticUseDefault}

기반 클래스: `Exception`

표준 검증이 실패했거나 건너뛰어야 하며, 대신 기본값을 사용해야 함을 알리는 예외입니다.

이 경고는 검증의 흐름을 바꾸기 위해 사용자 정의 검증 함수에서 발생시킬 수 있습니다.

!!! example "Example"
    ```py
    from pydantic_core import PydanticUseDefault
    from datetime import datetime
    from pydantic import BaseModel, field_validator

    class Event(BaseModel):
        name: str = 'meeting'
        time: datetime

        @field_validator('name', mode='plain')
        def name_must_be_present(cls, v) -> str:
            if not v or not isinstance(v, str):
                raise PydanticUseDefault()
            return v

    event1 = Event(name='party', time=datetime(2024, 1, 1, 12, 0, 0))
    print(repr(event1))
    # > Event(name='party', time=datetime.datetime(2024, 1, 1, 12, 0))
    event2 = Event(time=datetime(2024, 1, 1, 12, 0, 0))
    print(repr(event2))
    # > Event(name='meeting', time=datetime.datetime(2024, 1, 1, 12, 0))
    ```

추가 예제는 Pydantic 문서의 [부분 JSON 데이터 검증](../concepts/json.md#partial-json-parsing) 절을 참고하세요.

<a id="pydantic_core._pydantic_core.PydanticSerializationError"></a>

## `PydanticSerializationError` {#pydantic_core.PydanticSerializationError}

```python
PydanticSerializationError(message: str, /)
```

기반 클래스: `ValueError`

직렬화 중 문제가 생기면 발생하는 오류입니다.

사용자 정의 직렬화기에서 이 오류를 사용하여 직렬화에 실패했음을 나타낼 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `message` | `str` | 오류와 연관된 메시지입니다. | *필수* |

<a id="pydantic_core._pydantic_core.PydanticSerializationUnexpectedValue"></a>

## `PydanticSerializationUnexpectedValue` {#pydantic_core.PydanticSerializationUnexpectedValue}

```python
PydanticSerializationUnexpectedValue(message: str, /)
```

기반 클래스: `ValueError`

직렬화 중 예상하지 못한 값을 만나면 발생하는 오류입니다.

이 오류는 포착되어 경고로 변환되는 경우가 많습니다. 오류를 즉시 발생시키는 검증과 달리, `pydantic-core`는 일반적으로 값을 직렬화하기 위해 최선을 다하기 때문입니다.

!!! example "Example"
    ```py
    from pydantic import BaseModel, field_serializer
    from pydantic_core import PydanticSerializationUnexpectedValue

    class BasicPoint(BaseModel):
        x: int
        y: int

        @field_serializer('*')
        def serialize(self, v):
            if not isinstance(v, int):
                raise PydanticSerializationUnexpectedValue(f'Expected type `int`, got {type(v)} with value {v}')
            return v

    point = BasicPoint(x=1, y=2)
    # some sort of mutation
    point.x = 'a'

    print(point.model_dump())
    '''
    UserWarning: Pydantic serializer warnings:
    PydanticSerializationUnexpectedValue(Expected type `int`, got <class 'str'> with value a)
    return self.__pydantic_serializer__.to_python(
    {'x': 'a', 'y': 2}
    '''
    ```

직렬화 중 예상하지 못한 타입을 만났을 때 `pydantic-core` 내부에서 자주 사용되지만, 위에서 보듯이 사용자가 사용자 정의 직렬화기에서 사용할 수도 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `message` | `str` | 예상하지 못한 값과 연관된 메시지입니다. | *필수* |

<a id="pydantic_core._pydantic_core.Url"></a>

## `Url` {#pydantic_core.Url}

```python
Url(url: str)
```

기반 클래스: `SupportsAllComparisons`

URL 타입입니다. 내부 로직은 원래 Mozilla에서 개발한 [url Rust 크레이트](https://docs.rs/url/latest/url/)를 사용합니다.

<a id="pydantic_core._pydantic_core.MultiHostUrl"></a>

## `MultiHostUrl` {#pydantic_core.MultiHostUrl}

```python
MultiHostUrl(url: str)
```

기반 클래스: `SupportsAllComparisons`

일부 데이터베이스가 DSN에 사용하는 것과 같이 여러 호스트를 지원하는 URL 타입입니다. 예: `https://foo.com,bar.com/path`.

내부 URL 로직은 원래 Mozilla에서 개발한 [url Rust 크레이트](https://docs.rs/url/latest/url/)를 사용합니다.

## `MultiHostHost` {#pydantic_core.MultiHostHost}

기반 클래스: `_TypedDict`

다중 호스트 URL의 호스트 부분입니다.

### `username` {#pydantic_core.MultiHostHost.username}

`instance-attribute`

```python
username: str | None
```

이 호스트의 사용자 이름 부분이며, 없으면 `None`입니다.

### `password` {#pydantic_core.MultiHostHost.password}

`instance-attribute`

```python
password: str | None
```

이 호스트의 비밀번호 부분이며, 없으면 `None`입니다.

### `host` {#pydantic_core.MultiHostHost.host}

`instance-attribute`

```python
host: str | None
```

이 호스트의 호스트 부분이며, 없으면 `None`입니다.

### `port` {#pydantic_core.MultiHostHost.port}

`instance-attribute`

```python
port: int | None
```

이 호스트의 포트 부분이며, 없으면 `None`입니다.

<a id="pydantic_core._pydantic_core.ArgsKwargs"></a>

## `ArgsKwargs` {#pydantic_core.ArgsKwargs}

```python
ArgsKwargs(args: tuple[Any, ...], kwargs: dict[str, Any] | None = None)
```

함수 호출의 인수와 키워드 인수를 저장하는 데 사용하는 구조입니다.

이 데이터 구조는 일반적으로 함수와 연관된 코어 스키마(인수 스키마 등)의 정보를 저장하는 데 사용됩니다. 현재 데이터클래스에 대한 일부 검증에도 사용됩니다.

!!! example "Example"
    ```py
    from pydantic.dataclasses import dataclass
    from pydantic import model_validator

    @dataclass
    class Model:
        a: int
        b: int

        @model_validator(mode="before")
        @classmethod
        def no_op_validator(cls, values):
            print(values)
            return values

    Model(1, b=2)
    #> ArgsKwargs((1,), {"b": 2})

    Model(1, 2)
    #> ArgsKwargs((1, 2), {})

    Model(a=1, b=2)
    #> ArgsKwargs((), {"a": 1, "b": 2})
    ```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `args` | `tuple[Any, ...]` | 함수 호출의 인수(본질적으로 순서가 있음)입니다. | *필수* |
| `kwargs` | `dict[str, Any] \| None` | 함수 호출의 키워드 인수입니다. | `None` |

<a id="pydantic_core._pydantic_core.ArgsKwargs.args"></a>

### `args` {#pydantic_core.ArgsKwargs.args}

`property`

```python
args: tuple[Any, ...]
```

함수 호출의 인수(본질적으로 순서가 있음)입니다.

<a id="pydantic_core._pydantic_core.ArgsKwargs.kwargs"></a>

### `kwargs` {#pydantic_core.ArgsKwargs.kwargs}

`property`

```python
kwargs: dict[str, Any] | None
```

함수 호출의 키워드 인수입니다.

<a id="pydantic_core._pydantic_core.Some"></a>

## `Some` {#pydantic_core.Some}

기반 클래스: `Generic[_T_co]`

Rust의 [`Option::Some`](https://doc.rust-lang.org/std/option/enum.Option.html) 타입과 비슷하게, 값이 존재함을 나타내고 그 값에 접근하는 방법을 제공합니다.

일반적으로 `None`과의 유니온에서 "None일 수도 있는 어떤 값"과 값이 없음을 구별하는 데 사용됩니다.

<a id="pydantic_core._pydantic_core.Some.value"></a>

### `value` {#pydantic_core.Some.value}

`property`

```python
value: _T_co
```

`Some`으로 감싼 값을 반환합니다.

<a id="pydantic_core._pydantic_core.TzInfo"></a>

## `TzInfo` {#pydantic_core.TzInfo}

```python
TzInfo(seconds: float = 0.0)
```

기반 클래스: `datetime.tzinfo`

추상 클래스 [`datetime.tzinfo`](../../python/library/datetime.md#datetime.tzinfo)의 `pydantic-core` 구현입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `seconds` | `float` | 초 단위의 UTC 오프셋입니다. 기본값은 0.0(UTC)입니다. | `0.0` |

<a id="pydantic_core._pydantic_core.TzInfo.tzname"></a>

### `tzname` {#pydantic_core.TzInfo.tzname}

```python
tzname(dt: datetime.datetime | None) -> str | None
```

[`datetime`](../../python/library/datetime.md#datetime.datetime) 객체 *dt*에 해당하는 시간대 이름을 문자열로 반환합니다.

자세한 내용은 [`tzinfo.tzname`](../../python/library/datetime.md#datetime.tzinfo.tzname)을 참고하세요.

<a id="pydantic_core._pydantic_core.TzInfo.utcoffset"></a>

### `utcoffset` {#pydantic_core.TzInfo.utcoffset}

```python
utcoffset(dt: datetime.datetime | None) -> datetime.timedelta | None
```

UTC에서 현지 시간까지의 오프셋을, UTC의 동쪽이면 양수인 [`timedelta`](../../python/library/datetime.md#datetime.timedelta) 객체로 반환합니다. 현지 시간이 UTC의 서쪽이면 음수여야 합니다.

자세한 내용은 [`tzinfo.utcoffset`](../../python/library/datetime.md#datetime.tzinfo.utcoffset)에서 찾을 수 있습니다.

<a id="pydantic_core._pydantic_core.TzInfo.dst"></a>

### `dst` {#pydantic_core.TzInfo.dst}

```python
dst(dt: datetime.datetime | None) -> datetime.timedelta | None
```

일광 절약 시간(DST) 조정을 [`timedelta`](../../python/library/datetime.md#datetime.timedelta) 객체로 반환하며, DST 정보를 알 수 없으면 `None`을 반환합니다.

자세한 내용은 [`tzinfo.dst`](../../python/library/datetime.md#datetime.tzinfo.dst)에서 찾을 수 있습니다.

<a id="pydantic_core._pydantic_core.TzInfo.fromutc"></a>

### `fromutc` {#pydantic_core.TzInfo.fromutc}

```python
fromutc(dt: datetime.datetime) -> datetime.datetime
```

datetime 객체 *dt*에 연관된 날짜 및 시간 데이터를 조정하여, self의 현지 시간으로 나타낸 동등한 datetime을 반환합니다.

자세한 내용은 [`tzinfo.fromutc`](../../python/library/datetime.md#datetime.tzinfo.fromutc)에서 찾을 수 있습니다.

## `ErrorTypeInfo` {#pydantic_core.ErrorTypeInfo}

기반 클래스: `_TypedDict`

오류에 대한 정보를 제공합니다.

### `type` {#pydantic_core.ErrorTypeInfo.type}

`instance-attribute`

```python
type: ErrorType
```

발생한 오류의 타입입니다. 거의 또는 전혀 바뀌지 않는 "슬러그" 식별자여야 합니다.

### `message_template_python` {#pydantic_core.ErrorTypeInfo.message_template_python}

`instance-attribute`

```python
message_template_python: str
```

입력이 Python일 때 컨텍스트를 사용하여 사람이 읽을 수 있는 오류 메시지를 렌더링하기 위한 문자열 템플릿입니다.

### `example_message_python` {#pydantic_core.ErrorTypeInfo.example_message_python}

`instance-attribute`

```python
example_message_python: str
```

입력이 Python일 때 사람이 읽을 수 있는 오류 메시지의 예입니다.

### `message_template_json` {#pydantic_core.ErrorTypeInfo.message_template_json}

`instance-attribute`

```python
message_template_json: _NotRequired[str]
```

입력이 JSON 데이터일 때 컨텍스트를 사용하여 사람이 읽을 수 있는 오류 메시지를 렌더링하기 위한 문자열 템플릿입니다.

### `example_message_json` {#pydantic_core.ErrorTypeInfo.example_message_json}

`instance-attribute`

```python
example_message_json: _NotRequired[str]
```

입력이 JSON 데이터일 때 사람이 읽을 수 있는 오류 메시지의 예입니다.

### `example_context` {#pydantic_core.ErrorTypeInfo.example_context}

`instance-attribute`

```python
example_context: dict[str, _Any] | None
```

컨텍스트 값의 예입니다.

<a id="pydantic_core._pydantic_core.to_json"></a>

## `to_json` {#pydantic_core.to_json}

```python
to_json(
    value: Any,
    *,
    indent: int | None = None,
    ensure_ascii: bool = False,
    include: _IncEx | None = None,
    exclude: _IncEx | None = None,
    by_alias: bool = True,
    exclude_none: bool = False,
    round_trip: bool = False,
    timedelta_mode: Literal['iso8601', 'float'] = 'iso8601',
    temporal_mode: Literal['iso8601', 'seconds', 'milliseconds'] = 'iso8601',
    bytes_mode: Literal['utf8', 'base64', 'hex'] = 'utf8',
    inf_nan_mode: Literal['null', 'constants', 'strings'] = 'constants',
    serialize_unknown: bool = False,
    fallback: Callable[[Any], Any] | None = None,
    serialize_as_any: bool = False,
    polymorphic_serialization: bool | None = None,
    context: Any | None = None,
) -> bytes
```

데이터 변환과 필터링을 포함하여 Python 객체를 JSON으로 직렬화합니다.

사실상 [`SchemaSerializer.to_json`](#pydantic_core.SchemaSerializer.to_json)의 독립형 버전입니다.

**매개변수:**

- **`value`** (`Any`)

    직렬화할 Python 객체입니다.

- **`indent`** (`int | None`) (기본값: `None`)

    `None`이면 JSON이 압축된 형태가 되고, 그렇지 않으면 제공된 들여쓰기로 보기 좋게 출력됩니다.

- **`ensure_ascii`** (`bool`) (기본값: `False`)

    `True`이면 출력에서 입력의 모든 비ASCII 문자가 이스케이프됨이 보장됩니다. `False`(기본값)이면 이러한 문자는 있는 그대로 출력됩니다.

- **`include`** (`_IncEx | None`) (기본값: `None`)

    포함할 필드의 집합이며, `None`이면 모든 필드가 포함됩니다.

- **`exclude`** (`_IncEx | None`) (기본값: `None`)

    제외할 필드의 집합이며, `None`이면 어떤 필드도 제외되지 않습니다.

- **`by_alias`** (`bool`) (기본값: `True`)

    필드의 별칭 이름을 사용할지 여부입니다.

- **`exclude_none`** (`bool`) (기본값: `False`)

    값이 `None`인 필드를 제외할지 여부입니다.

- **`round_trip`** (`bool`) (기본값: `False`)

    직렬화와 검증의 왕복 변환 지원을 활성화할지 여부입니다.

- **`timedelta_mode`** (`Literal['iso8601', 'float']`) (기본값: `'iso8601'`)

    직렬화되는 timedelta의 형식입니다. 문자열 값 `'iso8601'`과 `'float'`를 받습니다.

    - `'iso8601'`은 timedelta를 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
    - `'float'`는 timedelta를 총 초 수로 직렬화합니다.

    !!! version "버전 v2.12에서 변경"
        이제는 `temporal_mode` 인수를 사용하는 것이 권장됩니다. `timedelta_mode`는 v3에서 사용 중단될 예정입니다.

- **`temporal_mode`** (`Literal['iso8601', 'seconds', 'milliseconds']`) (기본값: `'iso8601'`)

    [`datetime`](../../python/library/datetime.md#module-datetime) 모듈의 시간 관련 타입을 직렬화할 때의 형식입니다. 여기에는 다음이 포함됩니다.

    - [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime)
    - [`datetime.date`](../../python/library/datetime.md#datetime.date)
    - [`datetime.time`](../../python/library/datetime.md#datetime.time)
    - [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta)

    다음 중 하나일 수 있습니다.

    - `'iso8601'`은 날짜류 타입을 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
    - `'milliseconds'`는 날짜류 타입을 에포크 이후의 밀리초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.
    - `'seconds'`는 날짜류 타입을 에포크 이후의 초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.

    !!! version "버전 v2.12에서 추가"
        이 인수는 v3에서 사용 중단될 예정인 `timedelta_mode`를 대체합니다. `temporal_mode`는 다른 시간 관련 타입에 대해 더 많은 구성 가능성을 제공합니다. 이 인수는 `timedelta_mode`보다 우선합니다.

- **`bytes_mode`** (`Literal['utf8', 'base64', 'hex']`) (기본값: `'utf8'`)

    `bytes` 객체를 직렬화하는 방법으로, `'utf8'`, `'base64'` 또는 `'hex'`입니다.

- **`inf_nan_mode`** (`Literal['null', 'constants', 'strings']`) (기본값: `'constants'`)

    `Infinity`, `-Infinity`, `NaN` 값을 직렬화하는 방법으로, `'null'`, `'constants'` 또는 `'strings'`입니다.

- **`serialize_unknown`** (`bool`) (기본값: `False`)

    알 수 없는 타입의 직렬화를 시도합니다. `str(value)`가 사용되며, 실패하면 `"<Unserializable {value_type} object>"`가 사용됩니다.

- **`fallback`** (`Callable[[Any], Any] | None`) (기본값: `None`)

    알 수 없는 값을 만났을 때 호출할 함수이며, `None`이면 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError) 오류가 발생합니다.

- **`serialize_as_any`** (`bool`) (기본값: `False`)

    덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다.

- **`polymorphic_serialization`** (`bool | None`) (기본값: `None`)

    이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다.

- **`context`** (`Any | None`) (기본값: `None`)

    직렬화에 사용할 컨텍스트이며, 함수형 직렬화기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.SerializationInfo.context)로 전달됩니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticSerializationError` | 직렬화에 실패했고 `fallback` 함수가 제공되지 않은 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | JSON 바이트입니다. |

<a id="pydantic_core._pydantic_core.from_json"></a>

## `from_json` {#pydantic_core.from_json}

```python
from_json(
    data: str | bytes | bytearray,
    *,
    allow_inf_nan: bool = True,
    cache_strings: bool | Literal['all', 'keys', 'none'] = True,
    allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
) -> Any
```

JSON 데이터를 Python 객체로 역직렬화합니다.

사실상 몇 가지 추가 기능이 있는, 더 빠른 버전의 `json.loads()`입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `data` | `str \| bytes \| bytearray` | 역직렬화할 JSON 데이터입니다. | *필수* |
| `allow_inf_nan` | `bool` | `json.loads()`가 기본적으로 그러하듯이 `Infinity`, `-Infinity`, `NaN` 값을 허용할지 여부입니다. | `True` |
| `cache_strings` | `bool \| Literal['all', 'keys', 'none']` | 새 Python 객체를 만들지 않도록 문자열을 캐시할지 여부입니다. 메모리 사용량이 약간 늘어나는 대신 성능에 상당한 영향을 줍니다. `all/True`는 모든 문자열을 캐시하고, `keys`는 딕셔너리 키만 캐시하며, `none/False`는 캐시하지 않음을 의미합니다. | `True` |
| `allow_partial` | `bool \| Literal['off', 'on', 'trailing-strings']` | 부분 역직렬화를 허용할지 여부입니다. `True`이면 전체 객체가 역직렬화되기 전에 입력의 끝에 도달해도 JSON 데이터가 반환됩니다. 예를 들어 `["aa", "bb", "c`는 `['aa', 'bb']`를 반환합니다. `'trailing-strings'`는 끝나지 않은 마지막 JSON 문자열이 결과에 포함됨을 의미합니다. | `False` |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `ValueError` | 역직렬화에 실패한 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 역직렬화된 Python 객체입니다. |

<a id="pydantic_core._pydantic_core.to_jsonable_python"></a>

## `to_jsonable_python` {#pydantic_core.to_jsonable_python}

```python
to_jsonable_python(
    value: Any,
    *,
    include: _IncEx | None = None,
    exclude: _IncEx | None = None,
    by_alias: bool = True,
    exclude_none: bool = False,
    round_trip: bool = False,
    timedelta_mode: Literal['iso8601', 'float'] = 'iso8601',
    temporal_mode: Literal['iso8601', 'seconds', 'milliseconds'] = 'iso8601',
    bytes_mode: Literal['utf8', 'base64', 'hex'] = 'utf8',
    inf_nan_mode: Literal['null', 'constants', 'strings'] = 'constants',
    serialize_unknown: bool = False,
    fallback: Callable[[Any], Any] | None = None,
    serialize_as_any: bool = False,
    polymorphic_serialization: bool | None = None,
    context: Any | None = None,
) -> Any
```

데이터 변환과 필터링을 포함하여 Python 객체를 JSON으로 직렬화할 수 있는 Python 객체로 직렬화/마샬링합니다.

사실상 [`SchemaSerializer.to_python(mode='json')`](#pydantic_core.SchemaSerializer.to_python)의 독립형 버전입니다.

**매개변수:**

- **`value`** (`Any`)

    직렬화할 Python 객체입니다.

- **`include`** (`_IncEx | None`) (기본값: `None`)

    포함할 필드의 집합이며, `None`이면 모든 필드가 포함됩니다.

- **`exclude`** (`_IncEx | None`) (기본값: `None`)

    제외할 필드의 집합이며, `None`이면 어떤 필드도 제외되지 않습니다.

- **`by_alias`** (`bool`) (기본값: `True`)

    필드의 별칭 이름을 사용할지 여부입니다.

- **`exclude_none`** (`bool`) (기본값: `False`)

    값이 `None`인 필드를 제외할지 여부입니다.

- **`round_trip`** (`bool`) (기본값: `False`)

    직렬화와 검증의 왕복 변환 지원을 활성화할지 여부입니다.

- **`timedelta_mode`** (`Literal['iso8601', 'float']`) (기본값: `'iso8601'`)

    직렬화되는 timedelta의 형식입니다. 문자열 값 `'iso8601'`과 `'float'`를 받습니다.

    - `'iso8601'`은 timedelta를 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
    - `'float'`는 timedelta를 총 초 수로 직렬화합니다.

    !!! version "버전 v2.12에서 변경"
        이제는 `temporal_mode` 인수를 사용하는 것이 권장됩니다. `timedelta_mode`는 v3에서 사용 중단될 예정입니다.

- **`temporal_mode`** (`Literal['iso8601', 'seconds', 'milliseconds']`) (기본값: `'iso8601'`)

    [`datetime`](../../python/library/datetime.md#module-datetime) 모듈의 시간 관련 타입을 직렬화할 때의 형식입니다. 여기에는 다음이 포함됩니다.

    - [`datetime.datetime`](../../python/library/datetime.md#datetime.datetime)
    - [`datetime.date`](../../python/library/datetime.md#datetime.date)
    - [`datetime.time`](../../python/library/datetime.md#datetime.time)
    - [`datetime.timedelta`](../../python/library/datetime.md#datetime.timedelta)

    다음 중 하나일 수 있습니다.

    - `'iso8601'`은 날짜류 타입을 [ISO 8601 텍스트 형식](https://en.wikipedia.org/wiki/ISO_8601#Durations)으로 직렬화합니다.
    - `'milliseconds'`는 날짜류 타입을 에포크 이후의 밀리초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.
    - `'seconds'`는 날짜류 타입을 에포크 이후의 초 수를 나타내는 부동 소수점 숫자로 직렬화합니다.

    !!! version "버전 v2.12에서 추가"
        이 인수는 v3에서 사용 중단될 예정인 `timedelta_mode`를 대체합니다. `temporal_mode`는 다른 시간 관련 타입에 대해 더 많은 구성 가능성을 제공합니다. 이 인수는 `timedelta_mode`보다 우선합니다.

- **`bytes_mode`** (`Literal['utf8', 'base64', 'hex']`) (기본값: `'utf8'`)

    `bytes` 객체를 직렬화하는 방법으로, `'utf8'`, `'base64'` 또는 `'hex'`입니다.

- **`inf_nan_mode`** (`Literal['null', 'constants', 'strings']`) (기본값: `'constants'`)

    `Infinity`, `-Infinity`, `NaN` 값을 직렬화하는 방법으로, `'null'`, `'constants'` 또는 `'strings'`입니다.

- **`serialize_unknown`** (`bool`) (기본값: `False`)

    알 수 없는 타입의 직렬화를 시도합니다. `str(value)`가 사용되며, 실패하면 `"<Unserializable {value_type} object>"`가 사용됩니다.

- **`fallback`** (`Callable[[Any], Any] | None`) (기본값: `None`)

    알 수 없는 값을 만났을 때 호출할 함수이며, `None`이면 [`PydanticSerializationError`](#pydantic_core.PydanticSerializationError) 오류가 발생합니다.

- **`serialize_as_any`** (`bool`) (기본값: `False`)

    덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다.

- **`polymorphic_serialization`** (`bool | None`) (기본값: `None`)

    이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다.

- **`context`** (`Any | None`) (기본값: `None`)

    직렬화에 사용할 컨텍스트이며, 함수형 직렬화기에 [`info.context`](pydantic_core_schema.md#pydantic_core.core_schema.SerializationInfo.context)로 전달됩니다.

**예외:**

| 타입 | 설명 |
| --- | --- |
| `PydanticSerializationError` | 직렬화에 실패했고 `fallback` 함수가 제공되지 않은 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 직렬화된 Python 객체입니다. |
