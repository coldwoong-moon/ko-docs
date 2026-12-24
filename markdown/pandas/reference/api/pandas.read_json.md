<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_json.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_json

**pandas.read_json(*path_or_buf*, *, *orient=None*, *typ='frame'*, *dtype=None*, *convert_axes=None*, *convert_dates=<no_default>*, *keep_default_dates=<no_default>*, *precise_float=False*, *date_unit=None*, *encoding=None*, *encoding_errors='strict'*, *lines=False*, *chunksize=None*, *compression='infer'*, *nrows=None*, *storage_options=None*, *dtype_backend=<no_default>*, *engine='ujson'*)**
  JSON 문자열을 pandas 객체로 변환합니다.

  이 메서드는 JSON 파일이나 JSON류 데이터를 읽어 pandas 객체로 변환합니다. 줄 단위로 구분된 JSON, 압축 파일, 여러 데이터 표현(테이블, 레코드, 인덱스 기반 등)을 비롯한 다양한 입력 형식을 지원합니다. chunksize를 지정하면 전체 데이터를 메모리에 불러오는 대신 이터레이터를 반환합니다.

  **매개변수:**
    **path_or_buf : str 경로, 경로 객체 또는 파일류 객체**
      유효한 문자열 경로는 모두 사용할 수 있습니다. 문자열은 URL이어도 됩니다. 유효한 URL 스킴으로는 http, ftp, s3, file이 있습니다. file URL에는 호스트가 있어야 합니다. 로컬 파일은 `file://localhost/path/to/table.json`과 같이 쓸 수 있습니다.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

      경로 객체를 전달하려는 경우 pandas는 모든 `os.PathLike`를 받습니다.

      파일류 객체란 `read()` 메서드가 있는 객체를 말하며, 파일 핸들(예: 내장 `open` 함수로 얻은 것)이나 `StringIO` 등이 있습니다.

    **orient : str, 선택 사항**
      예상되는 JSON 문자열 형식을 나타냅니다. 호환되는 JSON 문자열은 해당 orient 값을 지정한 `to_json()`으로 만들 수 있습니다. `typ == 'frame'`일 때 가능한 orient의 집합은 다음과 같습니다.

      - `'split'` : `{index -> [index], columns -> [columns], data -> [values]}` 형태의 딕셔너리
      - `'records'` : `[{column -> value}, ... , {column -> value}]` 형태의 리스트
      - `'index'` : `{index -> {column -> value}}` 형태의 딕셔너리
      - `'columns'` : `{column -> {index -> value}}` 형태의 딕셔너리
      - `'values'` : 값 배열만
      - `'table'` : `{'schema': {schema}, 'data': {data}}` 형태의 딕셔너리

      `typ == 'series'`일 때는 Series에 열이 없으므로 형태가 다릅니다.

      - `'split'` : `{name -> name, index -> [index], data -> [values]}` 형태의 딕셔너리
      - `'records'` : `[value, ... , value]` 형태의 리스트
      - `'index'` : `{index -> value}` 형태의 딕셔너리

      허용되는 값과 기본값은 typ 매개변수의 값에 따라 달라집니다.

      - `typ == 'series'`일 때,

        - 허용되는 orient는 `{'split','records','index'}`입니다.
        - 기본값은 `'index'`입니다.
        - orient가 `'index'`이면 Series 인덱스가 고유해야 합니다.
      - `typ == 'frame'`일 때,

        - 허용되는 orient는 `{'split','records','index', 'columns','values', 'table'}`입니다.
        - 기본값은 `'columns'`입니다.
        - orient가 `'index'`와 `'columns'`이면 DataFrame 인덱스가 고유해야 합니다.
        - orient가 `'index'`, `'columns'`, `'records'`이면 DataFrame 열이 고유해야 합니다.

    **typ : {‘frame’, ‘series’}, default ‘frame’**
      복원할 객체의 타입입니다.

    **dtype : bool or dict, default None**
      True이면 dtype을 추론합니다. 열에서 dtype으로의 dict이면 해당 dtype을 사용합니다. False이면 dtype을 전혀 추론하지 않습니다. 데이터에만 적용됩니다.

      `'table'`을 제외한 모든 `orient` 값에서 기본값은 True입니다.

    **convert_axes : bool, default None**
      축을 적절한 dtype으로 변환하려고 시도합니다.

      `'table'`을 제외한 모든 `orient` 값에서 기본값은 True입니다.

    **convert_dates : bool or list of str, default True**
      True이면 기본 날짜류 열이 변환될 수 있습니다(keep_default_dates에 따라 다름). False이면 어떤 날짜도 변환되지 않습니다. 열 이름의 리스트이면 해당 열이 변환되고 기본 날짜류 열도 변환될 수 있습니다(keep_default_dates에 따라 다름).

      버전 3.1.0부터 폐지됨: 타입 변환을 끄려면 `dtype=False`를 전달하고, 또는 읽은 뒤 [`to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")으로 날짜 열을 파싱하세요.

    **keep_default_dates : bool, default True**
      날짜를 구문 분석하는 경우(convert_dates가 False가 아닌 경우) 기본 날짜류 열의 구문 분석을 시도합니다. 열 레이블이 다음 중 하나에 해당하면 날짜류입니다.

      - `'_at'`으로 끝나는 경우,
      - `'_time'`으로 끝나는 경우,
      - `'timestamp'`로 시작하는 경우,
      - `'modified'`인 경우, 또는
      - `'date'`인 경우.

      버전 3.1.0부터 폐지됨: 타입 변환을 끄려면 `dtype=False`를 전달하고, 또는 읽은 뒤 [`to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")으로 날짜 열을 파싱하세요.

    **precise_float : bool, default False**
      문자열을 배정밀도 값으로 디코딩할 때 더 높은 정밀도의 (strtod) 함수를 사용하도록 설정합니다. 기본값(False)은 빠르지만 정밀도가 낮은 내장 기능을 사용하는 것입니다.

    **date_unit : str, default None**
      날짜를 변환할 때 탐지할 타임스탬프 단위입니다. 기본 동작은 올바른 정밀도를 탐지하려고 시도하는 것이지만, 이를 원하지 않으면 ‘s’, ‘ms’, ‘us’, ‘ns’ 중 하나를 전달하여 각각 초, 밀리초, 마이크로초, 나노초로만 구문 분석하도록 강제할 수 있습니다.

    **encoding : str, default is ‘utf-8’**
      py3 바이트를 디코딩하는 데 사용할 인코딩입니다.

    **encoding_errors : str, optional, default “strict”**
      인코딩 오류를 처리하는 방식입니다. [가능한 값 목록](https://docs.python.org/3/library/codecs.html#error-handlers)을 참고하세요.

    **lines : bool, default False**
      파일을 줄마다 하나의 json 객체로 읽습니다.

    **chunksize : int, optional**
      반복에 사용할 JsonReader 객체를 반환합니다. `chunksize`에 대한 자세한 내용은 [줄 단위로 구분된 json 문서](https://pandas.pydata.org/pandas-docs/stable/user_guide/io.html#line-delimited-json)를 참고하세요. lines=True인 경우에만 전달할 수 있습니다. None이면 파일 전체를 한꺼번에 메모리로 읽습니다.

    **compression : str or dict, default ‘infer’**
      디스크에 있는 데이터를 즉석에서 압축 해제하기 위한 매개변수입니다. ‘infer’이고 ‘path_or_buf’가 경로류이면 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’, ‘.tar’, ‘.tar.gz’, ‘.tar.xz’, ‘.tar.bz2’ 확장자에서 압축 방식을 탐지합니다(그 밖의 경우에는 압축 없음). ‘zip’이나 ‘tar’를 사용하는 경우 ZIP 파일에는 읽어 들일 데이터 파일이 하나만 있어야 합니다. 압축을 해제하지 않으려면 `None`으로 설정하세요. `'method'` 키를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`, `'xz'`, `'tar'`} 중 하나로 설정한 dict일 수도 있으며, 다른 키-값 쌍은 각각 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdDecompressor`, `lzma.LZMAFile` 또는 `tarfile.TarFile`로 전달됩니다. 예를 들어 사용자 정의 압축 사전을 사용하는 Zstandard 압축 해제에는 다음을 전달할 수 있습니다: `compression={'method': 'zstd', 'dict_data': my_compression_dict}`.

    **nrows : int, optional**
      줄 단위로 구분된 json 파일에서 읽을 줄 수입니다. lines=True인 경우에만 전달할 수 있습니다. None이면 모든 행이 반환됩니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

    **engine : {“ujson”, “pyarrow”}, default “ujson”**
      사용할 구문 분석 엔진입니다. `"pyarrow"` 엔진은 `lines=True`일 때만 사용할 수 있으며, 기본 구문 분석 옵션을 사용하는 `typ="frame"`만 지원합니다. 적용할 수 없는 옵션(예: `convert_dates`, `date_unit`, `precise_float`, `encoding` 또는 `ArrowDtype`이 아닌 `dtype`)을 전달하면 `ValueError`가 발생합니다.

      버전 2.0에 추가.

  **반환값:**
    **Series, DataFrame, or pandas.api.typing.JsonReader**
      `chunksize`가 `0`이나 `None`이 아니면 JsonReader를 반환합니다. 그렇지 않으면 반환되는 타입은 `typ`의 값에 따라 달라집니다.

  더 보기

  **[`DataFrame.to_json`](pandas.DataFrame.to_json.md#pandas.DataFrame.to_json "pandas.DataFrame.to_json")**
    DataFrame을 JSON 문자열로 변환합니다.

  **[`Series.to_json`](pandas.Series.to_json.md#pandas.Series.to_json "pandas.Series.to_json")**
    Series를 JSON 문자열로 변환합니다.

  **[`json_normalize`](pandas.json_normalize.md#pandas.json_normalize "pandas.json_normalize")**
    반구조화된 JSON 데이터를 평평한 테이블로 정규화합니다.

  비고

  `orient='table'`에만 해당하는 내용으로, 리터럴 [`Index`](pandas.Index.md#pandas.Index "pandas.Index") 이름이 index인 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 `to_json()`으로 쓰면 이후의 읽기 작업에서 [`Index`](pandas.Index.md#pandas.Index "pandas.Index") 이름이 `None`으로 잘못 설정됩니다. 이는 [`DataFrame.to_json()`](pandas.DataFrame.to_json.md#pandas.DataFrame.to_json "pandas.DataFrame.to_json")이 [`Index`](pandas.Index.md#pandas.Index "pandas.Index") 이름이 없음을 나타내는 데에도 index를 사용하여, 이후의 [`read_json()`](#pandas.read_json "pandas.read_json") 작업이 둘을 구별할 수 없기 때문입니다. [`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")와 `'level_'`로 시작하는 모든 이름에도 같은 제한이 있습니다.

  예제

  ```python
  >>> from io import StringIO
  >>> df = pd.DataFrame(
  ...     [["a", "b"], ["c", "d"]],
  ...     index=["row 1", "row 2"],
  ...     columns=["col 1", "col 2"],
  ... )
  ```

  `'split'` 형식의 JSON을 사용한 Dataframe 인코딩/디코딩:

  ```python
  >>> df.to_json(orient="split")
  '{"columns":["col 1","col 2"],"index":["row 1","row 2"],"data":[["a","b"],["c","d"]]}'
  ```

  ```python
  >>> pd.read_json(StringIO(_), orient="split")  # noqa: F821
        col 1 col 2
  row 1     a     b
  row 2     c     d
  ```

  `'index'` 형식의 JSON을 사용한 Dataframe 인코딩/디코딩:

  ```python
  >>> df.to_json(orient="index")
  '{"row 1":{"col 1":"a","col 2":"b"},"row 2":{"col 1":"c","col 2":"d"}}'
  ```

  ```python
  >>> pd.read_json(StringIO(_), orient="index")  # noqa: F821
        col 1 col 2
  row 1     a     b
  row 2     c     d
  ```

  `'records'` 형식의 JSON을 사용한 Dataframe 인코딩/디코딩. 이 인코딩에서는 인덱스 레이블이 보존되지 않는다는 점에 유의하세요.

  ```python
  >>> df.to_json(orient="records")
  '[{"col 1":"a","col 2":"b"},{"col 1":"c","col 2":"d"}]'
  ```

  ```python
  >>> pd.read_json(StringIO(_), orient="records")  # noqa: F821
    col 1 col 2
  0     a     b
  1     c     d
  ```

  Table Schema를 사용한 인코딩

  ```python
  >>> df.to_json(orient="table")
  '{"schema":{"fields":[{"name":"index","type":"string","extDtype":"str"},{"name":"col 1","type":"string","extDtype":"str"},{"name":"col 2","type":"string","extDtype":"str"}],"primaryKey":["index"],"pandas_version":"1.4.0"},"data":[{"index":"row 1","col 1":"a","col 2":"b"},{"index":"row 2","col 1":"c","col 2":"d"}]}'
  ```

  다음 예제는 `dtype_backend="numpy_nullable"`을 사용합니다.

  ```python
  >>> data = '''{"index": {"0": 0, "1": 1},
  ...        "a": {"0": 1, "1": null},
  ...        "b": {"0": 2.5, "1": 4.5},
  ...        "c": {"0": true, "1": false},
  ...        "d": {"0": "a", "1": "b"},
  ...        "e": {"0": 1577.2, "1": 1577.1}}'''
  >>> pd.read_json(StringIO(data), dtype_backend="numpy_nullable")
     index     a    b      c  d       e
  0      0     1  2.5   True  a  1577.2
  1      1  <NA>  4.5  False  b  1577.1
  ```
