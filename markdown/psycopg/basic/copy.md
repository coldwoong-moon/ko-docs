<!-- 원문: https://www.psycopg.org/psycopg3/docs/basic/copy.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# COPY TO와 COPY FROM 사용하기

Psycopg를 사용하면 [PostgreSQL COPY 프로토콜](https://www.postgresql.org/docs/current/sql-copy.html)로 작업할 수 있습니다. `COPY`는 데이터를 데이터베이스에 적재하는(그리고 SQL을 창의적으로 활용하면 수정도 하는) 가장 효율적인 방법 중 하나입니다.

복사는 [`Cursor.copy()`](../api/cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy") 메서드로 지원됩니다. 이 메서드에 `COPY ... FROM STDIN` 또는 `COPY ... TO STDOUT` 형태의 쿼리를 전달하고, 결과로 나온 [`Copy`](../api/copy.md#psycopg.Copy "psycopg.Copy") 객체를 `with` 블록에서 관리합니다.

```python
with cursor.copy("COPY table_name (col1, col2) FROM STDIN") as copy:
    # pass data to the 'copy' object using write()/write_row()
```

[`psycopg.sql`](../api/sql.md#module-psycopg.sql "psycopg.sql") 모듈의 객체를 사용해 COPY 문을 동적으로 조립할 수 있습니다.

```python
with cursor.copy(
    sql.SQL("COPY {} TO STDOUT").format(sql.Identifier("table_name"))
) as copy:
    # read data from the 'copy' object using read()/read_row()
```

버전 3.1에서 변경: [`execute()`](../api/cursors.md#psycopg.Cursor.execute "psycopg.Cursor.execute")에서처럼 `copy()`에 매개변수를 전달할 수도 있습니다.

```python
with cur.copy("COPY (SELECT * FROM table_name LIMIT %s) TO STDOUT", (3,)) as copy:
    # expect no more than three records
```

연결은 일반적인 트랜잭션 동작을 따릅니다. 따라서 연결이 autocommit 상태가 아니라면 COPY 작업이 끝난 뒤에도 대기 중인 변경 사항을 커밋해야 하며, 여전히 롤백할 수도 있습니다. 자세한 내용은 [트랜잭션 관리](transactions.md#transactions)를 참고하세요.

## 행 단위로 데이터 쓰기

복사 작업을 사용하면 임의의 Python 이터러블(튜플의 리스트나 시퀀스의 이터러블)에서 데이터베이스로 데이터를 적재할 수 있습니다. Python 값은 일반 쿼리에서와 같은 방식으로 변환됩니다. 이 작업을 수행하려면 [`Cursor.copy()`](../api/cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")에 `COPY ... FROM STDIN`을 사용하고, `with` 블록에서 결과 객체의 [`write_row()`](../api/copy.md#psycopg.Copy.write_row "psycopg.Copy.write_row")를 사용합니다. 블록을 빠져나올 때 작업이 완료됩니다.

```python
records = [(10, 20, "hello"), (40, None, "world")]

with cursor.copy("COPY sample (col1, col2, col3) FROM STDIN") as copy:
    for record in records:
        copy.write_row(record)
```

블록 안에서 예외가 발생하면 작업이 중단되고 그때까지 삽입된 레코드는 버려집니다.

`Copy`에서 행 단위로 읽거나 쓰려면 `FORMAT CSV`, `DELIMITER`, `NULL` 같은 `COPY` 옵션을 지정하면 안 됩니다. 이런 세부 사항은 그냥 놔두세요. 고맙습니다 :)

## 행 단위로 데이터 읽기

반대로 [`rows()`](../api/copy.md#psycopg.Copy.rows "psycopg.Copy.rows")를 반복해 `COPY ... TO STDOUT` 작업에서 행을 읽을 수도 있습니다. 하지만 평소에 하고 싶은 일은 아닐 것입니다. 보통은 일반적인 쿼리 과정이 더 사용하기 쉽습니다.

현재 PostgreSQL은 `COPY TO`에서 완전한 타입 정보를 제공하지 않으므로, 반환되는 행에는 형식에 따라 문자열이나 바이트로 된 파싱되지 않은 데이터가 들어 있습니다.

```python
with cur.copy("COPY (VALUES (10::int, current_date)) TO STDOUT") as copy:
    for row in copy.rows():
        print(row)  # return unparsed data: ('10', '2046-12-24')
```

읽기 전에 [`set_types()`](../api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용하면 결과를 개선할 수 있지만, 타입을 직접 지정해야 합니다.

```python
with cur.copy("COPY (VALUES (10::int, current_date)) TO STDOUT") as copy:
    copy.set_types(["int4", "date"])
    for row in copy.rows():
        print(row)  # (10, datetime.date(2046, 12, 24))
```

## 블록 단위로 복사하기

데이터가 이미 복사에 알맞은 형식으로 되어 있다면(예를 들어 이전 `COPY TO` 작업의 결과 파일에서 온 경우) 대신 [`Copy.write()`](../api/copy.md#psycopg.Copy.write "psycopg.Copy.write")를 사용해 데이터베이스에 적재할 수 있습니다.

```python
with open("data", "r") as f:
    with cursor.copy("COPY data FROM STDIN") as copy:
        while data := f.read(BLOCK_SIZE):
            copy.write(data)
```

이 경우 입력 데이터가 `copy()`의 작업이 기대하는 것과 호환되기만 하면 어떤 `COPY` 옵션과 형식이든 사용할 수 있습니다. 복사가 `FORMAT TEXT`라면 데이터를 `str`로 전달할 수 있고, `bytes`로 전달하면 `FORMAT TEXT`와 `FORMAT BINARY` 모두에서 동작합니다.

`COPY` 형식의 데이터를 생성하려면 `COPY ... TO STDOUT` 문을 사용하고 결과로 나온 [`Copy`](../api/copy.md#psycopg.Copy "psycopg.Copy") 객체를 반복하면 됩니다. 그러면 `bytes` 객체의 스트림이 생성됩니다.

```python
with open("data.out", "wb") as f:
    with cursor.copy("COPY table_name TO STDOUT") as copy:
        for data in copy:
            f.write(data)
```

## 바이너리 복사

`COPY` 문에 `FORMAT BINARY`를 지정하면 바이너리 복사가 지원됩니다. [`write_row()`](../api/copy.md#psycopg.Copy.write_row "psycopg.Copy.write_row")를 사용해 바이너리 데이터를 가져오려면 데이터베이스에 전달하는 모든 타입에 바이너리 덤퍼가 등록되어 있어야 합니다. [`write()`](../api/copy.md#psycopg.Copy.write "psycopg.Copy.write")를 사용해 [블록 단위로](#copy-block) 데이터를 복사한다면 필요하지 않습니다.

경고

PostgreSQL은 바이너리 모드로 데이터를 로드할 때 특히 까다로우며 **캐스트 규칙을 전혀 적용하지 않습니다**. 예를 들어 `integer` 열에 값 100을 전달하면 **실패합니다**. Psycopg는 이를 `smallint` 값으로 전달하고, 서버는 크기가 기대한 것과 맞지 않아 거부하기 때문입니다.

`Copy` 객체의 [`set_types()`](../api/copy.md#psycopg.Copy.set_types "psycopg.Copy.set_types") 메서드를 사용하고 로드할 타입을 신중하게 지정해 이 문제를 우회할 수 있습니다.

더 보기

바이너리 쿼리에 대한 자세한 정보는 [바이너리 매개변수와 결과](params.md#binary-data)를 참고하세요.

## 비동기 복사 지원

비동기 작업은 [`AsyncConnection`](../api/connections.md#psycopg.AsyncConnection "psycopg.AsyncConnection")에서 얻은 객체를 사용해 위와 같은 패턴으로 지원됩니다. 예를 들어 `f`가 `COPY` 데이터를 반환하는 비동기 `read()` 메서드를 지원하는 객체라면, 완전한 비동기 복사 작업은 다음과 같을 수 있습니다.

```python
async with cursor.copy("COPY data FROM STDIN") as copy:
    while data := await f.read():
        await copy.write(data)
```

[`AsyncCopy`](../api/copy.md#psycopg.AsyncCopy "psycopg.AsyncCopy") 객체 문서에 비동기 메서드의 시그니처와 동기 버전인 [`Copy`](../api/copy.md#psycopg.Copy "psycopg.Copy")와의 차이가 설명되어 있습니다.

더 보기

비동기 객체 사용에 대한 자세한 정보는 [비동기 작업](../advanced/async.md#async)를 참고하세요.

## 예제: 서버 간 테이블 복사

테이블이나 테이블의 일부를 서버 간에 복사하려면 서로 다른 두 연결에서 COPY 작업 두 개를 사용해, 첫 번째에서 읽고 두 번째에 쓰면 됩니다.

```python
with psycopg.connect(dsn_src) as conn1, psycopg.connect(dsn_tgt) as conn2:
    with conn1.cursor().copy("COPY src TO STDOUT (FORMAT BINARY)") as copy1:
        with conn2.cursor().copy("COPY tgt FROM STDIN (FORMAT BINARY)") as copy2:
            for data in copy1:
                copy2.write(data)
```

`FORMAT BINARY`를 사용하면 보통 성능이 좋아지지만, 원본과 대상 스키마가 *완전히 동일*할 때만 동작합니다. 테이블이 *호환되기만* 한다면(예를 들어 `integer` 필드를 `bigint` 대상 필드로 복사하는 경우) `BINARY` 옵션을 빼고 텍스트 기반 복사를 수행해야 합니다. 자세한 내용은 [바이너리 복사](#copy-binary)를 참고하세요.

같은 패턴을 [비동기 객체](../advanced/async.md#async)를 사용하도록 바꾸어 [비동기 복사](#copy-async)를 수행할 수 있습니다.
