<!-- 원문: https://docs.pydantic.dev/2.14/api/annotated_handlers/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 어노테이션 핸들러

<a id="pydantic.annotated_handlers"></a>

`__get_pydantic_core_schema__`와 `__get_pydantic_json_schema__`에 사용하는 타입 어노테이션입니다.

## `GetJsonSchemaHandler` {#pydantic.annotated_handlers.GetJsonSchemaHandler}

다음 JSON 스키마 생성 함수를 호출하기 위한 핸들러입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `mode` | `JsonSchemaMode` | JSON 스키마 모드이며, `validation` 또는 `serialization`일 수 있습니다. |

### `resolve_ref_schema` {#pydantic.annotated_handlers.GetJsonSchemaHandler.resolve_ref_schema}

```python
resolve_ref_schema(maybe_ref_json_schema: JsonSchemaValue, /) -> JsonSchemaValue
```

`{"$ref": ...}` 스키마의 실제 스키마를 가져옵니다. 주어진 스키마가 `$ref` 스키마가 아니면 그대로 반환됩니다. 따라서 이 함수를 호출하기 전에 확인할 필요가 없습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `maybe_ref_json_schema` | `JsonSchemaValue` | `$ref` 스키마일 수 있는 JsonSchemaValue입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `LookupError` | ref를 찾지 못한 경우입니다. |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `JsonSchemaValue` | `JsonSchemaValue` | `$ref`가 없는 JsonSchemaValue입니다. |

소스 코드: [`pydantic/annotated_handlers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/annotated_handlers.py#L50-L64)

## `GetCoreSchemaHandler` {#pydantic.annotated_handlers.GetCoreSchemaHandler}

다음 CoreSchema 스키마 생성 함수를 호출하기 위한 핸들러입니다.

### `field_name` {#pydantic.annotated_handlers.GetCoreSchemaHandler.field_name}

`property`

```python
field_name: str | None
```

이 검증기에 가장 가까운 필드의 이름을 가져옵니다.

### `generate_schema` {#pydantic.annotated_handlers.GetCoreSchemaHandler.generate_schema}

```python
generate_schema(source_type: Any, /) -> core_schema.CoreSchema
```

현재 컨텍스트와 관련 없는 스키마를 생성합니다. 예를 들어 시퀀스의 스키마 생성을 처리하면서 그 항목의 스키마를 생성하려는 경우 이 함수를 사용하세요. 그렇지 않으면 시퀀스 자체에 적용하려던 `min_length` 제약 조건을 그 항목에 적용하는 것과 같은 일이 생길 수 있습니다!

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `source_type` | `Any` | 입력 타입입니다. | *필수* |

**반환값:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `CoreSchema` | `core_schema.CoreSchema` | 생성된 `pydantic-core` CoreSchema입니다. |

소스 코드: [`pydantic/annotated_handlers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/annotated_handlers.py#L85-L98)

### `resolve_ref_schema` {#pydantic.annotated_handlers.GetCoreSchemaHandler.resolve_ref_schema}

```python
resolve_ref_schema(
    maybe_ref_schema: core_schema.CoreSchema,
    /,
) -> core_schema.CoreSchema
```

`definition-ref` 스키마의 실제 스키마를 가져옵니다. 주어진 스키마가 `definition-ref` 스키마가 아니면 그대로 반환됩니다. 따라서 이 함수를 호출하기 전에 확인할 필요가 없습니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `maybe_ref_schema` | `core_schema.CoreSchema` | `ref` 기반이거나 그렇지 않은 `CoreSchema`입니다. | *필수* |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `LookupError` | `ref`를 찾지 못한 경우입니다. |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `core_schema.CoreSchema` | 구체적인 `CoreSchema`입니다. |

소스 코드: [`pydantic/annotated_handlers.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/annotated_handlers.py#L100-L114)
