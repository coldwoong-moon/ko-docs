<!-- 원문: https://neo4j.com/docs/python-manual/current/data-types/ | Neo4j Cypher 25, 드라이버 6.0 | 라이선스: 문서별: Apache-2.0, CC BY-NC-SA 4.0, CC BY-SA 4.0 | 번역 상태: 완료 -->

# 데이터 타입과 Cypher 타입 매핑

이 절의 표는 Cypher 데이터 타입과 Python 타입 간의 매핑을 보여 줍니다.

## 핵심 타입 {#_core_types}

| Cypher 타입 | Python 타입 |
| --- | --- |
| [NULL](#NULL) | `None` |
| `LIST` | `list` |
| `MAP` | `dict` |
| `BOOLEAN` | `bool` |
| `INTEGER` | `int` |
| `FLOAT` | `float` |
| `STRING` | `str` |
| `ByteArray` | `bytearray` |
| `UUID` | `uuid.UUID` |

전체 문서는 [API 문서의 핵심 데이터 타입](https://neo4j.com/docs/api/python-driver/6.0/api.html#core-data-types)을 참고하세요.

## 시간 타입 {#_temporal_types}

시간 데이터 타입은 `neo4j.time` 모듈로 구현됩니다. 이 모듈은 ISO-8601과 Cypher를 준수하는 타입 집합을 제공하며, 이 타입들은 Python의 기본 `datetime` 모듈에 있는 타입과 비슷합니다. 드라이버 타입과 기본 타입 간에 변환하려면 `.from_native()`와 `.to_native()` 메서드를 사용하세요(`Duration`에는 적용되지 않습니다). 드라이버의 타입은 나노초 정밀도를 지원하지만 Python의 기본 타입은 지원하지 않으므로 이 변환에서는 정보가 손실될 수 있습니다.

!!! note "Note"

    드라이버의 시간 타입은 [pytz](https://pypi.org/project/pytz/)와 함께 사용하도록 설계되었습니다. 다른 `datetime.tzinfo` 구현(예: `datetime.timezone`, `zoneinfo`, `dateutil.tz`)은 지원되지 않으며 제대로 작동하지 않을 가능성이 높습니다.

시간대 약어 목록은 [tz 데이터베이스 시간대 목록](https://en.wikipedia.org/wiki/List_of_tz_database_time_zones#List)을 참고하세요.

| Cypher 타입 | Python 타입 |
| --- | --- |
| `DATE` | `neo4j.time.Date` |
| `ZONED TIME` | `neo4j.time.Time`† |
| `LOCAL TIME` | `neo4j.time.Time`†† |
| `ZONED DATETIME` | `neo4j.time.DateTime`† |
| `LOCAL DATETIME` | `neo4j.time.DateTime`†† |
| `DURATION` | `neo4j.time.Duration` |

† `tzinfo`가 `None`이 아닌 경우입니다.<br>

†† `tzinfo`가 `None`인 경우입니다.

**쿼리에서 시간 타입을 사용하는 방법**

```python
from datetime import datetime
import pytz
from neo4j import GraphDatabase
from neo4j.time import DateTime

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

friends_since = DateTime(year=1999, month=11, day=23,
                         hour=7, minute=47, nanosecond=4123)
friends_since = pytz.timezone("US/Eastern").localize(friends_since)

# Python's native datetimes work as well.
# They don't support the full feature-set of Neo4j's type though.
# py_friends_since = datetime(year=1999, month=11, day=23, hour=7, minute=47)
# py_friends_since = pytz.timezone("US/Eastern").localize(py_friends_since)

# Create a friendship with the given DateTime, and return the DateTime
with GraphDatabase.driver(URI, auth=AUTH) as driver:
    records, summary, keys = driver.execute_query("""
        MERGE (a:Person {name: $name})
        MERGE (b:Person {name: $friend})
        MERGE (a)-[friendship:KNOWS {since: $friends_since}]->(b)
        RETURN friendship.since
        """, name="Alice", friend="Bob",
        friends_since=friends_since  # or friends_since=py_friends_since
    )
    out_datetime = records[0]["friendship.since"]
    print(out_datetime)  # 1999-11-23T07:47:00.000004123-05:00

    # Converting DateTime to native datetime (lossy)
    py_out_datetime = out_datetime.to_native()  # type: datetime
    print(py_out_datetime)  # 1999-11-23 07:47:00.000004-05:00
```

전체 문서는 [API 문서의 시간 데이터 타입](https://neo4j.com/docs/api/python-driver/6.0/api.html#temporal-data-types)을 참고하세요.

### Date {#_date}

날짜를 담지만 시각과 시간대는 담지 않는 시점을 나타냅니다.

```python
from neo4j.time import Date

d = Date(year=2021, month=11, day=2)
print(d)  # '2021-11-02'
```

전체 문서는 [API 문서의 시간 데이터 타입, Date](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#date)를 참고하세요.

### Time {#_time}

시각과 초 단위의 시간대 오프셋을 담지만 날짜는 담지 않는 시점을 나타냅니다.

```python
from neo4j.time import Time
import pytz

t = Time(hour=7, minute=47, nanosecond=4123, tzinfo=pytz.FixedOffset(-240))
print(t)  # '07:47:00.000004123-04:00'
```

전체 문서는 [API 문서의 시간 데이터 타입, Time](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#time)을 참고하세요.

### LocalTime {#_localtime}

하루 중의 시각을 담지만 날짜와 시간대는 담지 않는 시점을 나타냅니다.

```python
from neo4j.time import Time

t = Time(hour=7, minute=47, nanosecond=4123)
print(t)  # '07:47:00.000004123'
```

전체 문서는 [API 문서의 시간 데이터 타입, Time](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#time)을 참고하세요.

### DateTime {#_datetime}

날짜, 시각, 시간대 식별자를 담는 시점을 나타냅니다.

```python
from neo4j.time import DateTime
import pytz

dt = DateTime(year=2021, month=11, day=2, hour=7, minute=47, nanosecond=4123)
dt = pytz.timezone("US/Eastern").localize(dt)  # time zone localization (optional)
print(dt)  # '2021-11-02T07:47:00.000004123-04:00'
```

전체 문서는 [API 문서의 시간 데이터 타입, DateTime](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#datetime)을 참고하세요.

### LocalDateTime {#_localdatetime}

날짜와 시각을 담지만 시간대는 담지 않는 시점을 나타냅니다.

```python
from neo4j.time import DateTime

dt = DateTime(year=2021, month=11, day=2, hour=7, minute=47, nanosecond=4123)
print(dt)  # '2021-11-02T07:47:00.000004123'
```

전체 문서는 [API 문서의 시간 데이터 타입, DateTime](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#datetime)을 참고하세요.

### Duration {#_duration}

두 시점 사이의 차이를 나타냅니다. 매개변수로 전달된 `datetime.timedelta` 객체는 항상 `neo4j.time.Duration`으로 암시적으로 변환됩니다. `neo4j.time.Duration`을 `datetime.timedelta`로 변환할 수는 없습니다(`datetime.timedelta`가 월을 지원하지 않기 때문입니다).

```python
from neo4j.time import Duration

duration = Duration(years=1, days=2, seconds=3, nanoseconds=4)
print(duration)  # 'P1Y2DT3.000000004S'
```

전체 문서는 [API 문서의 시간 데이터 타입, Duration](https://neo4j.com/docs/api/python-driver/6.0/types/temporal.html#duration)을 참고하세요.

## 공간 타입 {#_spatial_types}

Cypher는 공간 값(점)을 지원하며, Neo4j는 이러한 점 값을 노드와 관계의 프로퍼티로 저장할 수 있습니다.

객체 어트리뷰트 `srid`(*Spatial Reference Identifier*, 공간 참조 식별자의 줄임말)는 공간 타입을 해석할 좌표계를 식별하는 숫자입니다. 각 공간 타입의 고유 식별자라고 생각하면 됩니다.

| Cypher 타입 | Python 타입 |
| --- | --- |
| `POINT` | `neo4j.spatial.Point` |
| `POINT (Cartesian)` | `neo4j.spatial.CartesianPoint` |
| `POINT (WGS-84)` | `neo4j.spatial.WGS84Point` |

전체 문서는 [API 문서의 공간 타입](https://neo4j.com/docs/api/python-driver/6.0/types/spatial.html)을 참고하세요.

### CartesianPoint {#_cartesianpoint}

2D/3D 데카르트 공간의 점을 나타냅니다.<br>

프로퍼티 `x`, `y`, `z`를 노출합니다(`z`는 3D 점에만 해당).

```python
from neo4j.spatial import CartesianPoint

# A 2D CartesianPoint
point = CartesianPoint((1.23, 4.56))
print(point.x, point.y, point.srid)
# 1.23 4.56 7203

# A 3D CartesianPoint
point = CartesianPoint((1.23, 4.56, 7.89))
print(point.x, point.y, point.z, point.srid)
# 1.23 4.56 7.8 9157
```

전체 문서는 [API 문서의 공간 타입, CartesianPoint](https://neo4j.com/docs/api/python-driver/6.0/types/spatial.html#cartesianpoint)를 참고하세요.

### WGS84Point {#_wgs84point}

세계 측지 시스템(WGS84)의 점을 나타냅니다.<br>

프로퍼티 `longitude`, `latitude`, `height`를 노출하며(`height`는 3D 점에만 해당), 이들은 `x`, `y`, `z`의 별칭입니다.

```python
from neo4j.spatial import WGS84Point

# A 2D WGS84Point
point = WGS84Point((1.23, 4.56))
print(point.longitude, point.latitude, point.srid)
# or print(point.x, point.y, point.srid)
# 1.23 4.56 4326

# A 3D WGS84Point
point = WGS84Point((1.23, 4.56, 7.89))
print(point.longitude, point.latitude, point.height, point.srid)
# or print(point.x, point.y, point.z, point.srid)
# 1.23 4.56 7.89 4979
```

전체 문서는 [API 문서의 공간 타입, WSG84Point](https://neo4j.com/docs/api/python-driver/6.0/types/spatial.html#wgs84point)를 참고하세요.

## 그래프 타입 {#_graph_types}

**그래프 타입은 결과로만 전달되며 매개변수로 사용할 수 없습니다**. [쿼리 결과 다루기의 그래프로 변환하기](transformers.md#_transform_to_graph) 절에 그래프 타입을 사용하는 예제가 있습니다.

| Cypher 타입 | Python 타입 |
| --- | --- |
| `NODE` | `neo4j.graph.Node` |
| `RELATIONSHIP` | `neo4j.graph.Relationship` |
| `PATH` | `neo4j.graph.Path` |

전체 문서는 [API 문서의 그래프 타입](https://neo4j.com/docs/api/python-driver/6.0/api.html#graph-data-types)을 참고하세요.

### Node {#_node}

그래프의 노드를 나타냅니다.<br>

프로퍼티 `element_id`는 엔터티의 식별자를 제공합니다. 단일 트랜잭션의 범위 밖에서는 id 값과 요소 간의 매핑이 보장되지 않으므로 주의해서 사용해야 합니다. 즉, 서로 다른 트랜잭션에 걸쳐 `element_id`로 요소를 `MATCH`하는 것은 위험합니다.

```python
from neo4j import GraphDatabase

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

with GraphDatabase.driver(URI, auth=AUTH) as driver:
    records, _, _ = driver.execute_query(
        "MERGE (p:Person {name: $name}) RETURN p AS person",
        name="Alice",
        database_="<database-name>",
    )
    for record in records:
        node = record["person"]
        print(f"Node ID: {node.element_id}\n"
              f"Labels: {node.labels}\n"
              f"Properties: {node.items()}\n"
        )

# Node ID: 4:73e9a61b-b501-476d-ad6f-8d7edf459251:0
# Labels: frozenset({'Person'})
# Properties: dict_items([('name', 'Alice')])
```

전체 문서는 [API 문서의 그래프 타입, Node](https://neo4j.com/docs/api/python-driver/6.0/api.html#neo4j.graph.Node)를 참고하세요.

### Relationship {#_relationship}

그래프의 관계를 나타냅니다.<br>

프로퍼티 `element_id`는 엔터티의 식별자를 제공합니다. 단일 트랜잭션의 범위 밖에서는 id 값과 요소 간의 매핑이 보장되지 않으므로 주의해서 사용해야 합니다.

```python
from neo4j import GraphDatabase

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

with GraphDatabase.driver(URI, auth=AUTH) as driver:
    records, _, _ = driver.execute_query("""
        MERGE (p:Person {name: $name})
        MERGE (p)-[r:KNOWS {status: $status, since: date()}]->(friend:Person {name: $friend_name})
        RETURN r AS friendship
        """, name="Alice", status="BFF", friend_name="Bob",
    )
    for record in records:
        relationship = record["friendship"]
        print(f"Relationship ID: {relationship.element_id}\n"
              f"Start node: {relationship.start_node}\n"
              f"End node: {relationship.end_node}\n"
              f"Type: {relationship.type}\n"
              f"Friends since: {relationship.get('since')}\n"
              f"All properties: {relationship.items()}\n"
        )

# Relationship ID: 5:73e9a61b-b501-476d-ad6f-8d7edf459251:1
# Start node: <Node element_id='4:73e9a61b-b501-476d-ad6f-8d7edf459251:0' labels=frozenset({'Person'}) properties={'name': 'Alice'}>
# End node: <Node element_id='4:73e9a61b-b501-476d-ad6f-8d7edf459251:2' labels=frozenset({'Person'}) properties={'name': 'Bob'}>
# Type: KNOWS
# Friends since: 2022-11-07
# All properties: dict_items([('since', neo4j.time.Date(2022, 11, 7)), ('status', 'BFF')])
```

전체 문서는 [API 문서의 그래프 타입, Relationship](https://neo4j.com/docs/api/python-driver/6.0/api.html#neo4j.graph.Relationship)을 참고하세요.

### Path {#_path}

그래프의 경로를 나타냅니다.

```python
from neo4j import GraphDatabase
from neo4j.time import Date

URI = "<database-uri>"
AUTH = ("<username>", "<password>")

def add_friend(driver, name, status, date, friend_name):
    driver.execute_query("""
        MERGE (p:Person {name: $name})
        MERGE (p)-[r:KNOWS {status: $status, since: $date}]->(friend:Person {name: $friend_name})
        """, name=name, status=status, date=date, friend_name=friend_name,
        database_="<database-name>",
    )

with GraphDatabase.driver(URI, auth=AUTH) as driver:
    # Create some :Person nodes linked by :KNOWS relationships
    add_friend(driver, name="Alice", status="BFF", date=Date.today(), friend_name="Bob")
    add_friend(driver, name="Bob", status="Fiends", date=Date.today(), friend_name="Sofia")
    add_friend(driver, name="Sofia", status="Acquaintances", date=Date.today(), friend_name="Sofia")

    # Follow :KNOWS relationships outgoing from Alice three times, return as path
    records, _, _ = driver.execute_query("""
        MATCH path=(:Person {name: $name})-[:KNOWS*3]->(:Person)
        RETURN path AS friendship_chain
        """, name="Alice",
        database_="<database-name>",
    )
    path = records[0]["friendship_chain"]

    print("-- Path breakdown --")
    for friendship in path:
        print("{name} is friends with {friend} ({status})".format(
            name=friendship.start_node.get("name"),
            friend=friendship.end_node.get("name"),
            status=friendship.get("status"),
        ))
```

전체 문서는 [API 문서의 그래프 타입, Path](https://neo4j.com/docs/api/python-driver/6.0/api.html#neo4j.graph.Path)를 참고하세요.

## 확장 타입 {#_extended_types}

드라이버는 쿼리 매개변수로 더 많은 타입을 지원하며, 이들은 [핵심 타입](#_core_types) 중 하나로 자동 매핑됩니다. 이러한 변환이 이루어지고 서버는 확장 타입에 대해 전혀 알지 못하므로, 드라이버는 결과에서 확장 타입을 반환하지 않고 항상 그에 대응하는 매핑된 타입을 반환합니다.

| 매개변수 타입 | 매핑되는 Python 타입 |
| --- | --- |
| tuple | `list` |
| bytearray | `bytes` |
| numpy `ndarray` | `list`(중첩) |
| pandas `DataFrame` | `dict` |
| pandas `Series` | `list` |
| pandas `Array` | `list` |

일반적으로 특정 매개변수에 어떤 타입 변환이 일어날지 확실하지 않다면 다음 예제처럼 시험해 볼 수 있습니다.

```python
import neo4j

with neo4j.GraphDatabase.driver(URI, auth=AUTH) as driver:
    type_in = ("foo", "bar")
    records, _, _ = driver.execute_query("RETURN $x AS type_out", x=type_in)
    type_out = records[0].get("type_out")
    print(type(type_out))  # <class 'list'>
    print(type_out)        # ['foo', 'bar']
```

## 벡터 타입 {#vector}

*Neo4j 6.0에서 도입*

[`Vector`](https://neo4j.com/docs/api/python-driver/current/types/vector.html#neo4j.vector.Vector) 타입은 Cypher 타입 [`VECTOR`](https://neo4j.com/docs/cypher-manual/current/values-and-types/vector/)에 매핑됩니다. `Vector` 객체는 빅 엔디언 순서로 인코딩된 동종 값이 들어 있는 연속된 메모리 블록(`bytes`)으로 저장됩니다.

여러 데이터 타입으로 `Vector`를 만들 수 있습니다.

**유효한 `Vector` 호출의 몇 가지 예**

```python
Vector([1, 2, 3], "i8")  (1)
Vector(b"\x00\x01\x00\x02", "i16")  (2)
Vector(b"\x01\x00\x02\x00", "i16", byteorder="little")  (3)
Vector(numpy.array([1, 2, 3]))  (4)
Vector(pyarrow.array([1, 2, 3]))  (5)
```

- (1) 부동 소수점 수/정수의 이터러블과 개별 항목의 타입([`VectorDType`](https://neo4j.com/docs/api/python-driver/current/types/vector.html#neo4j.vector.VectorDType))입니다.<br> 지원되는 타입은 다음과 같습니다.

    - `f32`: 32비트 부동 소수점 수(single)
    - `f64`: 64비트 부동 소수점 수(double)
    - `i8`: 8비트 정수
    - `i16`: 16비트 정수
    - `i32`: 32비트 정수
    - `i64`: 64비트 정수

- (2) 원시 바이트와 그 바이트를 파싱할 타입([`VectorDType`](https://neo4j.com/docs/api/python-driver/current/types/vector.html#neo4j.vector.VectorDType))입니다.
- (3) 원시 바이트를 제공할 때 `byteorder`는 선택 사항이며 기본값은 `"big"`입니다.
- (4) `numpy.ndarray`입니다. 다른 매개변수는 받지 않으며 `VectorDType`은 입력에서 추론됩니다.
- (5) `pyarrow.Array`입니다. 다른 매개변수는 받지 않으며 `VectorDType`은 입력에서 추론됩니다.

**벡터를 만들어 저장하기**

```python
from neo4j.vector import Vector

# Create a vector (parsing bytes as big-endian by default)
v = Vector(b"\x00\x01\x02\x03", "i16")
# or (less performant, but friendlier)
v = Vector([1, 513], "i16")

# Store the vector as a node property
driver.execute_query("MERGE (d:Doc {embedding: $vector})", vector=v)
```

!!! important "Important"

    데이터베이스에 `VECTOR` 객체를 저장하려면 서버 버전이 2025.10 이상이고 Enterprise Edition이어야 합니다.

**벡터를 가져와 사용하기**

```python
from neo4j.vector import Vector

# Retrieve a vector
v = driver.execute_query(
    "MATCH (d:Doc) RETURN d.embedding AS v LIMIT 1",
    database_="neo4j",
).records[0]["v"]

# Work with the vector
print(f"Got vector of type {v.dtype} with {len(v)} elements: {v}")
print("raw bytes:", v.raw())
print("python list:", v.to_native())
print("as numpy array:", v.to_numpy())
```

!!! important "Important"

    Python에는 기본 `float32` 타입이 없으므로 `float32` 벡터를 기본 Python 리스트로 변환하면 `float64` 리스트가 되어 표현이 부정확해질 수 있습니다. `float32` 표현을 유지하려면 결과 벡터를 numpy 배열([`Vector.to_numpy`](https://neo4j.com/docs/api/python-driver/current/types/vector.html#neo4j.vector.Vector.to_numpy))이나 pyarrow 배열([`Vector.to_pyarrow`](https://neo4j.com/docs/api/python-driver/current/types/vector.html#neo4j.vector.Vector.to_pyarrow))로 변환하세요.

## UUID {#uuid}

*Neo4j 6.3에서 도입 · Enterprise Edition*

Cypher 타입 [`UUID`](https://neo4j.com/docs/cypher-manual/current/values-and-types/uuid/)는 [`uuid.UUID`](https://docs.python.org/3.10/library/uuid.html#uuid.UUID)에 직접 매핑됩니다.

!!! note "Note"

    UUID를 데이터베이스에 저장했다가 가져오면 `UUID.is_safe` 프로퍼티는 보존되지 않습니다.

**UUID 저장하고 사용하기**

```python
import uuid

# Insert and read a UUID
uuid = driver.execute_query(
    "CREATE (d:Doc {id: $uuid}) RETURN d.id AS id LIMIT 1",
    uuid=uuid.uuid1(),
    database_="neo4j",
).records[0]["id"]

print(f"Got UUID: {uuid}")
```

## UnsupportedType {#unsupportedtype}

*Neo4j 6.0에서 도입*

[`UnsupportedType`](https://neo4j.com/docs/api/python-driver/current/types/other.html#neo4j.types.UnsupportedType) 타입은 Cypher 쿼리가 반환했지만 드라이버가 인식하지 못하는 데이터 타입에 사용됩니다. 이는 클라이언트 버전이 서버 버전에 비해 너무 오래되었을 때 발생합니다.

## 용어집 {#_glossary}

<a id="LTS"></a>LTS
:   *장기 지원*(Long Term Support) 릴리스는 여러 해 동안 지원이 보장되는 릴리스입니다. Neo4j 4.4와 5.26이 LTS 버전입니다.

<a id="Aura"></a>Aura
:   [Aura](https://neo4j.com/product/auradb/)는 Neo4j의 완전관리형 클라우드 서비스입니다. 무료 요금제와 유료 요금제가 모두 있습니다.

<a id="Cypher"></a>Cypher
:   [Cypher](https://neo4j.com/docs/cypher-manual/current/introduction/cypher-overview/)는 데이터베이스에서 데이터를 가져올 수 있는 Neo4j의 그래프 쿼리 언어입니다. SQL과 비슷하지만 그래프를 위한 언어입니다.

<a id="APOC"></a>APOC
:   [Awesome Procedures On Cypher(APOC)](https://neo4j.com/docs/apoc/current/)는 Cypher 자체로는 쉽게 표현할 수 없는 (많은) 함수를 모아 놓은 라이브러리입니다.

<a id="Bolt"></a>Bolt
:   [Bolt](https://neo4j.com/docs/bolt/current/)는 Neo4j 인스턴스와 드라이버 사이의 상호 작용에 사용되는 프로토콜입니다. 기본적으로 포트 7687에서 수신 대기합니다.

<a id="ACID"></a>ACID
:   원자성(Atomicity), 일관성(Consistency), 격리성(Isolation), 지속성(Durability)(ACID)은 데이터베이스 트랜잭션이 안정적으로 처리되도록 보장하는 속성입니다. ACID를 준수하는 DBMS는 장애가 발생하더라도 데이터베이스의 데이터가 정확하고 일관되게 유지되도록 합니다.

<a id="eventual_consistency"></a>최종 일관성(eventual consistency)
:   모든 클러스터 멤버가 *어느 시점에는* 데이터의 최신 버전을 저장하게 된다고 보장하면 그 데이터베이스는 최종 일관성을 가집니다.

<a id="causal_consistency"></a>인과적 일관성(causal consistency)
:   클러스터의 모든 멤버가 읽기 쿼리와 쓰기 쿼리를 같은 순서로 보게 되면 그 데이터베이스는 인과적 일관성을 가집니다. 이는 *최종 일관성*보다 강한 보장입니다.

<a id="NULL"></a>NULL
:   널 표시는 타입이 아니라 값이 없음을 나타내는 자리표시자입니다. 자세한 내용은 [Cypher → `null` 다루기](https://neo4j.com/docs/cypher-manual/current/values-and-types/working-with-null/)를 참고하세요.

<a id="transaction"></a>트랜잭션(transaction)
:   트랜잭션은 전체가 *커밋*되거나 실패 시 *롤백*되는 작업 단위입니다. 은행 이체를 예로 들 수 있습니다. 은행 이체에는 여러 단계가 있지만, 한 계좌에서 돈이 빠져나갔는데 다른 계좌에는 입금되지 않는 일을 막으려면 *모든* 단계가 성공하거나 모두 되돌려져야 합니다.

<a id="backpressure"></a>백프레셔(backpressure)
:   백프레셔는 데이터의 흐름에 반대로 작용하는 힘입니다. 클라이언트가 처리할 수 있는 속도보다 빠르게 들어오는 데이터에 압도되지 않도록 합니다.

<a id="bookmark"></a>북마크(bookmark)
:   *북마크*는 데이터베이스의 어떤 상태를 나타내는 토큰입니다. 쿼리와 함께 하나 이상의 북마크를 전달하면, 서버는 북마크가 나타내는 상태가 확립되기 전에는 그 쿼리가 실행되지 않도록 합니다.

<a id="transaction_function"></a>트랜잭션 함수(transaction function)
:   트랜잭션 함수는 `execute_read` 또는 `execute_write` 호출로 실행되는 콜백입니다. 서버 장애가 발생하면 드라이버가 콜백을 자동으로 다시 실행합니다.

<a id="Driver"></a>드라이버(Driver)
:   [`Driver`](https://neo4j.com/docs/api/python-driver/current/api.html#neo4j.Driver) 객체는 Neo4j 데이터베이스와 연결을 맺는 데 필요한 세부 정보를 담고 있습니다.
