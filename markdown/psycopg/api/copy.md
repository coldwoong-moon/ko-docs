<!-- 원문: https://www.psycopg.org/psycopg3/docs/api/copy.html | Psycopg 3.3.11 | 라이선스: LGPL-3.0 | 번역 상태: 완료 -->

# COPY 관련 객체

주요 객체([`Copy`](#psycopg.Copy "psycopg.Copy"), [`AsyncCopy`](#psycopg.AsyncCopy "psycopg.AsyncCopy"))는 COPY 작업 중에 데이터를 교환하는 주 인터페이스를 제공합니다. 이 객체들은 보통 [`Cursor.copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")와 [`AsyncCursor.copy()`](cursors.md#psycopg.AsyncCursor.copy "psycopg.AsyncCursor.copy") 메서드로 얻지만, 직접 만들 수도 있습니다. 예를 들어 데이터베이스가 아닌 대상에 쓰기 위해서입니다(예: [`FileWriter`](#psycopg.copy.FileWriter "psycopg.copy.FileWriter") 사용).

자세한 내용은 [COPY TO와 COPY FROM 사용하기](../basic/copy.md#copy)를 참고하세요.

## 주요 Copy 객체

**class psycopg.Copy**
  비동기 `COPY` 작업을 관리합니다.

  **매개변수:**
    - **cursor** – 작업이 수행되는 커서.
    - **binary** – `True`이면 바이너리 형식으로 씁니다.
    - **writer** – 대상에 쓰는 데 사용할 객체. 지정하지 않으면 `cursor`의 연결에 씁니다.

  커서가 `COPY` 작업을 실행했다면 작업 결과가 형식도 설명하므로 `binary`를 선택할 필요가 없습니다. 이 매개변수는 `writer=` [`FileWriter`](#psycopg.copy.FileWriter "psycopg.copy.FileWriter")를 사용할 때처럼 `Copy` 객체를 직접 만들고 커서에서 아무 작업도 수행하지 않을 때 유용합니다.

  이 객체는 보통 `with` [`Cursor.copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy")가 반환합니다.

  **write_row(*row: Sequence[Any]*)**
    `COPY FROM` 작업 뒤에 테이블에 레코드를 씁니다.

    튜플의 데이터는 커서에 설정된 대로 변환됩니다. 자세한 내용은 [데이터 변환 설정](../advanced/adapt.md#adaptation)을 참고하세요.

  **write(*buffer: [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | str*)**
    `COPY FROM` 작업 뒤에 테이블에 데이터 블록을 씁니다.

    `COPY`가 바이너리 형식이면 `buffer`는 `bytes`여야 합니다. 텍스트 모드에서는 `bytes`나 `str`일 수 있습니다.

  **read() → [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")**
    `COPY TO` 작업 뒤에 파싱되지 않은 행을 읽습니다.

    데이터가 끝나면 빈 문자열을 반환합니다.

    `read()`를 사용하는 대신 `for row in copy: ...`를 사용해 `Copy` 객체를 반복하며 데이터를 행 단위로 읽을 수 있습니다.

  **rows() → Iterator[tuple[Any, ...]]**
    `COPY TO` 작업의 결과를 레코드 단위로 반복합니다.

    [`set_types()`](#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용해 데이터 타입을 지정하지 않으면, 반환되는 레코드는 파싱되지 않은 문자열이나 바이트의 튜플입니다.

    [`read_row()`](#psycopg.Copy.read_row "psycopg.Copy.read_row")가 `None`을 반환할 때까지 반복하는 것과 같습니다.

  **read_row() → tuple[Any, ...] | None**
    `COPY TO` 작업 뒤에 테이블에서 파싱된 데이터 행을 읽습니다.

    데이터가 끝나면 `None`을 반환합니다.

    [`set_types()`](#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용해 데이터 타입을 지정하지 않으면, 반환되는 레코드는 파싱되지 않은 문자열이나 바이트의 튜플입니다.

  **set_types(*types: Sequence[int | str]*)**
    COPY 작업에서 예상되는 타입을 설정합니다.

    타입은 oid나 PostgreSQL 타입 이름(예: `int4`, `timestamptz[]`)의 시퀀스로 지정해야 합니다.

    이 작업은 COPY 작업이 시작될 때 PostgreSQL이 반환하는 메타데이터가 부족한 문제를 해결합니다.

    - `COPY TO`에서 `set_types()`를 사용하면 작업이 반환하는 타입을 지정할 수 있습니다. `set_types()`를 사용하지 않으면 데이터는 Python 객체 대신 파싱되지 않은 문자열이나 바이트로 반환됩니다.
    - `COPY FROM`에서 `set_types()`를 사용하면 데이터베이스가 기대하는 타입을 선택할 수 있습니다. PostgreSQL이 캐스트 규칙을 적용하지 않으므로 바이너리 복사에서 특히 유용합니다.

**class psycopg.AsyncCopy**
  비동기 `COPY` 작업을 관리합니다.

  **매개변수:**
    - **cursor** – 작업이 수행되는 커서.
    - **binary** – `True`이면 바이너리 형식으로 씁니다.
    - **writer** – 대상에 쓰는 데 사용할 객체. 지정하지 않으면 `cursor`의 연결에 씁니다.

  커서가 `COPY` 작업을 실행했다면 작업 결과가 형식도 설명하므로 `binary`를 선택할 필요가 없습니다. 이 매개변수는 `writer=` [`FileWriter`](#psycopg.copy.FileWriter "psycopg.copy.FileWriter")를 사용할 때처럼 `Copy` 객체를 직접 만들고 커서에서 아무 작업도 수행하지 않을 때 유용합니다.

  이 객체는 보통 `async with` [`AsyncCursor.copy()`](cursors.md#psycopg.AsyncCursor.copy "psycopg.AsyncCursor.copy")가 반환합니다. 메서드는 [`Copy`](#psycopg.Copy "psycopg.Copy") 객체의 메서드와 비슷하지만 [`asyncio`](../../python/library/asyncio.md#module-asyncio "(in Python v3.15)") 인터페이스(`await`, `async for`, `async with`)를 제공합니다.

  **async write_row(*row: Sequence[Any]*)**
    `COPY FROM` 작업 뒤에 테이블에 레코드를 씁니다.

  **async write(*buffer: [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer") | str*)**
    `COPY FROM` 작업 뒤에 테이블에 데이터 블록을 씁니다.

    `COPY`가 바이너리 형식이면 `buffer`는 `bytes`여야 합니다. 텍스트 모드에서는 `bytes`나 `str`일 수 있습니다.

  **async read() → [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")**
    `COPY TO` 작업 뒤에 파싱되지 않은 행을 읽습니다.

    데이터가 끝나면 빈 문자열을 반환합니다.

    `read()`를 사용하는 대신 `async for row in copy: ...`를 사용해 `AsyncCopy` 객체를 반복하며 데이터를 행 단위로 읽을 수 있습니다.

  **async rows() → AsyncIterator[tuple[Any, ...]]**
    `COPY TO` 작업의 결과를 레코드 단위로 반복합니다.

    [`set_types()`](#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용해 데이터 타입을 지정하지 않으면, 반환되는 레코드는 파싱되지 않은 문자열이나 바이트의 튜플입니다.

    `async for record in copy.rows():` …와 같이 사용합니다.

  **async read_row() → tuple[Any, ...] | None**
    `COPY TO` 작업 뒤에 테이블에서 파싱된 데이터 행을 읽습니다.

    데이터가 끝나면 `None`을 반환합니다.

    [`set_types()`](#psycopg.Copy.set_types "psycopg.Copy.set_types")를 사용해 데이터 타입을 지정하지 않으면, 반환되는 레코드는 파싱되지 않은 문자열이나 바이트의 튜플입니다.

## Writer 객체

버전 3.1에 추가.

Copy writer는 COPY 형식의 데이터를 어디에 쓸지 지정하는 도우미 객체입니다. 기본적으로 데이터는 ([`LibpqWriter`](#psycopg.copy.LibpqWriter "psycopg.copy.LibpqWriter")를 사용해) 데이터베이스에 기록됩니다. [`FileWriter`](#psycopg.copy.FileWriter "psycopg.copy.FileWriter")를 사용해 오프라인용으로 copy 데이터를 쓰거나, [`Writer`](#psycopg.copy.Writer "psycopg.copy.Writer")나 [`AsyncWriter`](#psycopg.copy.AsyncWriter "psycopg.copy.AsyncWriter") 서브클래스를 직접 구현해 쓰기를 더 세밀하게 사용자 지정할 수 있습니다.

Writer 인스턴스는 커서의 [`copy()`](cursors.md#psycopg.Cursor.copy "psycopg.Cursor.copy") 메서드나 [`Copy`](#psycopg.Copy "psycopg.Copy") 생성자에 `writer` 인수로 전달해 사용할 수 있습니다.

**class psycopg.copy.Writer**
  copy 데이터를 어딘가에 쓰는 클래스(비동기 연결용).

  이 클래스는 추상 기본 클래스입니다. 서브클래스는 [`write()`](#psycopg.copy.Writer.write "psycopg.copy.Writer.write") 메서드를 구현해야 합니다.

  **abstractmethod write(*data: [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*)**
    대상에 데이터를 씁니다.

  **finish(*exc: [BaseException](../../python/builtins/exceptions.md#BaseException "(in Python v3.15)") | None = None*)**
    쓰기 작업이 끝날 때 호출됩니다.

    작업이 오류로 끝났다면 오류가 `exc`로 전달됩니다.

**class psycopg.copy.LibpqWriter(*cursor: [Cursor](cursors.md#psycopg.Cursor "psycopg.Cursor")[Any]*, *, *flush_threshold: int = 1048576*)**
  copy 데이터를 Postgres 데이터베이스에 쓰는 [`Writer`](#psycopg.copy.Writer "psycopg.copy.Writer").

  **매개변수:**
    - **cursor** – copy 작업이 수행되는 커서.
    - **flush_threshold** – 서버로 플러시되기를 기다리기 전에 libpq로 보낼 바이트 수. 값을 낮추면 서버가 데이터를 소비하는 속도가 생성 속도보다 느릴 때 사용되는 메모리가 제한됩니다. 0이면 모든 데이터 블록이 플러시되기를 기다립니다.

  아무것도 지정하지 않으면 기본으로 사용되는 writer입니다.

  버전 3.3.7에서 변경: `flush_threshold` 매개변수를 추가했습니다.

**class psycopg.copy.FileWriter(*file: [IO](../../python/library/typing.md#typing.IO "(in Python v3.15)")[bytes]*)**
  copy 데이터를 파일류 객체에 쓰는 [`Writer`](#psycopg.copy.Writer "psycopg.copy.Writer").

  **매개변수:**
    **file** – copy 데이터를 쓸 파일. 바이너리 모드로 쓰기 위해 열려 있어야 합니다.

  이 writer는 데이터베이스에서 `COPY` 작업을 실행하지 않고 사용해야 합니다. 예를 들어 `records`가 (나중에 가져오기 위해) COPY 형식으로 파일에 저장할 데이터가 담긴 튜플의 리스트라면 다음과 같이 사용할 수 있습니다.

  ```python
  with open("target-file.pgcopy", "wb") as f:
      with Copy(cur, writer=FileWriter(f)) as copy:
          for record in records:
              copy.write_row(record)
  ```

**class psycopg.copy.AsyncWriter**
  copy 데이터를 어딘가에 쓰는 클래스(비동기 연결용).

  이 클래스의 메서드는 [`Writer`](#psycopg.copy.Writer "psycopg.copy.Writer")의 메서드와 의미가 같지만 비동기 인터페이스를 제공합니다.

  **abstractmethod async write(*data: [Buffer](abc.md#psycopg.abc.Buffer "psycopg.abc.Buffer")*)**
    대상에 데이터를 씁니다.

  **async finish(*exc: [BaseException](../../python/builtins/exceptions.md#BaseException "(in Python v3.15)") | None = None*)**
    쓰기 작업이 끝날 때 호출됩니다.

    작업이 오류로 끝났다면 오류가 `exc`로 전달됩니다.

**class psycopg.copy.AsyncLibpqWriter(*cursor: [AsyncCursor](cursors.md#psycopg.AsyncCursor "psycopg.AsyncCursor")[Any]*, *, *flush_threshold: int = 1048576*)**
  copy 데이터를 Postgres 데이터베이스에 쓰는 [`AsyncWriter`](#psycopg.copy.AsyncWriter "psycopg.copy.AsyncWriter").

  **매개변수:**
    - **cursor** – copy 작업이 수행되는 커서.
    - **flush_threshold** – 서버로 플러시되기를 기다리기 전에 libpq로 보낼 바이트 수. 값을 낮추면 서버가 데이터를 소비하는 속도가 생성 속도보다 느릴 때 사용되는 메모리가 제한됩니다. 0이면 모든 데이터 블록이 플러시되기를 기다립니다.
