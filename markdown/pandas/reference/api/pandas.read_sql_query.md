<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_sql_query

**pandas.read_sql_query(*sql*, *con*, *index_col=None*, *coerce_float=True*, *params=None*, *parse_dates=None*, *chunksize=None*, *dtype=None*, *dtype_backend=<no_default>*)**
  SQL 쿼리를 DataFrame으로 읽습니다.

  쿼리 문자열의 결과 집합에 해당하는 DataFrame을 반환합니다. 선택적으로 index_col 매개변수를 제공하여 열 중 하나를 인덱스로 사용할 수 있으며, 그렇지 않으면 기본 정수 인덱스가 사용됩니다.

  **매개변수:**
    **sql : str SQL 쿼리 또는 SQLAlchemy Selectable (select 또는 text 객체)**
      실행할 SQL 쿼리입니다.

    **con : SQLAlchemy connectable, str 또는 sqlite3 연결**
      SQLAlchemy를 사용하면 해당 라이브러리가 지원하는 모든 DB를 사용할 수 있습니다. DBAPI2 객체인 경우 sqlite3만 지원됩니다.

    **index_col : str or list of str, optional, default: None**
      인덱스(MultiIndex)로 설정할 열입니다.

    **coerce_float : bool, default True**
      문자열도 숫자도 아닌 객체(예: decimal.Decimal)의 값을 부동소수점으로 변환하려고 시도합니다. SQL 결과 집합에 유용합니다. 이 과정에서 정밀도가 손실될 수 있습니다. `2**53`보다 큰 정수 값의 `decimal.Decimal`은 `float64`로 정확히 표현할 수 없으므로, 긴 식별자가 경고 없이 반올림될 수 있습니다. 이러한 값을 `object`-dtype 열에 Python 객체로 그대로 두려면 `False`를 전달하세요.

    **params : list, tuple or mapping, optional, default: None**
      execute 메서드에 전달할 매개변수의 리스트입니다. 매개변수를 전달하는 데 사용하는 구문은 데이터베이스 드라이버에 따라 다릅니다. PEP 249의 paramstyle에 설명된 다섯 가지 구문 스타일 중 어느 것이 지원되는지는 데이터베이스 드라이버 문서를 확인하세요. 예를 들어 psycopg2는 %(name)s를 사용하므로 params={‘name’ : ‘value’}를 사용합니다.

    **parse_dates : list or dict, default: None**
      - 날짜로 구문 분석할 열 이름의 리스트입니다.
      - `{column_name: format string}`의 dict입니다. 여기서 format string은 문자열 시간을 구문 분석하는 경우 strftime과 호환되는 형식이고, 정수 타임스탬프를 구문 분석하는 경우 (D, s, ns, ms, us) 중 하나입니다.
      - `{column_name: arg dict}`의 dict입니다. 여기서 arg dict는 [`pandas.to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")의 키워드 인수에 해당합니다. SQLite처럼 네이티브 Datetime을 지원하지 않는 데이터베이스에서 특히 유용합니다.

    **chunksize : int, default None**
      지정하면 이터레이터를 반환하며, chunksize는 각 청크에 포함할 행의 수입니다. 서버 측 커서를 사용하지 않는 한 대부분의 드라이버는 전체 결과 집합을 버퍼링하므로, 일반적으로 이것만으로는 최대 메모리 사용량이 줄지 않습니다. 결과 스트리밍에 대해서는 [사용자 가이드](../../user_guide/io.md#io-sql-chunksize)를 참고하세요.

    **dtype : 타입 이름 또는 열의 dict**
      데이터 또는 열의 데이터 타입입니다. 예: np.float64 또는 {‘a’: np.float64, ‘b’: np.int32, ‘c’: ‘Int64’}.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

  **반환값:**
    **DataFrame 또는 Iterator[DataFrame]**
      지정한 데이터베이스 연결에 대해 실행한 SQL 쿼리의 결과 집합을 담은 DataFrame 객체를 반환합니다.

  더 보기

  **[`read_sql_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")**
    SQL 데이터베이스 테이블을 DataFrame으로 읽습니다.

  **[`read_sql`](pandas.read_sql.md#pandas.read_sql "pandas.read_sql")**
    SQL 쿼리나 데이터베이스 테이블을 DataFrame으로 읽습니다.

  비고

  parse_dates 매개변수를 통해 구문 분석한, 시간대 정보가 있는 모든 datetime 값은 UTC로 변환됩니다.

  예제

  ```python
  >>> from sqlalchemy import create_engine
  >>> engine = create_engine("sqlite:///database.db")
  >>> sql_query = "SELECT int_column FROM test_data"
  >>> with engine.connect() as conn, conn.begin():
  ...     data = pd.read_sql_query(sql_query, conn)
  ```
