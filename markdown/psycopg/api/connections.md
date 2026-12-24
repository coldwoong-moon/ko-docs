<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/connections.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 연결 클래스

[`Connection`](#psycopg.Connection "psycopg.Connection")과 [`AsyncConnection`](#psycopg.AsyncConnection "psycopg.AsyncConnection") 클래스는 PostgreSQL 데이터베이스 세션을 감싸는 주요 래퍼입니다. **psql** 세션과 비슷하다고 생각하면 됩니다.

**psql**과의 차이 중 하나는 [`Connection`](#psycopg.Connection "psycopg.Connection")이 보통 트랜잭션을 자동으로 처리한다는 것입니다. 어느 정도 명시적으로 커밋하기 전까지 다른 세션은 변경 사항을 볼 수 없습니다. 자세한 내용은 [트랜잭션 관리](../basic/transactions.md#transactions)를 살펴보세요.

## `Connection` 클래스

**class psycopg.Connection**
  데이터베이스 연결을 감싸는 래퍼.

  이 클래스는 [DBAPI 호환 인터페이스](https://www.python.org/dev/peps/pep-0249/#connection-objects)를 구현합니다. ‘고전적인’ 블로킹 프로그램을 작성할 때(동시성을 위해 스레드나 Eventlet/gevent를 사용할 수도 있습니다) 사용할 클래스입니다. 프로그램이 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)")를 사용한다면 대신 [`AsyncConnection`](#psycopg.AsyncConnection "psycopg.AsyncConnection")을 사용하는 것이 좋습니다.

  연결은 컨텍스트 관리자처럼 동작합니다. 블록을 빠져나올 때 현재 트랜잭션이 커밋되고(예외가 발생했다면 롤백되고) 연결이 닫힙니다.

  **classmethod connect(**

    *conninfo: str = ''*,

    ***,

    *autocommit: bool = False*,

    *prepare_threshold: int | None = 5*,

    *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

    *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

    *cursor_factory: type[[Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]] | None = None*,

    ***kwargs: str | int | None*,

  ) → Self
    데이터베이스 서버에 연결하고 새 [`Connection`](#psycopg.Connection "psycopg.Connection") 인스턴스를 반환합니다.

    **매개변수:**
      - **conninfo** – 어디에 어떻게 연결할지 지정하는 [연결 문자열](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-CONNSTRING)(`postgresql://` url 또는 `key=value` 쌍의 목록).
      - **kwargs** – 연결 문자열을 지정하는 추가 매개변수. `conninfo`에 지정된 것을 재정의합니다.
      - **autocommit** – `True`이면 트랜잭션을 자동으로 시작하지 않습니다. 자세한 내용은 [트랜잭션 관리](../basic/transactions.md#transactions)를 참고하세요.
      - **row_factory** – 데이터를 가져올 때 어떤 타입의 레코드를 만들지 지정하는 행 팩토리(기본값: [`tuple_row()`](rows.md#psycopg.rows.tuple_row "psycopg.rows.tuple_row")). 자세한 내용은 [행 팩토리](../advanced/rows.md#row-factories)를 참고하세요.
      - **cursor_factory** – 연결의 [`cursor_factory`](#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory") 어트리뷰트의 초깃값(Psycopg 3.1에서 새로 추가).
      - **prepare_threshold** – 연결의 [`prepare_threshold`](#psycopg.Connection.prepare_threshold "psycopg.Connection.prepare_threshold") 어트리뷰트의 초깃값(Psycopg 3.1에서 새로 추가).

    더 특수한 용도:

    **매개변수:**
      **context** – 초기 어댑터 설정을 복사해 올 컨텍스트. 사용자 지정 로더와 덤퍼가 있는 [`AdaptersMap`](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")일 수 있으며, 여러 연결을 만드는 템플릿으로 사용됩니다. 자세한 내용은 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

    이 메서드에는 [`psycopg.connect()`](module.md#psycopg.connect "psycopg.connect")라는 별칭도 있습니다.

    더 보기

    - [사용할 수 있는 연결 매개변수](https://www.postgresql.org/docs/current/libpq-connect.html#LIBPQ-PARAMKEYWORDS) 목록
    - 연결에 영향을 주는 [환경 변수](https://www.postgresql.org/docs/current/libpq-envars.html)

    버전 3.1에서 변경: `prepare_threshold`와 `cursor_factory` 매개변수를 추가했습니다.

  **adapters: [AdaptersMap](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")**
    이 연결에서 실행되는 쿼리의 Python 매개변수와 PostgreSQL 결과를 변환하는 데 사용하는 어댑터 설정.

    이후에 이 연결이 만드는 모든 커서에 영향을 줍니다.

  **close()**
    데이터베이스 연결을 닫습니다.

    참고

    다음을 사용하면:

    ```python
    with psycopg.connect() as conn:
        ...
    ```

    블록을 빠져나올 때 연결이 자동으로 닫힙니다. [연결 컨텍스트](../basic/usage.md#with-connection)을 참고하세요.

  **closed: bool**
    연결이 닫혀 있으면 `True`.

  **broken: bool**
    연결이 중단되었으면 `True`.

    망가진 연결은 항상 [`closed`](#psycopg.Connection.closed "psycopg.Connection.closed") 상태이지만, [`close()`](#psycopg.Connection.close "psycopg.Connection.close")나 `with` 블록을 사용하는 것 같은 깔끔한 방법으로 닫힌 것이 아닙니다.

  **cursor(*, *binary: bool = False*, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory") | None = None*) → [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")**

  **cursor(**

    *name: str*,

    ***,

    *binary: bool = False*,

    *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory") | None = None*,

    *scrollable: bool | None = None*,

    *withhold: bool = False*,

  ) → [ServerCursor](cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")
    연결에 명령과 쿼리를 보낼 새 커서를 반환합니다.

    **매개변수:**
      - **name** – 지정하지 않으면 클라이언트 측 커서를, 지정하면 서버 측 커서를 만듭니다. 자세한 내용은 [커서 타입](../advanced/cursors.md#cursor-types)를 참고하세요.
      - **binary** – `True`이면 데이터베이스에서 바이너리 값을 반환합니다. 쿼리가 반환하는 모든 타입에 바이너리 로더가 있어야 합니다. 자세한 내용은 [바이너리 매개변수와 결과](../basic/params.md#binary-data)를 참고하세요.
      - **row_factory** – 지정하면 연결에 설정된 [`row_factory`](#psycopg.Connection.row_factory "psycopg.Connection.row_factory")를 재정의합니다. 자세한 내용은 [행 팩토리](../advanced/rows.md#row-factories)를 참고하세요.
      - **scrollable** – 생성되는 서버 측 커서의 [`scrollable`](cursors.md#psycopg.ServerCursor.scrollable "psycopg.ServerCursor.scrollable") 프로퍼티를 지정합니다.
      - **withhold** – 생성되는 서버 측 커서의 [`withhold`](cursors.md#psycopg.ServerCursor.withhold "psycopg.ServerCursor.withhold") 프로퍼티를 지정합니다.

    **반환:**
      [`cursor_factory`](#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory")(`name`을 지정하면 [`server_cursor_factory`](#psycopg.Connection.server_cursor_factory "psycopg.Connection.server_cursor_factory"))로 지정한 클래스의 커서.

    참고

    다음을 사용하면:

    ```python
    with conn.cursor() as cur:
        ...
    ```

    블록을 빠져나올 때 커서가 자동으로 닫힙니다.

  **cursor_factory: type[[Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]]**
    [`cursor()`](#psycopg.Connection.cursor "psycopg.Connection.cursor")와 [`execute()`](#psycopg.Connection.execute "psycopg.Connection.execute")가 반환하는 타입 또는 팩토리 함수.

    기본값은 [`psycopg.Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor")입니다.

  **server_cursor_factory: type[[ServerCursor](cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]]**
    이름을 지정했을 때 [`cursor()`](#psycopg.Connection.cursor "psycopg.Connection.cursor")가 반환하는 타입 또는 팩토리 함수.

    기본값은 [`psycopg.ServerCursor`](cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")입니다.

  **row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    [`fetchone()`](cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone")과 커서의 다른 가져오기 메서드가 반환하는 행의 타입을 정의하는 행 팩토리.

    기본값은 [`tuple_row`](rows.md#psycopg.rows.tuple_row "psycopg.rows.tuple_row")이며, 가져오기 메서드가 단순한 튜플을 반환한다는 뜻입니다.

    더 보기

    커서가 반환하는 객체를 정의하는 방법에 대한 자세한 내용은 [행 팩토리](../advanced/rows.md#row-factories)를 참고하세요.

  **execute(**

    *query: [QueryNoTemplate](abc.md#psycopg.abc.QueryNoTemplate "psycopg.abc.QueryNoTemplate")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool = False*,

  ) → [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]

  **execute(**

    *query: Template*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool = False*,

  ) → [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]
    쿼리를 실행하고 그 결과를 읽을 커서를 반환합니다.

    **매개변수:**
      - **query** ([`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)"), `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed"),
        or [`Template`](../../python/library/string.templatelib.md#string.templatelib.Template "(in Python v3.15)")) – 실행할 쿼리.
      - **params** (*Sequence* *or* *Mapping*) – 쿼리에 전달할 매개변수(있는 경우). `query`가 `Template`이면 지정할 수 없습니다.
      - **prepare** – 쿼리의 준비를 강제하거나(`True`) 금지합니다(`False`). 기본적으로(`None`) 자동으로 준비합니다. [준비된 문](../advanced/prepare.md#prepared-statements)를 참고하세요.
      - **binary** – `True`이면 커서가 데이터베이스에서 바이너리 값을 반환합니다. 쿼리가 반환하는 모든 타입에 바이너리 로더가 있어야 합니다. 자세한 내용은 [바이너리 매개변수와 결과](../basic/params.md#binary-data)를 참고하세요.

    이 메서드는 단순히 [`Cursor`](cursors.md#psycopg.Cursor "psycopg.Cursor") 인스턴스를 만들고, 요청된 쿼리로 [`execute()`](cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")를 호출하고, 커서를 반환합니다.

    쿼리 실행에 대한 자세한 내용은 모두 [SQL 쿼리에 매개변수 전달하기](../basic/params.md#query-parameters)를 참고하세요.

  **pipeline() → Iterator[[Pipeline](objects.md#psycopg.Pipeline "psycopg.Pipeline")]**
    연결을 파이프라인 모드로 전환하는 컨텍스트 관리자.

    이 메서드는 컨텍스트 관리자입니다. 다음과 같이 호출해야 합니다:

    ```python
    with conn.pipeline() as p:
        ...
    ```

    블록이 끝나면 동기화 지점이 설정되고 연결은 일반 모드로 돌아갑니다.

    파이프라인 블록 안에서 이 메서드를 재귀적으로 호출할 수 있습니다. 가장 안쪽 블록은 빠져나올 때 동기화 지점을 설정하지만, 파이프라인 모드는 가장 바깥쪽 블록을 빠져나올 때까지 유지됩니다.

    자세한 내용은 [파이프라인 모드 지원](../advanced/pipeline.md#pipeline-mode)를 참고하세요.

    버전 3.1에 추가.

  트랜잭션 관리 메서드

  자세한 내용은 [트랜잭션 관리](../basic/transactions.md#transactions)를 참고하세요.

  **commit()**
    대기 중인 트랜잭션을 데이터베이스에 커밋합니다.

  **rollback()**
    대기 중인 트랜잭션의 시작 지점으로 롤백합니다.

  **transaction(**

    *savepoint_name: str | None = None*,

    *force_rollback: bool = False*,

  ) → Iterator[[Transaction](objects.md#psycopg.Transaction "psycopg.Transaction")]
    새 트랜잭션이나 중첩 트랜잭션으로 컨텍스트 블록을 시작합니다.

    **매개변수:**
      - **savepoint_name** – 중첩 트랜잭션을 관리하는 데 사용할 세이브포인트의 이름. `None`이면 자동으로 선택됩니다.
      - **force_rollback** – 오류가 없었더라도 블록이 끝날 때 트랜잭션을 롤백합니다(예: 아무 변경도 남기지 않는 처리를 시험해 보기 위해).

    참고

    이 메서드는 다음과 같은 구문으로 호출해야 합니다:

    ```python
    with conn.transaction():
        ...

    with conn.transaction() as tx:
        ...
    ```

    두 번째 구문은 [`Transaction`](objects.md#psycopg.Transaction "psycopg.Transaction") 객체와 상호 작용해야 할 때 유용합니다. 자세한 내용은 [트랜잭션 컨텍스트](../basic/transactions.md#transaction-context)를 참고하세요.

    트랜잭션 블록 안에서는 [`commit()`](#psycopg.Connection.commit "psycopg.Connection.commit")이나 [`rollback()`](#psycopg.Connection.rollback "psycopg.Connection.rollback")을 호출할 수 없습니다.

  **autocommit: bool**
    연결의 autocommit 상태.

    이 프로퍼티는 동기 연결에서는 쓸 수 있고 비동기 연결에서는 읽기 전용입니다. 비동기 연결에서는 대신 `await` [`set_autocommit`](#psycopg.AsyncConnection.set_autocommit "psycopg.AsyncConnection.set_autocommit") `(value)`를 호출해야 합니다.

  **set_autocommit(*value: bool*)**
    [`autocommit`](#psycopg.Connection.autocommit "psycopg.Connection.autocommit") setter의 메서드 버전.

    버전 3.2에 추가.

  다음 세 프로퍼티는 새 트랜잭션의 특성을 제어합니다. 자세한 내용은 [트랜잭션 특성](../basic/transactions.md#transaction-characteristics)를 참고하세요.

  **isolation_level: [IsolationLevel](objects.md#psycopg.IsolationLevel "psycopg.IsolationLevel") | None**
    연결에서 시작되는 새 트랜잭션의 격리 수준.

    `None`은 서버의 [default_transaction_isolation](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DEFAULT-TRANSACTION-ISOLATION) 설정 매개변수에 지정된 기본값을 사용한다는 뜻입니다.

  **set_isolation_level(*value: [IsolationLevel](objects.md#psycopg.IsolationLevel "psycopg.IsolationLevel") | None*)**
    [`isolation_level`](#psycopg.Connection.isolation_level "psycopg.Connection.isolation_level") setter의 메서드 버전.

    버전 3.2에 추가.

  **read_only: bool | None**
    연결에서 시작되는 새 트랜잭션의 읽기 전용 상태.

    `None`은 서버의 [default_transaction_read_only](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DEFAULT-TRANSACTION-READ-ONLY) 설정 매개변수에 지정된 기본값을 사용한다는 뜻입니다.

  **set_read_only(*value: bool | None*)**
    [`read_only`](#psycopg.Connection.read_only "psycopg.Connection.read_only") setter의 메서드 버전.

    버전 3.2에 추가.

  **deferrable: bool | None**
    연결에서 시작되는 새 트랜잭션의 지연 가능(deferrable) 상태.

    `None`은 서버의 [default_transaction_deferrable](https://www.postgresql.org/docs/current/runtime-config-client.html#GUC-DEFAULT-TRANSACTION-DEFERRABLE) 설정 매개변수에 지정된 기본값을 사용한다는 뜻입니다.

  **set_deferrable(*value: bool | None*)**
    [`deferrable`](#psycopg.Connection.deferrable "psycopg.Connection.deferrable") setter의 메서드 버전.

    버전 3.2에 추가.

  연결 상태 확인과 설정

  **pgconn: [psycopg.pq.PGconn](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn")**
    `Connection`의 바탕이 되는 [`PGconn`](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn") libpq 연결 래퍼.

    PostgreSQL에 저수준 명령을 보내고, 현재 Psycopg가 감싸지 않은 기능에 접근하는 데 사용할 수 있습니다.

  **info: [ConnectionInfo](objects.md#psycopg.ConnectionInfo "psycopg.ConnectionInfo")**
    연결 프로퍼티를 검사하기 위한 [`ConnectionInfo`](objects.md#psycopg.ConnectionInfo "psycopg.ConnectionInfo") 어트리뷰트.

  **prepare_threshold: int | None**
    쿼리가 준비되기 전에 실행되는 횟수.

    - 0으로 설정하면 모든 쿼리가 처음 실행될 때 준비됩니다.
    - `None`으로 설정하면 연결에서 준비된 문이 비활성화됩니다.

    기본값: 5

    자세한 내용은 [준비된 문](../advanced/prepare.md#prepared-statements)를 참고하세요.

  **prepared_max: int | None**
    연결에서 준비된 문의 최대 개수.

    `None`은 준비된 문의 최대 개수가 없다는 뜻입니다. 기본값은 100입니다.

    더 많은 쿼리를 준비해야 하면 오래된 것의 [할당이 해제됩니다](https://www.postgresql.org/docs/current/sql-deallocate.html).

    할당 해제를 지원하지 않는 미들웨어에서는 `None`을 지정하는 것이 유용할 수 있습니다. [준비된 문에 대한 참고 사항](../advanced/prepare.md#pgbouncer)을 참고하세요.

    버전 3.2에서 변경: `None` 값에 대한 지원을 추가했습니다.

  멋진 일을 하는 데 사용할 수 있는 메서드

  **cancel_safe(*, *timeout: float = 30.0*)**
    연결에서 진행 중인 현재 작업을 취소합니다.

    **매개변수:**
      **timeout** – 취소 요청이 `timeout`초 안에 성공하지 않으면 [`CancellationTimeout`](errors.md#psycopg.errors.CancellationTimeout "psycopg.errors.CancellationTimeout")이 발생합니다.

    클라이언트에서 취소 시도가 성공했다고 해서 서버가 작업을 성공적으로 취소한다는 보장은 없다는 점에 유의하세요.

    [`cancel()`](#psycopg.Connection.cancel "psycopg.Connection.cancel")의 논블로킹 버전으로, libpq 버전 17부터만 사용할 수 있는 더 안전하고 개선된 취소 기능을 활용합니다.

    바탕이 되는 libpq가 버전 17보다 오래되었다면 이 메서드는 `cancel()`과 같은 구현으로 대체됩니다.

    참고

    [`has_cancel_safe`](objects.md#psycopg.Capabilities.has_cancel_safe "psycopg.Capabilities.has_cancel_safe") 기능 확인을 사용해 `cancel_safe()`가 레거시 libpq 함수로 대체되지 않는지 확인할 수 있습니다.

    경고

    `timeout` 매개변수는 버전 17보다 오래된 libpq에서는 효과가 없습니다.

    경고

    이 메서드를 [`signal`](../../python/library/signal.md#signal.signal "(in Python v3.15)") 핸들러로 사용해서는 안 됩니다. 대신 [`cancel()`](#psycopg.Connection.cancel "psycopg.Connection.cancel")을 사용하세요.

    버전 3.2에 추가.

  **cancel()**
    연결에서 진행 중인 현재 작업을 취소합니다.

    경고

    `cancel()` 메서드는 PostgreSQL 17부터 사용 중단된 `PQcancel` 함수로 구현되어 있으며, 몇 가지 단점이 있습니다.

    - 비동기 연결에서도 블로킹됩니다.
    - 원래 연결이 안전했더라도 [안전하지 않은 연결을 사용할 수 있습니다](https://www.postgresql.org/docs/current/libpq-cancel.html#LIBPQ-CANCEL-DEPRECATED).

    따라서 가능하면 항상 [`cancel_safe()`](#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe") 메서드를 사용해야 합니다.

    참고

    [`cancel_safe()`](#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe")와 달리 이 메서드는 [`signal`](../../python/library/signal.md#signal.signal "(in Python v3.15)") 핸들러로 호출해도 안전합니다. 이 함수를 사용할 만한 경우는 거의 이것뿐입니다.

  **notifies(*, *timeout: float | None = None*, *stop_after: int | None = None*) → Generator[[Notify](objects.md#psycopg.Notify "psycopg.Notify")]**
    데이터베이스에서 받는 즉시 [`Notify`](objects.md#psycopg.Notify "psycopg.Notify") 객체를 반환합니다(yield).

    **매개변수:**
      - **timeout** – 알림을 기다릴 최대 시간. `None`은 타임아웃이 없다는 뜻입니다.
      - **stop_after** – 이 수만큼 알림을 받은 뒤 멈춥니다. 같은 패킷에 둘 이상의 알림이 도착하면 실제로는 이보다 많이 받을 수도 있습니다.

    알림은 연결에서 `LISTEN`을 사용한 뒤, 데이터베이스의 어떤 세션이든 수신 중인 채널 중 하나에 `NOTIFY`를 생성하면 받게 됩니다.

    버전 3.2에서 변경: `timeout`과 `stop_after` 매개변수를 추가했습니다.

  **add_notify_handler(*callback: Callable[[[Notify](objects.md#psycopg.Notify "psycopg.Notify")], None]*)**
    알림을 받을 때마다 호출될 콜러블을 등록합니다.

    **매개변수:**
      **callback** – 알림을 받았을 때 호출할 콜백.

    자세한 내용은 [비동기 알림](../advanced/async.md#async-notify)를 참고하세요.

  **remove_notify_handler(*callback: Callable[[[Notify](objects.md#psycopg.Notify "psycopg.Notify")], None]*)**
    이전에 등록한 알림 콜러블의 등록을 해제합니다.

    **매개변수:**
      **callback** – 제거할 콜백.

  **add_notice_handler(*callback: Callable[[[Diagnostic](errors.md#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic")], None]*)**
    알림(notice) 메시지를 받을 때 호출될 콜러블을 등록합니다.

    **매개변수:**
      **callback** – 메시지를 받았을 때 호출할 콜백.

    자세한 내용은 [서버 메시지](../advanced/async.md#async-messages)를 참고하세요.

  **remove_notice_handler(*callback: Callable[[[Diagnostic](errors.md#psycopg.errors.Diagnostic "psycopg.errors.Diagnostic")], None]*)**
    이전에 등록한 알림(notice) 메시지 콜러블의 등록을 해제합니다.

    **매개변수:**
      **callback** – 제거할 콜백.

  **fileno() → int**
    연결의 파일 디스크립터를 반환합니다.

    이 함수를 사용하면 [`selectors`](../../python/library/selectors.md#module-selectors "(in Python v3.15)") 모듈에 정의된 것처럼 준비 상태를 기다리는 함수에서 연결을 파일류 객체로 사용할 수 있습니다.

  2단계 커밋 지원 메서드

  버전 3.1에 추가.

  더 보기

  이 메서드들에 대한 소개는 [2단계 커밋 프로토콜 지원](../basic/transactions.md#two-phase-commit)을 참고하세요.

  **xid(*format_id: int*, *gtrid: str*, *bqual: str*) → [Xid](objects.md#psycopg.Xid "psycopg.Xid")**
    이 연결의 `tpc_*()` 메서드에 전달할 [`Xid`](objects.md#psycopg.Xid "psycopg.Xid")를 반환합니다.

    인수의 타입과 제약 조건은 [2단계 커밋 프로토콜 지원](../basic/transactions.md#two-phase-commit)에 설명되어 있습니다.

    메서드에 전달된 값은 반환된 객체의 [`format_id`](objects.md#psycopg.Xid.format_id "psycopg.Xid.format_id"), [`gtrid`](objects.md#psycopg.Xid.gtrid "psycopg.Xid.gtrid"), [`bqual`](objects.md#psycopg.Xid.bqual "psycopg.Xid.bqual") 멤버로 사용할 수 있습니다.

  **tpc_begin(*xid: [Xid](objects.md#psycopg.Xid "psycopg.Xid") | str*)**
    주어진 트랜잭션 ID `xid`로 TPC 트랜잭션을 시작합니다.

    **매개변수:**
      **xid** – 트랜잭션의 id

    이 메서드는 트랜잭션 밖에서 호출해야 합니다(즉 마지막 [`commit()`](#psycopg.Connection.commit "psycopg.Connection.commit")이나 [`rollback()`](#psycopg.Connection.rollback "psycopg.Connection.rollback") 이후 아무것도 실행되지 않았고 [`transaction_status`](objects.md#psycopg.ConnectionInfo.transaction_status "psycopg.ConnectionInfo.transaction_status")가 [`IDLE`](pq.md#psycopg.pq.TransactionStatus.IDLE "psycopg.pq.TransactionStatus.IDLE")이어야 합니다).

    또한 TPC 트랜잭션 안에서 `commit()`이나 `rollback()`을 호출하는 것은 오류입니다. 이 경우 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

    `xid`는 [`xid()`](#psycopg.Connection.xid "psycopg.Connection.xid") 메서드가 반환한 객체이거나 일반 문자열일 수 있습니다. 문자열을 사용하면 제공한 문자열을 PostgreSQL 트랜잭션 id로 사용해 트랜잭션을 만들 수 있습니다. [`tpc_recover()`](#psycopg.Connection.tpc_recover "psycopg.Connection.tpc_recover")도 참고하세요.

  **tpc_prepare()**
    [`tpc_begin()`](#psycopg.Connection.tpc_begin "psycopg.Connection.tpc_begin")으로 시작한 트랜잭션의 첫 번째 단계를 수행합니다.

    TPC 트랜잭션 밖에서 이 메서드를 사용하면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다.

    `tpc_prepare()`를 호출한 뒤에는 [`tpc_commit()`](#psycopg.Connection.tpc_commit "psycopg.Connection.tpc_commit")이나 [`tpc_rollback()`](#psycopg.Connection.tpc_rollback "psycopg.Connection.tpc_rollback")이 호출될 때까지 어떤 문도 실행할 수 없습니다.

    더 보기

    [`PREPARE TRANSACTION`](https://www.postgresql.org/docs/current/static/sql-prepare-transaction.html) PostgreSQL 명령.

  **tpc_commit(*xid: [Xid](objects.md#psycopg.Xid "psycopg.Xid") | str | None = None*)**
    준비된 2단계 트랜잭션을 커밋합니다.

    **매개변수:**
      **xid** – 트랜잭션의 id

    인수 없이 호출하면 `tpc_commit()`은 이전에 [`tpc_prepare()`](#psycopg.Connection.tpc_prepare "psycopg.Connection.tpc_prepare")로 준비된 TPC 트랜잭션을 커밋합니다.

    `tpc_prepare()`보다 먼저 `tpc_commit()`을 호출하면 1단계 커밋이 수행됩니다. 전역 트랜잭션에 참여하는 자원이 하나뿐일 때 트랜잭션 관리자가 이 방법을 선택할 수 있습니다.

    트랜잭션 ID `xid`와 함께 호출하면 데이터베이스는 주어진 트랜잭션을 커밋합니다. 유효하지 않은 트랜잭션 ID를 제공하면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다. 이 형태는 트랜잭션 밖에서 호출해야 하며, 복구에 사용하기 위한 것입니다.

    반환될 때 TPC 트랜잭션은 종료되어 있습니다.

    더 보기

    [`COMMIT PREPARED`](https://www.postgresql.org/docs/current/static/sql-commit-prepared.html) PostgreSQL 명령.

  **tpc_rollback(*xid: [Xid](objects.md#psycopg.Xid "psycopg.Xid") | str | None = None*)**
    준비된 2단계 트랜잭션을 롤백합니다.

    **매개변수:**
      **xid** – 트랜잭션의 id

    인수 없이 호출하면 `tpc_rollback()`은 TPC 트랜잭션을 롤백합니다. [`tpc_prepare()`](#psycopg.Connection.tpc_prepare "psycopg.Connection.tpc_prepare") 전이나 후에 호출할 수 있습니다.

    트랜잭션 ID `xid`와 함께 호출하면 주어진 트랜잭션을 롤백합니다. 유효하지 않은 트랜잭션 ID를 제공하면 [`ProgrammingError`](errors.md#psycopg.ProgrammingError "psycopg.ProgrammingError")가 발생합니다. 이 형태는 트랜잭션 밖에서 호출해야 하며, 복구에 사용하기 위한 것입니다.

    반환될 때 TPC 트랜잭션은 종료되어 있습니다.

    더 보기

    [`ROLLBACK PREPARED`](https://www.postgresql.org/docs/current/static/sql-rollback-prepared.html) PostgreSQL 명령.

  **tpc_recover() → list[[Xid](objects.md#psycopg.Xid "psycopg.Xid")]**
    [`tpc_commit()`](#psycopg.Connection.tpc_commit "psycopg.Connection.tpc_commit")이나 [`tpc_rollback()`](#psycopg.Connection.tpc_rollback "psycopg.Connection.tpc_rollback")에 사용하기에 알맞은, 대기 중인 트랜잭션을 나타내는 [`Xid`](objects.md#psycopg.Xid "psycopg.Xid")의 리스트를 반환합니다.

    Psycopg가 시작하지 않은 트랜잭션이라면 반환된 Xid의 [`format_id`](objects.md#psycopg.Xid.format_id "psycopg.Xid.format_id")와 [`bqual`](objects.md#psycopg.Xid.bqual "psycopg.Xid.bqual") 어트리뷰트는 `None`으로, [`gtrid`](objects.md#psycopg.Xid.gtrid "psycopg.Xid.gtrid")는 PostgreSQL 트랜잭션 ID로 설정됩니다. 이러한 Xid도 여전히 복구에 사용할 수 있습니다. Psycopg는 XA 세 요소를 문자열로 인코딩하는 데 [PostgreSQL JDBC 드라이버](https://jdbc.postgresql.org/)와 같은 알고리즘을 사용하므로, 그런 드라이버를 사용하는 프로그램이 시작한 트랜잭션도 올바르게 풀릴 것입니다.

    `tpc_recover()`가 반환하는 Xid에는 서버에서 읽은 값으로 채워진 [`prepared`](objects.md#psycopg.Xid.prepared "psycopg.Xid.prepared"), [`owner`](objects.md#psycopg.Xid.owner "psycopg.Xid.owner"), [`database`](objects.md#psycopg.Xid.database "psycopg.Xid.database") 어트리뷰트도 추가로 있습니다.

    더 보기

    [`pg_prepared_xacts`](https://www.postgresql.org/docs/current/static/view-pg-prepared-xacts.html) 시스템 뷰.

## `AsyncConnection` 클래스

**class psycopg.AsyncConnection**
  데이터베이스 연결을 감싸는 래퍼.

  이 클래스는 DBAPI에서 영감을 받은 인터페이스를 구현하며, 모든 블로킹 메서드가 코루틴으로 구현되어 있습니다. 달리 명시하지 않는 한 논블로킹 메서드는 [`Connection`](#psycopg.Connection "psycopg.Connection") 클래스와 공유됩니다.

  다음 메서드는 대응하는 `Connection` 메서드와 동작이 같지만 `await` 키워드를 사용해 호출해야 합니다.

  **async classmethod connect(**

    *conninfo: str = ''*,

    ***,

    *autocommit: bool = False*,

    *prepare_threshold: int | None = 5*,

    *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

    *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

    *cursor_factory: type[[AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]] | None = None*,

    ***kwargs: str | int | None*,

  ) → Self
    데이터베이스 서버에 연결하고 새 [`AsyncConnection`](#psycopg.AsyncConnection "psycopg.AsyncConnection") 인스턴스를 반환합니다.

    버전 3.1에서 변경: 도메인 이름을 자동으로 비동기 해석합니다. 이전 버전에서는 `hostaddr` 매개변수를 지정하거나 [`resolve_hostaddr_async()`](dns.md#psycopg._dns.resolve_hostaddr_async "psycopg._dns.resolve_hostaddr_async") 함수를 사용하지 않으면 이름 해석이 블로킹되었습니다.

  **async close()**
    데이터베이스 연결을 닫습니다.

    참고

    `async with`를 사용해 블록을 빠져나올 때 연결을 자동으로 닫을 수 있지만, 비동기의 특이한 점에 주의하세요. 자세한 내용은 [비동기 연결에 with 사용하기](../advanced/async.md#async-with)를 참고하세요.

  **cursor(*, *binary: bool = False*, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory") | None = None*) → [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")**

  **cursor(**

    *name: str*,

    ***,

    *binary: bool = False*,

    *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory") | None = None*,

    *scrollable: bool | None = None*,

    *withhold: bool = False*,

  ) → [AsyncServerCursor](cursors.md#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")
    참고

    다음을 사용하면:

    ```python
    async with conn.cursor() as cur:
        ...
    ```

    블록을 빠져나올 때 커서가 자동으로 닫힙니다.

  **cursor_factory: type[[AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]]**
    기본값은 [`psycopg.AsyncCursor`](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")입니다.

  **server_cursor_factory: type[[AsyncServerCursor](cursors.md#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]]**
    기본값은 [`psycopg.AsyncServerCursor`](cursors.md#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")입니다.

  **row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**

  **async execute(**

    *query: [QueryNoTemplate](abc.md#psycopg.abc.QueryNoTemplate "psycopg.abc.QueryNoTemplate")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool = False*,

  ) → [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]

  **async execute(**

    *query: Template*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool = False*,

  ) → [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]
    쿼리를 실행하고 그 결과를 읽을 커서를 반환합니다.

  **pipeline() → AsyncIterator[[AsyncPipeline](objects.md#psycopg.AsyncPipeline "psycopg.AsyncPipeline")]**
    연결을 파이프라인 모드로 전환하는 컨텍스트 관리자.

    참고

    다음과 같이 호출해야 합니다:

    ```python
    async with conn.pipeline() as p:
        ...
    ```

  **async commit()**
    대기 중인 트랜잭션을 데이터베이스에 커밋합니다.

  **async rollback()**
    대기 중인 트랜잭션의 시작 지점으로 롤백합니다.

  **transaction(**

    *savepoint_name: str | None = None*,

    *force_rollback: bool = False*,

  ) → AsyncIterator[[AsyncTransaction](objects.md#psycopg.AsyncTransaction "psycopg.AsyncTransaction")]
    새 트랜잭션이나 중첩 트랜잭션으로 컨텍스트 블록을 시작합니다.

    **매개변수:**
      - **savepoint_name** – 중첩 트랜잭션을 관리하는 데 사용할 세이브포인트의 이름. `None`이면 자동으로 선택됩니다.
      - **force_rollback** – 오류가 없었더라도 블록이 끝날 때 트랜잭션을 롤백합니다(예: 아무 변경도 남기지 않는 처리를 시험해 보기 위해).

    참고

    다음과 같이 호출해야 합니다:

    ```python
    async with conn.transaction() as tx:
        ...
    ```

  **async cancel_safe(*, *timeout: float = 30.0*)**
    연결에서 진행 중인 현재 작업을 취소합니다.

    **매개변수:**
      **timeout** – 취소 요청이 `timeout`초 안에 성공하지 않으면 [`CancellationTimeout`](errors.md#psycopg.errors.CancellationTimeout "psycopg.errors.CancellationTimeout")이 발생합니다.

    클라이언트에서 취소 시도가 성공했다고 해서 서버가 작업을 성공적으로 취소한다는 보장은 없다는 점에 유의하세요.

    [`cancel()`](#psycopg.Connection.cancel "psycopg.Connection.cancel")의 논블로킹 버전으로, libpq 버전 17부터만 사용할 수 있는 더 안전하고 개선된 취소 기능을 활용합니다.

    바탕이 되는 libpq가 버전 17보다 오래되었다면 이 메서드는 `cancel()`과 같은 구현으로 대체됩니다.

    버전 3.2에 추가.

  **async notifies(**

    ***,

    *timeout: float | None = None*,

    *stop_after: int | None = None*,

  ) → AsyncGenerator[[Notify](objects.md#psycopg.Notify "psycopg.Notify")]
    데이터베이스에서 받는 즉시 [`Notify`](objects.md#psycopg.Notify "psycopg.Notify") 객체를 반환합니다(yield).

    **매개변수:**
      - **timeout** – 알림을 기다릴 최대 시간. `None`은 타임아웃이 없다는 뜻입니다.
      - **stop_after** – 이 수만큼 알림을 받은 뒤 멈춥니다. 같은 패킷에 둘 이상의 알림이 도착하면 실제로는 이보다 많이 받을 수도 있습니다.

    버전 3.2에서 변경: `timeout`과 `stop_after` 매개변수를 추가했습니다.

  **async set_autocommit(*value: bool*)**
    [`autocommit`](#psycopg.Connection.autocommit "psycopg.Connection.autocommit") setter의 메서드 버전.

  **async set_isolation_level(*value: [IsolationLevel](objects.md#psycopg.IsolationLevel "psycopg.IsolationLevel") | None*)**
    [`isolation_level`](#psycopg.Connection.isolation_level "psycopg.Connection.isolation_level") setter의 메서드 버전.

  **async set_read_only(*value: bool | None*)**
    [`read_only`](#psycopg.Connection.read_only "psycopg.Connection.read_only") setter의 메서드 버전.

  **async set_deferrable(*value: bool | None*)**
    [`deferrable`](#psycopg.Connection.deferrable "psycopg.Connection.deferrable") setter의 메서드 버전.

  **async tpc_prepare()**
    [`tpc_begin()`](#psycopg.Connection.tpc_begin "psycopg.Connection.tpc_begin")으로 시작한 트랜잭션의 첫 번째 단계를 수행합니다.

  **async tpc_commit(*xid: [Xid](objects.md#psycopg.Xid "psycopg.Xid") | str | None = None*)**
    준비된 2단계 트랜잭션을 커밋합니다.

  **async tpc_rollback(*xid: [Xid](objects.md#psycopg.Xid "psycopg.Xid") | str | None = None*)**
    준비된 2단계 트랜잭션을 롤백합니다.

  **async tpc_recover() → list[[Xid](objects.md#psycopg.Xid "psycopg.Xid")]**
