<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/prepare.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 준비된 문

Psycopg는 *준비된 문(prepared statement)*을 관리하는 자동 시스템을 사용합니다. 쿼리가 준비되면 파싱과 계획 결과가 서버 세션에 저장되므로, 같은 연결에서 같은 쿼리를 (매개변수가 다르더라도) 이후에 실행할 때 최적화됩니다.

쿼리는 한 연결에서 [`prepare_threshold`](../api/connections.md#psycopg.Connection.prepare_threshold "psycopg.Connection.prepare_threshold")번을 초과해 실행되면 자동으로 준비됩니다. `psycopg`는 [`prepared_max`](../api/connections.md#psycopg.Connection.prepared_max "psycopg.Connection.prepared_max")개를 초과하는 문이 계획되지 않게 합니다. 쿼리가 더 실행되면 가장 오래전에 사용된 것부터 할당이 해제되고 관련 자원이 반환됩니다.

문의 준비는 여러 방법으로 제어할 수 있습니다.

- [`Connection.execute()`](../api/connections.md#psycopg.Connection.execute "psycopg.Connection.execute")나 [`Cursor.execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")에 `prepare=True`를 전달해 쿼리를 즉시 준비하도록 결정할 수 있습니다. 쿼리가 아직 준비되지 않았다면 준비되고, 첫 사용부터 준비된 상태로 실행됩니다.
- 반대로 `execute()`에 `prepare=False`를 전달하면 실행 횟수와 관계없이 쿼리를 준비하지 않습니다. 이 매개변수의 기본값은 `None`이며, 위에서 설명한 조건이 충족되면 쿼리가 준비된다는 뜻입니다.
- 연결의 [`prepare_threshold`](../api/connections.md#psycopg.Connection.prepare_threshold "psycopg.Connection.prepare_threshold") 어트리뷰트를 `None`으로 설정해 그 연결에서 준비된 문을 사용하지 않게 할 수 있습니다.

버전 3.1에서 변경: `prepare_threshold`를 [`connect()`](../api/connections.md#psycopg.Connection.connect "psycopg.Connection.connect")의 키워드 매개변수로도 설정할 수 있습니다.

더 보기

PostgreSQL의 [PREPARE](https://www.postgresql.org/docs/current/sql-prepare.html) 문서에는 PostgreSQL의 준비된 문에 대한 자세한 내용이 많이 있습니다.

다만 Psycopg는 `PREPARE`와 `EXECUTE` 같은 SQL 문이 아니라 `PQsendPrepare`, `PQsendQueryPrepared`가 노출하는 것 같은 프로토콜 수준의 명령을 사용한다는 점에 유의하세요.

## PgBouncer와 함께 준비된 문 사용하기

경고

커넥션 풀링 미들웨어는 명시적으로 다르게 밝히지 않는 한 준비된 문과 호환되지 않습니다. 같은 클라이언트 연결이 참조하는 서버 세션이 바뀔 수 있기 때문입니다. 이런 미들웨어를 사용한다면 [`Connection.prepare_threshold`](../api/connections.md#psycopg.Connection.prepare_threshold "psycopg.Connection.prepare_threshold") 어트리뷰트를 `None`으로 설정해 준비된 문을 비활성화해야 합니다.

3.2부터 Psycopg는 [PgBouncer](https://www.pgbouncer.org/) 미들웨어를 사용할 때 준비된 문을 지원합니다. 단, 다음 주의 사항이 있습니다.

- PgBouncer가 버전 [1.22](https://www.pgbouncer.org/2024/01/pgbouncer-1-22-0) 이상이어야 합니다.
- PgBouncer의 [max_prepared_statements](https://www.pgbouncer.org/config.html#max_prepared_statements)가 0보다 커야 합니다.
- 클라이언트의 libpq 버전이 PostgreSQL 17 이상의 것이어야 합니다([`has_send_close_prepared()`](../api/objects.md#psycopg.Capabilities.has_send_close_prepared "psycopg.Capabilities.has_send_close_prepared") 기능 확인으로 libpq가 PgBouncer에 필요한 기능을 구현하는지 확인할 수 있습니다).

힌트

클라이언트에서 libpq 17을 사용할 수 없지만 PgBouncer가 1.22 이상이라면, *할당 해제를 비활성화하는 한* 여전히 Psycopg를 사용할 수 있습니다.

[`Connection.prepared_max`](../api/connections.md#psycopg.Connection.prepared_max "psycopg.Connection.prepared_max")를 `None`으로 설정하면 됩니다.
