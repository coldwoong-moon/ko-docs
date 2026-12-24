<!-- 원문: https://docs.pydantic.dev/2.14/api/experimental/ | Pydantic 2.14.4 | 라이선스: MIT | 번역 상태: 완료 -->

# 실험적 API

## 파이프라인 API

<a id="pydantic.experimental.pipeline"></a>

실험적인 파이프라인 API 기능입니다. 이 API는 변경될 수 있으므로 주의해서 사용하세요.

<a id="pydantic.experimental.pipeline._Pipeline"></a>

## `_Pipeline`

`dataclass`

```python
_Pipeline(_steps: tuple[_Step, ...])
```

기반 클래스: `Generic[_InT, _OutT]`

검증, 변환, 파싱 단계의 체인을 추상적으로 표현한 것입니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py)

<a id="pydantic.experimental.pipeline._Pipeline.transform"></a>

### `transform`

```python
transform(func: Callable[[_OutT], _NewOutT]) -> _Pipeline[_InT, _NewOutT]
```

이전 단계의 출력을 변환합니다.

파이프라인의 첫 단계로 사용하면 필드의 타입이 사용됩니다. 즉 값이 필드의 타입으로 파싱된 후에 변환이 적용됩니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L130-L139)

<a id="pydantic.experimental.pipeline._Pipeline.validate_as"></a>

### `validate_as`

```python
validate_as(
    tp: TypeForm[_NewOutT],
    *,
    strict: bool = False,
) -> _Pipeline[_InT, _NewOutT]
validate_as(tp: EllipsisType, *, strict: bool = False) -> _Pipeline[_InT, Any]
validate_as(
    tp: TypeForm[_NewOutT] | EllipsisType,
    *,
    strict: bool = False,
) -> _Pipeline[_InT, Any]
```

입력을 새 타입으로 검증/파싱합니다.

타입을 제공하지 않으면 필드의 타입이 사용됩니다.

타입은 기본적으로 Pydantic의 `lax` 모드로 파싱되지만, `strict=True`를 전달하여 `strict` 모드를 활성화할 수 있습니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L152-L162)

<a id="pydantic.experimental.pipeline._Pipeline.validate_as_deferred"></a>

### `validate_as_deferred`

```python
validate_as_deferred(
    func: Callable[[], type[_NewOutT]],
) -> _Pipeline[_InT, _NewOutT]
```

현재 클래스가 완전히 정의될 때까지 타입의 해석을 미루면서 입력을 새 타입으로 파싱합니다.

클래스 자신의 타입 어노테이션에서 그 클래스를 참조해야 할 때 유용합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L164-L170)

<a id="pydantic.experimental.pipeline._Pipeline.constrain"></a>

### `constrain`

```python
constrain(constraint: annotated_types.Ge) -> _Pipeline[_InT, _NewOutGe]
constrain(constraint: annotated_types.Gt) -> _Pipeline[_InT, _NewOutGt]
constrain(constraint: annotated_types.Le) -> _Pipeline[_InT, _NewOutLe]
constrain(constraint: annotated_types.Lt) -> _Pipeline[_InT, _NewOutLt]
constrain(constraint: annotated_types.Len) -> _Pipeline[_InT, _NewOutLen]
constrain(constraint: annotated_types.MultipleOf) -> _Pipeline[_InT, _NewOutT]
constrain(
    constraint: annotated_types.Timezone,
) -> _Pipeline[_InT, _NewOutDatetime]
constrain(constraint: annotated_types.Predicate) -> _Pipeline[_InT, _OutT]
constrain(
    constraint: annotated_types.Interval,
) -> _Pipeline[_InT, _NewOutInterval]
constrain(constraint: _Eq) -> _Pipeline[_InT, _OutT]
constrain(constraint: _NotEq) -> _Pipeline[_InT, _OutT]
constrain(constraint: _In) -> _Pipeline[_InT, _OutT]
constrain(constraint: _NotIn) -> _Pipeline[_InT, _OutT]
constrain(constraint: Pattern[str]) -> _Pipeline[_InT, _NewOutT]
constrain(constraint: _ConstraintAnnotation) -> Any
```

값이 특정 조건을 충족하도록 제약합니다.

`annotated_types`의 대부분의 조건과 정규식을 지원합니다.

대부분의 경우 `gt`, `lt`, `len` 같은 단축 메서드를 호출하게 되므로 이 메서드를 직접 호출할 필요는 없습니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L223-L231)

<a id="pydantic.experimental.pipeline._Pipeline.predicate"></a>

### `predicate`

```python
predicate(func: Callable[[_NewOutT], bool]) -> _Pipeline[_InT, _NewOutT]
```

값이 특정 술어(predicate)를 충족하도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L233-L235)

<a id="pydantic.experimental.pipeline._Pipeline.gt"></a>

### `gt`

```python
gt(gt: _NewOutGt) -> _Pipeline[_InT, _NewOutGt]
```

값이 특정 값보다 크도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L237-L239)

<a id="pydantic.experimental.pipeline._Pipeline.lt"></a>

### `lt`

```python
lt(lt: _NewOutLt) -> _Pipeline[_InT, _NewOutLt]
```

값이 특정 값보다 작도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L241-L243)

<a id="pydantic.experimental.pipeline._Pipeline.ge"></a>

### `ge`

```python
ge(ge: _NewOutGe) -> _Pipeline[_InT, _NewOutGe]
```

값이 특정 값보다 크거나 같도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L245-L247)

<a id="pydantic.experimental.pipeline._Pipeline.le"></a>

### `le`

```python
le(le: _NewOutLe) -> _Pipeline[_InT, _NewOutLe]
```

값이 특정 값보다 작거나 같도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L249-L251)

<a id="pydantic.experimental.pipeline._Pipeline.len"></a>

### `len`

```python
len(min_len: int, max_len: int | None = None) -> _Pipeline[_InT, _NewOutLen]
```

값이 특정 길이를 갖도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L253-L255)

<a id="pydantic.experimental.pipeline._Pipeline.multiple_of"></a>

### `multiple_of`

```python
multiple_of(multiple_of: _NewOutDiv) -> _Pipeline[_InT, _NewOutDiv]
multiple_of(multiple_of: _NewOutMod) -> _Pipeline[_InT, _NewOutMod]
multiple_of(multiple_of: Any) -> _Pipeline[_InT, Any]
```

값이 특정 수의 배수가 되도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L263-L265)

<a id="pydantic.experimental.pipeline._Pipeline.eq"></a>

### `eq`

```python
eq(value: _OutT) -> _Pipeline[_InT, _OutT]
```

값이 특정 값과 같도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L267-L269)

<a id="pydantic.experimental.pipeline._Pipeline.not_eq"></a>

### `not_eq`

```python
not_eq(value: _OutT) -> _Pipeline[_InT, _OutT]
```

값이 특정 값과 같지 않도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L271-L273)

<a id="pydantic.experimental.pipeline._Pipeline.in_"></a>

### `in_`

```python
in_(values: Container[_OutT]) -> _Pipeline[_InT, _OutT]
```

값이 특정 집합에 속하도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L275-L277)

<a id="pydantic.experimental.pipeline._Pipeline.not_in"></a>

### `not_in`

```python
not_in(values: Container[_OutT]) -> _Pipeline[_InT, _OutT]
```

값이 특정 집합에 속하지 않도록 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L279-L281)

<a id="pydantic.experimental.pipeline._Pipeline.datetime_tz_naive"></a>

### `datetime_tz_naive`

```python
datetime_tz_naive() -> _Pipeline[_InT, datetime.datetime]
```

datetime 값이 시간대 정보가 없도록(즉 tzinfo가 없도록) 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L284-L286)

<a id="pydantic.experimental.pipeline._Pipeline.datetime_tz_aware"></a>

### `datetime_tz_aware`

```python
datetime_tz_aware() -> _Pipeline[_InT, datetime.datetime]
```

datetime 값이 시간대 정보를 갖도록(즉 None이 아닌 tzinfo를 갖도록) 제약합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L288-L290)

<a id="pydantic.experimental.pipeline._Pipeline.datetime_tz"></a>

### `datetime_tz`

```python
datetime_tz(tz: datetime.tzinfo) -> _Pipeline[_InT, datetime.datetime]
```

datetime 값이 특정 시간대를 갖도록 제약합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tz` | `datetime.tzinfo` | 필요한 시간대입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L292-L300)

<a id="pydantic.experimental.pipeline._Pipeline.datetime_with_tz"></a>

### `datetime_with_tz`

```python
datetime_with_tz(
    tz: datetime.tzinfo | None,
) -> _Pipeline[_InT, datetime.datetime]
```

datetime 값의 시간대를 주어진 값으로 교체하여 변환합니다.

`datetime_tz()`와 달리 기존 시간대를 검증하지 않으며, 무조건 [`tzinfo`](../../python/library/datetime.md#datetime.datetime.tzinfo)를 `tz`로 설정합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `tz` | `datetime.tzinfo \| None` | datetime에 붙일 시간대이며, 시간대 정보가 없는 값으로 만들려면 `None`입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L302-L313)

<a id="pydantic.experimental.pipeline._Pipeline.str_lower"></a>

### `str_lower`

```python
str_lower() -> _Pipeline[_InT, str]
```

문자열 값을 [소문자](../../python/builtins/stdtypes.md#str.lower)로 변환합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L316-L318)

<a id="pydantic.experimental.pipeline._Pipeline.str_upper"></a>

### `str_upper`

```python
str_upper() -> _Pipeline[_InT, str]
```

문자열 값을 [대문자](../../python/builtins/stdtypes.md#str.upper)로 변환합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L320-L322)

<a id="pydantic.experimental.pipeline._Pipeline.str_title"></a>

### `str_title`

```python
str_title() -> _Pipeline[_InT, str]
```

문자열 값을 [제목 표기](../../python/builtins/stdtypes.md#str.title)로 변환합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L324-L326)

<a id="pydantic.experimental.pipeline._Pipeline.str_strip"></a>

### `str_strip`

```python
str_strip() -> _Pipeline[_InT, str]
```

문자열 값의 앞뒤 공백을 제거합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L328-L330)

<a id="pydantic.experimental.pipeline._Pipeline.str_pattern"></a>

### `str_pattern`

```python
str_pattern(pattern: str) -> _Pipeline[_InT, str]
```

문자열 값이 정규식 패턴과 일치하도록 제약합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `pattern` | `str` | 문자열이 일치해야 하는 정규식 패턴입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L332-L338)

<a id="pydantic.experimental.pipeline._Pipeline.str_contains"></a>

### `str_contains`

```python
str_contains(substring: str) -> _Pipeline[_InT, str]
```

문자열 값이 주어진 부분 문자열을 포함하도록 제약합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `substring` | `str` | 문자열에 있어야 하는 부분 문자열입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L340-L346)

<a id="pydantic.experimental.pipeline._Pipeline.str_starts_with"></a>

### `str_starts_with`

```python
str_starts_with(prefix: str) -> _Pipeline[_InT, str]
```

문자열 값이 주어진 접두사로 시작하도록 제약합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `prefix` | `str` | 문자열이 시작해야 하는 접두사입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L348-L354)

<a id="pydantic.experimental.pipeline._Pipeline.str_ends_with"></a>

### `str_ends_with`

```python
str_ends_with(suffix: str) -> _Pipeline[_InT, str]
```

문자열 값이 주어진 접미사로 끝나도록 제약합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `suffix` | `str` | 문자열이 끝나야 하는 접미사입니다. | *필수* |

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L356-L362)

<a id="pydantic.experimental.pipeline._Pipeline.otherwise"></a>

### `otherwise`

```python
otherwise(
    other: _Pipeline[_OtherIn, _OtherOut],
) -> _Pipeline[_InT | _OtherIn, _OutT | _OtherOut]
```

두 검증 체인을 결합하여, 첫 번째 체인이 성공하면 그 결과를, 실패하면 두 번째 체인의 결과를 반환합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L365-L367)

<a id="pydantic.experimental.pipeline._Pipeline.then"></a>

### `then`

```python
then(other: _Pipeline[_OutT, _OtherOut]) -> _Pipeline[_InT, _OtherOut]
```

한 검증 체인의 결과를 다른 검증 체인으로 전달합니다.

소스 코드: [`pydantic/experimental/pipeline.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/pipeline.py#L371-L373)

## 인수 스키마 API

<a id="pydantic.experimental.arguments_schema"></a>

콜러블의 인수를 검증하는 코어 스키마를 생성하는 함수를 제공하는 실험적 모듈입니다.

## `generate_arguments_schema` {#pydantic.experimental.arguments_schema.generate_arguments_schema}

```python
generate_arguments_schema(
    func: Callable[..., Any],
    schema_type: Literal['arguments', 'arguments-v3'] = 'arguments-v3',
    parameters_callback: Callable[[int, str, Any], Literal['skip'] | None] | None = None,
    config: ConfigDict | None = None,
) -> CoreSchema
```

함수 인수의 스키마를 생성합니다.

**매개변수:**

| 이름 | 타입 | 설명 | 기본값 |
| --- | --- | --- | --- |
| `func` | `Callable[..., Any]` | 스키마를 생성할 함수입니다. | *필수* |
| `schema_type` | `Literal['arguments', 'arguments-v3']` | 생성할 스키마의 유형입니다. | `'arguments-v3'` |
| `parameters_callback` | `Callable[[int, str, Any], Literal['skip'] \| None] \| None` | 각 매개변수에 대해 호출되는 콜러블입니다. 콜백은 매개변수의 인덱스, 이름, 타입 어노테이션(어노테이션이 없으면 [`Parameter.empty`](../../python/library/inspect.md#inspect.Parameter.empty))의 세 가지 필수 인수를 받아야 합니다. 콜백은 선택적으로 `'skip'`을 반환할 수 있으며, 그러면 해당 매개변수가 결과 스키마에서 제외됩니다. | `None` |
| `config` | `ConfigDict \| None` | 사용할 구성입니다. | `None` |

**반환값:**

| 타입 | 설명 |
| --- | --- |
| `CoreSchema` | 생성된 스키마입니다. |

소스 코드: [`pydantic/experimental/arguments_schema.py`](https://github.com/pydantic/pydantic/blob/v2.14.4/pydantic/experimental/arguments_schema.py#L14-L44)
