<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/crdb.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# `crdb`: CockroachDB 지원

버전 3.1에 추가.

[CockroachDB](https://www.cockroachlabs.com/)는 PostgreSQL과 같은 프런트엔드-백엔드 프로토콜을 사용하는 분산 데이터베이스입니다. 따라서 Psycopg를 사용해 CockroachDB와 상호 작용하는 Python 프로그램을 작성할 수 있습니다.

[`psycopg.connect()`](module.md#psycopg.connect "psycopg.connect")를 사용해 CRDB 데이터베이스에 연결을 열면 대체로 잘 동작하는 객체를 얻습니다. 하지만 대신 [`psycopg.crdb.connect()`](#psycopg.crdb.connect "psycopg.crdb.connect") 함수를 사용하면 Psycopg가 더 특화된 객체를 만들고 CockroachDB 데이터 모델에 맞게 조정된 타입 매핑을 제공합니다.

## PostgreSQL과의 주요 차이점

CockroachDB의 동작은 [PostgreSQL과 다릅니다](https://www.cockroachlabs.com/docs/stable/postgresql-compatibility.html). 자세한 내용은 데이터베이스 문서를 참고하세요. 다음은 Psycopg의 동작에 영향을 주는 주요 차이점입니다.

- [`cancel()`](connections.md#psycopg.Connection.cancel "psycopg.Connection.cancel")은 CockroachDB 22.1 이전에는 동작하지 않습니다. 이전 버전에서는 대신 [CANCEL QUERY](https://www.cockroachlabs.com/docs/stable/cancel-query.html) 명령을 (다른 연결에서) 사용할 수 있습니다.
- [서버 측 커서](../advanced/cursors.md#server-side-cursors)는 CockroachDB 22.1.3부터만 잘 지원됩니다.
- [`backend_pid`](objects.md#psycopg.ConnectionInfo.backend_pid "psycopg.ConnectionInfo.backend_pid")는 CockroachDB 22.1부터만 채워집니다. 하지만 PID를 사용해 세션을 종료할 수는 없다는 점에 유의하세요. [SHOW session_id](https://www.cockroachlabs.com/docs/stable/show-vars.html) 명령으로 세션의 id를 찾고, PostgreSQL의 `pg_terminate_backend()` 대신 [CANCEL SESSION](https://www.cockroachlabs.com/docs/stable/cancel-session.html) 명령으로 세션을 종료할 수 있습니다.
- 여러 데이터 타입이 없거나 PostgreSQL과 조금 다릅니다(차이점의 개요는 [`adapters`](#psycopg.crdb.adapters "psycopg.crdb.adapters") 참고).
- [2단계 커밋 프로토콜](../basic/transactions.md#two-phase-commit)은 지원되지 않습니다.
- `LISTEN`과 `NOTIFY`는 지원되지 않습니다. 하지만 [CHANGEFEED](https://www.cockroachlabs.com/docs/stable/changefeed-for.html) 명령을 [`stream()`](cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")과 함께 사용하면 푸시 알림을 받을 수 있습니다.

## CockroachDB 전용 객체

**psycopg.crdb.connect(**

  *conninfo: str = ''*,

  ***,

  *autocommit: bool = False*,

  *prepare_threshold: int | None = 5*,

  *context: [AdaptContext](abc.md#psycopg.abc.AdaptContext "psycopg.abc.AdaptContext") | None = None*,

  *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *cursor_factory: type[[Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]] | None = None*,

  ***kwargs: str | int | None*,

) → Self
  데이터베이스 서버에 연결하고 새 `Connection` 인스턴스를 반환합니다.

  클래스 메서드 `CrdbConnection.connect`의 별칭입니다.

  비동기 연결이 필요하다면 대신 `AsyncCrdbConnection.connect()` 메서드를 사용하세요.

**class psycopg.crdb.CrdbConnection(*pgconn: [PGconn](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn")*, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] = <function tuple_row>*)**
  CockroachDB 데이터베이스 연결을 감싸는 래퍼.

  [`psycopg.Connection`](connections.md#psycopg.Connection "psycopg.Connection")의 서브클래스.

  **classmethod is_crdb(*conn: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any] | [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any] | [PGconn](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn")*) → bool**
    `conn`이 연결된 서버가 CockroachDB이면 `True`를 반환합니다.

    **매개변수:**
      **conn** – 확인할 연결

**class psycopg.crdb.AsyncCrdbConnection(*pgconn: [PGconn](pq.md#psycopg.pq.PGconn "psycopg.pq.PGconn")*, *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] = <function tuple_row>*)**
  CockroachDB 데이터베이스의 비동기 연결을 감싸는 래퍼.

  [`psycopg.AsyncConnection`](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")의 서브클래스.

**class psycopg.crdb.CrdbConnectionInfo(*pgconn: PGconn*)**
  CockroachDB 데이터베이스에 대한 정보를 얻는 [`ConnectionInfo`](objects.md#psycopg.ConnectionInfo "psycopg.ConnectionInfo") 서브클래스.

  이 객체는 [`CrdbConnection`](#psycopg.crdb.CrdbConnection "psycopg.crdb.CrdbConnection")과 [`AsyncCrdbConnection`](#psycopg.crdb.AsyncCrdbConnection "psycopg.crdb.AsyncCrdbConnection")의 [`info`](connections.md#psycopg.Connection.info "psycopg.Connection.info") 어트리뷰트가 반환합니다.

  이 객체는 `ConnectionInfo`처럼 동작하지만 다음과 같은 차이가 있습니다.

  **vendor: str**
    `CockroachDB` 문자열.

  **server_version: int**
    연결된 CockroachDB 서버의 버전을 반환합니다.

    PostgreSQL 형식의 숫자를 반환합니다(예: 21.2.10 -> 210210).

**psycopg.crdb.adapters: [AdaptersMap](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")**
  Python 타입과 CockroachDB 타입이 서로 어떻게 변환되는지 정하는 기본 어댑터 맵.

  이 맵은 [`psycopg.crdb.connect()`](#psycopg.crdb.connect "psycopg.crdb.connect")로 새 연결을 만들 때 템플릿으로 사용됩니다([`psycopg.adapters`](module.md#psycopg.adapters "psycopg.adapters")가 새 PostgreSQL 연결의 템플릿으로 사용되는 것과 비슷합니다).

  이 레지스트리에는 CockroachDB가 지원하는 타입과 어댑터만 들어 있습니다. 여러 PostgreSQL 타입과 어댑터가 없거나 PostgreSQL과 다르며, 그중에는 다음이 있습니다.

  - 복합 타입
  - `range`, `multirange` 타입
  - `hstore` 타입
  - 기하 타입
  - 중첩된 배열
  - `jsonb` 배열
  - `cidr` 데이터 타입
  - `json` 타입은 `jsonb`의 별칭입니다
  - `int` 타입은 `int4`가 아니라 `int8`의 별칭입니다.
