<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/adapt.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 데이터 변환 설정

변환 시스템은 Psycopg의 핵심입니다. 쿼리를 수행할 때 Python 객체를 PostgreSQL로 변환하는 방식과, 쿼리 결과를 반환할 때 PostgreSQL 값을 Python 객체로 변환하는 방식을 사용자 지정할 수 있습니다.

참고

Python과 PostgreSQL 사이의 타입 변환을 개략적으로 보려면 [SQL 쿼리에 매개변수 전달하기](../basic/params.md#query-parameters)를 살펴보세요. 이 페이지에서 설명하는 객체는 변환 규칙을 *사용자 지정*하려는 경우에 유용합니다.

- 변환 설정은 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")이나 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor")처럼 [`AdaptContext`](../api/abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") 프로토콜을 구현하는 객체의 [`adapters`](../api/abc.md#psycopg.abc.AdaptContext.adapters "psycopg.abc.AdaptContext.adapters") 객체를 변경해 수행합니다.
- 다른 컨텍스트에서 파생된 모든 컨텍스트 객체는 그 어댑터 매핑을 상속합니다. 연결에서 만든 커서는 연결의 설정을 상속합니다.

  기본적으로 연결은 [`psycopg.adapters`](../api/module.md#psycopg.adapters "psycopg.adapters")로 노출되는 전역 맵에서 어댑터 맵을 얻습니다. 이 객체의 내용을 변경하면 그 이후에 만들어지는 모든 연결에 영향을 줍니다. [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")의 `context` 매개변수를 사용해 다른 템플릿 어댑터 맵을 지정할 수도 있습니다.

  ![../../../../psycopg/_images/adapt.svg](../../../psycopg/_images/adapt.svg)
- `adapters` 어트리뷰트는 [`AdaptersMap`](../api/adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap") 인스턴스이며, Python 타입에서 [`Dumper`](../api/abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 클래스로의 매핑과 PostgreSQL OID에서 [`Loader`](../api/abc.md#psycopg.abc.Loader "psycopg.abc.Loader") 클래스로의 매핑을 담고 있습니다. 이 매핑을 변경하면(예를 들어 직접 만든 어댑터를 작성해 등록하거나 내장 어댑터의 설정을 달리하면) Python과 PostgreSQL 사이의 타입 변환 방식이 달라집니다.

  - 덤퍼([`Dumper`](../api/abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper") 프로토콜을 구현하는 객체)는 Python 객체를 PostgreSQL이 이해하는 형식의 바이트 시퀀스로 변환하는 데 사용하는 객체입니다. 반환되는 문자열은 *따옴표로 감싸면 안 됩니다*. 값은 `PQexecParams()` 같은 함수를 사용해 데이터베이스에 전달되므로 따옴표 처리와 따옴표 이스케이프가 필요하지 않습니다. 덤퍼는 보통 [`oid`](../api/abc.md#psycopg.abc.Dumper.oid "psycopg.abc.Dumper.oid") 어트리뷰트를 통해 어떤 타입을 사용할지도 서버에 제안합니다.
  - 로더([`Loader`](../api/abc.md#psycopg.abc.Loader "psycopg.abc.Loader") 프로토콜을 구현하는 객체)는 반대 작업을 수행하는 데 사용하는 객체입니다. PostgreSQL에서 바이트 시퀀스를 읽어 Python 객체를 만듭니다.
  - 덤퍼와 로더는 쿼리를 실행할 때 [`Transformer`](../api/adapt.md#psycopg.adapt.Transformer "psycopg.adapt.Transformer") 객체가 필요에 따라 인스턴스화합니다.

참고

컨텍스트의 어댑터를 변경하면 그 컨텍스트와 *그 이후에* 만들어진 자식 객체에만 영향을 줍니다. 이미 만들어진 객체는 영향을 받지 않습니다. 예를 들어 전역 컨텍스트를 변경하면 새로 만들어지는 연결만 바뀌고 이미 존재하는 연결은 바뀌지 않습니다.

버전 3.3에서 변경: 쿼리가 결과를 반환한 뒤 `Cursor.adapters`에서 [`register_loader()`](../api/adapt.md#psycopg.adapt.AdaptersMap.register_loader "psycopg.adapt.AdaptersMap.register_loader")를 호출해 사용할 로더를 변경할 수 있습니다.

## 덤퍼와 로더의 수명 주기

덤퍼와 로더를 등록하면, 등록한 컨텍스트에서 이후의 쿼리에 이를 사용하도록 Psycopg에 지시하게 됩니다.

[`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor")에서 쿼리를 수행하면, 쿼리 동안 변환을 관리할 지역 컨텍스트로 [`Transformer`](../api/adapt.md#psycopg.adapt.Transformer "psycopg.adapt.Transformer") 객체가 만들어집니다. 이 객체는 필요한 덤퍼와 로더를 인스턴스화하고, Python에서 Postgres로 또 그 반대로 원하는 변환을 수행하도록 값을 분배합니다.

- `Transformer`는 `Cursor`에서 어댑터 설정을 복사하므로, 전역 [`psycopg.adapters`](../api/module.md#psycopg.adapters "psycopg.adapters") 설정, 현재 `Connection`, `Cursor`에 적용된 모든 변경 사항을 상속합니다.
- 쿼리 인수로 전달된 모든 Python 타입마다 `Transformer`가 [`Dumper`](../api/abc.md#psycopg.abc.Dumper "psycopg.abc.Dumper")를 인스턴스화합니다. 보통 같은 타입의 모든 객체는 같은 덤퍼 인스턴스로 변환됩니다.

  - 사용한 플레이스홀더(`%s`, `%b`, `%t`)에 따라 Psycopg는 바이너리 덤퍼 클래스나 텍스트 덤퍼 클래스를 선택할 수 있습니다([`format`](../api/abc.md#psycopg.abc.Dumper.format "psycopg.abc.Dumper.format") 어트리뷰트로 식별됩니다). `%s`, 즉 “[`AUTO`](../api/adapt.md#psycopg.adapt.PyFormat.AUTO "psycopg.adapt.PyFormat.AUTO")” 형식을 사용할 때 같은 타입에 텍스트 덤퍼와 바이너리 덤퍼가 모두 등록되어 있으면, [`register_dumper()`](../api/adapt.md#psycopg.adapt.AdaptersMap.register_dumper "psycopg.adapt.AdaptersMap.register_dumper")로 마지막에 등록한 것이 사용됩니다.
  - 때로는 Python 타입만 보고는 사용할 최선의 PostgreSQL 타입을 결정하기에 충분하지 않습니다(예를 들어 Python 리스트의 PostgreSQL 타입은 리스트에 들어 있는 객체에 따라 달라지고, `integer`를 사용할지 `bigint`를 사용할지는 숫자의 크기에 따라 달라집니다). 이런 경우 [`get_key()`](../api/abc.md#psycopg.abc.Dumper.get_key "psycopg.abc.Dumper.get_key")와 [`upgrade()`](../api/abc.md#psycopg.abc.Dumper.upgrade "psycopg.abc.Dumper.upgrade")가 제공하는 메커니즘을 사용해 더 구체적인 덤퍼를 만듭니다.
- 쿼리가 실행됩니다. 요청이 성공하면 결과를 [`PGresult`](../api/pq.md#psycopg.pq.PGresult "psycopg.pq.PGresult")로 받습니다.
- 쿼리가 반환한 모든 OID마다 `Transformer`가 [`Loader`](../api/abc.md#psycopg.abc.Loader "psycopg.abc.Loader")를 인스턴스화합니다. OID가 같은 모든 값은 같은 로더 인스턴스로 변환됩니다.

  - 텍스트나 바이너리일 수 있는 결과의 형식에 따라 Psycopg는 텍스트 로더나 바이너리 로더를 선택합니다([`format`](../api/abc.md#psycopg.abc.Loader.format "psycopg.abc.Loader.format") 어트리뷰트로 식별됩니다).
- 재귀적 타입(예: Python 리스트, PostgreSQL 배열과 복합 타입)은 같은 변환 규칙을 사용합니다.

그 결과 특정 선택(예: 연결 인코딩 조회)은 쿼리당 한 번만 하고, 변환할 각 값에 대해서는 빠른 경로의 연산을 호출할 수 있습니다.

(올바른 [`Format`](../api/pq.md#psycopg.pq.Format "psycopg.pq.Format")에 대해) 등록된 `Dumper`가 없는 Python 객체를 쿼리 매개변수로 사용하면 쿼리가 실패합니다. 쿼리가 반환한 데이터 타입의 OID에 `Loader`가 없으면 값은 문자열(바이너리 타입이면 바이트 문자열)로 반환됩니다.

## 사용자 지정 어댑터 작성하기: XML

Python에서 XML을 다루는 방법이 너무 많기 때문에 Psycopg는 XML 데이터 타입용 어댑터를 제공하지 않습니다. [`psycopg.adapt.Loader`](../api/adapt.md#psycopg.adapt.Loader "psycopg.adapt.Loader") 기본 클래스를 사용하고 [`load()`](../api/abc.md#psycopg.abc.Loader.load "psycopg.abc.Loader.load") 메서드를 구현하면, [PostgreSQL xml 타입](https://www.postgresql.org/docs/current/datatype-xml.html)을 [`ElementTree`](../../python/library/xml.etree.elementtree.md#module-xml.etree.ElementTree "(in Python v3.15)")로 파싱하는 로더를 아주 간단하게 만들 수 있습니다.

```python
>>> import xml.etree.ElementTree as ET
>>> from psycopg.adapt import Loader

>>> # Create a class implementing the `load()` method.
>>> class XmlLoader(Loader):
...     def load(self, data):
...         return ET.fromstring(data)

>>> # Register the loader on the adapters of a context.
>>> conn.adapters.register_loader("xml", XmlLoader)

>>> # Now just query the database returning XML data.
>>> cur = conn.execute(
...     """select XMLPARSE (DOCUMENT '<?xml version="1.0"?>
...            <book><title>Manual</title><chapter>...</chapter></book>')
...     """)

>>> elem = cur.fetchone()[0]
>>> elem
<Element 'book' at 0x7ffb55142ef0>
```

Python 객체를 PostgreSQL로 변환하는 반대 작업은 덤퍼가 수행합니다. [`psycopg.adapt.Dumper`](../api/adapt.md#psycopg.adapt.Dumper "psycopg.adapt.Dumper") 기본 클래스를 사용하면 덤퍼를 쉽게 구현할 수 있습니다. [`dump()`](../api/abc.md#psycopg.abc.Dumper.dump "psycopg.abc.Dumper.dump") 메서드만 구현하면 됩니다:

```python
>>> from psycopg.adapt import Dumper

>>> class XmlDumper(Dumper):
...     # Setting an OID is not necessary but can be helpful
...     oid = psycopg.adapters.types["xml"].oid
...
...     def dump(self, elem):
...         return ET.tostring(elem)

>>> # Register the dumper on the adapters of a context
>>> conn.adapters.register_dumper(ET.Element, XmlDumper)

>>> # Now, in that context, it is possible to use ET.Element objects as parameters
>>> conn.execute("SELECT xpath('//title/text()', %s)", [elem]).fetchone()[0]
['Manual']
```

참고

임의의 [`AdaptContext`](../api/abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext")가 노출하는 [`TypesRegistry`](../api/types.md#psycopg.types.TypesRegistry "psycopg.types.TypesRegistry")를 사용해 내장 타입에 대한 정보를 `TypeInfo` 객체의 형태로 얻을 수 있습니다:

```python
# Global types registry
>>> psycopg.adapters.types["text"]
<TypeInfo: text (oid: 25, array oid: 1009)>

# Types registry on a connection
>>> conn.adapters.types["integer"]
<TypeInfo: int4 (oid: 23, array oid: 1007)>
```

확장 타입이 [`TypeInfo`](../api/types.md#psycopg.types.TypeInfo "psycopg.types.TypeInfo").[`register()`](../api/types.md#psycopg.types.TypeInfo.register "psycopg.types.TypeInfo.register") 메서드로 그 컨텍스트에 등록되어 있다면, 같은 방법으로 확장 타입에 대한 정보도 얻을 수 있습니다:

```python
>>> (t := psycopg.types.TypeInfo.fetch(conn, "hstore"))
<TypeInfo: hstore (oid: 770082, array oid: 770087)>

>>> t.register()  # globally

>>> psycopg.adapters.types["hstore"]
<TypeInfo: hstore (oid: 770082, array oid: 770087)>
```

## 예제: 빈 문자열을 NULL로 변환하기

버전 3.2에서 변경: `dump()` 메서드는 `None`을 반환할 수도 있으며, 이는 데이터베이스에 `NULL`로 저장됩니다.

누락된 값을 데이터베이스에 `NULL`로 저장하고 싶지만 입력에 빈 문자열이 들어 있을 수 있다면, 기본 제공 문자열 덤퍼를 서브클래싱해 빈 문자열이나 공백으로만 이루어진 문자열에 대해 `None`을 반환하게 하면 됩니다:

```python
>>> from psycopg.types.string import StrDumper

>>> class NullStrDumper(StrDumper):
...     def dump(self, obj):
...         if not obj or obj.isspace():
...             return None
...         return super().dump(obj)

>>> conn.adapters.register_dumper(str, NullStrDumper)

>>> conn.execute("select %s, %s, %s, %s", ("foo", "", "bar", "  ")).fetchone()
('foo', None, 'bar', None)
```

## 예제: PostgreSQL numeric을 Python float로

일반적으로 PostgreSQL `numeric` 값은 Python [`Decimal`](../../python/library/decimal.md#decimal.Decimal "(in Python v3.15)") 인스턴스로 변환됩니다. 두 타입 모두 고정 정밀도 연산을 허용하고 반올림의 영향을 받지 않기 때문입니다.

하지만 때로는 `numeric` 값에 부동 소수점 연산을 수행하고 싶은데 `Decimal`이 방해가 될 수 있습니다(더 느리기 때문일 수도 있고, `float`와 `Decimal` 값을 섞으면 Python 오류가 발생하기 때문일 수도 있습니다).

정밀도가 손실될 수 있어도 괜찮고 단순히 `numeric` 값을 Python `float`로 받고 싶다면, `float4`/`float8` 값을 로드하는 데 사용하는 것과 같은 [`Loader`](../api/adapt.md#psycopg.adapt.Loader "psycopg.adapt.Loader") 클래스를 `numeric`에 등록하면 됩니다. PostgreSQL에서 float와 decimal의 텍스트 표현이 같으므로 두 로더는 호환됩니다.

```python
conn = psycopg.connect()

conn.execute("SELECT 123.45").fetchone()[0]
# Decimal('123.45')

conn.adapters.register_loader("numeric", psycopg.types.numeric.FloatLoader)

conn.execute("SELECT 123.45").fetchone()[0]
# 123.45
```

이 예제에서 사용자 지정한 변환은 `conn` 연결과 그 연결에서 만든 커서에만 적용되며, 다른 연결에는 적용되지 않습니다.

## 예제: 무한대 날짜 처리하기

PostgreSQL에서는 사용할 수 있지만 Python은 처리하지 못하는 “infinity” 날짜를 다루고 싶다고 해 보겠습니다.

```python
>>> conn.execute("SELECT 'infinity'::date").fetchone()
Traceback (most recent call last):
   ...
DataError: date too large (after year 10K): 'infinity'
```

한 가지 방법은 Python의 [`datetime.date.max`](../../python/library/datetime.md#datetime.date.max "(in Python v3.15)")를 PostgreSQL의 무한대로 저장하는 것입니다. 이를 위해 덤퍼와 로더의 서브클래스를 만들고 작업 범위에(전역으로, 또는 연결이나 커서에만) 등록해 보겠습니다.

```python
from datetime import date

# Subclass existing adapters so that the base case is handled normally.
from psycopg.types.datetime import DateLoader, DateDumper

class InfDateDumper(DateDumper):
    def dump(self, obj):
        if obj == date.max:
            return b"infinity"
        elif obj == date.min:
            return b"-infinity"
        else:
            return super().dump(obj)

class InfDateLoader(DateLoader):
    def load(self, data):
        if data == b"infinity":
            return date.max
        elif data == b"-infinity":
            return date.min
        else:
            return super().load(data)

# The new classes can be registered globally, on a connection, on a cursor
cur.adapters.register_dumper(date, InfDateDumper)
cur.adapters.register_loader("date", InfDateLoader)

cur.execute("SELECT %s::text, %s::text", [date(2020, 12, 31), date.max]).fetchone()
# ('2020-12-31', 'infinity')
cur.execute("SELECT '2020-12-31'::date, 'infinity'::date").fetchone()
# (datetime.date(2020, 12, 31), datetime.date(9999, 12, 31))
```
