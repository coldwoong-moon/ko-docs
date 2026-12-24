<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_pickle.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_pickle

**pandas.read_pickle(*filepath_or_buffer*, *compression='infer'*, *storage_options=None*)**
  피클된 pandas 객체(또는 임의의 객체)를 파일에서 로드하고 언피클된 객체를 반환합니다.

  경고

  신뢰할 수 없는 출처에서 받은 피클 데이터를 불러오는 것은 안전하지 않을 수 있습니다. [여기](https://docs.python.org/3/library/pickle.html)를 참고하세요.

  **매개변수:**
    **filepath_or_buffer : str, path object, or file-like object**
      문자열, 경로 객체(`os.PathLike[str]` 구현) 또는 바이너리 `read()` 함수를 구현한 파일류 객체입니다. URL도 받습니다. URL은 S3와 GCS로 제한되지 않습니다.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

    **compression : str or dict, default ‘infer’**
      디스크에 있는 데이터를 즉석에서 압축 해제하기 위한 매개변수입니다. ‘infer’이고 ‘filepath_or_buffer’가 경로류이면 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’, ‘.tar’, ‘.tar.gz’, ‘.tar.xz’, ‘.tar.bz2’ 확장자에서 압축 방식을 탐지합니다(그 밖의 경우에는 압축 없음). ‘zip’이나 ‘tar’를 사용하는 경우 ZIP 파일에는 읽어 들일 데이터 파일이 하나만 있어야 합니다. 압축을 해제하지 않으려면 `None`으로 설정하세요. `'method'` 키를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`, `'xz'`, `'tar'`} 중 하나로 설정한 dict일 수도 있으며, 다른 키-값 쌍은 각각 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdDecompressor`, `lzma.LZMAFile` 또는 `tarfile.TarFile`로 전달됩니다. 예를 들어 사용자 정의 압축 사전을 사용하는 Zstandard 압축 해제에는 다음을 전달할 수 있습니다: `compression={'method': 'zstd', 'dict_data': my_compression_dict}`.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

  **반환값:**
    **object**
      파일에 저장되어 있던, 언피클된 pandas 객체(또는 임의의 객체)입니다.

  더 보기

  **[`DataFrame.to_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_pickle.html#pandas.DataFrame.to_pickle "(pandasref에서)")**
    DataFrame 객체를 파일로 피클(직렬화)합니다.

  **[`Series.to_pickle`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_pickle.html#pandas.Series.to_pickle "(pandasref에서)")**
    Series 객체를 파일로 피클(직렬화)합니다.

  **[`read_hdf`](https://pandas.pydata.org/docs/reference/api/pandas.read_hdf.html#pandas.read_hdf "(pandasref에서)")**
    HDF5 파일을 DataFrame으로 읽습니다.

  **[`read_sql`](pandas.read_sql.md#pandas.read_sql "pandas.read_sql")**
    SQL 쿼리나 데이터베이스 테이블을 DataFrame으로 읽습니다.

  **[`read_parquet`](pandas.read_parquet.md#pandas.read_parquet "pandas.read_parquet")**
    parquet 객체를 불러와 DataFrame을 반환합니다.

  비고

  read_pickle은 객체를 to_pickle로 직렬화했다면, pandas의 현재 메이저 버전이나 바로 이전 메이저 버전에서 만든 피클에 대해서만 하위 호환성을 보장합니다. 예를 들어 pandas 3.x.y에서 지원되는 가장 오래된 피클은 2.0.0에서 만든 것입니다.

  예제

  ```python
  >>> original_df = pd.DataFrame(
  ...     {"foo": range(5), "bar": range(5, 10)}
  ... )
  >>> original_df
     foo  bar
  0    0    5
  1    1    6
  2    2    7
  3    3    8
  4    4    9
  >>> pd.to_pickle(original_df, "./dummy.pkl")
  ```

  ```python
  >>> unpickled_df = pd.read_pickle("./dummy.pkl")
  >>> unpickled_df
     foo  bar
  0    0    5
  1    1    6
  2    2    7
  3    3    8
  4    4    9
  ```
