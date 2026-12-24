<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/cursors.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# 커서 클래스

[`Cursor`](#psycopg.Cursor "psycopg.Cursor")와 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor") 클래스는 PostgreSQL 데이터베이스 세션에 명령을 보내는 주요 객체입니다. 보통 연결의 [`cursor()`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드로 만듭니다.

`cursor()`에 `name` 매개변수를 사용하면 데이터베이스에서 부분 결과를 가져오는 데 사용할 수 있는 [`ServerCursor`](#psycopg.ServerCursor "psycopg.ServerCursor")나 [`AsyncServerCursor`](#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")가 만들어집니다.

다른 커서 클래스는 직접 인스턴스화해 만들 수도 있고, [`Connection.cursor_factory`](connections.md#psycopg.Connection.cursor_factory "psycopg.Connection.cursor_factory")로 설정해 `cursor()`를 호출할 때 만들어지게 할 수도 있습니다.

이 페이지에서는 `Cursor` 클래스 인터페이스를 자세히 설명합니다. Psycopg에서 사용할 수 있는 여러 커서 타입에 대한 일반적인 정보는 [커서 타입](../advanced/cursors.md#cursor-types)를 참고하세요.

## `Cursor` 클래스

**class psycopg.Cursor(*connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*, *, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*)**
  이 클래스는 [DBAPI 호환 인터페이스](https://www.python.org/dev/peps/pep-0249/#cursor-objects)를 구현합니다. 고전적인 [`Connection.cursor()`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor") 메서드가 반환하는 것입니다. [`AsyncConnection.cursor()`](connections.md#psycopg.AsyncConnection.cursor "psycopg.AsyncConnection.cursor")는 대신 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor") 객체를 만듭니다. 이 객체는 같은 메서드 집합을 갖지만 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 인터페이스를 제공하며, 사용하려면 `async`와 `await` 키워드가 필요합니다.

  커서는 컨텍스트 관리자처럼 동작합니다. 블록을 빠져나오면 닫히고 더 이상 작업할 수 없습니다. 하지만 커서를 닫는다고 해서 트랜잭션이나 세션이 종료되지는 않습니다.

  **connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")**
    이 커서가 사용하는 연결.

  **adapters: [AdaptersMap](adapt.md#psycopg.adapt.AdaptersMap "psycopg.adapt.AdaptersMap")**
    이 커서에서 실행되는 쿼리의 Python 매개변수와 PostgreSQL 결과를 변환하는 데 사용하는 어댑터 설정.

    버전 3.3에서 변경: [`register_loader()`](adapt.md#psycopg.adapt.AdaptersMap.register_loader "psycopg.adapt.AdaptersMap.register_loader")로 로더를 다시 설정하면 이미 실행된 쿼리의 결과에도 영향을 줍니다.

  **close()**
    현재 커서를 닫고 관련 자원을 해제합니다.

    참고

    다음을 사용하면:

    ```python
    with conn.cursor() as cur:
        ...
    ```

    블록을 빠져나올 때 커서가 자동으로 닫힙니다. [Psycopg 3의 주요 객체](../basic/usage.md#usage)를 참고하세요.

  **closed: bool**
    커서가 닫혀 있으면 `True`.

  명령을 보내는 메서드

  **execute(**

    *query: [QueryNoTemplate](abc.md#psycopg.abc.QueryNoTemplate "psycopg.abc.QueryNoTemplate")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool | None = None*,

  ) → Self

  **execute(**

    *query: Template*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool | None = None*,

  ) → Self
    데이터베이스에 쿼리나 명령을 실행합니다.

    **매개변수:**
      - **query** ([`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)"), `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed"),
        or [`Template`](../../python/library/string.templatelib.md#string.templatelib.Template "(in Python v3.15)")) – 실행할 쿼리.
      - **params** (*Sequence* *or* *Mapping*) – 쿼리에 전달할 매개변수(있는 경우). `query`가 `Template`이면 지정할 수 없습니다.
      - **prepare** – 쿼리의 준비를 강제하거나(`True`) 금지합니다(`False`). 기본적으로(`None`) 자동으로 준비합니다. [준비된 문](../advanced/prepare.md#prepared-statements)를 참고하세요.
      - **binary** – 서버가 데이터를 바이너리 형식으로 반환할지(`True`) 텍스트 형식으로 반환할지(`False`) 지정합니다. 기본적으로(`None`) 커서의 [`format`](#psycopg.Cursor.format "psycopg.Cursor.format")이 요청한 대로 데이터를 반환합니다.

    호출한 뒤 가져오기 연산을 이어 붙일 수 있도록 커서 자신을 반환합니다.

    쿼리 실행에 대한 자세한 내용은 모두 [SQL 쿼리에 매개변수 전달하기](../basic/params.md#query-parameters)를 참고하세요.

    버전 3.1에서 변경: `query` 인수는 [`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)")이어야 합니다. 쿼리를 동적으로 조립해야 한다면 [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL")과 관련 객체를 사용하세요.

    자세한 내용은 [**PEP 675**](https://peps.python.org/pep-0675/)를 참고하세요.

  **executemany(*query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*, *params_seq: Iterable[[Params](abc.md#psycopg.abc.Params "psycopg.abc.Params")]*, *, *returning: bool = False*)**
    입력 데이터의 시퀀스로 같은 명령을 실행합니다.

    **매개변수:**
      - **query** ([`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)"), `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), or [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed")) – 실행할 쿼리
      - **params_seq** (*Sequence* *of* *Sequences* *or* *Mappings*) – 쿼리에 전달할 매개변수
      - **returning** – `True`이면 실행된 쿼리의 결과를 가져옵니다

    별도의 쿼리를 수행하는 것보다 효율적이지만, `INSERT`가 여러 개라면(그리고 SQL을 창의적으로 활용하면 대규모 `UPDATE`에도) [`copy()`](#psycopg.Cursor.copy "psycopg.Cursor.copy")를 사용하는 것을 고려할 수 있습니다.

    쿼리가 읽어야 할 데이터를 반환한다면(예: `INSERT ... RETURNING`이나 부수 효과가 있는 `SELECT`를 실행할 때) `returning=True`를 지정할 수 있습니다. 이는 `params_seq`에 있는 항목 수만큼 [`execute()`](#psycopg.Cursor.execute "psycopg.Cursor.execute")를 호출하고 모든 결과를 커서의 상태에 저장하는 것과 같습니다.

    참고

    일반적인 [`fetchone()`](#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone"), [`fetchall()`](#psycopg.Cursor.fetchall "psycopg.Cursor.fetchall")을 사용하면 *처음 실행된 쿼리만*의 레코드를 읽을 수 있습니다. 이후 쿼리의 결과를 읽으려면 [`nextset()`](#psycopg.Cursor.nextset "psycopg.Cursor.nextset")이나 [`results()`](#psycopg.Cursor.results "psycopg.Cursor.results")를 호출해 결과 집합 사이를 이동하면 됩니다.

    `executemany(returning=True)`의 일반적인 사용 사례는 여러 레코드를 삽입하고, PostgreSQL 시퀀스에서 가져온 기본 키를 얻는 것입니다. 그러려면 `INSERT INTO table VALUES (...) RETURNING id` 같은 쿼리를 실행하면 됩니다. 모든 `INSERT`가 정확히 하나의 레코드를 삽입하는 것이 보장되므로, 다음과 같은 패턴으로 새 id의 목록을 얻을 수 있습니다:

    ```python
    cur.executemany(query, records)
    ids = [cur.fetchone()[0] for _ in cur.results()]
    ```

    경고

    더 분명히 말하면, `fetchall()`만으로는 반환된 모든 값을 얻을 수 없습니다! [`results()`](#psycopg.Cursor.results "psycopg.Cursor.results")를 사용해 결과를 반복해야 합니다.

    `returning=False`이면 [`rowcount`](#psycopg.Cursor.rowcount "psycopg.Cursor.rowcount")의 값은 쿼리의 영향을 받은 행의 누적 개수로 설정됩니다. `returning=True`이면 `rowcount`는 현재 결과 집합(즉 [`nextset()`](#psycopg.Cursor.nextset "psycopg.Cursor.nextset")이 호출되기 전까지는 첫 번째 결과 집합)의 행 수로 설정됩니다.

    쿼리 실행에 대한 자세한 내용은 모두 [SQL 쿼리에 매개변수 전달하기](../basic/params.md#query-parameters)를 참고하세요.

    버전 3.1에서 변경:

    - 쿼리 결과를 받기 위한 `returning` 매개변수를 추가했습니다.
    - libpq 14 이상을 사용할 때 파이프라인 모드를 활용해 성능을 최적화했습니다.

  **copy(**

    *statement: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *writer: [Writer](copy.md#psycopg.copy.Writer "psycopg._copy.Writer") | None = None*,

  ) → Iterator[[Copy](copy.md#psycopg.Copy "psycopg.Copy")]
    `COPY` 작업을 시작하고 이를 관리할 객체를 반환합니다.

    **매개변수:**
      - **statement** (`str`, `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), or [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed")) – 실행할 copy 작업
      - **params** (*Sequence* *or* *Mapping*) – 문에 전달할 매개변수(있는 경우).

    참고

    이 메서드는 다음과 같이 호출해야 합니다:

    ```python
    with cursor.copy() as copy:
        ...
    ```

    `COPY`에 대한 정보는 [COPY TO와 COPY FROM 사용하기](../basic/copy.md#copy)를 참고하세요.

    버전 3.1에서 변경: 매개변수 지원을 추가했습니다.

  **stream(**

    *query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *binary: bool | None = None*,

    *size: int = 1*,

  ) → Iterator[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]
    데이터베이스의 결과를 행 단위로 반복합니다.

    **매개변수:**
      **size** – 1보다 크면 서버에서 이 크기의 청크로 결과를 가져옵니다(하지만 여전히 행 단위로 반환합니다). libpq 버전 17부터만 사용할 수 있습니다.

    이 명령은 execute + iter와 비슷하지만 끝없는 데이터 스트림을 지원합니다. 이 기능은 PostgreSQL에는 없지만 일부 구현이 존재합니다. 예를 들면 Materialize [SUBSCRIBE](https://materialize.com/docs/sql/subscribe/)와 CockroachDB [CHANGEFEED](https://www.cockroachlabs.com/docs/stable/changefeed-for.html)입니다.

    이 기능과 이를 지원하는 API는 아직 실험적입니다. 주의하세요… 👀

    매개변수는 [`execute()`](#psycopg.Cursor.execute "psycopg.Cursor.execute")와 같습니다. 단, `size`는 행 단위 대신 청크 단위로 결과를 가져오도록 설정하는 데 사용할 수 있습니다.

    참고

    이 `size` 매개변수는 libpq 17부터만 사용할 수 있습니다. [`has_stream_chunked`](objects.md#psycopg.Capabilities.has_stream_chunked "psycopg.Capabilities.has_stream_chunked") 기능 확인을 사용해 지원 여부를 확인할 수 있습니다.

    경고

    이터레이터를 끝까지 소비하지 않으면 연결이 [`transaction_status`](objects.md#psycopg.ConnectionInfo.transaction_status "psycopg.ConnectionInfo.transaction_status") [`ACTIVE`](pq.md#psycopg.pq.TransactionStatus.ACTIVE "psycopg.pq.TransactionStatus.ACTIVE") 상태로 남습니다. 이 연결은 이후의 명령을 (*another command is already in progress* 같은 메시지와 함께) 거부합니다.

    제너레이터가 끝까지 소비되지 않을 가능성이 있다면, `stream()`이 반환한 제너레이터 객체에서 [`close`](../../python/builtins/stdtypes.md#generator.close "(in Python v3.15)")를 호출해 연결을 동작하는 상태로 되돌릴 수 있습니다. [`contextlib.closing`](../../python/library/contextlib.md#contextlib.closing "(in Python v3.15)") 함수는 `close()`가 반드시 호출되게 하는 데 특히 유용합니다.

    ```python
    with closing(cur.stream("select generate_series(1, 10000)")) as gen:
        for rec in gen:
            something(rec)  # might fail
    ```

    `close()`를 호출하지 않으면 오류가 났을 때 연결은 `ACTIVE` 상태가 되어 사용할 수 없습니다. `close()`를 호출하면, 서버가 전체 결과 집합을 클라이언트에 보냈는지에 따라 연결은 `INTRANS`나 `INERROR` 상태일 수 있습니다. autocommit 연결이라면 `IDLE` 상태가 됩니다.

  **format: [pq.Format](pq.md#psycopg.pq.Format "psycopg.pq.Format")**
    쿼리가 반환하는 데이터의 형식. 처음에 선택할 수 있으며(예: [`Connection.cursor`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")`(binary=True)` 지정), 커서의 수명 동안 변경할 수도 있습니다. 단일 쿼리에 대해 값을 재정의할 수도 있습니다(예: [`execute`](#psycopg.Cursor.execute "psycopg.Cursor.execute") `(binary=True)` 지정).

    **기본값:**
      [`TEXT`](pq.md#psycopg.pq.Format.TEXT "psycopg.pq.Format.TEXT")

    더 보기

    [바이너리 매개변수와 결과](../basic/params.md#binary-data)

  결과를 가져오는 메서드

  가져오기 메서드는 현재 결과 집합에 결과가 있을 때만 사용할 수 있습니다(예: `SELECT`나 `RETURNING`이 있는 명령). `RETURNING`이 없는 `INSERT`나 `ALTER TABLE`처럼 결과를 반환하지 않는 작업에 사용하면 예외가 발생합니다.

  참고

  커서는 이터레이터이므로 다음 구문을 사용하기만 하면:

  ```python
  for record in cursor:
      ...
  ```

  현재 결과 집합의 레코드를 반복합니다.

  버전 3.3에서 변경: 이제 `next(cursor)`를 사용할 수 있습니다. 이전에는 커서가 [이터러블](https://docs.python.org/3/glossary.html#term-iterable)이었지만 [이터레이터](https://docs.python.org/3/glossary.html#term-iterator)는 아니었습니다.

  **row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    결과 행이 구성되는 방식을 제어하는 쓰기 가능한 어트리뷰트.

    이 프로퍼티는 [`fetchone()`](#psycopg.Cursor.fetchone "psycopg.Cursor.fetchone"), [`fetchmany()`](#psycopg.Cursor.fetchmany "psycopg.Cursor.fetchmany"), [`fetchall()`](#psycopg.Cursor.fetchall "psycopg.Cursor.fetchall") 메서드가 반환하는 객체에 영향을 줍니다. 기본값([`tuple_row`](rows.md#psycopg.rows.tuple_row "psycopg.rows.tuple_row"))은 가져온 각 레코드를 튜플로 반환합니다.

    자세한 내용은 [행 팩토리](../advanced/rows.md#row-factories)를 참고하세요.

  **fetchone() → [Row](rows.md#psycopg.rows.Row "psycopg.rows.Row") | None**
    현재 결과 집합에서 다음 레코드를 반환합니다.

    결과 집합이 끝났으면 `None`을 반환합니다.

    **반환 형식:**
      Row | None, Row는 [`row_factory`](#psycopg.Cursor.row_factory "psycopg.Cursor.row_factory")로 정의됩니다

  **fetchmany(*size: int = 0*) → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 다음 `size`개의 레코드를 반환합니다.

    `size`를 지정하지 않으면 기본값은 `self.arraysize`입니다.

    **반환 형식:**
      Sequence[Row], Row는 [`row_factory`](#psycopg.Cursor.row_factory "psycopg.Cursor.row_factory")로 정의됩니다

  **fetchall() → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 남은 모든 레코드를 반환합니다.

    **반환 형식:**
      Sequence[Row], Row는 [`row_factory`](#psycopg.Cursor.row_factory "psycopg.Cursor.row_factory")로 정의됩니다

  **nextset() → bool | None**
    [`executemany()`](#psycopg.Cursor.executemany "psycopg.Cursor.executemany")로 실행한 다음 쿼리의 결과 집합으로 이동하거나, [`execute()`](#psycopg.Cursor.execute "psycopg.Cursor.execute")가 둘 이상의 결과를 반환했다면 다음 결과 집합으로 이동합니다.

    새 결과를 사용할 수 있으면 `True`를 반환하며, 이후 `fetch*()` 메서드는 그 결과를 대상으로 동작합니다.

  **results() → Iterator[Self]**
    커서가 받은 여러 레코드 집합을 반복합니다.

    여러 레코드 집합은 [`executemany()`](#psycopg.Cursor.executemany "psycopg.Cursor.executemany")를 `returning=True`와 함께 사용하거나, 명령에 쿼리가 둘 이상 있는 [`execute()`](#psycopg.Cursor.execute "psycopg.Cursor.execute")를 사용한 뒤에 받게 됩니다.

    이터레이터는 반복할 때 커서 자신을 반환하지만, 루프에서 [`nextset()`](#psycopg.Cursor.nextset "psycopg.Cursor.nextset")을 호출하는 것과 같은 방식으로 커서의 상태가 바뀝니다. 따라서 루프에서 `results()`를 소비한다면 반복의 결과를 무시할 수 있습니다:

    ```python
    for _ in cursor.results():
        for row in cursor:
            ...
    ```

    또는 예를 들어 `map()`을 사용해 이터레이터를 소비하면서 활용할 수 있습니다:

    ```python
    def cursor_consumer(cur: Cursor) -> Any:
        ...

    map(cursor_consumer, cursor.results())
    ```

    버전 3.3에 추가: 이전 버전에서는 거짓 값을 반환할 때까지 루프에서 [`nextset()`](#psycopg.Cursor.nextset "psycopg.Cursor.nextset")을 호출할 수 있었습니다.

  **set_result(*index: int*) → Self**
    특정 결과 집합으로 이동합니다.

    **매개변수:**
      **index** – 이동할 결과의 인덱스

    [`executemany()`](#psycopg.Cursor.executemany "psycopg.Cursor.executemany")를 호출하거나 둘 이상의 쿼리로 [`execute()`](#psycopg.Cursor.execute "psycopg.Cursor.execute")를 호출한 뒤에는 둘 이상의 결과를 사용할 수 있습니다.

    `index`는 0부터 시작하며, 리스트의 항목을 인덱싱할 때처럼 끝에서부터 세는 음수 값을 지원합니다.

    이 함수는 self를 반환하므로 결과에 가져오기 연산을 이어 붙일 수 있습니다. 자세한 내용은 [`results()`](#psycopg.Cursor.results "psycopg.Cursor.results")를 참고하세요.

    버전 3.3에 추가.

  **scroll(*value: int*, *mode: str = 'relative'*)**
    mode에 따라 결과 집합 안에서 커서를 새 위치로 이동합니다.

    `mode`가 `'relative'`(기본값)이면 `value`는 결과 집합의 현재 위치에 대한 오프셋으로 취급됩니다. `'absolute'`로 설정하면 `value`는 절대적인 대상 위치를 나타냅니다.

    스크롤 작업이 결과 집합을 벗어나게 되면 `IndexError`가 발생합니다. 이 경우 위치는 바뀌지 않습니다.

  **pgresult: [psycopg.pq.PGresult](pq.md#psycopg.pq.PGresult "psycopg.pq.PGresult") | None**
    사용할 수 있으면 현재 결과 집합의 표현, 그렇지 않으면 `None`.

    현재 결과 집합에 대한 저수준 정보를 얻고, 현재 Psycopg가 감싸지 않은 기능에 접근하는 데 사용할 수 있습니다.

  데이터에 대한 정보

  **description: list[[Column](objects.md#psycopg.Column "psycopg.Column")] | None**
    현재 결과 집합을 설명하는 [`Column`](objects.md#psycopg.Column "psycopg.Column") 객체의 리스트.

    현재 결과 집합이 튜플을 반환하지 않았다면 `None`입니다.

  **statusmessage: str | None**
    현재 결과 집합의 상태 태그.

    커서에 사용할 수 있는 결과가 없으면 `None`입니다.

    명령이 성공한 뒤 **psql**에서 흔히 보는 `CREATE TABLE`이나 `UPDATE 42` 같은 상태 태그입니다.

  **rowcount: int**
    현재 결과 집합을 생성한 작업의 영향을 받은 레코드 수.

    [`executemany()`](#psycopg.Cursor.executemany "psycopg.Cursor.executemany")에서는 `returning=True`로 호출하지 않는 한, 실행된 명령의 영향을 받은 행의 누적 개수입니다.

  **rownumber: int | None**
    현재 결과 집합에서 다음에 가져올 행의 인덱스.

    가져올 결과가 없으면 `None`입니다.

  **_query: PostgresQuery | None**
    쿼리와 매개변수를 PostgreSQL에 보내기 전에 변환하는 데 사용하는 도우미 객체.

    참고

    이 어트리뷰트는 Python과 PostgreSQL 사이의 통신이 예상대로 동작하지 않을 때 문제를 디버깅하는 데 도움이 될 수 있으므로 노출됩니다. 이런 이유로 쿼리가 실패했을 때도 사용할 수 있습니다.

    경고

    이를 객체의 공개 인터페이스의 일부로 여겨서는 안 됩니다. 경고 없이 바뀔 수 있습니다.

    이 경고를 제외하면 말이죠.

    이 객체를 사용해 신뢰할 수 있는 기능을 만들고 싶다면, 유용한 인터페이스를 설계해 볼 수 있도록 연락해 주세요.

    현재 이 객체가 노출하는 프로퍼티는 다음과 같습니다.

    - `query` (`bytes`): 실제로 PostgreSQL에 전송된 쿼리. Python 플레이스홀더(`%s` 스타일)가 PostgreSQL 플레이스홀더(`$1`, `$2` 스타일)로 대체되어 있습니다.
    - `params` (`bytes`의 시퀀스): PostgreSQL에 전달된 매개변수. 데이터베이스 형식으로 변환되어 있습니다.
    - `types` (`int`의 시퀀스): PostgreSQL에 전달된 매개변수의 OID.
    - `formats` ([`pq.Format`](pq.md#psycopg.pq.Format "psycopg.pq.Format")의 시퀀스): 매개변수의 형식이 텍스트인지 바이너리인지 여부.

## `ClientCursor` 클래스

더 보기

자세한 내용은 [클라이언트 측 바인딩 커서](../advanced/cursors.md#client-side-binding-cursors)를 참고하세요.

**class psycopg.ClientCursor(*connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*, *, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*)**
  이 [`Cursor`](#psycopg.Cursor "psycopg.Cursor") 서브클래스는 부모 클래스와 인터페이스가 정확히 같지만, 쿼리와 매개변수를 서버에 따로 보내는 대신 클라이언트에서 병합해 매개변수가 없는 쿼리로 서버에 보냅니다. 이를 통해 예를 들어 매개변수화된 데이터 정의 문과 그 밖의 [문제가 되는 쿼리](../basic/from_pg2.md#server-side-binding)를 실행할 수 있습니다.

  버전 3.1에 추가.

  **mogrify(*query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*, *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*) → str**
    쿼리와 매개변수를 병합해 반환합니다.

    매개변수는 `execute()`가 하는 것과 같은 방식으로 변환되어 쿼리에 병합됩니다.

    **매개변수:**
      - **query** (`str`, `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), or [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed")) – 실행할 쿼리.
      - **params** (*Sequence* *or* *Mapping*) – 쿼리에 전달할 매개변수(있는 경우).

## `ServerCursor` 클래스

더 보기

자세한 내용은 [서버 측 커서](../advanced/cursors.md#server-side-cursors)를 참고하세요.

**class psycopg.ServerCursor(**

  *connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*,

  *name: str*,

  ***,

  *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *scrollable: bool | None = None*,

  *withhold: bool = False*,

)
  이 클래스도 [DBAPI 호환 인터페이스](https://www.python.org/dev/peps/pep-0249/#cursor-objects)를 구현합니다. [`Connection.cursor()`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")에 `name` 매개변수를 지정하면 만들어집니다. 이 객체를 사용하면 서버에 대응하는 PostgreSQL 커서가 만들어집니다. DBAPI 확장 메서드([`copy()`](#psycopg.Cursor.copy "psycopg.Cursor.copy")나 [`stream()`](#psycopg.Cursor.stream "psycopg.Cursor.stream") 등)는 이 객체에 구현되어 있지 않습니다. 대신 일반 [`Cursor`](#psycopg.Cursor "psycopg.Cursor")를 사용하세요.

  대부분의 어트리뷰트와 메서드는 [`Cursor`](#psycopg.Cursor "psycopg.Cursor")에서와 정확히 같게 동작합니다. 차이점은 다음과 같습니다.

  **name: str**
    커서의 이름.

  **scrollable: bool | None**
    커서를 스크롤할 수 있는지 여부.

    `None`이면 서버의 선택에 맡깁니다. 커서에서 [`scroll()`](#psycopg.ServerCursor.scroll "psycopg.ServerCursor.scroll")을 사용하려면 `True`를 사용하세요.

    더 보기

    `[NO] SCROLL`에 대한 설명은 PostgreSQL의 [DECLARE](https://www.postgresql.org/docs/current/sql-declare.html) 문 문서를 참고하세요.

  **withhold: bool**
    커서를 만든 트랜잭션이 커밋된 뒤에도 커서를 사용할 수 있는지 여부.

    더 보기

    `{WITH|WITHOUT} HOLD`에 대한 설명은 PostgreSQL의 [DECLARE](https://www.postgresql.org/docs/current/sql-declare.html) 문 문서를 참고하세요.

  **close()**
    현재 커서를 닫고 관련 자원을 해제합니다.

    경고

    서버 측 커서를 닫는 것은 클라이언트 측 커서를 닫는 것보다 중요합니다. 서버의 자원도 함께 해제되기 때문입니다. 닫지 않으면 세션이 끝날 때까지 자원(메모리, 잠금)이 할당된 채로 남을 수 있습니다. 다음 패턴은:

    ```python
    with conn.cursor():
        ...
    ```

    블록이 끝날 때 커서가 닫히므로 특히 유용합니다.

  **execute(**

    *query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *binary: bool | None = None*,

    ***kwargs: Any*,

  ) → Self
    데이터베이스에 쿼리를 실행할 커서를 엽니다.

    **매개변수:**
      - **query** ([`LiteralString`](../../python/library/typing.md#typing.LiteralString "(in Python v3.15)"), `bytes`, [`sql.SQL`](sql.md#psycopg.sql.SQL "psycopg.sql.SQL"), [`sql.Composed`](sql.md#psycopg.sql.Composed "psycopg.sql.Composed"),
        or [`Template`](../../python/library/string.templatelib.md#string.templatelib.Template "(in Python v3.15)")) – 실행할 쿼리.
      - **params** (*Sequence* *or* *Mapping*) – 쿼리에 전달할 매개변수(있는 경우). `query`가 `Template`이면 지정할 수 없습니다.
      - **binary** – 서버가 데이터를 바이너리 형식으로 반환할지(`True`) 텍스트 형식으로 반환할지(`False`) 지정합니다. 기본적으로(`None`) 커서의 [`format`](#psycopg.Cursor.format "psycopg.Cursor.format")이 요청한 대로 데이터를 반환합니다.

    주어진 `name`과 인수로 전달된 `query`로 서버 커서를 만듭니다.

    `DECLARE`를 사용하는 것이 적절하지 않다면(예를 들어 저장 프로시저를 호출해 커서가 반환되는 경우) `execute()`를 사용하지 않고 다른 방법으로 커서를 만든 뒤 `fetch*()` 메서드를 직접 사용할 수 있습니다. 예제는 [기존 커서 ‘훔치기’](../advanced/cursors.md#cursor-steal)을 참고하세요.

    `execute()`를 두 번 이상 사용하면 이전 커서가 닫히고 같은 이름의 새 커서가 열립니다.

  **executemany(*query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*, *params_seq: Iterable[[Params](abc.md#psycopg.abc.Params "psycopg.abc.Params")]*, *, *returning: bool = True*)**
    서버 측 커서에는 구현되지 않은 메서드입니다.

  **fetchone() → [Row](rows.md#psycopg.rows.Row "psycopg.rows.Row") | None**
    현재 결과 집합에서 다음 레코드를 반환합니다.

    결과 집합이 끝났으면 `None`을 반환합니다.

    **반환 형식:**
      Row | None, Row는 `row_factory`로 정의됩니다

  **fetchmany(*size: int = 0*) → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 다음 `size`개의 레코드를 반환합니다.

    `size`를 지정하지 않으면 기본값은 `self.arraysize`입니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

  **fetchall() → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 남은 모든 레코드를 반환합니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

    이 메서드들은 [FETCH](https://www.postgresql.org/docs/current/sql-fetch.html) SQL 문을 사용해 커서의 현재 위치에서 레코드 일부를 가져옵니다.

    참고

    다음과 같이 커서를 반복해 결과를 한 번에 하나씩 읽을 수도 있습니다:

    ```python
    for record in cur:
        ...
    ```

    이 경우 레코드를 서버에서 한 번에 하나씩 가져오는 것이 아니라, 서버 왕복 횟수를 줄이기 위해 [`itersize`](#psycopg.ServerCursor.itersize "psycopg.ServerCursor.itersize")개씩 묶어서 가져옵니다.

  **itersize: int**
    커서를 반복할 때 한 번에 가져올 레코드 수. 기본값은 100입니다.

  **scroll(*value: int*, *mode: str = 'relative'*)**
    mode에 따라 결과 집합 안에서 커서를 새 위치로 이동합니다.

    `mode`가 `'relative'`(기본값)이면 `value`는 결과 집합의 현재 위치에 대한 오프셋으로 취급됩니다. `'absolute'`로 설정하면 `value`는 절대적인 대상 위치를 나타냅니다.

    스크롤 작업이 결과 집합을 벗어나게 되면 `IndexError`가 발생합니다. 이 경우 위치는 바뀌지 않습니다.

    이 메서드는 [MOVE](https://www.postgresql.org/docs/current/sql-fetch.html) SQL 문을 사용해 서버 측 커서의 현재 위치를 이동하며, 이후의 `fetch*()` 작업에 영향을 줍니다. 뒤로 스크롤해야 한다면 `scrollable=True`를 사용해 [`cursor()`](connections.md#psycopg.Connection.cursor "psycopg.Connection.cursor")를 호출하는 것이 좋습니다.

    PostgreSQL은 커서가 범위를 벗어났을 때 이를 보고하는 신뢰할 수 있는 방법을 제공하지 않으므로, 이 메서드는 그런 일이 일어나도 `IndexError`를 발생시키지 않고 커서 경계에서 멈출 수 있다는 점에 유의하세요.

## `RawCursor`와 `RawServerCursor` 클래스

더 보기

자세한 내용은 [원시 쿼리 커서](../advanced/cursors.md#raw-query-cursors)를 참고하세요.

**class psycopg.RawCursor(*connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*, *, *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*)**
  이 [`Cursor`](#psycopg.Cursor "psycopg.Cursor") 서브클래스는 부모 클래스와 인터페이스가 같지만, Python 형식(`%s`)이 아니라 PostgreSQL 형식(`$1`, `$2` 등)의 플레이스홀더를 지원합니다. 위치 매개변수만 지원됩니다.

  버전 3.2에 추가.

**class psycopg.RawServerCursor(**

  *connection: [Connection](connections.md#psycopg.Connection "psycopg.Connection")[Any]*,

  *name: str*,

  ***,

  *row_factory: [RowFactory](rows.md#psycopg.rows.RowFactory "psycopg.rows.RowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *scrollable: bool | None = None*,

  *withhold: bool = False*,

)
  이 [`ServerCursor`](#psycopg.ServerCursor "psycopg.ServerCursor") 서브클래스는 부모 클래스와 인터페이스가 같지만, Python 형식(`%s`)이 아니라 PostgreSQL 형식(`$1`, `$2` 등)의 플레이스홀더를 지원합니다. 위치 매개변수만 지원됩니다.

  버전 3.2에 추가.

## 비동기 커서 클래스

모든 [`Cursor`](#psycopg.Cursor "psycopg.Cursor") 클래스에는 `async` 인터페이스로 같은 의미 체계를 제공하는 `Async` 버전이 있습니다. 주 인터페이스는 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor")에 설명되어 있습니다.

**class psycopg.AsyncCursor(*connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*, *, *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*)**
  이 클래스는 DBAPI에서 영감을 받은 인터페이스를 구현하며, 모든 블로킹 메서드가 코루틴으로 구현되어 있습니다. 달리 명시하지 않는 한 논블로킹 메서드는 [`Cursor`](#psycopg.Cursor "psycopg.Cursor") 클래스와 공유됩니다.

  다음 메서드는 대응하는 `Cursor` 메서드와 동작이 같지만 `await` 키워드를 사용해 호출해야 합니다.

  **connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")**

  **async close()**
    현재 커서를 닫고 관련 자원을 해제합니다.

    참고

    다음을 사용하면:

    ```python
    async with conn.cursor():
        ...
    ```

    블록을 빠져나올 때 커서가 자동으로 닫힙니다.

  **async execute(**

    *query: [QueryNoTemplate](abc.md#psycopg.abc.QueryNoTemplate "psycopg.abc.QueryNoTemplate")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool | None = None*,

  ) → Self

  **async execute(**

    *query: Template*,

    ***,

    *prepare: bool | None = None*,

    *binary: bool | None = None*,

  ) → Self
    데이터베이스에 쿼리나 명령을 실행합니다.

  **async executemany(*query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*, *params_seq: Iterable[[Params](abc.md#psycopg.abc.Params "psycopg.abc.Params")]*, *, *returning: bool = False*)**
    입력 데이터의 시퀀스로 같은 명령을 실행합니다.

  **copy(**

    *statement: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *writer: [AsyncWriter](copy.md#psycopg.copy.AsyncWriter "psycopg._copy_async.AsyncWriter") | None = None*,

  ) → AsyncIterator[[AsyncCopy](copy.md#psycopg.AsyncCopy "psycopg.AsyncCopy")]
    `COPY` 작업을 시작하고 이를 관리할 객체를 반환합니다.

    참고

    이 메서드는 다음과 같이 호출해야 합니다:

    ```python
    async with cursor.copy() as copy:
        ...
    ```

  **async stream(**

    *query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *binary: bool | None = None*,

    *size: int = 1*,

  ) → AsyncIterator[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]
    데이터베이스의 결과를 행 단위로 반복합니다.

    **매개변수:**
      **size** – 1보다 크면 서버에서 이 크기의 청크로 결과를 가져옵니다(하지만 여전히 행 단위로 반환합니다). libpq 버전 17부터만 사용할 수 있습니다.

    참고

    이 메서드는 다음과 같이 호출해야 합니다:

    ```python
    async for record in cursor.stream(query):
        ...
    ```

  **async fetchone() → [Row](rows.md#psycopg.rows.Row "psycopg.rows.Row") | None**
    현재 결과 집합에서 다음 레코드를 반환합니다.

    결과 집합이 끝났으면 `None`을 반환합니다.

    **반환 형식:**
      Row | None, Row는 `row_factory`로 정의됩니다

  **async fetchmany(*size: int = 0*) → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 다음 `size`개의 레코드를 반환합니다.

    `size`를 지정하지 않으면 기본값은 `self.arraysize`입니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

  **async fetchall() → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 남은 모든 레코드를 반환합니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

  **async results() → AsyncIterator[Self]**
    커서가 받은 여러 레코드 집합을 반복합니다.

    여러 레코드 집합은 [`executemany()`](#psycopg.AsyncCursor.executemany "psycopg.AsyncCursor.executemany")를 `returning=True`와 함께 사용하거나, 명령에 쿼리가 둘 이상 있는 [`execute()`](#psycopg.AsyncCursor.execute "psycopg.AsyncCursor.execute")를 사용한 뒤에 받게 됩니다.

  **async set_result(*index: int*) → Self**
    특정 결과 집합으로 이동합니다.

    **매개변수:**
      **index** – 이동할 결과의 인덱스

    [`executemany()`](#psycopg.AsyncCursor.executemany "psycopg.AsyncCursor.executemany")를 호출하거나 둘 이상의 쿼리로 [`execute()`](#psycopg.AsyncCursor.execute "psycopg.AsyncCursor.execute")를 호출한 뒤에는 둘 이상의 결과를 사용할 수 있습니다.

    `index`는 0부터 시작하며, 리스트의 항목을 인덱싱할 때처럼 끝에서부터 세는 음수 값을 지원합니다.

    이 함수는 self를 반환하므로 결과에 가져오기 연산을 이어 붙일 수 있습니다. 자세한 내용은 [`results()`](#psycopg.AsyncCursor.results "psycopg.AsyncCursor.results")를 참고하세요.

  **async scroll(*value: int*, *mode: str = 'relative'*)**
    mode에 따라 결과 집합 안에서 커서를 새 위치로 이동합니다.

    `mode`가 `'relative'`(기본값)이면 `value`는 결과 집합의 현재 위치에 대한 오프셋으로 취급됩니다. `'absolute'`로 설정하면 `value`는 절대적인 대상 위치를 나타냅니다.

    스크롤 작업이 결과 집합을 벗어나게 되면 `IndexError`가 발생합니다. 이 경우 위치는 바뀌지 않습니다.

  참고

  다음을 사용해:

  ```python
  async for record in cursor:
      ...
  ```

  비동기 커서의 결과를 반복할 수도 있습니다.

**class psycopg.AsyncClientCursor(**

  *connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*,

  ***,

  *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

)
  이 클래스는 [`ClientCursor`](#psycopg.ClientCursor "psycopg.ClientCursor")의 `async` 버전입니다. 동기 버전과의 차이는 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor")에 설명된 것과 같습니다.

  버전 3.1에 추가.

**class psycopg.AsyncServerCursor(**

  *connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*,

  *name: str*,

  ***,

  *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *scrollable: bool | None = None*,

  *withhold: bool = False*,

)
  이 클래스는 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor")처럼 DBAPI에서 영감을 받은 인터페이스를 구현하지만, [`ServerCursor`](#psycopg.ServerCursor "psycopg.ServerCursor") 클래스처럼 서버 측 커서를 감쌉니다. [`AsyncConnection.cursor()`](connections.md#psycopg.AsyncConnection.cursor "psycopg.AsyncConnection.cursor")에 `name` 매개변수를 지정하면 만들어집니다.

  다음은 대응하는 [`ServerCursor`](#psycopg.ServerCursor "psycopg.ServerCursor")의 메서드와 의미는 같지만 다른(비동기) 인터페이스를 제공하는 메서드입니다.

  **async close()**
    현재 커서를 닫고 관련 자원을 해제합니다.

    참고

    다음과 같이 커서를 자동으로 닫을 수 있습니다:

    ```python
    async with conn.cursor("name") as cursor:
        ...
    ```

  **async execute(**

    *query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*,

    *params: [Params](abc.md#psycopg.abc.Params "psycopg.abc.Params") | None = None*,

    ***,

    *binary: bool | None = None*,

    ***kwargs: Any*,

  ) → Self
    데이터베이스에 쿼리를 실행할 커서를 엽니다.

  **async executemany(*query: [Query](abc.md#psycopg.abc.Query "psycopg.abc.Query")*, *params_seq: Iterable[[Params](abc.md#psycopg.abc.Params "psycopg.abc.Params")]*, *, *returning: bool = True*)**
    서버 측 커서에는 구현되지 않은 메서드입니다.

  **async fetchone() → [Row](rows.md#psycopg.rows.Row "psycopg.rows.Row") | None**
    현재 결과 집합에서 다음 레코드를 반환합니다.

    결과 집합이 끝났으면 `None`을 반환합니다.

    **반환 형식:**
      Row | None, Row는 `row_factory`로 정의됩니다

  **async fetchmany(*size: int = 0*) → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 다음 `size`개의 레코드를 반환합니다.

    `size`를 지정하지 않으면 기본값은 `self.arraysize`입니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

  **async fetchall() → list[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")]**
    현재 결과 집합에서 남은 모든 레코드를 반환합니다.

    **반환 형식:**
      Sequence[Row], Row는 `row_factory`로 정의됩니다

    참고

    다음과 같이 커서를 반복할 수도 있습니다:

    ```python
    async for record in cur:
        ...
    ```

  **async scroll(*value: int*, *mode: str = 'relative'*)**
    mode에 따라 결과 집합 안에서 커서를 새 위치로 이동합니다.

    `mode`가 `'relative'`(기본값)이면 `value`는 결과 집합의 현재 위치에 대한 오프셋으로 취급됩니다. `'absolute'`로 설정하면 `value`는 절대적인 대상 위치를 나타냅니다.

    스크롤 작업이 결과 집합을 벗어나게 되면 `IndexError`가 발생합니다. 이 경우 위치는 바뀌지 않습니다.

**class psycopg.AsyncRawCursor(*connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*, *, *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*)**
  이 클래스는 [`RawCursor`](#psycopg.RawCursor "psycopg.RawCursor")의 `async` 버전입니다. 동기 버전과의 차이는 [`AsyncCursor`](#psycopg.AsyncCursor "psycopg.AsyncCursor")에 설명된 것과 같습니다.

  버전 3.2에 추가.

**class psycopg.AsyncRawServerCursor(**

  *connection: [AsyncConnection](connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")[Any]*,

  *name: str*,

  ***,

  *row_factory: [AsyncRowFactory](rows.md#psycopg.rows.AsyncRowFactory "psycopg.rows.AsyncRowFactory")[[Row](rows.md#psycopg.rows.Row "psycopg.rows.Row")] | None = None*,

  *scrollable: bool | None = None*,

  *withhold: bool = False*,

)
  이 클래스는 [`RawServerCursor`](#psycopg.RawServerCursor "psycopg.RawServerCursor")의 `async` 버전입니다. 동기 버전과의 차이는 [`AsyncServerCursor`](#psycopg.AsyncServerCursor "psycopg.AsyncServerCursor")에 설명된 것과 같습니다.

  버전 3.2에 추가.
