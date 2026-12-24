<!-- 원문: https://docs.pydantic.dev/2.14/api/type_adapter/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# TypeAdapter

<a id="pydantic.type_adapter.TypeAdapter"></a>

기반 클래스: `Generic[T]`

!!! abstract "사용법 문서"
    [`TypeAdapter`](../concepts/type_adapter.md)

타입 어댑터는 Python 타입을 기반으로 검증과 직렬화를 수행하는 유연한 방법을 제공합니다.

`TypeAdapter` 인스턴스는 `BaseModel` 인스턴스 메서드의 일부 기능을 그러한 메서드가 없는 타입(데이터클래스, 기본 타입 등)에 제공합니다.

**참고:** `TypeAdapter` 인스턴스는 타입이 아니며, 필드의 타입 어노테이션으로 사용할 수 없습니다.

**매개변수:**

- **`type`** (`TypeForm[T]`)

    `TypeAdapter`와 연관된 타입입니다.

- **`config`** (`ConfigDict | None`) (기본값: `None`)

    `TypeAdapter`의 구성으로, [`ConfigDict`](config.md#pydantic.config.ConfigDict)를 따르는 딕셔너리여야 합니다.

    !!! note
        사용하는 타입에 재정의할 수 없는 자체 구성이 있는 경우(예: `BaseModel`, `TypedDict`, `dataclass`) `TypeAdapter`를 인스턴스화할 때 구성을 제공할 수 없습니다. 이 경우 [`type-adapter-config-unused`](../errors/usage_errors.md#type-adapter-config-unused) 오류가 발생합니다.

- **`_parent_depth`** (`int`) (기본값: `2`)

    [부모 프레임](../../python/reference/datamodel.md#frame-objects)을 검색할 깊이입니다. 이 프레임은 스키마를 빌드하는 동안 전방 어노테이션을 해석할 때 사용되며, 이 프레임의 전역 변수와 지역 변수를 찾아봅니다. 기본값은 2이며, 이 경우 `TypeAdapter`가 인스턴스화된 프레임이 됩니다.

    !!! note
        이 매개변수의 이름이 밑줄로 시작하는 것은 비공개 성격임을 나타내고 사용을 권장하지 않기 위해서입니다. 마이너 버전에서 사용 중단될 수 있으므로, 동작이나 지원이 바뀔 가능성을 감수할 수 있는 경우에만 사용하는 것이 좋습니다. 내부적으로 `TypeAdapter` 클래스가 프레임을 가져오기 위해 호출을 한 번 더 하기 때문에 기본값은 2입니다.

- **`module`** (`str | None`) (기본값: `None`)

    제공된 경우 플러그인에 전달되는 모듈입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `core_schema` | `CoreSchema` | 타입의 코어 스키마입니다. |
| `validator` | `SchemaValidator \| PluggableSchemaValidator` | 타입의 스키마 검증기입니다. |
| `serializer` | `SchemaSerializer` | 타입의 스키마 직렬화기입니다. |
| `pydantic_complete` | `bool` | 타입의 코어 스키마가 성공적으로 빌드되었는지 여부입니다. |

??? info "네임스페이스 관리의 세부 사항과 구현 상세"

    여기에는 네임스페이스 관리에 관한 몇 가지 참고 사항과 `BaseModel`과의 미묘한 차이를 모았습니다.

    `BaseModel`은 자신의 `__module__`을 사용하여 정의된 위치를 알아낸 다음, 그 전역 변수에서 전방 참조를 해석할 심볼을 찾습니다. 반면 `TypeAdapter`는 임의의 객체로 초기화할 수 있는데, 이 객체는 타입이 아닐 수 있으므로 사용할 수 있는 `__module__`이 없을 수 있습니다. 그래서 대신 부모 스택 프레임의 전역 변수를 찾아봅니다.

    이 함수에 전달되는 `ns_resolver`는 어댑터로 감싸는 타입에 맞는 네임스페이스를 가지고 있어야 합니다. 이 네임스페이스를 구성하는 여러 방법은 `TypeAdapter.__init__`과 `TypeAdapter.rebuild`의 소스 코드를 참고하세요.

    이 방식은 전방 참조의 대상이 범위 안에 있는 모듈에서 이 함수가 호출되는 경우에는 동작하지만, 더 복잡한 경우에는 항상 동작하지는 않습니다.

    예를 들어 다음을 보겠습니다.

    ```python {title="a.py"}
    IntList = list[int]
    OuterDict = dict[str, 'IntList']
    ```

    ```python {test="skip" title="b.py"}
    from a import OuterDict

    from pydantic import TypeAdapter

    IntList = int  # replaces the symbol the forward reference is looking for
    v = TypeAdapter(OuterDict)
    v({'x': 1})  # should fail but doesn't
    ```

    `OuterDict`가 `BaseModel`이었다면 `a.py` 네임스페이스 안에서 전방 참조를 해석하므로 동작했을 것입니다. 하지만 `TypeAdapter(OuterDict)`는 `OuterDict`가 어느 모듈에서 왔는지 알 수 없습니다.

    다시 말해, *모든* 전방 참조가 우리가 호출된 모듈에 존재한다는 가정은 엄밀히 말해 항상 참은 아닙니다. 대부분의 경우에는 참이고 재귀 모델 등에서도 잘 동작하지만, `BaseModel`의 동작도 완벽하지 않으며 비슷한 방식으로 깨질 *수 있으므로*, 둘 중 어느 쪽이 옳거나 그르다고 할 수는 없습니다.

    하지만 적어도 이 동작은 `BaseModel`의 동작과 *미묘하게* 다릅니다.

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L160-L214)

## `rebuild` {#pydantic.type_adapter.TypeAdapter.rebuild}

```python
rebuild(
    *,
    force: bool = False,
    raise_errors: bool = True,
    _parent_namespace_depth: int = 2,
    _types_namespace: _namespace_utils.MappingNamespace | None = None,
) -> bool | None
```

어댑터 타입의 pydantic-core 스키마를 다시 빌드하려고 시도합니다.

스키마를 처음 빌드하려고 할 때 해석할 수 없었던 ForwardRef가 어노테이션 중에 있고 자동 재빌드가 실패한 경우에 필요할 수 있습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `force` | `bool` | 타입 어댑터 스키마의 재빌드를 강제할지 여부이며, 기본값은 `False`입니다. | `False` |
| `raise_errors` | `bool` | 오류를 발생시킬지 여부이며, 기본값은 `True`입니다. | `True` |
| `_parent_namespace_depth` | `int` | [부모 프레임](../../python/reference/datamodel.md#frame-objects)을 검색할 깊이입니다. 이 프레임은 스키마를 다시 빌드하는 동안 전방 어노테이션을 해석할 때 사용되며, 이 프레임의 지역 변수를 찾아봅니다. 기본값은 2이며, 이 경우 메서드가 호출된 프레임이 됩니다. | `2` |
| `_types_namespace` | `_namespace_utils.MappingNamespace \| None` | 부모 프레임의 지역 네임스페이스 대신 사용할 명시적인 타입 네임스페이스입니다. 기본값은 `None`입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool \| None` | 스키마가 이미 "완전"하여 재빌드가 필요하지 않았으면 `None`을 반환합니다. |
| `bool \| None` | 재빌드가 *필요했으면*, 재빌드에 성공한 경우 `True`를, 그렇지 않으면 `False`를 반환합니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L316-L360)

## `validate_python` {#pydantic.type_adapter.TypeAdapter.validate_python}

```python
validate_python(
    object: Any,
    /,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    from_attributes: bool | None = None,
    context: Any | None = None,
    experimental_allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> T
```

Python 객체를 모델에 대해 검증합니다.

[`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)는 거부된 위치와 값을 보고합니다. [Logfire](../integrations/logfire.md)로 검증을 기록하면 전체 객체와 트레이스 컨텍스트가 오류와 함께 보존됩니다. `TypeAdapter` 검증도 모델 검증과 같은 방식으로 수집됩니다([검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요).

**매개변수:**

- **`object`** (`Any`)

    모델에 대해 검증할 Python 객체입니다.

- **`strict`** (`bool | None`) (기본값: `None`)

    타입을 엄격하게 확인할지 여부입니다.

- **`extra`** (`ExtraValues | None`) (기본값: `None`)

    모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요.

- **`from_attributes`** (`bool | None`) (기본값: `None`)

    객체의 어트리뷰트에서 데이터를 추출할지 여부입니다.

- **`context`** (`Any | None`) (기본값: `None`)

    검증기에 전달할 추가 컨텍스트입니다.

- **`experimental_allow_partial`** (`bool | Literal['off', 'on', 'trailing-strings']`) (기본값: `False`)

    **실험적** 예를 들어 스트림을 처리하기 위해
    [부분 검증](../concepts/experimental.md#partial-validation)을 활성화할지 여부입니다.

    * False / 'off': 기본 동작이며, 부분 검증을 하지 않습니다.
    * True / 'on': 부분 검증을 활성화합니다.
    * 'trailing-strings': 부분 검증을 활성화하고 입력에서 끝부분의 문자열을 허용합니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다.

- **`by_name`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다.

!!! note
    `TypeAdapter`를 Pydantic `dataclass`와 함께 사용할 때 `from_attributes` 인수는 지원되지 않습니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 검증된 객체입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L362-L419)

## `validate_json` {#pydantic.type_adapter.TypeAdapter.validate_json}

```python
validate_json(
    data: str | bytes | bytearray,
    /,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    context: Any | None = None,
    experimental_allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> T
```

!!! abstract "사용법 문서"
    [JSON 파싱](../concepts/json.md#json-parsing)

JSON 문자열 또는 바이트를 모델에 대해 검증합니다.

이런 방식으로 검증하는 JSON은 외부 소스에서 오는 경우가 많으며, [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)가 소스의 형태가 바뀌었다는 첫 신호일 수 있습니다. [Logfire](../integrations/logfire.md)는 전체 문서와 트레이스 컨텍스트를 오류와 함께 보존합니다. [검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요.

**매개변수:**

- **`data`** (`str | bytes | bytearray`)

    모델에 대해 검증할 JSON 데이터입니다.

- **`strict`** (`bool | None`) (기본값: `None`)

    타입을 엄격하게 확인할지 여부입니다.

- **`extra`** (`ExtraValues | None`) (기본값: `None`)

    모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요.

- **`context`** (`Any | None`) (기본값: `None`)

    검증 중에 사용할 추가 컨텍스트입니다.

- **`experimental_allow_partial`** (`bool | Literal['off', 'on', 'trailing-strings']`) (기본값: `False`)

    **실험적** 예를 들어 스트림을 처리하기 위해
    [부분 검증](../concepts/experimental.md#partial-validation)을 활성화할지 여부입니다.

    * False / 'off': 기본 동작이며, 부분 검증을 하지 않습니다.
    * True / 'on': 부분 검증을 활성화합니다.
    * 'trailing-strings': 부분 검증을 활성화하고 입력에서 끝부분의 문자열을 허용합니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다.

- **`by_name`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 검증된 객체입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L421-L474)

## `validate_strings` {#pydantic.type_adapter.TypeAdapter.validate_strings}

```python
validate_strings(
    obj: Any,
    /,
    *,
    strict: bool | None = None,
    extra: ExtraValues | None = None,
    context: Any | None = None,
    experimental_allow_partial: bool | Literal['off', 'on', 'trailing-strings'] = False,
    by_alias: bool | None = None,
    by_name: bool | None = None,
) -> T
```

문자열 데이터를 담은 객체를 모델에 대해 검증합니다.

**매개변수:**

- **`obj`** (`Any`)

    검증할 문자열 데이터를 담은 객체입니다.

- **`strict`** (`bool | None`) (기본값: `None`)

    타입을 엄격하게 확인할지 여부입니다.

- **`extra`** (`ExtraValues | None`) (기본값: `None`)

    모델 검증 중 추가 데이터를 무시할지, 허용할지, 금지할지 여부입니다. 자세한 내용은 [`extra` 구성 값](config.md#pydantic.config.ConfigDict.extra)을 참고하세요.

- **`context`** (`Any | None`) (기본값: `None`)

    검증 중에 사용할 추가 컨텍스트입니다.

- **`experimental_allow_partial`** (`bool | Literal['off', 'on', 'trailing-strings']`) (기본값: `False`)

    **실험적** 예를 들어 스트림을 처리하기 위해
    [부분 검증](../concepts/experimental.md#partial-validation)을 활성화할지 여부입니다.

    * False / 'off': 기본 동작이며, 부분 검증을 하지 않습니다.
    * True / 'on': 부분 검증을 활성화합니다.
    * 'trailing-strings': 부분 검증을 활성화하고 입력에서 끝부분의 문자열을 허용합니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 별칭을 사용할지 여부입니다.

- **`by_name`** (`bool | None`) (기본값: `None`)

    제공된 입력 데이터를 검증할 때 필드의 이름을 사용할지 여부입니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `T` | 검증된 객체입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L476-L521)

## `get_default_value` {#pydantic.type_adapter.TypeAdapter.get_default_value}

```python
get_default_value(
    *,
    strict: bool | None = None,
    context: Any | None = None,
) -> Some[T] | None
```

감싼 타입의 기본값을 가져옵니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `strict` | `bool \| None` | 타입을 엄격하게 확인할지 여부입니다. | `None` |
| `context` | `Any \| None` | 검증기에 전달할 추가 컨텍스트입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Some[T] \| None` | 기본값이 있으면 `Some`으로 감싼 기본값이고, 없으면 None입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L523-L533)

## `dump_python` {#pydantic.type_adapter.TypeAdapter.dump_python}

```python
dump_python(
    instance: T,
    /,
    *,
    mode: Literal['json', 'python'] = 'python',
    include: IncEx | None = None,
    exclude: IncEx | None = None,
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

어댑터가 적용된 타입의 인스턴스를 Python 객체로 덤프합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `instance` | `T` | 직렬화할 Python 객체입니다. | *필수* |
| `mode` | `Literal['json', 'python']` | 출력 형식입니다. | `'python'` |
| `include` | `IncEx \| None` | 출력에 포함할 필드입니다. | `None` |
| `exclude` | `IncEx \| None` | 출력에서 제외할 필드입니다. | `None` |
| `by_alias` | `bool \| None` | 필드 이름에 별칭을 사용할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 설정되지 않은 필드를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값을 가진 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 None인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. 왕복 변환(round-tripping)에 유용할 수 있지만, 일반적으로는 전용 `round_trip` 매개변수를 대신 사용하는 것이 권장됩니다. | `False` |
| `round_trip` | `bool` | 직렬화된 데이터를 역직렬화와 호환되는 방식으로 출력할지 여부입니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 직렬화 오류를 처리하는 방법입니다. False/"none"은 오류를 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수입니다. 제공되지 않으면 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |
| `context` | `Any \| None` | 직렬화기에 전달할 추가 컨텍스트입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 직렬화된 객체입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L535-L597)

## `dump_json` {#pydantic.type_adapter.TypeAdapter.dump_json}

```python
dump_json(
    instance: T,
    /,
    *,
    indent: int | None = None,
    ensure_ascii: bool = False,
    include: IncEx | None = None,
    exclude: IncEx | None = None,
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

!!! abstract "사용법 문서"
    [JSON 직렬화](../concepts/json.md#json-serialization)

어댑터가 적용된 타입의 인스턴스를 JSON으로 직렬화합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `instance` | `T` | 직렬화할 인스턴스입니다. | *필수* |
| `indent` | `int \| None` | JSON 들여쓰기에 사용할 공백의 수입니다. | `None` |
| `ensure_ascii` | `bool` | `True`이면 출력에서 입력의 모든 비ASCII 문자가 이스케이프됨이 보장됩니다. `False`(기본값)이면 이러한 문자는 있는 그대로 출력됩니다. | `False` |
| `include` | `IncEx \| None` | 포함할 필드입니다. | `None` |
| `exclude` | `IncEx \| None` | 제외할 필드입니다. | `None` |
| `by_alias` | `bool \| None` | 필드 이름에 별칭을 사용할지 여부입니다. | `None` |
| `exclude_unset` | `bool` | 설정되지 않은 필드를 제외할지 여부입니다. | `False` |
| `exclude_defaults` | `bool` | 기본값을 가진 필드를 제외할지 여부입니다. | `False` |
| `exclude_none` | `bool` | 값이 `None`인 필드를 제외할지 여부입니다. | `False` |
| `exclude_computed_fields` | `bool` | 계산 필드를 제외할지 여부입니다. 왕복 변환(round-tripping)에 유용할 수 있지만, 일반적으로는 전용 `round_trip` 매개변수를 대신 사용하는 것이 권장됩니다. | `False` |
| `round_trip` | `bool` | 왕복 변환을 보장하기 위해 인스턴스를 직렬화하고 역직렬화할지 여부입니다. | `False` |
| `warnings` | `bool \| Literal['none', 'warn', 'error']` | 직렬화 오류를 처리하는 방법입니다. False/"none"은 오류를 무시하고, True/"warn"은 오류를 로그로 남기며, "error"는 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError)를 발생시킵니다. | `True` |
| `fallback` | `Callable[[Any], Any] \| None` | 알 수 없는 값을 만났을 때 호출할 함수입니다. 제공되지 않으면 [`PydanticSerializationError`](pydantic_core.md#pydantic_core.PydanticSerializationError) 오류가 발생합니다. | `None` |
| `serialize_as_any` | `bool` | 덕 타이핑 직렬화 동작으로 필드를 직렬화할지 여부입니다. | `False` |
| `polymorphic_serialization` | `bool \| None` | 이 호출에 모델과 데이터클래스의 다형적 직렬화를 사용할지 여부입니다. | `None` |
| `context` | `Any \| None` | 직렬화기에 전달할 추가 컨텍스트입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bytes` | 주어진 인스턴스의 JSON 표현(바이트)입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L599-L668)

## `json_schema` {#pydantic.type_adapter.TypeAdapter.json_schema}

```python
json_schema(
    *,
    by_alias: bool | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
    schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema,
    mode: JsonSchemaMode = 'validation',
) -> dict[str, Any]
```

어댑터가 적용된 타입의 JSON 스키마를 생성합니다.

**매개변수:**

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    $ref 문자열을 생성하는 데 사용되는 형식 문자열입니다.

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
| `dict[str, Any]` | 딕셔너리 형태의 모델 JSON 스키마입니다. |

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L670-L710)

## `json_schemas` {#pydantic.type_adapter.TypeAdapter.json_schemas}

`staticmethod`

```python
json_schemas(
    inputs: Iterable[tuple[JsonSchemaKeyT, JsonSchemaMode, TypeAdapter[Any]]],
    /,
    *,
    by_alias: bool | None = None,
    title: str | None = None,
    description: str | None = None,
    ref_template: str = DEFAULT_REF_TEMPLATE,
    union_format: Literal['any_of', 'primitive_type_array'] = 'any_of',
    schema_generator: type[GenerateJsonSchema] = GenerateJsonSchema,
) -> tuple[dict[tuple[JsonSchemaKeyT, JsonSchemaMode], JsonSchemaValue], JsonSchemaValue]
```

여러 타입 어댑터의 정의를 포함하는 JSON 스키마를 생성합니다.

**매개변수:**

- **`inputs`** (`Iterable[tuple[JsonSchemaKeyT, JsonSchemaMode, TypeAdapter[Any]]]`)

    스키마 생성의 입력입니다. 처음 두 항목은 (첫 번째) 출력 매핑의 키가 되고, 타입 어댑터는 출력 JSON 스키마의 정의로 변환되는 코어 스키마를 제공합니다.

- **`by_alias`** (`bool | None`) (기본값: `None`)

    생성된 JSON 스키마에서 필드 별칭을 키로 사용할지 여부입니다. `None`(기본값)이면 구성에서 비활성화하지 않는 한(즉 검증 스키마의 경우 `validate_by_alias=False`) 별칭이 사용됩니다. 명시적인 값은 구성보다 우선합니다.

- **`title`** (`str | None`) (기본값: `None`)

    스키마의 제목입니다.

- **`description`** (`str | None`) (기본값: `None`)

    스키마의 설명입니다.

- **`ref_template`** (`str`) (기본값: `DEFAULT_REF_TEMPLATE`)

    $ref 문자열을 생성하는 데 사용되는 형식 문자열입니다.

- **`union_format`** (`Literal['any_of', 'primitive_type_array']`) (기본값: `'any_of'`)

    유니온의 스키마를 하나로 결합할 때 사용할 형식입니다. 다음 중 하나일 수 있습니다.

    - `'any_of'`: [`anyOf`](https://json-schema.org/understanding-json-schema/reference/combining#anyOf)
    키워드를 사용하여 스키마를 결합합니다(기본값).
    - `'primitive_type_array'`: [`type`](https://json-schema.org/understanding-json-schema/reference/type)
    키워드를 조합의 각 타입을 담은 문자열 배열로 사용합니다. 스키마 중 하나라도 기본 타입(`string`, `boolean`,
    `null`, `integer` 또는 `number`)이 아니거나 제약 조건/메타데이터를 포함하면 `any_of`로 대체됩니다.

- **`schema_generator`** (`type[GenerateJsonSchema]`) (기본값: `GenerateJsonSchema`)

    스키마를 만드는 데 사용되는 생성기 클래스입니다.

**반환값:**

- `tuple[dict[tuple[JsonSchemaKeyT, JsonSchemaMode], JsonSchemaValue], JsonSchemaValue]`

    다음으로 이루어진 튜플입니다.

    - 첫 번째 요소는 키가 JSON 스키마 키 타입과 JSON 모드의 튜플이고, 값이 그 입력 쌍에 대응하는
        JSON 스키마인 딕셔너리입니다. (이 스키마에는 두 번째로 반환되는 요소에 정의된 정의를 가리키는
        JsonRef 참조가 있을 수 있습니다.)
    - 두 번째 요소는 첫 번째로 반환되는 요소에서 참조하는 모든 정의와 선택적인 title 및 description
        키를 담은 JSON 스키마입니다.

소스 코드: [`pydantic/type_adapter.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/type_adapter.py#L712-L780)
