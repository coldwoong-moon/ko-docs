<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_parquet.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_parquet

**pandas.read_parquet(*path*, *engine=<no_default>*, *columns=None*, *storage_options=None*, *dtype_backend=<no_default>*, *filesystem=None*, *filters=None*, *to_pandas_kwargs=None*, *kwargs*)**
  파일 경로에서 parquet 객체를 로드하여 DataFrame을 반환합니다.

  이 함수에는 [pyarrow](https://arrow.apache.org/docs/python/) 라이브러리가 필요합니다.

  이 함수는 parquet 파일에서 데이터를 읽는 작업을 자동으로 처리하고 적절한 구조의 DataFrame을 만듭니다.

  **매개변수:**
    **path : str, path object or file-like object**
      문자열, 경로 객체(`os.PathLike[str]` 구현) 또는 바이너리 `read()` 함수를 구현한 파일류 객체입니다. 문자열은 URL이어도 됩니다. 유효한 URL 스킴으로는 http, ftp, s3, gs, file이 있습니다. file URL에는 호스트가 있어야 합니다. 로컬 파일은 `file://localhost/path/to/table.parquet`와 같이 쓸 수 있습니다.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

      file URL은 분할된 여러 parquet 파일이 있는 디렉터리의 경로일 수도 있습니다. pyarrow와 fastparquet 모두 file URL뿐 아니라 디렉터리 경로도 지원합니다. 디렉터리 경로는 `file://localhost/path/to/tables`나 `s3://bucket/partition_dir`와 같이 쓸 수 있습니다.

    **engine : {‘auto’, ‘pyarrow’, ‘fastparquet’}, default ‘auto’**
      사용할 Parquet 라이브러리입니다. ‘auto’이면 `io.parquet.engine` 옵션이 사용됩니다. `io.parquet.engine`의 기본 동작은 ‘pyarrow’를 시도하고, ‘pyarrow’를 사용할 수 없으면 ‘fastparquet’로 대체하는 것입니다.

      `'pyarrow'` 엔진을 사용하고 스토리지 옵션을 제공하지 않았으며 `pyarrow.fs`와 `fsspec` 모두가 파일 시스템을 구현하고 있으면(예: “s3://”), `pyarrow.fs` 파일 시스템을 먼저 시도합니다. fsspec의 구현을 사용하려면 인스턴스화된 fsspec 파일 시스템을 filesystem 키워드로 전달하세요.

      버전 3.1.0부터 폐지됨: `'fastparquet'`와 `'auto'` 엔진 옵션은 사용 중단되었습니다. `'pyarrow'`를 사용하거나, 기본값을 사용하려면 `engine`을 전달하지 마세요.

    **columns : list, default=None**
      None이 아니면 파일에서 이 열들만 읽습니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

    **filesystem : fsspec 또는 pyarrow 파일 시스템, default None**
      parquet 파일을 읽을 때 사용할 파일 시스템 객체입니다. `engine="pyarrow"`에만 구현되어 있습니다.

      버전 2.1.0에 추가.

    **filters : List[Tuple] or List[List[Tuple]], default None**
      데이터를 필터링하는 데 사용합니다. 필터 구문은 [[(column, op, val), …],…]이며, op는 [==, =, >, >=, <, <=, !=, in, not in] 중 하나입니다. 가장 안쪽의 튜플들은 AND 연산으로 적용되는 필터의 집합으로 변환됩니다. 바깥쪽 리스트는 이러한 필터 집합들을 OR 연산으로 결합합니다. 튜플의 단일 리스트도 사용할 수 있으며, 이는 필터 집합 사이에 OR 연산을 수행하지 않는다는 뜻입니다.

      `engine="pyarrow"`도 함께 지정하지 않으면, 이 인수를 사용해도 최종 파티션이 행 단위로 필터링되지 않습니다. 다른 엔진에서는 필터링이 파티션 수준에서만 수행됩니다. 즉, 일부 행 그룹 및/또는 파일을 불러오지 않도록 하는 데에만 쓰입니다.

      버전 2.1.0에 추가.

    **to_pandas_kwargs : dict | None, default None**
      `engine="pyarrow"`일 때 `pyarrow.Table.to_pandas()`에 전달할 키워드 인수입니다.

      버전 3.0.0에 추가.

    **kwargs**
      엔진에 전달되는 추가 키워드 인수입니다.

      - `engine="pyarrow"`인 경우: `pyarrow.parquet.read_table()`에 전달됩니다.
      - `engine="fastparquet"`인 경우: `fastparquet.ParquetFile.to_pandas()`에 전달됩니다.

  **반환값:**
    **DataFrame**
      parquet 파일을 바탕으로 만든 DataFrame입니다.

  더 보기

  **[`DataFrame.to_parquet`](pandas.DataFrame.to_parquet.md#pandas.DataFrame.to_parquet "pandas.DataFrame.to_parquet")**
    DataFrame을 직렬화하는 parquet 객체를 만듭니다.

  예제

  ```python
  >>> original_df = pd.DataFrame({"foo": range(5), "bar": range(5, 10)})
  >>> original_df
     foo  bar
  0    0    5
  1    1    6
  2    2    7
  3    3    8
  4    4    9
  >>> df_parquet_bytes = original_df.to_parquet()
  >>> from io import BytesIO
  >>> restored_df = pd.read_parquet(BytesIO(df_parquet_bytes))
  >>> restored_df
     foo  bar
  0    0    5
  1    1    6
  2    2    7
  3    3    8
  4    4    9
  >>> restored_df.equals(original_df)
  True
  >>> restored_bar = pd.read_parquet(BytesIO(df_parquet_bytes), columns=["bar"])
  >>> restored_bar
      bar
  0    5
  1    6
  2    7
  3    8
  4    9
  >>> restored_bar.equals(original_df[["bar"]])
  True
  ```

  이 함수는 엔진에 직접 전달되는 kwargs를 사용합니다. 다음 예제에서는 pyarrow 엔진의 filters 인수를 사용하여 DataFrame의 행을 필터링합니다.

  pyarrow가 기본 엔진이므로 engine 인수를 생략할 수 있습니다. filters 인수는 pyarrow 엔진이 구현하며, 이 엔진은 멀티스레딩의 이점을 얻을 수 있고 메모리 면에서도 더 경제적일 수 있다는 점에 유의하세요.

  ```python
  >>> sel = [("foo", ">", 2)]
  >>> restored_part = pd.read_parquet(BytesIO(df_parquet_bytes), filters=sel)
  >>> restored_part
      foo  bar
  0    3    8
  1    4    9
  ```
