<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_parquet.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_parquet

**DataFrame.to_parquet(*path=None*, *, *engine=<no_default>*, *compression='snappy'*, *index=None*, *partition_cols=None*, *storage_options=None*, *filesystem=None*, *kwargs*)**
  DataFrame을 바이너리 parquet 형식으로 씁니다.

  이 함수는 DataFrame을 [parquet 파일](https://parquet.apache.org/)로 씁니다. 여러 parquet 백엔드 중에서 선택할 수 있으며 압축 옵션도 있습니다. 자세한 내용은 [사용자 가이드](../../user_guide/io.md#io-parquet)를 참고하세요.

  **매개변수:**
    **path : str, path object, file-like object, or None, default None**
      문자열, 경로 객체(`os.PathLike[str]`을 구현), 또는 바이너리 `write()` 함수를 구현하는 파일류 객체입니다. None이면 결과를 bytes로 반환합니다. 문자열이나 경로이면 분할된 데이터셋을 쓸 때 루트 디렉터리 경로로 사용합니다.

      문자열은 URL일 수 있습니다. 유효한 URL 스킴에는 http, ftp, s3, gs, file이 있습니다. file URL에는 호스트가 있어야 합니다. 로컬 파일의 예: `file://localhost/path/to/table.parquet`. 원격 파일의 예: `s3://bucket/path/to/table.parquet`.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

    **engine : {‘auto’, ‘pyarrow’, ‘fastparquet’}, default ‘auto’**
      사용할 Parquet 라이브러리입니다. ‘auto’이면 `io.parquet.engine` 옵션이 사용됩니다. `io.parquet.engine`의 기본 동작은 ‘pyarrow’를 시도하고, ‘pyarrow’를 사용할 수 없으면 ‘fastparquet’로 대체하는 것입니다.

      버전 3.1.0부터 폐지됨: `'fastparquet'`와 `'auto'` 엔진 옵션은 사용 중단되었습니다. `'pyarrow'`를 사용하거나, 기본값을 사용하려면 `engine`을 전달하지 마세요.

    **compression : str or None, default ‘snappy’**
      사용할 압축의 이름입니다. 압축하지 않으려면 `None`을 사용하세요. 지원되는 옵션은 ‘snappy’, ‘gzip’, ‘brotli’, ‘lz4’, ‘zstd’입니다.

    **index : bool, default None**
      `True`이면 DataFrame의 인덱스를 파일 출력에 포함합니다. `False`이면 파일에 쓰지 않습니다. `None`이면 `True`와 비슷하게 DataFrame의 인덱스를 저장합니다. 다만 RangeIndex는 값으로 저장하는 대신 메타데이터에 범위로 저장하므로 공간을 많이 차지하지 않고 더 빠릅니다. 그 밖의 인덱스는 파일 출력에 열로 포함됩니다.

    **partition_cols : list, optional, default None**
      데이터셋을 분할할 기준이 되는 열 이름입니다. 열은 주어진 순서대로 분할됩니다. path가 문자열이 아니면 None이어야 합니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **filesystem : fsspec 또는 pyarrow 파일 시스템, default None**
      parquet 파일을 읽을 때 사용할 파일 시스템 객체입니다. `engine="pyarrow"`에만 구현되어 있습니다.

      버전 2.1.0에 추가.

    **kwargs**
      parquet 라이브러리에 전달할 추가 인수입니다. 자세한 내용은 [pandas io](../../user_guide/io.md#io-parquet)를 참고하세요.

  **반환값:**
    **path 인수를 제공하지 않으면 bytes, 그렇지 않으면 None**
      path 인수가 없으면 DataFrame을 바이너리 parquet 형식으로 변환한 bytes를 반환합니다. path 인수를 제공하면 지정한 위치에 DataFrame을 Parquet 형식으로 쓰고 None을 반환합니다.

  더 보기

  **[`read_parquet`](pandas.read_parquet.md#pandas.read_parquet "pandas.read_parquet")**
    parquet 파일을 읽습니다.

  **[`DataFrame.to_orc`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_orc.html)**
    orc 파일을 씁니다.

  **[`DataFrame.to_csv`](pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")**
    csv 파일을 씁니다.

  **[`DataFrame.to_sql`](pandas.DataFrame.to_sql.md#pandas.DataFrame.to_sql "pandas.DataFrame.to_sql")**
    sql 테이블에 씁니다.

  **[`DataFrame.to_hdf`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_hdf.html)**
    hdf에 씁니다.

  비고

  - 이 함수를 사용하려면 [fastparquet](https://pypi.org/project/fastparquet) 또는 [pyarrow](https://arrow.apache.org/docs/python/) 라이브러리가 필요합니다.
  - 범주형 열이 있는 DataFrame을 parquet으로 저장하면 데이터에 있는 범주뿐 아니라 가능한 모든 범주가 포함되므로 파일 크기가 커질 수 있습니다. 이 동작은 예상된 것이며 pandas가 범주형 데이터를 처리하는 방식과 일치합니다. 파일 크기를 관리하고 더 예측 가능하게 저장했다가 다시 읽을 수 있도록, 저장하기 전에 DataFrame에 [`Categorical.remove_unused_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.remove_unused_categories.html)를 사용하는 것을 고려하세요.

  예제

  ```python
  >>> df = pd.DataFrame(data={"col1": [1, 2], "col2": [3, 4]})
  >>> df.to_parquet("df.parquet.gzip", compression="gzip")
  >>> pd.read_parquet("df.parquet.gzip")
     col1  col2
  0     1     3
  1     2     4
  ```

  parquet 내용의 버퍼를 얻으려면, 여러 파일을 만드는 partition_cols를 사용하지 않는 한 io.BytesIO 객체를 사용할 수 있습니다.

  ```python
  >>> import io
  >>> f = io.BytesIO()
  >>> df.to_parquet(f)
  >>> f.seek(0)
  0
  >>> content = f.read()
  ```
