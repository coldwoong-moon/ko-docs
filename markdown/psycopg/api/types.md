<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/types.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `types`: 타입 정보와 어댑터

`psycopg.types` 패키지는 다음을 제공합니다.

- [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo"), [`TypesRegistry`](#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry")처럼 PostgreSQL 타입을 설명하고 [타입 변환을 사용자 지정](../advanced/adapt.md#adaptation)하는 데 도움이 되는 객체
- [내장 데이터 타입을 처리](../basic/adapt.md#types-adaptation)하는 [`Loader`](abc.md#psycopg.abc.Loader "psycopg.abc.Loader")와 [`Dumper`](abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 프로토콜의 구체적인 구현
- [`Range`](#psycopg.types.range.Range "psycopg.types.range.Range")처럼 [Python으로 간단히 표현되지 않는](../basic/pgtypes.md#extra-adaptation) PostgreSQL 데이터 타입을 나타내는 도우미 객체

## 타입 정보

[`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo") 객체는 PostgreSQL 데이터 타입의 이름, oid, 배열 oid 같은 간단한 정보를 설명합니다. `TypeInfo` 서브클래스에는 복합 타입의 구성 요소 같은 더 많은 정보가 담길 수 있습니다.

[`TypeInfo.fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch")를 사용해 데이터베이스 카탈로그에서 정보를 쿼리할 수 있습니다. 이 정보는 [`register_hstore()`](#psycopg.types.hstore.register_hstore "psycopg.types.hstore.register_hstore") 같은 도우미 함수가, OID를 미리 알 수 없는 타입에 어댑터를 등록하거나 더 특화된 어댑터를 만드는 데 사용합니다.

`TypeInfo` 객체는 PostgreSQL 타입을 Python 타입으로 변환하도록 Psycopg에 지시하지 않습니다. 그것은 [`Loader`](abc.md#psycopg.abc.Loader "psycopg.abc.Loader")의 역할입니다. 하지만 다른 어댑터의 동작을 확장할 수는 있습니다. [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo") 정보를 사용해 `MyType`의 로더를 만들면, Psycopg는 `MyType`의 배열이나, `MyType`을 하위 타입으로 사용하는 범위와 복합 타입을 매끄럽게 관리할 수 있습니다.

더 보기

[데이터 변환 설정](../advanced/adapt.md#adaptation)에서 Python 객체를 PostgreSQL 타입으로 또 그 반대로 변환하는 방법을 설명합니다.

```python
from psycopg.adapt import Loader
from psycopg.types import TypeInfo

t = TypeInfo.fetch(conn, "mytype")
t.register(conn)

for record in conn.execute("SELECT mytypearray FROM mytable"):
    # records will return lists of "mytype" as string

class MyTypeLoader(Loader):
    def load(self, data):
        # parse the data and return a MyType instance

conn.adapters.register_loader("mytype", MyTypeLoader)

for record in conn.execute("SELECT mytypearray FROM mytable"):
    # records will return lists of MyType instances
```

**class psycopg.types.TypeInfo(**

  *name: str*,

  *oid: int*,

  *array_oid: int*,

  ***,

  *regtype: str = ''*,

  *delimiter: str = ','*,

  *typemod: type[TypeModifier] = TypeModifier*,

)
  PostgreSQL 기본 타입에 대한 정보를 담습니다.

  **classmethod fetch(*conn*, *name*)**

  **async classmethod fetch(*aconn*, *name*)**
    시스템 카탈로그를 쿼리해 타입에 대한 정보를 읽습니다.

    **매개변수:**
      - **conn** ([*Connection*](connections.md#psycopg.Connection "psycopg.Connection") *or* [*AsyncConnection*](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")) – 쿼리할 연결
      - **name** (`str` or [`Identifier`](sql.md#psycopg.sql.Identifier "psycopg.sql.Identifier")) – 쿼리할 타입의 이름. 스키마 이름을 포함할 수 있습니다.

    **반환:**
      타입 정보로 채워진 `TypeInfo` 객체(또는 서브클래스). 찾지 못하면 `None`.

    연결이 비동기이면 `fetch()`는 코루틴으로 동작하며, 호출자는 결과를 얻기 위해 `await`해야 합니다:

    ```python
    t = await TypeInfo.fetch(aconn, "mytype")
    ```

  **register(*context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*)**
    타입 정보를 전역으로 또는 지정한 `context`에 등록합니다.

    **매개변수:**
      **context** – 타입이 등록되는 컨텍스트. 예를 들어 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")이나 [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")입니다. `None`이면 `TypeInfo`를 전역으로 등록합니다.

    컨텍스트에 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")를 등록하면 그 컨텍스트의 어댑터가 타입 정보를 조회할 수 있습니다. 예를 들어 Psycopg가 그 타입의 배열을 자동으로 인식하고 기본 타입의 리스트로 데이터베이스에서 로드할 수 있습니다.

동적 PostgreSQL 타입에 대한 정보를 얻을 수 있도록 Psycopg는 몇 가지 `TypeInfo` 서브클래스를 제공합니다. [`CompositeInfo`](#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo"), [`RangeInfo`](#psycopg.types.range.RangeInfo "psycopg.types.range.RangeInfo"), [`MultirangeInfo`](#psycopg.types.multirange.MultirangeInfo "psycopg.types.multirange.MultirangeInfo"), [`EnumInfo`](#psycopg.types.enum.EnumInfo "psycopg.types.enum.EnumInfo")처럼, 이들의 `fetch()` 메서드는 타입에 대한 더 완전한 정보를 추출할 수 있습니다.

`TypeInfo` 객체는 타입 정보 조회를 돕는 [`TypesRegistry`](#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry") 인스턴스에 모입니다. 모든 [`AdaptersMap`](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")은 [`types`](adapt.md#psycopg.adapt.AdaptersMap.types "psycopg.adapt.AdaptersMap.types") 어트리뷰트로 타입 맵을 노출합니다.

**class psycopg.types.TypesRegistry(*template: [TypesRegistry](#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry") | None = None*)**
  데이터베이스의 타입에 대한 정보를 담는 컨테이너.

  `TypesRegistry` 인스턴스는 일반적으로 [`Connection`](connections.md#psycopg.Connection "psycopg.Connection")이나 [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor") 같은 변환 컨텍스트의 [`AdaptersMap`](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap") 객체가 노출합니다(예: `conn.adapters.types`).

  다른 레지스트리가 상속하는 전역 레지스트리는 [`psycopg.adapters`](module.md#psycopg.adapters "psycopg.adapters")`.types`로 사용할 수 있습니다.

  **__getitem__(*key: str | int*) → [TypeInfo](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")**

  **__getitem__(*key: tuple[type[T], int]*) → T**
    이름이나 oid로 지정한 타입에 대한 정보를 반환합니다

    **매개변수:**
      **key** – 찾을 타입의 이름 또는 oid.

    찾지 못하면 KeyError가 발생합니다.

    ```python
    >>> import psycopg

    >>> psycopg.adapters.types["text"]
    <TypeInfo: text (oid: 25, array oid: 1009)>

    >>> psycopg.adapters.types[23]
    <TypeInfo: int4 (oid: 23, array oid: 1007)>
    ```

  **get(*key: str | int*) → [TypeInfo](#psycopg.types.TypeInfo "psycopg.types.TypeInfo") | None**

  **get(*key: tuple[type[T], int]*) → T | None**
    이름이나 oid로 지정한 타입에 대한 정보를 반환합니다

    **매개변수:**
      **key** – 찾을 타입의 이름 또는 oid.

    [`__getitem__`](#psycopg.types.TypesRegistry.__getitem__ "psycopg.types.TypesRegistry.__getitem__")과 달리 찾지 못하면 None을 반환합니다.

  **get_oid(*name: str*) → int**
    이름으로 PostgreSQL 타입의 oid를 반환합니다.

    **매개변수:**
      **name** – 찾을 타입의 이름.

    타입이 “`[]`”로 끝나면 배열 oid를 반환합니다

    이름을 알 수 없으면 KeyError가 발생합니다.

    ```python
    >>> psycopg.adapters.types.get_oid("text[]")
    1009
    ```

  **get_by_subtype(*cls: type[T]*, *subtype: int | str*) → T | None**
    요소의 이름이나 oid로 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo") 서브클래스에 대한 정보를 반환합니다.

    **매개변수:**
      - **cls** – 찾을 `TypeInfo`의 서브타입. 현재 [`RangeInfo`](#psycopg.types.range.RangeInfo "psycopg.types.range.RangeInfo")와 [`MultirangeInfo`](#psycopg.types.multirange.MultirangeInfo "psycopg.types.multirange.MultirangeInfo")가 지원됩니다.
      - **subtype** – 찾을 요소의 하위 타입의 이름 또는 OID.

    **반환:**
      하위 타입이 `subtype`인 `cls` 클래스의 `TypeInfo` 객체. 요소나 그 범위를 찾지 못하면 `None`.

## JSON 어댑터

자세한 내용은 [JSON 변환](../basic/adapt.md#adapt-json)을 참고하세요.

**class psycopg.types.json.Json(*obj: Any*, *dumps: Callable[[Any], str | bytes] | None = None*)**

**class psycopg.types.json.Jsonb(*obj: Any*, *dumps: Callable[[Any], str | bytes] | None = None*)**

`obj`를 json 또는 jsonb PostgreSQL 값으로 변환하도록 알리는 래퍼.

바탕이 되는 `dumps()` 함수가 지원하는 모든 객체를 감쌀 수 있습니다.

`dumps` 함수를 래퍼에 전달하면 감싼 객체를 덤프하는 데 이를 사용합니다. 그렇지 않으면 [`set_json_dumps()`](#psycopg.types.json.set_json_dumps "psycopg.types.json.set_json_dumps")로 지정한 함수를 사용합니다.

**psycopg.types.json.set_json_dumps(**

  *dumps: Callable[[Any], str | bytes]*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

)
  JSON 객체를 데이터베이스에 저장할 JSON 직렬화 함수를 설정합니다.

  **매개변수:**
    - **dumps** – 사용할 dump 함수.
    - **context** ([`Connection`](connections.md#psycopg.Connection "psycopg.Connection") or [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")) – `dumps` 함수를 사용할 곳. 지정하지 않으면 전역으로 사용합니다.

  기본적으로 JSON을 덤프할 때 내장 [`json.dumps`](../../python/library/json.md#json.dumps "(in Python v3.15)")를 사용합니다. 다른 JSON 라이브러리나 사용자 지정 인수를 사용하도록 재정의할 수 있습니다.

  [`Json`](#psycopg.types.json.Json "psycopg.types.json.Json") 래퍼가 `dumps` 함수를 지정했다면, 이 함수로 설정한 것보다 그것을 우선해 사용합니다.

**psycopg.types.json.set_json_loads(**

  *loads: Callable[[str | bytes], Any]*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

)
  데이터베이스에서 JSON 객체를 가져올 JSON 파싱 함수를 설정합니다.

  **매개변수:**
    - **loads** – 사용할 load 함수.
    - **context** ([`Connection`](connections.md#psycopg.Connection "psycopg.Connection") or [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")) – `loads` 함수를 사용할 곳. 지정하지 않으면 전역으로 사용합니다.

  기본적으로 JSON을 로드할 때 내장 [`json.loads`](../../python/library/json.md#json.loads "(in Python v3.15)")를 사용합니다. 다른 JSON 라이브러리나 사용자 지정 인수를 사용하도록 재정의할 수 있습니다.

## Enum 어댑터

자세한 내용은 [Enum 변환](../basic/adapt.md#adapt-enum)을 참고하세요.

**class psycopg.types.enum.EnumInfo(**

  *name: str*,

  *oid: int*,

  *array_oid: int*,

  *labels: Sequence[str]*,

  ***,

  *regtype: str = ''*,

)
  enum 타입에 대한 정보를 관리합니다.

  `EnumInfo`는 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")의 서브클래스입니다. 일반적인 사용법, 특히 [`fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 메서드는 후자의 문서를 참고하세요.

  **labels: Sequence[str]**
    [`fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 이후 PostgreSQL enum 타입에 정의된 레이블이 들어 있습니다.

  **enum: type[Enum] | None**
    [`register_enum()`](#psycopg.types.enum.register_enum "psycopg.types.enum.register_enum")을 호출한 뒤에는 등록된 enum에 매핑되는 Python 타입이 들어 있습니다.

**psycopg.types.enum.register_enum(**

  *info: [EnumInfo](#psycopg.types.enum.EnumInfo "psycopg.types.enum.EnumInfo")*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

  *enum: type[E] | None = None*,

  ***,

  *mapping: Mapping[E, str] | Sequence[tuple[E, str]] | None = None*,

)
  enum 타입을 로드하고 덤프할 어댑터를 등록합니다.

  **매개변수:**
    - **info** – 등록할 enum에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.
    - **enum** – PostgreSQL enum에 대응하는 Python enum 타입. `None`이면 새 enum이 생성되어 [`EnumInfo.enum`](#psycopg.types.enum.EnumInfo.enum "psycopg.types.enum.EnumInfo.enum")으로 노출됩니다.
    - **mapping** – `enum` 멤버와 `info` 레이블 사이의 매핑을 재정의합니다.

  등록한 뒤 등록된 enum의 데이터를 가져오면 PostgreSQL enum 레이블이 대응하는 Python enum 멤버로 캐스팅됩니다.

  `enum`을 지정하지 않으면 PostgreSQL enum 레이블을 바탕으로 새 [`Enum`](../../python/library/enum.md#enum.Enum "(in Python v3.15)")이 만들어집니다.

## 숫자 래퍼

[숫자 변환](../basic/adapt.md#adapt-numbers)에서 설명한 자동 선택을 재정의해, Python 숫자를 특정 PostgreSQL 타입으로 덤프하도록 강제하는 래퍼.

```python
>>> from psycopg.types.numeric import Int8
>>> conn.execute("SELECT pg_typeof(%s)", [Int8(1)]).fetchone()[0]
'bigint'
```

**class psycopg.types.numeric.Int2(*arg: int*)**
  Python `int`를 PostgreSQL `smallint/int2`로 덤프하도록 강제합니다.

**class psycopg.types.numeric.Int4(*arg: int*)**
  Python `int`를 PostgreSQL `integer/int4`로 덤프하도록 강제합니다.

**class psycopg.types.numeric.Int8(*arg: int*)**
  Python `int`를 PostgreSQL `bigint/int8`로 덤프하도록 강제합니다.

**class psycopg.types.numeric.IntNumeric(*arg: int*)**
  Python `int`를 PostgreSQL `numeric/decimal`로 덤프하도록 강제합니다.

**class psycopg.types.numeric.Float4(*arg: float*)**
  Python `float`를 PostgreSQL `float4/real`로 덤프하도록 강제합니다.

**class psycopg.types.numeric.Float8(*arg: float*)**
  Python `float`를 PostgreSQL `float8/double precision`으로 덤프하도록 강제합니다.

**class psycopg.types.numeric.Oid(*arg: int*)**
  Python `int`를 PostgreSQL `oid`로 덤프하도록 강제합니다.

## 범위 어댑터

자세한 내용은 [범위 변환](../basic/pgtypes.md#adapt-range)를 참고하세요.

**class psycopg.types.range.Range(**

  *lower: T | None = None*,

  *upper: T | None = None*,

  *bounds: str = '[)'*,

  *empty: bool = False*,

)
  PostgreSQL 범위 타입의 Python 표현.

  **매개변수:**
    - **lower** – 범위의 하한. `None`은 무한을 뜻합니다
    - **upper** – 범위의 상한. `None`은 무한을 뜻합니다
    - **bounds** – 하한이나 상한이 포함되는지를 나타내는 리터럴 문자열 `()`, `[)`, `(]`, `[]` 중 하나
    - **empty** – `True`이면 범위가 비어 있습니다

  이 Python 타입은 PostgreSQL에 범위 값을 전달하고 가져오는 데만 사용되며, PostgreSQL 범위의 기능을 재현하려고 하지 않습니다. 정규화를 수행하지 않으며, 데이터베이스가 지원하는 모든 [연산자](https://www.postgresql.org/docs/current/static/functions-range.html#RANGE-OPERATORS-TABLE)를 구현하지도 않습니다.

  PostgreSQL은 쿼리 매개변수로 사용된 `Range` 객체를 정규화하므로, 다시 가져오면 정규형으로 되어 있습니다(예를 들어 정수 범위의 경계는 `[)`가 됩니다).

  `Range` 객체는 불변이고 해시 가능하며, `in` 연산자(요소가 범위 안에 있는지 확인)를 지원합니다. 동등성을 검사할 수 있습니다. 빈 범위는 불리언 컨텍스트에서 `False`로, 비어 있지 않은 범위는 `True`로 평가됩니다.

  `Range` 객체에는 다음 어트리뷰트가 있습니다.

  **isempty: bool**
    범위가 비어 있으면 `True`.

  **lower: T | None**
    범위의 하한. 비어 있거나 무한이면 `None`.

  **upper: T | None**
    범위의 상한. 비어 있거나 무한이면 `None`.

  **lower_inc: bool**
    하한이 범위에 포함되면 `True`.

  **upper_inc: bool**
    상한이 범위에 포함되면 `True`.

  **lower_inf: bool**
    범위에 하한이 없으면 `True`.

  **upper_inf: bool**
    범위에 상한이 없으면 `True`.

**class psycopg.types.range.RangeInfo(*name: str*, *oid: int*, *array_oid: int*, *, *regtype: str = ''*, *subtype_oid: int*)**
  범위 타입에 대한 정보를 관리합니다.

  `RangeInfo`는 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")의 서브클래스입니다. 일반적인 내용, 특히 [`fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 메서드는 그 문서를 확인하세요.

**psycopg.types.range.register_range(*info: [RangeInfo](#psycopg.types.range.RangeInfo "psycopg.types.range.RangeInfo")*, *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*)**
  범위 타입을 로드하고 덤프할 어댑터를 등록합니다.

  **매개변수:**
    - **info** – 등록할 범위에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.

  이 타입의 데이터를 로드하면 경계가 올바른 하위 타입으로 파싱된 [`Range`](#psycopg.types.range.Range "psycopg.types.range.Range")가 되도록 로더를 등록합니다.

  참고

  어댑터를 등록해도 이미 만들어진 객체에는, 등록한 컨텍스트의 자식이더라도 영향을 주지 않습니다. 예를 들어 어댑터를 전역으로 등록해도 이미 존재하는 연결에는 영향을 주지 않습니다.

## 다중 범위 어댑터

자세한 내용은 [다중 범위 변환](../basic/pgtypes.md#adapt-multirange)를 참고하세요.

**class psycopg.types.multirange.Multirange(*items: Iterable[[Range](#psycopg.types.range.Range "psycopg.types.range.Range")[T]] = ()*)**
  PostgreSQL 다중 범위 타입의 Python 표현.

  **매개변수:**
    **items** – 객체를 초기화할 범위의 시퀀스.

  이 Python 타입은 PostgreSQL에 다중 범위 값을 전달하고 가져오는 데만 사용되며, PostgreSQL 다중 범위의 기능을 재현하려고 하지 않습니다. 겹치는 항목은 병합되지 않고, 빈 범위는 제거되지 않으며, 항목은 정렬되지 않고, [다중 범위 연산자](https://www.postgresql.org/docs/current/static/functions-range.html#MULTIRANGE-OPERATORS-TABLE)의 동작은 Python에서 재현되지 않습니다.

  PostgreSQL은 쿼리 매개변수로 사용된 `Multirange` 객체를 정규화하므로, 다시 가져오면 정렬되어 있고 겹치는 범위가 병합되어 있는 등의 상태입니다.

  `Multirange` 객체는 `MutableSequence`이며 전순서를 갖습니다. `Range`의 리스트와 거의 비슷하게 동작합니다. Range와 마찬가지로 범위의 하위 타입에 대해 [`Generic`](../../python/library/typing.md#typing.Generic "(in Python v3.15)")이므로, 변수를 `Multirange[date]`로 선언할 수 있고, 여기에 `Range[Decimal]`을 추가하려고 하면 mypy가 불평합니다.

**class psycopg.types.multirange.MultirangeInfo(**

  *name: str*,

  *oid: int*,

  *array_oid: int*,

  ***,

  *regtype: str = ''*,

  *range_oid: int*,

  *subtype_oid: int*,

)
  다중 범위 타입에 대한 정보를 관리합니다.

  `MultirangeInfo`는 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")의 서브클래스입니다. 일반적인 내용, 특히 [`fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 메서드는 그 문서를 확인하세요.

**psycopg.types.multirange.register_multirange(**

  *info: [MultirangeInfo](#psycopg.types.multirange.MultirangeInfo "psycopg.types.multirange.MultirangeInfo")*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

)
  다중 범위 타입을 로드하고 덤프할 어댑터를 등록합니다.

  **매개변수:**
    - **info** – 등록할 다중 범위에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.

  이 타입의 데이터를 로드하면 경계가 올바른 하위 타입으로 파싱된 [`Multirange`](#psycopg.types.multirange.Multirange "psycopg.types.multirange.Multirange")가 되도록 로더를 등록합니다.

  참고

  어댑터를 등록해도 이미 만들어진 객체에는, 등록한 컨텍스트의 자식이더라도 영향을 주지 않습니다. 예를 들어 어댑터를 전역으로 등록해도 이미 존재하는 연결에는 영향을 주지 않습니다.

## 복합 타입 어댑터

자세한 내용은 [복합 타입 변환](../basic/pgtypes.md#adapt-composite)를 참고하세요.

**class psycopg.types.composite.CompositeInfo(**

  *name: str*,

  *oid: int*,

  *array_oid: int*,

  ***,

  *regtype: str = ''*,

  *field_names: Sequence[str]*,

  *field_types: Sequence[int]*,

)
  복합 타입에 대한 정보를 관리합니다.

  `CompositeInfo`는 [`TypeInfo`](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")의 서브클래스입니다. 일반적인 사용법, 특히 [`fetch()`](#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch") 메서드는 그 문서를 확인하세요.

  **field_names: tuple[str, ...]**
    복합 타입의 필드 이름이 담긴 튜플.

  **field_types: tuple[int, ...]**
    복합 타입의 필드 OID가 담긴 튜플.

  **python_type: Callable | None**
    [`register_composite()`](#psycopg.types.composite.register_composite "psycopg.types.composite.register_composite")을 호출한 뒤에는 등록된 복합 타입을 변환하는 Python 타입이 들어 있습니다.

**psycopg.types.composite.register_composite(**

  *info: [CompositeInfo](#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo")*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

  *factory: Callable[..., T] | None = None*,

  ***,

  *make_object: Callable[[Sequence[Any], [CompositeInfo](#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo")], T] | None = None*,

  *make_sequence: Callable[[T, [CompositeInfo](#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo")], Sequence[Any]] | None = None*,

)
  복합 타입을 로드하고 덤프할 어댑터를 등록합니다.

  **매개변수:**
    - **info** – 등록할 복합 타입에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.
    - **factory** – 복합 타입에서 읽은 어트리뷰트의 시퀀스로 Python 객체를 만드는 콜러블.
    - **make_object** – Python 타입이 복합 타입의 필드와 호환되는 시퀀스가 아닌 경우, 데이터베이스에서 복합 타입을 로드할 때 사용할 선택적인 함수
    - **make_sequence** – 객체가 복합 타입의 필드와 호환되는 시퀀스가 아닌 경우, 객체를 데이터베이스로 덤프할 때 사용할 선택적인 함수

  참고

  어댑터를 등록해도 이미 만들어진 객체에는, 등록한 컨텍스트의 자식이더라도 영향을 주지 않습니다. 예를 들어 어댑터를 전역으로 등록해도 이미 존재하는 연결에는 영향을 주지 않습니다.

  [`CompositeInfo`](#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo")를 등록한 뒤 등록된 복합 타입의 데이터를 가져오면 `factory`를 호출해 대응하는 Python 객체를 만듭니다. 팩토리를 지정하지 않으면 Psycopg는 복합 타입과 필드가 같은 [`namedtuple`](../../python/library/collections.md#collections.namedtuple "(in Python v3.15)")을 생성해 가져온 데이터를 반환하는 데 사용합니다. 팩토리는 `info.`[`python_type`](#psycopg.types.composite.CompositeInfo.python_type "psycopg.types.composite.CompositeInfo.python_type")에서 사용할 수 있습니다.

  `factory`가 (일반 콜러블이 아니라) 타입이면 그 타입의 덤퍼도 만들어 등록하므로, 그 타입의 객체를 쿼리에 전달하면 등록된 복합 타입으로 변환됩니다. 이는 `factory` 타입이 시퀀스라고 가정합니다. 그렇지 않다면 `make_sequence` 매개변수를 지정할 수 있습니다. 이는 덤프할 객체와 복합 타입 정보를 받아 값의 시퀀스를 반환하는 함수입니다. [예제: 시퀀스가 아닌 Python 객체](../basic/pgtypes.md#composite-non-sequence)를 참고하세요.

  `factory` 콜러블은 복합 타입의 값 시퀀스로 호출됩니다. 위치 인수의 시퀀스를 전달하는 것이 `factory` 타입에 적합하지 않다면 `make_object` 매개변수를 지정할 수 있습니다. 이는 복합 타입 값의 시퀀스와 타입 정보를 받아, 로드할 객체의 새 인스턴스를 반환해야 하는 함수입니다. [예제: 시퀀스가 아닌 Python 객체](../basic/pgtypes.md#composite-non-sequence)를 참고하세요.

  버전 3.3에 추가: `make_object`와 `make_sequence` 매개변수.

## Hstore 어댑터

자세한 내용은 [Hstore 변환](../basic/pgtypes.md#adapt-hstore)를 참고하세요.

**psycopg.types.hstore.register_hstore(*info: [TypeInfo](#psycopg.types.TypeInfo "psycopg.types.TypeInfo")*, *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*)**
  hstore를 로드하고 덤프할 어댑터를 등록합니다.

  **매개변수:**
    - **info** – hstore 타입에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.

  참고

  어댑터를 등록해도 이미 만들어진 객체에는, 등록한 컨텍스트의 자식이더라도 영향을 주지 않습니다. 예를 들어 어댑터를 전역으로 등록해도 이미 존재하는 연결에는 영향을 주지 않습니다.

## Shapely 어댑터

자세한 내용은 [Shapely를 사용한 geometry 변환](../basic/pgtypes.md#adapt-shapely)를 참고하세요.

**psycopg.types.shapely.register_shapely()**
  Shapely 덤퍼와 로더를 등록합니다.

  어댑터에 대해 이 함수를 호출한 뒤에는, PostGIS geometry 객체를 가져오는 쿼리가 텍스트 모드와 바이너리 모드 모두에서 Shapely의 shape 객체 인스턴스를 반환합니다.

  마찬가지로 shape 객체를 데이터베이스로 보낼 수 있습니다.

  Shapely 라이브러리가 설치되어 있어야 합니다.

  **매개변수:**
    - **info** – geometry 타입에 대한 정보가 담긴 객체.
    - **context** – 어댑터를 등록할 컨텍스트. `None`이면 전역으로 등록합니다.

  참고

  어댑터를 등록해도 이미 만들어진 객체에는, 등록한 컨텍스트의 자식이더라도 영향을 주지 않습니다. 예를 들어 어댑터를 전역으로 등록해도 이미 존재하는 연결에는 영향을 주지 않습니다.
