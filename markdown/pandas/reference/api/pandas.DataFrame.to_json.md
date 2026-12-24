<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_json.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_json

**DataFrame.to_json(*path_or_buf=None*, *, *orient=None*, *date_format=None*, *double_precision=10*, *force_ascii=True*, *date_unit='ms'*, *default_handler=None*, *lines=False*, *compression='infer'*, *index=None*, *indent=None*, *storage_options=None*, *mode='w'*)**
  객체를 JSON 문자열로 변환합니다.

  NaN과 None은 null로 변환되고 datetime 객체는 UNIX 타임스탬프로 변환된다는 점에 유의하세요.

  **매개변수:**
    **path_or_buf : str, path object, file-like object, or None, default None**
      문자열, 경로 객체(os.PathLike[str] 구현) 또는 write() 함수를 구현하는 파일 유사 객체입니다. None이면 결과를 문자열로 반환합니다.

    **orient : str**
      기대하는 JSON 문자열 형식을 나타냅니다.

      - Series:

        > - 기본값은 ‘index’입니다
        > - 허용되는 값: {‘split’, ‘records’, ‘index’, ‘table’}.
        > - JSON 문자열의 형식:
        >
        >   - ‘split’ : {‘name’ -> name, ‘index’ -> [index], ‘data’ -> [values]} 형태의 dict
        >   - ‘records’ : [value, … , value] 형태의 리스트. 인덱스 레이블과 Series 이름은 포함되지 않습니다
        >   - ‘index’ : {index -> value} 형태의 dict
        >   - ‘table’ : {‘schema’: {schema}, ‘data’: {data}} 형태의 dict
      - DataFrame:

        > - 기본값은 ‘columns’입니다
        > - 허용되는 값: {‘split’, ‘records’, ‘index’, ‘columns’, ‘values’, ‘table’}.
        > - JSON 문자열의 형식:
        >
        >   - ‘split’ : {‘index’ -> [index], ‘columns’ -> [columns], ‘data’ -> [values]} 형태의 dict
        >   - ‘records’ : [{column -> value}, … , {column -> value}] 형태의 리스트
        >   - ‘index’ : {index -> {column -> value}} 형태의 dict
        >   - ‘columns’ : {column -> {index -> value}} 형태의 dict
        >   - ‘values’ : 값 배열만
        >   - ‘table’ : {‘schema’: {schema}, ‘data’: {data}} 형태의 dict

      `orient='table'`이면 데이터 구성 요소는 `orient='records'`와 같습니다.

    **date_format : {None, ‘epoch’, ‘iso’}**
      날짜 변환 유형입니다. ‘epoch’ = 에포크 밀리초, ‘iso’ = ISO8601입니다. 기본값은 orient에 따라 달라집니다. `orient='table'`이면 기본값은 ‘iso’입니다. 그 밖의 모든 orient에서는 기본값이 ‘epoch’입니다.

      버전 3.0.0부터 폐지됨: ‘epoch’ 날짜 형식은 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 대신 ‘iso’를 사용하세요.

    **double_precision : int, default 10**
      부동소수점 값을 인코딩할 때 사용할 소수 자릿수입니다. 가능한 최댓값은 15입니다. double_precision에 15보다 큰 값을 전달하면 ValueError가 발생합니다.

    **force_ascii : bool, default True**
      인코딩된 문자열이 ASCII가 되도록 강제합니다.

    **date_unit : str, default ‘ms’ (milliseconds)**
      인코딩할 시간 단위이며, 타임스탬프와 ISO8601의 정밀도를 결정합니다. ‘s’, ‘ms’, ‘us’, ‘ns’ 중 하나이며, 각각 초, 밀리초, 마이크로초, 나노초를 나타냅니다.

    **default_handler : callable, default None**
      객체를 JSON에 적합한 형식으로 달리 변환할 수 없을 때 호출할 핸들러입니다. 변환할 객체인 인수 하나를 받아 직렬화할 수 있는 객체를 반환해야 합니다.

    **lines : bool, default False**
      ‘orient’가 ‘records’이면 줄 단위로 구분된 json 형식으로 씁니다. 다른 orient는 리스트와 유사하지 않으므로 ‘orient’가 올바르지 않으면 ValueError가 발생합니다.

    **compression : str or dict, default ‘infer’**
      출력 데이터를 즉석에서 압축하는 데 사용합니다. ‘infer’이고 ‘path_or_buf’가 경로 유사 객체이면 확장자 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’, ‘.tar’, ‘.tar.gz’, ‘.tar.xz’, ‘.tar.bz2’에서 압축 방식을 감지합니다(그 밖의 경우 압축하지 않습니다). 압축하지 않으려면 `None`으로 설정하세요. 키 `'method'`를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`, `'xz'`, `'tar'`} 중 하나로 설정한 dict일 수도 있으며, 다른 키-값 쌍은 각각 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdCompressor`, `lzma.LZMAFile`, `tarfile.TarFile`에 전달됩니다. 예를 들어 더 빠르게 압축하고 재현 가능한 gzip 아카이브를 만들려면 다음을 전달할 수 있습니다. `compression={'method': 'gzip', 'compresslevel': 1, 'mtime': 1}`.

    **index : bool or None, default None**
      인덱스는 ‘orient’가 ‘split’, ‘index’, ‘column’ 또는 ‘table’일 때만 사용됩니다. 이 중 ‘index’와 ‘column’은 index=False를 지원하지 않습니다. [`Index`](pandas.Index.md#pandas.Index "pandas.Index")의 이름이 비어 있거나 ‘index’인 상태에서 문자열 ‘index’를 열 이름으로 사용하면 `ValueError`가 발생합니다.

    **indent : int, optional**
      각 레코드를 들여쓰는 데 사용할 공백의 길이입니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **mode : str, default ‘w’ (writing)**
      path_or_buf를 제공할 때 출력의 IO 모드를 지정합니다. 허용되는 인수는 ‘w’(쓰기)와 ‘a’(추가)뿐입니다. mode=’a’는 lines가 True이고 orient가 ‘records’일 때만 지원됩니다.

  **반환값:**
    **None or str**
      path_or_buf가 None이면 결과 json 형식을 문자열로 반환합니다. 그렇지 않으면 None을 반환합니다.

  더 보기

  **[`read_json`](pandas.read_json.md#pandas.read_json "pandas.read_json")**
    JSON 문자열을 pandas 객체로 변환합니다.

  비고

  `indent=0`의 동작은 출력을 들여쓰지 않지만 줄 바꿈은 삽입하는 표준 라이브러리와 다릅니다. 현재 pandas에서 `indent=0`과 기본값 `indent=None`은 동등하지만, 향후 릴리스에서 바뀔 수 있습니다.

  `orient='table'`의 ‘schema’ 아래에는 ‘pandas_version’ 필드가 있습니다. 이 필드에는 스키마의 최신 개정에 사용된 pandas의 버전이 저장됩니다.

  예제

  ```python
  >>> from json import loads, dumps
  >>> df = pd.DataFrame(
  ...     [["a", "b"], ["c", "d"]],
  ...     index=["row 1", "row 2"],
  ...     columns=["col 1", "col 2"],
  ... )
  ```

  ```python
  >>> result = df.to_json(orient="split")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  {
      "columns": [
          "col 1",
          "col 2"
      ],
      "index": [
          "row 1",
          "row 2"
      ],
      "data": [
          [
              "a",
              "b"
          ],
          [
              "c",
              "d"
          ]
      ]
  }
  ```

  `'records'` 형식의 JSON을 사용한 Dataframe 인코딩/디코딩. 이 인코딩에서는 인덱스 레이블이 보존되지 않는다는 점에 유의하세요.

  ```python
  >>> result = df.to_json(orient="records")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  [
      {
          "col 1": "a",
          "col 2": "b"
      },
      {
          "col 1": "c",
          "col 2": "d"
      }
  ]
  ```

  `orient="records"`인 Series는 인덱스 레이블 없이 값만 담은 JSON 배열로 인코딩됩니다. `lines=True`이면 각 값을 별도의 줄에 씁니다.

  ```python
  >>> ser = pd.Series([1, 2, 3])
  >>> ser.to_json(orient="records")
  '[1,2,3]'
  >>> ser.to_json(orient="records", lines=True)
  '1\n2\n3\n'
  ```

  Series에서 기본값 `orient="index"`는 인덱스 레이블을 값에 매핑하고, `orient="split"`에는 DataFrame의 ‘columns’ 대신 ‘name’ 항목이 있습니다.

  ```python
  >>> ser.to_json()
  '{"0":1,"1":2,"2":3}'
  >>> ser.to_json(orient="split")
  '{"name":null,"index":[0,1,2],"data":[1,2,3]}'
  ```

  `'index'` 형식의 JSON을 사용한 Dataframe 인코딩/디코딩:

  ```python
  >>> result = df.to_json(orient="index")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  {
      "row 1": {
          "col 1": "a",
          "col 2": "b"
      },
      "row 2": {
          "col 1": "c",
          "col 2": "d"
      }
  }
  ```

  `'columns'` 형식의 JSON을 사용한 DataFrame의 인코딩/디코딩입니다.

  ```python
  >>> result = df.to_json(orient="columns")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  {
      "col 1": {
          "row 1": "a",
          "row 2": "c"
      },
      "col 2": {
          "row 1": "b",
          "row 2": "d"
      }
  }
  ```

  `'values'` 형식의 JSON을 사용한 DataFrame의 인코딩/디코딩입니다.

  ```python
  >>> result = df.to_json(orient="values")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  [
      [
          "a",
          "b"
      ],
      [
          "c",
          "d"
      ]
  ]
  ```

  Table Schema를 사용한 인코딩입니다.

  ```python
  >>> result = df.to_json(orient="table")
  >>> parsed = loads(result)
  >>> dumps(parsed, indent=4)
  {
      "schema": {
          "fields": [
              {
                  "name": "index",
                  "type": "string"
              },
              {
                  "name": "col 1",
                  "type": "string"
              },
              {
                  "name": "col 2",
                  "type": "string"
              }
          ],
          "primaryKey": [
              "index"
          ],
          "pandas_version": "1.4.0"
      },
      "data": [
          {
              "index": "row 1",
              "col 1": "a",
              "col 2": "b"
          },
          {
              "index": "row 2",
              "col 1": "c",
              "col 2": "d"
          }
      ]
  }
  ```
