<!-- 원문: https://docs.sqlalchemy.org/en/21/core/events.html | SQLAlchemy 2.1.10 | 라이선스: MIT | 번역 상태: 완료 -->

# Core 이벤트

이 절에서는 SQLAlchemy Core가 제공하는 이벤트 인터페이스를 설명합니다. 이벤트 수신 API에 대한 소개는 [이벤트](event.md#event-toplevel)을 참고하세요. ORM 이벤트는 [ORM 이벤트](../orm/events.md#orm-event-toplevel)에서 설명합니다.

| 객체 이름 | 설명 |
| --- | --- |
| [Events](#sqlalchemy.event.base.Events) | 특정 대상 타입의 이벤트 수신 함수를 정의합니다. |

***class* sqlalchemy.event.base.Events**
  *상속 원본*: `sqlalchemy.event._HasEventsDispatch`

  특정 대상 타입의 이벤트 수신 함수를 정의합니다.

  | Member Name | 설명 |
  | --- | --- |
  | [dispatch](#sqlalchemy.event.base.Events.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |

  ***attribute* [`sqlalchemy.event.base.Events.`](#sqlalchemy.event.base.Events)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.EventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

## 연결 풀 이벤트

| 객체 이름 | 설명 |
| --- | --- |
| [PoolEvents](#sqlalchemy.events.PoolEvents) | [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 사용할 수 있는 이벤트입니다. |
| [PoolResetState](#sqlalchemy.events.PoolResetState) | [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 연결 풀 이벤트에 전달되는 시점의 DBAPI 연결 상태를 설명합니다. |

***class* sqlalchemy.events.PoolEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 사용할 수 있는 이벤트입니다.

  여기의 메서드는 이벤트의 이름과 리스너 함수에 전달되는 멤버의 이름을 정의합니다.

  [`create_engine()`](engines.md#sqlalchemy.create_engine "sqlalchemy.create_engine")으로(또는 [`create_async_engine()`](../orm/extensions/asyncio.md#sqlalchemy.ext.asyncio.create_async_engine "sqlalchemy.ext.asyncio.create_async_engine")을 통해 간접적으로) 생성된 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체를 사용할 때 [`PoolEvents`](#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents") 리스너는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 기준으로 등록할 것으로 예상되며, 이는 리스너를 그 안에 포함된 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")로 전달합니다:

  ```python
  from sqlalchemy import create_engine
  from sqlalchemy import event

  engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")

  @event.listens_for(engine, "checkout")
  def my_on_checkout(dbapi_conn, connection_rec, connection_proxy):
      "handle an on checkout event"
  ```

  [`PoolEvents`](#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")는 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool") 클래스, [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스, 그리고 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")의 인스턴스에도 등록할 수 있습니다.

  팁

  [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 있으면 [`PoolEvents`](#sqlalchemy.events.PoolEvents "sqlalchemy.events.PoolEvents")를 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 등록하는 것이 좋습니다. [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드가 이벤트 리스너를 이전 풀에서 새 풀로 옮겨 주기 때문입니다.

  | Member Name | 설명 |
  | --- | --- |
  | [checkin](#sqlalchemy.events.PoolEvents.checkin)() | 연결이 풀로 반환될 때 호출됩니다. |
  | [checkout](#sqlalchemy.events.PoolEvents.checkout)() | 연결을 풀에서 조회할 때 호출됩니다. |
  | [close](#sqlalchemy.events.PoolEvents.close)() | DBAPI 연결이 닫힐 때 호출됩니다. |
  | [close_detached](#sqlalchemy.events.PoolEvents.close_detached)() | 분리된 DBAPI 연결이 닫힐 때 호출됩니다. |
  | [connect](#sqlalchemy.events.PoolEvents.connect)() | 주어진 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 대해 특정 DBAPI 연결이 처음 생성되는 순간 호출됩니다. |
  | [detach](#sqlalchemy.events.PoolEvents.detach)() | DBAPI 연결이 풀에서 “분리”될 때 호출됩니다. |
  | [dispatch](#sqlalchemy.events.PoolEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [first_connect](#sqlalchemy.events.PoolEvents.first_connect)() | 특정 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에서 DBAPI 연결이 처음 체크아웃될 때 정확히 한 번 호출됩니다. |
  | [invalidate](#sqlalchemy.events.PoolEvents.invalidate)() | DBAPI 연결이 “무효화”될 때 호출됩니다. |
  | [reset](#sqlalchemy.events.PoolEvents.reset)() | 풀링된 연결에 대해 “재설정” 동작이 발생하기 전에 호출됩니다. |
  | [soft_invalidate](#sqlalchemy.events.PoolEvents.soft_invalidate)() | DBAPI 연결이 “소프트 무효화”될 때 호출됩니다. |

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)checkin(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*) → None**
    연결이 풀로 반환될 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'checkin')
    def receive_checkin(dbapi_connection, connection_record):
        "listen for the 'checkin' event"

        # ... (event handling logic) ...
    ```

    연결은 닫혀 있을 수 있으며, 연결이 무효화된 경우 None일 수 있다는 점에 유의하세요. 분리된 연결에는 `checkin`이 호출되지 않습니다. (분리된 연결은 풀로 반환되지 않습니다.)

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)checkout(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*, *connection_proxy: [PoolProxiedConnection](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection")*) → None**
    연결을 풀에서 조회할 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'checkout')
    def receive_checkout(dbapi_connection, connection_record, connection_proxy):
        "listen for the 'checkout' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.
      - **connection_proxy** – 체크아웃의 수명 동안 DBAPI 연결의 공개 인터페이스를 프록시하는 [`PoolProxiedConnection`](pooling.md#sqlalchemy.pool.PoolProxiedConnection "sqlalchemy.pool.PoolProxiedConnection") 객체입니다.

    [`DisconnectionError`](exceptions.md#sqlalchemy.exc.DisconnectionError "sqlalchemy.exc.DisconnectionError")를 발생시키면 현재 연결이 폐기되고 새 연결을 조회합니다. 모든 체크아웃 리스너의 처리는 중단되고 새 연결을 사용하여 다시 시작됩니다.

    더 보기

    [`ConnectionEvents.engine_connect()`](#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") - 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 생성될 때 발생하는 비슷한 이벤트.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)close(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*) → None**
    DBAPI 연결이 닫힐 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'close')
    def receive_close(dbapi_connection, connection_record):
        "listen for the 'close' event"

        # ... (event handling logic) ...
    ```

    이벤트는 닫기가 발생하기 전에 내보내집니다.

    연결 닫기는 실패할 수 있습니다. 일반적으로 연결이 이미 닫혀 있기 때문입니다. 닫기 연산이 실패하면 연결은 폐기됩니다.

    [`close()`](#sqlalchemy.events.PoolEvents.close "sqlalchemy.events.PoolEvents.close") 이벤트는 여전히 풀과 연관된 연결에 대응합니다. 분리된 연결의 닫기 이벤트를 가로채려면 [`close_detached()`](#sqlalchemy.events.PoolEvents.close_detached "sqlalchemy.events.PoolEvents.close_detached")를 사용하세요.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)close_detached(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*) → None**
    분리된 DBAPI 연결이 닫힐 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'close_detached')
    def receive_close_detached(dbapi_connection):
        "listen for the 'close_detached' event"

        # ... (event handling logic) ...
    ```

    이벤트는 닫기가 발생하기 전에 내보내집니다.

    연결 닫기는 실패할 수 있습니다. 일반적으로 연결이 이미 닫혀 있기 때문입니다. 닫기 연산이 실패하면 연결은 폐기됩니다.

    **매개변수:**
      **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)connect(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*) → None**
    주어진 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에 대해 특정 DBAPI 연결이 처음 생성되는 순간 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'connect')
    def receive_connect(dbapi_connection, connection_record):
        "listen for the 'connect' event"

        # ... (event handling logic) ...
    ```

    이 이벤트를 사용하면 새 DBAPI 연결을 생성하기 위해 DBAPI 모듈 수준 `.connect()` 메서드가 사용된 직후의 시점을 포착할 수 있습니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)detach(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*) → None**
    DBAPI 연결이 풀에서 “분리”될 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'detach')
    def receive_detach(dbapi_connection, connection_record):
        "listen for the 'detach' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 분리가 발생한 후에 내보내집니다. 연결은 더 이상 주어진 연결 레코드와 연관되지 않습니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.

  ***attribute* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.PoolEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)first_connect(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*) → None**
    특정 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")에서 DBAPI 연결이 처음 체크아웃될 때 정확히 한 번 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'first_connect')
    def receive_first_connect(dbapi_connection, connection_record):
        "listen for the 'first_connect' event"

        # ... (event handling logic) ...
    ```

    [`PoolEvents.first_connect()`](#sqlalchemy.events.PoolEvents.first_connect "sqlalchemy.events.PoolEvents.first_connect")의 근거는 모든 연결에 사용되는 설정을 기반으로 특정 데이터베이스 연결 계열에 관한 정보를 판단하는 것입니다. 특정 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")은 단일 “creator” 함수([`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 관점에서는 사용된 URL과 연결 옵션)를 참조하므로, 데이터베이스 버전, 서버 및 클라이언트 인코딩 설정, 콜레이션 설정 등 이후의 모든 연결에도 유효하다고 안전하게 가정할 수 있는 관찰을 단일 연결에 대해 수행하는 것이 일반적으로 유효합니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)invalidate(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*, *exception: BaseException | None*) → None**
    DBAPI 연결이 “무효화”될 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'invalidate')
    def receive_invalidate(dbapi_connection, connection_record, exception):
        "listen for the 'invalidate' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 API 사용을 통해서든 “자동 무효화”를 통해서든, `soft` 플래그 없이 [`ConnectionPoolEntry.invalidate()`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.invalidate "sqlalchemy.pool.ConnectionPoolEntry.invalidate") 메서드가 호출될 때마다 호출됩니다.

    이벤트는 연결에서 `.close()`를 호출하려는 마지막 시도가 일어나기 전에 발생합니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.
      - **exception** – 있는 경우 이 무효화의 이유에 대응하는 예외 객체입니다. `None`일 수 있습니다.

    더 보기

    [무효화에 관한 추가 설명](pooling.md#pool-connection-invalidation)

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)reset(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*, *reset_state: [PoolResetState](#sqlalchemy.events.PoolResetState "sqlalchemy.events.PoolResetState")*) → None**
    풀링된 연결에 대해 “재설정” 동작이 발생하기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'reset')
    def receive_reset(dbapi_connection, connection_record, reset_state):
        "listen for the 'reset' event"

        # ... (event handling logic) ...

    # DEPRECATED calling style (pre-2.0, will be removed in a future release)
    @event.listens_for(SomeEngineOrPool, 'reset')
    def receive_reset(dbapi_connection, connection_record):
        "listen for the 'reset' event"

        # ... (event handling logic) ...
    ```

    버전 2.0에서 변경: 이제 [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트는 인수 [`PoolEvents.reset.dbapi_connection`](#sqlalchemy.events.PoolEvents.reset.params.dbapi_connection "sqlalchemy.events.PoolEvents.reset"), [`PoolEvents.reset.connection_record`](#sqlalchemy.events.PoolEvents.reset.params.connection_record "sqlalchemy.events.PoolEvents.reset"), [`PoolEvents.reset.reset_state`](#sqlalchemy.events.PoolEvents.reset.params.reset_state "sqlalchemy.events.PoolEvents.reset")를 받습니다. 위에 “deprecated”로 나열된 이전 인수 시그니처를 받는 리스너 함수에 대한 지원은 향후 릴리스에서 제거됩니다.

    이 이벤트는 DBAPI 연결이 풀로 반환되거나 폐기되기 전에 연결에서 `rollback()` 메서드가 호출되는 시점을 나타냅니다. 이 이벤트 훅을 사용하여 사용자 정의 “재설정” 전략을 구현할 수 있으며, [`Pool.reset_on_return`](pooling.md#sqlalchemy.pool.Pool.params.reset_on_return "sqlalchemy.pool.Pool") 매개변수를 사용하여 기본 “재설정” 동작을 비활성화하는 것과 결합할 수도 있습니다.

    [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트와 [`PoolEvents.checkin()`](#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 이벤트의 주된 차이점은, [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset")은 풀로 반환되는 풀링된 연결뿐만 아니라 [`Connection.detach()`](connections.md#sqlalchemy.engine.Connection.detach "sqlalchemy.engine.Connection.detach") 메서드를 사용하여 분리된 연결과, 연결이 체크인되기 전에 연결에서 일어난 가비지 컬렉션 때문에 폐기되는 asyncio 연결에 대해서도 호출된다는 것입니다.

    [`Connection.invalidate()`](connections.md#sqlalchemy.engine.Connection.invalidate "sqlalchemy.engine.Connection.invalidate")를 사용하여 무효화된 연결에는 이벤트가 호출되지 **않는다**는 점에 유의하세요. 이러한 이벤트는 [`PoolEvents.soft_invalidate()`](#sqlalchemy.events.PoolEvents.soft_invalidate "sqlalchemy.events.PoolEvents.soft_invalidate") 및 [`PoolEvents.invalidate()`](#sqlalchemy.events.PoolEvents.invalidate "sqlalchemy.events.PoolEvents.invalidate") 이벤트 훅을 사용하여 가로챌 수 있으며, 모든 “연결 닫기” 이벤트는 [`PoolEvents.close()`](#sqlalchemy.events.PoolEvents.close "sqlalchemy.events.PoolEvents.close")를 사용하여 가로챌 수 있습니다.

    연결이 재설정 직후 폐기되는 경우를 제외하면 [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 이벤트 다음에는 보통 [`PoolEvents.checkin()`](#sqlalchemy.events.PoolEvents.checkin "sqlalchemy.events.PoolEvents.checkin") 이벤트가 옵니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.
      - **reset_state** –

        연결이 재설정되는 상황에 관한 정보를 제공하는 [`PoolResetState`](#sqlalchemy.events.PoolResetState "sqlalchemy.events.PoolResetState") 인스턴스입니다.

        버전 2.0에 추가.

    더 보기

    [반환 시 재설정](pooling.md#pool-reset-on-return)

    [`ConnectionEvents.rollback()`](#sqlalchemy.events.ConnectionEvents.rollback "sqlalchemy.events.ConnectionEvents.rollback")

    [`ConnectionEvents.commit()`](#sqlalchemy.events.ConnectionEvents.commit "sqlalchemy.events.ConnectionEvents.commit")

  ***method* [`sqlalchemy.events.PoolEvents.`](#sqlalchemy.events.PoolEvents)soft_invalidate(*dbapi_connection: [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection")*, *connection_record: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*, *exception: BaseException | None*) → None**
    DBAPI 연결이 “소프트 무효화”될 때 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngineOrPool, 'soft_invalidate')
    def receive_soft_invalidate(dbapi_connection, connection_record, exception):
        "listen for the 'soft_invalidate' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 `soft` 플래그와 함께 [`ConnectionPoolEntry.invalidate()`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.invalidate "sqlalchemy.pool.ConnectionPoolEntry.invalidate") 메서드가 호출될 때마다 호출됩니다.

    소프트 무효화는 이 연결을 추적하는 연결 레코드가 현재 연결이 체크인된 후 재연결을 강제하는 것을 가리킵니다. 호출되는 시점에 dbapi_connection을 능동적으로 닫지는 않습니다.

    **매개변수:**
      - **dbapi_connection** – DBAPI 연결입니다. [`ConnectionPoolEntry.dbapi_connection`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection "sqlalchemy.pool.ConnectionPoolEntry.dbapi_connection") 어트리뷰트입니다.
      - **connection_record** – DBAPI 연결을 관리하는 [`ConnectionPoolEntry`](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")입니다.
      - **exception** – 있는 경우 이 무효화의 이유에 대응하는 예외 객체입니다. `None`일 수 있습니다.

***class* sqlalchemy.events.PoolResetState**
  [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 연결 풀 이벤트에 전달되는 시점의 DBAPI 연결 상태를 설명합니다.

  버전 2.0.0b3에 추가.

  | Member Name | 설명 |
  | --- | --- |
  | [asyncio_safe](#sqlalchemy.events.PoolResetState.asyncio_safe) | 재설정 연산이 asyncio 애플리케이션을 위해 이를 둘러싸는 이벤트 루프가 존재할 것으로 예상되는 범위 안에서 발생하는지 나타냅니다. |
  | [terminate_only](#sqlalchemy.events.PoolResetState.terminate_only) | 연결이 풀에 체크인되지 않고 즉시 종료될 것인지 나타냅니다. |
  | [transaction_was_reset](#sqlalchemy.events.PoolResetState.transaction_was_reset) | DBAPI 연결의 트랜잭션이 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 의해 이미 본질적으로 “재설정”되었는지 나타냅니다. |

  ***attribute* [`sqlalchemy.events.PoolResetState.`](#sqlalchemy.events.PoolResetState)asyncio_safe*: bool***
    재설정 연산이 asyncio 애플리케이션을 위해 이를 둘러싸는 이벤트 루프가 존재할 것으로 예상되는 범위 안에서 발생하는지 나타냅니다.

    연결이 가비지 컬렉션되는 경우 False입니다.

  ***attribute* [`sqlalchemy.events.PoolResetState.`](#sqlalchemy.events.PoolResetState)terminate_only*: bool***
    연결이 풀에 체크인되지 않고 즉시 종료될 것인지 나타냅니다.

    이는 무효화된 연결과, 호출하는 코드가 깔끔하게 처리하지 않아 대신 가비지 컬렉션되는 asyncio 연결에서 발생합니다. 후자의 경우 이벤트 루프가 반드시 존재하는 것은 아니므로 가비지 컬렉션 안에서 asyncio 연결에 연산을 안전하게 실행할 수 없습니다.

  ***attribute* [`sqlalchemy.events.PoolResetState.`](#sqlalchemy.events.PoolResetState)transaction_was_reset*: bool***
    DBAPI 연결의 트랜잭션이 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 의해 이미 본질적으로 “재설정”되었는지 나타냅니다.

    이 불리언은 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")에 트랜잭션 상태가 있었고, 그 상태가 [`Connection.rollback()`](connections.md#sqlalchemy.engine.Connection.rollback "sqlalchemy.engine.Connection.rollback") 또는 [`Connection.commit()`](connections.md#sqlalchemy.engine.Connection.commit "sqlalchemy.engine.Connection.commit") 메서드를 사용하여 닫히지 않은 경우 True입니다. 대신 트랜잭션은 [`Connection.close()`](connections.md#sqlalchemy.engine.Connection.close "sqlalchemy.engine.Connection.close") 메서드 안에서 인라인으로 닫혔으므로, 이 이벤트에 도달했을 때 존재하지 않는 상태로 유지됨이 보장됩니다.

## SQL 실행 및 연결 이벤트

| 객체 이름 | 설명 |
| --- | --- |
| [ConnectionEvents](#sqlalchemy.events.ConnectionEvents) | [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 사용할 수 있는 이벤트입니다. |
| [DialectEvents](#sqlalchemy.events.DialectEvents) | 실행 대체 함수를 위한 이벤트 인터페이스입니다. |

***class* sqlalchemy.events.ConnectionEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 및 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 사용할 수 있는 이벤트입니다.

  여기의 메서드는 이벤트의 이름과 리스너 함수에 전달되는 멤버의 이름을 정의합니다.

  이벤트 리스너는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 같은 모든 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스나 인스턴스와 연관시킬 수 있습니다. 예를 들면 다음과 같습니다:

  ```python
  from sqlalchemy import event, create_engine

  def before_cursor_execute(
      conn, cursor, statement, parameters, context, executemany
  ):
      log.info("Received statement: %s", statement)

  engine = create_engine("postgresql+psycopg2://scott:tiger@localhost/test")
  event.listen(engine, "before_cursor_execute", before_cursor_execute)
  ```

  또는 특정 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")과 연관시킬 수 있습니다:

  ```python
  with engine.begin() as conn:

      @event.listens_for(conn, "before_cursor_execute")
      def before_cursor_execute(
          conn, cursor, statement, parameters, context, executemany
      ):
          log.info("Received statement: %s", statement)
  ```

  [`after_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute") 또는 [`before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")와 같이 메서드가 statement 매개변수와 함께 호출될 때, 이 문은 연결의 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")에서 DBAPI `cursor`로 전송하기 위해 준비된 정확한 SQL 문자열입니다.

  [`before_execute()`](#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 및 [`before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트는 `retval=True` 플래그와 함께 설정할 수도 있으며, 이를 통해 데이터베이스에 보낼 문과 매개변수를 수정할 수 있습니다. 여기서 [`before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트는 모든 실행에 주석과 같은 임시 문자열 변환을 추가하는 데 특히 유용합니다:

  ```python
  from sqlalchemy.engine import Engine
  from sqlalchemy import event

  @event.listens_for(Engine, "before_cursor_execute", retval=True)
  def comment_sql_calls(
      conn, cursor, statement, parameters, context, executemany
  ):
      statement = statement + " -- some comment"
      return statement, parameters
  ```

  참고

  [`ConnectionEvents`](#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine"), [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection"), 그리고 이들 각 클래스의 인스턴스를 어떻게 조합해서든 설정할 수 있습니다. 네 범위 모두의 이벤트가 주어진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에 대해 발생합니다. 그러나 성능상의 이유로 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체는 부모 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 이벤트 리스너가 설정되어 있는지를 인스턴스화 시점에 결정합니다. 의존하는 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스가 인스턴스화된 *후에* [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스 또는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 인스턴스에 추가된 이벤트 리스너는 보통 해당 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에서 사용할 수 *없습니다*. 새로 추가된 리스너는 대신 부모 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 클래스 또는 인스턴스에 이러한 이벤트 리스너가 설정된 후 생성된 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 인스턴스에 적용됩니다.

  **매개변수:**
    **retval=False** – [`before_execute()`](#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 및 [`before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute") 이벤트에만 적용됩니다. True이면 사용자 정의 이벤트 함수에는 반환값이 있어야 하며, 이는 주어진 문과 매개변수를 대체하는 매개변수의 튜플입니다. 구체적인 반환 인수에 관한 설명은 해당 메서드를 참고하세요.

  | Member Name | 설명 |
  | --- | --- |
  | [after_cursor_execute](#sqlalchemy.events.ConnectionEvents.after_cursor_execute)() | 실행 후 저수준 커서 execute() 이벤트를 가로챕니다. |
  | [after_execute](#sqlalchemy.events.ConnectionEvents.after_execute)() | 실행 후 고수준 execute() 이벤트를 가로챕니다. |
  | [before_cursor_execute](#sqlalchemy.events.ConnectionEvents.before_cursor_execute)() | 커서에 대해 호출될 문자열 SQL 문과 DBAPI별 매개변수 리스트를 받아, 실행 전에 저수준 커서 execute() 이벤트를 가로챕니다. |
  | [before_execute](#sqlalchemy.events.ConnectionEvents.before_execute)() | SQL로 렌더링되기 전의 컴파일되지 않은 SQL 구성 요소와 기타 객체를 받아 고수준 execute() 이벤트를 가로챕니다. |
  | [begin](#sqlalchemy.events.ConnectionEvents.begin)() | begin() 이벤트를 가로챕니다. |
  | [begin_twophase](#sqlalchemy.events.ConnectionEvents.begin_twophase)() | begin_twophase() 이벤트를 가로챕니다. |
  | [commit](#sqlalchemy.events.ConnectionEvents.commit)() | [`Transaction`](connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 시작한 commit() 이벤트를 가로챕니다. |
  | [commit_twophase](#sqlalchemy.events.ConnectionEvents.commit_twophase)() | commit_twophase() 이벤트를 가로챕니다. |
  | [dispatch](#sqlalchemy.events.ConnectionEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [engine_connect](#sqlalchemy.events.ConnectionEvents.engine_connect)() | 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 생성을 가로챕니다. |
  | [engine_disposed](#sqlalchemy.events.ConnectionEvents.engine_disposed)() | [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드가 호출될 때 가로챕니다. |
  | [prepare_twophase](#sqlalchemy.events.ConnectionEvents.prepare_twophase)() | prepare_twophase() 이벤트를 가로챕니다. |
  | [release_savepoint](#sqlalchemy.events.ConnectionEvents.release_savepoint)() | release_savepoint() 이벤트를 가로챕니다. |
  | [rollback](#sqlalchemy.events.ConnectionEvents.rollback)() | [`Transaction`](connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 시작한 rollback() 이벤트를 가로챕니다. |
  | [rollback_savepoint](#sqlalchemy.events.ConnectionEvents.rollback_savepoint)() | rollback_savepoint() 이벤트를 가로챕니다. |
  | [rollback_twophase](#sqlalchemy.events.ConnectionEvents.rollback_twophase)() | rollback_twophase() 이벤트를 가로챕니다. |
  | [savepoint](#sqlalchemy.events.ConnectionEvents.savepoint)() | savepoint() 이벤트를 가로챕니다. |
  | [set_connection_execution_options](#sqlalchemy.events.ConnectionEvents.set_connection_execution_options)() | [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드가 호출될 때 가로챕니다. |
  | [set_engine_execution_options](#sqlalchemy.events.ConnectionEvents.set_engine_execution_options)() | [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드가 호출될 때 가로챕니다. |

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)after_cursor_execute(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: _DBAPIAnyExecuteParams*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") | None*, *executemany: bool*) → None**
    실행 후 저수준 커서 execute() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'after_cursor_execute')
    def receive_after_cursor_execute(conn, cursor, statement, parameters, context, executemany):
        "listen for the 'after_cursor_execute' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **cursor** – DBAPI 커서 객체입니다. 문이 SELECT이면 대기 중인 결과가 있지만, [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")에 필요하므로 이를 소비해서는 안 됩니다.
      - **statement** – DBAPI에 전달된 문자열 SQL 문
      - **parameters** – DBAPI `cursor`의 `execute()` 또는 `executemany()` 메서드에 전달되는 매개변수의 딕셔너리, 튜플 또는 리스트입니다. 일부 경우 `None`일 수 있습니다.
      - **context** – 사용 중인 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") 객체입니다. `None`일 수 있습니다.
      - **executemany** – 불리언이며, `True`이면 `executemany()` 호출이고 `False`이면 `execute()` 호출입니다.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)after_execute(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *clauseelement: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *multiparams: _CoreMultiExecuteParams*, *params: _CoreSingleExecuteParams*, *execution_options: _ExecuteOptions*, *result: [Result](connections.md#sqlalchemy.engine.Result "sqlalchemy.engine.Result")[Unpack[TupleAny]]*) → None**
    실행 후 고수준 execute() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'after_execute')
    def receive_after_execute(conn, clauseelement, multiparams, params, execution_options, result):
        "listen for the 'after_execute' event"

        # ... (event handling logic) ...

    # DEPRECATED calling style (pre-1.4, will be removed in a future release)
    @event.listens_for(SomeEngine, 'after_execute')
    def receive_after_execute(conn, clauseelement, multiparams, params, result):
        "listen for the 'after_execute' event"

        # ... (event handling logic) ...
    ```

    버전 1.4에서 변경: 이제 [`ConnectionEvents.after_execute()`](#sqlalchemy.events.ConnectionEvents.after_execute "sqlalchemy.events.ConnectionEvents.after_execute") 이벤트는 인수 [`ConnectionEvents.after_execute.conn`](#sqlalchemy.events.ConnectionEvents.after_execute.params.conn "sqlalchemy.events.ConnectionEvents.after_execute"), [`ConnectionEvents.after_execute.clauseelement`](#sqlalchemy.events.ConnectionEvents.after_execute.params.clauseelement "sqlalchemy.events.ConnectionEvents.after_execute"), [`ConnectionEvents.after_execute.multiparams`](#sqlalchemy.events.ConnectionEvents.after_execute.params.multiparams "sqlalchemy.events.ConnectionEvents.after_execute"), [`ConnectionEvents.after_execute.params`](#sqlalchemy.events.ConnectionEvents.after_execute.params.params "sqlalchemy.events.ConnectionEvents.after_execute"), [`ConnectionEvents.after_execute.execution_options`](#sqlalchemy.events.ConnectionEvents.after_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.after_execute"), [`ConnectionEvents.after_execute.result`](#sqlalchemy.events.ConnectionEvents.after_execute.params.result "sqlalchemy.events.ConnectionEvents.after_execute")를 받습니다. 위에 “deprecated”로 나열된 이전 인수 시그니처를 받는 리스너 함수에 대한 지원은 향후 릴리스에서 제거됩니다.

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **clauseelement** – [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 SQL 표현식 구성 요소, [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 인스턴스 또는 문자열 문입니다.
      - **multiparams** – 여러 매개변수 집합이며, 딕셔너리의 리스트입니다.
      - **params** – 단일 매개변수 집합이며, 단일 딕셔너리입니다.
      - **execution_options** –

        있는 경우 문과 함께 전달된 실행 옵션의 딕셔너리입니다. 이는 문의 옵션, 연결의 옵션, 그리고 2.0 스타일 실행에서 메서드 자체에 전달된 옵션을 포함하여 사용될 모든 옵션을 병합한 것입니다.

        버전 1.4에 추가.
      - **result** – 실행이 생성한 [`CursorResult`](connections.md#sqlalchemy.engine.CursorResult "sqlalchemy.engine.CursorResult")입니다.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)before_cursor_execute(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: _DBAPIAnyExecuteParams*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") | None*, *executemany: bool*) → [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[str, _DBAPIAnyExecuteParams] | None**
    커서에 대해 호출될 문자열 SQL 문과 DBAPI별 매개변수 리스트를 받아, 실행 전에 저수준 커서 execute() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'before_cursor_execute')
    def receive_before_cursor_execute(conn, cursor, statement, parameters, context, executemany):
        "listen for the 'before_cursor_execute' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 SQL 문자열의 로깅과 늦은 단계의 수정에 좋은 선택입니다. 대상 백엔드에 특정한 것을 제외하면 매개변수 수정에는 덜 이상적입니다.

    이 이벤트는 선택적으로 `retval=True` 플래그와 함께 설정할 수 있습니다. 이 경우 `statement` 및 `parameters` 인수를 2-튜플로 반환해야 합니다:

    ```python
    @event.listens_for(Engine, "before_cursor_execute", retval=True)
    def before_cursor_execute(
        conn, cursor, statement, parameters, context, executemany
    ):
        # do something with statement, parameters
        return statement, parameters
    ```

    [`ConnectionEvents`](#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents")의 예제를 참고하세요.

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **cursor** – DBAPI 커서 객체
      - **statement** – DBAPI에 전달될 문자열 SQL 문
      - **parameters** – DBAPI `cursor`의 `execute()` 또는 `executemany()` 메서드에 전달되는 매개변수의 딕셔너리, 튜플 또는 리스트입니다. 일부 경우 `None`일 수 있습니다.
      - **context** – 사용 중인 [`ExecutionContext`](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext") 객체입니다. `None`일 수 있습니다.
      - **executemany** – 불리언이며, `True`이면 `executemany()` 호출이고 `False`이면 `execute()` 호출입니다.

    더 보기

    [`before_execute()`](#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute")

    [`after_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute")

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)before_execute(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *clauseelement: [Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable")*, *multiparams: _CoreMultiExecuteParams*, *params: _CoreSingleExecuteParams*, *execution_options: _ExecuteOptions*) → [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[[Executable](selectable.md#sqlalchemy.sql.expression.Executable "sqlalchemy.sql.expression.Executable"), _CoreMultiExecuteParams, _CoreSingleExecuteParams] | None**
    SQL로 렌더링되기 전의 컴파일되지 않은 SQL 구성 요소와 기타 객체를 받아 고수준 execute() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'before_execute')
    def receive_before_execute(conn, clauseelement, multiparams, params, execution_options):
        "listen for the 'before_execute' event"

        # ... (event handling logic) ...

    # DEPRECATED calling style (pre-1.4, will be removed in a future release)
    @event.listens_for(SomeEngine, 'before_execute')
    def receive_before_execute(conn, clauseelement, multiparams, params):
        "listen for the 'before_execute' event"

        # ... (event handling logic) ...
    ```

    버전 1.4에서 변경: 이제 [`ConnectionEvents.before_execute()`](#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute") 이벤트는 인수 [`ConnectionEvents.before_execute.conn`](#sqlalchemy.events.ConnectionEvents.before_execute.params.conn "sqlalchemy.events.ConnectionEvents.before_execute"), [`ConnectionEvents.before_execute.clauseelement`](#sqlalchemy.events.ConnectionEvents.before_execute.params.clauseelement "sqlalchemy.events.ConnectionEvents.before_execute"), [`ConnectionEvents.before_execute.multiparams`](#sqlalchemy.events.ConnectionEvents.before_execute.params.multiparams "sqlalchemy.events.ConnectionEvents.before_execute"), [`ConnectionEvents.before_execute.params`](#sqlalchemy.events.ConnectionEvents.before_execute.params.params "sqlalchemy.events.ConnectionEvents.before_execute"), [`ConnectionEvents.before_execute.execution_options`](#sqlalchemy.events.ConnectionEvents.before_execute.params.execution_options "sqlalchemy.events.ConnectionEvents.before_execute")를 받습니다. 위에 “deprecated”로 나열된 이전 인수 시그니처를 받는 리스너 함수에 대한 지원은 향후 릴리스에서 제거됩니다.

    이 이벤트는 매개변수 리스트가 여기서 일관된 형식이므로, SQL 컴파일 문제를 디버깅하고 데이터베이스에 보내는 매개변수를 이른 단계에서 조작하는 데 좋습니다.

    이 이벤트는 선택적으로 `retval=True` 플래그와 함께 설정할 수 있습니다. 이 경우 `clauseelement`, `multiparams`, `params` 인수를 3-튜플로 반환해야 합니다:

    ```python
    @event.listens_for(Engine, "before_execute", retval=True)
    def before_execute(conn, clauseelement, multiparams, params):
        # do something with clauseelement, multiparams, params
        return clauseelement, multiparams, params
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **clauseelement** – [`Connection.execute()`](connections.md#sqlalchemy.engine.Connection.execute "sqlalchemy.engine.Connection.execute")에 전달된 SQL 표현식 구성 요소, [`Compiled`](internals.md#sqlalchemy.engine.Compiled "sqlalchemy.engine.Compiled") 인스턴스 또는 문자열 문입니다.
      - **multiparams** – 여러 매개변수 집합이며, 딕셔너리의 리스트입니다.
      - **params** – 단일 매개변수 집합이며, 단일 딕셔너리입니다.
      - **execution_options** –

        있는 경우 문과 함께 전달된 실행 옵션의 딕셔너리입니다. 이는 문의 옵션, 연결의 옵션, 그리고 2.0 스타일 실행에서 메서드 자체에 전달된 옵션을 포함하여 사용될 모든 옵션을 병합한 것입니다.

        버전 1.4에 추가.

    더 보기

    [`before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)begin(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    begin() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'begin')
    def receive_begin(conn):
        "listen for the 'begin' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)begin_twophase(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *xid: Any*) → None**
    begin_twophase() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'begin_twophase')
    def receive_begin_twophase(conn, xid):
        "listen for the 'begin_twophase' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **xid** – 2단계 XID 식별자

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)commit(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    [`Transaction`](connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 시작한 commit() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'commit')
    def receive_commit(conn):
        "listen for the 'commit' event"

        # ... (event handling logic) ...
    ```

    `reset_on_return` 플래그가 `'commit'` 값으로 설정되어 있으면 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")도 체크인 시 DBAPI 연결을 “자동 커밋”할 수 있다는 점에 유의하세요. 이 커밋을 가로채려면 [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 훅을 사용하세요.

    **매개변수:**
      **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)commit_twophase(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *xid: Any*, *is_prepared: bool*) → None**
    commit_twophase() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'commit_twophase')
    def receive_commit_twophase(conn, xid, is_prepared):
        "listen for the 'commit_twophase' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **xid** – 2단계 XID 식별자
      - **is_prepared** – 불리언이며, [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 나타냅니다.

  ***attribute* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.ConnectionEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)engine_connect(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 생성을 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'engine_connect')
    def receive_engine_connect(conn):
        "listen for the 'engine_connect' event"

        # ... (event handling logic) ...

    # DEPRECATED calling style (pre-2.0, will be removed in a future release)
    @event.listens_for(SomeEngine, 'engine_connect')
    def receive_engine_connect(conn, branch):
        "listen for the 'engine_connect' event"

        # ... (event handling logic) ...
    ```

    버전 2.0에서 변경: 이제 [`ConnectionEvents.engine_connect()`](#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") 이벤트는 인수 [`ConnectionEvents.engine_connect.conn`](#sqlalchemy.events.ConnectionEvents.engine_connect.params.conn "sqlalchemy.events.ConnectionEvents.engine_connect")을 받습니다. 위에 “deprecated”로 나열된 이전 인수 시그니처를 받는 리스너 함수에 대한 지원은 향후 릴리스에서 제거됩니다.

    이 이벤트는 일반적으로 [`Engine.connect()`](connections.md#sqlalchemy.engine.Engine.connect "sqlalchemy.engine.Engine.connect") 메서드를 호출한 직접적인 결과로 호출됩니다.

    이는 DBAPI 수준에서 데이터베이스에 대한 실제 연결을 가리키는 [`PoolEvents.connect()`](#sqlalchemy.events.PoolEvents.connect "sqlalchemy.events.PoolEvents.connect") 메서드와 다릅니다. DBAPI 연결은 풀링되어 많은 연산에 재사용될 수 있습니다. 반면 이 이벤트는 그러한 DBAPI 연결을 감싸는 더 높은 수준의 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 래퍼가 생성되는 것만을 가리킵니다.

    또한 [`PoolEvents.checkout()`](#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout")이 다루는 DBAPI 연결이 아니라 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체에 특정하다는 점에서 [`PoolEvents.checkout()`](#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout") 이벤트와도 다릅니다. 다만 이 DBAPI 연결은 여기서 [`Connection.connection`](connections.md#sqlalchemy.engine.Connection.connection "sqlalchemy.engine.Connection.connection") 어트리뷰트를 통해 사용할 수 있습니다. 그러나 해당 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 무효화되고 다시 설정되면 단일 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체의 수명 안에 실제로 여러 [`PoolEvents.checkout()`](#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout") 이벤트가 있을 수 있다는 점에 유의하세요.

    **매개변수:**
      **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체입니다.

    더 보기

    [`PoolEvents.checkout()`](#sqlalchemy.events.PoolEvents.checkout "sqlalchemy.events.PoolEvents.checkout") 개별 DBAPI 연결에 대한 더 낮은 수준의 풀 체크아웃 이벤트

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)engine_disposed(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine")*) → None**
    [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드가 호출될 때 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'engine_disposed')
    def receive_engine_disposed(engine):
        "listen for the 'engine_disposed' event"

        # ... (event handling logic) ...
    ```

    [`Engine.dispose()`](connections.md#sqlalchemy.engine.Engine.dispose "sqlalchemy.engine.Engine.dispose") 메서드는 엔진에 연결 풀(예: [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool"))을 “폐기”하도록 지시하고 새 풀로 교체합니다. 이전 풀을 폐기하면 체크인되어 있는 기존 연결이 닫히는 효과가 있습니다. 새 풀은 처음 사용될 때까지 새 연결을 설정하지 않습니다.

    이 이벤트는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")과 관련된 리소스도 정리해야 함을 나타내는 데 사용할 수 있습니다. 이때 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")은 여전히 새 요청에 사용될 수 있으며, 그 경우 연결 리소스를 다시 확보한다는 점을 염두에 두세요.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)prepare_twophase(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *xid: Any*) → None**
    prepare_twophase() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'prepare_twophase')
    def receive_prepare_twophase(conn, xid):
        "listen for the 'prepare_twophase' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **xid** – 2단계 XID 식별자

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)release_savepoint(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *name: str*, *context: None*) → None**
    release_savepoint() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'release_savepoint')
    def receive_release_savepoint(conn, name, context):
        "listen for the 'release_savepoint' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **name** – 세이브포인트에 사용된 지정된 이름입니다.
      - **context** – 사용되지 않음

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)rollback(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*) → None**
    [`Transaction`](connections.md#sqlalchemy.engine.Transaction "sqlalchemy.engine.Transaction")이 시작한 rollback() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'rollback')
    def receive_rollback(conn):
        "listen for the 'rollback' event"

        # ... (event handling logic) ...
    ```

    `reset_on_return` 플래그가 기본값인 `'rollback'`으로 설정되어 있으면 [`Pool`](pooling.md#sqlalchemy.pool.Pool "sqlalchemy.pool.Pool")도 체크인 시 DBAPI 연결을 “자동 롤백”한다는 점에 유의하세요. 이 롤백을 가로채려면 [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset") 훅을 사용하세요.

    **매개변수:**
      **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체

    더 보기

    [`PoolEvents.reset()`](#sqlalchemy.events.PoolEvents.reset "sqlalchemy.events.PoolEvents.reset")

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)rollback_savepoint(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *name: str*, *context: None*) → None**
    rollback_savepoint() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'rollback_savepoint')
    def receive_rollback_savepoint(conn, name, context):
        "listen for the 'rollback_savepoint' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **name** – 세이브포인트에 사용된 지정된 이름입니다.
      - **context** – 사용되지 않음

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)rollback_twophase(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *xid: Any*, *is_prepared: bool*) → None**
    rollback_twophase() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'rollback_twophase')
    def receive_rollback_twophase(conn, xid, is_prepared):
        "listen for the 'rollback_twophase' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **xid** – 2단계 XID 식별자
      - **is_prepared** – 불리언이며, [`TwoPhaseTransaction.prepare()`](connections.md#sqlalchemy.engine.TwoPhaseTransaction.prepare "sqlalchemy.engine.TwoPhaseTransaction.prepare")가 호출되었는지 나타냅니다.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)savepoint(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *name: str*) → None**
    savepoint() 이벤트를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'savepoint')
    def receive_savepoint(conn, name):
        "listen for the 'savepoint' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **conn** – [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **name** – 세이브포인트에 사용된 지정된 이름입니다.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)set_connection_execution_options(*conn: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.base.Connection")*, *opts: Dict[str, Any]*) → None**
    [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드가 호출될 때 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'set_connection_execution_options')
    def receive_set_connection_execution_options(conn, opts):
        "listen for the 'set_connection_execution_options' event"

        # ... (event handling logic) ...
    ```

    이 메서드는 새로 업데이트된 실행 옵션 컬렉션과 함께 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 생성된 후, 그러나 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 그 새 옵션 중 어느 것에 대해서도 동작하기 전에 호출됩니다.

    부모 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에서 실행 옵션을 상속하는 새 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")이 생성될 때는 이 메서드가 호출되지 않는다는 점에 유의하세요. 이 상황을 가로채려면 [`ConnectionEvents.engine_connect()`](#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") 이벤트를 사용하세요.

    **매개변수:**
      - **conn** – 새로 복사된 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection") 객체
      - **opts** –

        [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드에 전달된 옵션의 딕셔너리입니다. 최종적으로 적용되는 옵션에 영향을 주기 위해 이 딕셔너리를 제자리에서 수정할 수 있습니다.

        버전 2.0에 추가: `opts` 딕셔너리를 제자리에서 수정할 수 있습니다.

    더 보기

    [`ConnectionEvents.set_engine_execution_options()`](#sqlalchemy.events.ConnectionEvents.set_engine_execution_options "sqlalchemy.events.ConnectionEvents.set_engine_execution_options") - [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options")가 호출될 때 호출되는 이벤트.

  ***method* [`sqlalchemy.events.ConnectionEvents.`](#sqlalchemy.events.ConnectionEvents)set_engine_execution_options(*engine: [Engine](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.base.Engine")*, *opts: Dict[str, Any]*) → None**
    [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드가 호출될 때 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'set_engine_execution_options')
    def receive_set_engine_execution_options(engine, opts):
        "listen for the 'set_engine_execution_options' event"

        # ... (event handling logic) ...
    ```

    [`Engine.execution_options()`](connections.md#sqlalchemy.engine.Engine.execution_options "sqlalchemy.engine.Engine.execution_options") 메서드는 새 옵션을 저장하는 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")의 얕은 복사본을 생성합니다. 그 새 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")이 여기에 전달됩니다. 이 메서드의 특정 응용은, 이러한 실행 옵션에 특정한 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")별 작업을 수행할 [`ConnectionEvents.engine_connect()`](#sqlalchemy.events.ConnectionEvents.engine_connect "sqlalchemy.events.ConnectionEvents.engine_connect") 이벤트 핸들러를 주어진 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")에 추가하는 것입니다.

    **매개변수:**
      - **conn** – 새로 복사된 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine") 객체
      - **opts** –

        [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options") 메서드에 전달된 옵션의 딕셔너리입니다. 최종적으로 적용되는 옵션에 영향을 주기 위해 이 딕셔너리를 제자리에서 수정할 수 있습니다.

        버전 2.0에 추가: `opts` 딕셔너리를 제자리에서 수정할 수 있습니다.

    더 보기

    [`ConnectionEvents.set_connection_execution_options()`](#sqlalchemy.events.ConnectionEvents.set_connection_execution_options "sqlalchemy.events.ConnectionEvents.set_connection_execution_options") - [`Connection.execution_options()`](connections.md#sqlalchemy.engine.Connection.execution_options "sqlalchemy.engine.Connection.execution_options")가 호출될 때 호출되는 이벤트.

***class* sqlalchemy.events.DialectEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  실행 대체 함수를 위한 이벤트 인터페이스입니다.

  이러한 이벤트를 사용하면 DBAPI와 상호작용하는 주요 방언 함수를 직접 계측하고 대체할 수 있습니다.

  참고

  [`DialectEvents`](#sqlalchemy.events.DialectEvents "sqlalchemy.events.DialectEvents") 훅은 **준공개**이며 실험적인 것으로 간주해야 합니다. 이러한 훅은 일반적인 용도가 아니며, DBAPI 메커니즘을 복잡하게 다시 구성하여 기존 방언에 주입해야 하는 상황에만 사용합니다. 일반적인 용도의 문 가로채기 이벤트에는 [`ConnectionEvents`](#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents") 인터페이스를 사용하세요.

  더 보기

  [`ConnectionEvents.before_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.before_cursor_execute "sqlalchemy.events.ConnectionEvents.before_cursor_execute")

  [`ConnectionEvents.before_execute()`](#sqlalchemy.events.ConnectionEvents.before_execute "sqlalchemy.events.ConnectionEvents.before_execute")

  [`ConnectionEvents.after_cursor_execute()`](#sqlalchemy.events.ConnectionEvents.after_cursor_execute "sqlalchemy.events.ConnectionEvents.after_cursor_execute")

  [`ConnectionEvents.after_execute()`](#sqlalchemy.events.ConnectionEvents.after_execute "sqlalchemy.events.ConnectionEvents.after_execute")

  | Member Name | 설명 |
  | --- | --- |
  | [dispatch](#sqlalchemy.events.DialectEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |
  | [do_connect](#sqlalchemy.events.DialectEvents.do_connect)() | 연결이 이루어지기 전에 연결 인수를 받습니다. |
  | [do_execute](#sqlalchemy.events.DialectEvents.do_execute)() | execute()가 호출될 커서를 받습니다. |
  | [do_execute_no_params](#sqlalchemy.events.DialectEvents.do_execute_no_params)() | 매개변수 없이 execute()가 호출될 커서를 받습니다. |
  | [do_executemany](#sqlalchemy.events.DialectEvents.do_executemany)() | executemany()가 호출될 커서를 받습니다. |
  | [do_setinputsizes](#sqlalchemy.events.DialectEvents.do_setinputsizes)() | 수정할 수 있도록 setinputsizes 딕셔너리를 받습니다. |
  | [handle_error](#sqlalchemy.events.DialectEvents.handle_error)() | 일반적으로 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 범위 안에서 발생하지만 이에 국한되지 않는, [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 처리하는 모든 예외를 가로챕니다. |

  ***attribute* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.DialectEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)do_connect(*dialect: [Dialect](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")*, *conn_rec: [ConnectionPoolEntry](pooling.md#sqlalchemy.pool.ConnectionPoolEntry "sqlalchemy.pool.ConnectionPoolEntry")*, *cargs: [Tuple](sqlelement.md#sqlalchemy.sql.expression.Tuple "sqlalchemy.sql.expression.Tuple")[Any, ...]*, *cparams: Dict[str, Any]*) → [DBAPIConnection](internals.md#sqlalchemy.engine.interfaces.DBAPIConnection "sqlalchemy.engine.interfaces.DBAPIConnection") | None**
    연결이 이루어지기 전에 연결 인수를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'do_connect')
    def receive_do_connect(dialect, conn_rec, cargs, cparams):
        "listen for the 'do_connect' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 DBAPI `connect()` 함수가 호출되는 방식을 제어하는 cargs 및/또는 cparams 컬렉션을 핸들러가 조작할 수 있다는 점에서 유용합니다. `cargs`는 항상 제자리에서 변경할 수 있는 Python 리스트이고, `cparams`는 마찬가지로 변경할 수 있는 Python 딕셔너리입니다:

    ```python
    e = create_engine("postgresql+psycopg2://user@host/dbname")

    @event.listens_for(e, "do_connect")
    def receive_do_connect(dialect, conn_rec, cargs, cparams):
        cparams["password"] = "some_password"
    ```

    이벤트 훅은 `None`이 아닌 DBAPI 연결 객체를 반환하여 `connect()` 호출을 완전히 재정의하는 데 사용할 수도 있습니다:

    ```python
    e = create_engine("postgresql+psycopg2://user@host/dbname")

    @event.listens_for(e, "do_connect")
    def receive_do_connect(dialect, conn_rec, cargs, cparams):
        return psycopg2.connect(*cargs, **cparams)
    ```

    더 보기

    [사용자 정의 DBAPI connect() 인수 / 연결 시 루틴](engines.md#custom-dbapi-args)

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)do_execute(*cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: _DBAPISingleExecuteParams*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → Literal[True] | None**
    execute()가 호출될 커서를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'do_execute')
    def receive_do_execute(cursor, statement, parameters, context):
        "listen for the 'do_execute' event"

        # ... (event handling logic) ...
    ```

    이후 이벤트의 호출을 중단하고 커서 실행이 이벤트 핸들러 안에서 이미 이루어졌음을 나타내려면 True 값을 반환하세요.

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)do_execute_no_params(*cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → Literal[True] | None**
    매개변수 없이 execute()가 호출될 커서를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'do_execute_no_params')
    def receive_do_execute_no_params(cursor, statement, context):
        "listen for the 'do_execute_no_params' event"

        # ... (event handling logic) ...
    ```

    이후 이벤트의 호출을 중단하고 커서 실행이 이벤트 핸들러 안에서 이미 이루어졌음을 나타내려면 True 값을 반환하세요.

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)do_executemany(*cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: _DBAPIMultiExecuteParams*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → Literal[True] | None**
    executemany()가 호출될 커서를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'do_executemany')
    def receive_do_executemany(cursor, statement, parameters, context):
        "listen for the 'do_executemany' event"

        # ... (event handling logic) ...
    ```

    이후 이벤트의 호출을 중단하고 커서 실행이 이벤트 핸들러 안에서 이미 이루어졌음을 나타내려면 True 값을 반환하세요.

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)do_setinputsizes(*inputsizes: Dict[[BindParameter](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter")[Any], Any]*, *cursor: [DBAPICursor](internals.md#sqlalchemy.engine.interfaces.DBAPICursor "sqlalchemy.engine.interfaces.DBAPICursor")*, *statement: str*, *parameters: _DBAPIAnyExecuteParams*, *context: [ExecutionContext](internals.md#sqlalchemy.engine.ExecutionContext "sqlalchemy.engine.ExecutionContext")*) → None**
    수정할 수 있도록 setinputsizes 딕셔너리를 받습니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'do_setinputsizes')
    def receive_do_setinputsizes(inputsizes, cursor, statement, parameters, context):
        "listen for the 'do_setinputsizes' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 특정 문의 매개변수 바인딩에 관한 정보를 전달하는 DBAPI `cursor.setinputsizes()` 메서드를 방언이 활용하는 경우에 내보내집니다. 주어진 `inputsizes` 딕셔너리는 [`BindParameter`](sqlelement.md#sqlalchemy.sql.expression.BindParameter "sqlalchemy.sql.expression.BindParameter") 객체를 키로 포함하며, 값으로는 DBAPI별 타입 객체에 연결됩니다. 바인딩되지 않은 매개변수는 값이 `None`인 상태로 딕셔너리에 추가되며, 이는 해당 매개변수가 최종 setinputsizes 호출에 포함되지 않음을 의미합니다. 이 이벤트는 바인딩되는 데이터 타입을 검사 및/또는 로깅하고 딕셔너리를 제자리에서 수정하는 데 사용할 수 있습니다. 이 딕셔너리에서 매개변수를 추가, 수정, 제거할 수 있습니다. 호출자는 일반적으로 DBAPI 객체에 관한 결정을 내리기 위해 주어진 바인드 객체의 `BindParameter.type` 어트리뷰트를 검사하게 됩니다.

    이벤트 후 `inputsizes` 딕셔너리는 `cursor.setinputsizes`에 전달될 적절한 데이터 구조로 변환됩니다. 이는 위치 기반 바인딩된 매개변수 실행 스타일의 경우 리스트이고, 이름 기반 바인딩된 매개변수 실행 스타일의 경우 문자열 매개변수 키에서 DBAPI 타입 객체로의 딕셔너리입니다.

    setinputsizes 훅은 전반적으로 `use_setinputsizes=True` 플래그를 포함하는 방언에만 사용됩니다. 이를 사용하는 방언에는 python-oracledb, cx_Oracle, pg8000, asyncpg, pyodbc 방언이 포함됩니다.

    참고

    pyodbc와 함께 사용하려면 `use_setinputsizes` 플래그를 방언에 전달해야 합니다. 예를 들면 다음과 같습니다:

    ```python
    create_engine("mssql+pyodbc://...", use_setinputsizes=True)
    ```

    더 보기

    [setinputsizes 지원](../dialects/mssql.md#mssql-pyodbc-setinputsizes)

    더 보기

    [setinputsizes를 사용한 cx_Oracle 데이터 바인딩 성능의 세밀한 제어](../dialects/oracle.md#cx-oracle-setinputsizes)

  ***method* [`sqlalchemy.events.DialectEvents.`](#sqlalchemy.events.DialectEvents)handle_error(*exception_context: [ExceptionContext](connections.md#sqlalchemy.engine.ExceptionContext "sqlalchemy.engine.ExceptionContext")*) → BaseException | None**
    일반적으로 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")의 범위 안에서 발생하지만 이에 국한되지 않는, [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")가 처리하는 모든 예외를 가로챕니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeEngine, 'handle_error')
    def receive_handle_error(exception_context):
        "listen for the 'handle_error' event"

        # ... (event handling logic) ...
    ```

    버전 2.0에서 변경: [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트는 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 매개변수로 구성된 “사전 ping” 연산에도 참여할 수 있도록 [`ConnectionEvents`](#sqlalchemy.events.ConnectionEvents "sqlalchemy.events.ConnectionEvents") 클래스에서 [`DialectEvents`](#sqlalchemy.events.DialectEvents "sqlalchemy.events.DialectEvents") 클래스로 이동했습니다. 이벤트는 계속 [`Engine`](connections.md#sqlalchemy.engine.Engine "sqlalchemy.engine.Engine")을 이벤트 대상으로 사용하여 등록하지만, [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error")의 이벤트 대상으로 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")을 사용하는 것은 더 이상 지원되지 않는다는 점에 유의하세요.

    여기에는 인코딩 오류 및 기타 문 유효성 검사 오류를 포함하여 DBAPI가 내보내는 모든 예외와 SQLAlchemy의 문 호출 과정 안에서 발생하는 모든 예외가 포함됩니다. 이벤트가 호출되는 다른 영역에는 트랜잭션 시작 및 종료, 결과 행 가져오기, 커서 생성이 포함됩니다.

    [`handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error")는 *언제든지* 새로운 종류의 예외와 새로운 호출 시나리오를 지원할 수 있다는 점에 유의하세요. 이 이벤트를 사용하는 코드는 마이너 릴리스에 새로운 호출 패턴이 나타날 것으로 예상해야 합니다.

    예외에 대응하는 다양한 멤버를 지원하고 하위 호환성을 깨지 않고 이벤트를 확장할 수 있도록, 받는 유일한 인수는 [`ExceptionContext`](connections.md#sqlalchemy.engine.ExceptionContext "sqlalchemy.engine.ExceptionContext")의 인스턴스입니다. 이 객체는 예외에 관한 세부 정보를 나타내는 데이터 멤버를 포함합니다.

    이 훅이 지원하는 사용 사례는 다음과 같습니다.

    - 로깅 및 디버깅을 위한 읽기 전용 저수준 예외 처리
    - **일부** 방언이 사용하는 “pre_ping” 핸들러의 경우를 포함하여, DBAPI 연결 오류 메시지가 데이터베이스 연결을 다시 연결해야 함을 나타내는지 설정하기
    - 특정 예외에 대한 응답으로 연결 또는 이를 소유하는 연결 풀을 무효화하거나 만료시킬지 설정하거나 비활성화하기
    - 예외 다시 작성하기

    이 훅은 실패한 연산의 커서(있는 경우)가 아직 열려 있고 접근할 수 있는 동안 호출됩니다. 이 커서에서 특별한 정리 연산을 호출할 수 있습니다. SQLAlchemy는 이 훅이 호출된 후 이 커서를 닫으려고 합니다.

    SQLAlchemy 2.0부터 [`create_engine.pool_pre_ping`](engines.md#sqlalchemy.create_engine.params.pool_pre_ping "sqlalchemy.create_engine") 매개변수로 활성화된 “pre_ping” 핸들러도 **데이터베이스의 활성 상태를 감지하기 위해 연결 끊김 코드에 의존하는 방언의 경우** [`handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 과정에 참여합니다. psycopg, psycopg2 및 대부분의 MySQL 방언과 같은 일부 방언은 연결 끊김 코드를 사용하지 않는, DBAPI가 제공하는 네이티브 `ping()` 메서드를 활용한다는 점에 유의하세요.

    버전 2.0.0에서 변경: [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트 훅은 연결 풀 “사전 ping” 연산에 참여합니다. 이 사용에서 [`ExceptionContext.engine`](connections.md#sqlalchemy.engine.ExceptionContext.engine "sqlalchemy.engine.ExceptionContext.engine") 어트리뷰트는 `None`이지만, 사용 중인 [`Dialect`](internals.md#sqlalchemy.engine.Dialect "sqlalchemy.engine.Dialect")는 항상 [`ExceptionContext.dialect`](connections.md#sqlalchemy.engine.ExceptionContext.dialect "sqlalchemy.engine.ExceptionContext.dialect") 어트리뷰트를 통해 사용할 수 있습니다.

    버전 2.0.5에서 변경: 연결 풀 사전 ping 연산 안에서 [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트 훅이 실행될 때 `True`로 설정되는 [`ExceptionContext.is_pre_ping`](connections.md#sqlalchemy.engine.ExceptionContext.is_pre_ping "sqlalchemy.engine.ExceptionContext.is_pre_ping") 어트리뷰트를 추가했습니다.

    버전 2.0.5에서 변경: PostgreSQL `psycopg` 및 `psycopg2` 드라이버와 모든 MySQL 드라이버가 연결 풀 “사전 ping” 연산 중에 [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트 훅에 제대로 참여할 수 있도록 문제를 수정했습니다. 이전에는 이러한 드라이버에서 구현이 동작하지 않았습니다.

    핸들러 함수가 SQLAlchemy가 구성한 예외를 사용자 정의 예외로 대체하는 데는 두 가지 방법이 있습니다. 첫째, 이 새 예외를 직접 발생시킬 수 있으며, 이 경우 이후의 모든 이벤트 리스너를 건너뛰고 적절한 정리가 이루어진 후 예외가 발생합니다:

    ```python
    @event.listens_for(Engine, "handle_error")
    def handle_exception(context):
        if isinstance(
            context.original_exception, psycopg2.OperationalError
        ) and "failed" in str(context.original_exception):
            raise MySpecialException("failed operation")
    ```

    경고

    [`DialectEvents.handle_error()`](#sqlalchemy.events.DialectEvents.handle_error "sqlalchemy.events.DialectEvents.handle_error") 이벤트는 실패한 문이 발생시키는 최종 예외로 예외를 다시 던질 수 있도록 특별히 제공되므로, 사용자 정의 이벤트 핸들러 자체가 실패하여 예상치 못한 예외를 던지면 **스택 트레이스가 오해를 일으킬 수 있습니다**. 스택 트레이스가 실제로 실패한 코드 줄을 보여 주지 않을 수 있습니다! 여기서는 신중하게 코드를 작성하고, 예상치 못한 예외가 발생하면 로깅 및/또는 인라인 디버깅을 사용하는 것이 좋습니다.

    또는 `retval=True` 수정자로 핸들러를 구성하고 함수에서 새 예외 인스턴스를 반환하는 “연쇄” 스타일의 이벤트 처리를 사용할 수 있습니다. 이 경우 이벤트 처리는 다음 핸들러로 계속됩니다. “연쇄된” 예외는 [`ExceptionContext.chained_exception`](connections.md#sqlalchemy.engine.ExceptionContext.chained_exception "sqlalchemy.engine.ExceptionContext.chained_exception")을 사용하여 얻을 수 있습니다:

    ```python
    @event.listens_for(Engine, "handle_error", retval=True)
    def handle_exception(context):
        if (
            context.chained_exception is not None
            and "special" in context.chained_exception.message
        ):
            return MySpecialException(
                "failed", cause=context.chained_exception
            )
    ```

    `None`을 반환하는 핸들러를 체인 안에서 사용할 수 있습니다. 핸들러가 `None`을 반환하면 이전 예외 인스턴스(있는 경우)가 다음 핸들러로 전달되는 현재 예외로 유지됩니다.

    사용자 정의 예외가 발생하거나 반환되면 SQLAlchemy는 이 새 예외를 그대로 발생시키며, 어떤 SQLAlchemy 객체로도 감싸지 않습니다. 예외가 [`sqlalchemy.exc.StatementError`](exceptions.md#sqlalchemy.exc.StatementError "sqlalchemy.exc.StatementError")의 서브클래스가 아니면 특정 기능을 사용할 수 없을 수 있습니다. 현재 여기에는 자동 플러시 과정 안에서 발생한 예외에 “autoflush”에 관한 세부 힌트를 추가하는 ORM의 기능이 포함됩니다.

    **매개변수:**
      **context** – [`ExceptionContext`](connections.md#sqlalchemy.engine.ExceptionContext "sqlalchemy.engine.ExceptionContext") 객체입니다. 사용할 수 있는 모든 멤버에 관한 자세한 내용은 이 클래스를 참고하세요.

    더 보기

    [연결 끊김 시나리오에 대한 새 데이터베이스 오류 코드 지원하기](pooling.md#pool-new-disconnect-codes)

## 스키마 이벤트

| 객체 이름 | 설명 |
| --- | --- |
| [DDLEvents](#sqlalchemy.events.DDLEvents) | 스키마 객체, 즉 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 등을 포함한 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 및 기타 [`SchemaEventTarget`](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") 서브클래스의 이벤트 리스너를 정의합니다. |
| [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget) | [`DDLEvents`](#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents") 이벤트의 대상이 되는 요소의 기본 클래스입니다. |

***class* sqlalchemy.events.DDLEvents**
  *상속 원본*: `sqlalchemy.event.Events`

  스키마 객체, 즉 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData"), [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table"), [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column") 등을 포함한 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 및 기타 [`SchemaEventTarget`](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget") 서브클래스의 이벤트 리스너를 정의합니다.

  **생성 / 삭제 이벤트**

  CREATE 및 DROP 명령이 데이터베이스에 내보내질 때 발생하는 이벤트입니다. 이 범주의 이벤트 훅에는 [`DDLEvents.before_create()`](#sqlalchemy.events.DDLEvents.before_create "sqlalchemy.events.DDLEvents.before_create"), [`DDLEvents.after_create()`](#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create"), [`DDLEvents.before_drop()`](#sqlalchemy.events.DDLEvents.before_drop "sqlalchemy.events.DDLEvents.before_drop"), [`DDLEvents.after_drop()`](#sqlalchemy.events.DDLEvents.after_drop "sqlalchemy.events.DDLEvents.after_drop")이 포함됩니다.

  이러한 이벤트는 [`MetaData.create_all()`](metadata.md#sqlalchemy.schema.MetaData.create_all "sqlalchemy.schema.MetaData.create_all") 및 [`MetaData.drop_all()`](metadata.md#sqlalchemy.schema.MetaData.drop_all "sqlalchemy.schema.MetaData.drop_all")과 같은 스키마 수준 메서드를 사용할 때 내보내집니다. [`Table.create()`](metadata.md#sqlalchemy.schema.Table.create "sqlalchemy.schema.Table.create"), [`Table.drop()`](metadata.md#sqlalchemy.schema.Table.drop "sqlalchemy.schema.Table.drop"), [`Index.create()`](constraints.md#sqlalchemy.schema.Index.create "sqlalchemy.schema.Index.create")와 같은 객체별 생성/삭제 메서드와 [`ENUM.create()`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM.create "sqlalchemy.dialects.postgresql.ENUM.create")와 같은 방언별 메서드도 포함됩니다.

  버전 2.0에 추가: 이제 [`DDLEvents`](#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents") 이벤트 훅은 제약 조건, 인덱스, 방언별 스키마 타입을 포함한 테이블이 아닌 객체에서도 발생합니다.

  이벤트 훅은 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체나 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 컬렉션뿐만 아니라, 별개의 SQL 명령을 사용하여 개별적으로 생성하고 삭제할 수 있는 모든 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 클래스 또는 객체에 직접 연결할 수 있습니다. 이러한 클래스에는 [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence")와 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")과 같은 방언별 클래스가 포함됩니다.

  다음은 [`DDLEvents.after_create()`](#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create") 이벤트를 사용하는 예제이며, 사용자 정의 이벤트 훅이 `CREATE TABLE`이 내보내진 후 현재 연결에 `ALTER TABLE` 명령을 내보냅니다:

  ```python
  from sqlalchemy import create_engine
  from sqlalchemy import event
  from sqlalchemy import Table, Column, Metadata, Integer

  m = MetaData()
  some_table = Table("some_table", m, Column("data", Integer))

  @event.listens_for(some_table, "after_create")
  def after_create(target, connection, **kw):
      connection.execute(
          text("ALTER TABLE %s SET name=foo_%s" % (target.name, target.name))
      )

  some_engine = create_engine("postgresql://scott:tiger@host/test")

  # will emit "CREATE TABLE some_table" as well as the above
  # "ALTER TABLE" statement afterwards
  m.create_all(some_engine)
  ```

  [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint"), [`UniqueConstraint`](constraints.md#sqlalchemy.schema.UniqueConstraint "sqlalchemy.schema.UniqueConstraint"), [`CheckConstraint`](constraints.md#sqlalchemy.schema.CheckConstraint "sqlalchemy.schema.CheckConstraint")와 같은 제약 조건 객체도 이러한 이벤트를 구독할 수 있지만, 이러한 객체는 보통 이를 둘러싸는 `CREATE TABLE` 문 안에 인라인으로 렌더링되고 `DROP TABLE` 문에서 암묵적으로 삭제되므로 일반적으로 이벤트를 생성하지 **않습니다**.

  [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index") 구성 요소의 경우 `CREATE INDEX`에 대해 이벤트 훅이 내보내지지만, SQLAlchemy는 테이블을 삭제할 때 일반적으로 `DROP INDEX`를 내보내지 않습니다. 이 역시 `DROP TABLE` 문 안에 암묵적으로 포함되기 때문입니다.

  버전 2.0에 추가: 생성/삭제 이벤트에 대한 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체 지원이 이전의 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 및 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 지원에서 [`Constraint`](constraints.md#sqlalchemy.schema.Constraint "sqlalchemy.schema.Constraint")와 모든 서브클래스, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence"), 그리고 [`ENUM`](../dialects/postgresql.md#sqlalchemy.dialects.postgresql.ENUM "sqlalchemy.dialects.postgresql.ENUM")과 같은 일부 타입 관련 구성 요소도 포함하도록 확장되었습니다.

  참고

  이러한 이벤트 훅은 SQLAlchemy의 생성/삭제 메서드 범위 안에서만 내보내지며, [alembic](https://alembic.sqlalchemy.org)과 같은 도구가 반드시 지원하는 것은 아닙니다.

  **연결(attachment) 이벤트**

  연결 이벤트는 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관되거나 [`ForeignKeyConstraint`](constraints.md#sqlalchemy.schema.ForeignKeyConstraint "sqlalchemy.schema.ForeignKeyConstraint")가 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 연관될 때와 같이, 자식 스키마 요소가 부모와 연관될 때마다 동작을 사용자 정의하기 위해 제공됩니다. 이러한 이벤트에는 [`DDLEvents.before_parent_attach()`](#sqlalchemy.events.DDLEvents.before_parent_attach "sqlalchemy.events.DDLEvents.before_parent_attach") 및 [`DDLEvents.after_parent_attach()`](#sqlalchemy.events.DDLEvents.after_parent_attach "sqlalchemy.events.DDLEvents.after_parent_attach")가 포함됩니다.

  **리플렉션 이벤트**

  [`DDLEvents.column_reflect()`](#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 이벤트는 데이터베이스 테이블의 [리플렉션](../glossary.md#term-reflection)이 진행될 때 데이터베이스 열의 Python 내 정의를 가로채고 수정하는 데 사용됩니다.

  **제네릭 DDL과 함께 사용하기**

  DDL 이벤트는 [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 클래스 및 DDL 절 구성 요소의 [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement") 계층 구조와 긴밀하게 통합되며, 이들은 그 자체가 리스너 콜러블로 적합합니다:

  ```python
  from sqlalchemy import DDL

  event.listen(
      some_table,
      "after_create",
      DDL("ALTER TABLE %(table)s SET name=foo_%(table)s"),
  )
  ```

  **MetaData 복사본으로의 이벤트 전파**

  모든 `DDLEvent` 이벤트에서 `propagate=True` 키워드 인수는 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata") 메서드를 사용할 때 만들어지는 객체의 복사본에 주어진 이벤트 핸들러가 전파되도록 보장합니다:

  ```python
  from sqlalchemy import DDL

  metadata = MetaData()
  some_table = Table("some_table", metadata, Column("data", Integer))

  event.listen(
      some_table,
      "after_create",
      DDL("ALTER TABLE %(table)s SET name=foo_%(table)s"),
      propagate=True,
  )

  new_metadata = MetaData()
  new_table = some_table.to_metadata(new_metadata)
  ```

  위 [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL") 객체는 `some_table`과 `new_table` [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체 모두에 대해 [`DDLEvents.after_create()`](#sqlalchemy.events.DDLEvents.after_create "sqlalchemy.events.DDLEvents.after_create") 이벤트와 연관됩니다.

  더 보기

  [이벤트](event.md#event-toplevel)

  [`ExecutableDDLElement`](ddl.md#sqlalchemy.schema.ExecutableDDLElement "sqlalchemy.schema.ExecutableDDLElement")

  [`DDL`](ddl.md#sqlalchemy.schema.DDL "sqlalchemy.schema.DDL")

  [DDL 시퀀스 제어하기](ddl.md#schema-ddl-sequences)

  | Member Name | 설명 |
  | --- | --- |
  | [after_create](#sqlalchemy.events.DDLEvents.after_create)() | CREATE 문이 내보내진 후 호출됩니다. |
  | [after_drop](#sqlalchemy.events.DDLEvents.after_drop)() | DROP 문이 내보내진 후 호출됩니다. |
  | [after_parent_attach](#sqlalchemy.events.DDLEvents.after_parent_attach)() | [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")이 부모 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관된 후 호출됩니다. |
  | [before_create](#sqlalchemy.events.DDLEvents.before_create)() | CREATE 문이 내보내지기 전에 호출됩니다. |
  | [before_drop](#sqlalchemy.events.DDLEvents.before_drop)() | DROP 문이 내보내지기 전에 호출됩니다. |
  | [before_parent_attach](#sqlalchemy.events.DDLEvents.before_parent_attach)() | [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")이 부모 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관되기 전에 호출됩니다. |
  | [column_reflect](#sqlalchemy.events.DDLEvents.column_reflect)() | [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 리플렉션될 때 조회된 각 ‘열 정보’ 단위에 대해 호출됩니다. |
  | [dispatch](#sqlalchemy.events.DDLEvents.dispatch) | _Dispatch 클래스에 대한 역참조입니다. |

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)after_create(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → None**
    CREATE 문이 내보내진 후 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'after_create')
    def receive_after_create(target, connection, **kw):
        "listen for the 'after_create' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** –

        이벤트의 대상인 `SchemaObject`입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 또는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 객체이며, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등 모든 생성/삭제 객체도 포함합니다.

        버전 2.0에 추가: 모든 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에 대한 지원이 추가되었습니다.
      - **connection** – CREATE 문이 내보내진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다.
      - ****kw** – 이벤트와 관련된 추가 키워드 인수입니다. 이 딕셔너리의 내용은 릴리스마다 다를 수 있으며, 메타데이터 수준 이벤트에서 생성되는 테이블의 리스트, checkfirst 플래그, 내부 이벤트가 사용하는 기타 요소를 포함합니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)after_drop(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → None**
    DROP 문이 내보내진 후 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'after_drop')
    def receive_after_drop(target, connection, **kw):
        "listen for the 'after_drop' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** –

        이벤트의 대상인 `SchemaObject`입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 또는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 객체이며, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등 모든 생성/삭제 객체도 포함합니다.

        버전 2.0에 추가: 모든 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에 대한 지원이 추가되었습니다.
      - **connection** – DROP 문이 내보내진 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다.
      - ****kw** – 이벤트와 관련된 추가 키워드 인수입니다. 이 딕셔너리의 내용은 릴리스마다 다를 수 있으며, 메타데이터 수준 이벤트에서 생성되는 테이블의 리스트, checkfirst 플래그, 내부 이벤트가 사용하는 기타 요소를 포함합니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)after_parent_attach(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *parent: [SchemaItem](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")*) → None**
    [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")이 부모 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관된 후 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'after_parent_attach')
    def receive_after_parent_attach(target, parent):
        "listen for the 'after_parent_attach' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 대상 객체
      - **parent** – 대상이 연결되는 부모입니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)before_create(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → None**
    CREATE 문이 내보내지기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'before_create')
    def receive_before_create(target, connection, **kw):
        "listen for the 'before_create' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** –

        이벤트의 대상인 `SchemaObject`입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 또는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 객체이며, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등 모든 생성/삭제 객체도 포함합니다.

        버전 2.0에 추가: 모든 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에 대한 지원이 추가되었습니다.
      - **connection** – CREATE 문이 내보내질 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다.
      - ****kw** – 이벤트와 관련된 추가 키워드 인수입니다. 이 딕셔너리의 내용은 릴리스마다 다를 수 있으며, 메타데이터 수준 이벤트에서 생성되는 테이블의 리스트, checkfirst 플래그, 내부 이벤트가 사용하는 기타 요소를 포함합니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자를 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `insert=True` 수정자를 받습니다. True이면 리스너 함수는 발견 시 내부 이벤트 리스트의 앞에 추가되며, 이 인수를 전달하지 않는 등록된 리스너 함수보다 먼저 실행됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)before_drop(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *connection: [Connection](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")*, *kw: Any*) → None**
    DROP 문이 내보내지기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'before_drop')
    def receive_before_drop(target, connection, **kw):
        "listen for the 'before_drop' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** –

        이벤트의 대상인 `SchemaObject`입니다. [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 또는 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")과 같은 객체이며, [`Index`](constraints.md#sqlalchemy.schema.Index "sqlalchemy.schema.Index"), [`Sequence`](defaults.md#sqlalchemy.schema.Sequence "sqlalchemy.schema.Sequence") 등 모든 생성/삭제 객체도 포함합니다.

        버전 2.0에 추가: 모든 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem") 객체에 대한 지원이 추가되었습니다.
      - **connection** – DROP 문이 내보내질 [`Connection`](connections.md#sqlalchemy.engine.Connection "sqlalchemy.engine.Connection")입니다.
      - ****kw** – 이벤트와 관련된 추가 키워드 인수입니다. 이 딕셔너리의 내용은 릴리스마다 다를 수 있으며, 메타데이터 수준 이벤트에서 생성되는 테이블의 리스트, checkfirst 플래그, 내부 이벤트가 사용하는 기타 요소를 포함합니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)before_parent_attach(*target: [SchemaEventTarget](#sqlalchemy.events.SchemaEventTarget "sqlalchemy.events.SchemaEventTarget")*, *parent: [SchemaItem](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")*) → None**
    [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")이 부모 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 연관되기 전에 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'before_parent_attach')
    def receive_before_parent_attach(target, parent):
        "listen for the 'before_parent_attach' event"

        # ... (event handling logic) ...
    ```

    **매개변수:**
      - **target** – 대상 객체
      - **parent** – 대상이 연결되는 부모입니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

  ***method* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)column_reflect(*inspector: [Inspector](reflection.md#sqlalchemy.engine.reflection.Inspector "sqlalchemy.engine.reflection.Inspector")*, *table: [Table](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")*, *column_info: [ReflectedColumn](reflection.md#sqlalchemy.engine.interfaces.ReflectedColumn "sqlalchemy.engine.interfaces.ReflectedColumn")*) → None**
    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")이 리플렉션될 때 조회된 각 ‘열 정보’ 단위에 대해 호출됩니다.

    인수 형태의 예:

    ```python
    from sqlalchemy import event

    @event.listens_for(SomeSchemaClassOrObject, 'column_reflect')
    def receive_column_reflect(inspector, table, column_info):
        "listen for the 'column_reflect' event"

        # ... (event handling logic) ...
    ```

    이 이벤트는 특정 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 인스턴스에 적용하여 사용하는 것이 가장 쉬우며, 이 경우 리플렉션을 거치는 해당 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 안의 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 적용됩니다:

    ```python
    metadata = MetaData()

    @event.listens_for(metadata, "column_reflect")
    def receive_column_reflect(inspector, table, column_info):
        # receives for all Table objects that are reflected
        # under this MetaData
        ...

    # will use the above event hook
    my_table = Table("my_table", metadata, autoload_with=some_engine)
    ```

    버전 1.4.0b2에 추가: 이제 [`DDLEvents.column_reflect()`](#sqlalchemy.events.DDLEvents.column_reflect "sqlalchemy.events.DDLEvents.column_reflect") 훅을 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 객체와 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData") 클래스 자체에도 적용할 수 있으며, 이 경우 대상 [`MetaData`](metadata.md#sqlalchemy.schema.MetaData "sqlalchemy.schema.MetaData")와 연관된 모든 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 객체에 대해 발생합니다.

    [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table") 클래스 전반에 적용할 수도 있습니다:

    ```python
    from sqlalchemy import Table

    @event.listens_for(Table, "column_reflect")
    def receive_column_reflect(inspector, table, column_info):
        # receives for all Table objects that are reflected
        ...
    ```

    [`Table.listeners`](metadata.md#sqlalchemy.schema.Table.params.listeners "sqlalchemy.schema.Table") 매개변수를 사용하여 리플렉션되는 시점에 특정 [`Table`](metadata.md#sqlalchemy.schema.Table "sqlalchemy.schema.Table")에 적용할 수도 있습니다:

    ```python
    t1 = Table(
        "my_table",
        autoload_with=some_engine,
        listeners=[("column_reflect", receive_column_reflect)],
    )
    ```

    방언이 반환한 열 정보의 딕셔너리가 전달되며, 이를 수정할 수 있습니다. 이 딕셔너리는 [`Inspector.get_columns()`](reflection.md#sqlalchemy.engine.reflection.Inspector.get_columns "sqlalchemy.engine.reflection.Inspector.get_columns")가 반환하는 리스트의 각 요소로 반환되는 것입니다.

    > - `name` - 열의 이름이며, [`Column.name`](metadata.md#sqlalchemy.schema.Column.params.name "sqlalchemy.schema.Column") 매개변수에 적용됩니다
    > - `type` - [`TypeEngine`](type_api.md#sqlalchemy.types.TypeEngine "sqlalchemy.types.TypeEngine")의 인스턴스여야 하는 이 열의 타입이며, [`Column.type`](metadata.md#sqlalchemy.schema.Column.params.type "sqlalchemy.schema.Column") 매개변수에 적용됩니다
    > - `nullable` - 열이 NULL인지 NOT NULL인지 나타내는 불리언 플래그이며, [`Column.nullable`](metadata.md#sqlalchemy.schema.Column.params.nullable "sqlalchemy.schema.Column") 매개변수에 적용됩니다
    > - `default` - 열의 서버 기본값입니다. 일반적으로 일반 문자열 SQL 표현식으로 지정되지만, 이벤트는 [`FetchedValue`](defaults.md#sqlalchemy.schema.FetchedValue "sqlalchemy.schema.FetchedValue"), [`DefaultClause`](defaults.md#sqlalchemy.schema.DefaultClause "sqlalchemy.schema.DefaultClause") 또는 [`text()`](sqlelement.md#sqlalchemy.sql.expression.text "sqlalchemy.sql.expression.text") 객체도 전달할 수 있습니다. [`Column.server_default`](metadata.md#sqlalchemy.schema.Column.params.server_default "sqlalchemy.schema.Column") 매개변수에 적용됩니다

    이 이벤트는 이 딕셔너리에 대해 어떤 동작이 취해지기 전에 호출되며, 내용을 수정할 수 있습니다. [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")이 구성되는 방식을 더 수정하기 위해 다음과 같은 추가 키를 딕셔너리에 추가할 수 있습니다.

    > - `key` - `.c` 컬렉션에서 이 [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")에 접근하는 데 사용될 문자열 키이며, [`Column.key`](metadata.md#sqlalchemy.schema.Column.params.key "sqlalchemy.schema.Column") 매개변수에 적용됩니다. ORM 매핑에도 사용됩니다. 예제는 [리플렉션된 테이블의 열 이름 지정 방식 자동화하기](../orm/declarative_tables.md#mapper-automated-reflection-schemes) 절을 참고하세요.
    > - `quote` - 열 이름의 따옴표 처리를 강제하거나 강제로 해제하며, [`Column.quote`](metadata.md#sqlalchemy.schema.Column.params.quote "sqlalchemy.schema.Column") 매개변수에 적용됩니다.
    > - `info` - [`Column`](metadata.md#sqlalchemy.schema.Column "sqlalchemy.schema.Column")과 함께 따라갈 임의 데이터의 딕셔너리이며, [`Column.info`](metadata.md#sqlalchemy.schema.Column.params.info "sqlalchemy.schema.Column") 매개변수에 적용됩니다.

    [`listen()`](event.md#sqlalchemy.event.listen "sqlalchemy.event.listen")은 이 이벤트에 대해 `propagate=True` 수정자도 받습니다. True이면 대상 객체의 모든 복사본, 즉 [`Table.to_metadata()`](metadata.md#sqlalchemy.schema.Table.to_metadata "sqlalchemy.schema.Table.to_metadata")를 사용할 때 생성되는 복사본에 대해 리스너 함수가 설정됩니다.

    더 보기

    [리플렉션된 테이블의 열 이름 지정 방식 자동화하기](../orm/declarative_tables.md#mapper-automated-reflection-schemes) - ORM 매핑 문서

    [열 정의 가로채기](../orm/extensions/automap.md#automap-intercepting-columns) - [Automap](../orm/extensions/automap.md#automap-toplevel) 문서

    [데이터베이스에 독립적인 타입으로 리플렉션하기](reflection.md#metadata-reflection-dbagnostic-types) - [데이터베이스 객체 리플렉션](reflection.md#metadata-reflection-toplevel) 문서

  ***attribute* [`sqlalchemy.events.DDLEvents.`](#sqlalchemy.events.DDLEvents)dispatch*: _Dispatch[_ET]* *= <sqlalchemy.event.base.DDLEventsDispatch object>***
    _Dispatch 클래스에 대한 역참조입니다.

    _Dispatch._events와 양방향입니다

***class* sqlalchemy.events.SchemaEventTarget**
  *상속 원본*: `sqlalchemy.event.registry.EventTarget`

  [`DDLEvents`](#sqlalchemy.events.DDLEvents "sqlalchemy.events.DDLEvents") 이벤트의 대상이 되는 요소의 기본 클래스입니다.

  여기에는 [`SchemaItem`](metadata.md#sqlalchemy.schema.SchemaItem "sqlalchemy.schema.SchemaItem")과 [`SchemaType`](type_basics.md#sqlalchemy.types.SchemaType "sqlalchemy.types.SchemaType")이 포함됩니다.
