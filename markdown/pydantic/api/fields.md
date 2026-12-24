<!-- 원문: https://docs.pydantic.dev/2.14/api/fields/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 필드

<a id="pydantic.fields"></a>

모델에 필드를 정의합니다.

## `Field` {#pydantic.fields.Field}

```python
Field(
    default: EllipsisType,
    *,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: bool | None = _Unset,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> Any
Field(
    default: Any,
    *,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: Literal[True],
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> Any
Field(
    default: _T,
    *,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: Literal[False] = ...,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> _T
Field(
    *,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any],
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: Literal[True],
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> Any
Field(
    *,
    default_factory: Callable[[], _T] | Callable[[dict[str, Any]], _T],
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: Literal[False] | None = _Unset,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> _T
Field(
    *,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: bool | None = _Unset,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> Any
Field(
    default: Any = PydanticUndefined,
    *,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any] | None = _Unset,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: bool | None = _Unset,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    strict: bool | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] = _Unset,
    fail_fast: bool | None = _Unset,
    **extra: Unpack[_EmptyKwargs],
) -> Any
```

!!! abstract "사용법 문서"
    [필드](../concepts/fields.md)

구성할 수 있는 객체를 위한 필드를 만듭니다.

모델 스키마 또는 복잡한 검증을 위해 필드에 관한 추가 정보를 제공하는 데 사용됩니다. 일부 인수는 숫자 필드(`int`, `float`, `Decimal`)에만 적용되고, 일부는 `str`에만 적용됩니다.

!!! note "Note"
    - 모든 `_Unset` 객체는 `FieldInfo` 생성자의 해당 기본값으로 대체됩니다.

**매개변수:**

- **`default`** (`Any`) (기본값: `PydanticUndefined`)

    필드가 설정되지 않은 경우의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | Callable[[dict[str, Any]], Any] | None`) (기본값: `_Unset`)

    기본값을 생성하는 콜러블입니다. 콜러블은 인수를 받지 않거나(이 경우 그대로 호출됩니다) 이미 검증된 데이터를 담은 단일 인수를 받을 수 있습니다.

- **`alias`** (`str | None`) (기본값: `_Unset`)

    별칭으로 검증하거나 직렬화할 때 어트리뷰트에 사용할 이름입니다. 스네이크 표기법과 카멜 표기법 사이를 변환하는 것과 같은 용도로 자주 사용됩니다.

- **`alias_priority`** (`int | None`) (기본값: `_Unset`)

    별칭의 우선순위입니다. 별칭 생성기의 사용 여부에 영향을 줍니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`) (기본값: `_Unset`)

    `alias`와 같지만 직렬화가 아닌 검증에만 영향을 줍니다.

- **`serialization_alias`** (`str | None`) (기본값: `_Unset`)

    `alias`와 같지만 검증이 아닌 직렬화에만 영향을 줍니다.

- **`title`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 제목입니다.

- **`field_title_generator`** (`Callable[[str, FieldInfo], str] | None`) (기본값: `_Unset`)

    필드의 이름과 정보를 받아 그 제목을 반환하는 콜러블입니다.

- **`description`** (`str | None`) (기본값: `_Unset`)

    사람이 읽을 수 있는 설명입니다.

- **`examples`** (`list[Any] | None`) (기본값: `_Unset`)

    이 필드의 예시 값입니다.

- **`exclude`** (`bool | None`) (기본값: `_Unset`)

    필드를 모델 직렬화에서 제외할지 여부입니다.

- **`exclude_if`** (`Callable[[Any], bool] | None`) (기본값: `_Unset`)

    직렬화 중 필드의 값에 따라 그 필드를 제외할지 결정하는 콜러블입니다.

- **`discriminator`** (`str | types.Discriminator | None`) (기본값: `_Unset`)

    태그된 유니온에서 타입을 판별하기 위한 필드 이름 또는 Discriminator입니다.

- **`deprecated`** (`Deprecated | str | bool | None`) (기본값: `_Unset`)

    사용 중단 메시지, `warnings.deprecated` 또는 `typing_extensions.deprecated` 백포트의 인스턴스, 또는 불리언입니다. `True`이면 필드에 접근할 때 기본 사용 중단 메시지가 출력됩니다.

- **`json_schema_extra`** (`JsonDict | Callable[[JsonDict], None] | None`) (기본값: `_Unset`)

    추가 JSON 스키마 프로퍼티를 제공하는 딕셔너리 또는 콜러블입니다.

- **`frozen`** (`bool | None`) (기본값: `_Unset`)

    필드가 동결(frozen)되었는지 여부입니다. 참이면 인스턴스에서 값을 변경하려고 할 때 오류가 발생합니다.

- **`validate_default`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 인스턴스를 만들 때마다 기본값에 검증을 적용합니다. 그렇지 않으면 성능상의 이유로 필드의 기본값을 신뢰하고 검증하지 않습니다.

- **`repr`** (`bool`) (기본값: `_Unset`)

    필드를 `__repr__` 출력에 포함할지 여부를 나타내는 불리언입니다.

- **`init`** (`bool | None`) (기본값: `_Unset`)

    필드를 데이터클래스의 생성자에 포함할지 여부입니다. (데이터클래스에만 적용됩니다.)

- **`init_var`** (`bool | None`) (기본값: `_Unset`)

    필드를 데이터클래스의 생성자에*만* 포함할지 여부입니다. (데이터클래스에만 적용됩니다.)

- **`kw_only`** (`bool | None`) (기본값: `_Unset`)

    필드가 데이터클래스 생성자에서 키워드 전용 인수여야 하는지 여부입니다. (데이터클래스에만 적용됩니다.)

- **`coerce_numbers_to_str`** (`bool | None`) (기본값: `_Unset`)

    모든 `Number` 타입을 `str`로 강제 변환할 수 있게 할지 여부입니다(`strict` 모드에서는 적용되지 않습니다).

- **`strict`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 필드에 엄격한 검증이 적용됩니다. 자세한 내용은 [엄격 모드](../concepts/strict_mode.md)를 참고하세요.

- **`gt`** (`annotated_types.SupportsGt | None`) (기본값: `_Unset`)

    초과. 설정하면 값이 이보다 커야 합니다. 숫자에만 적용할 수 있습니다.

- **`ge`** (`annotated_types.SupportsGe | None`) (기본값: `_Unset`)

    이상. 설정하면 값이 이보다 크거나 같아야 합니다. 숫자에만 적용할 수 있습니다.

- **`lt`** (`annotated_types.SupportsLt | None`) (기본값: `_Unset`)

    미만. 설정하면 값이 이보다 작아야 합니다. 숫자에만 적용할 수 있습니다.

- **`le`** (`annotated_types.SupportsLe | None`) (기본값: `_Unset`)

    이하. 설정하면 값이 이보다 작거나 같아야 합니다. 숫자에만 적용할 수 있습니다.

- **`multiple_of`** (`float | None`) (기본값: `_Unset`)

    값이 이 수의 배수여야 합니다. 숫자에만 적용할 수 있습니다.

- **`min_length`** (`int | None`) (기본값: `_Unset`)

    이터러블의 최소 길이입니다.

- **`max_length`** (`int | None`) (기본값: `_Unset`)

    이터러블의 최대 길이입니다.

- **`pattern`** (`str | re.Pattern[str] | None`) (기본값: `_Unset`)

    문자열의 패턴(정규식)입니다.

- **`allow_inf_nan`** (`bool | None`) (기본값: `_Unset`)

    `inf`, `-inf`, `nan`을 허용합니다. float와 [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 숫자에만 적용할 수 있습니다.

- **`max_digits`** (`int | None`) (기본값: `_Unset`)

    [`Decimal`](../../python/library/decimal.md#decimal.Decimal) 숫자에 허용되는 최대 자릿수입니다.

- **`decimal_places`** (`int | None`) (기본값: `_Unset`)

    숫자에 허용되는 최대 소수 자릿수입니다.

- **`union_mode`** (`Literal['smart', 'left_to_right']`) (기본값: `_Unset`)

    유니온을 검증할 때 적용할 전략입니다. `smart`(기본값) 또는 `left_to_right`일 수 있습니다. 자세한 내용은 [유니온 모드](../concepts/unions.md#union-modes)를 참고하세요.

- **`fail_fast`** (`bool | None`) (기본값: `_Unset`)

    `True`이면 첫 번째 오류에서 검증이 중지됩니다. `False`이면 모든 검증 오류가 수집됩니다. 이 옵션은 이터러블 타입(list, tuple, set, frozenset)에만 적용할 수 있습니다.

- **`extra`** (`Unpack[_EmptyKwargs]`) (기본값: `{}`)

    (사용 중단) JSON 스키마에 포함될 추가 필드입니다.

    !!! warning "사용 중단"
        `extra` 키워드 인수는 사용 중단되었습니다. 대신 `json_schema_extra`를 사용하세요.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 새 [`FieldInfo`](#pydantic.fields.FieldInfo)입니다. 타입 어노테이션이 있는 필드에 `Field`를 사용해도 타입 오류가 발생하지 않도록 반환 어노테이션은 `Any`입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1327-L1552)

## `FieldInfo` {#pydantic.fields.FieldInfo}

```python
FieldInfo(
    *,
    annotation: TypeForm[Any] | None = _Unset,
    default: Any = _Unset,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any] | None = _Unset,
    alias: str | None = _Unset,
    alias_priority: int | None = _Unset,
    validation_alias: str | AliasPath | AliasChoices | None = _Unset,
    serialization_alias: str | None = _Unset,
    title: str | None = _Unset,
    field_title_generator: Callable[[str, FieldInfo], str] | None = _Unset,
    description: str | None = _Unset,
    examples: list[Any] | None = _Unset,
    exclude: bool | None = _Unset,
    exclude_if: Callable[[Any], bool] | None = _Unset,
    discriminator: str | types.Discriminator | None = _Unset,
    deprecated: Deprecated | str | bool | None = _Unset,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = _Unset,
    frozen: bool | None = _Unset,
    validate_default: bool | None = _Unset,
    repr: bool = _Unset,
    init: bool | None = _Unset,
    init_var: bool | None = _Unset,
    kw_only: bool | None = _Unset,
    pattern: str | re.Pattern[str] | None = _Unset,
    coerce_numbers_to_str: bool | None = _Unset,
    strict: bool | None = _Unset,
    gt: annotated_types.SupportsGt | None = _Unset,
    ge: annotated_types.SupportsGe | None = _Unset,
    lt: annotated_types.SupportsLt | None = _Unset,
    le: annotated_types.SupportsLe | None = _Unset,
    multiple_of: float | None = _Unset,
    min_length: int | None = _Unset,
    max_length: int | None = _Unset,
    allow_inf_nan: bool | None = _Unset,
    max_digits: int | None = _Unset,
    decimal_places: int | None = _Unset,
    union_mode: Literal['smart', 'left_to_right'] | None = _Unset,
    fail_fast: bool | None = _Unset,
    **kwargs: Any,
)
```

기반 클래스: `_repr.Representation`

이 클래스는 필드에 관한 정보를 담습니다.

`FieldInfo`는 [`Field()`](#pydantic.fields.Field) 함수를 명시적으로 사용했는지와 관계없이 모든 필드 정의에 사용됩니다.

!!! warning
    `FieldInfo` 클래스는 Pydantic 모델 또는 데이터클래스의 필드에 관한 정보를 제공하기 위한 것입니다. `FieldInfo` 인스턴스는 직접 인스턴스화하거나 변경해서는 안 됩니다.

    다른 모델에서 새 모델을 파생시켜야 하고 `FieldInfo` 인스턴스를 변경하려는 경우 이 [동적 모델 예제](../examples/dynamic_models.md)를 참고하세요.

**어트리뷰트:**

- **`annotation`** (`TypeForm[Any] | None`)

    필드의 타입 어노테이션입니다.

- **`default`** (`Any`)

    필드의 기본값입니다.

- **`default_factory`** (`Callable[[], Any] | Callable[[dict[str, Any]], Any] | None`)

    기본값을 생성하는 콜러블입니다. 콜러블은 인수를 받지 않거나(이 경우 그대로 호출됩니다) 이미 검증된 데이터를 담은 단일 인수를 받을 수 있습니다.

- **`alias`** (`str | None`)

    필드의 별칭 이름입니다.

- **`alias_priority`** (`int | None`)

    필드 별칭의 우선순위입니다.

- **`validation_alias`** (`str | AliasPath | AliasChoices | None`)

    필드의 검증 별칭입니다.

- **`serialization_alias`** (`str | None`)

    필드의 직렬화 별칭입니다.

- **`title`** (`str | None`)

    필드의 제목입니다.

- **`field_title_generator`** (`Callable[[str, FieldInfo], str] | None`)

    필드의 이름과 정보를 받아 그 제목을 반환하는 콜러블입니다.

- **`description`** (`str | None`)

    필드의 설명입니다.

- **`examples`** (`list[Any] | None`)

    필드의 예시 리스트입니다.

- **`exclude`** (`bool | None`)

    필드를 모델 직렬화에서 제외할지 여부입니다.

- **`exclude_if`** (`Callable[[Any], bool] | None`)

    직렬화 중 필드의 값에 따라 그 필드를 제외할지 결정하는 콜러블입니다.

- **`discriminator`** (`str | types.Discriminator | None`)

    태그된 유니온에서 타입을 판별하기 위한 필드 이름 또는 Discriminator입니다.

- **`deprecated`** (`Deprecated | str | bool | None`)

    사용 중단 메시지, `warnings.deprecated` 또는 `typing_extensions.deprecated` 백포트의 인스턴스, 또는 불리언입니다. `True`이면 필드에 접근할 때 기본 사용 중단 메시지가 출력됩니다.

- **`json_schema_extra`** (`JsonDict | Callable[[JsonDict], None] | None`)

    추가 JSON 스키마 프로퍼티를 제공하는 딕셔너리 또는 콜러블입니다.

- **`frozen`** (`bool | None`)

    필드가 동결되었는지 여부입니다.

- **`validate_default`** (`bool | None`)

    필드의 기본값을 검증할지 여부입니다.

- **`repr`** (`bool`)

    필드를 모델의 표현에 포함할지 여부입니다.

- **`init`** (`bool | None`)

    필드를 데이터클래스의 생성자에 포함할지 여부입니다.

- **`init_var`** (`bool | None`)

    필드를 데이터클래스의 생성자에*만* 포함하고 저장하지 않을지 여부입니다.

- **`kw_only`** (`bool | None`)

    필드가 데이터클래스 생성자에서 키워드 전용 인수여야 하는지 여부입니다.

- **`metadata`** (`list[Any]`)

    메타데이터 리스트입니다. `FieldInfo`의 직접적인 어트리뷰트로 표현되지 않는 모든 데이터를 담으며, 다음이 포함됩니다.

    * `gt`나 `min_length` 같은 타입별 제약 조건(`annotated_types.Gt` 같은 메타데이터 클래스로 변환됩니다).
    * [`Annotated`](../../python/library/typing.md#typing.Annotated) 메타데이터 안에서 사용된 그 밖의 임의의 객체
      (예: [사용자 정의 타입 핸들러](../concepts/types.md#as-an-annotation) 또는 Pydantic이 인식하지 못하는 객체).

예상되는 인수에 대한 자세한 내용은 `pydantic.fields.Field`의 시그니처를 참고하세요. 알 수 없는 키워드 인수는 하위 호환성을 위해 허용되며 무시됩니다.

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L220-L460)

### `deprecation_message` {#pydantic.fields.FieldInfo.deprecation_message}

`property`

```python
deprecation_message: str | None
```

출력할 사용 중단 메시지이며, 설정되지 않은 경우 `None`입니다.

### `default_factory_takes_validated_data` {#pydantic.fields.FieldInfo.default_factory_takes_validated_data}

`property`

```python
default_factory_takes_validated_data: bool | None
```

제공된 기본값 팩토리 콜러블에 검증된 데이터 매개변수가 있는지 여부입니다.

기본값 팩토리가 설정되지 않은 경우 `None`을 반환합니다.

### `get_default` {#pydantic.fields.FieldInfo.get_default}

```python
get_default(
    *,
    call_default_factory: Literal[True],
    validated_data: dict[str, Any] | None = None,
) -> Any
get_default(*, call_default_factory: Literal[False] = ...) -> Any
get_default(
    *,
    call_default_factory: bool = False,
    validated_data: dict[str, Any] | None = None,
) -> Any
```

기본값을 가져옵니다.

default_factory가 있는 경우 이를 호출할지에 대한 옵션을 제공합니다. 호출하면 피하고 싶은 부작용이 생길 수 있기 때문입니다. 그러나 반드시 호출해야 하는 때도 있습니다(즉 `model_construct`로 모델을 인스턴스화할 때).

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `call_default_factory` | `bool` | 기본값 팩토리를 호출할지 여부입니다. | `False` |
| `validated_data` | `dict[str, Any] \| None` | 기본값 팩토리에 전달할, 이미 검증된 데이터입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 기본값입니다. 요청된 경우 기본값 팩토리를 호출하며, 설정되지 않은 경우 `PydanticUndefined`입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L901-L921)

### `is_required` {#pydantic.fields.FieldInfo.is_required}

```python
is_required() -> bool
```

필드가 필수인지(즉 기본값이나 팩토리가 없는지) 확인합니다.

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `bool` | 필드가 필수이면 `True`, 그렇지 않으면 `False`입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L923-L929)

### `asdict` {#pydantic.fields.FieldInfo.asdict}

```python
asdict() -> _FieldInfoAsDict
```

`FieldInfo` 인스턴스의 딕셔너리 표현을 반환합니다.

반환되는 값은 세 항목으로 이루어진 딕셔너리입니다.

* `annotation`: 필드의 타입 어노테이션입니다.
* `metadata`: 메타데이터 리스트입니다.
* `attributes`: 나머지 `FieldInfo` 어트리뷰트와 그 값의 매핑입니다(예: `alias`, `title`).

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L978-L991)

## `PrivateAttr` {#pydantic.fields.PrivateAttr}

```python
PrivateAttr(default: _T, *, init: Literal[False] = False) -> _T
PrivateAttr(
    *,
    default_factory: Callable[[], _T] | Callable[[dict[str, Any]], _T],
    init: Literal[False] = False,
) -> _T
PrivateAttr(*, init: Literal[False] = False) -> Any
PrivateAttr(
    default: Any = PydanticUndefined,
    *,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any] | None = None,
    init: Literal[False] = False,
) -> Any
```

!!! abstract "사용법 문서"
    [비공개 모델 어트리뷰트](../concepts/models.md#private-model-attributes)

어트리뷰트가 비공개 용도이며 일반적인 검증/직렬화 중에 처리되지 않음을 나타냅니다.

비공개 어트리뷰트는 Pydantic이 검증하지 않으므로, 타입에 안전하게 사용되도록 하는 것은 사용자의 책임입니다.

비공개 어트리뷰트는 모델의 `__private_attributes__`에 저장됩니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `default` | `Any` | 어트리뷰트의 기본값입니다. 기본값은 Undefined입니다. | `PydanticUndefined` |
| `default_factory` | `Callable[[], Any] \| Callable[[dict[str, Any]], Any] \| None` | 기본값을 생성하는 콜러블입니다. 콜러블은 인수를 받지 않거나(이 경우 그대로 호출됩니다) 검증된 데이터(모델의 [`__dict__`](../../python/reference/datamodel.md#object.__dict__))와 이미 초기화된 비공개 어트리뷰트를 담은 단일 인수를 받을 수 있습니다. `default`와 `default_factory`를 모두 설정하면 오류가 발생합니다. | `None` |
| `init` | `Literal[False]` | 어트리뷰트를 데이터클래스의 생성자에 포함할지 여부입니다. 항상 `False`입니다. | `False` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | [`ModelPrivateAttr`](#pydantic.fields.ModelPrivateAttr) 클래스의 인스턴스입니다. |

**예외:**

| 타입 | 설명 |
| --- | --- |
| `TypeError` | `default`와 `default_factory`가 모두 설정된 경우입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1687-L1722)

## `ModelPrivateAttr` {#pydantic.fields.ModelPrivateAttr}

```python
ModelPrivateAttr(
    default: Any = PydanticUndefined,
    *,
    default_factory: Callable[[], Any] | Callable[[dict[str, Any]], Any] | None = None,
)
```

기반 클래스: `_repr.Representation`

클래스 모델의 비공개 어트리뷰트를 위한 디스크립터입니다.

!!! warning
    일반적으로 `ModelPrivateAttr` 인스턴스를 직접 만들지 말고, 대신 [`PrivateAttr()`](#pydantic.fields.PrivateAttr) 함수를 사용해야 합니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `default` |  | 제공되지 않은 경우의 어트리뷰트 기본값입니다. |
| `default_factory` |  | 기본값을 생성하는 콜러블입니다. 콜러블은 인수를 받지 않거나(이 경우 그대로 호출됩니다) 검증된 데이터(모델의 [`__dict__`](../../python/reference/datamodel.md#object.__dict__))와 이미 초기화된 비공개 어트리뷰트를 담은 단일 인수를 받을 수 있습니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1575-L1586)

<a id="pydantic.fields.ModelPrivateAttr.__getattr__"></a>

### `__getattr__`

```python
__getattr__(item: str) -> Any
```

이 함수는 비공개 어트리뷰트의 기본값이 디스크립터일 때 위임이 예상대로 이루어지도록 하여 사용자 정의 디스크립터와의 호환성을 높입니다.

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1591-L1598)

<a id="pydantic.fields.ModelPrivateAttr.__set_name__"></a>

### `__set_name__`

```python
__set_name__(cls: type[Any], name: str) -> None
```

https://peps.python.org/pep-0487 에 정의된 `__set_name__` 프로토콜을 유지합니다.

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1600-L1607)

### `default_factory_takes_validated_data` {#pydantic.fields.ModelPrivateAttr.default_factory_takes_validated_data}

`property`

```python
default_factory_takes_validated_data: bool | None
```

제공된 기본값 팩토리 콜러블에 검증된 데이터 매개변수가 있는지 여부입니다.

기본값 팩토리가 설정되지 않은 경우 `None`을 반환합니다.

### `get_default` {#pydantic.fields.ModelPrivateAttr.get_default}

```python
get_default(
    *,
    call_default_factory: Literal[True],
    validated_data: dict[str, Any] | None = None,
) -> Any
get_default(*, call_default_factory: Literal[False] = ...) -> Any
get_default(
    *,
    call_default_factory: bool = False,
    validated_data: dict[str, Any] | None = None,
) -> Any
```

기본값을 가져옵니다.

default_factory가 있는 경우 이를 호출할지에 대한 옵션을 제공합니다. 호출하면 피하고 싶은 부작용이 생길 수 있기 때문입니다. 그러나 반드시 호출해야 하는 때도 있습니다(즉 `model_construct`로 모델을 인스턴스화할 때).

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `call_default_factory` | `bool` | 기본값 팩토리를 호출할지 여부입니다. | `False` |
| `validated_data` | `dict[str, Any] \| None` | 기본값 팩토리에 전달할, 이미 검증된 데이터입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `Any` | 기본값입니다. 요청된 경우 기본값 팩토리를 호출하며, 설정되지 않은 경우 `None`입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1633-L1653)

## `computed_field` {#pydantic.fields.computed_field}

```python
computed_field(func: PropertyT, /) -> PropertyT
computed_field(
    *,
    alias: str | None = None,
    alias_priority: int | None = None,
    exclude_if: Callable[[Any], bool] | None = None,
    title: str | None = None,
    field_title_generator: Callable[[str, ComputedFieldInfo], str] | None = None,
    description: str | None = None,
    deprecated: Deprecated | str | bool | None = None,
    examples: list[Any] | None = None,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = None,
    repr: bool = True,
    return_type: Any = PydanticUndefined,
) -> Callable[[PropertyT], PropertyT]
computed_field(
    func: PropertyT | None = None,
    /,
    *,
    alias: str | None = None,
    alias_priority: int | None = None,
    exclude_if: Callable[[Any], bool] | None = None,
    title: str | None = None,
    field_title_generator: Callable[[str, ComputedFieldInfo], str] | None = None,
    description: str | None = None,
    deprecated: Deprecated | str | bool | None = None,
    examples: list[Any] | None = None,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None = None,
    repr: bool | None = None,
    return_type: Any = PydanticUndefined,
) -> PropertyT | Callable[[PropertyT], PropertyT]
```

!!! abstract "사용법 문서"
    [`computed_field` 데코레이터](../concepts/fields.md#the-computed_field-decorator)

모델 또는 데이터클래스를 직렬화할 때 `property`와 `cached_property`를 포함하기 위한 데코레이터입니다.

다른 필드에서 계산되는 필드나, 계산 비용이 커서 캐시해야 하는 필드에 유용합니다.

```python
from pydantic import BaseModel, computed_field

class Rectangle(BaseModel):
    width: int
    length: int

    @computed_field
    @property
    def area(self) -> int:
        return self.width * self.length

print(Rectangle(width=3, length=2).model_dump())
#> {'width': 3, 'length': 2, 'area': 6}
```

아직 `@property` 또는 `@cached_property` 데코레이터가 적용되지 않은 함수에 적용하면 함수가 자동으로 `property`로 감싸집니다. 이 방법이 더 간결하지만 IDE의 IntelliSense를 사용할 수 없게 되고 정적 타입 검사기에 혼란을 주므로, `@property`를 명시적으로 사용하는 것이 권장됩니다.

!!! warning "Mypy 경고"
    함수에 `@computed_field`보다 먼저 `@property`나 `@cached_property`를 적용하더라도 mypy가 `Decorated property not supported` 오류를 낼 수 있습니다. 자세한 내용은 [mypy 이슈 #1362](https://github.com/python/mypy/issues/1362)를 참고하세요. 이 오류 메시지를 피하려면 `@computed_field` 줄에 `# type: ignore[prop-decorator]`를 추가하세요.

    [pyright](https://github.com/microsoft/pyright)는 `@computed_field`를 오류 없이 지원합니다.

```python
import random

from pydantic import BaseModel, computed_field

class Square(BaseModel):
    width: float

    @computed_field
    def area(self) -> float:  # converted to a `property` by `computed_field`
        return round(self.width**2, 2)

    @area.setter
    def area(self, new_area: float) -> None:
        self.width = new_area**0.5

    @computed_field(alias='the magic number', repr=False)
    def random_number(self) -> int:
        return random.randint(0, 1_000)

square = Square(width=1.3)

# `random_number` does not appear in representation
print(repr(square))
#> Square(width=1.3, area=1.69)

print(square.random_number)
#> 3

square.area = 4

print(square.model_dump_json(by_alias=True))
#> {"width":2.0,"area":4.0,"the magic number":3}
```

!!! warning "`computed_field`로 재정의하기"
    부모 클래스의 필드를 자식 클래스에서 `computed_field`로 재정의할 수 없습니다. 허용할 경우 `mypy`가 이 동작에 대해 오류를 내며, `dataclasses`도 이 패턴을 허용하지 않습니다. 아래 예제를 참고하세요.

```python
from pydantic import BaseModel, computed_field

class Parent(BaseModel):
    a: str

try:

    class Child(Parent):
        @computed_field
        @property
        def a(self) -> str:
            return 'new a'

except TypeError as e:
    print(e)
    '''
    Field 'a' of class 'Child' overrides symbol of same name in a parent class. This override with a computed_field is incompatible.
    '''
```

`@computed_field` 데코레이터가 적용된 비공개 프로퍼티는 기본적으로 `repr=False`입니다.

```python
from functools import cached_property

from pydantic import BaseModel, computed_field

class Model(BaseModel):
    foo: int

    @computed_field
    @cached_property
    def _private_cached_property(self) -> int:
        return -self.foo

    @computed_field
    @property
    def _private_property(self) -> int:
        return -self.foo

m = Model(foo=1)
print(repr(m))
#> Model(foo=1)
```

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `PropertyT \| None` | 감쌀 함수입니다. | `None` |
| `alias` | `str \| None` | 이 계산 필드를 직렬화할 때 사용할 별칭이며, `by_alias=True`일 때만 사용됩니다. | `None` |
| `alias_priority` | `int \| None` | 별칭의 우선순위입니다. 별칭 생성기의 사용 여부에 영향을 줍니다. | `None` |
| `exclude_if` | `Callable[[Any], bool] \| None` | 직렬화 중 계산 필드의 값에 따라 이 계산 필드를 제외할지 결정하는 콜러블입니다. | `None` |
| `title` | `str \| None` | JSON 스키마에 이 계산 필드를 포함할 때 사용할 제목입니다. | `None` |
| `field_title_generator` | `Callable[[str, ComputedFieldInfo], str] \| None` | 필드의 이름과 정보를 받아 그 제목을 반환하는 콜러블입니다. | `None` |
| `description` | `str \| None` | JSON 스키마에 이 계산 필드를 포함할 때 사용할 설명이며, 기본값은 함수의 docstring입니다. | `None` |
| `deprecated` | `Deprecated \| str \| bool \| None` | 필드에 접근할 때 출력할 사용 중단 메시지(또는 `warnings.deprecated`나 `typing_extensions.deprecated` 백포트의 인스턴스) 또는 불리언입니다. 프로퍼티에 `deprecated` 데코레이터가 적용되어 있으면 자동으로 설정됩니다. | `None` |
| `examples` | `list[Any] \| None` | JSON 스키마에 이 계산 필드를 포함할 때 사용할 예시 값입니다. | `None` |
| `json_schema_extra` | `JsonDict \| Callable[[JsonDict], None] \| None` | 추가 JSON 스키마 프로퍼티를 제공하는 딕셔너리 또는 콜러블입니다. | `None` |
| `repr` | `bool \| None` | 이 계산 필드를 모델의 repr에 포함할지 여부입니다. 기본값은 비공개 프로퍼티의 경우 `False`, 공개 프로퍼티의 경우 `True`입니다. | `None` |
| `return_type` | `Any` | JSON으로 직렬화할 때 직렬화 로직이 예상할 선택적 반환 타입입니다. 포함하는 경우 올바른 값이어야 하며, 그렇지 않으면 `TypeError`가 발생합니다. 반환 타입을 포함하지 않으면 Any가 사용되며, 이 경우 임의의 객체를 처리하기 위해 런타임 인트로스펙션을 수행합니다. | `PydanticUndefined` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `PropertyT \| Callable[[PropertyT], PropertyT]` | 프로퍼티의 프록시 래퍼입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py#L1865-L2065)

## `ComputedFieldInfo` {#pydantic.fields.ComputedFieldInfo}

`dataclass`

```python
ComputedFieldInfo(
    wrapped_property: property,
    return_type: Any,
    alias: str | None,
    alias_priority: int | None,
    exclude_if: Callable[[Any], bool] | None,
    title: str | None,
    field_title_generator: Callable[[str, ComputedFieldInfo], str] | None,
    description: str | None,
    deprecated: Deprecated | str | bool | None,
    examples: list[Any] | None,
    json_schema_extra: JsonDict | Callable[[JsonDict], None] | None,
    repr: bool,
)
```

pydantic-core 스키마를 빌드하는 동안 접근할 수 있도록 `@computed_field`의 데이터를 담는 컨테이너입니다.

**어트리뷰트:**

| 이름 | 타입 | 설명 |
| --- | --- | --- |
| `decorator_repr` | `str` | 데코레이터 문자열 '@computed_field'를 나타내는 클래스 변수입니다. |
| `wrapped_property` | `property` | 감싸진 계산 필드 프로퍼티입니다. |
| `return_type` | `Any` | 계산 필드 프로퍼티의 반환값 타입입니다. |
| `alias` | `str \| None` | 직렬화 중에 사용할 프로퍼티의 별칭입니다. |
| `alias_priority` | `int \| None` | 별칭의 우선순위입니다. 별칭 생성기의 사용 여부에 영향을 줍니다. |
| `title` | `str \| None` | 직렬화 JSON 스키마에 포함할 계산 필드의 제목입니다. |
| `field_title_generator` | `Callable[[str, ComputedFieldInfo], str] \| None` | 필드의 이름과 정보를 받아 그 제목을 반환하는 콜러블입니다. |
| `description` | `str \| None` | 직렬화 JSON 스키마에 포함할 계산 필드의 설명입니다. |
| `deprecated` | `Deprecated \| str \| bool \| None` | 사용 중단 메시지, `warnings.deprecated` 또는 `typing_extensions.deprecated` 백포트의 인스턴스, 또는 불리언입니다. `True`이면 필드에 접근할 때 기본 사용 중단 메시지가 출력됩니다. |
| `examples` | `list[Any] \| None` | 직렬화 JSON 스키마에 포함할 계산 필드의 예시 값입니다. |
| `json_schema_extra` | `JsonDict \| Callable[[JsonDict], None] \| None` | 추가 JSON 스키마 프로퍼티를 제공하는 딕셔너리 또는 콜러블입니다. |
| `repr` | `bool` | 필드를 __repr__ 출력에 포함할지 여부를 나타내는 불리언입니다. |

소스 코드: [`pydantic/fields.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/fields.py)

### `deprecation_message` {#pydantic.fields.ComputedFieldInfo.deprecation_message}

`property`

```python
deprecation_message: str | None
```

출력할 사용 중단 메시지이며, 설정되지 않은 경우 `None`입니다.
