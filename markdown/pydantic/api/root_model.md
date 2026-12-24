<!-- 원문: https://docs.pydantic.dev/2.14/api/root_model/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# RootModel

<a id="pydantic.root_model"></a>

RootModel 클래스와 타입 정의입니다.

## `RootModel` {#pydantic.root_model.RootModel}

```python
RootModel(root: RootModelRootType = PydanticUndefined, **data)
```

기반 클래스: `BaseModel`, `Generic[RootModelRootType]`

!!! abstract "사용법 문서"
    [`RootModel`과 사용자 정의 루트 타입](../concepts/models.md#rootmodel-and-custom-root-types)

모델의 루트 객체를 위한 Pydantic `BaseModel`입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `root` | `RootModelRootType` | 모델의 루트 객체입니다. |
| `__pydantic_root_model__` |  | 모델이 RootModel인지 여부입니다. |
| `__pydantic_private__` |  | 모델의 비공개 필드입니다. |
| `__pydantic_extra__` |  | 모델의 추가 필드입니다. |

소스 코드: [`pydantic/root_model.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/root_model.py#L62-L70)

### `model_construct` {#pydantic.root_model.RootModel.model_construct}

`classmethod`

```python
model_construct(
    root: RootModelRootType,
    _fields_set: set[str] | None = None,
) -> Self
```

제공된 루트 객체를 사용하여 새 모델을 만들고 설정된 필드 집합을 업데이트합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `root` | `RootModelRootType` | 모델의 루트 객체입니다. | *필수* |
| `_fields_set` | `set[str] \| None` | 업데이트할 필드의 집합입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Self` | 새 모델입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `NotImplemented` | 모델이 `RootModel`의 서브클래스가 아닌 경우입니다. |

소스 코드: [`pydantic/root_model.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/root_model.py#L74-L88)

### `model_dump` {#pydantic.root_model.RootModel.model_dump}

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
) -> Any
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
| `Any` | 모델의 딕셔너리 표현입니다. |

소스 코드: [`pydantic/root_model.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/root_model.py#L131-L179)
