<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/objects.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 그 밖의 최상위 객체

## 연결 정보

**class psycopg.ConnectionInfo**
  연결에 대한 정보에 접근할 수 있게 해 줍니다.

  이 객체는 보통 [`Connection.info`](connections.md#psycopg.Connection.info "psycopg.Connection.info")가 반환합니다.

  **dsn: str**
    데이터베이스에 연결하기 위한 연결 문자열을 반환합니다.

    이 문자열에는 기본값이 아닌 값으로 설정된 모든 매개변수가 들어 있습니다. 이 값은 연결 문자열과 [`connect()`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect")에 전달된 매개변수에서 올 수도 있고 환경 변수에서 올 수도 있습니다. 비밀번호는 절대 반환되지 않습니다([`password`](#psycopg.ConnectionInfo.password "psycopg.ConnectionInfo.password") 어트리뷰트로 읽을 수 있습니다).

    참고

    [`get_parameters()`](#psycopg.ConnectionInfo.get_parameters "psycopg.ConnectionInfo.get_parameters") 메서드는 같은 정보를 딕셔너리로 반환합니다.

  **status: [ConnStatus](pq.md#psycopg.pq.ConnStatus "psycopg.pq.ConnStatus")**
    연결의 상태. `PQstatus()`를 참고하세요.

    상태는 여러 값 중 하나일 수 있습니다. 하지만 비동기 연결 절차 밖에서는 그중 두 가지, [`OK`](pq.md#psycopg.pq.ConnStatus.OK "psycopg.pq.ConnStatus.OK")와 [`BAD`](pq.md#psycopg.pq.ConnStatus.BAD "psycopg.pq.ConnStatus.BAD")만 볼 수 있습니다. 데이터베이스에 대한 정상적인 연결의 상태는 `OK`입니다. 보통 `OK` 상태는 [`Connection.close()`](connections.md#psycopg.Connection.close "psycopg.Connection.close")까지 유지되지만, 통신 장애로 상태가 일찍 `BAD`로 바뀔 수 있습니다.

  **transaction_status: [TransactionStatus](pq.md#psycopg.pq.TransactionStatus "psycopg.pq.TransactionStatus")**
    세션의 현재 트랜잭션 상태. `PQtransactionStatus()`를 참고하세요.

    상태는 [`IDLE`](pq.md#psycopg.pq.TransactionStatus.IDLE "psycopg.pq.TransactionStatus.IDLE")(현재 유휴 상태), [`ACTIVE`](pq.md#psycopg.pq.TransactionStatus.ACTIVE "psycopg.pq.TransactionStatus.ACTIVE")(명령이 진행 중), [`INTRANS`](pq.md#psycopg.pq.TransactionStatus.INTRANS "psycopg.pq.TransactionStatus.INTRANS")(유효한 트랜잭션 블록 안에서 유휴 상태), [`INERROR`](pq.md#psycopg.pq.TransactionStatus.INERROR "psycopg.pq.TransactionStatus.INERROR")(실패한 트랜잭션 블록 안에서 유휴 상태)일 수 있습니다. 연결이 잘못된 상태이면 [`UNKNOWN`](pq.md#psycopg.pq.TransactionStatus.UNKNOWN "psycopg.pq.TransactionStatus.UNKNOWN")이 보고됩니다. `ACTIVE`는 쿼리가 서버로 전송되었지만 아직 완료되지 않았을 때만 보고됩니다.

  **pipeline_status: [PipelineStatus](pq.md#psycopg.pq.PipelineStatus "psycopg.pq.PipelineStatus")**
    클라이언트의 현재 파이프라인 상태. `PQpipelineStatus()`를 참고하세요.

  **backend_pid: int**
    이 연결을 처리하는 백엔드 프로세스의 프로세스 ID(PID). `PQbackendPID()`를 참고하세요.

  **vendor: str**
    연결된 데이터베이스의 공급업체를 나타내는 문자열.

    보통 `PostgreSQL`입니다. 다른 데이터베이스에 연결했다면 다를 수 있습니다.

    버전 3.1에 추가.

  **server_version: int**
    서버 버전을 나타내는 정수. `PQserverVersion()`을 참고하세요.

    이 숫자는 주 버전, 부 버전, 개정 번호를 두 자리 십진수로 변환해 이어 붙여 만듭니다. PostgreSQL 10부터 부 버전이 없어졌으므로 두 번째 숫자 그룹은 항상 00입니다. 예를 들어 버전 9.3.5는 90305로, 버전 10.2는 100002로 반환됩니다.

  **full_protocol_version: int**
    서버의 전체 프로토콜 버전을 나타내는 정수.

    `PQfullProtocolVersion()`에 설명된 형식의 값을 반환합니다.

    사용하는 libpq가 버전 18 이상일 때만 의미가 있습니다. 버전이 그보다 낮으면 `PQprotocolVersion()`이 보고하는 값을 반환합니다(하지만 위와 같은 형식입니다. 예를 들어 버전 3이면 30000). [`Capabilities.has_full_protocol_version()`](#psycopg.Capabilities.has_full_protocol_version "psycopg.Capabilities.has_full_protocol_version")을 사용해 값을 신뢰할 수 있는지 확인할 수 있습니다.

    버전 3.3에 추가.

  **error_message: str**
    연결에서 수행한 작업이 가장 최근에 생성한 오류 메시지. `PQerrorMessage()`를 참고하세요.

  **get_parameters() → dict[str, str]**
    연결 매개변수의 값을 반환합니다.

    기본값이 아닌 값으로 설정된 모든 매개변수를 반환합니다. 이 값은 연결 문자열과 [`connect()`](connections.md#psycopg.Connection.connect "psycopg.Connection.connect")에 전달된 매개변수에서 올 수도 있고 환경 변수에서 올 수도 있습니다. 비밀번호는 절대 반환되지 않습니다([`password`](#psycopg.ConnectionInfo.password "psycopg.ConnectionInfo.password") 어트리뷰트로 읽을 수 있습니다).

    참고

    [`dsn`](#psycopg.ConnectionInfo.dsn "psycopg.ConnectionInfo.dsn") 어트리뷰트는 같은 정보를 문자열 형태로 반환합니다.

  **timezone: [tzinfo](../../python/library/datetime.md#datetime.tzinfo "(in Python v3.15)")**
    연결 시간대의 Python 시간대 정보.

    ```pycon
    >>> conn.info.timezone
    zoneinfo.ZoneInfo(key='Europe/Rome')
    ```

  **host: str**
    활성 연결의 서버 호스트 이름. `PQhost()`를 참고하세요.

    호스트 이름, IP 주소, 또는 Unix 소켓으로 연결한 경우 디렉터리 경로일 수 있습니다. (경로인 경우는 항상 `/`로 시작하는 절대 경로이므로 구별할 수 있습니다.)

  **hostaddr: str**
    연결의 서버 IP 주소. `PQhostaddr()`를 참고하세요.

    사용하는 libpq가 PostgreSQL 12 이상의 것일 때만 사용할 수 있습니다. 그렇지 않으면 [`NotSupportedError`](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError")가 발생합니다. [`has_hostaddr`](#psycopg.Capabilities.has_hostaddr "psycopg.Capabilities.has_hostaddr") 기능 확인을 사용해 지원 여부를 확인할 수 있습니다.

  **port: int**
    활성 연결의 포트. `PQport()`를 참고하세요.

  **dbname: str**
    연결의 데이터베이스 이름. `PQdb()`를 참고하세요.

  **user: str**
    연결의 사용자 이름. `PQuser()`를 참고하세요.

  **password: str**
    연결의 비밀번호. `PQpass()`를 참고하세요.

  **options: str**
    연결 요청에 전달된 명령줄 옵션. `PQoptions`를 참고하세요.

  **parameter_status(*param_name: str*) → str | None**
    연결의 매개변수 설정을 반환합니다.

    알 수 없는 매개변수이면 `None`을 반환합니다.

    매개변수의 예로는 `server_version`, `standard_conforming_strings` 등이 있습니다. 사용할 수 있는 모든 매개변수는 `PQparameterStatus()`를 참고하세요.

  **encoding: str**
    연결의 클라이언트 인코딩에 해당하는 Python 코덱 이름.

    반환되는 값은 항상 Python 코덱의 [`name`](../../python/library/codecs.md#codecs.CodecInfo.name "(in Python v3.15)")으로 정규화됩니다:

    ```python
    conn.execute("SET client_encoding TO LATIN9")
    conn.info.encoding
    'iso8859-15'
    ```

    몇몇 PostgreSQL 인코딩은 Python에서 사용할 수 없으므로 선택할 수 없습니다(현재 `EUC_TW`, `MULE_INTERNAL`). PostgreSQL의 `SQL_ASCII` 인코딩에는 ‘인코딩 없음’이라는 특별한 의미가 있습니다. 자세한 내용은 [문자열 변환](../basic/adapt.md#adapt-string)을 참고하세요.

    더 보기

    [PostgreSQL이 지원하는 인코딩](https://www.postgresql.org/docs/current/multibyte.html).

## Libpq 기능 정보

**class psycopg.Capabilities**
  클라이언트에서 사용할 수 있는 libpq가 특정 기능을 지원하는지 확인하는 객체.

  이 객체의 인스턴스는 보통 모듈에서 [`psycopg.capabilities`](module.md#psycopg.capabilities "psycopg.capabilities") 객체로 노출됩니다.

  모든 기능 확인은 `has_SOMETHING()` 메서드로 구현됩니다. 모든 메서드는 기능의 지원 여부를 나타내는 불리언 값을 반환하며, 프로그램이 기능을 점진적으로 낮추는 데 사용할 수 있습니다:

  ```python
  if psycopg.capabilities.has_pipeline()
      with conn.pipeline():
          operations(conn)
  else:
      logger.warning("slower")
      operations(conn)
  ```

  `check`가 `True`이고 기능이 지원되지 않으면, `False`를 반환하는 대신 기능이 지원되지 않는 이유를 설명하는 [`NotSupportedError`](errors.md#psycopg.NotSupportedError "psycopg.NotSupportedError")가 발생합니다. 이를 사용하면 임포트 시점에 확인해 문제를 명확히 설명하면서 일찍 중단할 수 있습니다.

  ```python
  >>> import psycopg
  >>> psycopg.capabilities.has_pipeline(check=True)
  Traceback (most recent call last):
    ...
  psycopg.NotSupportedError: the feature 'Connection.pipeline()' is not available:
      the client libpq version (imported from system libraries) is 13.4; the
      feature requires libpq version 14.0 or newer
  ```

  버전 3.2에 추가.

  **has_full_protocol_version(*check: bool = False*) → bool**
    [`pq.PGconn.full_protocol_version`](pq.md#psycopg.pq.PGconn.full_protocol_version "psycopg.pq.PGconn.full_protocol_version") 어트리뷰트가 구현되어 있는지 확인합니다.

    이 메서드가 구현되어 있으면 [`ConnectionInfo.full_protocol_version`](#psycopg.ConnectionInfo.full_protocol_version "psycopg.ConnectionInfo.full_protocol_version")이 의미 있는 값을 반환합니다.

    이 기능에는 libpq 18.0 이상이 필요합니다.

    버전 3.3에 추가.

  **has_encrypt_password(*check: bool = False*) → bool**
    [`pq.PGconn.encrypt_password()`](pq.md#psycopg.pq.PGconn.encrypt_password "psycopg.pq.PGconn.encrypt_password") 메서드가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 10.0 이상이 필요합니다.

  **has_hostaddr(*check: bool = False*) → bool**
    [`ConnectionInfo.hostaddr`](#psycopg.ConnectionInfo.hostaddr "psycopg.ConnectionInfo.hostaddr") 어트리뷰트가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 12.0 이상이 필요합니다.

  **has_pipeline(*check: bool = False*) → bool**
    [파이프라인 모드](../advanced/pipeline.md#pipeline-mode)가 지원되는지 확인합니다.

    이 기능에는 libpq 14.0 이상이 필요합니다.

  **has_set_trace_flags(*check: bool = False*) → bool**
    [`pq.PGconn.set_trace_flags()`](pq.md#psycopg.pq.PGconn.set_trace_flags "psycopg.pq.PGconn.set_trace_flags") 메서드가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 14.0 이상이 필요합니다.

  **has_used_gssapi(*check: bool = False*) → bool**
    [`pq.PGconn.used_gssapi`](pq.md#psycopg.pq.PGconn.used_gssapi "psycopg.pq.PGconn.used_gssapi") 어트리뷰트가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 16.0 이상이 필요합니다.

    버전 3.3에 추가.

  **has_cancel_safe(*check: bool = False*) → bool**
    [`Connection.cancel_safe()`](connections.md#psycopg.Connection.cancel_safe "psycopg.Connection.cancel_safe") 메서드가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 17.0 이상이 필요합니다.

    참고

    `cancel_safe()` 메서드는 어쨌든 구현되어 있지만, 레거시 `PQcancel` 구현을 사용합니다.

  **has_stream_chunked(*check: bool = False*) → bool**
    [`Cursor.stream()`](cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")이 1보다 큰 `size` 매개변수 값을 처리해 결과를 청크로 가져올 수 있는지 확인합니다.

    이 기능에는 libpq 17.0 이상이 필요합니다.

  **has_send_close_prepared(*check: bool = False*) → bool**
    [`pq.PGconn.send_close_prepared()`](pq.md#psycopg.pq.PGconn.send_close_prepared "psycopg.pq.PGconn.send_close_prepared") 메서드가 구현되어 있는지 확인합니다.

    이 기능에는 libpq 17.0 이상이 필요합니다.

    더 보기

    [PgBouncer와 함께 준비된 문 사용하기](../advanced/prepare.md#pgbouncer)

## description의 [`Column`](#psycopg.Column "psycopg.Column") 객체

**class psycopg.Column**
  데이터베이스 결과의 데이터 열을 설명하는 객체. [DBAPI가 설명하는 대로](https://www.python.org/dev/peps/pep-0249/#description)이므로 항목이 7개인 튜플로 언패킹할 수도 있습니다.

  이 객체는 [`Cursor.description`](cursors.md#psycopg.Cursor.description "psycopg.Cursor.description")이 반환합니다.

  **name: str**
    열의 이름.

  **type_code: int**
    열의 숫자 OID.

  **type_display: str**
    열 타입을 보기 좋게 나타낸 표현.

    타입 이름 뒤에 수정자가 붙고, 배열이면 대괄호가 붙습니다. 예: `text`, `varchar(42)`, `date[]`.

    버전 3.2에 추가.

  **display_size: int | None**
    `varchar(n)` 같은 문자열 타입의 필드 크기.

  **internal_size: int | None**
    고정 크기 타입이면 내부 필드 크기, 그렇지 않으면 None.

  **precision: int | None**
    고정 정밀도 타입의 자릿수.

  **scale: int | None**
    사용할 수 있는 경우 소수점 이하 자릿수.

## 알림

**class psycopg.Notify**
  데이터베이스에서 받은 비동기 알림.

  이 객체는 보통 [`Connection.notifies()`](connections.md#psycopg.Connection.notifies "psycopg.Connection.notifies")가 반환합니다.

  **channel: str**
    알림을 받은 채널의 이름.

  **payload: str**
    알림에 첨부된 메시지.

  **pid: int**
    알림을 보낸 백엔드 프로세스의 PID.

## 파이프라인 관련 객체

자세한 내용은 [파이프라인 모드 지원](../advanced/pipeline.md#pipeline-mode)를 참고하세요.

**class psycopg.Pipeline(*conn: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*, *_no_lock: bool = False*)**
  파이프라인 모드의 (동기) 연결 핸들러.

  이 객체는 [`Connection.pipeline()`](connections.md#psycopg.Connection.pipeline "psycopg.Connection.pipeline")이 반환합니다.

  **sync()**
    파이프라인을 동기화하고, 대기 중인 명령을 보내고, 사용할 수 있는 모든 결과를 받아 처리합니다.

  **classmethod is_supported() → bool**
    Psycopg libpq 래퍼가 파이프라인 모드를 지원하면 `True`를 반환합니다.

**class psycopg.AsyncPipeline(*conn: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*, *_no_lock: bool = False*)**
  파이프라인 모드의 (비동기) 연결 핸들러.

  이 객체는 [`AsyncConnection.pipeline()`](connections.md#psycopg.AsyncConnection.pipeline "psycopg.AsyncConnection.pipeline")이 반환합니다.

  **async sync()**
    파이프라인을 동기화하고, 대기 중인 명령을 보내고, 사용할 수 있는 모든 결과를 받아 처리합니다.

## 트랜잭션 관련 객체

이 객체들에 대한 자세한 내용은 [트랜잭션 관리](../basic/transactions.md#transactions)를 참고하세요.

**class psycopg.IsolationLevel**
  트랜잭션의 격리 수준을 나타내는 Enum.

  이 값은 보통 [`Connection.isolation_level`](connections.md#psycopg.Connection.isolation_level "psycopg.Connection.isolation_level") 프로퍼티와 함께 사용합니다.

  여러 [트랜잭션 격리 수준](https://www.postgresql.org/docs/current/transaction-iso.html)의 효과에 대한 설명은 PostgreSQL 문서를 확인하세요.

  **READ_UNCOMMITTED**
    PostgreSQL에서 `READ UNCOMMITTED`는 [`READ_COMMITTED`](#psycopg.IsolationLevel.READ_COMMITTED "psycopg.IsolationLevel.READ_COMMITTED")로 취급됩니다.

  **READ_COMMITTED**
    문은 자신이 시작되기 전에 커밋된 행만 볼 수 있습니다.

    PostgreSQL의 기본 격리 수준입니다.

  **REPEATABLE_READ**
    현재 트랜잭션의 모든 문은 이 트랜잭션에서 첫 번째 쿼리나 데이터 수정 문이 실행되기 전에 커밋된 행만 볼 수 있습니다.

  **SERIALIZABLE**
    [`REPEATABLE_READ`](#psycopg.IsolationLevel.REPEATABLE_READ "psycopg.IsolationLevel.REPEATABLE_READ")와 같으며, 직렬화 이상 현상도 막아 줍니다.

    동시에 실행되는 직렬화 가능 트랜잭션 사이의 읽기와 쓰기 패턴이, 그 트랜잭션들을 순차적으로(한 번에 하나씩) 실행했다면 일어날 수 없었을 상황을 만들면, 그중 하나가 `psycopg.errors.SerializationFailure` 오류와 함께 롤백됩니다.

**class psycopg.Transaction**
  [`Connection.transaction()`](connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction")이 반환하며, 트랜잭션 블록을 처리합니다.

  **savepoint_name: str | None**
    세이브포인트의 이름. 주 트랜잭션을 처리한다면 `None`입니다.

  **connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]**
    이 객체가 관리하는 연결.

  **status: [Status](#psycopg.psycopg.Transaction.Status "psycopg.psycopg.Transaction.Status")**
    트랜잭션의 현재 상태.

    자세한 내용과 예제는 [트랜잭션 상태](../basic/transactions.md#transaction-status)를 참고하세요.

**class psycopg.AsyncTransaction**
  [`AsyncConnection.transaction()`](connections.md#psycopg.AsyncConnection.transaction "psycopg.AsyncConnection.transaction")이 반환하며, 트랜잭션 블록을 처리합니다.

  이 클래스는 다음과 같은 점에서 [`Transaction`](#psycopg.Transaction "psycopg.Transaction")과 다릅니다.

  **connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]**
    이 객체가 관리하는 연결.

**class psycopg.Transaction.Status**

**class psycopg.AsyncTransaction.Status**
  트랜잭션의 현재 상태.

  [`Transaction`](#psycopg.Transaction "psycopg.Transaction")과 [`AsyncTransaction`](#psycopg.AsyncTransaction "psycopg.AsyncTransaction") 객체의 [`status`](#psycopg.Transaction.status "psycopg.Transaction.status") 어트리뷰트로 노출됩니다.

  **NOT_STARTED**
    트랜잭션이 만들어졌지만 아직 진입하지 않았습니다.

  **ACTIVE**
    트랜잭션이 현재 활성 상태입니다(`with` 블록 안).

  **COMMITTED**
    트랜잭션이 성공적으로 커밋되었습니다.

  **FAILED**
    연결 장애로 트랜잭션이 실패했습니다(예: 트랜잭션 도중 연결이 닫히거나 사용할 수 없게 됨).

  **ROLLED_BACK_EXPLICITLY**
    트랜잭션이 명시적으로 롤백되었습니다([`Rollback`](#psycopg.Rollback "psycopg.Rollback")을 발생시키거나 `transaction(force_rollback=True)`를 호출해서).

  **ROLLED_BACK_WITH_ERROR**
    트랜잭션 블록 안에서 발생한 예외 때문에 트랜잭션이 롤백되었습니다.

**exception psycopg.Rollback(*transaction: [Transaction](#psycopg.Transaction "psycopg.Transaction") | [AsyncTransaction](#psycopg.AsyncTransaction "psycopg.AsyncTransaction") | None = None*)**
  현재 [`Transaction`](#psycopg.Transaction "psycopg.Transaction") 컨텍스트를 즉시 빠져나오고 이 컨텍스트 안에서 이루어진 모든 변경 사항을 롤백합니다.

  생성자에 트랜잭션 컨텍스트를 지정하면, 지정한 것을 포함해 거기까지 둘러싸고 있는 모든 트랜잭션 컨텍스트를 롤백합니다.

  다음과 같이 사용할 수 있습니다.

  - `raise Rollback`: 현재 트랜잭션 블록에서 일어난 작업을 롤백하고, 블록 다음부터 프로그램을 계속합니다.
  - `raise Rollback()`: 위와 효과가 같습니다
  - `raise Rollback(tx)`: [`Transaction`](#psycopg.Transaction "psycopg.Transaction") `tx`(`with conn.transaction() as tx:` 같은 문이 반환)와 그 안에 중첩된 모든 블록에서 일어난 작업을 롤백합니다. 프로그램은 `tx` 블록 다음부터 계속됩니다.

## 2단계 커밋 관련 객체

**class psycopg.Xid**
  2단계 커밋 트랜잭션 식별자.

  이 객체는 항목이 3개인 튜플([`format_id`](#psycopg.Xid.format_id "psycopg.Xid.format_id"), [`gtrid`](#psycopg.Xid.gtrid "psycopg.Xid.gtrid"), [`bqual`](#psycopg.Xid.bqual "psycopg.Xid.bqual"))로 언패킹할 수도 있습니다.

  자세한 내용은 [2단계 커밋 프로토콜 지원](../basic/transactions.md#two-phase-commit)을 참고하세요.

  **format_id: int | None**
    2단계 트랜잭션의 형식 식별자.

  **gtrid: str**
    2단계 트랜잭션의 전역 트랜잭션 식별자.

    Xid가 XA 표준을 따르지 않으면 트랜잭션의 PostgreSQL ID가 됩니다(이 경우 [`format_id`](#psycopg.Xid.format_id "psycopg.Xid.format_id")와 [`bqual`](#psycopg.Xid.bqual "psycopg.Xid.bqual")은 `None`입니다).

  **bqual: str | None**
    2단계 트랜잭션의 브랜치 한정자.

  **prepared: dt.datetime | None = None**
    트랜잭션이 커밋을 위해 준비된 시점의 타임스탬프.

    [`tpc_recover()`](connections.md#psycopg.Connection.tpc_recover "psycopg.Connection.tpc_recover")로 복구한 트랜잭션에서만 사용할 수 있습니다.

  **owner: str | None = None**
    트랜잭션을 실행한 사용자의 이름.

    복구한 트랜잭션에서만 사용할 수 있습니다.

  **database: str | None = None**
    트랜잭션이 실행된 데이터베이스의 이름.

    복구한 트랜잭션에서만 사용할 수 있습니다.
