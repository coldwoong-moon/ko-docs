<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/pgtypes.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 그 밖의 PostgreSQL 타입 변환

PostgreSQL은 네이티브 Python 타입에 매핑되지 않는 다른 데이터 타입도 제공합니다. Psycopg는 이를 사용할 수 있도록 래퍼와 변환 함수를 제공합니다.

## 복합 타입 변환

Psycopg는 PostgreSQL 복합 타입([`CREATE TYPE`](https://www.postgresql.org/docs/current/static/sql-createtype.html) 명령으로 만들었거나 테이블 행 타입으로 암시적으로 정의된 타입)을 Python 튜플, [`namedtuple`](../../python/library/collections.md#collections.namedtuple "(in Python v3.15)"), 또는 적절히 설정된 임의의 객체와 상호 변환할 수 있습니다.

복합 타입을 사용하기 전에 [`CompositeInfo`](../api/types.md#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo") 클래스로 그 타입에 대한 정보를 얻고 [`register_composite()`](../api/types.md#psycopg.types.composite.register_composite "psycopg.types.composite.register_composite")으로 등록해야 합니다.

### 예제: Python 시퀀스

`factory` 정보 없이 복합 타입을 등록하면 즉석에서 타입을 만들어 `CompositeInfo.python_type`에 저장합니다.

```python
>>> from psycopg.types.composite import CompositeInfo, register_composite

>>> conn.execute("CREATE TYPE card AS (value int, suit text)")

>>> info = CompositeInfo.fetch(conn, "card")
>>> register_composite(info, conn)

>>> my_card = info.python_type(8, "hearts")
>>> my_card
card(value=8, suit='hearts')

>>> conn.execute(
...     "SELECT pg_typeof(%(card)s), (%(card)s).suit", {"card": my_card}
...     ).fetchone()
('card', 'hearts')

>>> conn.execute("SELECT (%s, %s)::card", [1, "spades"]).fetchone()[0]
card(value=1, suit='spades')
```

중첩된 복합 타입은 복합 타입을 이루는 구성 요소의 타입도 함께 등록되어 있다면 예상대로 처리됩니다:

```python
>>> conn.execute("CREATE TYPE card_back AS (face card, back text)")

>>> info2 = CompositeInfo.fetch(conn, "card_back")
>>> register_composite(info2, conn)

>>> conn.execute("SELECT ((8, 'hearts'), 'blue')::card_back").fetchone()[0]
card_back(face=card(value=8, suit='hearts'), back='blue')
```

### 예제: 시퀀스가 아닌 Python 객체

버전 3.3에 추가.

Python 타입이 키워드 인수를 받거나 PostgreSQL 타입에서 오는 값의 시퀀스가 그 타입에 알맞지 않다면, `make_object(values, info)` 함수를 지정해 복합 타입의 값을 생성할 Python 객체에 맞게 변환할 수 있습니다. 이때 [`CompositeInfo`](../api/types.md#psycopg.types.composite.CompositeInfo "psycopg.types.composite.CompositeInfo") 타입에 있는 정보를 활용할 수도 있습니다. 예를 들면 다음과 같습니다:

```python
>>> from dataclasses import dataclass
>>> from typing import Any, Sequence

>>> @dataclass
... class Card:
...     suit: str
...     value: int

>>> def card_from_db(values: Sequence[Any], info: CompositeInfo) -> Card:
...     return Card(**dict(zip(info.field_names, values)))

>>> register_composite(info, conn, make_object=card_from_db)
>>> conn.execute("select '(1,spades)'::card").fetchone()[0]
Card(suit='spades', value=1)
```

앞의 예제는 PostgreSQL의 데이터를 Python으로 변환하는 로더만 설정합니다. Python `Card` 객체의 덤프도 필요하다면 `Card`를 팩토리로 지정해야 합니다(어떤 객체를 덤프할지 선언하기 위해서입니다). 그리고 `Card`는 시퀀스가 아니므로, 객체 어트리뷰트를 복합 타입의 필드와 일치하는 시퀀스로 변환하는 `make_sequence(object, info)` 함수도 지정해야 합니다:

```python
>>> def card_to_db(card: Card, info: CompositeInfo) -> Sequence[Any]:
...     return [getattr(card, name) for name in info.field_names]

>>> register_composite(
...     info, conn, factory=Card,
...     make_object=card_from_db, make_sequence=card_to_db)

>>> conn.execute(
...     "select %(card)s.value + 1, %(card)s.suit",
...     {"card": Card(suit="hearts", value=8)},
...     ).fetchone()
(9, 'hearts')
```

## 범위 변환

PostgreSQL [범위 타입](https://www.postgresql.org/docs/current/rangetypes.html)은 두 요소 사이의 값 범위를 나타내는 데이터 타입 계열입니다. 요소의 타입을 범위의 *하위 타입(subtype)*이라고 합니다. PostgreSQL은 몇 가지 내장 범위 타입을 제공하며 사용자 지정 타입도 정의할 수 있습니다.

모든 PostgreSQL 범위 타입은 [`Range`](../api/types.md#psycopg.types.range.Range "psycopg.types.range.Range") Python 타입으로 로드됩니다. 이는 [`Generic`](../../python/library/typing.md#typing.Generic "(in Python v3.15)") 타입이며 여러 타입의 경계를 담을 수 있습니다.

내장 범위 객체는 자동으로 변환됩니다. `Range` 객체에 [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 경계가 들어 있으면 `daterange` OID를 사용해 덤프되고, 물론 `daterange` 값은 `Range[date]`로 다시 로드됩니다.

직접 범위 타입을 만들었다면 [`RangeInfo`](../api/types.md#psycopg.types.range.RangeInfo "psycopg.types.range.RangeInfo")와 [`register_range()`](../api/types.md#psycopg.types.range.register_range "psycopg.types.range.register_range")를 사용해 범위 타입을 하위 타입과 연결하고 내장 타입처럼 동작하게 할 수 있습니다.

예제:

```python
>>> from psycopg.types.range import Range, RangeInfo, register_range

>>> conn.execute("CREATE TYPE strrange AS RANGE (SUBTYPE = text)")
>>> info = RangeInfo.fetch(conn, "strrange")
>>> register_range(info, conn)

>>> conn.execute("SELECT pg_typeof(%s)", [Range("a", "z")]).fetchone()[0]
'strrange'

>>> conn.execute("SELECT '[a,z]'::strrange").fetchone()[0]
Range('a', 'z', '[]')
```

## 다중 범위 변환

PostgreSQL 14부터 모든 범위 타입에는 서로 겹치지 않는 범위의 집합을 나타내는 타입인 [다중 범위](https://www.postgresql.org/docs/current/rangetypes.html)가 연결되어 있습니다. 다중 범위는 내장 범위와 사용자 정의 범위 모두에 대해 자동으로 제공됩니다.

모든 PostgreSQL 다중 범위 타입은 [`Multirange`](../api/types.md#psycopg.types.multirange.Multirange "psycopg.types.multirange.Multirange") Python 타입으로 로드됩니다. 이는 [`Range`](../api/types.md#psycopg.types.range.Range "psycopg.types.range.Range") 요소의 가변 시퀀스입니다.

[`Range`](../api/types.md#psycopg.types.range.Range "psycopg.types.range.Range")와 마찬가지로 내장 다중 범위 객체는 자동으로 변환됩니다. `Multirange` 객체에 [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 경계를 갖는 `Range` 객체가 들어 있으면 `datemultirange` OID를 사용해 덤프되고, `datemultirange` 값은 `Multirange[date]`로 다시 로드됩니다.

직접 범위 타입을 만들었다면 [`MultirangeInfo`](../api/types.md#psycopg.types.multirange.MultirangeInfo "psycopg.types.multirange.MultirangeInfo")와 [`register_multirange()`](../api/types.md#psycopg.types.multirange.register_multirange "psycopg.types.multirange.register_multirange")를 사용해 그 결과로 생긴 다중 범위 타입을 하위 타입과 연결하고 내장 타입처럼 동작하게 할 수 있습니다.

예제:

```python
>>> from psycopg.types.multirange import \
...     Multirange, MultirangeInfo, register_multirange
>>> from psycopg.types.range import Range

>>> conn.execute("CREATE TYPE strrange AS RANGE (SUBTYPE = text)")
>>> info = MultirangeInfo.fetch(conn, "strmultirange")
>>> register_multirange(info, conn)

>>> rec = conn.execute(
...     "SELECT pg_typeof(%(mr)s), %(mr)s",
...     {"mr": Multirange([Range("a", "q"), Range("l", "z")])}).fetchone()

>>> rec[0]
'strmultirange'
>>> rec[1]
Multirange([Range('a', 'z', '[)')])
```

## Hstore 변환

[`hstore`](https://www.postgresql.org/docs/current/static/hstore.html) 데이터 타입은 PostgreSQL에 내장된 키-값 저장소입니다. 키나 키/값 쌍으로 검색할 수 있는 GiST나 GIN 인덱스를 지원하며, 동등 비교와 고유성 등을 위한 일반 BTree 인덱스도 지원합니다.

Psycopg는 Python `dict` 객체와 `hstore` 구조체를 상호 변환할 수 있습니다. 키와 값이 문자열인 딕셔너리만 지원됩니다. `None`은 값으로는 허용되지만 키로는 허용되지 않습니다.

`hstore` 데이터 타입을 사용하려면 다음을 사용해 데이터베이스에 로드해야 합니다.

```text
=# CREATE EXTENSION hstore;
```

`hstore` 데이터 타입은 contrib 모듈로 배포되므로 oid가 잘 알려져 있지 않습니다. 따라서 `TypeInfo`. [`fetch()`](../api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch")를 사용해 데이터베이스를 쿼리하고 oid를 얻어야 합니다. 결과 객체를 [`register_hstore()`](../api/types.md#psycopg.types.hstore.register_hstore "psycopg.types.hstore.register_hstore")에 전달하면, 어댑터를 등록한 컨텍스트에서 `dict`를 `hstore` 값으로 덤프하고 `hstore` 값을 다시 `dict`로 파싱하도록 설정할 수 있습니다.

예제:

```python
>>> from psycopg.types import TypeInfo
>>> from psycopg.types.hstore import register_hstore

>>> info = TypeInfo.fetch(conn, "hstore")
>>> register_hstore(info, conn)

>>> conn.execute("SELECT pg_typeof(%s)", [{"a": "b"}]).fetchone()[0]
'hstore'

>>> conn.execute("SELECT 'foo => bar'::hstore").fetchone()[0]
{'foo': 'bar'}
```

## Shapely를 사용한 geometry 변환

[PostGIS](https://postgis.net/) 확장을 사용할 때 [geometry](https://postgis.net/docs/geometry.html) 값을 가져와 자동으로 [Shapely](https://github.com/Toblerity/Shapely) 인스턴스로 변환하면 유용할 수 있습니다. 마찬가지로 이러한 인스턴스를 데이터베이스에 저장하면서 변환이 자동으로 일어나게 하고 싶을 수도 있습니다.

경고

Psycopg는 `shapely` 패키지에 의존하지 않습니다. 이 라이브러리를 프로젝트의 추가 의존성으로 설치해야 합니다.

경고

이 모듈은 실험적이며 앞으로 사용자의 피드백에 따라 변경될 수 있습니다.

PostGIS는 확장이므로 `geometry` 타입의 oid는 잘 알려져 있지 않습니다. 따라서 `TypeInfo`. [`fetch()`](../api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch")를 사용해 데이터베이스를 쿼리하고 oid를 찾아야 합니다. 결과 객체를 [`register_shapely()`](../api/types.md#psycopg.types.shapely.register_shapely "psycopg.types.shapely.register_shapely")에 전달하면, 어댑터를 등록한 컨텍스트에서 [shape](https://shapely.readthedocs.io/en/stable/manual.html#shapely.geometry.shape) 인스턴스를 `geometry` 열로 덤프하고 `geometry` 데이터를 다시 `shape` 인스턴스로 파싱하도록 설정할 수 있습니다.

예제:

```python
>>> from psycopg.types import TypeInfo
>>> from psycopg.types.shapely import register_shapely
>>> from shapely.geometry import Point

>>> info = TypeInfo.fetch(conn, "geometry")
>>> register_shapely(info, conn)

>>> conn.execute("SELECT pg_typeof(%s)", [Point(1.2, 3.4)]).fetchone()[0]
'geometry'

>>> conn.execute("""
... SELECT ST_GeomFromGeoJSON('{
...     "type":"Point",
...     "coordinates":[-48.23456,20.12345]}')
... """).fetchone()[0]
<shapely.geometry.multipolygon.MultiPolygon object at 0x7fb131f3cd90>
```

geometry 어댑터를 특정 객체(연결이나 커서)에 등록하면 다른 연결과 커서는 영향을 받지 않는다는 점에 유의하세요:

```python
>>> conn2 = psycopg.connect(CONN_STR)
>>> conn2.execute("""
... SELECT ST_GeomFromGeoJSON('{
...     "type":"Point",
...     "coordinates":[-48.23456,20.12345]}')
... """).fetchone()[0]
'0101000020E61000009279E40F061E48C0F2B0506B9A1F3440'
```
