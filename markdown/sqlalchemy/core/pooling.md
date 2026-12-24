<!-- 원문: https://docs.sqlalchemy.org/en/21/core/pooling.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 연결 풀링

연결 풀은 효율적으로 재사용할 수 있도록 오래 실행되는 연결을 메모리에 유지하고, 애플리케이션이 동시에 사용할 수 있는 연결의 총수를 관리하는 데 사용하는 표준 기법입니다.

특히 서버 측 웹 애플리케이션에서 연결 풀은 요청 사이에 재사용되는 활성 데이터베이스 연결의 “풀”을 메모리에 유지하는 표준 방법입니다.

SQLAlchemy에는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 통합되는 여러 연결 풀 구현이 포함되어 있습니다. 달리 일반적인 DBAPI 방식에 풀링을 추가하고 싶은 애플리케이션에서 직접 사용할 수도 있습니다.

## 연결 풀 구성

[`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수가 반환하는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에는 대부분의 경우 합리적인 풀링 기본값으로 미리 구성된 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 통합되어 있습니다. 풀링을 활성화하는 방법을 배우기 위해서만 이 섹션을 읽고 있다면, 축하합니다! 이미 끝났습니다.

가장 흔한 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 조정 매개변수인 `pool_size`, `max_overflow`, `pool_recycle`, `pool_timeout`은 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 키워드 인수로 직접 전달할 수 있습니다. 예를 들면 다음과 같습니다:

```python
engine = create_engine(
    "postgresql+psycopg2://me@localhost/mydb", pool_size=20, max_overflow=0
)
```

모든 SQLAlchemy 풀 구현의 공통점은 어떤 것도 연결을 “미리 만들지” 않는다는 것입니다. 모든 구현은 처음 사용할 때까지 기다린 후 연결을 만듭니다. 그 시점에 추가 연결에 대한 동시 체크아웃 요청이 더 없으면 추가 연결은 만들어지지 않습니다. 그래서 애플리케이션에 대기열에 있는 연결 다섯 개가 정말로 필요한지와 관계없이 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")이 기본적으로 크기가 5인 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용하는 것은 전혀 문제가 없습니다. 풀은 애플리케이션이 실제로 다섯 개의 연결을 동시에 사용할 때만 그 크기까지 늘어나며, 그 경우 작은 풀의 사용은 전적으로 적절한 기본 동작입니다.

참고

[`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 클래스는 **asyncio와 호환되지 않습니다**. [`create_async_engine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")을 사용하여 [`AsyncEngine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")의 인스턴스를 만들 때는, asyncio와 호환되는 큐 구현을 활용하는 [`AsyncAdaptedQueuePool`](#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool") 클래스를 대신 사용합니다.

## 풀 구현 전환하기

[`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 다른 종류의 풀을 사용하는 일반적인 방법은 `poolclass` 인수를 사용하는 것입니다. 이 인수는 `sqlalchemy.pool` 모듈에서 임포트한 클래스를 받으며, 풀을 만드는 세부 사항을 대신 처리합니다. 여기서 흔한 사용 사례는 연결 풀링을 비활성화하는 것이며, 이는 [`NullPool`](#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 구현을 사용하여 할 수 있습니다:

```python
from sqlalchemy.pool import NullPool

engine = create_engine(
    "postgresql+psycopg2://scott:tiger@localhost/test", poolclass=NullPool
)
```

## 사용자 정의 연결 함수 사용하기

다양한 연결 사용자 정의 루틴의 개요는 [사용자 정의 DBAPI connect() 인수 / 연결 시 루틴](engines.md#custom-dbapi-args) 섹션을 참고하세요.

## 풀 생성하기

[`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 단독으로 사용하려면 `creator` 함수가 유일한 필수 인수이며, 이를 먼저 전달하고 그 뒤에 추가 옵션을 전달합니다:

```python
import sqlalchemy.pool as pool
import psycopg2

def getconn():
    c = psycopg2.connect(user="ed", host="127.0.0.1", dbname="test")
    return c

mypool = pool.QueuePool(getconn, max_overflow=10, pool_size=5)
```

그런 다음 [`Pool.connect()`](#sqlalchemy.pool.Pool.connect "sqlalchemy.pool.Pool.connect") 함수를 사용하여 풀에서 DBAPI 연결을 얻을 수 있습니다. 이 메서드의 반환 값은 투명한 프록시 안에 들어 있는 DBAPI 연결입니다:

```python
# get a connection
conn = mypool.connect()

# use it
cursor_obj = conn.cursor()
cursor_obj.execute("select foo")
```

투명한 프록시의 목적은 `close()` 호출을 가로채어, DBAPI 연결이 닫히는 대신 풀로 반환되게 하는 것입니다:

```python
# "close" the connection.  Returns
# it to the pool.
conn.close()
```

프록시는 가비지 컬렉션될 때도 포함된 DBAPI 연결을 풀로 반환하지만, Python에서 이것이 즉시 일어나는지는 결정적이지 않습니다(다만 cPython에서는 일반적으로 즉시 일어납니다). 그러나 이 사용법은 권장하지 않으며, 특히 asyncio DBAPI 드라이버에서는 지원되지 않습니다.

## 반환 시 재설정

풀에는 연결이 풀로 반환될 때 DBAPI 연결의 `rollback()` 메서드를 호출하는 “반환 시 재설정” 동작이 포함되어 있습니다. 이는 커밋되지 않은 데이터뿐 아니라 테이블 잠금과 행 잠금도 포함하는 기존 트랜잭션 상태를 연결에서 제거하기 위한 것입니다. 대부분의 DBAPI에서 `rollback()` 호출은 비교적 비용이 적습니다.

“반환 시 재설정” 기능은 연결이 연결 풀로 [해제될](../glossary.md#term-released) 때 일어납니다. 최신 SQLAlchemy에서 이 반환 시 재설정 동작은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 나누어 맡습니다. [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 자체가 닫힐 때 트랜잭션을 해제하면, `.rollback()`이 호출된 것으로 간주하고 풀에 이 단계를 건너뛰도록 지시합니다.

### 트랜잭션이 아닌 연결의 반환 시 재설정 비활성화하기

[자동 커밋](connections.md#dbapi-autocommit-understanding)으로 구성한 연결을 사용하거나, MySQL의 MyISAM 엔진처럼 ACID 기능이 없는 데이터베이스를 사용하는 경우와 같이 이 `rollback()`이 유용하지 않은 매우 특정한 경우에는, 반환 시 재설정 동작을 비활성화할 수 있습니다. 이는 보통 성능상의 이유로 합니다.

SQLAlchemy 2.0.43부터 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")의 [`create_engine.skip_autocommit_rollback`](engines.md#sqlalchemy.create_engine.params.skip_autocommit_rollback "sqlalchemy.create_engine") 매개변수는 자동 커밋 모드에서 ROLLBACK이 내보내지지 않게 하는 가장 완전한 방법을 제공합니다. 방언이 DBAPI `.rollback()` 메서드를 호출하는 것을 완전히 막기 때문입니다:

```python
autocommit_engine = create_engine(
    "mysql+mysqldb://scott:tiger@mysql80/test",
    skip_autocommit_rollback=True,
    isolation_level="AUTOCOMMIT",
)
```

이 패턴에 관한 자세한 내용은 [자동 커밋에서 ROLLBACK 호출을 완전히 막기](connections.md#dbapi-autocommit-skip-rollback)에 있습니다.

[`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 자체에도 “반환 시 재설정” 동작을 제어할 수 있는 매개변수가 있습니다. 다만 최신 SQLAlchemy에서 이것이 DBAPI 트랜잭션이 해제되는 유일한 경로는 아니라는 점에 유의하세요. 이는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 [`Pool.reset_on_return`](#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 매개변수이며, [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 [`create_engine.pool_reset_on_return`](engines.md#sqlalchemy.create_engine.params.pool_reset_on_return "sqlalchemy.create_engine")으로도 사용할 수 있고, `None` 값을 전달합니다. 이 패턴은 아래와 같습니다:

```python
autocommit_engine = create_engine(
    "mysql+mysqldb://scott:tiger@mysql80/test",
    pool_reset_on_return=None,
    isolation_level="AUTOCOMMIT",
)
```

그러나 SQLAlchemy 2.0 계열에서 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 트랜잭션 블록을 암묵적으로 시작하고 풀의 재설정 순서와 독립적으로 여전히 ROLLBACK을 내보내므로, 위의 패턴에서도 ROLLBACK은 계속 일어납니다.

### 사용자 정의 반환 시 재설정 방식

하나의 `rollback()`으로 이루어진 “반환 시 재설정”은 일부 사용 사례에 충분하지 않을 수 있습니다. 특히 임시 테이블을 사용하는 애플리케이션은 연결을 체크인할 때 이러한 테이블이 자동으로 제거되기를 원할 수 있습니다. 일부(그러나 전부는 아닌) 백엔드에는 데이터베이스 연결의 범위 안에서 이런 테이블을 “재설정”할 수 있는 기능이 있으며, 이는 연결 풀 재설정에 바람직한 동작일 수 있습니다. 준비된 문 핸들과 서버 측 문 캐시 같은 다른 서버 리소스는 체크인 과정 이후에도 지속될 수 있으며, 이는 세부 사항에 따라 바람직할 수도 있고 아닐 수도 있습니다. 역시 일부(그러나 역시 전부는 아닌) 백엔드는 이 상태를 재설정하는 수단을 제공할 수 있습니다. SQLAlchemy에 포함된 방언 중 이런 재설정 방식이 있는 것으로 알려진 두 방언은, 문서화되지 않았지만 널리 알려진 `sp_reset_connection`이라는 저장 프로시저를 자주 사용하는 Microsoft SQL Server와, `DISCARD` `RESET`, `DEALLOCATE`, `UNLISTEN`을 포함하여 잘 문서화된 일련의 명령이 있는 PostgreSQL입니다.

다음 예는 [`PoolEvents.reset()`](events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 훅을 사용하여 반환 시 재설정을 Microsoft SQL Server `sp_reset_connection` 저장 프로시저로 대체하는 방법을 보여 줍니다. 사용자 정의 방식이 기본 동작을 완전히 대체할 수 있도록 [`create_engine.pool_reset_on_return`](engines.md#sqlalchemy.create_engine.params.pool_reset_on_return "sqlalchemy.create_engine") 매개변수를 `None`으로 설정합니다. DBAPI 자체의 커밋/롤백 추적이 트랜잭션의 상태와 일관되게 유지되는 것이 보통 중요하므로, 사용자 정의 훅 구현은 어떤 경우든 `.rollback()`을 호출합니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import event

mssql_engine = create_engine(
    "mssql+pyodbc://scott:tiger^5HHH@mssql2017:1433/test?driver=ODBC+Driver+17+for+SQL+Server",
    # disable default reset-on-return scheme
    pool_reset_on_return=None,
)

@event.listens_for(mssql_engine, "reset")
def _reset_mssql(dbapi_connection, connection_record, reset_state):
    if not reset_state.terminate_only:
        dbapi_connection.execute("{call sys.sp_reset_connection}")

    # so that the DBAPI itself knows that the connection has been
    # reset
    dbapi_connection.rollback()
```

버전 2.0.0b3에서 변경: [`PoolEvents.reset()`](events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트에 추가 상태 인수를 추가했으며, 사용자 정의 “재설정” 핸들러를 두기에 적절한 위치가 되도록 모든 “재설정” 발생에 대해 이벤트가 호출되게 했습니다. [`PoolEvents.checkin()`](events.md#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 핸들러를 사용하는 이전 방식도 계속 사용할 수 있습니다.

더 보기

- [연결 풀링을 위한 임시 테이블 / 리소스 재설정](../dialects/mssql.md#mssql-reset-on-return) - [Microsoft SQL Server](../dialects/mssql.md#mssql-toplevel) 문서에 있습니다.
- [연결 풀링을 위한 임시 테이블 / 리소스 재설정](../dialects/postgresql.md#postgresql-reset-on-return) - [PostgreSQL](../dialects/postgresql.md#postgresql-toplevel) 문서에 있습니다.

### 반환 시 재설정 이벤트 로깅하기

반환 시 재설정을 포함한 풀 이벤트의 로깅은 `sqlalchemy.pool` 로거와 함께 `logging.DEBUG` 로그 수준을 설정하거나, [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용할 때 [`create_engine.echo_pool`](engines.md#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine")을 `"debug"`로 설정하여 사용할 수 있습니다:

```python
>>> from sqlalchemy import create_engine
>>> engine = create_engine("postgresql://scott:tiger@localhost/test", echo_pool="debug")
```

위의 풀은 반환 시 재설정을 포함한 상세한 로깅을 보여 줍니다:

```python
>>> c1 = engine.connect()
DEBUG sqlalchemy.pool.impl.QueuePool Created new connection <connection object ...>
DEBUG sqlalchemy.pool.impl.QueuePool Connection <connection object ...> checked out from pool
>>> c1.close()
DEBUG sqlalchemy.pool.impl.QueuePool Connection <connection object ...> being returned to pool
DEBUG sqlalchemy.pool.impl.QueuePool Connection <connection object ...> rollback-on-return
```

## 풀 이벤트

연결 풀은 첫 연결 시, 새 연결마다, 그리고 연결의 체크아웃과 체크인 시에 훅을 실행할 수 있게 하는 이벤트 인터페이스를 지원합니다. 자세한 내용은 [`PoolEvents`](events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")를 참고하세요.

## 연결 끊김 다루기

연결 풀에는 이전에 풀링된 연결을 “무효”로 설정하여 개별 연결은 물론 전체 연결 집합을 새로 고치는 기능이 있습니다. 흔한 사용 사례는 데이터베이스 서버가 다시 시작되어 이전에 만들어진 모든 연결이 더 이상 기능하지 않을 때 연결 풀이 매끄럽게 복구되게 하는 것입니다. 여기에는 두 가지 방식이 있습니다.

### 연결 끊김 처리 - 비관적

비관적 방식은 각 연결 풀 체크아웃을 시작할 때 SQL 연결에 테스트 문을 내보내어 데이터베이스 연결이 여전히 유효한지 테스트하는 것을 가리킵니다. 구현은 방언별로 다르며, 연결이 살아 있는지 테스트하기 위해 DBAPI별 핑 메서드를 사용하거나 “SELECT 1” 같은 간단한 SQL 문을 사용합니다.

이 방식은 연결 체크아웃 과정에 약간의 오버헤드를 더하지만, 그 밖에는 오래된 풀링된 연결로 인한 데이터베이스 오류를 완전히 없애는 가장 간단하고 신뢰할 수 있는 방식입니다. 호출하는 애플리케이션은 풀에서 체크아웃한 오래된 연결에서 복구할 수 있도록 작업을 구성하는 것을 걱정할 필요가 없습니다.

체크아웃할 때 연결을 비관적으로 테스트하려면 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 인수로 사용할 수 있는 [`Pool.pre_ping`](#sqlalchemy.pool.Pool.params.pre_ping "sqlalchemy.pool.Pool") 인수를 사용합니다:

```python
engine = create_engine("mysql+pymysql://user:pw@host/db", pool_pre_ping=True)
```

“사전 핑” 기능은 방언별로 동작합니다. DBAPI별 “핑” 메서드를 호출하거나, 사용할 수 없으면 “SELECT 1”에 해당하는 SQL을 내보내고, 모든 오류를 잡아 그 오류를 “연결 끊김” 상황으로 감지합니다. 핑 / 오류 검사에서 연결을 사용할 수 없다고 판단하면 연결은 즉시 재활용되고, 현재 시간보다 오래된 다른 모든 풀링된 연결은 무효화됩니다. 그래서 다음에 체크아웃될 때 이들도 사용하기 전에 재활용됩니다.

“사전 핑”이 실행될 때 데이터베이스를 여전히 사용할 수 없으면 초기 연결이 실패하고 연결 실패 오류가 정상적으로 전파됩니다. 데이터베이스에 연결할 수는 있지만 “핑”에 응답할 수 없는 드문 상황에서, “pre_ping”은 최대 세 번 시도한 후 포기하고 마지막으로 받은 데이터베이스 오류를 전파합니다.

사전 핑 방식은 **트랜잭션이나 다른 SQL 작업 도중에 끊어진 연결에는 대응하지 않는다**는 점에 유의하는 것이 매우 중요합니다. 트랜잭션이 진행되는 동안 데이터베이스를 사용할 수 없게 되면 트랜잭션을 잃고 데이터베이스 오류가 발생합니다. 이 조건이 발생하면 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 “연결 끊김” 상황을 감지하고 연결을 재활용하며 연결 풀의 나머지를 무효화하지만, 예외가 발생한 개별 작업은 잃게 됩니다. 작업을 포기할지 전체 트랜잭션을 다시 시도할지는 애플리케이션이 결정해야 합니다. [DBAPI 자동 커밋을 포함한 트랜잭션 격리 수준 설정하기](connections.md#dbapi-autocommit)에서 설명하는 것처럼 DBAPI 수준 자동 커밋 연결을 사용하도록 엔진을 구성했다면, 이벤트를 사용하여 작업 도중에 연결을 투명하게 다시 연결할 **수도 있습니다**. 예는 [문 실행을 자동으로 “재시도”하려면 어떻게 하나요?](../faq/connections.md#faq-execute-retry) 섹션을 참고하세요.

“SELECT 1”을 사용하고 연결 끊김을 감지하기 위해 오류를 잡는 방언에서는, [`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 훅을 사용하여 새로운 백엔드별 오류 메시지에 대한 연결 끊김 테스트를 보강할 수 있습니다.

#### 사용자 정의 / 레거시 비관적 핑

[`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine")이 추가되기 전에 “사전 핑” 방식은 역사적으로 [`ConnectionEvents.engine_connect()`](events.md#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") 엔진 이벤트를 사용하여 수동으로 수행했습니다. 애플리케이션이 이미 이런 레시피를 사용하고 있거나 특수한 동작이 필요한 경우를 위한 참고용으로, 가장 흔한 레시피는 아래와 같습니다:

```python
from sqlalchemy import exc
from sqlalchemy import event
from sqlalchemy import select

some_engine = create_engine(...)

@event.listens_for(some_engine, "engine_connect")
def ping_connection(connection, branch):
    if branch:
        # this parameter is always False as of SQLAlchemy 2.0,
        # but is still accepted by the event hook.  In 1.x versions
        # of SQLAlchemy, "branched" connections should be skipped.
        return

    try:
        # run a SELECT 1.   use a core select() so that
        # the SELECT of a scalar value without a table is
        # appropriately formatted for the backend
        connection.scalar(select(1))
    except exc.DBAPIError as err:
        # catch SQLAlchemy's DBAPIError, which is a wrapper
        # for the DBAPI's exception.  It includes a .connection_invalidated
        # attribute which specifies if this connection is a "disconnect"
        # condition, which is based on inspection of the original exception
        # by the dialect in use.
        if err.connection_invalidated:
            # run the same SELECT again - the connection will re-validate
            # itself and establish a new connection.  The disconnect detection
            # here also causes the whole connection pool to be invalidated
            # so that all stale connections are discarded.
            connection.scalar(select(1))
        else:
            raise
```

위의 레시피에는 “연결 끊김” 상황을 나타내는 것으로 알려진 DBAPI 예외를 감지하는 SQLAlchemy의 기능과, 이 조건이 발생할 때 현재 연결 풀을 올바르게 무효화하고 현재 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 새 DBAPI 연결로 다시 유효해지게 하는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 기능을 활용한다는 장점이 있습니다.

### 연결 끊김 처리 - 낙관적

비관적 처리를 사용하지 않을 때와, 트랜잭션 안에서 연결을 사용하는 도중에 데이터베이스가 종료 및/또는 다시 시작될 때, 오래되었거나 닫힌 연결을 다루는 다른 방식은 연결 끊김이 발생하는 대로 SQLAlchemy가 처리하게 하는 것입니다. 이 시점에 풀의 모든 연결이 무효화됩니다. 즉 오래된 것으로 간주되어 다음에 체크아웃될 때 새로 고쳐집니다. 이 동작은 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 함께 사용한다고 가정합니다. [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에는 연결 끊김 이벤트를 감지하고 풀을 자동으로 새로 고칠 수 있는 로직이 있습니다.

[`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 DBAPI 연결을 사용하려고 할 때 “연결 끊김” 이벤트에 해당하는 예외가 발생하면 연결이 무효화됩니다. 그런 다음 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")은 [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate") 메서드를 호출하여, 현재 체크아웃되지 않은 모든 연결이 다음에 체크아웃될 때 새 연결로 교체되도록 사실상 무효화합니다. 이 흐름은 아래 코드 예제에서 보여 줍니다:

```python
from sqlalchemy import create_engine, exc

e = create_engine(...)
c = e.connect()

try:
    # suppose the database has been restarted.
    c.execute(text("SELECT * FROM table"))
    c.close()
except exc.DBAPIError as e:
    # an exception is raised, Connection is invalidated.
    if e.connection_invalidated:
        print("Connection was invalidated!")

# after the invalidate event, a new connection
# starts with a new Pool
c = e.connect()
c.execute(text("SELECT * FROM table"))
```

위의 예는 풀을 새로 고치는 데 특별한 개입이 필요하지 않으며, 연결 끊김 이벤트가 감지된 후 풀이 정상적으로 계속된다는 것을 보여 줍니다. 그러나 데이터베이스를 사용할 수 없는 이벤트가 발생하는 동안 사용 중이던 연결마다 데이터베이스 예외가 하나씩 발생합니다. ORM Session을 사용하는 전형적인 웹 애플리케이션에서 위의 조건은 하나의 요청이 500 오류로 실패하고 그 이후 웹 애플리케이션이 정상적으로 계속되는 것에 해당합니다. 따라서 이 방식은 데이터베이스가 자주 다시 시작될 것으로 예상하지 않는다는 점에서 “낙관적”입니다.

#### 풀 재활용 설정하기

“낙관적” 방식을 보강할 수 있는 추가 설정은 풀 재활용 매개변수를 설정하는 것입니다. 이 매개변수는 풀이 일정한 나이를 넘은 특정 연결을 사용하지 않게 하며, 특정 기간이 지나 오래된 연결을 자동으로 닫는 MySQL 같은 데이터베이스 백엔드에 적절합니다:

```python
from sqlalchemy import create_engine

e = create_engine("mysql+mysqldb://scott:tiger@localhost/test", pool_recycle=3600)
```

위에서 한 시간 넘게 열려 있던 모든 DBAPI 연결은 다음에 체크아웃될 때 무효화되고 교체됩니다. 무효화는 체크아웃 중에**만** 일어나며, 체크아웃된 상태로 유지되는 연결에는 일어나지 않는다는 점에 유의하세요. `pool_recycle`은 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용하는지와 관계없이 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 자체의 기능입니다.

### 무효화에 관한 추가 설명

[`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 연결의 명시적 무효화와, 연결을 사용할 수 없게 만드는 것으로 판단된 조건에 반응하는 자동 무효화를 모두 가능하게 하는 “연결 무효화” 서비스를 제공합니다.

“무효화”란 특정 DBAPI 연결이 풀에서 제거되고 버려진다는 뜻입니다. 연결 자체가 닫히지 않았을 수도 있는지 분명하지 않으면 이 연결에 `.close()` 메서드를 호출합니다. 그러나 이 메서드가 실패하면 예외가 기록되지만 작업은 계속 진행됩니다.

[`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용할 때 명시적 무효화의 일반적인 진입점은 [`Connection.invalidate()`](connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드입니다. DBAPI 연결이 무효화될 수 있는 다른 조건은 다음과 같습니다.

- `connection.execute()` 같은 메서드를 호출할 때 발생하는 [`OperationalError`](exceptions.md#sqlalchemy.exc.OperationalError "sqlalchemy.exc.OperationalError") 같은 DBAPI 예외가 이른바 “연결 끊김” 조건을 나타내는 것으로 감지되는 경우입니다. Python DBAPI는 예외의 성격을 판단하는 표준 시스템을 제공하지 않으므로, 모든 SQLAlchemy 방언에는 `is_disconnect()`라는 시스템이 포함되어 있습니다. 이 시스템은 문자열 메시지와 함께 포함된 잠재적인 오류 코드를 포함하여 예외 객체의 내용을 검사하고, 이 예외가 연결을 더 이상 사용할 수 없음을 나타내는지 판단합니다. 그런 경우 `_ConnectionFairy.invalidate()` 메서드를 호출한 다음 DBAPI 연결을 버립니다.
- 연결이 풀로 반환되고, 풀의 “반환 시 재설정” 동작에 따라 `connection.rollback()` 메서드나 `connection.commit()` 메서드를 호출할 때 예외가 발생하는 경우입니다. 연결에 `.close()`를 호출하려는 마지막 시도를 한 다음 연결을 버립니다.
- [`PoolEvents.checkout()`](events.md#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout")을 구현하는 리스너가 [`DisconnectionError`](exceptions.md#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError") 예외를 일으켜, 연결을 사용할 수 없으며 새 연결을 시도해야 함을 나타내는 경우입니다.

일어나는 모든 무효화는 [`PoolEvents.invalidate()`](events.md#sqlalchemy.events.PoolEvents.invalidate "sqlalchemy.events.PoolEvents.invalidate") 이벤트를 호출합니다.

### 연결 끊김 시나리오에 대한 새 데이터베이스 오류 코드 지원하기

SQLAlchemy 방언에는 각각 DBAPI 예외를 만날 때마다 호출되는 `is_disconnect()`라는 루틴이 포함되어 있습니다. DBAPI 예외 객체가 이 메서드에 전달되면, 방언별 휴리스틱이 받은 오류 코드가 데이터베이스 연결이 “끊겼거나” 달리 재활용해야 하는 사용할 수 없는 상태임을 나타내는지 판단합니다. 여기에 적용되는 휴리스틱은 보통 소유하는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 통해 설정하는 [`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트 훅을 사용하여 사용자 정의할 수 있습니다. 이 훅을 사용하면 발생하는 모든 오류가 [`ExceptionContext`](connections.md#sqlalchemy.engine.ExceptionContext "sqlalchemy.engine.ExceptionContext")라는 문맥 객체와 함께 전달됩니다. 사용자 정의 이벤트 훅은 특정 오류를 “연결 끊김” 상황으로 간주해야 하는지와, 이 연결 끊김으로 전체 연결 풀을 무효화해야 하는지를 제어할 수 있습니다.

예를 들어 Oracle Database 드라이버 오류 코드 `DPY-1001`과 `DPY-4011`을 연결 끊김 코드로 처리하는 지원을 추가하려면, 생성 후 엔진에 이벤트 핸들러를 적용하세요:

```python
import re

from sqlalchemy import create_engine

engine = create_engine(
    "oracle+oracledb://scott:tiger@localhost:1521?service_name=freepdb1"
)

@event.listens_for(engine, "handle_error")
def handle_exception(context: ExceptionContext) -> None:
    if not context.is_disconnect and re.match(
        r"^(?:DPY-1001|DPY-4011)", str(context.original_exception)
    ):
        context.is_disconnect = True

    return None
```

위의 오류 처리 함수는 연결 끊김 오류 처리에 의존하는 백엔드에서 [풀 사전 핑](#pool-disconnects-pessimistic) 기능을 사용할 때 잡히는 오류를 포함하여(2.0의 새 기능), 발생하는 모든 Oracle Database 오류에 대해 호출됩니다.

더 보기

[`DialectEvents.handle_error()`](events.md#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error")

## FIFO와 LIFO 사용하기

[`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 클래스에는 [`QueuePool.use_lifo`](#sqlalchemy.pool.QueuePool.params.use_lifo "sqlalchemy.pool.QueuePool")라는 플래그가 있으며, [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 [`create_engine.pool_use_lifo`](engines.md#sqlalchemy.create_engine.params.pool_use_lifo "sqlalchemy.create_engine") 플래그로도 접근할 수 있습니다. 이 플래그를 `True`로 설정하면 풀의 “큐” 동작이 대신 “스택”의 동작이 됩니다. 즉 풀에 마지막으로 반환된 연결이 다음 요청에서 처음으로 사용됩니다. 풀의 각 연결을 차례로 사용하는 라운드 로빈 효과를 내는, 풀의 오래된 선입선출 동작과 대조적으로, lifo 모드에서는 초과 연결이 풀에서 유휴 상태로 남아 서버 측 시간 초과 방식이 이러한 연결을 닫을 수 있습니다. FIFO와 LIFO의 차이는 기본적으로 유휴 기간에도 풀이 전체 연결 집합을 준비된 상태로 유지하는 것이 바람직한지 여부입니다:

```python
engine = create_engine("postgresql://", pool_use_lifo=True, pool_pre_ping=True)
```

위에서는 서버 측에서 닫힌 연결을 연결 풀이 매끄럽게 처리하고 새 연결로 교체하도록 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 플래그도 사용합니다.

이 플래그는 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 사용할 때만 적용된다는 점에 유의하세요.

더 보기

[연결 끊김 다루기](#pool-disconnects)

## 멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기

연결 풀을 사용할 때, 나아가 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")으로 만든 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용할 때, 풀링된 연결이 **포크된 프로세스에 공유되지 않게** 하는 것이 매우 중요합니다. TCP 연결은 파일 디스크립터로 나타내며, 이는 보통 프로세스 경계를 넘어 동작합니다. 즉 이로 인해 완전히 독립적인 둘 이상의 Python 인터프리터 상태가 파일 디스크립터에 동시에 접근하게 됩니다.

드라이버와 OS의 세부 사항에 따라 여기서 발생하는 문제는, 동작하지 않는 연결에서부터 여러 프로세스가 소켓 연결을 동시에 사용하여 메시지가 깨지는 것까지 다양합니다(보통 후자의 경우가 가장 흔합니다).

SQLAlchemy [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체는 기존 데이터베이스 연결의 연결 풀을 참조합니다. 따라서 이 객체가 자식 프로세스에 복제될 때의 목표는 데이터베이스 연결이 넘어가지 않게 하는 것입니다. 여기에는 네 가지 일반적인 방식이 있습니다.

1. [`NullPool`](#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 사용하여 풀링을 비활성화합니다. 이는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 어떤 연결도 두 번 이상 사용하지 않게 하는 가장 단순한 일회성 시스템입니다:

   ```python
   from sqlalchemy.pool import NullPool

   engine = create_engine("mysql+mysqldb://user:pass@host/dbname", poolclass=NullPool)
   ```
2. 자식 프로세스의 초기화 단계 안에서, [`Engine.dispose.close`](connections.md#sqlalchemy.engine.Engine.dispose.params.close "sqlalchemy.engine.Engine.dispose") 매개변수에 `False` 값을 전달하여 주어진 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출합니다. 이렇게 하면 새 프로세스는 부모 프로세스의 연결을 전혀 건드리지 않고 대신 새 연결로 시작합니다. **이것이 권장하는 방식입니다**:

   ```python
   from multiprocessing import Pool

   engine = create_engine("mysql+mysqldb://user:pass@host/dbname")

   def run_in_process(some_data_record):
       with engine.connect() as conn:
           conn.execute(text("..."))

   def initializer():
       """ensure the parent proc's database connections are not touched
       in the new connection pool"""
       engine.dispose(close=False)

   with Pool(10, initializer=initializer) as p:
       p.map(run_in_process, data)
   ```

   버전 1.4.33에 추가: 부모 프로세스가 사용하는 연결을 방해하지 않고 자식 프로세스에서 연결 풀을 교체할 수 있도록 [`Engine.dispose.close`](connections.md#sqlalchemy.engine.Engine.dispose.params.close "sqlalchemy.engine.Engine.dispose") 매개변수를 추가했습니다.
3. 자식 프로세스를 만들기 **직전에** [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출합니다. 이렇게 해도 자식 프로세스는 새 연결 풀로 시작하며, 부모 연결이 자식 프로세스로 옮겨지지 않습니다:

   ```python
   engine = create_engine("mysql://user:pass@host/dbname")

   def run_in_process():
       with engine.connect() as conn:
           conn.execute(text("..."))

   # before process starts, ensure engine.dispose() is called
   engine.dispose()
   p = Process(target=run_in_process)
   p.start()
   ```
4. 연결이 프로세스 경계를 넘어 공유되는지 테스트하고 그런 연결을 무효화하는 이벤트 핸들러를 연결 풀에 적용할 수 있습니다:

   ```python
   from sqlalchemy import event
   from sqlalchemy import exc
   import os

   engine = create_engine("...")

   @event.listens_for(engine, "connect")
   def connect(dbapi_connection, connection_record):
       connection_record.info["pid"] = os.getpid()

   @event.listens_for(engine, "checkout")
   def checkout(dbapi_connection, connection_record, connection_proxy):
       pid = os.getpid()
       if connection_record.info["pid"] != pid:
           connection_record.dbapi_connection = connection_proxy.dbapi_connection = None
           raise exc.DisconnectionError(
               "Connection record belongs to pid %s, "
               "attempting to check out in pid %s" % (connection_record.info["pid"], pid)
           )
   ```

   위에서는 [연결 끊김 처리 - 비관적](#pool-disconnects-pessimistic)에서 설명한 것과 비슷한 방식을 사용하여, 다른 부모 프로세스에서 비롯된 DBAPI 연결을 “무효” 연결로 취급하고 풀이 연결 레코드를 재활용하여 새 연결을 만들도록 강제합니다.

위의 전략은 여러 프로세스 사이에서 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 공유되는 경우를 수용합니다. 특정 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 프로세스 경계를 넘어 공유하는 경우에는 위의 단계만으로 충분하지 않습니다. 특정 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 범위를 하나의 프로세스(와 스레드)에 국한하세요. 또한 트랜잭션을 시작했고 활성 `Connection` 인스턴스를 참조하는 ORM [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체처럼, 어떤 종류든 진행 중인 트랜잭션 상태를 프로세스 경계를 넘어 직접 공유하는 것은 지원되지 않습니다. 역시 새 프로세스에서 새 [`Session`](../orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체를 만드세요.

## 풀 인스턴스 직접 사용하기

풀 구현은 엔진 없이 직접 사용할 수 있습니다. 다른 모든 SQLAlchemy 기능 없이 풀 동작만 사용하고 싶은 애플리케이션에서 사용할 수 있습니다. 아래 예에서는 [`create_pool_from_url()`](engines.md#sqlalchemy.create_pool_from_url "sqlalchemy.create_pool_from_url")을 사용하여 `MySQLdb` 방언의 기본 풀을 얻습니다:

```python
from sqlalchemy import create_pool_from_url

my_pool = create_pool_from_url(
    "mysql+mysqldb://", max_overflow=5, pool_size=5, pre_ping=True
)

con = my_pool.connect()
# use the connection
...
# then close it
con.close()
```

만들 풀의 타입을 지정하지 않으면 방언의 기본 풀이 사용됩니다. 직접 지정하려면 다음 예와 같이 `poolclass` 인수를 사용할 수 있습니다:

```python
from sqlalchemy import create_pool_from_url
from sqlalchemy import NullPool

my_pool = create_pool_from_url("mysql+mysqldb://", poolclass=NullPool)
```

## API 문서 - 사용 가능한 풀 구현

| 객체 이름 | 설명 |
| --- | --- |
| [_ConnectionFairy](#sqlalchemy.pool._ConnectionFairy) | DBAPI 연결을 프록시하고 참조 해제 시 반환을 지원합니다. |
| [_ConnectionRecord](#sqlalchemy.pool._ConnectionRecord) | 풀링된 연결을 참조하는 연결 풀 안의 위치를 유지합니다. |
| [AssertionPool](#sqlalchemy.pool.AssertionPool) | 언제든 최대 하나의 체크아웃된 연결만 허용하는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")입니다. |
| [AsyncAdaptedQueuePool](#sqlalchemy.pool.AsyncAdaptedQueuePool) | asyncio와 호환되는 버전의 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")입니다. |
| [ConnectionPoolEntry](#sqlalchemy.pool.ConnectionPoolEntry) | [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 인스턴스를 대신하여 개별 데이터베이스 연결을 유지하는 객체의 인터페이스입니다. |
| [ManagesConnection](#sqlalchemy.pool.ManagesConnection) | 두 연결 관리 인터페이스 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")과 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")의 공통 기반입니다. |
| [NullPool](#sqlalchemy.pool.NullPool) | 연결을 풀링하지 않는 Pool입니다. |
| [Pool](#sqlalchemy.pool.Pool) | 연결 풀의 추상 기반 클래스입니다. |
| [PoolProxiedConnection](#sqlalchemy.pool.PoolProxiedConnection) | [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현에 고유한 추가 메서드를 포함하는, [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 연결에 대한 연결과 비슷한 어댑터입니다. |
| [QueuePool](#sqlalchemy.pool.QueuePool) | 열린 연결의 수에 제한을 두는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")입니다. |
| [SingletonThreadPool](#sqlalchemy.pool.SingletonThreadPool) | 스레드마다 하나의 연결을 유지하는 Pool입니다. |
| [StaticPool](#sqlalchemy.pool.StaticPool) | 모든 요청에 사용하는 정확히 하나의 연결로 이루어진 Pool입니다. |

***class* sqlalchemy.pool.Pool**
  *상속 원본*: [`sqlalchemy.log.Identified`](internals.md#sqlalchemy.log.Identified "sqlalchemy.log.Identified"), `sqlalchemy.event.registry.EventTarget`

  연결 풀의 추상 기반 클래스입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.pool.Pool.__init__)() | Pool을 생성합니다. |
  | [connect](#sqlalchemy.pool.Pool.connect)() | 풀에서 DBAPI 연결을 반환합니다. |
  | [dispose](#sqlalchemy.pool.Pool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.Pool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.Pool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.Pool.`](#sqlalchemy.pool.Pool)__init__(*creator: _CreatorFnType | _CreatorWRecFnType*, *recycle: int = -1*, *echo: log._EchoFlagType = None*, *logging_name: str | None = None*, *reset_on_return: _ResetStyleArgType = True*, *events: List[[Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[_ListenerFnType, str]] | None = None*, *dialect: _ConnDialect | [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") | None = None*, *pre_ping: bool = False*, *_dispatch: _DispatchCommon[[Pool](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")] | None = None*)**
    Pool을 생성합니다.

    **매개변수:**
      - **creator** – DB-API 연결 객체를 반환하는 호출 가능 함수입니다. 이 함수는 매개변수와 함께 호출됩니다.
      - **recycle** – -1이 아닌 값으로 설정하면 연결 재활용 사이의 초입니다. 즉 체크아웃할 때 이 시간 제한을 넘었으면 연결을 닫고 새로 연 연결로 교체합니다. 기본값은 -1입니다.
      - **logging_name** – “sqlalchemy.pool” 로거 안에서 생성되는 로깅 레코드의 “name” 필드에 사용할 문자열 식별자입니다. 기본값은 객체 id의 16진수 문자열입니다.
      - **echo** –

        True이면 연결 풀은 연결이 무효화될 때와 연결이 재활용될 때 같은 정보 출력을 기본 로그 핸들러에 기록하며, 이 핸들러는 기본적으로 `sys.stdout`에 출력합니다. 문자열 `"debug"`로 설정하면 로깅에 풀 체크아웃과 체크인이 포함됩니다.

        [`Pool.echo`](#sqlalchemy.pool.Pool.params.echo "sqlalchemy.pool.Pool") 매개변수는 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출에서 [`create_engine.echo_pool`](engines.md#sqlalchemy.create_engine.params.echo_pool "sqlalchemy.create_engine") 매개변수를 사용하여 설정할 수도 있습니다.

        더 보기

        [로깅 구성하기](engines.md#dbengine-logging) - 로깅을 구성하는 방법에 관한 자세한 내용
      - **reset_on_return** –

        연결이 풀로 반환될 때, [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 달리 처리하지 않은 연결에 취할 단계를 결정합니다. [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에서 [`create_engine.pool_reset_on_return`](engines.md#sqlalchemy.create_engine.params.pool_reset_on_return "sqlalchemy.create_engine") 매개변수로 사용할 수 있습니다.

        [`Pool.reset_on_return`](#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool")은 다음 값 중 하나를 가질 수 있습니다.

        - `"rollback"` - 잠금과 트랜잭션 리소스를 해제하기 위해 연결에 rollback()을 호출합니다. 이것이 기본값입니다. 사용 사례의 대다수는 이 값을 그대로 두어야 합니다.
        - `"commit"` - 잠금과 트랜잭션 리소스를 해제하기 위해 연결에 commit()을 호출합니다. Microsoft SQL Server처럼 커밋을 내보내면 쿼리 계획을 캐시하는 데이터베이스에서는 여기서 커밋하는 것이 바람직할 수 있습니다. 그러나 이 값은 트랜잭션에 있는 모든 데이터 변경이 무조건 커밋되므로 ‘rollback’보다 더 위험합니다.
        - `None` - 연결에 아무것도 하지 않습니다. 데이터베이스 / DBAPI가 항상 순수한 “자동 커밋” 모드로 동작하거나, [`PoolEvents.reset()`](events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 핸들러를 사용하여 사용자 정의 재설정 핸들러를 설정한 경우 이 설정이 적절할 수 있습니다.
        - `True` - ‘rollback’과 같으며, 하위 호환성을 위해 있습니다.
        - `False` - None과 같으며, 하위 호환성을 위해 있습니다.

        반환 시 재설정을 더 사용자 정의하려면, 재설정 시 원하는 모든 연결 활동을 수행할 수 있는 [`PoolEvents.reset()`](events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 훅을 사용할 수 있습니다.

        더 보기

        [반환 시 재설정](#pool-reset-on-return)

        [`PoolEvents.reset()`](events.md#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset")
      - **events** – 각각 `(callable, target)` 형식인 2-튜플의 리스트이며, 생성 시 [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")에 전달됩니다. 방언 수준 리스너가 적용되기 전에 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 통해 이벤트 리스너를 할당할 수 있도록 여기에 제공됩니다.
      - **dialect** – DBAPI 연결에 rollback(), close(), commit()을 호출하는 일을 처리할 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")입니다. 생략하면 내장 “스텁” 방언을 사용합니다. 이는 엔진 생성 전략이 처리하므로 [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")을 사용하는 애플리케이션은 이 매개변수를 사용하지 않아야 합니다.
      - **pre_ping** – True이면 풀은 체크아웃할 때 연결이 살아 있는지 테스트하기 위해 연결에 “핑”(보통 “SELECT 1”이지만 방언별로 다릅니다)을 내보냅니다. 살아 있지 않으면 연결은 투명하게 다시 연결되며, 성공하면 그 타임스탬프 이전에 만들어진 다른 모든 풀링된 연결이 무효화됩니다. 연결 끊김 오류를 해석하려면 방언도 전달해야 합니다.

  ***method* [`sqlalchemy.pool.Pool.`](#sqlalchemy.pool.Pool)connect() → [PoolProxiedConnection](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")**
    풀에서 DBAPI 연결을 반환합니다.

    연결은 `close()` 메서드가 호출되면 풀로 반환되도록 계측됩니다.

  ***method* [`sqlalchemy.pool.Pool.`](#sqlalchemy.pool.Pool)dispose() → None**
    이 풀을 폐기합니다.

    이 메서드는 풀에서 유휴 상태인 연결에만 영향을 주므로, 체크아웃된 연결이 열린 채로 남을 가능성이 있습니다.

    더 보기

    [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate")

  ***method* [`sqlalchemy.pool.Pool.`](#sqlalchemy.pool.Pool)recreate() → [Pool](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.Pool.dispose "sqlalchemy.pool.Pool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.Pool.`](#sqlalchemy.pool.Pool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.QueuePool**
  *상속 원본*: [`sqlalchemy.pool.base.Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")

  열린 연결의 수에 제한을 두는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")입니다.

  [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")은 `:memory:` 데이터베이스를 사용하는 SQLite를 제외한 모든 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 사용하는 기본 풀링 구현입니다.

  [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 클래스는 asyncio 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")과 **호환되지 않습니다**. [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")을 사용할 때 다른 종류의 풀을 지정하지 않으면 [`AsyncAdaptedQueuePool`](#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool") 클래스가 자동으로 사용됩니다.

  더 보기

  [`AsyncAdaptedQueuePool`](#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")

  | Member Name | 설명 |
  | --- | --- |
  | [__init__](#sqlalchemy.pool.QueuePool.__init__)() | QueuePool을 생성합니다. |
  | [dispose](#sqlalchemy.pool.QueuePool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.QueuePool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.QueuePool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.QueuePool.`](#sqlalchemy.pool.QueuePool)__init__(*creator: _CreatorFnType | _CreatorWRecFnType*, *pool_size: int = 5*, *max_overflow: int = 10*, *timeout: float = 30.0*, *use_lifo: bool = False*, *kw: Any*)**
    QueuePool을 생성합니다.

    **매개변수:**
      - **creator** – DB-API 연결 객체를 반환하는 호출 가능 함수이며, [`Pool.creator`](#sqlalchemy.pool.Pool.params.creator "sqlalchemy.pool.Pool")와 같습니다.
      - **pool_size** – 유지할 풀의 크기이며 기본값은 5입니다. 이는 풀에 지속적으로 유지할 연결의 최대 수입니다. 풀은 연결 없이 시작하며, 이 수만큼의 연결이 요청되면 그 수의 연결이 유지된다는 점에 유의하세요. `pool_size`를 0으로 설정하면 크기 제한이 없음을 나타냅니다. 풀링을 비활성화하려면 대신 [`NullPool`](#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool")을 사용하세요.
      - **max_overflow** – 풀의 최대 오버플로 크기입니다. 체크아웃된 연결의 수가 pool_size에 설정한 크기에 도달하면 이 제한까지 추가 연결이 반환됩니다. 이러한 추가 연결이 풀로 반환되면 연결이 끊기고 버려집니다. 따라서 풀이 허용하는 동시 연결의 총수는 pool_size + max_overflow이고, 풀이 허용하는 “잠자는” 연결의 총수는 pool_size입니다. max_overflow를 -1로 설정하면 오버플로 제한이 없음을 나타내며, 동시 연결의 총수에 제한을 두지 않습니다. 기본값은 10입니다.
      - **timeout** – 연결을 반환하는 것을 포기하기 전에 기다릴 초입니다. 기본값은 30.0입니다. 부동소수점 수일 수 있지만, 수십 밀리초 단위에서는 신뢰할 수 없을 수 있는 Python 시간 함수의 한계를 받습니다.
      - **use_lifo** –

        연결을 가져올 때 FIFO(선입선출) 대신 LIFO(후입선출)를 사용합니다. LIFO를 사용하면 서버 측 시간 초과 방식으로 사용량이 많지 않은 기간에 사용되는 연결 수를 줄일 수 있습니다. 서버 측 시간 초과를 계획할 때는 오래된 연결을 매끄럽게 처리하도록 재활용 전략이나 사전 핑 전략을 사용하고 있는지 확인하세요.

        더 보기

        [FIFO와 LIFO 사용하기](#pool-use-lifo)

        [연결 끊김 다루기](#pool-disconnects)
      - ****kw** – [`Pool.recycle`](#sqlalchemy.pool.Pool.params.recycle "sqlalchemy.pool.Pool"), [`Pool.echo`](#sqlalchemy.pool.Pool.params.echo "sqlalchemy.pool.Pool"), [`Pool.reset_on_return`](#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 등을 포함한 다른 키워드 인수는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 생성자에 전달됩니다.

  ***method* [`sqlalchemy.pool.QueuePool.`](#sqlalchemy.pool.QueuePool)dispose() → None**
    이 풀을 폐기합니다.

    이 메서드는 풀에서 유휴 상태인 연결에만 영향을 주므로, 체크아웃된 연결이 열린 채로 남을 가능성이 있습니다.

    더 보기

    [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate")

  ***method* [`sqlalchemy.pool.QueuePool.`](#sqlalchemy.pool.QueuePool)recreate() → [QueuePool](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.impl.QueuePool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.QueuePool.dispose "sqlalchemy.pool.QueuePool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.QueuePool.`](#sqlalchemy.pool.QueuePool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.AsyncAdaptedQueuePool**
  *상속 원본*: [`sqlalchemy.pool.impl.QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.impl.QueuePool")

  asyncio와 호환되는 버전의 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")입니다.

  이 풀은 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")에서 생성한 [`AsyncEngine`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 엔진을 사용할 때 기본적으로 사용됩니다. `threading.Lock`을 사용하지 않는, asyncio와 호환되는 큐 구현을 사용합니다.

  그 밖에 [`AsyncAdaptedQueuePool`](#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")의 인수와 동작은 [`QueuePool`](#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")의 것과 동일합니다.

***class* sqlalchemy.pool.SingletonThreadPool**
  *상속 원본*: [`sqlalchemy.pool.base.Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")

  스레드마다 하나의 연결을 유지하는 Pool입니다.

  각 스레드마다 하나의 연결을 유지하며, 연결을 만들어진 스레드가 아닌 다른 스레드로 절대 옮기지 않습니다.

  경고

  [`SingletonThreadPool`](#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")은 `pool_size` 크기 설정을 초과하여 존재하는 임의의 연결에 `.close()`를 호출합니다. 예를 들어 `pool_size`에 나타낸 것보다 많은 고유한 **스레드 식별자**가 사용되는 경우입니다. 이 정리는 비결정적이며, 그 스레드 식별자에 연결된 연결이 현재 사용 중인지를 고려하지 않습니다.

  [`SingletonThreadPool`](#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")은 향후 릴리스에서 개선될 수 있지만, 현재 상태에서는 일반적으로 SQLite `:memory:` 데이터베이스를 사용하는 테스트 시나리오에만 사용하며 운영 환경에서의 사용은 권장하지 않습니다.

  [`SingletonThreadPool`](#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool") 클래스는 asyncio 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")과 **호환되지 않습니다**.

  옵션은 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 옵션과 같으며, 추가로 다음이 있습니다.

  **매개변수:**
    **pool_size** – 한 번에 연결을 유지할 스레드의 수입니다. 기본값은 5입니다.

  메모리 기반 데이터베이스를 사용하면 SQLite 방언은 자동으로 [`SingletonThreadPool`](#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")을 사용합니다. [SQLite](../dialects/sqlite.md#sqlite-toplevel)을 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [connect](#sqlalchemy.pool.SingletonThreadPool.connect)() | 풀에서 DBAPI 연결을 반환합니다. |
  | [dispose](#sqlalchemy.pool.SingletonThreadPool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.SingletonThreadPool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.SingletonThreadPool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.SingletonThreadPool.`](#sqlalchemy.pool.SingletonThreadPool)connect() → [PoolProxiedConnection](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")**
    풀에서 DBAPI 연결을 반환합니다.

    연결은 `close()` 메서드가 호출되면 풀로 반환되도록 계측됩니다.

  ***method* [`sqlalchemy.pool.SingletonThreadPool.`](#sqlalchemy.pool.SingletonThreadPool)dispose() → None**
    이 풀을 폐기합니다.

  ***method* [`sqlalchemy.pool.SingletonThreadPool.`](#sqlalchemy.pool.SingletonThreadPool)recreate() → [SingletonThreadPool](#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.impl.SingletonThreadPool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.SingletonThreadPool.dispose "sqlalchemy.pool.SingletonThreadPool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.SingletonThreadPool.`](#sqlalchemy.pool.SingletonThreadPool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.AssertionPool**
  *상속 원본*: [`sqlalchemy.pool.base.Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")

  언제든 최대 하나의 체크아웃된 연결만 허용하는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")입니다.

  한 번에 둘 이상의 연결이 체크아웃되면 예외를 일으킵니다. 원하는 것보다 많은 연결을 사용하는 코드를 디버깅하는 데 유용합니다.

  [`AssertionPool`](#sqlalchemy.pool.AssertionPool "sqlalchemy.pool.AssertionPool") 클래스는 asyncio 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")과 **호환됩니다**.

  | Member Name | 설명 |
  | --- | --- |
  | [dispose](#sqlalchemy.pool.AssertionPool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.AssertionPool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.AssertionPool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.AssertionPool.`](#sqlalchemy.pool.AssertionPool)dispose() → None**
    이 풀을 폐기합니다.

    이 메서드는 풀에서 유휴 상태인 연결에만 영향을 주므로, 체크아웃된 연결이 열린 채로 남을 가능성이 있습니다.

    더 보기

    [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate")

  ***method* [`sqlalchemy.pool.AssertionPool.`](#sqlalchemy.pool.AssertionPool)recreate() → [AssertionPool](#sqlalchemy.pool.AssertionPool "sqlalchemy.pool.impl.AssertionPool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.AssertionPool.dispose "sqlalchemy.pool.AssertionPool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.AssertionPool.`](#sqlalchemy.pool.AssertionPool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.NullPool**
  *상속 원본*: [`sqlalchemy.pool.base.Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")

  연결을 풀링하지 않는 Pool입니다.

  대신 연결을 열고 닫을 때마다 말 그대로 기반 DB-API 연결을 열고 닫습니다.

  연결을 지속적으로 유지하지 않으므로, `recycle`과 연결 무효화 같은 재연결 관련 기능은 이 Pool 구현에서 지원되지 않습니다.

  [`NullPool`](#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 클래스는 asyncio 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")과 **호환됩니다**.

  | Member Name | 설명 |
  | --- | --- |
  | [dispose](#sqlalchemy.pool.NullPool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.NullPool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.NullPool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.NullPool.`](#sqlalchemy.pool.NullPool)dispose() → None**
    이 풀을 폐기합니다.

    이 메서드는 풀에서 유휴 상태인 연결에만 영향을 주므로, 체크아웃된 연결이 열린 채로 남을 가능성이 있습니다.

    더 보기

    [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate")

  ***method* [`sqlalchemy.pool.NullPool.`](#sqlalchemy.pool.NullPool)recreate() → [NullPool](#sqlalchemy.pool.NullPool "sqlalchemy.pool.impl.NullPool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.NullPool.dispose "sqlalchemy.pool.NullPool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.NullPool.`](#sqlalchemy.pool.NullPool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.StaticPool**
  *상속 원본*: [`sqlalchemy.pool.base.Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.base.Pool")

  모든 요청에 사용하는 정확히 하나의 연결로 이루어진 Pool입니다.

  `recycle`과 연결 무효화(자동 재연결을 지원하는 데도 사용됩니다) 같은 재연결 관련 기능은 현재 부분적으로만 지원되며 좋은 결과를 내지 못할 수 있습니다.

  [`StaticPool`](#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool") 클래스는 asyncio 및 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")과 **호환됩니다**.

  | Member Name | 설명 |
  | --- | --- |
  | [dispose](#sqlalchemy.pool.StaticPool.dispose)() | 이 풀을 폐기합니다. |
  | [recreate](#sqlalchemy.pool.StaticPool.recreate)() | 이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다. |
  | [status](#sqlalchemy.pool.StaticPool.status)() | 이 풀의 상태에 관한 간단한 설명을 반환합니다. |

  ***method* [`sqlalchemy.pool.StaticPool.`](#sqlalchemy.pool.StaticPool)dispose() → None**
    이 풀을 폐기합니다.

    이 메서드는 풀에서 유휴 상태인 연결에만 영향을 주므로, 체크아웃된 연결이 열린 채로 남을 가능성이 있습니다.

    더 보기

    [`Pool.recreate()`](#sqlalchemy.pool.Pool.recreate "sqlalchemy.pool.Pool.recreate")

  ***method* [`sqlalchemy.pool.StaticPool.`](#sqlalchemy.pool.StaticPool)recreate() → [StaticPool](#sqlalchemy.pool.StaticPool "sqlalchemy.pool.impl.StaticPool")**
    이 풀과 같은 클래스이며 동일한 생성 인수로 구성된 새 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 반환합니다.

    이 메서드는 전체 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")을 닫고 그 자리에 새 풀을 만들기 위해 [`dispose()`](#sqlalchemy.pool.StaticPool.dispose "sqlalchemy.pool.StaticPool.dispose")와 함께 사용합니다.

  ***method* [`sqlalchemy.pool.StaticPool.`](#sqlalchemy.pool.StaticPool)status() → str**
    이 풀의 상태에 관한 간단한 설명을 반환합니다.

***class* sqlalchemy.pool.ManagesConnection**
  두 연결 관리 인터페이스 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")과 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")의 공통 기반입니다.

  이 두 객체는 보통 [`PoolEvents`](events.md#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")에 문서화된 연결 풀 이벤트 훅을 통해 공개 API에 노출됩니다.

  버전 2.0에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [dbapi_connection](#sqlalchemy.pool.ManagesConnection.dbapi_connection) | 추적 중인 실제 DBAPI 연결에 대한 참조입니다. |
  | [driver_connection](#sqlalchemy.pool.ManagesConnection.driver_connection) | Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다. |
  | [info](#sqlalchemy.pool.ManagesConnection.info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다. |
  | [invalidate](#sqlalchemy.pool.ManagesConnection.invalidate)() | 관리되는 연결을 무효화된 것으로 표시합니다. |
  | [record_info](#sqlalchemy.pool.ManagesConnection.record_info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다. |

  ***attribute* [`sqlalchemy.pool.ManagesConnection.`](#sqlalchemy.pool.ManagesConnection)dbapi_connection*: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None***
    추적 중인 실제 DBAPI 연결에 대한 참조입니다.

    이는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 객체이며, 전통적인 동기 스타일 방언에서는 사용 중인 서드파티 DBAPI 구현이 제공합니다. asyncio 방언에서는 보통 SQLAlchemy 방언 자체가 제공하는 어댑터 객체가 구현이며, 기반 asyncio 객체는 [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection") 어트리뷰트로 사용할 수 있습니다.

    DBAPI 연결에 대한 SQLAlchemy의 인터페이스는 [`DBAPIConnection`](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") 프로토콜 객체를 바탕으로 합니다.

    더 보기

    [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***attribute* [`sqlalchemy.pool.ManagesConnection.`](#sqlalchemy.pool.ManagesConnection)driver_connection*: Any | None***
    Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다.

    전통적인 [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 구현에서 이 객체는 [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")의 객체와 같은 객체입니다. asyncio 데이터베이스 드라이버에서는 표준 pep-249 메서드가 없는 `asyncpg.Connection` 객체처럼, 그 드라이버가 사용하는 궁극적인 “연결” 객체입니다.

    버전 1.4.24에 추가.

    더 보기

    [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***attribute* [`sqlalchemy.pool.ManagesConnection.`](#sqlalchemy.pool.ManagesConnection)info**
    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다.

    이 딕셔너리의 데이터는 풀 체크인과 체크아웃을 거치는 것을 포함하여 DBAPI 연결 자체의 수명 동안 지속됩니다. 연결이 무효화되고 새 연결로 교체되면 이 딕셔너리는 지워집니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 그 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")에 국한된 딕셔너리를 반환합니다. 따라서 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 어트리뷰트는 항상 Python 딕셔너리를 제공합니다.

    더 보기

    [`ManagesConnection.record_info`](#sqlalchemy.pool.ManagesConnection.record_info "sqlalchemy.pool.ManagesConnection.record_info")

  ***method* [`sqlalchemy.pool.ManagesConnection.`](#sqlalchemy.pool.ManagesConnection)invalidate(*e: BaseException | None = None*, *soft: bool = False*) → None**
    관리되는 연결을 무효화된 것으로 표시합니다.

    **매개변수:**
      - **e** – 무효화의 이유를 나타내는 예외 객체입니다.
      - **soft** – True이면 연결을 닫지 않습니다. 대신 이 연결은 다음에 체크아웃될 때 재활용됩니다.

    더 보기

    [무효화에 관한 추가 설명](#pool-connection-invalidation)

  ***attribute* [`sqlalchemy.pool.ManagesConnection.`](#sqlalchemy.pool.ManagesConnection)record_info**
    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다.

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 달리, 이 딕셔너리의 수명은 이를 소유하는 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")의 수명과 같습니다. 따라서 이 딕셔너리는 연결 풀의 특정 항목에 대해 재연결과 연결 무효화를 거치면서도 지속됩니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 None을 반환합니다. 절대 None이 아닌 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 대조됩니다.

    더 보기

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info")

***class* sqlalchemy.pool.ConnectionPoolEntry**
  *상속 원본*: [`sqlalchemy.pool.base.ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")

  [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 인스턴스를 대신하여 개별 데이터베이스 연결을 유지하는 객체의 인터페이스입니다.

  [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry") 객체는 풀을 위해 특정 연결을 장기간 유지하는 것을 나타냅니다. 여기에는 그 연결을 새 연결로 교체하기 위해 만료시키거나 무효화하는 것이 포함되며, 새 연결은 같은 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry") 인스턴스가 계속 유지합니다. 단기적인 체크아웃별 연결 관리자인 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")과 비교하여, 이 객체는 연결 풀 안의 특정 “슬롯”의 수명 동안 지속됩니다.

  [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry") 객체는 주로 [`PoolEvents.connect()`](events.md#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect")와 [`PoolEvents.checkout()`](events.md#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout") 같은 연결 풀 이벤트 훅에 전달될 때 공개 API 코드에 보입니다.

  버전 2.0에 추가: [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")는 [`_ConnectionRecord`](#sqlalchemy.pool._ConnectionRecord "sqlalchemy.pool._ConnectionRecord") 내부 클래스의 공개 인터페이스를 제공합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.pool.ConnectionPoolEntry.close)() | 이 연결 풀 항목이 관리하는 DBAPI 연결을 닫습니다. |
  | [dbapi_connection](#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection) | 추적 중인 실제 DBAPI 연결에 대한 참조입니다. |
  | [driver_connection](#sqlalchemy.pool.ConnectionPoolEntry.driver_connection) | Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다. |
  | [in_use](#sqlalchemy.pool.ConnectionPoolEntry.in_use) | 연결이 현재 체크아웃되어 있으면 True를 반환합니다. |
  | [info](#sqlalchemy.pool.ConnectionPoolEntry.info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다. |
  | [invalidate](#sqlalchemy.pool.ConnectionPoolEntry.invalidate)() | 관리되는 연결을 무효화된 것으로 표시합니다. |
  | [record_info](#sqlalchemy.pool.ConnectionPoolEntry.record_info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다. |

  ***method* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)close() → None**
    이 연결 풀 항목이 관리하는 DBAPI 연결을 닫습니다.

  ***attribute* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)dbapi_connection*: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None***
    추적 중인 실제 DBAPI 연결에 대한 참조입니다.

    이는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 객체이며, 전통적인 동기 스타일 방언에서는 사용 중인 서드파티 DBAPI 구현이 제공합니다. asyncio 방언에서는 보통 SQLAlchemy 방언 자체가 제공하는 어댑터 객체가 구현이며, 기반 asyncio 객체는 [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection") 어트리뷰트로 사용할 수 있습니다.

    DBAPI 연결에 대한 SQLAlchemy의 인터페이스는 [`DBAPIConnection`](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") 프로토콜 객체를 바탕으로 합니다.

    더 보기

    [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***attribute* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)driver_connection*: Any | None***
    Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다.

    전통적인 [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 구현에서 이 객체는 [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")의 객체와 같은 객체입니다. asyncio 데이터베이스 드라이버에서는 표준 pep-249 메서드가 없는 `asyncpg.Connection` 객체처럼, 그 드라이버가 사용하는 궁극적인 “연결” 객체입니다.

    버전 1.4.24에 추가.

    더 보기

    [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***attribute* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)in_use**
    연결이 현재 체크아웃되어 있으면 True를 반환합니다.

  ***attribute* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)info**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.info` *어트리뷰트에서 상속됨*

    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다.

    이 딕셔너리의 데이터는 풀 체크인과 체크아웃을 거치는 것을 포함하여 DBAPI 연결 자체의 수명 동안 지속됩니다. 연결이 무효화되고 새 연결로 교체되면 이 딕셔너리는 지워집니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 그 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")에 국한된 딕셔너리를 반환합니다. 따라서 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 어트리뷰트는 항상 Python 딕셔너리를 제공합니다.

    더 보기

    [`ManagesConnection.record_info`](#sqlalchemy.pool.ManagesConnection.record_info "sqlalchemy.pool.ManagesConnection.record_info")

  ***method* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)invalidate(*e: BaseException | None = None*, *soft: bool = False*) → None**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.invalidate()` *메서드에서 상속됨*

    관리되는 연결을 무효화된 것으로 표시합니다.

    **매개변수:**
      - **e** – 무효화의 이유를 나타내는 예외 객체입니다.
      - **soft** – True이면 연결을 닫지 않습니다. 대신 이 연결은 다음에 체크아웃될 때 재활용됩니다.

    더 보기

    [무효화에 관한 추가 설명](#pool-connection-invalidation)

  ***attribute* [`sqlalchemy.pool.ConnectionPoolEntry.`](#sqlalchemy.pool.ConnectionPoolEntry)record_info**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.record_info` *어트리뷰트에서 상속됨*

    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다.

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 달리, 이 딕셔너리의 수명은 이를 소유하는 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")의 수명과 같습니다. 따라서 이 딕셔너리는 연결 풀의 특정 항목에 대해 재연결과 연결 무효화를 거치면서도 지속됩니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 None을 반환합니다. 절대 None이 아닌 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 대조됩니다.

    더 보기

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info")

***class* sqlalchemy.pool.PoolProxiedConnection**
  *상속 원본*: [`sqlalchemy.pool.base.ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")

  [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현에 고유한 추가 메서드를 포함하는, [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 연결에 대한 연결과 비슷한 어댑터입니다.

  [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")은 내부 [`_ConnectionFairy`](#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy") 구현 객체의 공개 인터페이스입니다. [`_ConnectionFairy`](#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy")에 익숙한 사용자는 이 객체를 동등한 것으로 간주할 수 있습니다.

  버전 2.0에 추가: [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")은 [`_ConnectionFairy`](#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy") 내부 클래스의 공개 인터페이스를 제공합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [close](#sqlalchemy.pool.PoolProxiedConnection.close)() | 이 연결을 풀로 해제합니다. |
  | [dbapi_connection](#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection) | 추적 중인 실제 DBAPI 연결에 대한 참조입니다. |
  | [detach](#sqlalchemy.pool.PoolProxiedConnection.detach)() | 이 연결을 Pool에서 분리합니다. |
  | [driver_connection](#sqlalchemy.pool.PoolProxiedConnection.driver_connection) | Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다. |
  | [info](#sqlalchemy.pool.PoolProxiedConnection.info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다. |
  | [invalidate](#sqlalchemy.pool.PoolProxiedConnection.invalidate)() | 관리되는 연결을 무효화된 것으로 표시합니다. |
  | [is_detached](#sqlalchemy.pool.PoolProxiedConnection.is_detached) | 이 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")이 풀에서 분리되어 있으면 True를 반환합니다. |
  | [is_valid](#sqlalchemy.pool.PoolProxiedConnection.is_valid) | 이 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")이 여전히 활성 DBAPI 연결을 참조하면 True를 반환합니다. |
  | [record_info](#sqlalchemy.pool.PoolProxiedConnection.record_info) | 이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다. |

  ***method* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)close() → None**
    이 연결을 풀로 해제합니다.

    [`PoolProxiedConnection.close()`](#sqlalchemy.pool.PoolProxiedConnection.close "sqlalchemy.pool.PoolProxiedConnection.close") 메서드는 [**PEP 249**](https://peps.python.org/pep-0249/) `.close()` 메서드를 가리며, 대신 프록시된 연결을 연결 풀로 [해제하도록](../glossary.md#term-release) 동작을 바꿉니다.

    풀로 해제될 때 연결이 Python 프로세스 안에서 “열린” 채 풀링되어 있는지, 아니면 실제로 닫혀 Python 프로세스에서 제거되는지는, 사용 중인 풀 구현과 그 구성 및 현재 상태에 따라 결정됩니다.

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)dbapi_connection*: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None***
    추적 중인 실제 DBAPI 연결에 대한 참조입니다.

    이는 [**PEP 249**](https://peps.python.org/pep-0249/)를 준수하는 객체이며, 전통적인 동기 스타일 방언에서는 사용 중인 서드파티 DBAPI 구현이 제공합니다. asyncio 방언에서는 보통 SQLAlchemy 방언 자체가 제공하는 어댑터 객체가 구현이며, 기반 asyncio 객체는 [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection") 어트리뷰트로 사용할 수 있습니다.

    DBAPI 연결에 대한 SQLAlchemy의 인터페이스는 [`DBAPIConnection`](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") 프로토콜 객체를 바탕으로 합니다.

    더 보기

    [`ManagesConnection.driver_connection`](#sqlalchemy.pool.ManagesConnection.driver_connection "sqlalchemy.pool.ManagesConnection.driver_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***method* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)detach() → None**
    이 연결을 Pool에서 분리합니다.

    이는 연결이 닫힐 때 더 이상 풀로 반환되지 않고 말 그대로 닫힌다는 뜻입니다. 연관된 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")는 이 DBAPI 연결과의 연관이 해제됩니다.

    분리된 연결은 풀이 알고 제어하는 범위에서 제거되므로, 분리 후에는 Pool 구현이 부과하는 전체 연결 제한이 위반될 수 있다는 점에 유의하세요.

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)driver_connection*: Any | None***
    Python DBAPI나 데이터베이스 드라이버가 사용하는 “드라이버 수준” 연결 객체입니다.

    전통적인 [**PEP 249**](https://peps.python.org/pep-0249/) DBAPI 구현에서 이 객체는 [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")의 객체와 같은 객체입니다. asyncio 데이터베이스 드라이버에서는 표준 pep-249 메서드가 없는 `asyncpg.Connection` 객체처럼, 그 드라이버가 사용하는 궁극적인 “연결” 객체입니다.

    버전 1.4.24에 추가.

    더 보기

    [`ManagesConnection.dbapi_connection`](#sqlalchemy.pool.ManagesConnection.dbapi_connection "sqlalchemy.pool.ManagesConnection.dbapi_connection")

    [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](../faq/connections.md#faq-dbapi-connection)

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)info**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.info` *어트리뷰트에서 상속됨*

    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection") 인스턴스가 참조하는 기반 DBAPI 연결과 연관된 정보 딕셔너리이며, 사용자 정의 데이터를 연결과 연관시킬 수 있게 합니다.

    이 딕셔너리의 데이터는 풀 체크인과 체크아웃을 거치는 것을 포함하여 DBAPI 연결 자체의 수명 동안 지속됩니다. 연결이 무효화되고 새 연결로 교체되면 이 딕셔너리는 지워집니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 그 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")에 국한된 딕셔너리를 반환합니다. 따라서 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 어트리뷰트는 항상 Python 딕셔너리를 제공합니다.

    더 보기

    [`ManagesConnection.record_info`](#sqlalchemy.pool.ManagesConnection.record_info "sqlalchemy.pool.ManagesConnection.record_info")

  ***method* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)invalidate(*e: BaseException | None = None*, *soft: bool = False*) → None**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.invalidate()` *메서드에서 상속됨*

    관리되는 연결을 무효화된 것으로 표시합니다.

    **매개변수:**
      - **e** – 무효화의 이유를 나타내는 예외 객체입니다.
      - **soft** – True이면 연결을 닫지 않습니다. 대신 이 연결은 다음에 체크아웃될 때 재활용됩니다.

    더 보기

    [무효화에 관한 추가 설명](#pool-connection-invalidation)

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)is_detached**
    이 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")이 풀에서 분리되어 있으면 True를 반환합니다.

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)is_valid**
    이 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")이 여전히 활성 DBAPI 연결을 참조하면 True를 반환합니다.

  ***attribute* [`sqlalchemy.pool.PoolProxiedConnection.`](#sqlalchemy.pool.PoolProxiedConnection)record_info**
    [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.base.ManagesConnection")*의* `ManagesConnection.record_info` *어트리뷰트에서 상속됨*

    이 [`ManagesConnection`](#sqlalchemy.pool.ManagesConnection "sqlalchemy.pool.ManagesConnection")과 연관된 지속적인 정보 딕셔너리입니다.

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 달리, 이 딕셔너리의 수명은 이를 소유하는 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")의 수명과 같습니다. 따라서 이 딕셔너리는 연결 풀의 특정 항목에 대해 재연결과 연결 무효화를 거치면서도 지속됩니다.

    분리된 경우처럼 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")와 연관되지 않은 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 인스턴스의 경우, 이 어트리뷰트는 None을 반환합니다. 절대 None이 아닌 [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info") 딕셔너리와 대조됩니다.

    더 보기

    [`ManagesConnection.info`](#sqlalchemy.pool.ManagesConnection.info "sqlalchemy.pool.ManagesConnection.info")

***class* sqlalchemy.pool._ConnectionFairy**
  *상속 원본*: [`sqlalchemy.pool.base.PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.base.PoolProxiedConnection")

  DBAPI 연결을 프록시하고 참조 해제 시 반환을 지원합니다.

  이는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현이 그 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 전달하는 DBAPI 연결에 문맥 관리를 제공하기 위해 사용하는 내부 객체입니다. 이 클래스의 공개 인터페이스는 [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 클래스에서 설명합니다. 공개 API의 자세한 내용은 그 클래스를 참고하세요.

  “fairy”(요정)라는 이름은 [`_ConnectionFairy`](#sqlalchemy.pool._ConnectionFairy "sqlalchemy.pool._ConnectionFairy") 객체의 수명이 풀에서 체크아웃된 특정 DBAPI 연결의 기간 동안만 지속되는 일시적인 것이고, 게다가 투명한 프록시로서 대부분 보이지 않는다는 사실에서 영감을 받았습니다.

  더 보기

  [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")

  [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")

***class* sqlalchemy.pool._ConnectionRecord**
  *상속 원본*: [`sqlalchemy.pool.base.ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.base.ConnectionPoolEntry")

  풀링된 연결을 참조하는 연결 풀 안의 위치를 유지합니다.

  이는 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 구현이 그 [`Pool`](#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")이 유지하는 DBAPI 연결에 문맥 관리를 제공하기 위해 사용하는 내부 객체입니다. 이 클래스의 공개 인터페이스는 [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry") 클래스에서 설명합니다. 공개 API의 자세한 내용은 그 클래스를 참고하세요.

  더 보기

  [`ConnectionPoolEntry`](#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")

  [`PoolProxiedConnection`](#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")
