<!-- 원문: https://www.psycopg.org/psycopg3/docs/advanced/pipeline.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 파이프라인 모드 지원

버전 3.1에 추가.

*파이프라인 모드*를 사용하면 PostgreSQL 클라이언트 애플리케이션이 이전에 보낸 쿼리의 결과를 읽지 않고도 쿼리를 보낼 수 있습니다. 파이프라인 모드를 활용하면 여러 쿼리/결과를 한 번의 네트워크 왕복으로 보내고 받을 수 있으므로 클라이언트가 서버를 기다리는 시간이 줄어듭니다. 파이프라인 모드는 애플리케이션의 성능을 크게 높일 수 있습니다.

파이프라인 모드는 서버가 멀리 있을 때, 즉 네트워크 지연 시간(‘핑 시간’)이 길 때 가장 유용하며, 작은 작업을 빠르게 연달아 많이 수행할 때도 유용합니다. 각 쿼리의 실행 시간이 클라이언트/서버 왕복 시간의 여러 배라면 파이프라인 명령의 이점은 보통 더 적습니다. 왕복 시간이 300ms인 서버에서 문 100개로 이루어진 작업을 실행하면 파이프라이닝 없이는 네트워크 지연만으로 30초가 걸립니다. 파이프라이닝을 사용하면 서버의 결과를 기다리는 데 0.3초밖에 쓰지 않을 수 있습니다.

서버는 클라이언트가 보낸 순서대로 문을 실행하고 결과를 반환합니다. 서버는 파이프라인의 끝을 기다리지 않고 즉시 파이프라인의 명령을 실행하기 시작합니다. 결과는 서버 측에서 버퍼링된다는 점에 유의하세요. 서버는 [동기화 지점](#pipeline-sync)이 설정되면 그 버퍼를 플러시합니다.

더 보기

다음 항목에 대한 PostgreSQL 문서에는

- [pipeline mode](https://www.postgresql.org/docs/current/libpq-pipeline-mode.html)
- [extended query message flow](https://www.postgresql.org/docs/current/protocol-flow.html#PROTOCOL-FLOW-EXT-QUERY)

파이프라인 모드가 언제 가장 유용한지, 오류 관리와 트랜잭션과의 상호 작용은 어떤지에 대한 자세한 내용이 많이 있습니다.

## 클라이언트-서버 메시지 흐름

파이프라인 모드가 어떻게 동작하는지 더 잘 이해하려면 [PostgreSQL 클라이언트-서버 메시지 흐름](https://www.postgresql.org/docs/current/protocol-flow.html)을 자세히 살펴보아야 합니다.

일반적인 쿼리에서 클라이언트는 각 문을 요청 메시지의 스트림으로 서버에 전송하고, 지금까지 보낸 메시지를 처리하라고 알리는 **Sync** 메시지로 끝맺습니다. 서버는 문을 실행하고 결과를 메시지 스트림으로 돌려보내며, 이제 새 쿼리를 보내도 된다고 클라이언트에 알리는 **ReadyForQuery**로 끝맺습니다.

예를 들어 다음 문(결과를 반환하지 않음)은:

```python
conn.execute("INSERT INTO mytable (data) VALUES (%s)", ["hello"])
```

다음 두 그룹의 메시지를 만듭니다.

| 방향 | 메시지 |
| --- | --- |
| Python  ▶  PostgreSQL | - Parse `INSERT INTO ... (VALUE $1)` ([문이 준비되어 있으면](prepare.md#prepared-statements) 생략) - Bind `'hello'` - Describe - Execute - Sync |
| PostgreSQL  ◀  Python | - ParseComplete - BindComplete - NoData - CommandComplete `INSERT 0 1` - ReadyForQuery |

그리고 다음 쿼리는:

```python
conn.execute("SELECT data FROM mytable WHERE id = %s", [1])
```

두 그룹의 메시지를 만듭니다.

| 방향 | 메시지 |
| --- | --- |
| Python  ▶  PostgreSQL | - Parse `SELECT data FROM mytable WHERE id = $1` - Bind `1` - Describe - Execute - Sync |
| PostgreSQL  ◀  Python | - ParseComplete - BindComplete - RowDescription `data` - DataRow `hello` - CommandComplete `SELECT 1` - ReadyForQuery |

연달아 전송되는 두 문은 통신 오버헤드를 구간마다 한 번씩, 모두 네 번 지불합니다.

파이프라인 모드를 사용하면 클라이언트가 여러 작업을 더 긴 메시지 스트림으로 결합해 서버에 보내고, 둘 이상의 응답을 한 묶음으로 받을 수 있습니다. 위의 두 작업을 파이프라인에서 실행하면:

```python
with conn.pipeline():
    conn.execute("INSERT INTO mytable (data) VALUES (%s)", ["hello"])
    conn.execute("SELECT data FROM mytable WHERE id = %s", [1])
```

클라이언트와 서버 사이에 한 번만 왕복하게 됩니다.

| 방향 | 메시지 |
| --- | --- |
| Python  ▶  PostgreSQL | - Parse `INSERT INTO ... (VALUE $1)` - Bind `'hello'` - Describe - Execute - Parse `SELECT data FROM mytable WHERE id = $1` - Bind `1` - Describe - Execute - Sync (한 번만 전송) |
| PostgreSQL  ◀  Python | - ParseComplete - BindComplete - NoData - CommandComplete `INSERT 0 1` - ParseComplete - BindComplete - RowDescription `data` - DataRow `hello` - CommandComplete `SELECT 1` - ReadyForQuery (한 번만 전송) |

## 파이프라인 모드 사용법

Psycopg는 [`Connection.pipeline()`](../api/connections.md#psycopg.Connection.pipeline "psycopg.Connection.pipeline") 메서드로 파이프라인 모드를 지원합니다. 이 메서드는 컨텍스트 관리자입니다. `with` 블록에 진입하면 [`Pipeline`](../api/objects.md#psycopg.Pipeline "psycopg.Pipeline") 객체를 얻습니다. 블록이 끝나면 연결은 일반 작업 모드로 돌아갑니다.

파이프라인 블록 안에서는 평소처럼 하나 이상의 커서를 사용해 [`Connection.execute()`](../api/connections.md#psycopg.Connection.execute "psycopg.Connection.execute"), [`Cursor.execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute"), [`executemany()`](../api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")로 여러 작업을 실행할 수 있습니다.

```python
>>> with conn.pipeline():
...     conn.execute("INSERT INTO mytable VALUES (%s)", ["hello"])
...     with conn.cursor() as cur:
...         cur.execute("INSERT INTO othertable VALUES (%s)", ["world"])
...         cur.executemany(
...             "INSERT INTO elsewhere VALUES (%s)",
...             [("one",), ("two",), ("four",)])
```

일반 모드와 달리 Psycopg는 서버에서 각 쿼리의 결과를 받을 때까지 기다리지 않습니다. 클라이언트는 서버가 출력 버퍼를 플러시할 때 결과를 묶음으로 받습니다. 같은 파이프라인에서 둘 이상의 커서를 사용하면 둘 이상의 결과를 받을 수 있습니다.

문에서 오류가 발생하면 서버는 현재 트랜잭션을 중단하고 다음 [동기화 지점](#pipeline-sync)까지 큐에 있는 이후 명령을 실행하지 않습니다. 이러한 명령마다 [`PipelineAborted`](../api/errors.md#psycopg.errors.PipelineAborted "psycopg.errors.PipelineAborted") 예외가 발생합니다. 쿼리 처리는 동기화 지점 이후에 다시 시작됩니다.

경고

파이프라인 모드에서 사용할 수 없는 기능은 다음과 같습니다.

- PostgreSQL은 파이프라인 모드에서 COPY를 지원하지 않습니다.
- [`Cursor.stream()`](../api/cursors.md#psycopg.Cursor.stream "psycopg.Cursor.stream")은 파이프라인 모드에서 의미가 없습니다(묶음 처리의 정반대 역할을 하기 때문입니다!).
- [`ServerCursor`](../api/cursors.md#psycopg.ServerCursor "psycopg.ServerCursor")는 현재 파이프라인 모드에서 구현되어 있지 않습니다.
- [같은 쿼리에서 여러 문](../basic/from_pg2.md#multi-statements)을 실행할 수 없습니다.

참고

Psycopg 3.1부터 [`executemany()`](../api/cursors.md#psycopg.Cursor.executemany "psycopg.Cursor.executemany")는 내부적으로 파이프라인 모드를 사용합니다. 따라서 `executemany()`를 한 번 호출하기 위해 파이프라인 블록을 다룰 필요는 없습니다.

## 동기화 지점

Psycopg가 동기화 지점을 설정하면 쿼리 결과가 클라이언트로 플러시될 수 있습니다. 다음 경우에 동기화 지점이 설정됩니다.

- [`Pipeline.sync()`](../api/objects.md#psycopg.Pipeline.sync "psycopg.Pipeline.sync") 메서드를 사용할 때
- [`Connection.commit()`](../api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit")이나 [`rollback()`](../api/connections.md#psycopg.Connection.rollback "psycopg.Connection.rollback")을 호출할 때
- `Pipeline` 블록이 끝날 때
- 중첩된 `Pipeline` 블록을 열 때(경우에 따라)
- [`Cursor.fetchone()`](../api/cursors.md#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone") 같은 가져오기 메서드를 사용할 때(쿼리를 플러시하기만 하고 Sync를 보내지 않으며 파이프라인 상태 오류를 초기화하지 않습니다)

예를 들어 출력 버퍼가 가득 찼을 때처럼 서버가 스스로 플러시를 수행할 수도 있습니다.

[autocommit](../basic/transactions.md#autocommit)에서도 서버는 파이프라인 모드로 전송된 문을 암시적 트랜잭션으로 감싸며, 이 트랜잭션은 Sync를 받아야만 커밋된다는 점에 유의하세요. 따라서 한 그룹의 문에서 실패가 일어나면 이전 Sync 이후에 실행된 문의 효과가 무효화될 수 있고, 실패는 다음 Sync까지 전파됩니다.

예를 들어 다음 블록에서는:

```python
>>> with psycopg.connect(autocommit=True) as conn:
...     with conn.pipeline() as p, conn.cursor() as cur:
...         try:
...             cur.execute("INSERT INTO mytable (data) VALUES (%s)", ["one"])
...             cur.execute("INSERT INTO no_such_table (data) VALUES (%s)", ["two"])
...             conn.execute("INSERT INTO mytable (data) VALUES (%s)", ["three"])
...             p.sync()
...         except psycopg.errors.UndefinedTable:
...             pass
...         cur.execute("INSERT INTO mytable (data) VALUES (%s)", ["four"])
```

블록에 `two` 삽입으로 인한 오류 `relation "no_such_table" does not exist`가 생기지만, 아마 `sync()` 호출에서 발생할 것입니다. 블록이 끝나면 테이블에는 다음 내용이 들어 있습니다.

```text
=# SELECT * FROM mytable;
+----+------+
| id | data |
+----+------+
|  2 | four |
+----+------+
(1 row)
```

그 이유는 다음과 같습니다.

- 시퀀스의 값 1은 문 `one`이 소비하지만, 같은 암시적 트랜잭션에서 일어난 오류 때문에 레코드는 버려집니다.
- 문 `three`는 파이프라인이 중단되어 실행되지 않습니다(따라서 시퀀스 항목을 소비하지 않습니다).
- 문 `four`는 Sync가 실패한 트랜잭션을 끝낸 뒤에 성공적으로 실행됩니다.

경고

서버 오류로 인한 예외가 정확히 어느 Python 문에서 발생하는지는 다소 임의적입니다. 서버가 버퍼에 있는 결과를 언제 플러시하는지에 따라 달라집니다.

문 그룹이 서버에서 원자적으로 적용되게 하려면 [`commit()`](../api/connections.md#psycopg.Connection.commit "psycopg.Connection.commit")이나 [`transaction()`](../api/connections.md#psycopg.Connection.transaction "psycopg.Connection.transaction") 같은 트랜잭션 메서드를 사용하세요. 이 메서드들은 파이프라인도 동기화하고, 지금까지 실행된 명령에 오류가 있었다면 예외를 발생시킵니다.

## 작은 글씨로 된 주의 사항

경고

파이프라인 모드는 실험적인 기능입니다.

이 모드의 동작, 특히 오류 상황과 동시성과 관련된 동작은 일반적인 요청-응답 메시지 패턴만큼 충분히 검토되지 않았으며, 비동기적인 특성 때문에 본질적으로 더 복잡합니다.

경험과 피드백(환영합니다)이 더 쌓이면서, 현재의 인터페이스나 동작을 바꿀 수밖에 없는 버그와 단점이 발견될 수 있습니다.

파이프라인 모드는 현재 지원되는 모든 PostgreSQL 버전에서 사용할 수 있지만, 이를 활용하려면 클라이언트가 PostgreSQL 14 이상의 libpq를 사용해야 합니다. [`has_pipeline`](../api/objects.md#psycopg.Capabilities.has_pipeline "psycopg.Capabilities.has_pipeline") 기능 확인을 사용해 클라이언트에 올바른 라이브러리가 있는지 확인할 수 있습니다.
