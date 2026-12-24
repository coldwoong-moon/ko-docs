<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/transactions.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 트랜잭션 관리

Psycopg의 동작은 **psql**과 비교하면 뜻밖일 수 있습니다. 기본적으로 모든 데이터베이스 작업은 새 트랜잭션을 시작합니다. 그 결과 연결의 어떤 커서가 변경한 내용도 [`Connection.commit()`](../api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit")을 호출하기 전까지는 보이지 않으며, [`Connection.rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")을 호출하면 버려집니다. 같은 연결에서 이어지는 다음 작업은 새 트랜잭션을 시작합니다.

데이터베이스 작업이 실패하면 서버는 [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")이 호출될 때까지 이후의 명령을 거부합니다.

트랜잭션이 열린 채로 연결이 닫히면 서버에 COMMIT 명령이 전송되지 않고, 서버는 연결을 폐기합니다. 일부 미들웨어(PgBouncer 등)도 트랜잭션 상태로 남은 연결을 폐기하므로, 가능하면 연결 사용을 마치기 전에 커밋하거나 롤백하는 것이 좋습니다.

Psycopg를 처음 사용할 때(그리고 실망할 때) 일어날 일의 예는 아마 다음과 같을 것입니다.

```python
conn = psycopg.connect()

# Creating a cursor doesn't start a transaction or affect the connection
# in any way.
cur = conn.cursor()

cur.execute("SELECT count(*) FROM my_table")
# This function call executes:
# - BEGIN
# - SELECT count(*) FROM my_table
# So now a transaction has started.

# If your program spends a long time in this state, the server will keep
# a connection "idle in transaction", which is likely something undesired

cur.execute("INSERT INTO data VALUES (%s)", ("Hello",))
# This statement is executed inside the transaction

conn.close()
# No COMMIT was sent: the INSERT was discarded.
```

여기에는 잘못된 점이 몇 가지 있습니다. 어떻게 개선할 수 있는지 살펴보겠습니다.

위 코드를 실행한 뒤의 분명한 문제 하나는 **psql**을 띄워 보면 `data` 테이블에 새 레코드가 없다는 점입니다. 문제를 해결하는 한 가지 방법은 연결을 닫기 전에 `conn.commit()`을 호출하는 것입니다. 다행히 [연결 컨텍스트](usage.md#with-connection)를 사용하면 Psycopg가 블록이 끝날 때 연결을 커밋합니다(예외로 블록을 빠져나오면 롤백합니다).

연결 컨텍스트를 사용하도록 수정한 코드는 다음과 같은 순서로 데이터베이스 문을 실행합니다.

```python
with psycopg.connect() as conn:

    cur = conn.cursor()

    cur.execute("SELECT count(*) FROM my_table")
    # This function call executes:
    # - BEGIN
    # - SELECT count(*) FROM my_table
    # So now a transaction has started.

    cur.execute("INSERT INTO data VALUES (%s)", ("Hello",))
    # This statement is executed inside the transaction

# No exception at the end of the block:
# COMMIT is executed.
```

이렇게 하면 `close()`나 `commit()`을 호출하는 것을 기억할 필요가 없고 데이터베이스 작업의 효과가 실제로 지속됩니다. 그래도 코드가 예상하지 못한 일을 할 수 있습니다. 첫 작업부터 연결이 닫힐 때까지 트랜잭션을 유지하는 것입니다. [autocommit 트랜잭션](#autocommit)이나 [트랜잭션 컨텍스트](#transaction-context)를 사용하면 트랜잭션을 더 세밀하게 제어할 수 있습니다.

경고

기본적으로 간단한 `SELECT`조차 트랜잭션을 시작합니다. 오래 실행되는 프로그램에서 추가 조치를 하지 않으면 세션이 *idle in transaction* 상태로 남는데, 여러 이유로 바람직하지 않은 상태입니다(세션이 잠금을 유지하고, 테이블이 비대해지는 등). 오래 실행되는 스크립트에서는 가능한 한 빨리 트랜잭션을 끝내거나 [`autocommit`](../api/connections.md#psycopg.Connection.autocommit "psycopg.Connection.autocommit") 연결을 사용하세요.

힌트

데이터베이스 작업이 *InFailedSqlTransaction: current transaction is aborted, commands ignored until end of transaction block* 같은 오류 메시지와 함께 실패한다면, **이전 작업이 실패했고** 데이터베이스 세션이 오류 상태에 있다는 뜻입니다. 같은 연결을 계속 사용하려면 [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")을 호출해야 합니다.

## Autocommit 트랜잭션

수동 커밋 요구 사항은 연결 어트리뷰트나 [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect") 매개변수인 [`autocommit`](../api/connections.md#psycopg.Connection.autocommit "psycopg.Connection.autocommit")을 사용해 중지할 수 있습니다. `CREATE DATABASE`, `VACUUM`, 트랜잭션 제어를 사용하는 [저장 프로시저](https://www.postgresql.org/docs/current/xproc.html)에 대한 `CALL`처럼 트랜잭션 안에서 실행할 수 없는 작업을 실행할 때 필요할 수 있습니다.

autocommit 트랜잭션을 사용하면 위의 작업은 다음과 같은 결과가 됩니다.

```python
with psycopg.connect(autocommit=True) as conn:

    cur = conn.cursor()

    cur.execute("SELECT count(*) FROM my_table")
    # This function call now only executes:
    # - SELECT count(*) FROM my_table
    # and no transaction starts.

    cur.execute("INSERT INTO data VALUES (%s)", ("Hello",))
    # The result of this statement is persisted immediately by the database

# The connection is closed at the end of the block but, because it is not
# in a transaction state, no COMMIT is executed.
```

autocommit 트랜잭션은 **psql**을 사용하던 사람이 예상하는 것과 더 비슷하게 동작합니다. 더 적은 쿼리가 전송되고 데이터베이스가 수행하는 작업도 줄어들어 성능에도 도움이 됩니다. 하지만 문들이 원자적 트랜잭션으로 실행되지는 않습니다. 특정 작업을 트랜잭션 안에서 실행해야 한다면

명시적인 [트랜잭션 블록](#transaction-context)을 사용해 autocommit 연결에서도 그렇게 할 수 있습니다.

## 트랜잭션 컨텍스트

트랜잭션이 적절한 시점에 확정되게 하는 더 투명한 방법은 `with` [`Connection.transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction")으로 트랜잭션 컨텍스트를 만드는 것입니다. 컨텍스트에 진입하면 트랜잭션이 시작됩니다. 컨텍스트를 떠날 때 트랜잭션이 커밋되며, 블록 안에서 예외가 발생하면 롤백됩니다.

위 예제를 이어서, autocommit 연결을 사용하면서도 선택한 명령 그룹을 원자적 트랜잭션으로 감싸려면 `transaction()` 컨텍스트를 사용할 수 있습니다.

```python
with psycopg.connect(autocommit=True) as conn:

    cur = conn.cursor()

    cur.execute("SELECT count(*) FROM my_table")
    # The connection is autocommit, so no BEGIN executed.

    with conn.transaction():
        # BEGIN is executed, a transaction started

        cur.execute("INSERT INTO data VALUES (%s)", ("Hello",))
        cur.execute("INSERT INTO times VALUES (now())")
        # These two operations run atomically in the same transaction

    # COMMIT is executed at the end of the block.
    # The connection is in idle state again.

# The connection is closed at the end of the block.
```

트랜잭션 블록은 autocommit이 아닌 연결에서도 사용할 수 있습니다. 이 경우 자동으로 시작된 트랜잭션에 여전히 주의해야 합니다. 어떤 작업이 암시적 트랜잭션을 시작하면 `transaction()` 블록은 [세이브포인트 하위 트랜잭션](#nested-transactions)만 관리하고, [트랜잭션 관리](#transactions)에서 설명한 대로 주 트랜잭션의 처리는 호출자에게 맡깁니다.

```python
conn = psycopg.connect()

cur = conn.cursor()

cur.execute("SELECT count(*) FROM my_table")
# This function call executes:
# - BEGIN
# - SELECT count(*) FROM my_table
# So now a transaction has started.

with conn.transaction():
    # The block starts with a transaction already open, so it will execute
    # - SAVEPOINT

    cur.execute("INSERT INTO data VALUES (%s)", ("Hello",))

# The block was executing a sub-transaction so on exit it will only run:
# - RELEASE SAVEPOINT
# The transaction is still on.

conn.close()
# No COMMIT was sent: the INSERT was discarded.
```

활성 트랜잭션이 없을 때 `transaction()` 블록이 시작되면 정식 트랜잭션을 관리합니다. 본질적으로 트랜잭션 컨텍스트는 연결을 발견했을 때의 상태로 되돌려 놓으려 하며, 더 넓은 컨텍스트의 처리는 사용자에게 맡깁니다.

힌트

autocommit이 아닌 트랜잭션과 트랜잭션 컨텍스트의 상호 작용은 아마 뜻밖일 것입니다. autocommit이 아닌 것이 DBAPI가 요구하는 기본값이지만, 여러 숙련된 개발자의 개인적인 선호는 다음과 같습니다.

- 연결 블록을 사용합니다: `with psycopg.connect(...) as conn`
- autocommit 연결을 사용합니다. `connect()` 매개변수로 `autocommit=True`를 전달하거나 `conn.autocommit = True` 어트리뷰트를 설정합니다.
- 필요한 곳에서만 `with conn.transaction()` 블록으로 트랜잭션을 관리합니다.

### 중첩 트랜잭션

트랜잭션 블록은 중첩할 수도 있습니다(내부 트랜잭션 블록은 [SAVEPOINT](https://www.postgresql.org/docs/current/sql-savepoint.html)로 구현됩니다). 안쪽 블록에서 발생한 예외를 바깥쪽 작업이 완전히 실패하지 않게 처리할 기회가 생깁니다. 다음은 일련의 작업이 데이터베이스와 상호 작용하는 예제입니다. 작업은 실패해도 되며, 마지막에 성공적으로 처리된 작업의 수도 저장하려고 합니다.

```python
with conn.transaction() as tx1:
    num_ok = 0
    for operation in operations:
        try:
            with conn.transaction() as tx2:
                unreliable_operation(conn, operation)
        except Exception:
            logger.exception(f"{operation} failed")
        else:
            num_ok += 1

    save_number_of_successes(conn, num_ok)
```

`unreliable_operation()`이 데이터베이스 오류를 포함한 오류를 일으키면 그 변경 사항이 모두 되돌려집니다. 예외는 블록 밖으로 전파됩니다. 예제에서는 루프가 완료될 수 있도록 `try`가 예외를 가로챕니다. 가장 바깥쪽 블록은 (거기서 다른 오류가 일어나지 않는 한) 영향을 받지 않습니다.

[`Rollback`](../api/objects.md#psycopg.Rollback "psycopg.Rollback") 예외를 발생시켜 현재 활성 상태인 임의의 트랜잭션 블록을 명시적으로 롤백하는 코드를 작성할 수도 있습니다. 이 예외는 트랜잭션 블록의 끝으로 ‘점프’해 트랜잭션을 롤백하지만, 프로그램 실행은 그 지점부터 계속됩니다. 기본적으로 이 예외는 가장 안쪽 트랜잭션 블록을 롤백하지만, 현재의 어떤 블록이든 대상으로 지정할 수 있습니다. 다음 예제에서는 가상의 `CancelCommand`가 처리를 중단하고, 이전에 수행되었지만 아직 완전히 커밋되지 않은 작업을 모두 취소할 수 있습니다.

```python
from psycopg import Rollback

with conn.transaction() as outer_tx:
    for command in commands():
        with conn.transaction() as inner_tx:
            if isinstance(command, CancelCommand):
                raise Rollback(outer_tx)
            process_command(command)

# If `Rollback` is raised, it would propagate only up to this block,
# and the program would continue from here with no exception.
```

### 트랜잭션 상태

버전 3.3에 추가.

각 `Transaction` 객체는 트랜잭션의 현재 상태를 검사할 수 있는 [`status`](../api/objects.md#psycopg.Transaction.status "psycopg.Transaction.status") 프로퍼티를 제공합니다. 디버깅, 로깅, 사용자 지정 트랜잭션 관리 로직 구현에 유용할 수 있습니다.

`status` 프로퍼티는 [`psycopg.Transaction.Status`](../api/objects.md#psycopg.psycopg.Transaction.Status "psycopg.psycopg.Transaction.Status") enum 값입니다. 가능한 값은 해당 문서를 확인하세요.

다음은 `status` 프로퍼티를 사용하는 몇 가지 예입니다.

```python
from psycopg import Rollback

# Successful transaction
with conn.transaction() as tx:
    assert tx.status == tx.Status.ACTIVE
    conn.execute("INSERT INTO data VALUES (%s)", ("Hello",))
assert tx.status == tx.Status.COMMITTED

# Transaction rolled back with an error
try:
    with conn.transaction() as tx:
        conn.execute("INSERT INTO data VALUES (%s)", ("World",))
        1 / 0  # Causes an exception
except ZeroDivisionError:
    pass
assert tx.status == tx.Status.ROLLED_BACK_WITH_ERROR

# Explicit rollback
with conn.transaction() as tx:
    conn.execute("INSERT INTO data VALUES (%s)", ("Test",))
    raise Rollback()
assert tx.status == tx.Status.ROLLED_BACK_EXPLICITLY

# Force rollback
with conn.transaction(force_rollback=True) as tx:
    conn.execute("INSERT INTO data VALUES (%s)", ("Temp",))
assert tx.status == tx.Status.ROLLED_BACK_EXPLICITLY
```

`status` 프로퍼티는 트랜잭션 컨텍스트를 빠져나온 뒤에도 접근할 수 있으므로, `with` 블록을 빠져나온 뒤에도 트랜잭션의 최종 결과를 확인할 수 있습니다. 트랜잭션 결과를 로깅하거나 트랜잭션 상태에 따라 재시도 로직을 구현해야 할 때 특히 유용합니다.

## 트랜잭션 특성

Psycopg가 처리하는 트랜잭션에 대해 [트랜잭션 매개변수](https://www.postgresql.org/docs/current/sql-set-transaction.html)를 설정할 수 있습니다. 이 매개변수는 autocommit이 아닌 연결이 암시적으로 시작한 트랜잭션과, autocommit 여부와 관계없이 [`Connection.transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction")으로 명시적으로 시작한 트랜잭션에 영향을 줍니다.

경고

트랜잭션 매개변수는 `transaction()` 블록을 명시적으로 사용하지 않는 한 [autocommit 연결에 영향을 주지 않습니다](from_pg2.md#transaction-characteristics-and-autocommit).

이 매개변수를 `None`으로 두면 서버의 기본 동작을 사용합니다([default_transaction_isolation](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DEFAULT-TRANSACTION-ISOLATION) 같은 서버 설정으로 제어됩니다).

이 매개변수를 설정하려면 연결 어트리뷰트 [`isolation_level`](../api/connections.md#psycopg.Connection.isolation_level "psycopg.Connection.isolation_level"), [`read_only`](../api/connections.md#psycopg.Connection.read_only "psycopg.Connection.read_only"), [`deferrable`](../api/connections.md#psycopg.Connection.deferrable "psycopg.Connection.deferrable")을 사용할 수 있습니다. 비동기 연결에서는 [`set_isolation_level()`](../api/connections.md#psycopg.AsyncConnection.set_isolation_level "psycopg.AsyncConnection.set_isolation_level") 등 이에 해당하는 메서드를 사용해야 합니다. 연결에 이미 활성화된 트랜잭션이 없을 때만 매개변수를 변경할 수 있습니다.

버전 3.2에 추가: 동기 연결에도 프로퍼티 설정에 해당하는 메서드([`set_isolation_level()`](../api/connections.md#psycopg.Connection.set_isolation_level "psycopg.Connection.set_isolation_level") 등)를 추가했습니다.

경고

[`REPEATABLE_READ`](../api/objects.md#psycopg.IsolationLevel.REPEATABLE_READ "psycopg.IsolationLevel.REPEATABLE_READ")나 [`SERIALIZABLE`](../api/objects.md#psycopg.IsolationLevel.SERIALIZABLE "psycopg.IsolationLevel.SERIALIZABLE") 격리 수준에서 실행되는 애플리케이션은 직렬화 실패에 노출됩니다. [특정한 동시 업데이트 상황에서](https://www.postgresql.org/docs/current/transaction-iso.html#XACT-REPEATABLE-READ) PostgreSQL은 다음과 같은 예외를 발생시킵니다:

```python
psycopg2.errors.SerializationFailure: could not serialize access
due to concurrent update
```

이 경우 애플리케이션은 예외를 일으킨 작업을 반복할 준비가 되어 있어야 합니다.

## 2단계 커밋 프로토콜 지원

버전 3.1에 추가.

Psycopg는 DBAPI가 제안한 [2단계 커밋 확장](https://www.python.org/dev/peps/pep-0249/#optional-two-phase-commit-extensions)을 구현해 PostgreSQL에서 사용할 수 있는 2단계 커밋 기능을 제공합니다.

DBAPI의 2단계 커밋 모델은 [XA 명세](https://publications.opengroup.org/c193)에서 영감을 받았습니다. 이 명세에 따르면 트랜잭션 ID는 세 가지 구성 요소로 이루어집니다.

- 형식 ID(음이 아닌 32비트 정수)
- 전역 트랜잭션 ID(64바이트를 넘지 않는 문자열)
- 브랜치 한정자(64바이트를 넘지 않는 문자열)

특정 전역 트랜잭션에서 처음 두 구성 요소는 모든 자원에 대해 같습니다. 자원마다 서로 다른 브랜치 한정자가 할당됩니다.

DBAPI 명세에 따르면 트랜잭션 ID는 [`Connection.xid()`](../api/connections.md#psycopg.Connection.xid "psycopg.Connection.xid") 메서드로 만듭니다. 트랜잭션 ID가 있으면 [`Connection.tpc_begin()`](../api/connections.md#psycopg.Connection.tpc_begin "psycopg.Connection.tpc_begin")으로 분산 트랜잭션을 시작하고, [`tpc_prepare()`](../api/connections.md#psycopg.Connection.tpc_prepare "psycopg.Connection.tpc_prepare")로 준비하고, [`tpc_commit()`](../api/connections.md#psycopg.Connection.tpc_commit "psycopg.Connection.tpc_commit")이나 [`tpc_rollback()`](../api/connections.md#psycopg.Connection.tpc_rollback "psycopg.Connection.tpc_rollback")으로 완료할 수 있습니다. [`tpc_recover()`](../api/connections.md#psycopg.Connection.tpc_recover "psycopg.Connection.tpc_recover")로 데이터베이스에서 트랜잭션 ID를 가져와 위의 `tpc_commit()`과 `tpc_rollback()`으로 완료할 수도 있습니다.

하지만 PostgreSQL은 XA 표준을 따르지 않으며, PostgreSQL의 준비된 트랜잭션 ID는 최대 200자 길이의 임의 문자열이 될 수 있습니다. Psycopg의 [`Xid`](../api/objects.md#psycopg.Xid "psycopg.Xid") 객체는 (`xid()` 메서드가 만드는 것 같은) XA 스타일 트랜잭션 ID와, 파싱되지 않은 문자열로 식별되는 PostgreSQL 트랜잭션 ID를 모두 나타낼 수 있습니다.

Xid를 데이터베이스에 전달할 문자열로 변환하는 형식은 [PostgreSQL JDBC 드라이버](https://jdbc.postgresql.org/)가 사용하는 것과 같습니다. 이를 통해 Python과 Java로 작성된 도구 사이의 상호 운용이 가능할 것입니다. 예를 들어 Python으로 작성된 복구 도구가 Java 프로그램이 만든 트랜잭션의 구성 요소를 인식할 수 있습니다.

자세한 내용은 [2단계 커밋 지원 메서드](../api/connections.md#tpc-methods) 문서를 참고하세요.
