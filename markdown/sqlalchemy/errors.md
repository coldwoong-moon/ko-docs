<!-- 원문: https://docs.sqlalchemy.org/en/21/errors.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# 오류 메시지

이 섹션에서는 SQLAlchemy가 일으키거나 내보내는 흔한 오류 메시지와 경고에 관한 설명과 배경을 나열합니다.

SQLAlchemy는 보통 SQLAlchemy 고유 예외 클래스의 문맥 안에서 오류를 일으킵니다. 이러한 클래스에 관한 자세한 내용은 [Core 예외](core/exceptions.md#core-exceptions-toplevel)과 [ORM 예외](orm/exceptions.md#orm-exceptions-toplevel)을 참고하세요.

SQLAlchemy 오류는 대략 **프로그래밍 시점 오류**와 **런타임 오류**라는 두 범주로 나눌 수 있습니다. 프로그래밍 시점 오류는 함수나 메서드를 잘못된 인수로 호출한 결과로, 또는 해석할 수 없는 매퍼 구성 같은 다른 구성 중심 메서드에서 발생합니다. 프로그래밍 시점 오류는 보통 즉각적이고 결정적입니다. 반면 런타임 오류는 데이터베이스 연결이 고갈되거나 데이터와 관련된 문제가 발생하는 것처럼, 임의로 발생하는 어떤 조건에 반응하여 프로그램이 실행되는 동안 발생하는 실패를 나타냅니다. 런타임 오류는 프로그램이 부하와 마주치는 데이터에 따라 이러한 상태를 만나게 되므로, 실행 중인 애플리케이션의 로그에서 볼 가능성이 더 큽니다.

런타임 오류는 재현하기가 쉽지 않고 프로그램이 실행되는 동안 임의의 조건에 반응하여 발생하는 경우가 많으므로, 디버깅하기가 더 어렵고 이미 운영 환경에 투입된 프로그램에도 영향을 줍니다.

이 섹션의 목표는 가장 흔한 런타임 오류와 프로그래밍 시점 오류 일부에 관한 배경 설명을 제공하는 것입니다.

## 연결과 트랜잭션

### QueuePool limit of size <x> overflow <y> reached, connection timed out, timeout <z>

이는 아마도 가장 흔히 겪는 런타임 오류일 것입니다. 애플리케이션의 작업 부하가 구성된 한도를 넘는 것과 직접 관련되며, 이 한도는 보통 거의 모든 SQLAlchemy 애플리케이션에 적용되기 때문입니다.

다음 항목은 대부분의 SQLAlchemy 사용자가 이미 익숙할 가장 기본적인 점부터 시작하여 이 오류의 의미를 요약합니다.

- **SQLAlchemy Engine 객체는 기본적으로 연결 풀을 사용합니다** - 이는 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체의 SQL 데이터베이스 연결 리소스를 사용한 다음 그 리소스를 [해제하면](glossary.md#term-releases), 데이터베이스 연결 자체는 데이터베이스에 연결된 채로 남아 다시 사용할 수 있는 내부 큐로 반환된다는 뜻입니다. 코드가 데이터베이스와의 대화를 끝내는 것처럼 보이더라도, 많은 경우 애플리케이션은 여전히 고정된 수의 데이터베이스 연결을 유지하며, 이 연결은 애플리케이션이 끝나거나 풀이 명시적으로 폐기될 때까지 지속됩니다.
- 풀이 있기 때문에, 가장 일반적으로 [`Engine.connect()`](core/connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect")를 사용하거나 ORM [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")으로 쿼리를 만들어 애플리케이션이 SQL 데이터베이스 연결을 사용할 때, 이 활동은 연결 객체를 얻는 순간에 반드시 데이터베이스에 대한 새 연결을 만들지는 않습니다. 대신 연결 풀에 연결을 요청하며, 이때 재사용할 기존 연결을 풀에서 가져오는 경우가 많습니다. 사용할 수 있는 연결이 없으면 풀은 새 데이터베이스 연결을 만들지만, 풀이 구성된 용량을 넘지 않은 경우에만 그렇게 합니다.
- 대부분의 경우 사용하는 기본 풀은 [`QueuePool`](core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")입니다. 이 풀에 연결을 요청했는데 사용할 수 있는 연결이 없으면, **사용 중인 연결의 총수가 구성된 값보다 적은 경우** 새 연결을 만듭니다. 이 값은 **풀 크기와 최대 오버플로의 합**과 같습니다. 즉 엔진을 다음과 같이 구성했다면:

  ```python
  engine = create_engine("mysql+mysqldb://u:p@host/db", pool_size=10, max_overflow=20)
  ```

  위의 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 엔진에서 분리되거나 무효화된 연결을 제외하고 언제든 **최대 30개의 연결**이 사용되도록 허용합니다. 새 연결에 대한 요청이 도착했는데 애플리케이션의 다른 부분에서 이미 30개의 연결을 사용하고 있으면, 연결 풀은 고정된 시간 동안 블로킹한 다음 시간 초과되어 이 오류 메시지를 일으킵니다.

  한 번에 더 많은 수의 연결을 사용할 수 있게 하려면, [`create_engine()`](core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에 전달하는 [`create_engine.pool_size`](core/engines.md#sqlalchemy.create_engine.params.pool_size "sqlalchemy.create_engine") 매개변수와 [`create_engine.max_overflow`](core/engines.md#sqlalchemy.create_engine.params.max_overflow "sqlalchemy.create_engine") 매개변수를 사용하여 풀을 조정할 수 있습니다. 연결을 사용할 수 있을 때까지 기다리는 시간 제한은 [`create_engine.pool_timeout`](core/engines.md#sqlalchemy.create_engine.params.pool_timeout "sqlalchemy.create_engine") 매개변수로 구성합니다.
- [`create_engine.max_overflow`](core/engines.md#sqlalchemy.create_engine.params.max_overflow "sqlalchemy.create_engine")를 “-1” 값으로 설정하여 풀의 오버플로를 무제한으로 구성할 수 있습니다. 이 설정에서도 풀은 여전히 고정된 연결 풀을 유지하지만, 새 연결을 요청할 때 절대 블로킹하지 않습니다. 대신 사용할 수 있는 연결이 없으면 무조건 새 연결을 만듭니다.

  그러나 이런 방식으로 실행할 때 애플리케이션에 사용 가능한 모든 연결 리소스를 써 버리는 문제가 있으면, 결국 데이터베이스 자체에 구성된 사용 가능 연결 한도에 도달하여 역시 오류가 반환됩니다. 더 심각한 것은, 애플리케이션이 데이터베이스의 연결을 고갈시킬 때는 보통 실패하기 전에 많은 양의 리소스를 소모하게 하며, 데이터베이스에 연결할 수 있는 것에 의존하는 다른 애플리케이션과 데이터베이스 상태 메커니즘도 방해할 수 있다는 것입니다.

  위의 내용을 고려하면, 연결 풀은 문제가 있는 애플리케이션이 다른 모든 애플리케이션에서 데이터베이스 전체를 사용할 수 없게 만드는 것을 막는 중요한 보호 계층을 제공하는 **연결 사용의 안전밸브**로 볼 수 있습니다. 이 오류 메시지를 받으면, 근본적인 문제를 실제로 해결하지 않는 무제한 오버플로를 허용하기보다, 너무 많은 연결을 사용하는 문제를 고치거나 한도를 적절하게 구성하는 것이 훨씬 좋습니다.

애플리케이션이 사용할 수 있는 모든 연결을 써 버리는 원인은 무엇인가요?

- **풀에 구성된 값에 비해 애플리케이션이 작업에 대한 동시 요청을 너무 많이 처리하고 있습니다** - 이것이 가장 단순한 원인입니다. 30개의 동시 스레드를 허용하는 스레드 풀에서 실행되고 스레드마다 하나의 연결을 사용하는 애플리케이션이 있을 때, 한 번에 최소 30개의 연결이 체크아웃되도록 풀을 구성하지 않으면 애플리케이션이 충분한 동시 요청을 받는 순간 이 오류가 발생합니다. 해결책은 풀의 한도를 높이거나 동시 스레드의 수를 줄이는 것입니다.
- **애플리케이션이 연결을 풀로 반환하지 않습니다** - 다음으로 흔한 이유는, 애플리케이션이 연결 풀을 사용하고 있지만 프로그램이 이러한 연결을 [해제](glossary.md#term-release)하지 못하고 열린 채로 두는 것입니다. 연결 풀과 ORM [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에는 세션 및/또는 연결 객체가 가비지 컬렉션될 때 기반 연결 리소스가 해제되게 하는 로직이 있지만, 리소스를 제때 해제하기 위해 이 동작에 의존할 수는 없습니다.

  이런 일이 발생하는 흔한 이유는, 애플리케이션이 ORM 세션을 사용하면서 그 세션과 관련된 작업이 완료된 후 [`Session.close()`](orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close")를 호출하지 않는 것입니다. 해결책은 수행하는 작업이 끝날 때, ORM을 사용한다면 ORM 세션을, Core를 사용한다면 엔진에 바인딩된 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체를 명시적으로 닫도록 하는 것입니다. 적절한 `.close()` 메서드를 사용하거나, 사용 가능한 컨텍스트 관리자 중 하나(예: “with:” 문)를 사용하여 리소스를 제대로 해제하세요.
- **애플리케이션이 장기 실행 트랜잭션을 실행하려고 합니다** - 데이터베이스 트랜잭션은 매우 비용이 큰 리소스이며, **어떤 이벤트가 발생하기를 기다리며 유휴 상태로 두어서는 절대 안 됩니다**. 애플리케이션이 사용자가 버튼을 누르기를 기다리거나, 오래 실행되는 작업 큐에서 결과가 나오기를 기다리거나, 브라우저에 대한 지속 연결을 열어 두고 있다면, **그 시간 내내 데이터베이스 트랜잭션을 열어 두지 마세요**. 애플리케이션이 데이터베이스로 작업하고 이벤트와 상호 작용해야 할 때, 그 시점에 수명이 짧은 트랜잭션을 연 다음 닫으세요.
- **애플리케이션이 교착 상태에 빠졌습니다** - 역시 이 오류의 흔한 원인이며 파악하기가 더 어렵습니다. 애플리케이션 측이나 데이터베이스 측 교착 상태 때문에 애플리케이션이 연결 사용을 완료할 수 없으면, 애플리케이션은 사용 가능한 모든 연결을 써 버릴 수 있고, 그러면 추가 요청이 이 오류를 받게 됩니다. 교착 상태의 이유는 다음과 같습니다.

  - gevent나 eventlet 같은 암묵적 비동기 시스템을 사용하면서 모든 소켓 라이브러리와 드라이버를 제대로 몽키 패치하지 않았거나, 몽키 패치된 모든 드라이버 메서드를 완전히 다루지 못하는 버그가 있는 경우입니다. 덜 흔하게는 비동기 시스템을 CPU 위주의 작업 부하에 사용하여, 데이터베이스 리소스를 사용하는 그린렛이 그저 너무 오래 기다린 후에야 처리되는 경우도 있습니다. 관계형 데이터베이스 작업의 대다수에는 보통 암묵적이든 명시적이든 비동기 프로그래밍 프레임워크가 필요하지도 적절하지도 않습니다. 애플리케이션이 어떤 기능 영역에 비동기 시스템을 사용해야 한다면, 데이터베이스 중심의 비즈니스 메서드는 애플리케이션의 비동기 부분에 메시지를 전달하는 전통적인 스레드 안에서 실행하는 것이 가장 좋습니다.
  - 데이터베이스 측 교착 상태, 예를 들어 행이 서로 교착 상태에 빠진 경우
  - 서로 교착 상태에 빠진 뮤텍스나, 같은 스레드에서 이미 잠긴 뮤텍스를 호출하는 것과 같은 스레딩 오류
- **애플리케이션의 작업자 스레드가 제어를 양보하지 않습니다** - 스레드 서버를 사용하는 웹 애플리케이션처럼 동시 요청을 처리하는 데 고정된 스레드 풀을 사용하는 애플리케이션에서, 개별 요청 스레드가 정기적으로 Python 인터프리터에 제어를 양보하지 못하면, 연결 가용성이나 데이터베이스 성능에 실제 문제가 없더라도 풀에서 데이터베이스 연결을 기다리는 다른 스레드가 시간 초과될 수 있습니다. 이 조건은 “스레드 기아”라고 하며, 보통 애플리케이션 코드에 CPU 집약적인 작업, I/O 작업이 없는 빡빡한 루프, Python 전역 인터프리터 잠금(GIL)을 해제하지 않는 C 확장 호출이 포함되어 있을 때 발생합니다. 이런 경우 체크아웃된 연결을 쥐고 있는 스레드가 CPU 시간을 독점하여, 연결을 사용할 수 있게 되기를 기다리며 블로킹된 다른 스레드에 연결 풀이 서비스하지 못하게 할 수 있습니다. 해결책은 다음과 같습니다.

  - 오래 실행되는 CPU 집약적인 작업을 더 작은 단위로 나누기
  - 요청 핸들러 안에서 정기적인 I/O 작업이 일어나게 하기
  - `time.sleep(0)`이나 `os.sched_yield()`를 사용하여 주기적으로 제어를 명시적으로 양보하기
  - CPU 집약적인 작업을 데이터베이스 연결을 쥐고 있지 않은 별도의 백그라운드 프로세스나 작업자로 옮기기

풀링을 사용하는 대신 풀링을 완전히 끄는 방법도 있다는 점을 기억하세요. 이에 관한 배경 설명은 [풀 구현 전환하기](core/pooling.md#pool-switching) 섹션을 참고하세요. 그러나 이 오류 메시지가 발생하는 것은 **항상** 애플리케이션 자체에 있는 더 큰 문제 때문이라는 점에 유의하세요. 풀은 문제를 더 일찍 드러내는 데 도움을 줄 뿐입니다.

더 보기

[연결 풀링](core/pooling.md#pooling-toplevel)

[엔진과 연결 다루기](core/connections.md#connections-toplevel)

### Pool class cannot be used with asyncio engine (or vice versa)

[`QueuePool`](core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool") 풀 클래스는 내부적으로 `thread.Lock` 객체를 사용하며 asyncio와 호환되지 않습니다. [`create_async_engine()`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine") 함수를 사용하여 [`AsyncEngine`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")을 만드는 경우 적절한 큐 풀 클래스는 [`AsyncAdaptedQueuePool`](core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")이며, 이는 자동으로 사용되므로 지정할 필요가 없습니다.

[`AsyncAdaptedQueuePool`](core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool") 외에 [`NullPool`](core/pooling.md#sqlalchemy.pool.NullPool "sqlalchemy.pool.NullPool") 풀 클래스와 [`StaticPool`](core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool") 풀 클래스도 잠금을 사용하지 않으므로 비동기 엔진과 함께 사용하기에 적합합니다.

이 오류는 드물게 [`create_engine()`](core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine") 함수에 [`AsyncAdaptedQueuePool`](core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool") 풀 클래스를 명시적으로 지정한 반대의 경우에도 발생합니다.

더 보기

[연결 풀링](core/pooling.md#pooling-toplevel)

### Can’t reconnect until invalid transaction is rolled back. Please rollback() fully before proceeding

이 오류 조건은 데이터베이스 연결 끊김 감지나 명시적인 [`Connection.invalidate()`](core/connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate") 호출 때문에 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 무효화되었지만, 여전히 트랜잭션이 존재하는 경우를 가리킵니다. 이 트랜잭션은 [`Connection.begin()`](core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 메서드로 명시적으로 시작되었거나, SQLAlchemy 2.x 계열에서 SQL 문을 내보낼 때 일어나는 것처럼 연결이 트랜잭션을 자동으로 시작하여 생긴 것입니다. 연결이 무효화되면 진행 중이던 [`Transaction`](core/connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")은 이제 유효하지 않은 상태가 되며, [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에서 제거하려면 명시적으로 롤백해야 합니다.

### Selection of the <pool> pool class based on the ‘mode=memory’ query string argument is deprecated

SQLite 방언은 URL이 파일 데이터베이스를 가리키는지 메모리 데이터베이스를 가리키는지에 따라 연결 풀 클래스를 자동으로 선택합니다. 메모리 데이터베이스는 데이터베이스 이름 `:memory:`나 빈 데이터베이스 이름으로 나타내며, 단일 연결 풀 클래스를 받습니다. 이는 pysqlite에서는 [`SingletonThreadPool`](core/pooling.md#sqlalchemy.pool.SingletonThreadPool "sqlalchemy.pool.SingletonThreadPool")이고 aiosqlite에서는 [`StaticPool`](core/pooling.md#sqlalchemy.pool.StaticPool "sqlalchemy.pool.StaticPool")입니다. 다른 모든 데이터베이스 이름은 [`QueuePool`](core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이나, aiosqlite의 경우 [`AsyncAdaptedQueuePool`](core/pooling.md#sqlalchemy.pool.AsyncAdaptedQueuePool "sqlalchemy.pool.AsyncAdaptedQueuePool")을 받습니다.

역사적으로 쿼리 문자열에 `mode=memory`를 포함하는 URL도 단일 연결 풀 클래스를 받았습니다. 이 동작은 SQLAlchemy 2.1부터 사용 중단되었으며 향후 릴리스에서 제거됩니다. SQLAlchemy가 아니라 SQLite가 의미를 결정하는 쿼리 문자열 인수를 바탕으로, 결과 데이터베이스를 여러 연결 사이에서 공유할 수 있는지에 관해 방언이 가정해야 하기 때문입니다.

이 동작은 특히 공유 캐시 형식에서 올바르지 않습니다:

```python
# a shared cache database supports multiple concurrent connections,
# however a single-connection pool is presently selected
engine = create_engine("sqlite:///file:mydb?mode=memory&cache=shared&uri=true")
```

이 URL에서는 공유 캐시 데이터베이스에 대한 각 연결에 자체 트랜잭션 상태가 있으므로 [`QueuePool`](core/pooling.md#sqlalchemy.pool.QueuePool "sqlalchemy.pool.QueuePool")이 적절한 풀 클래스입니다. 단일 연결 풀은 대신 모든 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체나 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체가 하나의 트랜잭션 상태를 공유하게 하므로, 하나가 내보낸 `ROLLBACK`이 다른 것에 속한 커밋되지 않은 작업을 버리게 됩니다.

경고를 해결하려면 의도한 풀 클래스를 명시적으로 지정하세요. 그러면 자동 선택도 완전히 비활성화됩니다:

```python
from sqlalchemy.pool import QueuePool

engine = create_engine(
    "sqlite:///file:mydb?mode=memory&cache=shared&uri=true",
    poolclass=QueuePool,
)
```

단일 연결 메모리 데이터베이스에는 대신 일반 `:memory:` 형식을 사용할 수 있으며, 이 형식은 계속 단일 연결 풀을 선택합니다:

```python
engine = create_engine("sqlite://")
```

더 보기

[동시성/스레딩/풀링 동작](dialects/sqlite.md#pysqlite-threading-pooling)

[공유 캐시 메모리 데이터베이스 사용하기](dialects/sqlite.md#pysqlite-uri-shared-cache)

[공유 캐시 메모리 데이터베이스의 수명](dialects/sqlite.md#pysqlite-shared-cache-lifespan)

### Query string argument(s) <names> are not accepted by the pysqlite driver and are being ignored

SQLite는 `file:mydb?mode=ro` 같은 [URI 파일 이름](https://www.sqlite.org/uri.html)을 사용하여 데이터베이스 이름 자체 안에서 다양한 옵션을 받습니다. SQLite는 URI 파일 이름이 활성화된 경우에만 이러한 옵션을 해석하며, `sqlite3` 드라이버에서는 이를 위해 `connect()` 함수에 `uri=true`를 전달해야 합니다.

SQLAlchemy URL 안의 쿼리 문자열 인수는 `sqlite3` 드라이버에 전달되며, 드라이버가 인식하지 못하는 인수는 SQLite URI 파일 이름에 덧붙여집니다. 이 두 번째 단계는 `uri=true`도 있을 때만 일어납니다. 그렇지 않으면 데이터베이스 이름은 일반 파일 이름으로 취급되고 나머지 인수는 아무 효과가 없습니다:

```python
# 'mode' has no effect; connects to a file named "file:mydb"
engine = create_engine("sqlite:///file:mydb?mode=memory")

# 'mode' is passed to SQLite as part of the URI filename
engine = create_engine("sqlite:///file:mydb?mode=memory&uri=true")
```

경고는 위의 첫 번째 경우에 해당하는 인수를 나타냅니다. 이를 해결하려면 인수가 SQLite를 위한 것이면 URL에 `uri=true`를 추가하고, 그렇지 않으면 인수를 제거하세요. `sqlite3` 드라이버 자체를 위한 인수는 대안으로 [`create_engine.connect_args`](core/engines.md#sqlalchemy.create_engine.params.connect_args "sqlalchemy.create_engine") 매개변수를 사용하여 전달할 수 있습니다.

더 보기

[URI 연결](dialects/sqlite.md#pysqlite-uri-connections)

## DBAPI 오류

Python 데이터베이스 API, 즉 DBAPI는 [Pep-249](https://www.python.org/dev/peps/pep-0249/)에서 찾을 수 있는 데이터베이스 드라이버에 관한 명세입니다. 이 API는 데이터베이스의 모든 범위의 실패 양상을 수용하는 예외 클래스 집합을 지정합니다.

SQLAlchemy는 이러한 예외를 직접 생성하지 않습니다. 대신 데이터베이스 드라이버에서 가로채어 SQLAlchemy가 제공하는 예외 [`DBAPIError`](core/exceptions.md#sqlalchemy.exc.DBAPIError "sqlalchemy.exc.DBAPIError")로 감싸지만, 예외 안의 메시지는 **SQLAlchemy가 아니라 드라이버가 생성합니다**.

### InterfaceError

데이터베이스 자체가 아니라 데이터베이스 인터페이스와 관련된 오류에 대해 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

`InterfaceError`는 때로 데이터베이스 연결이 끊어지거나 데이터베이스에 연결할 수 없는 상황에서 드라이버가 일으킵니다. 이를 다루는 방법에 관한 팁은 [연결 끊김 다루기](core/pooling.md#pool-disconnects) 섹션을 참고하세요.

### DatabaseError

전달되는 인터페이스나 데이터가 아니라 데이터베이스 자체와 관련된 오류에 대해 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

### DataError

0으로 나누기, 범위를 벗어난 숫자 값 등 처리한 데이터의 문제로 인한 오류에 대해 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

### OperationalError

데이터베이스의 작동과 관련되며 반드시 프로그래머가 제어할 수 있는 것은 아닌 오류에 대해 발생하는 예외입니다. 예를 들어 예기치 않은 연결 끊김이 발생하거나, 데이터 소스 이름을 찾을 수 없거나, 트랜잭션을 처리할 수 없거나, 처리 중에 메모리 할당 오류가 발생하는 경우 등입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

`OperationalError`는 데이터베이스 연결이 끊어지거나 데이터베이스에 연결할 수 없는 상황에서 드라이버가 사용하는 가장 흔한(그러나 유일하지는 않은) 오류 클래스입니다. 이를 다루는 방법에 관한 팁은 [연결 끊김 다루기](core/pooling.md#pool-disconnects) 섹션을 참고하세요.

### IntegrityError

외래 키 검사가 실패하는 경우처럼 데이터베이스의 관계 무결성이 영향을 받을 때 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

### InternalError

커서가 더 이상 유효하지 않거나 트랜잭션의 동기화가 어긋나는 경우 등 데이터베이스가 내부 오류를 만났을 때 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

`InternalError`는 때로 데이터베이스 연결이 끊어지거나 데이터베이스에 연결할 수 없는 상황에서 드라이버가 일으킵니다. 이를 다루는 방법에 관한 팁은 [연결 끊김 다루기](core/pooling.md#pool-disconnects) 섹션을 참고하세요.

### ProgrammingError

테이블을 찾을 수 없거나 이미 존재하는 경우, SQL 문의 구문 오류, 잘못된 수의 매개변수를 지정한 경우 등 프로그래밍 오류에 대해 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

`ProgrammingError`는 때로 데이터베이스 연결이 끊어지거나 데이터베이스에 연결할 수 없는 상황에서 드라이버가 일으킵니다. 이를 다루는 방법에 관한 팁은 [연결 끊김 다루기](core/pooling.md#pool-disconnects) 섹션을 참고하세요.

### NotSupportedError

트랜잭션을 지원하지 않거나 트랜잭션이 꺼져 있는 연결에 .rollback()을 요청하는 것처럼, 데이터베이스가 지원하지 않는 메서드나 데이터베이스 API를 사용한 경우 발생하는 예외입니다.

이 오류는 [DBAPI 오류](#error-dbapi)이며 SQLAlchemy 자체가 아니라 데이터베이스 드라이버(DBAPI)에서 비롯됩니다.

## SQL 표현식 언어

### Object will not produce a cache key, Performance Implications

SQLAlchemy는 버전 1.4부터 [SQL 컴파일 캐싱 기능](core/connections.md#sql-caching)을 포함합니다. 이 기능은 Core 및 ORM SQL 구성 요소가 문의 결과를 가져오는 데 사용하는 다른 구조적 정보와 함께 문자열화된 형식을 캐시할 수 있게 하여, 다음에 구조적으로 동등한 다른 구성 요소를 사용할 때 비교적 비용이 큰 문자열 컴파일 과정을 건너뛸 수 있게 합니다. 이 시스템은 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`select()`](core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select"), [`TypeEngine`](core/type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine") 객체 등을 포함한 모든 SQL 구성 요소에 구현된 기능에 의존하여, SQL 컴파일 과정에 영향을 주는 정도까지 그 상태를 완전히 나타내는 **캐시 키**를 만듭니다.

문제의 경고가 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체처럼 널리 사용되는 객체를 가리키고, ([로깅을 사용하여 캐시 성능 추정하기](core/connections.md#sql-caching-logging)에서 설명하는 추정 기법을 사용했을 때) 내보내는 SQL 구성 요소의 대다수에 영향을 주어 애플리케이션에서 캐싱이 전반적으로 활성화되지 않는 것으로 나타나면, 이는 성능에 부정적인 영향을 주며 경우에 따라 이전 SQLAlchemy 버전에 비해 사실상 **성능 저하**를 일으킬 수 있습니다. FAQ의 [1.4 및/또는 2.x로 업그레이드한 후 애플리케이션이 느려진 이유는 무엇인가요?](faq/performance.md#faq-new-caching)에서 이를 더 자세히 다룹니다.

#### 조금이라도 의심스러우면 캐싱은 스스로 비활성화됩니다

캐싱은 문의 **완전한 구조**를 **일관된** 방식으로 정확하게 나타내는 캐시 키를 생성할 수 있는 것에 의존합니다. 특정 SQL 구성 요소(또는 타입)에 적절한 캐시 키를 생성할 수 있게 하는 적절한 지시가 없으면 캐싱을 안전하게 활성화할 수 없습니다.

- 캐시 키는 **완전한 구조**를 나타내야 합니다. 그 구성 요소의 별도 인스턴스 두 개를 사용하면 서로 다른 SQL이 렌더링될 수 있는 경우, 첫 번째 요소와 두 번째 요소의 뚜렷한 차이를 담지 않는 캐시 키를 사용하여 첫 번째 인스턴스에 대한 SQL을 캐시하면 두 번째 인스턴스에 대해 잘못된 SQL이 캐시되고 렌더링됩니다.
- 캐시 키는 **일관되어야** 합니다. 구성 요소가 리터럴 값처럼 매번 바뀌는 상태를 나타내어 모든 인스턴스마다 고유한 SQL을 만든다면, 이 구성 요소도 캐시하기에 안전하지 않습니다. 구성 요소를 반복해서 사용하면 다시 사용되지 않을 고유한 SQL 문자열로 문 캐시가 빠르게 가득 차서 캐시의 목적을 무너뜨리기 때문입니다.

위의 두 가지 이유로 SQLAlchemy의 캐싱 시스템은 객체에 대응하는 SQL을 캐시할지 결정하는 데 **매우 보수적입니다**.

#### 캐싱에 관한 단언 어트리뷰트

경고는 아래의 기준에 따라 내보내집니다. 각각에 관한 자세한 내용은 [1.4 및/또는 2.x로 업그레이드한 후 애플리케이션이 느려진 이유는 무엇인가요?](faq/performance.md#faq-new-caching) 섹션을 참고하세요.

- [`Dialect`](core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 자체(즉 `postgresql+psycopg2://`처럼 [`create_engine()`](core/engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")에 전달하는 URL의 첫 부분으로 지정하는 모듈)는 캐싱을 올바르게 지원하도록 검토되고 테스트되었음을 나타내야 하며, 이는 [`Dialect.supports_statement_cache`](core/internals.md#sqlalchemy.engine.Dialect.supports_statement_cache "sqlalchemy.engine.Dialect.supports_statement_cache") 어트리뷰트를 `True`로 설정하여 나타냅니다. 서드파티 방언을 사용할 때는, 방언의 관리자가 [캐싱을 활성화할 수 있게 하는 단계](core/connections.md#engine-thirdparty-caching)를 그 방언에 적용하고 새 릴리스를 게시할 수 있도록 관리자와 상의하세요.
- [`TypeDecorator`](core/custom_types.md#sqlalchemy.types.TypeDecorator "sqlalchemy.types.TypeDecorator")나 [`UserDefinedType`](core/custom_types.md#sqlalchemy.types.UserDefinedType "sqlalchemy.types.UserDefinedType")을 상속하는 서드파티 타입이나 사용자 정의 타입은, [`ExternalType.cache_ok`](core/type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok")의 docstring에 설명된 지침에 따라 파생된 모든 서브클래스를 포함하여 정의에 [`ExternalType.cache_ok`](core/type_api.md#sqlalchemy.types.ExternalType.cache_ok "sqlalchemy.types.ExternalType.cache_ok") 어트리뷰트를 포함해야 합니다. 앞에서와 마찬가지로 이러한 데이터 타입을 서드파티 라이브러리에서 임포트한다면, 라이브러리의 관리자가 라이브러리에 필요한 변경을 제공하고 새 릴리스를 게시할 수 있도록 관리자와 상의하세요.
- [`ClauseElement`](core/foundation.md#sqlalchemy.sql.expression.ClauseElement "sqlalchemy.sql.expression.ClauseElement"), [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column"), [`Insert`](core/dml.md#sqlalchemy.sql.expression.Insert "sqlalchemy.sql.expression.Insert") 등의 클래스를 서브클래스로 만든 서드파티 SQL 구성 요소나 사용자 정의 SQL 구성 요소는, 단순한 서브클래스와 [사용자 정의 SQL 구성 요소와 컴파일 확장](core/compiler.md#sqlalchemy-ext-compiler-toplevel)과 함께 동작하도록 설계된 것을 모두 포함하여, 보통 [사용자 정의 구성 요소의 캐싱 지원 활성화하기](core/compiler.md#compilerext-caching)에서 설명하는 지침에 따라 구성 요소의 설계를 바탕으로 `True`나 `False`로 설정한 [`HasCacheKey.inherit_cache`](core/foundation.md#sqlalchemy.sql.traversals.HasCacheKey.inherit_cache "sqlalchemy.sql.traversals.HasCacheKey.inherit_cache") 어트리뷰트를 포함해야 합니다.

더 보기

[로깅을 사용하여 캐시 성능 추정하기](core/connections.md#sql-caching-logging) - 캐시 동작과 효율을 관찰하는 방법에 관한 배경 설명

[1.4 및/또는 2.x로 업그레이드한 후 애플리케이션이 느려진 이유는 무엇인가요?](faq/performance.md#faq-new-caching) - [자주 묻는 질문](faq/index.md#faq-toplevel) 섹션에 있습니다.

### Compiler StrSQLCompiler can’t render element of type <element type>

이 오류는 보통 기본 컴파일에 속하지 않는 요소를 포함하는 SQL 표현식 구성 요소를 문자열화하려고 할 때 발생하며, 이 경우 오류는 [`StrSQLCompiler`](core/internals.md#sqlalchemy.sql.compiler.StrSQLCompiler "sqlalchemy.sql.compiler.StrSQLCompiler") 클래스에 대한 것입니다. 덜 흔하게는 특정 타입의 데이터베이스 백엔드에 잘못된 종류의 SQL 표현식을 사용할 때도 발생할 수 있습니다. 이런 경우에는 `SQLCompiler`나 `sqlalchemy.dialects.postgresql.PGCompiler` 같은 다른 종류의 SQL 컴파일러 클래스 이름이 나옵니다. 아래의 안내는 “문자열화” 사용 사례에 더 구체적이지만 일반적인 배경도 설명합니다.

보통 Core SQL 구성 요소나 ORM [`Query`](orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체는 `print()`를 사용할 때처럼 직접 문자열화할 수 있습니다.

```pycon+sql
>>> from sqlalchemy import column
>>> print(column("x") == 5)
x = :x_1
```

위의 SQL 표현식을 문자열화할 때는 [`StrSQLCompiler`](core/internals.md#sqlalchemy.sql.compiler.StrSQLCompiler "sqlalchemy.sql.compiler.StrSQLCompiler") 컴파일러 클래스를 사용합니다. 이는 방언별 정보 없이 구성 요소를 문자열화할 때 호출되는 특수한 문 컴파일러입니다.

그러나 특정 종류의 데이터베이스 방언에 고유하여 [`StrSQLCompiler`](core/internals.md#sqlalchemy.sql.compiler.StrSQLCompiler "sqlalchemy.sql.compiler.StrSQLCompiler")가 문자열로 바꾸는 방법을 알지 못하는 구성 요소가 많이 있습니다. PostgreSQL의 [INSERT…ON CONFLICT(업서트)](dialects/postgresql.md#postgresql-insert-on-conflict) 구성 요소가 그 예입니다:

```python
>>> from sqlalchemy.dialects.postgresql import insert
>>> from sqlalchemy import table, column
>>> my_table = table("my_table", column("x"), column("y"))
>>> insert_stmt = insert(my_table).values(x="foo")
>>> insert_stmt = insert_stmt.on_conflict_do_nothing(index_elements=["y"])
>>> print(insert_stmt)
Traceback (most recent call last):

...

sqlalchemy.exc.UnsupportedCompilationError:
Compiler <sqlalchemy.sql.compiler.StrSQLCompiler object at 0x7f04fc17e320>
can't render element of type
<class 'sqlalchemy.dialects.postgresql.dml.OnConflictDoNothing'>
```

특정 백엔드에 고유한 구성 요소를 문자열화하려면, 올바른 컴파일러를 호출할 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체나 [`Dialect`](core/internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect") 객체를 전달하면서 [`ClauseElement.compile()`](core/foundation.md#sqlalchemy.sql.expression.ClauseElement.compile "sqlalchemy.sql.expression.ClauseElement.compile") 메서드를 사용해야 합니다. 아래에서는 PostgreSQL 방언을 사용합니다.

```pycon+sql
>>> from sqlalchemy.dialects import postgresql
>>> print(insert_stmt.compile(dialect=postgresql.dialect()))
INSERT INTO my_table (x) VALUES (%(x)s) ON CONFLICT (y) DO NOTHING
```

ORM [`Query`](orm/queryguide/query.md#sqlalchemy.orm.Query "sqlalchemy.orm.Query") 객체의 경우 `Query.statement` 접근자를 사용하여 문에 접근할 수 있습니다:

```python
statement = query.statement
print(statement.compile(dialect=postgresql.dialect()))
```

SQL 요소의 직접적인 문자열화 / 컴파일에 관한 자세한 내용은 아래의 FAQ 링크를 참고하세요.

더 보기

[SQL 표현식을 문자열로, 필요하면 바인드 매개변수를 인라인하여 렌더링하려면 어떻게 하나요?](faq/sqlexpressions.md#faq-sql-expression-string)

### TypeError: <operator> not supported between instances of ‘ColumnProperty’ and <something>

이는 보통 선언적 방식 안에서 다음과 같이 SQL 표현식의 문맥에서 [`column_property()`](orm/mapping_api.md#sqlalchemy.orm.column_property "sqlalchemy.orm.column_property") 객체나 [`deferred()`](orm/queryguide/columns.md#sqlalchemy.orm.deferred "sqlalchemy.orm.deferred") 객체를 사용하려고 할 때 자주 발생합니다:

```python
class Bar(Base):
    __tablename__ = "bar"

    id = Column(Integer, primary_key=True)
    cprop = deferred(Column(Integer))

    __table_args__ = (CheckConstraint(cprop > 5),)
```

위에서 `cprop` 어트리뷰트는 매핑되기 전에 인라인으로 사용되지만, 이 `cprop` 어트리뷰트는 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 아니라 [`ColumnProperty`](orm/internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")입니다. 이는 임시 객체이므로 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 객체의 전체 기능도, 선언적 과정이 완료되면 `Bar` 클래스에 매핑될 [`InstrumentedAttribute`](orm/internals.md#sqlalchemy.orm.InstrumentedAttribute "sqlalchemy.orm.InstrumentedAttribute") 객체의 전체 기능도 갖고 있지 않습니다.

[`ColumnProperty`](orm/internals.md#sqlalchemy.orm.ColumnProperty "sqlalchemy.orm.ColumnProperty")에는 일부 열 중심 문맥에서 동작할 수 있게 하는 `__clause_element__()` 메서드가 있지만, 위에서 보여 준 것과 같은 개방형 비교 문맥에서는 동작할 수 없습니다. 숫자 “5”와의 비교를 일반적인 Python 비교가 아니라 SQL 표현식으로 해석하게 할 Python `__eq__()` 메서드가 없기 때문입니다.

해결책은 [`ColumnProperty.expression`](orm/internals.md#sqlalchemy.orm.ColumnProperty.expression "sqlalchemy.orm.ColumnProperty.expression") 어트리뷰트를 사용하여 [`Column`](core/metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 직접 접근하는 것입니다:

```python
class Bar(Base):
    __tablename__ = "bar"

    id = Column(Integer, primary_key=True)
    cprop = deferred(Column(Integer))

    __table_args__ = (CheckConstraint(cprop.expression > 5),)
```

### A value is required for bind parameter <x> (in parameter group <y>)

이 오류는 문이 암묵적으로나 명시적으로 [`bindparam()`](core/sqlelement.md#sqlalchemy.sql.expression.bindparam "sqlalchemy.sql.expression.bindparam")을 사용하면서 문을 실행할 때 값을 제공하지 않으면 발생합니다:

```python
stmt = select(table.c.column).where(table.c.id == bindparam("my_param"))

result = conn.execute(stmt)
```

위에서는 매개변수 “my_param”에 값이 제공되지 않았습니다. 올바른 방식은 값을 제공하는 것입니다:

```python
result = conn.execute(stmt, {"my_param": 12})
```

메시지가 “a value is required for bind parameter <x> in parameter group <y>” 형식이면, 이 메시지는 “executemany” 스타일의 실행을 가리킵니다. 이 경우 문은 보통 INSERT, UPDATE, DELETE이며 매개변수 목록이 전달됩니다. 이 형식에서 문은 인수 목록에 주어진 모든 매개변수에 대한 매개변수 위치를 포함하도록 동적으로 생성될 수 있으며, 그 위치를 결정하는 데 **첫 번째 매개변수 집합**을 사용합니다.

예를 들어 아래의 문은 첫 번째 매개변수 집합을 바탕으로 “a”, “b”, “c” 매개변수를 요구하도록 계산됩니다. 이 이름은 목록의 각 매개변수 집합에 사용할 문의 최종 문자열 형식을 결정합니다. 두 번째 항목에는 “b”가 없으므로 이 오류가 발생합니다:

```python
m = MetaData()
t = Table("t", m, Column("a", Integer), Column("b", Integer), Column("c", Integer))

e.execute(
    t.insert(),
    [
        {"a": 1, "b": 2, "c": 3},
        {"a": 2, "c": 4},
        {"a": 3, "b": 4, "c": 5},
    ],
)
```

```python
sqlalchemy.exc.StatementError: (sqlalchemy.exc.InvalidRequestError)
A value is required for bind parameter 'b', in parameter group 1
[SQL: u'INSERT INTO t (a, b, c) VALUES (?, ?, ?)']
[parameters: [{'a': 1, 'c': 3, 'b': 2}, {'a': 2, 'c': 4}, {'a': 3, 'c': 5, 'b': 4}]]
```

“b”가 필요하므로 INSERT가 진행될 수 있도록 `None`으로 전달하세요:

```python
e.execute(
    t.insert(),
    [
        {"a": 1, "b": 2, "c": 3},
        {"a": 2, "b": None, "c": 4},
        {"a": 3, "b": 4, "c": 5},
    ],
)
```

더 보기

[매개변수 보내기](tutorial/dbapi_transactions.md#tutorial-sending-parameters)

### Expected FROM clause, got Select. To create a FROM clause, use the .subquery() method

이는 SQLAlchemy 1.4에서 이루어진 변경을 가리킵니다. 이제 [`select()`](core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 같은 함수가 생성한 SELECT 문은 물론, union과 텍스트 SELECT 표현식 등도 더 이상 [`FromClause`](core/selectable.md#sqlalchemy.sql.expression.FromClause "sqlalchemy.sql.expression.FromClause") 객체로 간주되지 않으며, 먼저 [`Subquery`](core/selectable.md#sqlalchemy.sql.expression.Subquery "sqlalchemy.sql.expression.Subquery")로 감싸지 않고는 다른 SELECT 문의 FROM 절에 직접 놓을 수 없습니다. 이는 Core의 중대한 개념적 변경이며 전체 근거는 [A SELECT statement is no longer implicitly considered to be a FROM clause](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4617)에서 설명합니다.

다음과 같은 예가 있다고 합시다:

```python
m = MetaData()
t = Table("t", m, Column("a", Integer), Column("b", Integer), Column("c", Integer))
stmt = select(t)
```

위에서 `stmt`는 SELECT 문을 나타냅니다. 이 오류는 `stmt`를 다른 SELECT의 FROM 절로 직접 사용하려고 할 때, 예를 들어 여기에서 선택하려고 할 때 발생합니다:

```python
new_stmt_1 = select(stmt)
```

또는 JOIN 같은 FROM 절에서 사용하려고 할 때도 발생합니다:

```python
new_stmt_2 = select(some_table).select_from(some_table.join(stmt))
```

이전 버전의 SQLAlchemy에서는 SELECT를 다른 SELECT 안에서 사용하면 괄호로 묶인 이름 없는 서브쿼리가 만들어졌습니다. MySQL과 PostgreSQL 같은 데이터베이스는 FROM 절의 서브쿼리에 이름이 지정된 별칭이 있어야 하므로, 대부분의 경우 이 형식의 SQL은 그다지 유용하지 않습니다. 따라서 [`SelectBase.alias()`](core/selectable.md#sqlalchemy.sql.expression.SelectBase.alias "sqlalchemy.sql.expression.SelectBase.alias") 메서드나, 1.4부터는 [`SelectBase.subquery()`](core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery") 메서드를 사용하여 이를 만들어야 합니다. 다른 데이터베이스에서도, 이후 서브쿼리 안의 열 이름을 참조할 때의 모호함을 해소하려면 서브쿼리에 이름이 있는 것이 훨씬 더 명확합니다.

위의 실질적인 이유 외에도 이 변경을 하는 SQLAlchemy 중심의 다른 이유가 많이 있습니다. 따라서 위 두 문의 올바른 형식에는 [`SelectBase.subquery()`](core/selectable.md#sqlalchemy.sql.expression.SelectBase.subquery "sqlalchemy.sql.expression.SelectBase.subquery")의 사용이 필요합니다:

```python
subq = stmt.subquery()

new_stmt_1 = select(subq)

new_stmt_2 = select(some_table).select_from(some_table.join(subq))
```

더 보기

[A SELECT statement is no longer implicitly considered to be a FROM clause](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-4617)

### An alias is being generated automatically for raw clauseelement

버전 1.4.26에 추가.

이 사용 중단 경고는 레거시 [`Query.join()`](orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드와 [2.0 스타일](glossary.md#term-2.0-style) [`Select.join()`](core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드에 적용되는, 매우 오래되고 아마도 잘 알려지지 않은 패턴을 가리킵니다. 이 패턴에서는 조인을 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship")을 기준으로 나타낼 수 있지만, 대상은 매핑된 클래스나 [`aliased()`](orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소 같은 ORM 엔티티가 아니라 클래스가 매핑된 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이나 다른 Core selectable입니다:

```python
a1 = Address.__table__

q = (
    s.query(User)
    .join(a1, User.addresses)
    .filter(Address.email_address == "ed@foo.com")
    .all()
)
```

위의 패턴은 Core [`Join`](core/selectable.md#sqlalchemy.sql.expression.Join "sqlalchemy.sql.expression.Join") 객체나 [`Alias`](core/selectable.md#sqlalchemy.sql.expression.Alias "sqlalchemy.sql.expression.Alias") 객체 같은 임의의 selectable도 허용하지만, 이 요소의 자동 적응이 없으므로 Core 요소를 직접 참조해야 합니다:

```python
a1 = Address.__table__.alias()

q = (
    s.query(User)
    .join(a1, User.addresses)
    .filter(a1.c.email_address == "ed@foo.com")
    .all()
)
```

조인 대상을 지정하는 올바른 방법은 항상 매핑된 클래스 자체나 [`aliased`](orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 사용하는 것이며, 후자의 경우 [`PropComparator.of_type()`](orm/internals.md#sqlalchemy.orm.PropComparator.of_type "sqlalchemy.orm.PropComparator.of_type") 수정자를 사용하여 별칭을 설정합니다:

```python
# normal join to relationship entity
q = s.query(User).join(User.addresses).filter(Address.email_address == "ed@foo.com")

# name Address target explicitly, not necessary but legal
q = (
    s.query(User)
    .join(Address, User.addresses)
    .filter(Address.email_address == "ed@foo.com")
)
```

별칭에 조인하기:

```python
from sqlalchemy.orm import aliased

a1 = aliased(Address)

# of_type() form; recommended
q = (
    s.query(User)
    .join(User.addresses.of_type(a1))
    .filter(a1.email_address == "ed@foo.com")
)

# target, onclause form
q = s.query(User).join(a1, User.addresses).filter(a1.email_address == "ed@foo.com")
```

### An alias is being generated automatically due to overlapping tables

버전 1.4.26에 추가.

이 경고는 보통 조인된 테이블 상속을 포함하는 매핑에 대해 [`Select.join()`](core/selectable.md#sqlalchemy.sql.expression.Select.join "sqlalchemy.sql.expression.Select.join") 메서드나 레거시 [`Query.join()`](orm/queryguide/query.md#sqlalchemy.orm.Query.join "sqlalchemy.orm.Query.join") 메서드를 사용하여 쿼리할 때 발생합니다. 문제는 공통 기반 테이블을 공유하는 두 조인된 상속 모델 사이에 조인할 때, 한쪽에 별칭을 적용하지 않으면 두 엔티티 사이에 올바른 SQL JOIN을 구성할 수 없다는 것입니다. SQLAlchemy는 조인의 오른쪽에 별칭을 적용합니다. 예를 들어 다음과 같은 조인된 상속 매핑이 있다고 합시다:

```python
class Employee(Base):
    __tablename__ = "employee"
    id = Column(Integer, primary_key=True)
    manager_id = Column(ForeignKey("manager.id"))
    name = Column(String(50))
    type = Column(String(50))

    reports_to = relationship("Manager", foreign_keys=manager_id)

    __mapper_args__ = {
        "polymorphic_identity": "employee",
        "polymorphic_on": type,
    }

class Manager(Employee):
    __tablename__ = "manager"
    id = Column(Integer, ForeignKey("employee.id"), primary_key=True)

    __mapper_args__ = {
        "polymorphic_identity": "manager",
        "inherit_condition": id == Employee.id,
    }
```

위의 매핑에는 `Employee` 클래스와 `Manager` 클래스 사이의 관계가 포함되어 있습니다. 두 클래스 모두 “employee” 데이터베이스 테이블을 사용하므로, SQL 관점에서 이는 [자기 참조 관계](orm/self_referential.md#self-referential)입니다. 조인을 사용하여 `Employee` 모델과 `Manager` 모델 모두에서 쿼리하려면, SQL 수준에서 쿼리에 “employee” 테이블이 두 번 포함되어야 하므로 별칭을 지정해야 합니다. SQLAlchemy ORM을 사용하여 이런 조인을 만들면 다음과 같은 SQL을 얻습니다.

```pycon+sql
>>> stmt = select(Employee, Manager).join(Employee.reports_to)
>>> print(stmt)
SELECT employee.id, employee.manager_id, employee.name,
employee.type, manager_1.id AS id_1, employee_1.id AS id_2,
employee_1.manager_id AS manager_id_1, employee_1.name AS name_1,
employee_1.type AS type_1
FROM employee JOIN
(employee AS employee_1 JOIN manager AS manager_1 ON manager_1.id = employee_1.id)
ON manager_1.id = employee.manager_id
```

위에서 SQL은 쿼리의 `Employee` 엔티티를 나타내는 `employee` 테이블에서(FROM) 선택합니다. 그런 다음 오른쪽에 중첩된 조인인 `employee AS employee_1 JOIN manager AS manager_1`에 조인하며, 여기에는 `employee` 테이블이 익명 별칭 `employee_1`로 다시 나옵니다. 이것이 경고 메시지가 가리키는 ‘별칭의 자동 생성’입니다.

SQLAlchemy가 각각 `Employee` 객체와 `Manager` 객체를 포함하는 ORM 행을 로드할 때, ORM은 위의 `employee_1` 테이블 별칭과 `manager_1` 테이블 별칭에서 나온 행을 별칭이 없는 `Manager` 클래스의 행으로 맞추어야 합니다. 이 과정은 내부적으로 복잡하며 모든 API 기능을 수용하지 못합니다. 특히 여기서 보여 준 것보다 더 깊이 중첩된 쿼리에서 [`contains_eager()`](orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 같은 즉시 로딩 기능을 사용하려고 할 때 그렇습니다. 이 패턴은 더 복잡한 시나리오에서 신뢰할 수 없고 예상하고 따라가기 어려운 암묵적 결정을 포함하므로, 경고를 내보내며 이 패턴을 레거시 기능으로 간주할 수 있습니다. 이 쿼리를 작성하는 더 나은 방법은 다른 모든 자기 참조 관계에 적용되는 것과 같은 패턴을 사용하는 것, 즉 [`aliased()`](orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 구성 요소를 명시적으로 사용하는 것입니다. 조인된 상속과 다른 조인 중심 매핑에서는 보통 [`aliased.flat`](orm/queryguide/api.md#sqlalchemy.orm.aliased.params.flat "sqlalchemy.orm.aliased") 매개변수의 사용을 추가하는 것이 바람직합니다. 이 매개변수를 사용하면 조인을 새 서브쿼리에 넣는 대신 조인 안의 개별 테이블에 별칭을 적용하여 둘 이상의 테이블의 JOIN에 별칭을 지정할 수 있습니다.

```pycon+sql
>>> from sqlalchemy.orm import aliased
>>> manager_alias = aliased(Manager, flat=True)
>>> stmt = select(Employee, manager_alias).join(Employee.reports_to.of_type(manager_alias))
>>> print(stmt)
SELECT employee.id, employee.manager_id, employee.name,
employee.type, manager_1.id AS id_1, employee_1.id AS id_2,
employee_1.manager_id AS manager_id_1, employee_1.name AS name_1,
employee_1.type AS type_1
FROM employee JOIN
(employee AS employee_1 JOIN manager AS manager_1 ON manager_1.id = employee_1.id)
ON manager_1.id = employee.manager_id
```

그런 다음 [`contains_eager()`](orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager")를 사용하여 `reports_to` 어트리뷰트를 채우려면 별칭을 참조합니다:

```python
>>> stmt = (
...     select(Employee)
...     .join(Employee.reports_to.of_type(manager_alias))
...     .options(contains_eager(Employee.reports_to.of_type(manager_alias)))
... )
```

명시적인 [`aliased()`](orm/queryguide/api.md#sqlalchemy.orm.aliased "sqlalchemy.orm.aliased") 객체를 사용하지 않으면, ORM이 매우 중첩된 문맥에서 “자동 별칭 지정”을 하는 더 중첩된 일부 경우에 [`contains_eager()`](orm/queryguide/relationships.md#sqlalchemy.orm.contains_eager "sqlalchemy.orm.contains_eager") 옵션이 데이터를 어디에서 가져와야 하는지 알 수 있는 충분한 문맥을 갖지 못합니다. 따라서 이 기능에 의존하지 말고 SQL 구성을 가능한 한 명시적으로 유지하는 것이 가장 좋습니다.

## 객체 관계 매핑

### IllegalStateChangeError와 동시성 예외

SQLAlchemy 2.0에서는 [Session raises proactively when illegal concurrent or reentrant access is detected](https://docs.sqlalchemy.org/en/21/changelog/whatsnew_20.html#change-7433)에서 설명하는 새 시스템을 도입했습니다. 이 시스템은 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 객체의 개별 인스턴스, 나아가 [`AsyncSession`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession") 프록시 객체에 대해 동시에 메서드가 호출되는 것을 사전에 감지합니다. 이러한 동시 접근 호출은 전적으로는 아니지만 보통, 접근을 동기화하지 않고 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 인스턴스 하나를 여러 동시 스레드 사이에서 공유하거나, 비슷하게 [`AsyncSession`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 인스턴스 하나를 여러 동시 작업 사이에서 공유할 때(`asyncio.gather()` 같은 함수를 사용하는 경우 등) 발생합니다. 이러한 사용 패턴은 이 객체들의 적절한 사용법이 아닙니다. SQLAlchemy가 구현하는 사전 경고 시스템이 없더라도 객체 안에 유효하지 않은 상태가 만들어져, 데이터베이스 연결 자체의 드라이버 수준 오류를 포함한 디버깅하기 어려운 오류가 발생합니다.

[`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 [`AsyncSession`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")의 인스턴스는 메서드 호출에 대한 **내장 동기화가 없는 가변 상태 저장 객체**이며, 객체가 바인딩된 특정 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이나 [`AsyncEngine`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine")에 대해 한 번에 하나의 데이터베이스 연결에서 **진행 중인 하나의 데이터베이스 트랜잭션**을 나타냅니다(이 객체들은 모두 한 번에 여러 엔진에 바인딩되는 것을 지원하지만, 이 경우에도 트랜잭션의 범위 안에서는 엔진마다 하나의 연결만 사용된다는 점에 유의하세요). 하나의 데이터베이스 트랜잭션은 동시 SQL 명령의 적절한 대상이 아닙니다. 대신 동시 데이터베이스 작업을 실행하는 애플리케이션은 동시 트랜잭션을 사용해야 합니다. 따라서 이 객체들에 대해서는 스레드마다 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session"), 또는 작업마다 [`AsyncSession`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")을 사용하는 것이 적절한 패턴입니다.

동시성에 관한 자세한 배경 설명은 [Session은 스레드 안전한가요? AsyncSession을 동시 작업에서 공유해도 안전한가요?](orm/session_basics.md#session-faq-threadsafe) 섹션을 참고하세요.

### Parent instance <x> is not bound to a Session; (lazy load/deferred load/refresh/etc.) operation cannot proceed

이는 ORM을 다룰 때 아마도 가장 흔한 오류 메시지이며, ORM이 널리 사용하는 [지연 로딩](glossary.md#term-lazy-loading)이라는 기법의 성격 때문에 발생합니다. 지연 로딩은 ORM이 영속화한 객체가 데이터베이스 자체에 대한 프록시를 유지하여, 객체의 여러 어트리뷰트에 접근할 때 그 값을 데이터베이스에서 *지연하여* 가져올 수 있게 하는 흔한 객체 관계 패턴입니다. 이 방식의 장점은 모든 어트리뷰트나 관련 데이터를 한꺼번에 로드하지 않고도 데이터베이스에서 객체를 가져올 수 있고, 대신 요청된 데이터만 그 시점에 전달할 수 있다는 것입니다. 주된 단점은 기본적으로 장점을 뒤집은 것으로, 모든 경우에 특정 데이터 집합이 필요한 것으로 알려진 객체를 많이 로드한다면 그 추가 데이터를 조금씩 로드하는 것은 낭비라는 점입니다.

일반적인 효율 문제 외에 지연 로딩의 또 다른 주의 사항은, 지연 로딩이 진행되려면 상태를 가져올 수 있도록 객체가 **Session과 계속 연관되어 있어야** 한다는 것입니다. 이 오류 메시지는 객체가 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과의 연관이 해제된 상태에서 데이터베이스에서 데이터를 지연 로드하도록 요청받고 있다는 뜻입니다.

객체가 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에서 분리되는 가장 흔한 이유는, 보통 [`Session.close()`](orm/session_api.md#sqlalchemy.orm.Session.close "sqlalchemy.orm.Session.close") 메서드를 통해 세션 자체가 닫힌 것입니다. 그 후에도 객체는 계속 살아서 추가로 접근됩니다. 웹 애플리케이션 안에서는 객체가 서버 측 템플릿 엔진에 전달되어, 로드할 수 없는 추가 어트리뷰트를 요청받는 경우가 매우 많습니다.

이 오류의 완화는 다음 기법으로 합니다.

- **분리된 객체를 두지 않으려고 하세요. 세션을 너무 일찍 닫지 마세요** - 애플리케이션이 관련 객체를 다른 시스템에 넘기기 전에 트랜잭션을 닫고, 그 시스템이 이 오류로 실패하는 경우가 많습니다. 때로는 트랜잭션을 그렇게 빨리 닫을 필요가 없습니다. 웹 애플리케이션이 뷰를 렌더링하기 전에 트랜잭션을 닫는 것이 한 예입니다. 이는 종종 “올바름”이라는 이름으로 이루어지지만, “캡슐화”를 잘못 적용한 것으로 볼 수 있습니다. 이 용어는 실제 동작이 아니라 코드 구성을 가리키기 때문입니다. ORM 객체를 사용하는 템플릿은 데이터베이스 로직을 호출자에게서 캡슐화하는 [프록시 패턴](https://en.wikipedia.org/wiki/Proxy_pattern)을 활용하는 것입니다. 객체의 수명이 끝날 때까지 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 열어 둘 수 있다면 이것이 가장 좋은 방식입니다.
- **그렇지 않으면 필요한 모든 것을 미리 로드하세요** - 특히 같은 프로세스에 있더라도 같은 문맥에서 실행할 수 없는 다른 시스템에 객체를 넘겨야 하는 더 복잡한 애플리케이션에서는, 트랜잭션을 열어 두는 것이 불가능한 경우가 매우 많습니다. 이 경우 애플리케이션은 [분리된(detached)](glossary.md#term-detached) 객체를 다룰 준비를 해야 하며, 객체가 필요한 것을 미리 갖추도록 [즉시 로딩](glossary.md#term-eager-loading)을 적절히 사용해야 합니다.
- **그리고 중요한 것으로, expire_on_commit을 False로 설정하세요** - 분리된 객체를 사용할 때 객체가 데이터를 다시 로드해야 하는 가장 흔한 이유는 마지막 [`Session.commit()`](orm/session_api.md#sqlalchemy.orm.Session.commit "sqlalchemy.orm.Session.commit") 호출에서 만료되었기 때문입니다. 분리된 객체를 다룰 때는 이 만료를 사용하지 않아야 하므로 [`Session.expire_on_commit`](orm/session_api.md#sqlalchemy.orm.Session.params.expire_on_commit "sqlalchemy.orm.Session") 매개변수를 `False`로 설정하세요. 트랜잭션 밖에서 객체가 만료되지 않게 하면, 로드된 데이터가 그대로 남아 있어 그 데이터에 접근할 때 추가 지연 로드가 발생하지 않습니다.

  또한 [`Session.rollback()`](orm/session_api.md#sqlalchemy.orm.Session.rollback "sqlalchemy.orm.Session.rollback") 메서드는 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 모든 내용을 무조건 만료시키므로, 오류가 아닌 시나리오에서는 이 역시 피해야 한다는 점에 유의하세요.

  더 보기

  [관계 로딩 기법](orm/queryguide/relationships.md#loading-toplevel) - 즉시 로딩과 다른 관계 중심 로딩 기법에 관한 자세한 문서

  [커밋](orm/session_basics.md#session-committing) - 세션 커밋에 관한 배경 설명

  [새로 고침 / 만료](orm/session_state_management.md#session-expire) - 어트리뷰트 만료에 관한 배경 설명

### This Session’s transaction has been rolled back due to a previous exception during flush

[플러시](orm/session_basics.md#session-flushing)에서 설명하는 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")의 플러시 과정은 내부 일관성을 유지하기 위해 오류를 만나면 데이터베이스 트랜잭션을 롤백합니다. 그러나 이런 일이 발생하면 세션의 트랜잭션은 이제 “비활성” 상태가 되며, 실패가 발생하지 않았을 경우 명시적으로 커밋해야 하는 것과 같은 방식으로, 호출하는 애플리케이션이 명시적으로 롤백해야 합니다.

이는 ORM을 사용할 때 흔한 오류이며, 보통 아직 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 작업을 둘러싼 올바른 “틀”이 없는 애플리케이션에 해당합니다. 자세한 내용은 FAQ의 [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](faq/sessions.md#faq-session-rollback)에 설명되어 있습니다.

### For relationship <relationship>, delete-orphan cascade is normally configured only on the “one” side of a one-to-many relationship, and not on the “many” side of a many-to-one or many-to-many relationship.

이 오류는 다음과 같이 다대일 관계나 다대다 관계에 “delete-orphan” [캐스케이드](orm/cascades.md#unitofwork-cascades)를 설정하면 발생합니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

    bs = relationship("B", back_populates="a")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

    # this will emit the error message when the mapper
    # configuration step occurs
    a = relationship("A", back_populates="bs", cascade="all, delete-orphan")

configure_mappers()
```

위에서 `B.a`의 “delete-orphan” 설정은 특정 `A`를 참조하는 모든 `B` 객체가 삭제될 때 그 `A`도 삭제되어야 한다는 의도를 나타냅니다. 즉 삭제되는 “고아”는 `A` 객체이며, 이를 참조하는 모든 `B`가 삭제될 때 “고아”가 된다는 것을 표현합니다.

“delete-orphan” 캐스케이드 모델은 이 기능을 지원하지 않습니다. “고아”에 대한 고려는, 이 한 번의 삭제로 이제 “고아가 된” 0개 이상의 객체를 참조하는 객체 하나의 삭제를 기준으로만 이루어지며, 그 결과 고아가 된 객체도 삭제됩니다. 다시 말해 고아마다 단 하나의 “부모” 객체가 제거되는 것을 바탕으로 “고아”의 생성을 추적하도록만 설계되었습니다. 이는 “일” 쪽 객체의 삭제가 이어서 “다” 쪽 관련 항목의 삭제를 일으키는 일대다 관계에서 자연스러운 경우입니다.

이 기능을 지원하는 위의 매핑은 대신 캐스케이드 설정을 일대다 쪽에 두며, 다음과 같습니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

    bs = relationship("B", back_populates="a", cascade="all, delete-orphan")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

    a = relationship("A", back_populates="bs")
```

여기에는 `A`가 삭제될 때 이것이 참조하는 모든 `B` 객체도 삭제된다는 의도가 표현되어 있습니다.

이어서 오류 메시지는 [`relationship.single_parent`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 플래그의 사용을 제안합니다. 이 플래그는 많은 객체가 특정 객체를 참조할 수 있는 관계에서, 실제로는 한 번에 **하나의** 객체만 이를 참조하도록 강제하는 데 사용할 수 있습니다. 이는 외래 키 관계는 “다” 컬렉션을 암시하지만 실제로는 한 번에 하나의 객체만 주어진 대상 객체를 참조하는, 레거시이거나 덜 이상적인 데이터베이스 스키마에 사용합니다. 이 흔하지 않은 시나리오는 위의 예를 기준으로 다음과 같이 보여 줄 수 있습니다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

    bs = relationship("B", back_populates="a")

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

    a = relationship(
        "A",
        back_populates="bs",
        single_parent=True,
        cascade="all, delete-orphan",
    )
```

그러면 위의 구성은 `B.a` 관계의 범위 안에서 한 번에 하나의 `B`만 `A`와 연관될 수 있도록 강제하는 검증기를 설치합니다:

```python
>>> b1 = B()
>>> b2 = B()
>>> a1 = A()
>>> b1.a = a1
>>> b2.a = a1
sqlalchemy.exc.InvalidRequestError: Instance <A at 0x7eff44359350> is
already associated with an instance of <class '__main__.B'> via its
B.a attribute, and is only allowed a single parent.
```

이 검증기는 범위가 제한적이며, 다른 방향을 통해 여러 “부모”가 만들어지는 것을 막지는 않는다는 점에 유의하세요. 예를 들어 `A.bs`를 기준으로 한 같은 설정은 감지하지 못합니다.

```pycon+sql
>>> a1.bs = [b1, b2]
>>> session.add_all([a1, b1, b2])
>>> session.commit()
INSERT INTO a DEFAULT VALUES
()
INSERT INTO b (a_id) VALUES (?)
(1,)
INSERT INTO b (a_id) VALUES (?)
(1,)
```

그러나 이후에는 예상대로 진행되지 않습니다. “delete-orphan” 캐스케이드는 계속 **하나의** 주 객체를 기준으로 동작하므로, `B` 객체 중 **어느 하나라도** 삭제하면 `A`가 삭제되기 때문입니다. 다른 `B`는 그대로 남으며, ORM은 보통 외래 키 어트리뷰트를 NULL로 설정할 만큼 똑똑하지만 이는 대개 원하는 결과가 아닙니다.

```pycon+sql
>>> session.delete(b1)
>>> session.commit()
UPDATE b SET a_id=? WHERE b.id = ?
(None, 2)
DELETE FROM b WHERE b.id = ?
(1,)
DELETE FROM a WHERE a.id = ?
(1,)
COMMIT
```

위의 모든 예에서 비슷한 논리가 다대다 관계의 계산에도 적용됩니다. 다대다 관계의 한쪽에 single_parent=True를 설정하면 그쪽은 “delete-orphan” 캐스케이드를 사용할 수 있습니다. 그러나 다대다 관계의 요점은 어느 방향으로든 많은 객체가 하나의 객체를 참조할 수 있게 하는 것이므로, 이것이 실제로 원하는 것일 가능성은 매우 낮습니다.

전반적으로 “delete-orphan” 캐스케이드는 보통 일대다 관계의 “일” 쪽에 적용하여 “다” 쪽의 객체를 삭제하게 하며, 그 반대가 아닙니다.

더 보기

[캐스케이드](orm/cascades.md#unitofwork-cascades)

[delete-orphan](orm/cascades.md#cascade-delete-orphan)

[Instance <instance> is already associated with an instance of <instance> via its <attribute> attribute, and is only allowed a single parent.](#error-bbf1)

### Instance <instance> is already associated with an instance of <instance> via its <attribute> attribute, and is only allowed a single parent.

이 오류는 [`relationship.single_parent`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 플래그를 사용하는데 둘 이상의 객체가 한 번에 객체의 “부모”로 할당되면 내보내집니다.

다음 매핑이 있다고 합시다:

```python
class A(Base):
    __tablename__ = "a"

    id = Column(Integer, primary_key=True)

class B(Base):
    __tablename__ = "b"
    id = Column(Integer, primary_key=True)
    a_id = Column(ForeignKey("a.id"))

    a = relationship(
        "A",
        single_parent=True,
        cascade="all, delete-orphan",
    )
```

이 의도는 한 번에 하나를 넘는 `B` 객체가 특정 `A` 객체를 참조할 수 없음을 나타냅니다:

```python
>>> b1 = B()
>>> b2 = B()
>>> a1 = A()
>>> b1.a = a1
>>> b2.a = a1
sqlalchemy.exc.InvalidRequestError: Instance <A at 0x7eff44359350> is
already associated with an instance of <class '__main__.B'> via its
B.a attribute, and is only allowed a single parent.
```

이 오류가 예기치 않게 발생한다면, 보통 [For relationship <relationship>, delete-orphan cascade is normally configured only on the “one” side of a one-to-many relationship, and not on the “many” side of a many-to-one or many-to-many relationship.](#error-bbf0)에서 설명하는 오류 메시지에 대응하여 [`relationship.single_parent`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.single_parent "sqlalchemy.orm.relationship") 플래그를 적용했기 때문이며, 실제 문제는 “delete-orphan” 캐스케이드 설정을 잘못 이해한 것입니다. 자세한 내용은 해당 메시지를 참고하세요.

더 보기

[For relationship <relationship>, delete-orphan cascade is normally configured only on the “one” side of a one-to-many relationship, and not on the “many” side of a many-to-one or many-to-many relationship.](#error-bbf0)

### relationship X will copy column Q to column P, which conflicts with relationship(s): ‘Y’

이 경고는 둘 이상의 관계가 플러시할 때 같은 열에 데이터를 쓰지만, ORM에 이러한 관계를 함께 조율할 수단이 없는 경우를 가리킵니다. 세부 사항에 따라 해결책은 두 관계가 [`relationship.back_populates`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 사용하여 서로를 참조해야 하는 것일 수도 있고, 하나 이상의 관계를 [`relationship.viewonly`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.viewonly "sqlalchemy.orm.relationship")로 구성하여 충돌하는 쓰기를 막아야 하는 것일 수도 있으며, 때로는 구성이 전적으로 의도된 것이어서 [`relationship.overlaps`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.overlaps "sqlalchemy.orm.relationship")를 구성하여 각 경고를 끄는 것일 수도 있습니다.

[`relationship.back_populates`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")가 빠진 전형적인 예로 다음 매핑이 있다고 합시다:

```python
class Parent(Base):
    __tablename__ = "parent"
    id = Column(Integer, primary_key=True)
    children = relationship("Child")

class Child(Base):
    __tablename__ = "child"
    id = Column(Integer, primary_key=True)
    parent_id = Column(ForeignKey("parent.id"))
    parent = relationship("Parent")
```

위의 매핑은 다음 경고를 생성합니다.

```text
SAWarning: relationship 'Child.parent' will copy column parent.id to column child.parent_id,
which conflicts with relationship(s): 'Parent.children' (copies parent.id to child.parent_id).
```

`Child.parent` 관계와 `Parent.children` 관계가 충돌하는 것으로 보입니다. 해결책은 [`relationship.back_populates`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.back_populates "sqlalchemy.orm.relationship")를 적용하는 것입니다:

```python
class Parent(Base):
    __tablename__ = "parent"
    id = Column(Integer, primary_key=True)
    children = relationship("Child", back_populates="parent")

class Child(Base):
    __tablename__ = "child"
    id = Column(Integer, primary_key=True)
    parent_id = Column(ForeignKey("parent.id"))
    parent = relationship("Parent", back_populates="children")
```

“겹침” 상황이 의도적이며 해결할 수 없는 더 사용자 정의된 관계의 경우, [`relationship.overlaps`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.overlaps "sqlalchemy.orm.relationship") 매개변수에 경고가 적용되지 않아야 할 관계의 이름을 지정할 수 있습니다. 이는 보통 같은 기반 테이블에 대한 둘 이상의 관계에, 각 경우에 관련 항목을 제한하는 사용자 정의 [`relationship.primaryjoin`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.primaryjoin "sqlalchemy.orm.relationship") 조건이 포함되어 있을 때 발생합니다:

```python
class Parent(Base):
    __tablename__ = "parent"
    id = Column(Integer, primary_key=True)
    c1 = relationship(
        "Child",
        primaryjoin="and_(Parent.id == Child.parent_id, Child.flag == 0)",
        backref="parent",
        overlaps="c2, parent",
    )
    c2 = relationship(
        "Child",
        primaryjoin="and_(Parent.id == Child.parent_id, Child.flag == 1)",
        overlaps="c1, parent",
    )

class Child(Base):
    __tablename__ = "child"
    id = Column(Integer, primary_key=True)
    parent_id = Column(ForeignKey("parent.id"))

    flag = Column(Integer)
```

위에서 ORM은 `Parent.c1`, `Parent.c2`, `Child.parent` 사이의 겹침이 의도적이라는 것을 알게 됩니다.

### Object cannot be converted to ‘persistent’ state, as this identity map is no longer valid.

버전 1.4.26에 추가.

이 메시지는 ORM 객체를 산출하는 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를, 원래의 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 닫히거나 [`Session.expunge_all()`](orm/session_api.md#sqlalchemy.orm.Session.expunge_all "sqlalchemy.orm.Session.expunge_all") 메서드가 호출된 후에 순회하는 경우를 위해 추가되었습니다. [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 모든 객체를 한꺼번에 제거하면, 그 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 사용하던 내부 [아이덴티티 맵](glossary.md#term-identity-map)은 새것으로 교체되고 원래의 것은 버려집니다. 소비되지 않고 버퍼링되지 않은 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체는 이제 버려진 그 아이덴티티 맵에 대한 참조를 내부적으로 유지합니다. 따라서 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")가 소비될 때, 산출될 객체를 그 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 연관시킬 수 없습니다. 버퍼링되지 않은 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 그것이 만들어진 트랜잭션 문맥 밖에서 순회하는 것은 일반적으로 권장되지 않으므로, 이는 의도된 설계입니다:

```python
# context manager creates new Session
with Session(engine) as session_obj:
    result = sess.execute(select(User).where(User.id == 7))

# context manager is closed, so session_obj above is closed, identity
# map is replaced

# iterating the result object can't associate the object with the
# Session, raises this error.
user = result.first()
```

위의 상황은 `asyncio` ORM 확장을 사용할 때는 보통 발생하지 **않습니다**. [`AsyncSession`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncSession "sqlalchemy.ext.asyncio.AsyncSession")이 동기 스타일 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")를 반환할 때 문이 실행되면서 결과가 미리 버퍼링되기 때문입니다. 이는 추가 `await` 호출 없이 보조 즉시 로더가 호출될 수 있게 하기 위한 것입니다.

`asyncio` 확장이 하는 것과 같은 방식으로, 위의 상황에서 일반 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 결과를 미리 버퍼링하려면 다음과 같이 `prebuffer_rows` 실행 옵션을 사용할 수 있습니다:

```python
# context manager creates new Session
with Session(engine) as session_obj:
    # result internally pre-fetches all objects
    result = sess.execute(
        select(User).where(User.id == 7), execution_options={"prebuffer_rows": True}
    )

# context manager is closed, so session_obj above is closed, identity
# map is replaced

# pre-buffered objects are returned
user = result.first()

# however they are detached from the session, which has been closed
assert inspect(user).detached
assert inspect(user).session is None
```

위에서 선택된 ORM 객체는 `session_obj` 블록 안에서 완전히 생성되어 `session_obj`와 연관되고, 순회할 수 있도록 [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체 안에 버퍼링됩니다. 블록 밖에서는 `session_obj`가 닫히고 이러한 ORM 객체를 제거합니다. [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 순회하면 이 ORM 객체가 산출되지만, 원래의 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이 이들을 제거했으므로 [분리된(detached)](glossary.md#term-detached) 상태로 전달됩니다.

참고

위에서 “미리 버퍼링된” [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체와 “버퍼링되지 않은” [`Result`](core/connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result") 객체를 언급한 것은, ORM이 [DBAPI](glossary.md#term-DBAPI)에서 들어오는 원시 데이터베이스 행을 ORM 객체로 변환하는 과정을 가리킵니다. DBAPI의 대기 중인 결과를 나타내는 기반 `cursor` 객체 자체가 버퍼링되는지 여부를 뜻하는 것은 아닙니다. 그것은 본질적으로 더 낮은 버퍼링 계층이기 때문입니다. `cursor` 결과 자체의 버퍼링에 관한 배경 설명은 [서버 측 커서 사용하기(스트림 결과라고도 함)](core/connections.md#engine-stream-results) 섹션을 참고하세요.

### Type annotation can’t be interpreted for Annotated Declarative Table form

SQLAlchemy 2.0에서는 런타임에 클래스 정의 안의 [**PEP 484**](https://peps.python.org/pep-0484/) 애너테이션에서 ORM 매핑된 어트리뷰트 정보를 파생하는 새로운 [애너테이션이 지정된 선언적 테이블](orm/declarative_tables.md#orm-declarative-mapped-column) 선언적 시스템을 도입했습니다. 이 형식의 요구 사항은, 모든 ORM 애너테이션이 제대로 지정되려면 [`Mapped`](orm/internals.md#sqlalchemy.orm.Mapped "sqlalchemy.orm.Mapped")라는 제네릭 컨테이너를 사용해야 한다는 것입니다. 타이핑 지원을 위해 레거시 Mypy 확장을 사용하는 것처럼 명시적인 [**PEP 484**](https://peps.python.org/pep-0484/) 타이핑 애너테이션을 포함하는 레거시 SQLAlchemy 매핑에는, 이 제네릭을 포함하지 않는 [`relationship()`](orm/relationship_api.md#sqlalchemy.orm.relationship "sqlalchemy.orm.relationship") 등의 지시가 포함되어 있을 수 있습니다.

이를 해결하려면 클래스를 2.0 구문으로 완전히 이전할 수 있을 때까지 `__allow_unmapped__` 불리언 어트리뷰트로 표시할 수 있습니다. 예는 [Migration to 2.0 Step Six - Add __allow_unmapped__ to explicitly typed ORM models](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-step-six)의 마이그레이션 참고 사항을 참고하세요.

더 보기

[Migration to 2.0 Step Six - Add __allow_unmapped__ to explicitly typed ORM models](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-step-six) - [SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel) 문서에 있습니다.

### When transforming <cls> to a dataclass, attribute(s) originate from superclass <cls> which is not a dataclass.

이 오류는 [선언적 데이터클래스 매핑](orm/dataclasses.md#orm-declarative-native-dataclasses)에서 설명하는 SQLAlchemy ORM 매핑된 데이터클래스 기능을, 아래 예와 같이 그 자체가 데이터클래스로 선언되지 않은 믹스인 클래스나 추상 기반과 함께 사용할 때 발생합니다:

```python
from __future__ import annotations

from typing import Optional
from uuid import uuid4

from sqlalchemy import String
from sqlalchemy.orm import DeclarativeBase
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import MappedAsDataclass

class Mixin:
    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None, init=False)

class Base(DeclarativeBase, MappedAsDataclass):
    pass

class User(Base, Mixin):
    __tablename__ = "sys_user"

    uid: Mapped[str] = mapped_column(
        String(50), init=False, default_factory=uuid4, primary_key=True
    )
    username: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
```

위에서 `Mixin` 자체가 [`MappedAsDataclass`](orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 확장하지 않으므로 다음 오류가 발생합니다.

```text
sqlalchemy.exc.InvalidRequestError: When transforming <class
'__main__.User'> to a dataclass, attribute(s) 'create_user', 'update_user'
originates from superclass <class '__main__.Mixin'>, which is not a
dataclass.  When declaring SQLAlchemy Declarative Dataclasses, ensure that
all mixin classes and other superclasses which include attributes are also
a subclass of MappedAsDataclass or make use of the @unmapped_dataclass
decorator.
```

해결 방법은 `Mixin`의 시그니처에도 [`MappedAsDataclass`](orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass")를 추가하는 것입니다:

```python
class Mixin(MappedAsDataclass):
    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None, init=False)
```

[`mapped_as_dataclass()`](orm/mapping_api.md#sqlalchemy.orm.mapped_as_dataclass "sqlalchemy.orm.mapped_as_dataclass") 같은 데코레이터를 사용하여 매핑할 때는 [`unmapped_dataclass()`](orm/mapping_api.md#sqlalchemy.orm.unmapped_dataclass "sqlalchemy.orm.unmapped_dataclass")를 사용하여 믹스인을 나타낼 수 있습니다:

```python
from __future__ import annotations

from typing import Optional
from uuid import uuid4

from sqlalchemy import String
from sqlalchemy.orm import Mapped
from sqlalchemy.orm import mapped_as_dataclass
from sqlalchemy.orm import mapped_column
from sqlalchemy.orm import registry
from sqlalchemy.orm import unmapped_dataclass

@unmapped_dataclass
class Mixin:
    create_user: Mapped[int] = mapped_column()
    update_user: Mapped[Optional[int]] = mapped_column(default=None, init=False)

reg = registry()

@mapped_as_dataclass(reg)
class User(Mixin):
    __tablename__ = "sys_user"

    uid: Mapped[str] = mapped_column(
        String(50), init=False, default_factory=uuid4, primary_key=True
    )
    username: Mapped[str] = mapped_column()
    email: Mapped[str] = mapped_column()
```

Python의 [**PEP 681**](https://peps.python.org/pep-0681/) 명세는 그 자체가 데이터클래스가 아닌 데이터클래스의 슈퍼클래스에 선언된 어트리뷰트를 수용하지 않습니다. Python 데이터클래스의 동작에 따라 이런 필드는 다음 예와 같이 무시됩니다:

```python
from dataclasses import dataclass
from dataclasses import field
import inspect
from typing import Optional
from uuid import uuid4

class Mixin:
    create_user: int
    update_user: Optional[int] = field(default=None)

@dataclass
class User(Mixin):
    uid: str = field(init=False, default_factory=lambda: str(uuid4()))
    username: str
    password: str
    email: str
```

위에서 `User` 클래스는 생성자에 `create_user`를 포함하지 않으며, `update_user`를 데이터클래스 어트리뷰트로 해석하려고 하지도 않습니다. `Mixin`이 데이터클래스가 아니기 때문입니다.

Pyright와 Mypy 같은 타입 검사기는 [**PEP 681**](https://peps.python.org/pep-0681/)에 따라 무시해야 하는 이 필드를 데이터클래스 생성자의 일부로 간주하지 않으므로, 이 필드의 존재는 모호해집니다. 따라서 SQLAlchemy는 데이터클래스 계층 안에서 SQLAlchemy 매핑된 어트리뷰트가 있는 믹스인 클래스가 SQLAlchemy의 매핑되지 않은 데이터클래스 기능을 사용하는 데이터클래스여야 할 것을 요구합니다.

### Python dataclasses error encountered when creating dataclass for <classname>

[`MappedAsDataclass`](orm/mapping_api.md#sqlalchemy.orm.MappedAsDataclass "sqlalchemy.orm.MappedAsDataclass") 믹스인 클래스나 [`registry.mapped_as_dataclass()`](orm/mapping_api.md#sqlalchemy.orm.registry.mapped_as_dataclass "sqlalchemy.orm.registry.mapped_as_dataclass") 데코레이터를 사용할 때, SQLAlchemy는 대상 클래스에 데이터클래스 동작을 적용하기 위해 Python 표준 라이브러리에 있는 실제 [Python 데이터클래스](https://docs.python.org/3/library/dataclasses.html) 모듈을 사용합니다. 이 API에는 자체 오류 시나리오가 있으며, 대부분 사용자 정의 클래스에 `__init__()` 메서드를 생성하는 것과 관련됩니다. 클래스와 [슈퍼클래스](https://docs.python.org/3/library/dataclasses.html#inheritance)에 선언된 어트리뷰트의 순서가 `__init__()` 메서드를 어떻게 생성할지 결정하며, 어트리뷰트를 구성하는 방법과 `init=False`, `kw_only=True` 등의 매개변수를 사용하는 방법에 관한 특정 규칙이 있습니다. **SQLAlchemy는 이러한 규칙을 제어하거나 구현하지 않습니다**. 따라서 이런 성격의 오류에 대해서는, [상속](https://docs.python.org/3/library/dataclasses.html#inheritance)에 적용되는 규칙에 특히 주의하면서 [Python 데이터클래스](https://docs.python.org/3/library/dataclasses.html) 문서를 참고하세요.

더 보기

[선언적 데이터클래스 매핑](orm/dataclasses.md#orm-declarative-native-dataclasses) - SQLAlchemy 데이터클래스 문서

[Python 데이터클래스](https://docs.python.org/3/library/dataclasses.html) - python.org 웹사이트

[상속](https://docs.python.org/3/library/dataclasses.html#inheritance) - python.org 웹사이트

### per-row ORM Bulk Update by Primary Key requires that records contain primary key values

이 오류는 다음과 같이 주어진 레코드에 기본 키 값을 제공하지 않고 [기본 키를 사용하는 ORM 대량 UPDATE](orm/queryguide/dml.md#orm-queryguide-bulk-update) 기능을 사용할 때 발생합니다:

```python
>>> session.execute(
...     update(User).where(User.name == bindparam("u_name")),
...     [
...         {"u_name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"u_name": "patrick", "fullname": "Patrick Star"},
...     ],
... )
```

위에서 매개변수 딕셔너리의 리스트가 있고 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하여 ORM을 사용하는 UPDATE 문을 실행하면, 자동으로 기본 키를 사용하는 ORM 대량 업데이트를 사용하게 됩니다. 이 기능은 매개변수 딕셔너리에 기본 키 값이 포함되어 있을 것으로 예상합니다. 예를 들면 다음과 같습니다:

```python
>>> session.execute(
...     update(User),
...     [
...         {"id": 1, "fullname": "Spongebob Squarepants"},
...         {"id": 3, "fullname": "Patrick Star"},
...         {"id": 5, "fullname": "Eugene H. Krabs"},
...     ],
... )
```

레코드별 기본 키 값을 제공하지 않고 UPDATE 문을 호출하려면, [`Session.connection()`](orm/session_api.md#sqlalchemy.orm.Session.connection "sqlalchemy.orm.Session.connection")을 사용하여 현재 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 얻은 다음 그것으로 호출하세요:

```python
>>> session.connection().execute(
...     update(User).where(User.name == bindparam("u_name")),
...     [
...         {"u_name": "spongebob", "fullname": "Spongebob Squarepants"},
...         {"u_name": "patrick", "fullname": "Patrick Star"},
...     ],
... )
```

더 보기

[기본 키를 사용하는 ORM 대량 UPDATE](orm/queryguide/dml.md#orm-queryguide-bulk-update)

[여러 매개변수 집합이 있는 UPDATE 문에서 기본 키를 사용하는 대량 ORM 업데이트 비활성화하기](orm/queryguide/dml.md#orm-queryguide-bulk-update-disabling)

## AsyncIO 예외

### AwaitRequired

SQLAlchemy 비동기 모드에서는 db에 연결하는 데 비동기 드라이버를 사용해야 합니다. 이 오류는 보통 호환되지 않는 [DBAPI](glossary.md#term-DBAPI)와 함께 SQLAlchemy의 비동기 버전을 사용하려고 할 때 발생합니다.

더 보기

[비동기 I/O(asyncio)](orm/extensions/asyncio.md#asyncio-toplevel)

### MissingGreenlet

보통 SQLAlchemy AsyncIO 프록시 클래스가 설정하는 greenlet 생성 문맥 밖에서 비동기 [DBAPI](glossary.md#term-DBAPI)에 대한 호출이 시작되었습니다. 이 오류는 보통 `await` 키워드의 사용을 직접 제공하지 않는 호출 패턴을 사용하여 예상하지 못한 곳에서 IO를 시도할 때 발생합니다. ORM을 사용할 때 이는 거의 항상 [지연 로딩](glossary.md#term-lazy-loading)의 사용 때문입니다. 지연 로딩은 asyncio에서 직접 지원되지 않으며, 성공적으로 사용하려면 추가 단계 및/또는 대안적인 로더 패턴이 필요합니다.

더 보기

[AsyncSession을 사용할 때 암묵적 IO 방지하기](orm/extensions/asyncio.md#asyncio-orm-avoid-lazyloads) - 이 문제가 발생할 수 있는 대부분의 ORM 시나리오와 완화 방법을 다루며, 지연 로드 시나리오에 사용할 특정 패턴을 포함합니다.

### No Inspection Available

어웨이트할 수 있는 형식의 [`Inspector`](core/reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector") 객체가 아직 없으므로, [`AsyncConnection`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체나 [`AsyncEngine`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncEngine "sqlalchemy.ext.asyncio.AsyncEngine") 객체에 직접 [`inspect()`](core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하는 것은 현재 지원되지 않습니다. 대신 [`AsyncConnection`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection "sqlalchemy.ext.asyncio.AsyncConnection") 객체의 기반 [`AsyncConnection.sync_connection`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.sync_connection "sqlalchemy.ext.asyncio.AsyncConnection.sync_connection") 어트리뷰트를 참조하는 방식으로 [`inspect()`](core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect") 함수를 사용하여 객체를 얻습니다. 그런 다음 원하는 작업을 수행하는 사용자 정의 함수와 함께 [`AsyncConnection.run_sync()`](orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.AsyncConnection.run_sync "sqlalchemy.ext.asyncio.AsyncConnection.run_sync") 메서드를 사용하여, “동기” 호출 스타일로 `Inspector`를 사용합니다:

```python
async def async_main():
    async with engine.connect() as conn:
        tables = await conn.run_sync(
            lambda sync_conn: inspect(sync_conn).get_table_names()
        )
```

더 보기

[Inspector로 스키마 객체 검사하기](orm/extensions/asyncio.md#asyncio-inspector) - asyncio 확장과 함께 [`inspect()`](core/inspection.md#sqlalchemy.inspect "sqlalchemy.inspect")를 사용하는 추가 예제

## Core 예외 클래스

Core 예외 클래스는 [Core 예외](core/exceptions.md#core-exceptions-toplevel)을 참고하세요.

## ORM 예외 클래스

ORM 예외 클래스는 [ORM 예외](orm/exceptions.md#orm-exceptions-toplevel)을 참고하세요.

## 레거시 예외

이 섹션의 예외는 현재 SQLAlchemy 버전에서 생성되지 않지만, 예외 메시지의 하이퍼링크를 위해 여기에 제공됩니다.

### The <some function> in SQLAlchemy 2.0 will no longer <something>

SQLAlchemy 2.0은 Core 구성 요소와 ORM 구성 요소 모두에서 매우 다양한 주요 SQLAlchemy 사용 패턴에 관한 큰 변화를 나타냅니다. 2.0 릴리스의 목표는 초기부터 이어진 SQLAlchemy의 가장 근본적인 가정 일부를 약간 재조정하고, Core 구성 요소와 ORM 구성 요소 사이에서 훨씬 더 최소한이고 일관되며 기능도 더 뛰어나기를 바라는, 새롭게 간소화한 사용 모델을 제공하는 것입니다.

[SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)에서 소개한 SQLAlchemy 2.0 프로젝트에는 SQLAlchemy 1.4 계열에 통합된 포괄적인 향후 호환성 시스템이 포함되어 있습니다. 이를 통해 애플리케이션은 2.0과 완전히 호환되도록 이전하기 위한 명확하고 모호하지 않으며 점진적인 업그레이드 경로를 갖게 됩니다. `RemovedIn20Warning` 사용 중단 경고는 이 시스템의 기반에 있으며, 기존 코드베이스에서 어떤 동작을 수정해야 하는지 안내합니다. 이 경고를 활성화하는 방법의 개요는 [SQLAlchemy 2.0 Deprecations Mode](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#deprecation-20-mode)에 있습니다.

더 보기

[SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel) - 1.x 계열에서 업그레이드하는 과정의 개요와 SQLAlchemy 2.0의 현재 목표 및 진행 상황

[SQLAlchemy 2.0 Deprecations Mode](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#deprecation-20-mode) - SQLAlchemy 1.4에서 “2.0 사용 중단 모드”를 사용하는 방법에 관한 구체적인 지침

### Object is being merged into a Session along the backref cascade

이 메시지는 버전 2.0에서 제거된 SQLAlchemy의 “backref 캐스케이드” 동작을 가리킵니다. 이는 세션에 이미 있는 다른 객체가 어떤 객체와 연관된 결과로 그 객체가 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 추가되는 동작을 가리킵니다. 이 동작은 도움이 되기보다 혼란을 주는 것으로 드러났으므로, 이를 비활성화하기 위해 `False`로 설정할 수 있는 [`relationship.cascade_backrefs`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship") 매개변수와 [`backref.cascade_backrefs`](orm/relationship_api.md#sqlalchemy.orm.backref.params.cascade_backrefs "sqlalchemy.orm.backref") 매개변수가 추가되었으며, SQLAlchemy 2.0에서는 “캐스케이드 backref” 동작이 완전히 제거되었습니다.

이전 SQLAlchemy 버전에서 현재 [`relationship.backref`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.backref "sqlalchemy.orm.relationship") 문자열 매개변수를 사용하여 구성된 backref의 [`relationship.cascade_backrefs`](orm/relationship_api.md#sqlalchemy.orm.relationship.params.cascade_backrefs "sqlalchemy.orm.relationship")를 `False`로 설정하려면, [`backref.cascade_backrefs`](orm/relationship_api.md#sqlalchemy.orm.backref.params.cascade_backrefs "sqlalchemy.orm.backref") 매개변수를 전달할 수 있도록 먼저 [`backref()`](orm/relationship_api.md#sqlalchemy.orm.backref "sqlalchemy.orm.backref") 함수를 사용하여 backref를 선언해야 합니다.

또는 [`Session.future`](orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 매개변수에 `True`를 전달하여 “future” 모드로 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 사용하면, “캐스케이드 backref” 동작 전체를 일괄적으로 끌 수 있습니다.

더 보기

[cascade_backrefs behavior deprecated for removal in 2.0](https://docs.sqlalchemy.org/en/21/changelog/migration_14.html#change-5150) - SQLAlchemy 2.0의 변경에 관한 배경 설명

### select() construct created in “legacy” mode; keyword arguments, etc.

SQLAlchemy 1.4부터 [`select()`](core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소는 SQLAlchemy 2.0에서 표준인 더 새로운 호출 스타일을 지원하도록 업데이트되었습니다. 1.4 계열 안에서의 하위 호환성을 위해 이 구성 요소는 “레거시” 스타일과 “새” 스타일의 인수를 모두 받습니다.

“새” 스타일의 특징은 열 표현식과 테이블 표현식만 [`select()`](core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select") 구성 요소에 위치 인수로 전달한다는 것입니다. 객체에 대한 다른 모든 수정자는 이후의 메서드 연결을 사용하여 전달해야 합니다:

```python
# this is the way to do it going forward
stmt = select(table1.c.myid).where(table1.c.myid == table2.c.otherid)
```

비교하자면, [`Select.where()`](core/selectable.md#sqlalchemy.sql.expression.Select.where "sqlalchemy.sql.expression.Select.where") 같은 메서드가 추가되기도 전의 레거시 형식 SQLAlchemy에서 [`select()`](core/selectable.md#sqlalchemy.sql.expression.select "sqlalchemy.sql.expression.select")는 다음과 같습니다:

```python
# this is how it was documented in original SQLAlchemy versions
# many years ago
stmt = select([table1.c.myid], whereclause=table1.c.myid == table2.c.otherid)
```

또는 “whereclause”를 위치 인수로 전달하기도 했습니다:

```python
# this is also how it was documented in original SQLAlchemy versions
# many years ago
stmt = select([table1.c.myid], table1.c.myid == table2.c.otherid)
```

몇 년 전부터 추가로 받는 “whereclause”와 다른 인수는 대부분의 서술형 문서에서 제거되었습니다. 그래서 열 인수의 목록은 리스트로 전달하지만 추가 인수는 없는 호출 스타일이 가장 익숙해졌습니다:

```python
# this is how it's been documented since around version 1.0 or so
stmt = select([table1.c.myid]).where(table1.c.myid == table2.c.otherid)
```

[select() no longer accepts varied constructor arguments, columns are passed positionally](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-5284)의 문서에서는 이 변경을 [2.0 마이그레이션](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)의 관점에서 설명합니다.

더 보기

[select() no longer accepts varied constructor arguments, columns are passed positionally](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-5284)

[SQLAlchemy 2.0 - Major Migration Guide](https://docs.sqlalchemy.org/en/21/changelog/migration_20.html#migration-20-toplevel)

### A bind was located via legacy bound metadata, but since future=True is set on this Session, this bind is ignored.

“바인딩된 메타데이터”라는 개념은 SQLAlchemy 1.4까지 존재하며, SQLAlchemy 2.0부터 제거되었습니다.

이 오류는 [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체의 [`MetaData.bind`](core/metadata.md#sqlalchemy.schema.MetaData.params.bind "sqlalchemy.schema.MetaData") 매개변수를 가리킵니다. 이 매개변수는 ORM [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session") 같은 객체가 특정 매핑된 클래스를 `Engine`과 연관시킬 수 있게 합니다. SQLAlchemy 2.0에서는 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 각 `Engine`에 직접 연결해야 합니다. 즉 인수 없이 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")이나 [`sessionmaker`](orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")를 인스턴스화하고 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관시키는 대신:

```python
engine = create_engine("sqlite://")
Session = sessionmaker()
metadata_obj = MetaData(bind=engine)
Base = declarative_base(metadata=metadata_obj)

class MyClass(Base): ...

session = Session()
session.add(MyClass())
session.commit()
```

[`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 [`sessionmaker`](orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")나 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")과 직접 연관시켜야 합니다. [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체는 더 이상 어떤 엔진과도 연관되지 않아야 합니다:

```python
engine = create_engine("sqlite://")
Session = sessionmaker(engine)
Base = declarative_base()

class MyClass(Base): ...

session = Session()
session.add(MyClass())
session.commit()
```

SQLAlchemy 1.4에서 이 [2.0 스타일](glossary.md#term-2.0-style) 동작은 [`sessionmaker`](orm/session_api.md#sqlalchemy.orm.sessionmaker "sqlalchemy.orm.sessionmaker")나 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")에 [`Session.future`](orm/session_api.md#sqlalchemy.orm.Session.params.future "sqlalchemy.orm.Session") 플래그를 설정하면 활성화됩니다.

### This Compiled object is not bound to any Engine or Connection

이 오류는 1.x 버전에만 있는 레거시 SQLAlchemy 패턴인 “바인딩된 메타데이터” 개념을 가리킵니다. 이 문제는 어떤 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과도 연관되지 않은 Core 표현식 객체에서 직접 `Executable.execute()` 메서드를 호출할 때 발생합니다:

```python
metadata_obj = MetaData()
table = Table("t", metadata_obj, Column("q", Integer))

stmt = select(table)
result = stmt.execute()  # <--- raises
```

이 로직이 예상하는 것은 [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체가 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 **바인딩되어** 있는 것입니다:

```python
engine = create_engine("mysql+pymysql://user:pass@host/db")
metadata_obj = MetaData(bind=engine)
```

위에서 그 [`MetaData`](core/metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")에서 파생된 [`Table`](core/metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에서 다시 파생되는 모든 문은, 문을 호출하기 위해 주어진 [`Engine`](core/connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 암묵적으로 사용합니다.

바인딩된 메타데이터라는 개념은 **SQLAlchemy 2.0에 존재하지 않는다는** 점에 유의하세요. 문을 호출하는 올바른 방법은 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 [`Connection.execute()`](core/connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute") 메서드를 사용하는 것입니다:

```python
with engine.connect() as conn:
    result = conn.execute(stmt)
```

ORM을 사용할 때는 [`Session`](orm/session_api.md#sqlalchemy.orm.Session "sqlalchemy.orm.Session")을 통해 비슷한 기능을 사용할 수 있습니다:

```python
result = session.execute(stmt)
```

더 보기

[문 실행의 기초](tutorial/dbapi_transactions.md#tutorial-statement-execution)

### This connection is on an inactive transaction. Please rollback() fully before proceeding

이 오류 조건은 SQLAlchemy 버전 1.4에 추가되었으며 SQLAlchemy 2.0에는 적용되지 않습니다. 이 오류는 [`Connection.begin()`](core/connections.md#sqlalchemy.engine.Connection.begin "sqlalchemy.engine.Connection.begin") 같은 메서드를 사용하여 [`Connection`](core/connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 트랜잭션에 들어간 다음, 그 범위 안에서 추가 “표시자” 트랜잭션이 만들어진 상태를 가리킵니다. 그 “표시자” 트랜잭션은 이후 [`Transaction.rollback()`](core/connections.md#sqlalchemy.engine.Transaction.rollback "sqlalchemy.engine.Transaction.rollback")으로 롤백되거나 [`Transaction.close()`](core/connections.md#sqlalchemy.engine.Transaction.close "sqlalchemy.engine.Transaction.close")로 닫히지만, 외부 트랜잭션은 여전히 “비활성” 상태로 존재하며 롤백되어야 합니다.

패턴은 다음과 같습니다:

```python
engine = create_engine(...)

connection = engine.connect()
transaction1 = connection.begin()

# this is a "sub" or "marker" transaction, a logical nesting
# structure based on "real" transaction transaction1
transaction2 = connection.begin()
transaction2.rollback()

# transaction1 is still present and needs explicit rollback,
# so this will raise
connection.execute(text("select 1"))
```

위에서 `transaction2`는 외부 트랜잭션 안에 트랜잭션이 논리적으로 중첩되었음을 나타내는 “표시자” 트랜잭션입니다. 내부 트랜잭션은 rollback() 메서드로 전체 트랜잭션을 롤백할 수 있지만, commit() 메서드는 “표시자” 트랜잭션 자체의 범위를 닫는 것 외에는 아무 효과가 없습니다. `transaction2.rollback()` 호출은 transaction1을 **비활성화하는** 효과가 있습니다. 즉 본질적으로 데이터베이스 수준에서 롤백되지만, 일관된 트랜잭션 중첩 패턴을 수용하기 위해 여전히 존재합니다.

올바른 해결책은 외부 트랜잭션도 롤백되도록 하는 것입니다:

```python
transaction1.rollback()
```

이 패턴은 Core에서 흔히 사용되지 않습니다. ORM 안에서는 ORM의 “논리적” 트랜잭션 구조의 산물로 비슷한 문제가 발생할 수 있으며, 이는 FAQ 항목 [“This Session’s transaction has been rolled back due to a previous exception during flush.” (또는 비슷한 메시지)](faq/sessions.md#faq-session-rollback)에서 설명합니다.

“서브트랜잭션” 패턴은 SQLAlchemy 2.0에서 제거되어 이 특정 프로그래밍 패턴을 더 이상 사용할 수 없으므로 이 오류 메시지가 나오지 않습니다.
