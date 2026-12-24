<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_excel

**pandas.read_excel(*io*, *sheet_name=0*, *, *header=0*, *names=None*, *index_col=None*, *usecols=None*, *dtype=None*, *engine=None*, *converters=None*, *true_values=None*, *false_values=None*, *skiprows=None*, *nrows=None*, *na_values=None*, *keep_default_na=True*, *na_filter=True*, *verbose=False*, *parse_dates=False*, *date_format=None*, *thousands=None*, *decimal='.'*, *comment=None*, *skipfooter=0*, *storage_options=None*, *dtype_backend=<no_default>*, *engine_kwargs=None*)**
  Excel 파일을 `DataFrame`으로 읽습니다.

  로컬 파일 시스템이나 URL에서 읽는 xls, xlsx, xlsm, xlsb, odf, ods, odt 파일 확장자를 지원합니다. 단일 시트 또는 시트 목록을 읽는 옵션을 지원합니다.

  이 함수에는 파일 형식에 따라 외부 라이브러리가 필요합니다. 아래의 `engine` 매개변수를 참고하세요.

  **매개변수:**
    **io : str, ExcelFile, 워크북 객체, 경로 객체 또는 파일류 객체**
      유효한 문자열 경로는 모두 사용할 수 있습니다. 문자열은 URL이어도 됩니다. 유효한 URL 스킴으로는 http, ftp, s3, file이 있습니다. file URL에는 호스트가 있어야 합니다. 로컬 파일은 `file://localhost/path/to/table.xlsx`와 같이 쓸 수 있습니다.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

      경로 객체를 전달하려는 경우 pandas는 모든 `os.PathLike`를 받습니다.

      파일류 객체란 `read()` 메서드가 있는 객체를 말하며, 파일 핸들(예: 내장 `open` 함수로 얻은 것)이나 `StringIO` 등이 있습니다.

      `openpyxl.Workbook`처럼 지원되는 엔진의 라이브러리에서 만든 워크북 객체는 해당 엔진으로 읽습니다.

    **sheet_name : str, int, list, or None, default 0**
      시트 이름에는 문자열을 사용합니다. 정수는 0부터 시작하는 시트 위치에 사용합니다(차트 시트는 시트 위치로 세지 않습니다). 여러 시트를 요청하려면 문자열/정수의 리스트를 사용합니다. `None`이면 각 시트의 DataFrame을 담은 딕셔너리를 반환합니다.

      사용할 수 있는 경우는 다음과 같습니다.

      - 기본값 `0`: 첫 번째 시트를 DataFrame으로 읽습니다.
      - `1`: 두 번째 시트를 DataFrame으로 읽습니다.
      - `"Sheet1"`: 이름이 “Sheet1”인 시트를 불러옵니다.
      - `[0, 1, "Sheet5"]`: 첫 번째 시트, 두 번째 시트, 이름이 “Sheet5”인 시트를 DataFrame의 dict로 불러옵니다.
      - `None`: 각 시트의 DataFrame을 담은 딕셔너리를 반환합니다.

    **header : int, list of int, default 0**
      구문 분석한 DataFrame의 열 레이블로 사용할 행(0부터 시작)입니다. 정수 리스트를 전달하면 해당 행 위치들이 `MultiIndex`로 결합됩니다. 헤더가 없으면 None을 사용하세요.

    **names : array-like, default None**
      사용할 열 이름의 리스트입니다. 파일에 헤더 행이 없으면 header=None을 명시적으로 전달해야 합니다.

    **index_col : int, str, list of int, default None**
      DataFrame의 행 레이블로 사용할 열(0부터 시작)입니다. 그런 열이 없으면 None을 전달하세요. 리스트를 전달하면 해당 열들이 `MultiIndex`로 결합됩니다. `usecols`로 데이터의 부분 집합을 선택한 경우 index_col은 그 부분 집합을 기준으로 합니다.

      `merged_cells=True`일 때 `to_excel`과의 왕복 변환이 가능하도록 결측값은 앞의 값으로 채워집니다. 결측값이 앞의 값으로 채워지지 않게 하려면 `index_col` 대신 데이터를 읽은 뒤 `set_index`를 사용하세요.

      `header`가 두 개 이상의 행으로 된 리스트(`MultiIndex` 열)이면, `to_excel`이 쓰는 것처럼 마지막 헤더 행 다음 행에 인덱스 이름이 있을 것으로 예상합니다(인덱스에 이름이 없으면 빈 행입니다). 이 구분 행이 없는 파일은 첫 번째 데이터 행이 인덱스 이름으로 쓰여 사라질 수 있습니다. 자세한 내용은 [사용자 가이드](../../user_guide/io.md#io-excel-reading-multiindex)를 참고하세요.

    **usecols : str, list-like, or callable, default None**
      - None이면 모든 열을 구문 분석합니다.
      - str이면 쉼표로 구분된 Excel 열 문자와 열 범위의 목록을 나타냅니다(예: “A:E” 또는 “A,C,E:F”). 범위는 양 끝을 포함합니다.
      - int의 리스트이면 구문 분석할 열 번호(0부터 시작)의 목록을 나타냅니다.
      - 문자열의 리스트이면 구문 분석할 열 이름의 목록을 나타냅니다.
      - 콜러블이면 각 열 이름에 대해 평가하여 콜러블이 `True`를 반환하는 열을 구문 분석합니다.

      위의 동작에 따라 열의 부분 집합을 반환합니다. 요소의 순서는 무시되므로 `usecols=[0, 1]`은 `[1, 0]`과 같습니다. 요소의 순서를 유지하면서 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 만들려면, 열을 `['foo', 'bar']` 순서로 얻을 때는 `pd.read_excel(path, usecols=['foo', 'bar'])[['foo', 'bar']]`를, `['bar', 'foo']` 순서로 얻을 때는 `pd.read_excel(path, usecols=['foo', 'bar'])[['bar', 'foo']]`를 사용하세요.

    **dtype : 타입 이름 또는 열 -> 타입의 dict, default None**
      데이터 또는 열의 데이터 타입입니다. 예: {‘a’: np.float64, ‘b’: np.int32}. dtype을 해석하지 않고 Excel에 저장된 그대로 데이터를 보존하려면 `object`를 사용하세요. 이 경우 결과는 반드시 `object` dtype이 됩니다. `dtype`을 지정해도 결측값을 구문 분석하는 방식은 바뀌지 않습니다. 결측으로 인식된 값(`na_values`와 `keep_default_na` 참고)은 요청한 `dtype`으로 변환되지 않고 여전히 `NaN`(또는 해당 dtype의 NA 값)으로 읽힙니다. converters를 지정하면 dtype 변환 대신 converters가 적용됩니다. `None`을 사용하면 데이터를 바탕으로 각 열의 dtype을 추론합니다.

    **engine : {‘openpyxl’, ‘calamine’, ‘odf’, ‘pyxlsb’, ‘xlrd’}, default None**
      엔진 호환성은 다음과 같습니다.

      - `openpyxl`은 최신 Excel 파일 형식을 지원합니다.
      - `calamine`은 Excel(.xls, .xlsx, .xlsm, .xlsb) 및 OpenDocument(.ods) 파일 형식을 지원합니다.
      - `odf`는 OpenDocument 파일 형식(.odf, .ods, .odt)을 지원합니다.
      - `pyxlsb`는 바이너리 Excel 파일을 지원합니다.
      - `xlrd`는 구형 Excel 파일(.xls)을 지원합니다.

      `engine=None`이면 다음 논리에 따라 엔진을 결정합니다.

      - `io`가 워크북 객체이면 그것을 만든 엔진이 사용됩니다.
      - 그렇지 않고 `path_or_buffer`가 OpenDocument 형식(.odf, .ods, .odt)이면 [odf](https://pypi.org/project/odfpy/)가 사용됩니다.
      - 그렇지 않고 `path_or_buffer`가 xls 형식이면 `xlrd`가 사용됩니다.
      - 그렇지 않고 `path_or_buffer`가 xlsb 형식이면 `pyxlsb`가 사용됩니다.
      - 그 밖의 경우에는 `openpyxl`이 사용됩니다.

      버전 3.1.0부터 폐지됨: xlsx/xlsm 파일의 기본 엔진은 향후 버전에서 `openpyxl`에서 `calamine`으로 바뀝니다. 현재 동작을 유지하려면 `engine`을 명시적으로 전달하거나 `io.excel.xlsx.reader` 옵션을 설정하세요(xlsm 파일은 xlsx로 형식이 감지됩니다).

    **converters : dict, default None**
      특정 열의 값을 변환하는 함수의 dict입니다. 키는 정수 또는 열 레이블일 수 있고, 값은 Excel 셀 내용이라는 입력 인수 하나를 받아 변환된 내용을 반환하는 함수입니다.

    **true_values : list, default None**
      True로 간주할 값입니다.

    **false_values : list, default None**
      False로 간주할 값입니다.

    **skiprows : list-like, int, or callable, optional**
      건너뛸 줄 번호(0부터 시작) 또는 파일 시작 부분에서 건너뛸 줄 수(int)입니다. 콜러블인 경우 행 인덱스에 대해 콜러블 함수를 평가하며, 행을 건너뛰어야 하면 True를, 그렇지 않으면 False를 반환해야 합니다. 유효한 콜러블 인수의 예로는 `lambda x: x in [0, 2]`가 있습니다.

    **nrows : int, default None**
      구문 분석할 행 수입니다. 헤더 행은 포함하지 않습니다.

    **na_values : scalar, str, list-like, or dict, default None**
      NA/NaN으로 인식할 추가 문자열입니다. dict를 전달하면 열별 NA 값을 지정합니다. 기본적으로 다음 값이 NaN으로 해석됩니다: ‘’, ‘#N/A’, ‘#N/A N/A’, ‘#NA’, ‘-1.#IND’, ‘-1.#QNAN’, ‘-NaN’, ‘-nan’, ‘1.#IND’, ‘1.#QNAN’, ‘<NA>’, ‘N/A’, ‘NA’, ‘NULL’, ‘NaN’, ‘None’, ‘n/a’, ‘nan’, ‘null’.

    **keep_default_na : bool, default True**
      데이터를 파싱할 때 기본 NaN 값을 포함할지 여부입니다. `na_values`를 전달했는지에 따라 동작은 다음과 같습니다.

      - `keep_default_na`가 True이고 `na_values`를 지정하면, 구문 분석에 사용하는 기본 NaN 값에 `na_values`가 추가됩니다.
      - `keep_default_na`가 True이고 `na_values`를 지정하지 않으면, 기본 NaN 값만 구문 분석에 사용됩니다.
      - `keep_default_na`가 False이고 `na_values`를 지정하면, `na_values`에 지정한 NaN 값만 구문 분석에 사용됩니다.
      - `keep_default_na`가 False이고 `na_values`를 지정하지 않으면, 어떤 문자열도 NaN으로 구문 분석되지 않습니다.

      na_filter를 False로 전달하면 `keep_default_na`와 `na_values` 매개변수는 무시된다는 점에 유의하세요.

    **na_filter : bool, default True**
      결측값 표시(빈 문자열과 na_values의 값)를 감지합니다. NA가 전혀 없는 데이터에서 `na_filter=False`를 전달하면 큰 파일을 읽는 성능이 향상될 수 있습니다.

    **verbose : bool, default False**
      숫자가 아닌 열에 넣은 NA 값의 수를 표시합니다.

    **parse_dates : bool, list-like, or dict, default False**
      동작은 다음과 같습니다.

      - `bool`. True이면 -> 인덱스의 구문 분석을 시도합니다.
      - int 또는 이름의 `list`. 예: [1, 2, 3]이면 -> 1, 2, 3번 열을 각각 별도의 날짜 열로 구문 분석을 시도합니다.
      - 리스트의 `list`. 예: [[1, 3]]이면 -> 1번 열과 3번 열을 결합하여 하나의 날짜 열로 구문 분석합니다.
      - `dict`, 예: {‘foo’ : [1, 3]} -> 1, 3번 열을 날짜로 구문 분석하고 결과의 이름을 ‘foo’로 지정합니다.

      열이나 인덱스에 구문 분석할 수 없는 날짜가 있으면, 해당 열이나 인덱스 전체가 변경되지 않은 채 object 데이터 타입으로 반환됩니다. 일부 셀을 날짜로 구문 분석하지 않으려면 Excel에서 해당 셀의 타입을 “Text”로 변경하세요. 표준이 아닌 datetime 구문 분석에는 `pd.read_excel` 후에 `pd.to_datetime`을 사용하세요.

      참고: iso8601 형식의 날짜에는 빠른 경로가 있습니다.

    **date_format : str 또는 열 -> 형식의 딕셔너리, 기본값 `None`**
      `parse_dates`와 함께 사용하면 이 형식에 따라 날짜를 파싱합니다. 더 복잡한 경우에는 `object`로 읽어 들인 다음 필요에 따라 [`to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")을 적용하세요.

      버전 2.0.0에 추가.

    **thousands : str, default None**
      문자열 열을 숫자로 구문 분석할 때 사용할 천 단위 구분자입니다. 이 매개변수는 Excel에 TEXT로 저장된 열에만 필요하며, 숫자 열은 표시 형식과 관계없이 자동으로 구문 분석된다는 점에 유의하세요.

    **decimal : str, default ‘.’**
      문자열 열을 숫자로 구문 분석할 때 소수점으로 인식할 문자입니다. 이 매개변수는 Excel에 TEXT로 저장된 열에만 필요하며, 숫자 열은 표시 형식과 관계없이 자동으로 구문 분석된다는 점에 유의하세요(예: 유럽 데이터에는 ‘,’ 사용).

    **comment : str, default None**
      줄의 나머지 부분을 주석으로 처리합니다. 입력 파일의 주석을 나타내려면 이 인수에 하나 이상의 문자를 전달하세요. 주석 문자열과 현재 줄 끝 사이의 모든 데이터는 무시됩니다.

    **skipfooter : int, default 0**
      끝부분에서 건너뛸 행입니다(0부터 시작).

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

    **engine_kwargs : dict, optional**
      Excel 엔진에 전달되는 임의의 키워드 인수입니다.

  **반환값:**
    **DataFrame 또는 DataFrame의 dict**
      전달된 Excel 파일에서 만든 DataFrame입니다. DataFrame의 dict가 반환되는 경우에 대한 자세한 내용은 sheet_name 인수의 참고 사항을 보세요.

  더 보기

  **[`DataFrame.to_excel`](pandas.DataFrame.to_excel.md#pandas.DataFrame.to_excel "pandas.DataFrame.to_excel")**
    DataFrame을 Excel 파일로 씁니다.

  **[`DataFrame.to_csv`](pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")**
    DataFrame을 쉼표로 구분된 값(csv) 파일로 씁니다.

  **[`read_csv`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")**
    쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다.

  **[`read_fwf`](https://pandas.pydata.org/docs/reference/api/pandas.read_fwf.html#pandas.read_fwf "(pandasref에서)")**
    고정 폭 형식의 줄로 이루어진 테이블을 DataFrame으로 읽습니다.

  비고

  각 Excel 엔진에 사용되는 메서드에 대한 구체적인 정보는 pandas [사용자 가이드](../../user_guide/io.md#io-excel-reader)를 참고하세요.

  예제

  파일 이름을 나타내는 문자열이나 열린 파일 객체를 사용하여 파일을 읽을 수 있습니다.

  ```python
  >>> pd.read_excel("tmp.xlsx", index_col=0)
         Name  Value
  0   string1      1
  1   string2      2
  2  #Comment      3
  ```

  ```python
  >>> pd.read_excel(open("tmp.xlsx", "rb"), sheet_name="Sheet3")
     Unnamed: 0      Name  Value
  0           0   string1      1
  1           1   string2      2
  2           2  #Comment      3
  ```

  인덱스와 헤더는 index_col과 header 인수로 지정할 수 있습니다.

  ```python
  >>> pd.read_excel("tmp.xlsx", index_col=None, header=None)
       0         1      2
  0  NaN      Name  Value
  1  0.0   string1      1
  2  1.0   string2      2
  3  2.0  #Comment      3
  ```

  열 타입은 추론되지만 명시적으로 지정할 수 있습니다.

  ```python
  >>> pd.read_excel(
  ...     "tmp.xlsx", index_col=0, dtype={"Name": str, "Value": float}
  ... )
         Name  Value
  0   string1    1.0
  1   string2    2.0
  2  #Comment    3.0
  ```

  True, False, NA 값과 천 단위 구분자에는 기본값이 있지만, 이것도 명시적으로 지정할 수 있습니다. 원하는 값을 문자열이나 문자열 리스트로 제공하세요!

  ```python
  >>> pd.read_excel(
  ...     "tmp.xlsx", index_col=0, na_values=["string1", "string2"]
  ... )
         Name  Value
  0       NaN      1
  1       NaN      2
  2  #Comment      3
  ```

  Excel 입력 파일의 주석 줄은 `comment` kwarg를 사용하여 건너뛸 수 있습니다.

  ```python
  >>> pd.read_excel("tmp.xlsx", index_col=0, comment="#")
        Name  Value
  0  string1    1.0
  1  string2    2.0
  2     None    NaN
  ```
