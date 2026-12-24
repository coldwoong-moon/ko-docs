<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_sql

**pandas.read_sql(*sql*, *con*, *index_col=None*, *coerce_float=True*, *params=None*, *parse_dates=None*, *columns=None*, *chunksize=None*, *dtype_backend=<no_default>*, *dtype=None*)**
  SQL 쿼리나 데이터베이스 테이블을 DataFrame으로 읽습니다.

  이 함수는 (하위 호환성을 위해) `read_sql_table`과 `read_sql_query`를 감싸는 편의 래퍼입니다. 제공된 입력에 따라 해당하는 함수에 위임합니다. SQL 쿼리는 `read_sql_query`로, 데이터베이스 테이블 이름은 `read_sql_table`로 전달됩니다. 위임받는 함수에는 여기에 나열되지 않은, 해당 기능에 대한 더 구체적인 참고 사항이 있을 수 있습니다.

  **매개변수:**
    **sql : str 또는 SQLAlchemy Selectable (select 또는 text 객체)**
      실행할 SQL 쿼리 또는 테이블 이름입니다.

    **con : ADBC Connection, SQLAlchemy connectable, str 또는 sqlite3 연결**
      ADBC는 사용 가능한 경우 네이티브 타입을 지원하는 고성능 I/O를 제공합니다. SQLAlchemy를 사용하면 해당 라이브러리가 지원하는 모든 DB를 사용할 수 있습니다. DBAPI2 객체인 경우 sqlite3만 지원됩니다. ADBC 연결과 SQLAlchemy connectable의 엔진 폐기와 연결 종료는 사용자의 책임입니다. str 연결은 자동으로 닫힙니다. [여기](https://docs.sqlalchemy.org/en/20/core/connections.html)를 참고하세요.

      버전 2.2.0에 추가: ADBC 드라이버를 지원합니다.

    **index_col : str or list of str, optional, default: None**
      인덱스(MultiIndex)로 설정할 열입니다.

    **coerce_float : bool, default True**
      문자열도 숫자도 아닌 객체(예: decimal.Decimal)의 값을 부동소수점으로 변환하려고 시도하며, SQL 결과 집합에 유용합니다. 이 과정에서 정밀도가 손실될 수 있습니다. `2**53`보다 큰 정수 값의 `decimal.Decimal`은 `float64`로 정확히 표현할 수 없으므로, 긴 식별자가 경고 없이 반올림될 수 있습니다. 이러한 값을 `object`-dtype 열에 Python 객체로 그대로 두려면 `False`를 전달하세요.

    **params : list, tuple or dict, optional, default: None**
      execute 메서드에 전달할 매개변수의 리스트입니다. 매개변수를 전달하는 데 사용하는 구문은 데이터베이스 드라이버에 따라 다릅니다. PEP 249의 paramstyle에 설명된 다섯 가지 구문 스타일 중 어느 것이 지원되는지는 데이터베이스 드라이버 문서를 확인하세요. 예를 들어 psycopg2는 %(name)s를 사용하므로 params={‘name’ : ‘value’}를 사용합니다.

    **parse_dates : list or dict, default: None**
      - 날짜로 구문 분석할 열 이름의 리스트입니다.
      - `{column_name: format string}`의 dict입니다. 여기서 format string은 문자열 시간을 구문 분석하는 경우 strftime과 호환되는 형식이고, 정수 타임스탬프를 구문 분석하는 경우 (D, s, ns, ms, us) 중 하나입니다.
      - `{column_name: arg dict}`의 dict입니다. 여기서 arg dict는 [`pandas.to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")의 키워드 인수에 해당합니다. SQLite처럼 네이티브 Datetime을 지원하지 않는 데이터베이스에서 특히 유용합니다.

    **columns : list, default: None**
      SQL 테이블에서 선택할 열 이름의 리스트입니다(테이블을 읽을 때만 사용됩니다).

    **chunksize : int, default None**
      지정하면 이터레이터를 반환하며, chunksize는 각 청크에 포함할 행의 수입니다. 서버 측 커서를 사용하지 않는 한 대부분의 드라이버는 전체 결과 집합을 버퍼링하므로, 일반적으로 이것만으로는 최대 메모리 사용량이 줄지 않습니다. 결과 스트리밍에 대해서는 [사용자 가이드](../../user_guide/io.md#io-sql-chunksize)를 참고하세요.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

    **dtype : 타입 이름 또는 열의 dict**
      데이터 또는 열의 데이터 타입입니다. 예: np.float64 또는 {‘a’: np.float64, ‘b’: np.int32, ‘c’: ‘Int64’}. 쿼리 대신 테이블을 전달하면 이 인수는 무시됩니다.

      버전 2.0.0에 추가.

  **반환값:**
    **DataFrame 또는 Iterator[DataFrame]**
      지정한 데이터베이스 연결에 대해, 제공된 입력에 따라 실행한 SQL 쿼리의 결과 집합 또는 SQL 테이블을 담은 DataFrame 객체를 반환합니다.

  더 보기

  **[`read_sql_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")**
    SQL 데이터베이스 테이블을 DataFrame으로 읽습니다.

  **[`read_sql_query`](pandas.read_sql_query.md#pandas.read_sql_query "pandas.read_sql_query")**
    SQL 쿼리를 DataFrame으로 읽습니다.

  비고

  `pandas`는 SQL 문의 안전성을 확보하기 위한 처리(sanitize)를 시도하지 않습니다. 대신 실행하는 문을 기반 드라이버에 그대로 전달하며, 드라이버가 그러한 처리를 할 수도 있고 하지 않을 수도 있습니다. 자세한 내용은 기반 드라이버의 문서를 참고하세요. 일반적으로 임의의 출처에서 온 문을 받을 때는 주의하세요.

  예제

  SQL 쿼리나 SQL 테이블 이름을 통해 SQL에서 데이터를 읽습니다. SQLite 데이터베이스를 사용할 때는 SQL 쿼리만 허용되며, SQL 테이블 이름만 제공하면 오류가 발생합니다.

  ```python
  >>> from sqlite3 import connect
  >>> conn = connect(":memory:")
  >>> df = pd.DataFrame(
  ...     data=[[0, "10/11/12"], [1, "12/11/10"]],
  ...     columns=["int_column", "date_column"],
  ... )
  >>> df.to_sql(name="test_data", con=conn)
  2
  ```

  ```python
  >>> pd.read_sql("SELECT int_column, date_column FROM test_data", conn)
     int_column date_column
  0           0    10/11/12
  1           1    12/11/10
  ```

  ```python
  >>> pd.read_sql("test_data", "postgres:///db_name")
  ```

  매개변수화된 쿼리에는 문자열 보간보다 `params`를 사용하는 것이 권장됩니다.

  ```python
  >>> from sqlalchemy import text
  >>> sql = text(
  ...     "SELECT int_column, date_column FROM test_data WHERE int_column=:int_val"
  ... )
  >>> pd.read_sql(sql, conn, params={"int_val": 1})
     int_column date_column
  0           1    12/11/10
  ```

  `parse_dates` 인수를 통해 열에 날짜 구문 분석을 적용합니다. `parse_dates` 인수는 제공된 열에 `pd.to_datetime`을 호출합니다. 열에 `pd.to_datetime`을 적용할 때 사용할 사용자 정의 인수 값은 딕셔너리 형식으로 지정합니다.

  ```python
  >>> pd.read_sql(
  ...     "SELECT int_column, date_column FROM test_data",
  ...     conn,
  ...     parse_dates={"date_column": {"format": "%d/%m/%y"}},
  ... )
     int_column date_column
  0           0  2012-11-10
  1           1  2010-11-12
  ```

  pandas는 ADBC 드라이버를 통한 읽기를 지원합니다.

  ```python
  >>> from adbc_driver_postgresql import dbapi
  >>> with dbapi.connect("postgres:///db_name") as conn:
  ...     pd.read_sql("SELECT int_column FROM test_data", conn)
     int_column
  0           0
  1           1
  ```
