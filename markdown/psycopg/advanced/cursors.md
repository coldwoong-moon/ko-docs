<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/cursors.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 커서 타입

커서는 PostgreSQL 연결에 명령을 보내고 그 연결이 반환하는 결과를 관리하는 데 사용하는 객체입니다. 보통 연결의 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드로 만듭니다.

Psycopg는 여러 종류의 ‘커서’, 즉 서버에 쿼리를 보내고 결과를 가져오는 데 사용하는 객체를 관리할 수 있습니다. 이들은 다음과 같은 측면에서 서로 다릅니다.

- 매개변수가 클라이언트에서 바인딩되나요, 서버에서 바인딩되나요? [서버 측 바인딩](../basic/from_pg2.md#server-side-binding)은 더 나은 성능(예를 들어 준비된 문을 사용할 수 있음)과 더 적은 메모리 사용량을 제공할 수 있지만, 쿼리를 더 엄격하게 정의해야 할 수 있고 `psycopg2`에서 동작하던 일부 쿼리를 조정해야 할 수도 있습니다.
- 쿼리 결과가 클라이언트에 저장되나요, 서버에 저장되나요? 서버 측 커서를 사용하면 큰 데이터 집합을 부분적으로 가져올 수 있지만, 일상적인 사용에서는 성능이 더 낮을 수 있습니다.
- 쿼리를 Python이 조작하나요(`%s`와 `%(name)s` 같은 Python 스타일 플레이스홀더를 처리하기 위해), 아니면 있는 그대로 PostgreSQL 서버에 보내나요(서버는 `$1`, `$2` 매개변수만 지원합니다)?

Psycopg는 여러 전략을 구현하기 위해 다음 클래스를 제공합니다. 모든 클래스는 메인 `psycopg` 패키지에서 제공됩니다. 모든 클래스에는 `Async` 접두사가 붙은 대응 클래스도 있으며, [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 프로그램에서 [`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")과 함께 사용하도록 설계되었습니다.

| 클래스 | 바인딩 | 저장 | 플레이스홀더 | 참고 |
| --- | --- | --- | --- | --- |
| [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") | 서버 측 | 클라이언트 측 | `%s`, `%(name)s` | [클라이언트 측 커서](#client-side-cursors) |
| [`ClientCursor`](../api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor") | 클라이언트 측 | 클라이언트 측 | `%s`, `%(name)s` | [클라이언트 측 바인딩 커서](#client-side-binding-cursors) |
| [`ServerCursor`](../api/cursors.md#psycopg.ServerCursor "psycopg.ServerCursor") | 서버 측 | 서버 측 | `%s`, `%(name)s` | [서버 측 커서](#server-side-cursors) |
| [`RawCursor`](../api/cursors.md#psycopg.RawCursor "psycopg.RawCursor") | 서버 측 | 클라이언트 측 | `$1` | [원시 쿼리 커서](#raw-query-cursors) |
| [`RawServerCursor`](../api/cursors.md#psycopg.RawServerCursor "psycopg.RawServerCursor") | 서버 측 | 서버 측 | `$1` | [원시 쿼리 커서](#raw-query-cursors) |

[`cursor_factory`](../api/connections.md#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory")로 지정하지 않으면 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")는 보통 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 객체를 생성합니다.

## 클라이언트 측 커서

클라이언트 측 커서는 Psycopg가 일반적인 쿼리 과정에서 사용하는 커서입니다. [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor")와 [`AsyncCursor`](../api/cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor") 클래스로 구현됩니다. 이 쿼리 패턴에서는 커서가 서버에 쿼리를 보낸 뒤(보통 [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 호출), 서버가 요청받은 결과 집합 전체를 클라이언트로 전송해 응답합니다. 결과는 같은 커서의 상태에 저장되고, Python 코드에서 ([`fetchone()`](../api/cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone")과 그 형제 메서드를 사용해) 읽을 수 있습니다.

이 쿼리 과정은 확장성이 매우 뛰어납니다. 쿼리 결과가 클라이언트로 전송된 뒤에는 서버가 어떤 상태도 유지하지 않기 때문입니다. 결과가 이미 클라이언트 메모리에 있으므로 행을 반복하는 것도 매우 빠릅니다.

이 쿼리 방법의 단점은 전체 결과를 클라이언트로 완전히 전송해야 하고(크기에 비례하는 시간이 듭니다) 클라이언트에 결과를 담을 만큼 충분한 메모리가 필요하다는 것입니다. 따라서 적당히 작은 결과 집합에만 적합합니다.

## 클라이언트 측 바인딩 커서

버전 3.1에 추가.

앞에서 설명한 [클라이언트 측 커서](#client-side-cursors)는 쿼리와 매개변수를 서버에 따로 보냅니다. 매개변수화된 쿼리를 처리하는 가장 효율적인 방법이며 여러 기능과 최적화를 구축할 수 있게 해 줍니다. 하지만 모든 종류의 쿼리를 서버 측에서 바인딩할 수 있는 것은 아닙니다. 특히 데이터 정의 언어(DDL) 쿼리는 전혀 그럴 수 없습니다. 이 문제에 대한 설명은 [서버 측 바인딩](../basic/from_pg2.md#server-side-binding)을 참고하세요.

[`ClientCursor`](../api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor")(와 비동기 버전인 [`AsyncClientCursor`](../api/cursors.md#psycopg.AsyncClientCursor "psycopg.AsyncClientCursor"))는 클라이언트에서 쿼리를 병합하고, 쿼리와 매개변수가 합쳐진 것을 서버에 보냅니다. 이를 사용하면 쿼리(`SELECT`)와 데이터 조작 문(`INSERT`, `UPDATE`, `DELETE`)뿐 아니라 모든 종류의 PostgreSQL 문을 매개변수화할 수 있습니다.

`ClientCursor`를 사용하면 Psycopg 3의 동작이 (클라이언트 측 바인딩만 구현하는) `psycopg2`와 더 비슷해지며, Psycopg 2 프로그램을 Psycopg 3으로 더 쉽게 이식하는 데 유용할 수 있습니다. [`sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 모듈의 객체가 더 유연하지만(예를 들어 값뿐 아니라 테이블 이름도 매개변수화할 수 있습니다), 간단한 경우에는 `ClientCursor`가 알맞은 객체일 수 있습니다.

연결에서 `ClientCursor`를 얻으려면 [`cursor_factory`](../api/connections.md#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory")를 설정하면 됩니다(초기화할 때, 또는 나중에 어트리뷰트를 변경해서).

```python
from psycopg import connect, ClientCursor

conn = psycopg.connect(DSN, cursor_factory=ClientCursor)
cur = conn.cursor()
# <psycopg.ClientCursor [no result] [IDLE] (database=piro) at 0x7fd977ae2880>
```

일반 연결에서 일회성으로 클라이언트 측 바인딩 커서를 만들어야 한다면, [`ClientCursor`](../api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor") 클래스에 연결을 인수로 전달하기만 하면 됩니다.

```python
conn = psycopg.connect(DSN)
cur = psycopg.ClientCursor(conn)
```

경고

클라이언트 측 커서는 [바이너리 매개변수와 반환값](../basic/params.md#binary-data)을 지원하지 않으며 [준비된 문](prepare.md#prepared-statements)도 지원하지 않습니다.

팁

클라이언트 측 바인딩 커서의 가장 좋은 용도는 아마 대규모 Psycopg 2 코드베이스를 Psycopg 3으로 이식하는 것일 것입니다. 데이터 정의 언어 문을 폭넓게 사용하는 프로그램에서 특히 그렇습니다.

[`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 모듈을 사용하면 더 범용적으로 클라이언트 측에서 쿼리를 조립하고, 클라이언트 측과 서버 측 매개변수 바인딩을 섞을 수 있으며, 테이블 이름과 필드 이름, 나아가 완전히 일반적인 SQL 조각도 매개변수화할 수 있습니다.

### 단순 쿼리 프로토콜

`ClientCursor`를 사용하면 Psycopg가 쿼리에 항상 [단순 쿼리 프로토콜](https://www.postgresql.org/docs/current/protocol-flow.html#PROTOCOL-FLOW-SIMPLE-QUERY)을 사용하게 됩니다. 대부분의 경우 어떤 프런트엔드/백엔드 프로토콜을 사용하는지는 사용자에게 드러나지 않습니다. 하지만 일부 경우에는 반드시 단순 쿼리 프로토콜을 사용해야 합니다. 예를 들어 확장 쿼리 프로토콜을 지원하지 않는 [PgBouncer 관리 콘솔](https://www.pgbouncer.org/usage.html#admin-console)을 쿼리할 때가 그렇습니다.

```python
from psycopg import connect, ClientCursor

conn = psycopg.connect(ADMIN_DSN, cursor_factory=ClientCursor)
cur = conn.cursor()
cur.execute("SHOW STATS")
cur.fetchall()
```

버전 3.1.20에서 변경: `ClientCursor`로 쿼리하는 것은 PgBouncer에서 잘 동작하지만, 연결의 COMMIT과 ROLLBACK 명령이 단순 쿼리 프로토콜로 실행된다는 보장은 Psycopg 3.1.20부터만 있습니다.

이전 버전에서 PgBouncer 관리 콘솔을 쿼리하려면 autocommit 연결을 사용해야 합니다.

```python
from psycopg import connect, ClientCursor

conn = psycopg.connect(ADMIN_DSN, cursor_factory=ClientCursor, autocommit=True)
...
```

## 서버 측 커서

PostgreSQL에도 자체적인 *커서*(*포털(portal)*이라고도 합니다) 개념이 있습니다. 데이터베이스 커서가 만들어질 때 쿼리가 반드시 완전히 처리되는 것은 아닙니다. 서버는 필요할 때만 결과를 생성할 수도 있습니다. 요청한 결과만 클라이언트로 전송됩니다. 쿼리 결과가 매우 크지만 클라이언트에 처음 몇 레코드만 필요하다면 그것만 전송할 수 있습니다.

단점은 서버가 부분적으로 처리된 결과를 추적해야 하므로 서버에서 메모리와 자원을 더 많이 사용한다는 것입니다.

Psycopg에서는 [`ServerCursor`](../api/cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")와 [`AsyncServerCursor`](../api/cursors.md#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor") 클래스로 서버 측 커서를 사용할 수 있습니다. 보통 [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드에 `name` 매개변수를 전달해 만듭니다(그래서 `psycopg2`에서는 보통 *이름 있는 커서*라고 부릅니다). 이 클래스의 사용법은 클라이언트 측 클래스와 비슷합니다. 인터페이스는 같지만, 내부적으로는 (예를 들어 새 레코드를 가져오거나 [`scroll()`](../api/cursors.md#psycopg.Cursor.scroll "psycopg.Cursor.scroll")로 이동할 때) 서버에 있는 커서의 상태를 제어하는 명령을 보냅니다.

서버 측 커서를 사용하면 클라이언트 메모리에 들어가는 것보다 큰 데이터 집합을 처리할 수 있습니다. 하지만 작은 쿼리에서는 결과를 받는 데 더 많은 명령이 필요하므로 효율이 떨어집니다. 따라서 거대한 결과를 처리해야 하거나 결과의 일부만 필요한 경우에만 사용해야 합니다.

더 보기

서버 측 커서는 [`ServerCursor`](../api/cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")가 [DECLARE](https://www.postgresql.org/docs/current/sql-declare.html), [FETCH](https://www.postgresql.org/docs/current/sql-fetch.html), [MOVE](https://www.postgresql.org/docs/current/sql-move.html) 같은 SQL 명령을 사용해 만들고 관리합니다. 이들로 무엇을 할 수 있는지는 PostgreSQL 문서에 잘 나와 있습니다.

### 기존 커서 ‘훔치기’

Psycopg [`ServerCursor`](../api/cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")는 [`ServerCursor.execute()`](../api/cursors.md#psycopg.ServerCursor.execute "psycopg.ServerCursor.execute")가 내부적으로 실행하는 `DECLARE`가 아닌 다른 방법으로 만들어진 커서를 소비하는 데도 사용할 수 있습니다.

예를 들어 [커서를 반환하는 PL/pgSQL 함수](https://www.postgresql.org/docs/current/plpgsql-cursors.html)가 있다면:

```postgres
CREATE FUNCTION reffunc(refcursor) RETURNS refcursor AS $$
BEGIN
    OPEN $1 FOR SELECT col FROM test;
    RETURN $1;
END;
$$ LANGUAGE plpgsql;
```

같은 연결에서 일회성 명령을 실행해 이를 호출함으로써(예: [`Connection.execute()`](../api/connections.md#psycopg.Connection.execute "psycopg.Connection.execute") 사용) 서버에 커서를 만들 수 있습니다.

```python
conn.execute("SELECT reffunc('curname')")
```

그런 다음 같은 이름으로 선언한 서버 측 커서를 만들고, [`execute()`](../api/cursors.md#psycopg.ServerCursor.execute "psycopg.ServerCursor.execute") 호출을 건너뛴 채 가져오기 메서드를 직접 호출할 수 있습니다.

```python
cur = conn.cursor('curname')
# no cur.execute()
for record in cur:  # or cur.fetchone(), cur.fetchmany()...
    # do something with record
```

## 원시 쿼리 커서

버전 3.2에 추가.

[`RawCursor`](../api/cursors.md#psycopg.RawCursor "psycopg.RawCursor")와 [`AsyncRawCursor`](../api/cursors.md#psycopg.AsyncRawCursor "psycopg.AsyncRawCursor") 클래스를 사용하면 쿼리에서 표준 `%s` 플레이스홀더 대신 PostgreSQL 네이티브 플레이스홀더(`$1`, `$2` 등)를 사용할 수 있습니다. 쿼리를 수정하지 않고 PostgreSQL에 전달하고 PostgreSQL의 플레이스홀더 기능에 의존하는 편이 바람직할 때 유용합니다. 예를 들어 문자열이나 달러 인용 문자열 등의 안에 `%s`가 들어 있는 매우 복잡한 쿼리를 다룰 때입니다.

한 가지 중요한 점은 원시 쿼리 커서가 리스트나 튜플 형태의 위치 인수만 받는다는 것입니다. 즉 이름 있는 인수(딕셔너리)를 사용할 수 없습니다.

`RawCursor`는 서버의 전체 결과를 클라이언트로 반환한다는 점에서 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor")처럼 동작합니다. [`RawServerCursor`](../api/cursors.md#psycopg.RawServerCursor "psycopg.RawServerCursor")와 [`AsyncRawServerCursor`](../api/cursors.md#psycopg.AsyncRawServerCursor "psycopg.AsyncRawServerCursor")는 원시 PostgreSQL 플레이스홀더를 사용하는 [서버 측 커서](#server-side-cursors)를 구현합니다.

원시 쿼리 커서를 사용하는 방법은 두 가지입니다.

1. 커서 팩토리 사용하기:

```python
from psycopg import connect, RawCursor

with connect(dsn, cursor_factory=RawCursor) as conn:
    with conn.cursor() as cur:
        cur.execute("SELECT $1, $2", [1, "Hello"])
        assert cur.fetchone() == (1, "Hello")
```

2. 커서 인스턴스화하기:

```python
from psycopg import connect, RawCursor

with connect(dsn) as conn:
    with RawCursor(conn) as cur:
        cur.execute("SELECT $1, $2", [1, "Hello"])
        assert cur.fetchone() == (1, "Hello")
```
