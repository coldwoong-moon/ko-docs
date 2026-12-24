<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/from_pg2.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `psycopg2`와의 차이점

Psycopg 3은 다른 많은 데이터베이스 어댑터와 공통된 DBAPI 구조를 사용하며, 가능한 한 `psycopg2`와 비슷하게 동작하려고 합니다. 하지만 알아 두어야 할 차이가 몇 가지 있습니다.

팁

여기서 제안하는 우회 방법은 대부분 Psycopg 2와 3에서 모두 동작합니다. 프로그램을 이식하거나 Psycopg 2와 3에서 모두 동작해야 하는 프로그램을 작성할 때 유용할 수 있습니다.

## 어떤 패키지를 설치해야 하나요?

중요

- `psycopg2-binary`를 설치하고 있었다면 이제 대신 `psycopg[binary]`를 설치해야 합니다.
- `psycopg2`를 설치하고 있었다면, 즉 클라이언트에 C 확장을 직접 빌드할 전제 조건이 갖추어져 있다면, 대신 `psycopg[c]`를 설치할 수 있습니다.

자세한 내용은 [설치](install.md#installation) 절을 참고하세요.

근거: `psycopg2`와 `psycopg2-binary` 배포 패키지는 모두 `psycopg2` Python 패키지를 설치합니다. 이 상황은 Python 패키징 메타데이터로 잘 처리되지 않아 의존성 관리가 복잡해지고, 두 패키지가 모두 설치되면 문제가 생깁니다.

Psycopg 3에는 명확한 ‘인터페이스’ 패키지인 `psycopg`와, 서비스의 의존성에 포함할 수 있는 선택적인 속도 향상 확장이 있습니다(라이브러리의 의존성에는 포함할 필요가 없고 포함해서도 안 됩니다). 자세한 내용은 [의존성 처리하기](install.md#install-dependencies)를 참고하세요.

## 서버 측 바인딩

Psycopg 3은 쿼리와 매개변수를 클라이언트 측에서 병합하지 않고 서버에 따로 보냅니다. 서버 측 바인딩은 일반적인 `SELECT`와 데이터 조작 문(`INSERT`, `UPDATE`, `DELETE`)에서 동작하지만, 다른 많은 문에서는 동작하지 않습니다. 예를 들어 `SET`이나 `NOTIFY`에서는 동작하지 않습니다:

```python
>>> conn.execute("SET TimeZone TO %s", ["UTC"])
Traceback (most recent call last):
...
psycopg.errors.SyntaxError: syntax error at or near "$1"
LINE 1: SET TimeZone TO $1
                        ^

>>> conn.execute("NOTIFY %s, %s", ["chan", 42])
Traceback (most recent call last):
...
psycopg.errors.SyntaxError: syntax error at or near "$1"
LINE 1: NOTIFY $1, $2
               ^
```

모든 데이터 정의 문에서도 동작하지 않습니다:

```python
>>> conn.execute("CREATE TABLE foo (id int DEFAULT %s)", [42])
Traceback (most recent call last):
...
psycopg.errors.UndefinedParameter: there is no parameter $1
LINE 1: CREATE TABLE foo (id int DEFAULT $1)
                                         ^
```

때로는 PostgreSQL이 대안을 제공합니다. 예를 들어 `SET` 문 대신 [set_config()](https://www.postgresql.org/docs/current/functions-admin.html#FUNCTIONS-ADMIN-SET) 함수를, `NOTIFY` 대신 [pg_notify()](https://www.postgresql.org/docs/current/sql-notify.html#id-1.9.3.157.7.5) 함수를 사용할 수 있습니다:

```python
>>> conn.execute("SELECT set_config('TimeZone', %s, false)", ["UTC"])

>>> conn.execute("SELECT pg_notify(%s, %s)", ["chan", "42"])
```

이것이 불가능하다면 쿼리와 매개변수를 클라이언트 측에서 병합해야 합니다. [`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 객체를 사용하거나:

```python
>>> from psycopg import sql

>>> cur.execute(sql.SQL("CREATE TABLE foo (id int DEFAULT {})").format(42))
```

[`ClientCursor`](../api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor") 같은 [클라이언트 측 바인딩 커서](../advanced/cursors.md#client-side-binding-cursors)를 만들면 됩니다:

```python
>>> cur = ClientCursor(conn)
>>> cur.execute("CREATE TABLE foo (id int DEFAULT %s)", [42])
```

`ClientCursor`가 자주 필요하다면 [`Connection.cursor_factory`](../api/connections.md#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory")를 설정해 [`Connection.cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")가 기본적으로 이 커서를 만들게 할 수 있습니다. 이렇게 하면 Psycopg 3은 Psycopg 2와 거의 같은 방식으로 동작합니다.

서버 측과 클라이언트 측 모두 매개변수로는 **값**(즉 *작은따옴표 안에 들어가는 문자열*)만 지정할 수 있다는 점에 유의하세요. 문의 다른 부분(테이블 이름 등)을 매개변수화해야 한다면 [`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 모듈을 사용해야 합니다:

```python
>>> from psycopg import sql

# This will quote the user and the password using the right quotes
# e.g.: ALTER USER "foo" SET PASSWORD 'bar'
>>> conn.execute(
...     sql.SQL("ALTER USER {} SET PASSWORD {}")
...     .format(sql.Identifier(username), password))
```

## 확장 쿼리 프로토콜

[서버 측 바인딩](#server-side-binding)을 사용하기 위해 Psycopg는 보통 [확장 쿼리 프로토콜](https://www.postgresql.org/docs/current/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)로 백엔드와 통신합니다.

순수 PostgreSQL이 아닌 일부 컨텍스트에서는 확장 쿼리 프로토콜이 지원되지 않습니다. 예를 들어 [PgBouncer 관리 콘솔](https://www.pgbouncer.org/usage.html#admin-console)을 쿼리할 때 그렇습니다. 이 경우 [`ClientCursor`](../api/cursors.md#psycopg.ClientCursor "psycopg.ClientCursor")를 사용하는 것이 좋습니다. 자세한 내용은 [단순 쿼리 프로토콜](../advanced/cursors.md#simple-query-protocol)을 참고하세요.

## 같은 쿼리의 여러 문

[서버 측 바인딩](#server-side-binding)을 사용하는 결과로, 매개변수를 사용할 때는 세미콜론으로 구분한 여러 문을 같은 `execute()` 호출에서 실행할 수 없습니다:

```python
>>> conn.execute(
...     "INSERT INTO foo VALUES (%s); INSERT INTO foo VALUES (%s)",
...     (10, 20))
Traceback (most recent call last):
...
psycopg.errors.SyntaxError: cannot insert multiple commands into a prepared statement
```

이 문제를 우회하는 한 가지 분명한 방법은 `execute()`를 여러 번 호출하는 것입니다.

**매개변수를 사용하지 않으면 이런 제한이 없습니다**. 따라서 [`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 객체를 사용해 클라이언트 측에서 여러 쿼리를 조립하고 같은 `execute()` 호출에서 모두 실행하거나:

```python
>>> from psycopg import sql
>>> conn.execute(
...     sql.SQL("INSERT INTO foo VALUES ({}); INSERT INTO foo values ({})")
...     .format(10, 20))
```

[클라이언트 측 바인딩 커서](../advanced/cursors.md#client-side-binding-cursors)를 사용할 수 있습니다:

```python
>>> cur = psycopg.ClientCursor(conn)
>>> cur.execute(
...     "INSERT INTO foo VALUES (%s); INSERT INTO foo VALUES (%s)",
...     (10, 20))
```

경고

다음 경우에는 같은 쿼리에서 여러 문을 실행할 수 없습니다.

- [바이너리 결과](params.md#binary-data)를 가져올 때(예: `.execute(..., binary=True)` 사용)
- [파이프라인 모드](../advanced/pipeline.md#pipeline-mode)를 사용할 때

경고

트랜잭션 밖에서 실행해야 하는 문(`CREATE DATABASE` 등)은 연결이 autocommit 모드이더라도 다른 문과 함께 묶어 실행할 수 없습니다:

```python
>>> conn.autocommit = True
>>> conn.execute("CREATE DATABASE foo; SELECT 1")
Traceback (most recent call last):
...
psycopg.errors.ActiveSqlTransaction: CREATE DATABASE cannot run inside a transaction block
```

이는 PostgreSQL 자체가 여러 문을 하나의 트랜잭션으로 감싸기 때문에 일어납니다. **psql**에서는 다르게 동작한다는 점에 유의하세요(**psql**은 쿼리를 세미콜론에서 나누어 서버에 따로 보냅니다).

이는 Psycopg 3에서 새로 생긴 것이 아닙니다. 같은 제한이 `psycopg2`에도 있습니다.

## 여러 문이 반환하는 여러 결과

psycopg2에서는 결과를 반환하는 문을 둘 이상 실행하면 마지막 문의 결과만 반환됩니다:

```python
>>> cur_pg2.execute("SELECT 1; SELECT 2")
>>> cur_pg2.fetchone()
(2,)
```

반면 Psycopg 3에서는 모든 결과를 사용할 수 있습니다. 쿼리를 실행한 뒤 첫 번째 결과는 커서에서 바로 사용할 수 있으며 일반적인 `fetch*()` 메서드로 소비할 수 있습니다. 다음 결과에 접근하려면 [`Cursor.results()`](../api/cursors.md#psycopg.Cursor.results "psycopg.Cursor.results") 메서드(Psycopg 3.3 이전에는 [`nextset()`](../api/cursors.md#psycopg.Cursor.nextset "psycopg.Cursor.nextset"))를 사용할 수 있습니다:

```python
>>> cur_pg3.execute("SELECT 1; SELECT 2")
>>> for _ in cur_pg3.results():
...    print(cur_pg3.fetchone())
(1,)
(2,)
```

다만 쿼리에 매개변수를 전달하는 경우에는 서버 측 바인딩으로 [같은 쿼리에서 둘 이상의 문](#multi-statements)을 실행할 수 없다는 점을 기억하세요.

## 다른 캐스트 규칙

드물게, 특히 가변 인수 함수와 관련해, PostgreSQL이 주어진 데이터 타입에 맞는 함수 후보를 찾지 못할 수 있습니다:

```python
>>> conn.execute("SELECT json_build_array(%s, %s)", ["foo", "bar"])
Traceback (most recent call last):
...
psycopg.errors.IndeterminateDatatype: could not determine data type of parameter $1
```

캐스트로 인수 타입을 명시적으로 지정해 이를 우회할 수 있습니다:

```python
>>> conn.execute("SELECT json_build_array(%s::text, %s::text)", ["foo", "bar"])
```

## `IN %s`를 튜플과 함께 사용할 수 없습니다

`psycopg2`에서 가능했던 것과 달리, `IN`에 튜플을 단일 매개변수로 사용할 수 없습니다:

```python
>>> conn.execute("SELECT * FROM foo WHERE id IN %s", [(10,20,30)])
Traceback (most recent call last):
...
psycopg.errors.SyntaxError: syntax error at or near "$1"
LINE 1: SELECT * FROM foo WHERE id IN $1
                                      ^
```

대신 [= ANY()](https://www.postgresql.org/docs/current/functions-comparisons.html#id-1.5.8.30.16) 구문을 사용하고 후보 값을 튜플이 아닌 리스트로 전달하면 됩니다. 리스트는 PostgreSQL 배열로 변환됩니다:

```python
>>> conn.execute("SELECT * FROM foo WHERE id = ANY(%s)", [[10,20,30]])
```

`ANY()`는 `psycopg2`에서도 사용할 수 있으며, `IN` 연산자가 지원하지 않는 빈 값 리스트도 인수로 받는다는 장점이 있습니다.

## `IS %s`를 사용할 수 없습니다

`IS %s`나 `IS NOT %s`는 사용할 수 없습니다:

```python
>>> conn.execute("SELECT * FROM foo WHERE field IS %s", [None])
Traceback (most recent call last):
...
psycopg.errors.SyntaxError: syntax error at or near "$1"
LINE 1: SELECT * FROM foo WHERE field IS $1
                                     ^
```

이는 아마 `IS`가 PostgreSQL에서 이항 술어가 아니기 때문일 것입니다. `IS NULL`과 `IS NOT NULL`이 단항 술어이며, `IS`의 오른쪽에는 다른 어떤 것도 사용할 수 없습니다. psql에서 테스트하면 다음과 같습니다.

```text
=# SELECT 10 IS 10;
ERROR:  syntax error at or near "10"
LINE 1: SELECT 10 IS 10;
                     ^
```

대신 [IS [NOT] DISTINCT FROM](https://www.postgresql.org/docs/current/functions-comparison.html) 술어를 사용할 수 있습니다. `IS %s` 자리에 `IS NOT DISTINCT FROM %s`를 사용하면 됩니다(`NOT`이 어색하게 뒤집혀 있다는 점에 주의하세요):

```python
>>> conn.execute("SELECT * FROM foo WHERE field IS NOT DISTINCT FROM %s", [None])
```

마찬가지로 `IS NOT %s`의 매개변수 버전으로 `IS DISTINCT FROM %s`를 사용할 수 있습니다.

## 커서 서브클래스

`psycopg2`에서는 몇 가지 커서 서브클래스로 튜플이 아닌 형태의 데이터를 반환할 수 있었습니다. Psycopg 3에서는 [행 팩토리](../advanced/rows.md#row-factories)를 설정해 같은 결과를 얻을 수 있습니다.

- `RealDictCursor` 대신 [`dict_row`](../api/rows.md#psycopg.rows.dict_row "psycopg.rows.dict_row")를 사용할 수 있습니다.
- `NamedTupleCursor` 대신 [`namedtuple_row`](../api/rows.md#psycopg.rows.namedtuple_row "psycopg.rows.namedtuple_row")를 사용할 수 있습니다.

다른 행 팩토리는 [`psycopg.rows`](../api/rows.md#module-psycopg.rows "psycopg.rows") 모듈에 있습니다. `DictCursor`처럼 동작하는(열 위치와 열 이름 모두로 결과를 인덱싱할 수 있는) 객체는 없습니다.

```python
from psycopg.rows import dict_row, namedtuple_row

# By default, every cursor will return dicts.
conn = psycopg.connect(DSN, row_factory=dict_row)

# You can set a row factory on a single cursor too.
cur = conn.cursor(row_factory=namedtuple_row)
```

## 달라진 변환 시스템

변환 시스템은 완전히 새로 작성되었습니다. 서버 측 매개변수 변환을 처리하기 위해서이지만, 성능, 유연성, 사용자 지정의 용이성도 고려했습니다.

내장 데이터에 대한 기본 동작은 [예상하는 대로](adapt.md#types-adaptation)일 것입니다. 데이터 변환 방식을 사용자 지정했거나 자체 확장 타입을 관리한다면 [새 변환 시스템](../advanced/adapt.md#adaptation)을 살펴보아야 합니다.

더 보기

- 기본 동작은 [기본 Python 타입 변환](adapt.md#types-adaptation)을 참고하세요.
- 더 고급 사용법은 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

## 복사가 더 이상 파일 기반이 아닙니다

`psycopg2`는 PostgreSQL `COPY`와 상호 작용하는 [몇 가지 복사 메서드](https://www.psycopg.org/docs/usage.html#copy "(pg2에서)")를 제공합니다. 이 메서드들의 파일 기반 인터페이스로는 동적으로 생성된 데이터를 데이터베이스에 적재하기가 쉽지 않습니다.

이제는 단일 [`copy()`](../api/cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy") 메서드가 있습니다. 자유 형식의 `COPY` 명령을 받고 블록 단위나 레코드 단위로 데이터를 읽고 쓰는 객체를 반환한다는 점에서 `psycopg2`의 `copy_expert()`와 비슷합니다. 이렇게 달라진 사용 패턴 덕분에 `COPY`를 비동기 상호 작용에서도 사용할 수 있습니다.

더 보기

자세한 내용은 [COPY TO와 COPY FROM 사용하기](copy.md#copy)를 참고하세요.

## `with` 연결

`psycopg2`에서 [연결에 with](https://www.psycopg.org/docs/usage.html#with "(pg2에서)") 구문을 사용하면 연결이 아니라 트랜잭션만 닫힙니다. 이 동작은 파일처럼 자원을 감싸는 다른 여러 Python 클래스에 익숙한 사람에게는 뜻밖입니다.

Psycopg 3에서 [연결에 with](usage.md#with-connection)를 사용하면 `with` 블록이 끝날 때 연결이 닫히므로, 연결 자원을 더 익숙한 방식으로 다룰 수 있습니다.

트랜잭션을 블록으로 관리하려면 [`Connection.transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 메서드를 사용할 수 있습니다. 이 메서드로는 중첩 트랜잭션을 사용하는 등 더 세밀하게 제어할 수 있습니다.

더 보기

자세한 내용은 [트랜잭션 컨텍스트](transactions.md#transaction-context)를 참고하세요.

## `callproc()`이 없어졌습니다

`cursor.callproc()`은 구현되어 있지 않습니다. 이 메서드의 의미 체계는 지나치게 단순해 PostgreSQL의 위치 매개변수, 프로시저, 집합 반환 함수 등을 고려하지 않습니다. 대신 일반 [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")에 `SELECT function_name(...)`이나 `CALL procedure_name(...)`을 사용하세요.

## `client_encoding`이 없어졌습니다

Psycopg는 자동으로 데이터베이스 클라이언트 인코딩을 사용해 데이터를 유니코드 문자열로 디코딩합니다. 인코딩을 읽어야 한다면 [`ConnectionInfo.encoding`](../api/objects.md#psycopg.ConnectionInfo.encoding "psycopg.ConnectionInfo.encoding")을 사용하세요. 연결할 때 `client_encoding` 연결 매개변수로 인코딩을 선택할 수 있고, `SET client_encoding` 문을 실행해 연결의 인코딩을 바꿀 수도 있습니다… 하지만 그럴 이유가 있을까요?

## 트랜잭션 특성 어트리뷰트는 autocommit 세션에 영향을 주지 않습니다

[`read_only`](../api/connections.md#psycopg.Connection.read_only "psycopg.Connection.read_only") 같은 [트랜잭션 특성 어트리뷰트](transactions.md#transaction-characteristics)는 autocommit 세션에 자동으로 영향을 주지 않습니다. autocommit이 아닌 세션이 암시적으로 시작하는 트랜잭션과, [`transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 블록이 만드는 트랜잭션(autocommit 연결과 autocommit이 아닌 연결 모두)에만 영향을 줍니다.

autocommit 트랜잭션을 읽기 전용 모드로 만들려면 [default_transaction_read_only](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DEFAULT-TRANSACTION-READ-ONLY) GUC를 사용하세요. 예를 들어 `SET default_transaction_read_only TO true` 문을 실행하면 됩니다.

## 무한대 날짜의 기본 처리가 없습니다

PostgreSQL은 Python보다 훨씬 넓은 범위의 날짜와 타임스탬프를 나타낼 수 있습니다. Python 날짜는 1년부터 9999년까지로 제한되지만([`datetime.date.min`](../../python/library/datetime.md#datetime.date.min "(in Python v3.15)")과 [`max`](../../python/library/datetime.md#datetime.date.max "(in Python v3.15)") 같은 상수로 표현됩니다), PostgreSQL 날짜는 기원전 날짜와 10000년 이후까지 확장됩니다. 또한 PostgreSQL은 양방향으로 ‘무한대’라는 기호적 날짜도 나타낼 수 있습니다.

psycopg2에서는 기본적으로 [무한대 날짜와 타임스탬프가 ‘date.max’로 매핑](https://www.psycopg.org/docs/usage.html#infinite-dates-handling)되며, 비슷한 다른 상수로도 매핑됩니다. 이는 일대일 대응이 아닌 매핑을 만든다는 문제가 있습니다(Postgres의 두 날짜 infinity와 9999-12-31이 모두 같은 Python 날짜로 매핑됩니다). 게다가 Python `date.max`보다 크지만 분명히 무한대보다는 작은 유효한 Postgres 날짜는 여전히 오버플로를 일으킨다는 비뚤어진 점도 있습니다.

Psycopg 3에서는 무한대를 포함해 9999년보다 큰 모든 날짜가 오버플로를 일으킵니다. 이 매핑을 사용자 지정하려면(예를 들어 10000년을 넘는 모든 날짜를 `date.max`로 만들려면) 적절한 로더를 서브클래싱해 조정하면 됩니다. 방법은 [이 예제](../advanced/adapt.md#adapt-example-inf-date)를 살펴보세요.

## Psycopg 3의 새로운 기능

- [비동기 지원](../advanced/async.md#async)
- [서버 측 매개변수 바인딩](#server-side-binding)
- [준비된 문](../advanced/prepare.md#prepared-statements)
- [바이너리 통신](params.md#binary-data)
- [Python 기반 COPY 지원](copy.md#copy)
- [정적 타이핑 지원](../advanced/typing.md#static-typing)
- [새로 설계된 커넥션 풀](../advanced/pool.md#connection-pools)
- [libpq 기능에 직접 접근](../api/pq.md#psycopg-pq)
