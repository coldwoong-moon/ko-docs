<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_sql

**DataFrame.to_sql(*name*, *con*, *, *schema=None*, *if_exists='fail'*, *index=True*, *index_label=None*, *chunksize=None*, *dtype=None*, *method=None*)**
  DataFrame에 저장된 레코드를 SQL 데이터베이스에 씁니다.

  SQLAlchemy [[1]](#r689dfd12abe5-1) 에서 지원하는 데이터베이스를 지원합니다. 테이블을 새로 만들거나, 기존 테이블에 추가하거나, 덮어쓸 수 있습니다.

  경고

  pandas 라이브러리는 to_sql 호출로 전달된 입력을 정제(sanitize)하지 않습니다. 인젝션을 제대로 막아 주는지는 사용하는 데이터베이스 드라이버의 문서를 참고하세요. 그렇지 않다면 to_sql 호출에서 임의의 명령을 실행할 때 보안 위험이 있음을 유의하세요.

  **매개변수:**
    **name : str**
      SQL 테이블의 이름입니다.

    **con : ADBC 연결, sqlalchemy.engine.(Engine 또는 Connection) 또는 sqlite3.Connection**
      ADBC는 가능한 경우 네이티브 타입을 지원하는 고성능 I/O를 제공합니다. SQLAlchemy를 사용하면 그 라이브러리가 지원하는 모든 DB를 사용할 수 있습니다. sqlite3.Connection 객체는 레거시로 지원합니다. SQLAlchemy 연결 객체의 엔진 해제와 연결 종료는 사용자의 책임입니다. [여기](https://docs.sqlalchemy.org/en/20/core/connections.html)를 참고하세요. 이미 트랜잭션 중인 sqlalchemy.engine.Connection을 전달하면 그 트랜잭션은 커밋되지 않습니다. sqlite3.Connection을 전달하면 레코드 삽입을 롤백할 수 없습니다.

    **schema : str, 선택 사항**
      스키마를 지정합니다(데이터베이스 종류가 지원하는 경우). None이면 기본 스키마를 사용합니다.

    **if_exists : {‘fail’, ‘replace’, ‘append’, ‘delete_rows’}, default ‘fail’**
      테이블이 이미 존재할 때의 동작입니다.

      - fail: ValueError를 발생시킵니다.
      - replace: 새 값을 삽입하기 전에 테이블을 삭제합니다.
      - append: 기존 테이블에 새 값을 삽입합니다.
      - delete_rows: 테이블이 존재하면 모든 레코드를 삭제하고 데이터를 삽입합니다.

    **index : bool, default True**
      DataFrame 인덱스를 열로 씁니다. 테이블의 열 이름으로 index_label을 사용합니다. 이 열에 대한 테이블 인덱스를 만듭니다.

    **index_label : str or sequence, default None**
      인덱스 열의 열 레이블입니다. None(기본값)이고 index가 True이면 인덱스 이름을 사용합니다. DataFrame이 MultiIndex를 사용하면 시퀀스를 지정해야 합니다.

    **chunksize : int, optional**
      데이터베이스 연결에 한 번에 쓸 각 배치의 행 수를 지정합니다. 기본적으로 모든 행을 한꺼번에 씁니다. method 키워드도 참고하세요.

    **dtype : dict or scalar, optional**
      열의 데이터 타입을 지정합니다. 딕셔너리를 사용하면 키는 열 이름이어야 하고, 값은 SQLAlchemy 타입이거나 sqlite3 레거시 모드의 경우 문자열이어야 합니다. 스칼라를 지정하면 모든 열에 적용됩니다.

    **method : {None, ‘multi’, callable}, optional**
      사용할 SQL 삽입 절을 제어합니다.

      - None : 표준 SQL `INSERT` 절을 사용합니다(행마다 하나씩).
      - ‘multi’: 하나의 `INSERT` 절에 여러 값을 전달합니다.
      - 시그니처가 `(pd_table, conn, keys, data_iter)`인 콜러블.

      자세한 내용과 콜러블 구현 예는 [삽입 메서드](../../user_guide/io.md#io-sql-method) 절에서 볼 수 있습니다.

  **반환값:**
    **None or int**
      to_sql의 영향을 받은 행의 수입니다. `method`에 전달된 콜러블이 행 수를 정수로 반환하지 않으면 None을 반환합니다.

      반환되는 영향받은 행의 수는 `sqlite3.Cursor` 또는 SQLAlchemy 연결 객체의 `rowcount` 어트리뷰트를 합한 값이며, [sqlite3](https://docs.python.org/3/library/sqlite3.html#sqlite3.Cursor.rowcount) 또는 [SQLAlchemy](https://docs.sqlalchemy.org/en/20/core/connections.html#sqlalchemy.engine.CursorResult.rowcount)에 명시된 대로 실제로 쓴 행의 정확한 수를 반영하지 않을 수 있습니다.

  **예외:**
    **ValueError**
      테이블이 이미 존재하고 if_exists가 ‘fail’(기본값)인 경우.

  더 보기

  **[`read_sql`](pandas.read_sql.md#pandas.read_sql "pandas.read_sql")**
    테이블에서 DataFrame을 읽습니다.

  비고

  시간대를 인식하는 datetime 열은 데이터베이스가 지원하면 SQLAlchemy의 `Timestamp with timezone` 타입으로 씁니다. 그렇지 않으면 datetime은 원래 시간대의 현지 시각을 나타내는, 시간대를 인식하지 않는 타임스탬프로 저장됩니다.

  모든 데이터 저장소가 `method="multi"`를 지원하는 것은 아닙니다. 예를 들어 Oracle은 다중 값 삽입을 지원하지 않습니다.

  SQL Server를 pyodbc 및 `fast_executemany=True`와 함께 사용하면 로컬 임시 테이블(이름이 `#`로 시작하는 테이블)에 쓸 때 datetime 정밀도가 손실될 수 있습니다. 이를 피하려면 연결 문자열에 `UseFMTONLY=Yes`를 추가하세요. 자세한 내용은 [날짜 시간 데이터 타입](../../user_guide/io.md#io-sql-datetime-data)를 참고하세요.

  참고 문헌

  [[1](#id1)]

  <https://docs.sqlalchemy.org>

  [2]

  <https://www.python.org/dev/peps/pep-0249/>

  예제

  메모리 내 SQLite 데이터베이스를 만듭니다.

  ```python
  >>> from sqlalchemy import create_engine
  >>> engine = create_engine('sqlite://', echo=False)
  ```

  행이 3개인 테이블을 처음부터 만듭니다.

  ```python
  >>> df = pd.DataFrame({'name' : ['User 1', 'User 2', 'User 3']})
  >>> df
       name
  0  User 1
  1  User 2
  2  User 3
  ```

  ```python
  >>> df.to_sql(name='users', con=engine)
  3
  >>> from sqlalchemy import text
  >>> with engine.connect() as conn:
  ...     conn.execute(text("SELECT * FROM users")).fetchall()
  [(0, 'User 1'), (1, 'User 2'), (2, 'User 3')]
  ```

  sqlalchemy.engine.Connection을 con에 전달할 수도 있습니다.

  ```python
  >>> with engine.begin() as connection:
  ...     df1 = pd.DataFrame({'name' : ['User 4', 'User 5']})
  ...     df1.to_sql(name='users', con=connection, if_exists='append')
  2
  ```

  이는 전체 작업에 같은 DBAPI 연결을 사용해야 하는 작업을 지원하기 위해 허용됩니다.

  ```python
  >>> df2 = pd.DataFrame({'name' : ['User 6', 'User 7']})
  >>> df2.to_sql(name='users', con=engine, if_exists='append')
  2
  >>> with engine.connect() as conn:
  ...     conn.execute(text("SELECT * FROM users")).fetchall()
  [(0, 'User 1'), (1, 'User 2'), (2, 'User 3'),
   (0, 'User 4'), (1, 'User 5'), (0, 'User 6'),
   (1, 'User 7')]
  ```

  테이블을 `df2`만으로 덮어씁니다.

  ```python
  >>> df2.to_sql(name='users', con=engine, if_exists='replace',
  ...            index_label='id')
  2
  >>> with engine.connect() as conn:
  ...     conn.execute(text("SELECT * FROM users")).fetchall()
  [(0, 'User 6'), (1, 'User 7')]
  ```

  `df3`로 새 레코드를 삽입하기 전에 모든 행을 삭제합니다.

  ```python
  >>> df3 = pd.DataFrame({"name": ['User 8', 'User 9']})
  >>> df3.to_sql(name='users', con=engine, if_exists='delete_rows',
  ...            index_label='id')
  2
  >>> with engine.connect() as conn:
  ...     conn.execute(text("SELECT * FROM users")).fetchall()
  [(0, 'User 8'), (1, 'User 9')]
  ```

  `method`를 사용해, PostgreSQL 데이터베이스의 테이블에서 기본 키 충돌이 있으면 아무 작업도 하지 않는 콜러블 삽입 메서드를 정의합니다.

  ```python
  >>> from sqlalchemy.dialects.postgresql import insert
  >>> def insert_on_conflict_nothing(table, conn, keys, data_iter):
  ...     # "a" is the primary key in "conflict_table"
  ...     data = [dict(zip(keys, row)) for row in data_iter]
  ...     stmt = insert(table.table).values(data).on_conflict_do_nothing(index_elements=["a"])
  ...     result = conn.execute(stmt)
  ...     return result.rowcount
  >>> df_conflict.to_sql(name="conflict_table", con=conn, if_exists="append",  # noqa: F821
  ...                    method=insert_on_conflict_nothing)
  0
  ```

  MySQL의 경우, 기본 키 충돌이 있으면 열 `b`와 `c`를 갱신하는 콜러블입니다.

  ```python
  >>> from sqlalchemy.dialects.mysql import insert   # noqa: F811
  >>> def insert_on_conflict_update(table, conn, keys, data_iter):
  ...     # update columns "b" and "c" on primary key conflict
  ...     data = [dict(zip(keys, row)) for row in data_iter]
  ...     stmt = (
  ...         insert(table.table)
  ...         .values(data)
  ...     )
  ...     stmt = stmt.on_duplicate_key_update(b=stmt.inserted.b, c=stmt.inserted.c)
  ...     result = conn.execute(stmt)
  ...     return result.rowcount
  >>> df_conflict.to_sql(name="conflict_table", con=conn, if_exists="append",  # noqa: F821
  ...                    method=insert_on_conflict_update)
  2
  ```

  dtype을 지정합니다(결측값이 있는 정수에 특히 유용합니다). pandas는 데이터를 부동소수점으로 저장할 수밖에 없지만 데이터베이스는 널 허용 정수를 지원한다는 점에 주목하세요. Python으로 데이터를 가져오면 정수 스칼라를 돌려받습니다.

  ```python
  >>> df = pd.DataFrame({"A": [1, None, 2]})
  >>> df
       A
  0  1.0
  1  NaN
  2  2.0
  ```

  ```python
  >>> from sqlalchemy.types import Integer
  >>> df.to_sql(name='integers', con=engine, index=False,
  ...           dtype={"A": Integer()})
  3
  ```

  ```python
  >>> with engine.connect() as conn:
  ...     conn.execute(text("SELECT * FROM integers")).fetchall()
  [(1,), (None,), (2,)]
  ```

  버전 2.2.0에 추가: 이제 pandas는 ADBC 드라이버를 통한 쓰기를 지원합니다.

  ```python
  >>> df = pd.DataFrame({'name' : ['User 10', 'User 11', 'User 12']})
  >>> df
        name
  0  User 10
  1  User 11
  2  User 12
  ```

  ```python
  >>> from adbc_driver_sqlite import dbapi
  >>> with dbapi.connect("sqlite://") as conn:
  ...     df.to_sql(name="users", con=conn)
  3
  ```
