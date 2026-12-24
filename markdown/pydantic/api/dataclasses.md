<!-- 원문: https://docs.pydantic.dev/2.14/api/dataclasses/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# Pydantic 데이터클래스

<a id="pydantic.dataclasses"></a>

검증을 수행하는 향상된 데이터클래스를 제공합니다.

## `dataclass` {#pydantic.dataclasses.dataclass}

```python
dataclass(
    *,
    init: Literal[False] = False,
    repr: bool = True,
    eq: bool = True,
    order: bool = False,
    unsafe_hash: bool = False,
    frozen: bool = False,
    config: ConfigDict | type[object] | None = None,
    validate_on_init: bool | None = None,
    kw_only: bool = ...,
    slots: bool = ...,
) -> Callable[[type[_T]], type[PydanticDataclass]]
dataclass(
    _cls: type[_T],
    *,
    init: Literal[False] = False,
    repr: bool = True,
    eq: bool = True,
    order: bool = False,
    unsafe_hash: bool = False,
    frozen: bool | None = None,
    config: ConfigDict | type[object] | None = None,
    validate_on_init: bool | None = None,
    kw_only: bool = ...,
    slots: bool = ...,
) -> type[PydanticDataclass]
dataclass(
    _cls: type[_T] | None = None,
    *,
    init: Literal[False] = False,
    repr: bool = True,
    eq: bool = True,
    order: bool = False,
    unsafe_hash: bool = False,
    frozen: bool | None = None,
    config: ConfigDict | type[object] | None = None,
    validate_on_init: bool | None = None,
    kw_only: bool = False,
    slots: bool = False,
) -> Callable[[type[_T]], type[PydanticDataclass]] | type[PydanticDataclass]
```

!!! abstract "사용법 문서"
    [`dataclasses`](../concepts/dataclasses.md)

Pydantic으로 향상된 데이터클래스를 만드는 데 사용하는 데코레이터입니다. 표준 Python `dataclass`와 비슷하지만 검증이 추가됩니다.

이 데코레이터는 [`@dataclasses.dataclass`](../../python/library/dataclasses.md#dataclasses.dataclass) 데코레이터와 비슷한 방식으로 사용해야 합니다.

Pydantic 데이터클래스는 `BaseModel`처럼 입력을 검증합니다. 이때 발생하는 [`ValidationError`](pydantic_core.md#pydantic_core.ValidationError)에는 거부된 각 값이 포함되며, [Logfire](../integrations/logfire.md)는 전체 검증 입력과 주변 트레이스 컨텍스트를 보존할 수 있습니다. [검증 오류 문제 해결](../errors/troubleshooting.md)을 참고하세요.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `_cls` | `type[_T] \| None` | 대상 `dataclass`입니다. | `None` |
| `init` | `Literal[False]` | `dataclasses.dataclass`와의 시그니처 호환성을 위해 포함되었으며, 적절한 경우 `dataclasses.dataclass`로 그대로 전달됩니다. pydantic이 자체 `__init__()` 함수를 삽입하므로, 지정하는 경우 `False`로 설정해야 합니다. | `False` |
| `repr` | `bool` | 필드를 `__repr__()` 출력에 포함할지 여부를 나타내는 불리언입니다. | `True` |
| `eq` | `bool` | 클래스에 `__eq__()` 메서드를 생성할지 결정합니다. | `True` |
| `order` | `bool` | `__lt__()` 같은 비교 매직 메서드를 생성할지 결정합니다. `__eq__()`는 해당하지 않습니다. | `False` |
| `unsafe_hash` | `bool` | `dataclasses.dataclass`에서와 같이 `__hash__()` 메서드를 클래스에 포함할지 결정합니다. | `False` |
| `frozen` | `bool \| None` | 생성된 클래스가 초기화된 후 어트리뷰트를 수정할 수 없는 'frozen' `dataclass`여야 하는지 결정합니다. 설정하지 않으면 제공된 `config` 인수의 값이 사용됩니다(그것도 없으면 기본값은 `False`입니다). | `None` |
| `config` | `ConfigDict \| type[object] \| None` | `dataclass`에 사용할 Pydantic 구성입니다. | `None` |
| `validate_on_init` | `bool \| None` | 하위 호환성을 위해 포함된 사용 중단된 매개변수입니다. V2에서는 모든 Pydantic 데이터클래스가 초기화 시 검증됩니다. | `None` |
| `kw_only` | `bool` | `__init__()` 메서드의 매개변수를 키워드로만 지정해야 하는지 결정합니다. 기본값은 `False`입니다. | `False` |
| `slots` | `bool` | 생성된 클래스가 인스턴스 생성 후 새 어트리뷰트를 추가할 수 없는 'slots' `dataclass`여야 하는지 결정합니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Callable[[type[_T]], type[PydanticDataclass]] \| type[PydanticDataclass]` | 클래스를 인수로 받아 Pydantic `dataclass`를 반환하는 데코레이터입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `AssertionError` | `init`이 `False`가 아니거나 `validate_on_init`이 `False`이면 발생합니다. |

소스 코드: [`pydantic/dataclasses.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/dataclasses.py#L65-L281)

## `rebuild_dataclass` {#pydantic.dataclasses.rebuild_dataclass}

```python
rebuild_dataclass(
    cls: type[PydanticDataclass],
    *,
    force: bool = False,
    raise_errors: bool = True,
    _parent_namespace_depth: int = 2,
    _types_namespace: MappingNamespace | None = None,
) -> bool | None
```

데이터클래스의 pydantic-core 스키마를 다시 빌드하려고 시도합니다.

스키마를 처음 빌드하려고 할 때 해석할 수 없었던 ForwardRef가 어노테이션 중에 있고 자동 재빌드가 실패한 경우에 필요할 수 있습니다.

`BaseModel.model_rebuild`와 유사합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `cls` | `type[PydanticDataclass]` | pydantic-core 스키마를 다시 빌드할 클래스입니다. | *필수* |
| `force` | `bool` | 스키마의 재빌드를 강제할지 여부이며, 기본값은 `False`입니다. | `False` |
| `raise_errors` | `bool` | 오류를 발생시킬지 여부이며, 기본값은 `True`입니다. | `True` |
| `_parent_namespace_depth` | `int` | 부모 네임스페이스의 깊이 수준이며, 기본값은 2입니다. | `2` |
| `_types_namespace` | `MappingNamespace \| None` | 타입 네임스페이스이며, 기본값은 `None`입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool \| None` | 스키마가 이미 "완전"하여 재빌드가 필요하지 않았으면 `None`을 반환합니다. |
| `bool \| None` | 재빌드가 *필요했으면*, 재빌드에 성공한 경우 `True`를, 그렇지 않으면 `False`를 반환합니다. |

소스 코드: [`pydantic/dataclasses.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/dataclasses.py#L308-L370)

## `is_pydantic_dataclass` {#pydantic.dataclasses.is_pydantic_dataclass}

```python
is_pydantic_dataclass(
    class_: type[Any],
    /,
) -> TypeGuard[type[PydanticDataclass]]
```

클래스가 pydantic 데이터클래스인지 여부입니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `class_` | `type[Any]` | 클래스입니다. | *필수* |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `TypeGuard[type[PydanticDataclass]]` | 클래스가 pydantic 데이터클래스이면 `True`, 그렇지 않으면 `False`입니다. |

소스 코드: [`pydantic/dataclasses.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/dataclasses.py#L373-L385)
