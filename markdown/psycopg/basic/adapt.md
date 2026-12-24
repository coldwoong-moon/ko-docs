<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/adapt.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 기본 Python 타입 변환

많은 표준 Python 타입은 쿼리를 실행할 때 SQL로 변환되고 Python 객체로 반환됩니다.

다음 데이터 타입은 별도의 설정 없이 Python과 PostgreSQL 사이에서 바로 변환됩니다. 변환을 사용자 지정해야 한다면 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 살펴보세요.

## 불리언 변환

Python `bool` 값 `True`와 `False`는 이에 해당하는 [PostgreSQL 불리언 타입](https://www.postgresql.org/docs/current/datatype-boolean.html)으로 변환됩니다:

```python
>>> cur.execute("SELECT %s, %s", (True, False))
# equivalent to "SELECT true, false"
```

버전 3.2에서 변경: [`numpy.bool_`](https://numpy.org/doc/stable/reference/arrays.scalars.html#numpy.bool_ "(numpy_mini에서)") 값도 덤프할 수 있습니다.

## 숫자 변환

더 보기

- [PostgreSQL 숫자 타입](https://www.postgresql.org/docs/current/static/datatype-numeric.html)

- Python `int` 값은 수의 크기에 따라 PostgreSQL `smallint`, `integer`, `bigint`, `numeric`으로 변환될 수 있습니다. Psycopg는 사용할 수 있는 가장 작은 데이터 타입을 선택합니다. PostgreSQL이 타입을 더 큰 쪽으로는 자동으로 캐스팅할 수 있지만(예를 들어 PostgreSQL이 `integer`를 기대하는 곳에 `smallint`를 전달하면 기꺼이 받아들입니다) 더 작은 쪽으로는 자동으로 캐스팅하지 않기 때문입니다(예를 들어 함수에 `integer` 인수가 있을 때 `bigint` 값을 전달하면 값이 1이더라도 실패합니다).
- Python `float` 값은 PostgreSQL `float8`로 변환됩니다.
- Python [`Decimal`](../../python/library/decimal.md#decimal.Decimal "(in Python v3.15)") 값은 PostgreSQL `numeric`으로 변환됩니다.

숫자를 특정 PostgreSQL 타입으로 전달해야 한다면 [숫자 래퍼](../api/types.md#numeric-wrappers) 중 하나로 감쌀 수 있습니다. 예를 들어 [`Int8(1)`](../api/types.md#psycopg.types.numeric.Int8 "psycopg.types.numeric.Int8")은 `bigint`로, [`Float4(1.5)`](../api/types.md#psycopg.types.numeric.Float4 "psycopg.types.numeric.Float4")는 `real`로 전달됩니다.

경고

Python `int` 타입은 임의 정밀도를 갖지만 PostgreSQL 정수는 그렇지 않습니다. 타입 범위를 벗어난 값(예를 들어 `bigint`에서 2 ** 63 - 1보다 큰 값)을 쿼리에 전달하면 `numeric`으로 취급됩니다. `integer`/`bigint` 열을 `numeric` 값과 비교하면 *열*이 `numeric`으로 캐스팅되어 그 열의 인덱스를 사용할 수 없게 됩니다. 쿼리는 순차 스캔으로 저하되고, 큰 테이블에서는 몇 자릿수나 더 오래 걸릴 수 있으며, 값이 사용자 입력에서 온다면 DoS 공격 수단으로 악용될 수 있습니다.

이를 피하려면 값을 쿼리에 전달하기 전에 타입 범위를 벗어나지 않는지 검증하거나, 값을 열 타입으로 명시적으로 캐스팅하면 됩니다(예: `%s::bigint`). 명시적으로 캐스팅하면 범위를 벗어난 값은 쿼리 계획을 조용히 저하시키는 대신 명확한 오류와 함께 실패합니다.

이 동작에 대한 자세한 내용은 [Forcing sequential scans on PostgreSQL (2022)](https://code.jeremyevans.net/2022-11-01-forcing-sequential-scans-on-postgresql) 글을 참고하세요.

반대 방향에서는 작은 타입(`int2`, `int4`, `float4`)이 더 큰 Python 타입으로 승격됩니다.

참고

성능상의 이유나 다루기 쉽다는 이유로 `numeric` 데이터를 `float`로 받고 싶을 때가 있을 수 있습니다. 어댑터를 설정해 [PostgreSQL numeric을 Python float로 캐스팅](../advanced/adapt.md#adapt-example-float)할 수 있습니다. 물론 이렇게 하면 정밀도가 손실될 수 있습니다.

버전 3.2에서 변경: NumPy [정수](https://numpy.org/doc/stable/reference/arrays.scalars.html#integer-types)와 [부동 소수점](https://numpy.org/doc/stable/reference/arrays.scalars.html#floating-point-types) 값도 덤프할 수 있습니다.

## 문자열 변환

더 보기

- [PostgreSQL 문자 타입](https://www.postgresql.org/docs/current/datatype-character.html)

Python `str` 값은 PostgreSQL 문자열 구문으로 변환되고, `text`나 `varchar` 같은 PostgreSQL 타입은 다시 Python `str`로 변환됩니다.

```python
conn = psycopg.connect()
conn.execute(
    "INSERT INTO menu (id, entry) VALUES (%s, %s)",
    (1, "Crème Brûlée at 4.99€"))
conn.execute("SELECT entry FROM menu WHERE id = 1").fetchone()[0]
'Crème Brûlée at 4.99€'
```

PostgreSQL 데이터베이스에는 [인코딩이 있고](https://www.postgresql.org/docs/current/sql-createdatabase.html), [세션에도 인코딩이 있으며](https://www.postgresql.org/docs/current/multibyte.html), 세션 인코딩은 `Connection.info.`[`encoding`](../api/objects.md#psycopg.ConnectionInfo.encoding "psycopg.ConnectionInfo.encoding") 어트리뷰트로 노출됩니다. 데이터베이스와 연결이 UTF-8 인코딩이라면 아마 문제가 없을 것입니다. 그렇지 않다면 애플리케이션이 데이터베이스가 처리할 수 있는 비ASCII 문자만 다루도록 해야 합니다. 그러지 않으면 인코딩/디코딩 오류가 발생할 수 있습니다.

```python
# The encoding is set at connection time according to the db configuration
conn.info.encoding
'utf-8'

# The Latin-9 encoding can manage some European accented letters
# and the Euro symbol
conn.execute("SET client_encoding TO LATIN9")
conn.execute("SELECT entry FROM menu WHERE id = 1").fetchone()[0]
'Crème Brûlée at 4.99€'

# The Latin-1 encoding doesn't have a representation for the Euro symbol
conn.execute("SET client_encoding TO LATIN1")
conn.execute("SELECT entry FROM menu WHERE id = 1").fetchone()[0]
# Traceback (most recent call last)
# ...
# UntranslatableCharacter: character with byte sequence 0xe2 0x82 0xac
# in encoding "UTF8" has no equivalent in encoding "LATIN1"
```

드물게 데이터베이스에 예상치 못한 인코딩의 문자열이 있을 수 있습니다. `SQL_ASCII` 클라이언트 인코딩을 사용하면 데이터베이스에서 오는 데이터의 디코딩이 비활성화되고 데이터가 `bytes`로 반환됩니다.

```python
conn.execute("SET client_encoding TO SQL_ASCII")
conn.execute("SELECT entry FROM menu WHERE id = 1").fetchone()[0]
b'Cr\xc3\xa8me Br\xc3\xbbl\xc3\xa9e at 4.99\xe2\x82\xac'
```

또는 인코딩을 알 수 없는 데이터를 `bytea`로 캐스팅해 다른 문자열은 그대로 두고 그 데이터만 바이트로 가져올 수 있습니다. [바이너리 변환](#adapt-binary)를 참고하세요.

PostgreSQL 텍스트에는 `0x00` 바이트가 들어갈 수 없다는 점에 유의하세요. 바이너리 0이 들어 있을 수 있는 Python 문자열을 저장해야 한다면 `bytea` 필드를 사용해야 합니다.

## 바이너리 변환

바이너리 객체를 나타내는 Python 타입(`bytes`, `bytearray`, `memoryview`)은 기본적으로 `bytea` 필드로 변환됩니다. 기본적으로 받은 데이터는 `bytes`로 반환됩니다.

큰 바이너리 데이터(바이너리 문서나 이미지 등)를 bytea 필드에 저장한다면 바이너리 형식으로 값을 전달하고 반환받는 것이 좋습니다. 그렇지 않으면 바이너리 데이터가 [ASCII 이스케이프](https://www.postgresql.org/docs/current/datatype-binary.html)를 거치면서 CPU 시간이 들고 대역폭을 더 사용합니다. 자세한 내용은 [바이너리 매개변수와 결과](params.md#binary-data)를 참고하세요.

## 날짜/시간 타입 변환

더 보기

- [PostgreSQL 날짜/시간 타입](https://www.postgresql.org/docs/current/datatype-datetime.html)

- Python [`date`](../../python/library/datetime.md#datetime.date "(in Python v3.15)") 객체는 PostgreSQL `date`로 변환됩니다.
- Python [`datetime`](../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체는 PostgreSQL `timestamp`(`tzinfo`가 설정되지 않은 경우) 또는 `timestamptz`(설정된 경우)로 변환됩니다.
- Python [`time`](../../python/library/datetime.md#datetime.time "(in Python v3.15)") 객체는 PostgreSQL `time`(`tzinfo`가 설정되지 않은 경우) 또는 `timetz`(설정된 경우)로 변환됩니다.
- Python [`timedelta`](../../python/library/datetime.md#datetime.timedelta "(in Python v3.15)") 객체는 PostgreSQL `interval`로 변환됩니다.

PostgreSQL `timestamptz` 값은 [연결의 TimeZone 설정](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-TIMEZONE)으로 시간대가 지정되어 반환됩니다. 이 설정은 `Connection.info`.[`timezone`](../api/objects.md#psycopg.ConnectionInfo.timezone "psycopg.ConnectionInfo.timezone") 어트리뷰트에서 Python [`ZoneInfo`](../../python/library/zoneinfo.md#zoneinfo.ZoneInfo "(in Python v3.15)") 객체로 사용할 수 있습니다:

```python
>>> conn.info.timezone
zoneinfo.ZoneInfo(key='Europe/London')

>>> conn.execute("select '2048-07-08 12:00'::timestamptz").fetchone()[0]
datetime.datetime(2048, 7, 8, 12, 0, tzinfo=zoneinfo.ZoneInfo(key='Europe/London'))
```

참고

PostgreSQL `timestamptz`는 ‘시간대가 붙은 타임스탬프’를 저장하지 않습니다. 타임스탬프를 항상 UTC로 저장하고, 출력할 때 연결의 TimeZone 설정으로 변환합니다:

```python
>>> conn.execute("SET TIMEZONE to 'Europe/Rome'")  # UTC+2 in summer

>>> conn.execute("SELECT '2042-07-01 12:00Z'::timestamptz").fetchone()[0]  # UTC input
datetime.datetime(2042, 7, 1, 14, 0, tzinfo=zoneinfo.ZoneInfo(key='Europe/Rome'))
```

자세한 내용은 [시간대에 대한 PostgreSQL 문서](https://www.postgresql.org/docs/current/datatype-datetime.html#DATATYPE-TIMEZONES)를 확인하세요.

경고

시간대가 있는 시각은 엉뚱한 객체입니다. 날짜를 모르면 일광 절약 시간제 규칙이 있는 시간대의 오프셋도 알 수 없기 때문입니다.

엉뚱하기는 하지만 시간대가 있는 시각은 Python과 PostgreSQL에서 모두 지원됩니다. 다만 고정 오프셋 시간대만 지원됩니다. 데이터베이스에서 로드한 Postgres `timetz` 값은 `tzinfo` 어트리뷰트가 고정 오프셋(예를 들어 [`timezone`](../../python/library/datetime.md#datetime.timezone "(in Python v3.15)") 값)으로 지정된 Python `time` 객체가 됩니다:

```python
>>> conn.execute("SET TIMEZONE to 'Europe/Rome'")

# UTC+1 in winter
>>> conn.execute("SELECT '2042-01-01 12:00Z'::timestamptz::timetz").fetchone()[0]
datetime.time(13, 0, tzinfo=datetime.timezone(datetime.timedelta(seconds=3600)))

# UTC+2 in summer
>>> conn.execute("SELECT '2042-07-01 12:00Z'::timestamptz::timetz").fetchone()[0]
datetime.time(14, 0, tzinfo=datetime.timezone(datetime.timedelta(seconds=7200)))
```

Python `time` 객체의 덤프는 고정 오프셋 `tzinfo`에서만 지원됩니다. Postgres가 반환하는 것이나, 시각의 [`utcoffset`](../../python/library/datetime.md#datetime.time.utcoffset "(in Python v3.15)")이 값을 반환하게 하는 [`tzinfo`](../../python/library/datetime.md#datetime.tzinfo "(in Python v3.15)") 구현이 이에 해당합니다.

### Python의 날짜와 시간 한계

PostgreSQL 날짜와 시간 객체는 Python [`datetime`](../../python/library/datetime.md#module-datetime "(in Python v3.15)") 객체로 나타낼 수 없는 값을 나타낼 수 있습니다.

- 9999년 이후의 날짜와 타임스탬프, 특수 값 `infinity`
- 1년 이전의 날짜와 타임스탬프, 특수 값 `-infinity`
- 24:00:00 시각
- `infinity`와 `-infinity` 간격(PostgreSQL 17부터)

이러한 값을 로드하면 [`DataError`](../api/errors.md#psycopg.DataError "psycopg.DataError")가 발생합니다.

이러한 값을 처리해야 한다면 직접 매핑을 정의하고(예를 들어 [`datetime.date.max`](../../python/library/datetime.md#datetime.date.max "(in Python v3.15)")보다 큰 모든 값을 `date.max`로, 24:00 시각을 00:00으로 매핑) 이 기능을 추가로 구현하는 기본 로더의 서브클래스를 작성하면 됩니다. [이 예제](../advanced/adapt.md#adapt-example-inf-date)를 참고하세요.

### DateStyle과 IntervalStyle의 한계

`timestamp with time zone`을 텍스트 형식으로 로드하는 것은 연결의 [DateStyle](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DATESTYLE)이 `ISO` 형식으로 설정된 경우에만 지원됩니다. 다른 형식의 시각과 시간대 표현은 모호합니다.

또한 이 글을 쓰는 시점에 [IntervalStyle](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-INTERVALSTYLE)에 지원되는 값은 `postgres`뿐입니다. 다른 설정에서 `interval` 데이터를 텍스트 형식으로 로드하는 것은 지원되지 않습니다.

서버가 기본적으로 다르게 설정되어 있다면 `options` 연결 매개변수를 사용해 지원되는 스타일로 연결을 얻을 수 있습니다. 예를 들면 다음과 같습니다:

```python
>>> conn = psycopg.connect(options="-c datestyle=ISO,YMD")
>>> conn.execute("show datestyle").fetchone()[0]
# 'ISO, YMD'
```

이 GUC 매개변수는 텍스트 형식으로 로드할 때만 영향을 줍니다. 타임스탬프나 간격을 [바이너리 형식](params.md#binary-data)으로 로드할 때는 DateStyle이나 IntervalStyle의 영향을 받지 않습니다.

## JSON 변환

Psycopg는 Python 객체와 PostgreSQL [json/jsonb 타입](https://www.postgresql.org/docs/current/datatype-json.html) 사이를 매핑할 수 있으며, 사용하는 로드 함수와 덤프 함수를 사용자 지정할 수 있습니다.

여러 Python 객체가 JSON으로 간주될 수 있으므로(딕셔너리, 리스트, 스칼라, 이를 사용하도록 사용자 지정한 dumps 함수를 쓴다면 날짜/시간까지도), Psycopg에서는 JSON으로 덤프할 객체를 [`psycopg.types.json.Json`](../api/types.md#psycopg.types.json.Json "psycopg.types.json.Json")이나 [`Jsonb`](../api/types.md#psycopg.types.json.Jsonb "psycopg.types.json.Jsonb") 래퍼로 감싸야 합니다.

```python
from psycopg.types.json import Jsonb

thing = {"foo": ["bar", 42]}
conn.execute("INSERT INTO mytable VALUES (%s)", [Jsonb(thing)])
```

기본적으로 Psycopg는 표준 라이브러리의 [`json.dumps`](../../python/library/json.md#json.dumps "(in Python v3.15)")와 [`json.loads`](../../python/library/json.md#json.loads "(in Python v3.15)") 함수를 사용해 Python 객체를 JSON으로 직렬화하고 역직렬화합니다. 직렬화 방식을 사용자 지정하려면(예를 들어 직렬화 매개변수를 바꾸거나 다른 JSON 라이브러리를 사용하려면) [`psycopg.types.json.set_json_dumps()`](../api/types.md#psycopg.types.json.set_json_dumps "psycopg.types.json.set_json_dumps")와 [`set_json_loads()`](../api/types.md#psycopg.types.json.set_json_loads "psycopg.types.json.set_json_loads") 함수를 사용해 직접 만든 함수를 지정할 수 있습니다. 전역으로 적용할 수도 있고 특정 컨텍스트(연결이나 커서)에 적용할 수도 있습니다.

```python
from functools import partial
from psycopg.types.json import Jsonb, set_json_dumps, set_json_loads
import ujson

# Use a faster dump function
set_json_dumps(ujson.dumps)

# Return floating point values as Decimal, just in one connection
set_json_loads(partial(json.loads, parse_float=Decimal), conn)

conn.execute("SELECT %s", [Jsonb({"value": 123.45})]).fetchone()[0]
# {'value': Decimal('123.45')}
```

특정 객체에 대해서만 더 구체적으로 덤프를 사용자 지정해야 한다면(같은 쿼리에서 서로 다른 설정을 쓰는 경우 포함) [`Json`](../api/types.md#psycopg.types.json.Json "psycopg.types.json.Json")/[`Jsonb`](../api/types.md#psycopg.types.json.Jsonb "psycopg.types.json.Jsonb") 래퍼에 `dumps` 매개변수를 지정할 수 있습니다. 이 매개변수는 `set_json_dumps()`로 지정한 것보다 우선합니다.

```python
from uuid import UUID, uuid4

class UUIDEncoder(json.JSONEncoder):
    """A JSON encoder which can dump UUID."""
    def default(self, obj):
        if isinstance(obj, UUID):
            return str(obj)
        return json.JSONEncoder.default(self, obj)

uuid_dumps = partial(json.dumps, cls=UUIDEncoder)
obj = {"uuid": uuid4()}
cnn.execute("INSERT INTO objs VALUES %s", [Json(obj, dumps=uuid_dumps)])
# will insert: {'uuid': '0a40799d-3980-4c65-8315-2956b18ab0e1'}
```

## 리스트 변환

Python `list` 객체는 [PostgreSQL 배열](https://www.postgresql.org/docs/current/arrays.html)로, 또 그 반대로 변환됩니다. 같은 타입의 객체가 들어 있는 리스트만 PostgreSQL로 덤프할 수 있습니다(다만 리스트에 `None` 요소가 있어도 됩니다).

참고

`IN` 연산자와 함께 사용하려는 값의 리스트가 있다면… 그러지 마세요. 동작하지 않습니다(리스트로도, 튜플로도 안 됩니다):

```python
>>> conn.execute("SELECT * FROM mytable WHERE id IN %s", [[10,20,30]])
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
psycopg.errors.SyntaxError: syntax error at or near "$1"
LINE 1: SELECT * FROM mytable WHERE id IN $1
                                          ^
```

대신 [‘= ANY()’ 표현식](https://www.postgresql.org/docs/current/functions-comparisons.html#id-1.5.8.30.16)을 사용하고 값을 리스트로(튜플이 아니라) 전달하면 됩니다.

```python
>>> conn.execute("SELECT * FROM mytable WHERE id = ANY(%s)", [[10,20,30]])
```

이 방법은 빈 리스트에서도 동작한다는 장점이 있습니다. `IN ()`은 유효한 SQL이 아닙니다.

## UUID 변환

Python [`uuid.UUID`](../../python/library/uuid.md#uuid.UUID "(in Python v3.15)") 객체는 PostgreSQL [UUID 타입](https://www.postgresql.org/docs/current/datatype-uuid.html)으로, 또 그 반대로 변환됩니다:

```python
>>> conn.execute("select gen_random_uuid()").fetchone()[0]
UUID('97f0dd62-3bd2-459e-89b8-a5e36ea3c16c')

>>> from uuid import uuid4
>>> conn.execute("select gen_random_uuid() = %s", [uuid4()]).fetchone()[0]
False  # long shot
```

## 네트워크 데이터 타입 변환

[`ipaddress`](../../python/library/ipaddress.md#module-ipaddress "(in Python v3.15)") 모듈의 객체는 PostgreSQL [네트워크 주소 타입](https://www.postgresql.org/docs/current/datatype-net-types.html#DATATYPE-CIDR)으로 변환됩니다.

- [`IPv4Address`](../../python/library/ipaddress.md#ipaddress.IPv4Address "(in Python v3.15)"), [`IPv4Interface`](../../python/library/ipaddress.md#ipaddress.IPv4Interface "(in Python v3.15)") 객체는 PostgreSQL `inet` 타입으로 변환됩니다. 반대 방향에서는 단일 주소를 나타내는 `inet` 값은 `IPv4Address`로, 그 밖의 값은 `IPv4Interface`로 변환됩니다.
- [`IPv4Network`](../../python/library/ipaddress.md#ipaddress.IPv4Network "(in Python v3.15)") 객체는 `cidr` 타입으로, 또 그 반대로 변환됩니다.
- [`IPv6Address`](../../python/library/ipaddress.md#ipaddress.IPv6Address "(in Python v3.15)"), [`IPv6Interface`](../../python/library/ipaddress.md#ipaddress.IPv6Interface "(in Python v3.15)"), [`IPv6Network`](../../python/library/ipaddress.md#ipaddress.IPv6Network "(in Python v3.15)") 객체는 IPv6 `inet`과 `cidr` 값에 대해 같은 규칙을 따릅니다.

```python
>>> conn.execute("select '192.168.0.1'::inet, '192.168.0.1/24'::inet").fetchone()
(IPv4Address('192.168.0.1'), IPv4Interface('192.168.0.1/24'))

>>> conn.execute("select '::ffff:1.2.3.0/120'::cidr").fetchone()[0]
IPv6Network('::ffff:102:300/120')
```

## Enum 변환

버전 3.1에 추가.

Psycopg는 Python [`Enum`](../../python/library/enum.md#enum.Enum "(in Python v3.15)") 서브클래스를 PostgreSQL enum 타입([`CREATE TYPE ... AS ENUM (...)`](https://www.postgresql.org/docs/current/static/datatype-enum.html) 명령으로 생성)으로 변환할 수 있습니다.

양방향 enum 매핑을 설정하려면 [`EnumInfo`](../api/types.md#psycopg.types.enum.EnumInfo "psycopg.types.enum.EnumInfo") 클래스로 PostgreSQL enum에 대한 정보를 얻고 [`register_enum()`](../api/types.md#psycopg.types.enum.register_enum "psycopg.types.enum.register_enum")으로 등록해야 합니다. 등록되지 않은 enum과 등록된 enum은 동작이 다릅니다.

- [`register_enum()`](../api/types.md#psycopg.types.enum.register_enum "psycopg.types.enum.register_enum")으로 enum을 등록하지 않은 경우:

  - 순수 `Enum` 클래스는 멤버 이름을 값으로 사용해 일반 문자열로 덤프됩니다. unknown oid가 사용되므로 PostgreSQL은 대부분의 컨텍스트(enum 필드나 텍스트 필드 등)에서 이 문자열을 사용할 수 있습니다.

    버전 3.1에서 변경: 이전 버전에서는 순수 enum의 덤프가 지원되지 않아 “cannot adapt” 오류가 발생했습니다.
  - 믹스인 enum은 믹스인 타입에 따라 덤프됩니다(`class MyIntEnum(int, Enum)`은 `Enum`이라기보다 더 구체적으로 `int`이므로 기본적으로 `int` 규칙에 따라 덤프됩니다).
  - PostgreSQL enum은 Python 문자열로 로드됩니다. 이러한 enum의 배열을 로드하려면 [`types.TypeInfo.fetch()`](../api/types.md#psycopg.types.TypeInfo.fetch "psycopg.types.TypeInfo.fetch")로 OID를 찾아 [`register()`](../api/types.md#psycopg.types.TypeInfo.register "psycopg.types.TypeInfo.register")로 등록해야 합니다.
- enum을 등록한 경우([`EnumInfo`](../api/types.md#psycopg.types.enum.EnumInfo "psycopg.types.enum.EnumInfo")`.fetch()`와 [`register_enum()`](../api/types.md#psycopg.types.enum.register_enum "psycopg.types.enum.register_enum") 사용):

  - Enum 클래스는 순수형과 믹스인 모두 이름으로 덤프됩니다.
  - 등록된 PostgreSQL enum은 등록된 Python enum 멤버로 다시 로드됩니다.

예제:

```python
>>> from enum import Enum, auto
>>> from psycopg.types.enum import EnumInfo, register_enum

>>> class UserRole(Enum):
...     ADMIN = auto()
...     EDITOR = auto()
...     GUEST = auto()

>>> conn.execute("CREATE TYPE user_role AS ENUM ('ADMIN', 'EDITOR', 'GUEST')")

>>> info = EnumInfo.fetch(conn, "user_role")
>>> register_enum(info, conn, UserRole)

>>> some_editor = info.enum.EDITOR
>>> some_editor
<UserRole.EDITOR: 2>

>>> conn.execute(
...     "SELECT pg_typeof(%(editor)s), %(editor)s",
...     {"editor": some_editor}
... ).fetchone()
('user_role', <UserRole.EDITOR: 2>)

>>> conn.execute(
...     "SELECT ARRAY[%s, %s]",
...     [UserRole.ADMIN, UserRole.GUEST]
... ).fetchone()
[<UserRole.ADMIN: 1>, <UserRole.GUEST: 3>]
```

Python enum과 PostgreSQL enum이 1:1로 대응하지 않는다면(예를 들어 멤버의 이름이 다르거나, 둘 이상의 Python enum이 같은 PostgreSQL enum에 매핑되어야 하거나 그 반대인 경우) `mapping` 매개변수로 예외를 지정할 수 있습니다.

`mapping`은 Python enum 멤버를 키로, 대응하는 PostgreSQL enum 레이블을 값으로 갖는 딕셔너리이거나, 같은 의미의 `(member, label)` 쌍의 리스트(일부 멤버가 반복될 때 유용)여야 합니다. 순서가 중요합니다. 어느 한쪽의 요소가 두 번 이상 지정되면 시퀀스의 마지막 쌍이 우선합니다:

```python
# Legacy roles, defined in medieval times.
>>> conn.execute(
...     "CREATE TYPE abbey_role AS ENUM ('ABBOT', 'SCRIBE', 'MONK', 'GUEST')")

>>> info = EnumInfo.fetch(conn, "abbey_role")
>>> register_enum(info, conn, UserRole, mapping=[
...     (UserRole.ADMIN, "ABBOT"),
...     (UserRole.EDITOR, "SCRIBE"),
...     (UserRole.EDITOR, "MONK")])

>>> conn.execute("SELECT '{ABBOT,SCRIBE,MONK,GUEST}'::abbey_role[]").fetchone()[0]
[<UserRole.ADMIN: 1>,
 <UserRole.EDITOR: 2>,
 <UserRole.EDITOR: 2>,
 <UserRole.GUEST: 3>]

>>> conn.execute("SELECT %s::text[]", [list(UserRole)]).fetchone()[0]
['ABBOT', 'MONK', 'GUEST']
```

특히 유용한 경우는 PostgreSQL 레이블이 `str` 기반 Enum의 *값*과 일치할 때입니다. 이 경우 `{m: m.value for m in enum}` 같은 것을 매핑으로 사용할 수 있습니다:

```python
>>> class LowercaseRole(str, Enum):
...     ADMIN = "admin"
...     EDITOR = "editor"
...     GUEST = "guest"

>>> conn.execute(
...     "CREATE TYPE lowercase_role AS ENUM ('admin', 'editor', 'guest')")

>>> info = EnumInfo.fetch(conn, "lowercase_role")
>>> register_enum(
...     info, conn, LowercaseRole, mapping={m: m.value for m in LowercaseRole})

>>> conn.execute("SELECT 'editor'::lowercase_role").fetchone()[0]
<LowercaseRole.EDITOR: 'editor'>
```
