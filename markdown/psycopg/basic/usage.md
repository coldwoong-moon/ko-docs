<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/usage.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 기본 모듈 사용법

Psycopg의 기본 사용법은 [DB-API](https://www.python.org/dev/peps/pep-0249/) 프로토콜을 구현하는 모든 데이터베이스 어댑터에 공통됩니다. 내장된 [`sqlite3`](../../python/library/sqlite3.md#module-sqlite3 "(in Python v3.15)")나 `psycopg2` 같은 다른 데이터베이스 어댑터도 상호 작용 패턴이 대체로 같습니다.

## Psycopg 3의 주요 객체

다음은 몇 가지 기본 명령을 보여 주는 대화형 세션입니다.

```python
# Note: the module name is psycopg, not psycopg3
import psycopg

# Connect to an existing database
with psycopg.connect("dbname=test user=postgres") as conn:

    # Open a cursor to perform database operations
    with conn.cursor() as cur:

        # Execute a command: this creates a new table
        cur.execute("""
            CREATE TABLE test (
                id serial PRIMARY KEY,
                num integer,
                data text)
            """)

        # Pass data to fill a query placeholders and let Psycopg perform
        # the correct conversion (no SQL injections!)
        cur.execute(
            "INSERT INTO test (num, data) VALUES (%s, %s)",
            (100, "abc'def"))

        # Query the database and obtain data as Python objects.
        cur.execute("SELECT * FROM test")
        print(cur.fetchone())
        # will print (1, 100, "abc'def")

        # You can use `cur.executemany()` to perform an operation in batch
        cur.executemany(
            "INSERT INTO test (num) values (%s)",
            [(33,), (66,), (99,)])

        # You can use `cur.fetchmany()`, `cur.fetchall()` to return a list
        # of several records, or even iterate on the cursor
        cur.execute("SELECT id, num FROM test order by num")
        for record in cur:
            print(record)

        # Make the changes to the database persistent
        conn.commit()
```

이 예제에서 주요 객체와 메서드 몇 가지와 그 관계를 볼 수 있습니다.

- [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect") 함수는 새 데이터베이스 세션을 만들고 새 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection") 인스턴스를 반환합니다. [`AsyncConnection.connect()`](../api/connections.md#psycopg.AsyncConnection.connect "psycopg.AsyncConnection.connect")는 대신 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 연결을 만듭니다.
- [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection") 클래스는 데이터베이스 세션을 캡슐화합니다. 다음을 할 수 있습니다.

  - [`cursor()`](../api/connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드로 새 [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 인스턴스를 만들어 데이터베이스 명령과 쿼리를 실행합니다.
  - [`commit()`](../api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit")이나 [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback") 메서드로 트랜잭션을 끝냅니다.
- [`Cursor`](../api/cursors.md#psycopg.Cursor "psycopg.Cursor") 클래스를 사용하면 데이터베이스와 상호 작용할 수 있습니다.

  - [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")와 [`executemany()`](../api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany") 같은 메서드로 데이터베이스에 명령을 보냅니다.
  - 커서를 반복하거나 [`fetchone()`](../api/cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone"), [`fetchmany()`](../api/cursors.md#psycopg.Cursor.fetchmany "psycopg.Cursor.fetchmany"), [`fetchall()`](../api/cursors.md#psycopg.Cursor.fetchall "psycopg.Cursor.fetchall") 같은 메서드를 사용해 데이터베이스에서 데이터를 가져옵니다.
- 이 객체들을 컨텍스트 관리자로 사용하면(즉 `with`를 사용하면) 블록이 끝날 때 반드시 닫히고 자원이 해제됩니다([psycopg2와 다른 점](from_pg2.md#diff-with)에 주의하세요).

더 보기

다루어야 할 몇 가지 중요한 주제는 다음과 같습니다.

- [SQL 쿼리에 매개변수 전달하기](params.md#query-parameters).
- [기본 Python 타입 변환](adapt.md#types-adaptation).
- [트랜잭션 관리](transactions.md#transactions).

## 단축 방법

위 패턴은 `psycopg2` 사용자에게 익숙합니다. 하지만 Psycopg 3은 위 패턴을 더 간결하게 만드는 몇 가지 간단한 확장도 제공합니다.

- [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection") 객체는 [`execute()`](../api/connections.md#psycopg.Connection.execute "psycopg.Connection.execute") 메서드를 제공합니다. 커서를 만들고, 그 [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드를 호출하고, 커서를 반환하는 것과 같습니다.

  ```python
  # In Psycopg 2
  cur = conn.cursor()
  cur.execute(...)

  # In Psycopg 3
  cur = conn.execute(...)
  ```
- [`Cursor.execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute") 메서드는 `self`를 반환합니다. 따라서 `execute()` 호출에 [`fetchone()`](../api/cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone") 같은 가져오기 연산을 이어 붙일 수 있습니다.

  ```python
  # In Psycopg 2
  cur.execute(...)
  record = cur.fetchone()

  cur.execute(...)
  for record in cur:
      ...

  # In Psycopg 3
  record = cur.execute(...).fetchone()

  for record in cur.execute(...):
      ...
  ```

이를 함께 사용하면 간단한 경우에는 연결을 만드는 것부터 결과를 사용하는 것까지 하나의 표현식으로 처리할 수 있습니다.

```python
print(psycopg.connect(DSN).execute("SELECT now()").fetchone()[0])
# 2042-07-12 18:15:10.706497+01:00
```

## 연결 컨텍스트

Psycopg 3 [`Connection`](../api/connections.md#psycopg.Connection "psycopg.Connection")은 컨텍스트 관리자로 사용할 수 있습니다.

```python
with psycopg.connect() as conn:
    ... # use the connection

# the connection is now closed
```

블록을 빠져나올 때 열린 트랜잭션이 있으면 커밋됩니다. 블록 안에서 예외가 발생하면 트랜잭션이 롤백됩니다. 두 경우 모두 연결은 닫힙니다. 대략 다음과 같습니다.

```python
conn = psycopg.connect()
try:
    ... # use the connection
except BaseException:
    conn.rollback()
else:
    conn.commit()
finally:
    conn.close()
```

참고

이 동작은 `psycopg2`와 다릅니다. `psycopg2`에서는 [마지막 close()가 없고](https://www.psycopg.org/docs/usage.html#with "(pg2에서)") 여러 `with` 문에서 연결을 사용해 서로 다른 트랜잭션을 관리할 수 있습니다. 이 동작은 비표준적이고 뜻밖이라고 여겨져 더 명시적인 [`transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 블록으로 대체되었습니다.

위 패턴이 대부분의 사람이 사용할 방식이지만, [`connect()`](../api/module.md#psycopg.connect "psycopg.connect") 자체는 블록에 진입하지 않고 ‘진입하지 않은’ 연결을 반환한다는 점에 유의하세요. 따라서 코드 스코프와 관계없이 연결을 사용할 수 있으며, 개발자는 필요한 때와 장소에서 [`commit()`](../api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit"), [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback"), [`close()`](../api/connections.md#psycopg.Connection.close "psycopg.Connection.close")를 자유롭게 사용할 수 있고 이를 호출할 책임도 집니다.

경고

연결이 그냥 스코프를 벗어나게 두면, `with` 블록을 사용했는지에 따라 동작이 달라집니다.

- `with` 블록 없이 연결을 사용하면, 서버는 INTRANS 상태로 닫힌 연결을 발견하고 현재 트랜잭션을 롤백합니다.
- `with` 블록과 함께 연결을 사용하면, 명시적인 COMMIT이 수행되고 작업이 확정됩니다.

일련의 작업을 실행한 뒤 결과를 커밋하기만 하려는 경우에는 `with` 블록을 사용해야 합니다. 이것이 연결로 하는 가장 일반적인 일입니다. 연결의 수명 주기와 트랜잭션 패턴이 이와 다르고 더 세밀하게 제어하고 싶다면 `with` 없이 사용하는 편이 더 편리할 수 있습니다.

자세한 내용은 [트랜잭션 관리](transactions.md#transactions)를 참고하세요.

[`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")도 `async with`를 사용해 컨텍스트 관리자로 쓸 수 있지만, 특이한 점에 주의하세요. 자세한 내용은 [비동기 연결에 with 사용하기](../advanced/async.md#async-with)를 참고하세요.

## 프로그램에 맞게 Psycopg 조정하기

위의 [사용 패턴](#usage)은 어댑터의 기본 동작만 보여 줍니다. Python 프로그램과 PostgreSQL 데이터베이스를 가장 매끄럽게 통합할 수 있도록 Psycopg를 여러 방식으로 사용자 지정할 수 있습니다.

- 프로그램이 동시적이고 스레드나 프로세스 대신 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)")를 기반으로 한다면 [비동기 연결과 커서](../advanced/async.md#async)를 사용할 수 있습니다.
- 튜플을 받는 대신 커서가 반환하는 객체를 사용자 지정하려면 [행 팩토리](../advanced/rows.md#row-factories)를 지정할 수 있습니다.
- Python 값과 PostgreSQL 타입이 서로 매핑되는 방식을 [기본 타입 매핑](adapt.md#types-adaptation)을 넘어 사용자 지정하려면 [타입을 설정](../advanced/adapt.md#adaptation)할 수 있습니다.

## 연결 로깅

Psycopg는 표준 라이브러리의 [`logging`](../../python/library/logging.md#module-logging "(in Python v3.15)") 모듈을 사용해 연결할 때 일어나는 작업을 보고합니다. 연결이 느리거나 무작위로 실패한다면 `psycopg` 로거를 `DEBUG` 수준으로 설정해 수행된 작업을 읽을 수 있습니다.

로깅 설정의 아주 간단한 예는 다음과 같습니다.

```python
import logging
import psycopg

logging.basicConfig(level=logging.DEBUG, format="%(asctime)s %(levelname)s %(message)s")

logging.getLogger("psycopg").setLevel(logging.DEBUG)

psycopg.connect("host=192.0.2.1,localhost connect_timeout=10")
```

이 예제에서 Psycopg는 먼저 응답하지 않는 서버에 연결을 시도하고, 타임아웃에 이른 뒤에야 멈추고 동작하는 서버로 넘어갑니다. 결과 로그는 다음과 같은 모습일 수 있습니다.

```text
2045-05-10 11:45:54,364 DEBUG connection attempt: host: '192.0.2.1', port: None, hostaddr: '192.0.2.1'
2045-05-10 11:45:54,365 DEBUG connection started: <psycopg_c.pq.PGconn [STARTED] at 0x79dff6d26160>
2045-05-10 11:45:54,365 DEBUG connection polled: <psycopg_c.pq.PGconn [MADE] at 0x79dff6d26160>
2045-05-10 11:46:04,392 DEBUG connection failed: host: '192.0.2.1', port: None, hostaddr: '192.0.2.1': connection timeout expired
2045-05-10 11:46:04,392 DEBUG connection attempt: host: 'localhost', port: None, hostaddr: '127.0.0.1'
2045-05-10 11:46:04,393 DEBUG connection started: <psycopg_c.pq.PGconn [STARTED] at 0x79dff6d26160>
2045-05-10 11:46:04,394 DEBUG connection polled: <psycopg_c.pq.PGconn [MADE] at 0x79dff6d26160>
2045-05-10 11:46:04,394 DEBUG connection polled: <psycopg_c.pq.PGconn [SSL_STARTUP] at 0x79dff6d26160>
2045-05-10 11:46:04,411 DEBUG connection polled: <psycopg_c.pq.PGconn [SSL_STARTUP] at 0x79dff6d26160>
2045-05-10 11:46:04,413 DEBUG connection polled: <psycopg_c.pq.PGconn [SSL_STARTUP] at 0x79dff6d26160>
2045-05-10 11:46:04,423 DEBUG connection polled: <psycopg_c.pq.PGconn [MADE] at 0x79dff6d26160>
2045-05-10 11:46:04,424 DEBUG connection polled: <psycopg_c.pq.PGconn [AWAITING_RESPONSE] at 0x79dff6d26160>
2045-05-10 11:46:04,426 DEBUG connection polled: <psycopg_c.pq.PGconn [IDLE] (host=localhost database=piro) at 0x79dff6d26160>
2045-05-10 11:46:04,426 DEBUG connection succeeded: host: 'localhost', port: None, hostaddr: '127.0.0.1'
```

연결 시도가 여러 서버에 도달하려 할 수 있다는 점에 유의하세요. 연결 문자열에 [여러 호스트](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-MULTIPLE-HOSTS)를 지정해 명시적으로 그럴 수도 있고, DNS가 호스트 이름을 여러 IP로 해석해 암시적으로 그럴 수도 있습니다.
