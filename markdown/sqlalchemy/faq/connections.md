<!-- 원문: https://docs.sqlalchemy.org/en/21/faq/connections.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 연결 / 엔진

- [로깅은 어떻게 구성하나요?](#how-do-i-configure-logging)
- [데이터베이스 연결은 어떻게 풀링하나요? 내 연결은 풀링되고 있나요?](#how-do-i-pool-database-connections-are-my-connections-pooled)
- [데이터베이스 API에 사용자 정의 연결 인수를 전달하려면 어떻게 하나요?](#how-do-i-pass-custom-connect-arguments-to-my-database-api)
- [“MySQL Server has gone away”](#mysql-server-has-gone-away)
- [“Commands out of sync; you can’t run this command now” / “This result object does not return rows. It has been closed automatically”](#commands-out-of-sync-you-can-t-run-this-command-now-this-result-object-does-not-return-rows-it-has-been-closed-automatically)
- [문 실행을 자동으로 “재시도”하려면 어떻게 하나요?](#how-do-i-retry-a-statement-execution-automatically)

  - [DBAPI 자동 커밋을 사용하면 읽기 전용 버전의 투명한 재연결이 가능합니다](#using-dbapi-autocommit-allows-for-a-readonly-version-of-transparent-reconnect)
- [SQLAlchemy는 왜 그렇게 많은 ROLLBACK을 실행하나요?](#why-does-sqlalchemy-issue-so-many-rollbacks)

  - [MyISAM을 사용하고 있는데, 이를 어떻게 끄나요?](#i-m-on-myisam-how-do-i-turn-it-off)
  - [SQL Server를 사용하고 있는데, 이러한 ROLLBACK을 COMMIT으로 바꾸려면 어떻게 하나요?](#i-m-on-sql-server-how-do-i-turn-those-rollbacks-into-commits)
- [SQLite 데이터베이스에 여러 연결을 사용하고 있는데(보통 트랜잭션 작업을 테스트하기 위해), 테스트 프로그램이 동작하지 않습니다!](#i-am-using-multiple-connections-with-a-sqlite-database-typically-to-test-transaction-operation-and-my-test-program-is-not-working)
- [엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?](#how-do-i-get-at-the-raw-dbapi-connection-when-using-an-engine)

  - [asyncio 드라이버의 기반 연결에 접근하기](#accessing-the-underlying-connection-for-an-asyncio-driver)
- [Python 멀티프로세싱이나 os.fork()와 함께 엔진 / 연결 / 세션을 사용하려면 어떻게 하나요?](#how-do-i-use-engines-connections-sessions-with-python-multiprocessing-or-os-fork)

## 로깅은 어떻게 구성하나요?

[로깅 구성하기](../core/engines.md#dbengine-logging)을 참고하세요.

## 데이터베이스 연결은 어떻게 풀링하나요? 내 연결은 풀링되고 있나요?

SQLAlchemy는 대부분의 경우 애플리케이션 수준의 연결 풀링을 자동으로 수행합니다. 포함된 모든 방언에서(“메모리” 데이터베이스를 사용하는 SQLite는 제외) [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체는 연결의 원천으로 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")을 참조합니다.

자세한 내용은 [엔진 구성](../core/engines.md#engines-toplevel)과 [연결 풀링](../core/pooling.md#pooling-toplevel)을 참고하세요.

## 데이터베이스 API에 사용자 정의 연결 인수를 전달하려면 어떻게 하나요?

[`create_engine()`](../core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 호출은 `connect_args` 키워드 인수로 추가 인수를 직접 받습니다:

```python
e = create_engine(
    "mysql+mysqldb://scott:tiger@localhost/test", connect_args={"encoding": "utf8"}
)
```

또는 기본적인 문자열 인수와 정수 인수는 보통 URL의 쿼리 문자열에 지정할 수 있습니다:

```python
e = create_engine("mysql+mysqldb://scott:tiger@localhost/test?encoding=utf8")
```

더 보기

[사용자 정의 DBAPI connect() 인수 / 연결 시 루틴](../core/engines.md#custom-dbapi-args)

## “MySQL Server has gone away”

이 오류의 주된 원인은 MySQL 연결이 시간 초과되어 서버가 연결을 닫은 것입니다. MySQL 서버는 일정 시간 동안 유휴 상태였던 연결을 닫으며, 그 시간의 기본값은 8시간입니다. 이에 대응하기 위한 직접적인 설정은 [`create_engine.pool_recycle`](../core/engines.md#sqlalchemy.create_engine.params.pool_recycle "sqlalchemy.create_engine") 설정을 사용하는 것입니다. 이는 설정한 초보다 오래된 연결을 다음에 체크아웃할 때 버리고 새 연결로 교체하도록 합니다.

데이터베이스 재시작과 네트워크 문제로 인한 다른 일시적 연결 끊김에 대응하는 더 일반적인 경우에는, 더 일반화된 연결 끊김 감지 기법에 반응하여 풀에 있는 연결을 재활용할 수 있습니다. [연결 끊김 다루기](../core/pooling.md#pool-disconnects) 섹션에서는 “비관적” 기법(예: 사전 핑)과 “낙관적” 기법(예: 점진적 복구) 모두에 관한 배경 설명을 제공합니다. 최신 SQLAlchemy는 “비관적” 방식을 선호하는 편입니다.

더 보기

[연결 끊김 다루기](../core/pooling.md#pool-disconnects)

## “Commands out of sync; you can’t run this command now” / “This result object does not return rows. It has been closed automatically”

MySQL 드라이버에는 서버에 대한 연결의 상태가 유효하지 않게 되는 꽤 넓은 부류의 실패 양상이 있습니다. 일반적으로 연결을 다시 사용할 때 이 두 오류 메시지 중 하나가 발생합니다. 그 이유는 서버의 상태가 클라이언트 라이브러리가 예상하지 않는 상태로 바뀌어, 클라이언트 라이브러리가 연결에 새 문을 내보낼 때 서버가 예상대로 응답하지 않기 때문입니다.

SQLAlchemy에서는 데이터베이스 연결이 풀링되므로 연결에서 메시지의 동기화가 어긋나는 문제가 더 중요해집니다. 작업이 실패했을 때 연결 자체가 사용할 수 없는 상태인데 연결 풀로 돌아가면, 다시 체크아웃될 때 오작동하기 때문입니다. 이 문제의 완화책은 이런 실패 양상이 발생하면 연결을 **무효화**하여 MySQL에 대한 기반 데이터베이스 연결을 버리는 것입니다. 이 무효화는 알려진 많은 실패 양상에 대해 자동으로 일어나며, [`Connection.invalidate()`](../core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 메서드로 명시적으로 호출할 수도 있습니다.

이 범주에는 두 번째 부류의 실패 양상도 있습니다. `with session.begin_nested():` 같은 컨텍스트 관리자가 오류 발생 시 트랜잭션을 “롤백”하려고 하지만, 연결의 일부 실패 양상에서는 롤백 자체(RELEASE SAVEPOINT 작업일 수도 있습니다)도 실패하여 오해를 일으키는 스택 추적을 만드는 경우입니다.

원래 이 오류의 원인은 꽤 단순했습니다. 다중 스레드 프로그램이 둘 이상의 스레드에서 하나의 연결에 명령을 호출하고 있다는 뜻이었습니다. 이는 사용되는 거의 유일한 드라이버였던 원래의 네이티브 C 드라이버 “MySQLdb”에 해당했습니다. 그러나 PyMySQL과 MySQL-connector-Python 같은 순수 Python 드라이버가 도입되고, gevent/eventlet, 멀티프로세싱(종종 Celery와 함께) 등의 도구 사용이 늘어나면서, 이 문제를 일으키는 것으로 알려진 일련의 요인이 생겼습니다. 그중 일부는 SQLAlchemy 버전을 거치며 개선되었지만 피할 수 없는 것도 있습니다.

- **스레드 사이에서 연결 공유** - 이런 종류의 오류가 발생한 원래 이유입니다. 프로그램이 같은 연결을 둘 이상의 스레드에서 동시에 사용하여 여러 메시지 집합이 연결에서 뒤섞이고, 서버 측 세션이 클라이언트가 더 이상 해석하는 방법을 알지 못하는 상태가 됩니다. 그러나 오늘날에는 보통 다른 원인일 가능성이 더 큽니다.
- **프로세스 사이에서 연결의 파일 핸들 공유** - 보통 프로그램이 `os.fork()`를 사용하여 새 프로세스를 생성하고, 부모 프로세스에 있는 TCP 연결이 하나 이상의 자식 프로세스에 공유될 때 발생합니다. 이제 여러 프로세스가 본질적으로 같은 파일 핸들에 메시지를 내보내므로, 서버는 뒤섞인 메시지를 받고 연결의 상태가 깨집니다.

  이 시나리오는 프로그램이 Python의 “multiprocessing” 모듈을 사용하면서 부모 프로세스에서 만든 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 사용하면 매우 쉽게 발생할 수 있습니다. Celery 같은 도구를 사용할 때는 “multiprocessing”을 사용하는 것이 일반적입니다. 올바른 방식은 자식 프로세스가 처음 시작할 때 부모 프로세스에서 내려온 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 모두 버리고 새 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 만들거나, 부모 프로세스에서 상속받은 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 [`Engine.dispose()`](../core/connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose")를 호출하여 내부 연결 풀을 폐기하는 것입니다.
- **종료를 동반한 Greenlet 몽키 패치** - Python 네트워킹 API를 몽키 패치하는 gevent나 eventlet 같은 라이브러리를 사용하면, PyMySQL 같은 라이브러리는 이 모델에 맞추어 명시적으로 개발되지 않았는데도 비동기 작동 모드로 동작하게 됩니다. 흔한 문제는 종종 애플리케이션의 시간 초과 로직 때문에 그린스레드가 중단되는 것입니다. 그 결과 `GreenletExit` 예외가 발생하고, 순수 Python MySQL 드라이버는 서버에서 응답을 받고 있었거나 연결의 상태를 재설정하려고 준비하던 작업에서 중단됩니다. 예외가 그 모든 작업을 도중에 끊으면 클라이언트와 서버 사이의 대화는 이제 동기화가 어긋나며, 이후 연결의 사용이 실패할 수 있습니다. SQLAlchemy는 버전 1.1.0부터 이에 대비하는 방법을 알고 있습니다. 데이터베이스 작업이 `GreenletExit`와, `Exception`의 서브클래스가 아니면서 Python `BaseException`의 서브클래스인 다른 모든 것을 포함하는 이른바 “종료 예외”로 중단되면 연결을 무효화합니다.
- **롤백 / SAVEPOINT 해제의 실패** - 일부 부류의 오류는 트랜잭션의 문맥 안에서, 그리고 “SAVEPOINT” 블록 안에서 작업할 때 연결을 사용할 수 없게 만듭니다. 이런 경우 연결의 실패로 인해 모든 SAVEPOINT가 더 이상 존재하지 않게 되지만, SQLAlchemy나 애플리케이션이 이 세이브포인트를 “롤백”하려고 하면 “RELEASE SAVEPOINT” 작업이 보통 “savepoint does not exist” 같은 메시지와 함께 실패합니다. 이 경우 Python 3에서는 연쇄된 예외가 출력되어 오류의 궁극적인 “원인”도 표시됩니다. Python 2에는 “연쇄된” 예외가 없지만, 최근 버전의 SQLAlchemy는 ROLLBACK의 실패인 직접적인 오류를 계속 일으키면서도 원래의 실패 원인을 보여 주는 경고를 내보내려고 합니다.

## 문 실행을 자동으로 “재시도”하려면 어떻게 하나요?

문서 섹션 [연결 끊김 다루기](../core/pooling.md#pool-disconnects)에서는 특정 연결이 마지막으로 체크아웃된 이후 연결이 끊긴 풀링된 연결에 사용할 수 있는 전략을 설명합니다. 이와 관련한 가장 최신 기능은 [`create_engine.pre_ping`](../core/engines.md#sqlalchemy.create_engine.params.pre_ping "sqlalchemy.create_engine") 매개변수입니다. 이는 데이터베이스 연결을 풀에서 가져올 때 “핑”을 내보내고, 현재 연결이 끊겨 있으면 다시 연결하게 합니다.

이 “핑”은 연결이 실제로 작업에 사용되기 **전에만** 내보낸다는 점에 유의해야 합니다. 연결이 호출자에게 전달되면, Python [DBAPI](../glossary.md#term-DBAPI) 명세에 따라 이제 **autobegin** 작업의 대상이 됩니다. 즉 처음 사용할 때 자동으로 새 트랜잭션을 BEGIN하며, 이 트랜잭션은 DBAPI 수준의 `connection.commit()` 메서드나 `connection.rollback()` 메서드가 호출될 때까지 이후의 문에 대해 계속 유효합니다.

SQLAlchemy의 최신 사용법에서는 [DBAPI 자동 커밋 모드](../core/connections.md#dbapi-autocommit)가 활성화되지 않았다고 가정할 때(이에 관해서는 다음 섹션에서 더 설명합니다) 일련의 SQL 문이 항상 이 트랜잭션 상태 안에서 호출됩니다. 즉 어떤 문도 하나씩 자동으로 커밋되지 않으며, 작업이 실패하면 현재 트랜잭션 안의 모든 문의 효과를 잃습니다.

이것이 문의 “재시도”라는 개념에 주는 의미는, 기본적인 경우 연결이 끊어지면 **트랜잭션 전체를 잃는다**는 것입니다. 데이터를 이미 잃었으므로 데이터베이스가 “다시 연결하고 재시도하여” 중단한 지점부터 계속할 수 있는 유용한 방법은 없습니다. 이런 이유로 SQLAlchemy에는 사용 중에 데이터베이스 연결이 끊긴 경우에 대해 트랜잭션 도중에 동작하는 투명한 “재연결” 기능이 없습니다. 작업 도중의 연결 끊김을 다루는 표준적인 방식은 **트랜잭션의 시작부터 작업 전체를 재시도하는** 것입니다. 이를 위해 특정 함수가 성공할 때까지 여러 번 “재시도”하는 사용자 정의 Python 데코레이터를 사용하는 경우가 많습니다. 또는 트랜잭션이 끊어져 작업이 실패하는 것을 견딜 수 있는 방식으로 애플리케이션을 설계합니다.

트랜잭션 안에서 진행된 모든 문을 추적한 다음 새 트랜잭션에서 모두 다시 실행하여 “재시도” 작업에 가깝게 하는 확장이라는 개념도 있습니다. SQLAlchemy의 [이벤트 시스템](../core/events.md#core-event-toplevel)으로 이런 시스템을 구성할 수는 있지만, 이 방식 역시 일반적으로 유용하지 않습니다. 트랜잭션이 끝나면 새 트랜잭션에서 데이터베이스의 상태가 완전히 다를 수 있으므로, 이러한 [DML](../glossary.md#term-DML) 문이 같은 상태에 대해 동작한다고 보장할 방법이 없기 때문입니다. 트랜잭션 작업이 시작하고 커밋하는 지점에서 애플리케이션에 “재시도”를 명시적으로 설계해 넣는 것이 여전히 더 나은 방식입니다. 애플리케이션 수준의 트랜잭션 메서드가 자신의 단계를 다시 실행하는 방법을 가장 잘 알고 있기 때문입니다.

그렇지 않고 SQLAlchemy가 트랜잭션 도중에 연결을 투명하고 조용하게 “다시 연결하는” 기능을 제공한다면, 그 효과는 데이터를 조용히 잃는 것이 됩니다. 문제를 숨기려고 함으로써 SQLAlchemy는 상황을 훨씬 더 나쁘게 만들게 됩니다.

그러나 트랜잭션을 사용하지 **않는다면**, 다음 섹션에서 설명하는 것처럼 선택할 수 있는 방법이 더 많습니다.

### DBAPI 자동 커밋을 사용하면 읽기 전용 버전의 투명한 재연결이 가능합니다

투명한 재연결 메커니즘이 없는 근거를 밝힌 앞 섹션은 애플리케이션이 실제로 DBAPI 수준 트랜잭션을 사용한다는 가정에 기초합니다. 이제 대부분의 DBAPI가 [네이티브 “자동 커밋” 설정](../core/connections.md#dbapi-autocommit)을 제공하므로, 이 기능을 활용하여 **읽기 전용, 자동 커밋 전용 작업**에 대한 제한된 형태의 투명한 재연결을 제공할 수 있습니다. 투명한 문 재시도는 DBAPI의 `cursor.execute()` 메서드에 적용할 수 있지만, DBAPI의 `cursor.executemany()` 메서드에 적용하는 것은 여전히 안전하지 않습니다. 문이 주어진 인수의 일부를 이미 소비했을 수 있기 때문입니다.

경고

다음 레시피는 데이터를 쓰는 작업에 사용해서는 **안 됩니다**. 이 레시피를 운영 환경에서 사용하기 전에 레시피가 동작하는 방식을 주의 깊게 읽고 이해해야 하며, 구체적으로 대상으로 삼은 DBAPI 드라이버에 대해 실패 양상을 매우 주의 깊게 테스트해야 합니다. 재시도 메커니즘은 모든 경우에 연결 끊김 오류를 방지한다고 보장하지 않습니다.

문 실행 중의 연결 끊김을 가로챌 수 있는 [`DialectEvents.do_execute()`](../core/events.md#sqlalchemy.events.DialectEvents.do_execute "sqlalchemy.events.DialectEvents.do_execute") 훅과 [`DialectEvents.do_execute_no_params()`](../core/events.md#sqlalchemy.events.DialectEvents.do_execute_no_params "sqlalchemy.events.DialectEvents.do_execute_no_params") 훅을 사용하여, DBAPI 수준의 `cursor.execute()` 메서드에 간단한 재시도 메커니즘을 적용할 수 있습니다. 결과 집합을 완전히 버퍼링하지 않는 DBAPI의 경우, 결과 집합 가져오기 작업 중의 연결 실패는 가로채지 **않습니다**. 이 레시피는 데이터베이스가 DBAPI 수준 자동 커밋을 지원해야 하며, 특정 백엔드에 대해 **보장되지 않습니다**. 주어진 [`Engine`](../core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체에 이벤트 훅을 적용하여, DBAPI 수준 자동 커밋을 활성화하는 항상 자동 커밋 버전을 반환하는 하나의 함수 `reconnecting_engine()`을 제시합니다. 연결은 단일 매개변수 문 실행과 매개변수 없는 문 실행에 대해 투명하게 다시 연결됩니다:

```python
import time

from sqlalchemy import event

def reconnecting_engine(engine, num_retries, retry_interval):
    def _run_with_retries(fn, context, cursor_obj, statement, *arg, **kw):
        for retry in range(num_retries + 1):
            try:
                fn(cursor_obj, statement, context=context, *arg)
            except engine.dialect.dbapi.Error as raw_dbapi_err:
                connection = context.root_connection
                if engine.dialect.is_disconnect(
                    raw_dbapi_err, connection.connection.dbapi_connection, cursor_obj
                ):
                    engine.logger.error(
                        "disconnection error, attempt %d/%d",
                        retry + 1,
                        num_retries + 1,
                        exc_info=True,
                    )
                    connection.invalidate()

                    # use SQLAlchemy 2.0 API if available
                    if hasattr(connection, "rollback"):
                        connection.rollback()
                    else:
                        trans = connection.get_transaction()
                        if trans:
                            trans.rollback()

                    if retry == num_retries:
                        raise

                    time.sleep(retry_interval)
                    context.cursor = cursor_obj = connection.connection.cursor()
                else:
                    raise
            else:
                return True

    e = engine.execution_options(isolation_level="AUTOCOMMIT")

    @event.listens_for(e, "do_execute_no_params")
    def do_execute_no_params(cursor_obj, statement, context):
        return _run_with_retries(
            context.dialect.do_execute_no_params, context, cursor_obj, statement
        )

    @event.listens_for(e, "do_execute")
    def do_execute(cursor_obj, statement, parameters, context):
        return _run_with_retries(
            context.dialect.do_execute, context, cursor_obj, statement, parameters
        )

    return e
```

위의 레시피가 있을 때, 다음 개념 증명 스크립트를 사용하여 트랜잭션 도중의 재연결을 보여 줄 수 있습니다. 실행하면 5초마다 데이터베이스에 `SELECT 1` 문을 내보냅니다:

```python
from sqlalchemy import create_engine
from sqlalchemy import select

if __name__ == "__main__":
    engine = create_engine("mysql+mysqldb://scott:tiger@localhost/test", echo_pool=True)

    def do_a_thing(engine):
        with engine.begin() as conn:
            while True:
                print("ping: %s" % conn.execute(select([1])).scalar())
                time.sleep(5)

    e = reconnecting_engine(
        create_engine("mysql+mysqldb://scott:tiger@localhost/test", echo_pool=True),
        num_retries=5,
        retry_interval=2,
    )

    do_a_thing(e)
```

투명한 재연결 작업을 보려면 스크립트가 실행되는 동안 데이터베이스를 다시 시작하세요.

```text
$ python reconnect_test.py
ping: 1
ping: 1
disconnection error, retrying operation
Traceback (most recent call last):
  ...
MySQLdb._exceptions.OperationalError: (2006, 'MySQL server has gone away')
2020-10-19 16:16:22,624 INFO sqlalchemy.pool.impl.QueuePool Invalidate connection <_mysql.connection open to 'localhost' at 0xf59240>
ping: 1
ping: 1
...
```

버전 1.4에 추가: 위의 레시피는 1.4 고유의 동작을 사용하며 이전 SQLAlchemy 버전에서는 주어진 그대로 동작하지 않습니다.

위의 레시피는 SQLAlchemy 1.4에서 테스트되었습니다.

## SQLAlchemy는 왜 그렇게 많은 ROLLBACK을 실행하나요?

SQLAlchemy는 현재 DBAPI 연결이 “비자동 커밋” 모드에 있다고 가정합니다. 이는 Python 데이터베이스 API의 기본 동작이며, 트랜잭션이 항상 진행 중이라고 가정해야 한다는 뜻입니다. 연결 풀은 연결이 반환될 때 `connection.rollback()`을 실행합니다. 이는 연결에 남아 있는 트랜잭션 리소스를 해제하기 위한 것입니다. 테이블 리소스를 적극적으로 잠그는 PostgreSQL이나 MSSQL 같은 데이터베이스에서 이는, 더 이상 사용하지 않는 연결 안에 행과 테이블이 잠긴 채 남지 않게 하는 데 매우 중요합니다. 그렇지 않으면 애플리케이션이 멈출 수 있습니다. 그러나 이는 잠금만을 위한 것이 아니며, InnoDB를 사용하는 MySQL을 포함하여 어떤 종류든 트랜잭션 격리가 있는 모든 데이터베이스에서 똑같이 중요합니다. 여전히 오래된 트랜잭션 안에 있는 연결은, 그 데이터가 격리 안에서 그 연결에 이미 쿼리되었다면 오래된 데이터를 반환합니다. MySQL에서도 오래된 데이터를 볼 수 있는 이유에 관한 배경 설명은 <https://dev.mysql.com/doc/refman/5.1/en/innodb-transaction-model.html> 을 참고하세요.

### MyISAM을 사용하고 있는데, 이를 어떻게 끄나요?

연결 풀의 연결 반환 동작은 `reset_on_return`을 사용하여 구성할 수 있습니다:

```python
from sqlalchemy import create_engine
from sqlalchemy.pool import QueuePool

engine = create_engine(
    "mysql+mysqldb://scott:tiger@localhost/myisam_database",
    pool=QueuePool(reset_on_return=False),
)
```

### SQL Server를 사용하고 있는데, 이러한 ROLLBACK을 COMMIT으로 바꾸려면 어떻게 하나요?

`reset_on_return`은 `True`, `False`, `None` 외에도 `commit` 값과 `rollback` 값을 받습니다. `commit`으로 설정하면 연결이 풀로 반환될 때 COMMIT이 일어납니다:

```python
engine = create_engine(
    "mssql+pyodbc://scott:tiger@mydsn", pool=QueuePool(reset_on_return="commit")
)
```

## SQLite 데이터베이스에 여러 연결을 사용하고 있는데(보통 트랜잭션 작업을 테스트하기 위해), 테스트 프로그램이 동작하지 않습니다!

SQLite `:memory:` 데이터베이스를 사용하면 기본 연결 풀은 스레드마다 정확히 하나의 SQLite 연결을 유지하는 [`SingletonThreadPool`](../core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")입니다. 따라서 같은 스레드에서 사용 중인 두 연결은 실제로 같은 SQLite 연결입니다. 엔진이 [`QueuePool`](../core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")(현재 SQLAlchemy 버전에서 메모리가 아닌 데이터베이스의 기본값)을 사용하도록 :memory: 데이터베이스를 사용하고 있지 않은지 확인하세요.

더 보기

[동시성/스레딩/풀링 동작](../dialects/sqlite.md#pysqlite-threading-pooling) - PySQLite의 동작에 관한 정보

## 엔진을 사용할 때 원시 DBAPI 연결을 얻으려면 어떻게 하나요?

일반 SA 엔진 수준 Connection에서는 [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.connection`](../core/connections.md#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 어트리뷰트를 통해 풀이 프록시하는 버전의 DBAPI 연결을 얻을 수 있으며, 진짜 실제 DBAPI 연결을 얻으려면 그 연결의 [`PoolProxiedConnection.dbapi_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection "sqlalchemy.pool.PoolProxiedConnection.dbapi_connection") 어트리뷰트를 호출할 수 있습니다. 모든 메서드가 프록시되므로 일반 동기 드라이버에서는 보통 풀이 프록시하지 않는 DBAPI 연결에 접근할 필요가 없습니다:

```python
engine = create_engine(...)
conn = engine.connect()

# pep-249 style PoolProxiedConnection (historically called a "connection fairy")
connection_fairy = conn.connection

# typically to run statements one would get a cursor() from this
# object
cursor_obj = connection_fairy.cursor()
# ... work with cursor_obj

# to bypass "connection_fairy", such as to set attributes on the
# unproxied pep-249 DBAPI connection, use .dbapi_connection
raw_dbapi_connection = connection_fairy.dbapi_connection

# the same thing is available as .driver_connection (more on this
# in the next section)
also_raw_dbapi_connection = connection_fairy.driver_connection
```

버전 1.4.24에서 변경: 이전의 `PoolProxiedConnection.connection` 어트리뷰트를 대체하는 [`PoolProxiedConnection.dbapi_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection "sqlalchemy.pool.PoolProxiedConnection.dbapi_connection") 어트리뷰트를 추가했습니다. 이전 어트리뷰트는 여전히 사용할 수 있습니다. 새 어트리뷰트는 항상 pep-249 동기 스타일 연결 객체를 제공합니다. 어떤 API를 제공하는지와 관계없이 항상 실제 드라이버 수준 연결을 참조하는 [`PoolProxiedConnection.driver_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.driver_connection "sqlalchemy.pool.PoolProxiedConnection.driver_connection") 어트리뷰트도 추가되었습니다.

### asyncio 드라이버의 기반 연결에 접근하기

asyncio 드라이버를 사용하면 위의 방식에 두 가지 변화가 있습니다. 첫째, [`AsyncConnection`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection")을 사용할 때는 어웨이트할 수 있는 메서드 [`AsyncConnection.get_raw_connection()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection "sqlalchemy.ext.asyncio.AsyncConnection.get_raw_connection")을 사용하여 [`PoolProxiedConnection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")에 접근해야 합니다. 이 경우 반환된 [`PoolProxiedConnection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")은 동기 스타일의 pep-249 사용 패턴을 유지하며, [`PoolProxiedConnection.dbapi_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection "sqlalchemy.pool.PoolProxiedConnection.dbapi_connection") 어트리뷰트는 asyncio 연결을 동기 스타일 pep-249 API에 맞춘 SQLAlchemy 적응 연결 객체를 참조합니다. 다시 말해 asyncio 드라이버를 사용할 때는 *두* 단계의 프록시가 있습니다. 실제 asyncio 연결은 `driver_connection` 어트리뷰트에서 얻을 수 있습니다. 앞의 예를 asyncio 기준으로 다시 나타내면 다음과 같습니다:

```python
async def main():
    engine = create_async_engine(...)
    conn = await engine.connect()

    # pep-249 style ConnectionFairy connection pool proxy object
    # presents a sync interface
    connection_fairy = await conn.get_raw_connection()

    # beneath that proxy is a second proxy which adapts the
    # asyncio driver into a pep-249 connection object, accessible
    # via .dbapi_connection as is the same with a sync API
    sqla_sync_conn = connection_fairy.dbapi_connection

    # the really-real innermost driver connection is available
    # from the .driver_connection attribute
    raw_asyncio_connection = connection_fairy.driver_connection

    # work with raw asyncio connection
    result = await raw_asyncio_connection.execute(...)
```

버전 1.4.24에서 변경: 일관된 인터페이스를 사용하여 pep-249 연결, pep-249 적응 계층, 기반 드라이버 연결에 접근할 수 있도록 [`PoolProxiedConnection.dbapi_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection "sqlalchemy.pool.PoolProxiedConnection.dbapi_connection") 어트리뷰트와 [`PoolProxiedConnection.driver_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.driver_connection "sqlalchemy.pool.PoolProxiedConnection.driver_connection") 어트리뷰트를 추가했습니다.

asyncio 드라이버를 사용할 때 위의 “DBAPI” 연결은 실제로 동기 스타일의 pep-249 API를 제공하는 SQLAlchemy 적응 형태의 연결입니다. 사용 중인 드라이버의 원래 asyncio API를 제공하는 실제 asyncio 드라이버 연결에는 [`PoolProxiedConnection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")의 [`PoolProxiedConnection.driver_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.driver_connection "sqlalchemy.pool.PoolProxiedConnection.driver_connection") 어트리뷰트로 접근할 수 있습니다. 표준 pep-249 드라이버에서는 [`PoolProxiedConnection.dbapi_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.dbapi_connection "sqlalchemy.pool.PoolProxiedConnection.dbapi_connection")과 [`PoolProxiedConnection.driver_connection`](../core/pooling.md#sqlalchemy.pool.PoolProxiedConnection.driver_connection "sqlalchemy.pool.PoolProxiedConnection.driver_connection")이 같은 뜻입니다.

연결을 풀로 반환하기 전에 연결의 격리 수준 설정이나 다른 작업별 설정을 반드시 정상으로 되돌려야 합니다.

설정을 되돌리는 대신, [`Connection`](../core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이나 프록시된 연결에서 [`Connection.detach()`](../core/connections.md#sqlalchemy.engine.Connection.detach "sqlalchemy.engine.Connection.detach") 메서드를 호출할 수 있습니다. 그러면 연결과 풀의 연관이 해제되어 [`Connection.close()`](../core/connections.md#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close")가 호출될 때 연결이 닫히고 버려집니다.

```text
conn = engine.connect()
conn.detach()  # detaches the DBAPI connection from the connection pool
conn.connection.<go nuts>
conn.close()  # connection is closed for real, the pool replaces it with a new connection
```

## Python 멀티프로세싱이나 os.fork()와 함께 엔진 / 연결 / 세션을 사용하려면 어떻게 하나요?

이는 [멀티프로세싱이나 os.fork()와 함께 연결 풀 사용하기](../core/pooling.md#pooling-multiprocessing) 섹션에서 다룹니다.
