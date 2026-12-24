<!-- 원문: https://pandas.pydata.org/docs/user_guide/io.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 입출력 도구(텍스트, CSV, HDF5 등)

pandas 입출력 API는 [`pandas.read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")처럼 접근하며 일반적으로 pandas 객체를 반환하는 최상위 `reader` 함수의 모음입니다. 대응하는 `writer` 함수는 [`DataFrame.to_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_csv.html#pandas.DataFrame.to_csv "(pandasref에서)")처럼 접근하는 객체 메서드입니다. 아래는 사용할 수 있는 `readers`와 `writers`를 담은 표입니다.

| 형식 종류 | 데이터 설명 | 리더 | 라이터 |
| --- | --- | --- | --- |
| 텍스트 | [CSV](https://en.wikipedia.org/wiki/Comma-separated_values) | [read_csv](#io-read-csv-table) | [to_csv](#io-store-in-csv) |
| 텍스트 | 고정 너비 텍스트 파일 | [read_fwf](#io-fwf-reader) | NA |
| 텍스트 | [JSON](https://www.json.org/) | [read_json](#io-json-reader) | [to_json](#io-json-writer) |
| 텍스트 | [HTML](https://en.wikipedia.org/wiki/HTML) | [read_html](#io-read-html) | [to_html](#io-html) |
| 텍스트 | [LaTeX](https://en.wikipedia.org/wiki/LaTeX) | NA | [Styler.to_latex](#io-latex) |
| 텍스트 | [XML](https://www.w3.org/standards/xml/core) | [read_xml](#io-read-xml) | [to_xml](#io-xml) |
| 텍스트 | 로컬 클립보드 | [read_clipboard](#io-clipboard) | [to_clipboard](#io-clipboard) |
| 바이너리 | [MS Excel](https://en.wikipedia.org/wiki/Microsoft_Excel) | [read_excel](#io-excel-reader) | [to_excel](#io-excel-writer) |
| 바이너리 | [OpenDocument](http://opendocumentformat.org) | [read_excel](#io-ods) | NA |
| 바이너리 | [HDF5 형식](https://support.hdfgroup.org/documentation/hdf5/latest/_intro_h_d_f5.html) | [read_hdf](#io-hdf5) | [to_hdf](#io-hdf5) |
| 바이너리 | [Feather 형식](https://github.com/wesm/feather) | [read_feather](#io-feather) | [to_feather](#io-feather) |
| 바이너리 | [Parquet 형식](https://parquet.apache.org/) | [read_parquet](#io-parquet) | [to_parquet](#io-parquet) |
| 바이너리 | [Apache Iceberg](https://iceberg.apache.org/) | [read_iceberg](#io-iceberg) | [to_iceberg](#io-iceberg) |
| 바이너리 | [ORC 형식](https://orc.apache.org/) | [read_orc](#io-orc) | [to_orc](#io-orc) |
| 바이너리 | [Stata](https://en.wikipedia.org/wiki/Stata) | [read_stata](#io-stata-reader) | [to_stata](#io-stata-writer) |
| 바이너리 | [SAS](https://en.wikipedia.org/wiki/SAS_(software)) | [read_sas](#io-sas-reader) | NA |
| 바이너리 | [SPSS](https://en.wikipedia.org/wiki/SPSS) | [read_spss](#io-spss-reader) | NA |
| 바이너리 | [Python Pickle 형식](https://docs.python.org/3/library/pickle.html) | [read_pickle](#io-pickle) | [to_pickle](#io-pickle) |
| SQL | [SQL](https://en.wikipedia.org/wiki/SQL) | [read_sql](#io-sql) | [to_sql](#io-sql) |

[여기](#io-perf)에서 이러한 입출력 메서드 일부의 비공식 성능 비교를 볼 수 있습니다.

참고

`StringIO` 클래스를 사용하는 예제에서는 Python 3의 경우 `from io import StringIO`로 임포트하세요.

## CSV와 텍스트 파일

텍스트 파일(플랫 파일이라고도 함)을 읽는 주력 함수는 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")입니다. 몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-csv)을 참고하세요.

### 파싱 옵션

[`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")는 다음과 같은 일반적인 인수를 받습니다.

#### 기본

**filepath_or_buffer여러 가지**
  파일 경로([`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)"), [`pathlib.Path`](../../python/library/pathlib.md#pathlib.Path "(in Python v3.15)")), URL(http, ftp, S3 위치 포함), 또는 `read()` 메서드가 있는 모든 객체(예: 열린 파일이나 [`StringIO`](../../python/library/io.md#io.StringIO "(in Python v3.15)")).

**sepstr, [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")에서는 기본값 `','`, [`read_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html#pandas.read_table "(pandasref에서)")에서는 `\t`**
  사용할 구분자입니다. `sep=None`은 Python의 내장 스니퍼 도구인 [`csv.Sniffer`](../../python/library/csv.md#csv.Sniffer "(in Python v3.15)")로 파일의 첫 번째 유효한 행에서 구분자를 감지합니다. 이는 Python 파싱 엔진에서만 지원되며 자동으로 이 엔진이 사용됩니다. 또한 길이가 1자보다 길고 `'\s+'`와 다른 구분자는 정규 표현식으로 해석되며 Python 파싱 엔진을 강제로 사용하게 합니다. 정규식 구분자는 따옴표로 묶인 데이터를 무시하기 쉽다는 점에 유의하세요. 정규식 예: `'\\r\\t'`.

**delimiterstr, 선택 사항**
  sep의 다른 인수 이름입니다.

#### 열과 인덱스의 위치와 이름

**headerint 또는 int의 리스트, 기본값 `'infer'`**
  열 이름과 데이터의 시작으로 사용할 행 번호입니다. 기본 동작은 열 이름을 추론하는 것입니다. 이름을 전달하지 않으면 `header=0`과 똑같이 동작하며 파일의 첫 번째 줄에서 열 이름을 추론합니다. 열 이름을 명시적으로 전달하면 `header=None`과 똑같이 동작합니다. 기존 이름을 바꾸려면 `header=0`을 명시적으로 전달하세요.

  header는 열의 MultiIndex를 위한 행 위치를 지정하는 int의 리스트일 수 있습니다(예: `[0,1,3]`). 지정하지 않은 중간 행은 건너뜁니다(이 예에서는 2를 건너뜀). 이 매개변수는 `skip_blank_lines=True`이면 주석 줄과 빈 줄을 무시하므로, header=0은 파일의 첫 번째 줄이 아니라 데이터의 첫 번째 줄을 뜻합니다.

**names배열 유사 객체, 기본값 `None`**
  사용할 열 이름의 리스트입니다. 파일에 머리글 행이 없으면 `header=None`을 명시적으로 전달해야 합니다. 이 리스트에는 중복이 허용되지 않습니다.

**index_colint, str, int / str의 시퀀스, 또는 False, 선택 사항, 기본값 `None`**
  `DataFrame`의 행 레이블로 사용할 열입니다. 문자열 이름이나 열 인덱스로 지정합니다. int / str의 시퀀스를 지정하면 MultiIndex가 사용됩니다.

  참고

  `index_col=False`는 pandas가 첫 번째 열을 인덱스로 사용하지 *않도록* 강제하는 데 사용할 수 있습니다. 예를 들어 각 줄 끝에 구분자가 있는 잘못된 형식의 파일이 있을 때입니다.

  기본값 `None`은 pandas가 추측하도록 지시합니다. 열 머리글 행의 필드 수가 데이터 파일 본문의 필드 수와 같으면 기본 인덱스가 사용됩니다. 본문의 필드 수가 더 많으면, 본문에 남은 필드 수가 머리글의 필드 수와 같아지도록 처음 열들이 인덱스로 사용됩니다.

  머리글 뒤의 첫 번째 행을 사용해 인덱스로 들어갈 열의 수를 결정합니다. 이후 행의 열 수가 첫 번째 행보다 적으면 `NaN`으로 채웁니다.

  이는 `usecols`로 피할 수 있습니다. 그러면 열을 있는 그대로 취하고 뒤쪽 데이터는 무시합니다.

**usecols리스트 유사 객체 또는 콜러블, 기본값 `None`**
  열의 일부를 반환합니다. 리스트 유사 객체이면 모든 요소가 위치(즉 문서 열에 대한 정수 인덱스)이거나, 사용자가 `names`로 제공하거나 문서 머리글 행에서 추론한 열 이름에 해당하는 문자열이어야 합니다. `names`가 주어지면 문서 머리글 행은 고려하지 않습니다. 예를 들어 유효한 리스트 유사 `usecols` 매개변수는 `[0, 1, 2]`나 `['foo', 'bar', 'baz']`입니다.

  요소의 순서는 무시되므로 `usecols=[0, 1]`은 `[1, 0]`과 같습니다. 요소 순서를 유지하면서 `data`로 DataFrame을 만들려면 `['foo', 'bar']` 순서의 열에는 `pd.read_csv(data, usecols=['foo', 'bar'])[['foo', 'bar']]`를, `['bar', 'foo']` 순서에는 `pd.read_csv(data, usecols=['foo', 'bar'])[['bar', 'foo']]`를 사용하세요.

  콜러블이면 콜러블 함수를 열 이름에 대해 평가해, 함수가 True로 평가되는 이름을 반환합니다.

  ```ipython
  In [1]: import pandas as pd

  In [2]: from io import StringIO

  In [3]: data = "col1,col2,col3\na,b,1\na,b,2\nc,d,3"

  In [4]: pd.read_csv(StringIO(data))
  Out[4]: 
    col1 col2  col3
  0    a    b     1
  1    a    b     2
  2    c    d     3

  In [5]: pd.read_csv(StringIO(data), usecols=lambda x: x.upper() in ["COL1", "COL3"])
  Out[5]: 
    col1  col3
  0    a     1
  1    a     2
  2    c     3
  ```

  c 엔진을 사용할 때 이 매개변수를 사용하면 파싱 시간이 훨씬 빨라지고 메모리 사용량이 줄어듭니다. Python 엔진은 데이터를 먼저 불러온 다음 어떤 열을 삭제할지 결정합니다.

#### 일반 파싱 구성

**dtype타입 이름 또는 열 -> 타입의 딕셔너리, 기본값 `None`**
  데이터 또는 열의 데이터 타입입니다. 예: `{'a': np.float64, 'b': np.int32, 'c': 'Int64'}`. dtype을 해석하지 않고 유지하려면 적절한 `na_values` 설정과 함께 `str`이나 `object`를 사용하세요. converters를 지정하면 dtype 변환 대신 converters가 적용됩니다. defaultdict를 입력으로 지정하면 명시적으로 나열하지 않은 열의 dtype은 그 기본값이 결정합니다.

**dtype_backend{“numpy_nullable”, “pyarrow”}, 기본값은 NumPy 기반 DataFrame**
  사용할 dtype_backend입니다. 예를 들어 DataFrame이 NumPy 배열을 가질지 정합니다. “numpy_nullable”로 설정하면 널 허용 구현이 있는 모든 dtype에 널 허용 dtype을 사용하고, “pyarrow”로 설정하면 모든 dtype에 pyarrow를 사용합니다.

  dtype_backend는 아직 실험적입니다.

  버전 2.0에 추가.

**engine{`'c'`, `'python'`, `'pyarrow'`}**
  사용할 파서 엔진입니다. C 엔진과 pyarrow 엔진이 더 빠르고, python 엔진은 현재 기능이 더 완전합니다. pyarrow 엔진은 멀티스레드로 동작하며, C 엔진은 [충분히 큰 파일](#io-csv-parallel)을 병렬로 읽습니다. “pyarrow” 엔진의 일부 기능은 지원되지 않거나 올바르게 동작하지 않을 수 있습니다.

**convertersdict, 기본값 `None`**
  특정 열의 값을 변환하는 함수의 딕셔너리입니다. 키는 정수나 열 레이블일 수 있습니다. 함수는 파일에서 읽은 원시 텍스트에 적용되므로 빈 필드는 빈 문자열 `''`로 전달됩니다. 그런 다음 함수가 반환한 값에 `na_values`와 `keep_default_na`가 적용됩니다.

**true_valueslist, 기본값 `None`**
  `True`로 간주할 값입니다.

**false_valueslist, 기본값 `None`**
  `False`로 간주할 값입니다.

**skipinitialspaceboolean, 기본값 `False`**
  구분자 뒤의 공백을 건너뜁니다.

**skiprows리스트 유사 객체 또는 정수, 기본값 `None`**
  파일 시작 부분에서 건너뛸 줄 번호(0부터 시작) 또는 건너뛸 줄 수(int)입니다.

  콜러블이면 콜러블 함수를 행 인덱스에 대해 평가해, 행을 건너뛰어야 하면 True를, 그렇지 않으면 False를 반환합니다.

  ```ipython
  In [6]: data = "col1,col2,col3\na,b,1\na,b,2\nc,d,3"

  In [7]: pd.read_csv(StringIO(data))
  Out[7]: 
    col1 col2  col3
  0    a    b     1
  1    a    b     2
  2    c    d     3

  In [8]: pd.read_csv(StringIO(data), skiprows=lambda x: x % 2 != 0)
  Out[8]: 
    col1 col2  col3
  0    a    b     2
  ```

**skipfooterint, 기본값 `0`**
  파일 끝에서 건너뛸 줄 수입니다(engine=’c’에서는 지원되지 않음).

**nrowsint, 기본값 `None`**
  읽을 파일의 행 수입니다. 큰 파일의 일부를 읽을 때 유용합니다.

**low_memoryboolean, 기본값 `True`**
  내부적으로 파일을 청크로 나누어 처리해 파싱 중 메모리 사용량을 줄이지만, 타입 추론이 섞일 수 있습니다. 섞인 타입이 없도록 하려면 `False`로 설정하거나 `dtype` 매개변수로 타입을 지정하세요. 이와 관계없이 파일 전체가 하나의 `DataFrame`으로 읽힌다는 점에 유의하세요. 데이터를 청크로 반환하려면 `chunksize`나 `iterator` 매개변수를 사용하세요. (C 파서에서만 유효함)

**memory_mapboolean, 기본값 False**
  `filepath_or_buffer`에 파일 경로를 제공하면 파일 객체를 메모리에 직접 매핑하고 거기서 데이터에 직접 접근합니다. 이 옵션을 사용하면 입출력 오버헤드가 없어지므로 성능이 향상될 수 있습니다.

#### NA와 결측 데이터 처리

**na_values스칼라, str, 리스트 유사 객체, 또는 dict, 기본값 `None`**
  NA/NaN으로 인식할 추가 문자열입니다. 딕셔너리를 전달하면 열별로 특정한 NA 값을 지정합니다. 기본적으로 NaN으로 해석되는 값의 목록은 아래의 [na 값 상수](#io-navaluesconst)를 참고하세요.

**keep_default_naboolean, 기본값 `True`**
  데이터를 파싱할 때 기본 NaN 값을 포함할지 여부입니다. `na_values`를 전달했는지에 따라 동작은 다음과 같습니다.

  - `keep_default_na`가 `True`이고 `na_values`를 지정하면, 파싱에 사용하는 기본 NaN 값에 `na_values`가 추가됩니다.
  - `keep_default_na`가 `True`이고 `na_values`를 지정하지 않으면, 기본 NaN 값만 파싱에 사용합니다.
  - `keep_default_na`가 `False`이고 `na_values`를 지정하면, `na_values`로 지정한 NaN 값만 파싱에 사용합니다.
  - `keep_default_na`가 `False`이고 `na_values`를 지정하지 않으면, 어떤 문자열도 NaN으로 파싱하지 않습니다.

  `na_filter`를 `False`로 전달하면 `keep_default_na`와 `na_values` 매개변수는 무시된다는 점에 유의하세요.

**na_filterboolean, 기본값 `True`**
  결측값 표시(빈 문자열과 na_values의 값)를 감지합니다. NA가 전혀 없는 데이터에서 `na_filter=False`를 전달하면 큰 파일을 읽는 성능이 향상될 수 있습니다.

**verboseboolean, 기본값 `False`**
  숫자가 아닌 열에 넣은 NA 값의 수를 표시합니다.

**skip_blank_linesboolean, 기본값 `True`**
  `True`이면 빈 줄을 NaN 값으로 해석하지 않고 건너뜁니다.

#### 날짜 시간 처리

**parse_datesboolean 또는 int나 이름의 리스트, 기본값 `False`.**
  - `True` -> 인덱스를 파싱하려고 시도합니다.
  - `[1, 2, 3]` -> 열 1, 2, 3을 각각 별도의 날짜 열로 파싱하려고 시도합니다.

  참고

  iso8601 형식의 날짜에는 빠른 경로가 있습니다.

**date_formatstr 또는 열 -> 형식의 딕셔너리, 기본값 `None`**
  `parse_dates`와 함께 사용하면 이 형식에 따라 날짜를 파싱합니다. 더 복잡한 경우에는 `object`로 읽어 들인 다음 필요에 따라 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")을 적용하세요.

  버전 2.0.0에 추가.

**dayfirstboolean, 기본값 `False`**
  DD/MM 형식의 날짜, 국제 및 유럽 형식.

**cache_datesboolean, 기본값 True**
  True이면 변환된 고유 날짜의 캐시를 사용해 datetime 변환을 적용합니다. 중복된 날짜 문자열, 특히 시간대 오프셋이 있는 문자열을 파싱할 때 속도가 크게 향상될 수 있습니다.

#### 반복

**iteratorboolean, 기본값 `False`**
  반복하거나 `get_chunk()`로 청크를 가져오기 위한 `TextFileReader` 객체를 반환합니다.

**chunksizeint, 기본값 `None`**
  반복을 위한 `TextFileReader` 객체를 반환합니다. 아래의 [반복과 청크](#io-chunking)를 참고하세요.

#### 따옴표, 압축, 파일 형식

**compression{`'infer'`, `'gzip'`, `'bz2'`, `'zip'`, `'xz'`, `'zstd'`, `None`, `dict`}, 기본값 `'infer'`**
  디스크에 있는 데이터를 즉석에서 압축 해제하기 위한 것입니다. ‘infer’이면 `filepath_or_buffer`가 각각 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’로 끝나는 경로 유사 객체일 때 gzip, bz2, zip, xz, zstandard를 사용하고, 그렇지 않으면 압축을 해제하지 않습니다. ‘zip’을 사용하면 ZIP 파일에 읽을 데이터 파일이 하나만 들어 있어야 합니다. 압축을 해제하지 않으려면 `None`으로 설정하세요. `'method'` 키를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`} 중 하나로 설정한 딕셔너리일 수도 있으며, 다른 키-값 쌍은 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdDecompressor`로 전달됩니다. 예를 들어 더 빠르게 압축하고 재현 가능한 gzip 아카이브를 만들려면 `compression={'method': 'gzip', 'compresslevel': 1, 'mtime': 1}`을 전달할 수 있습니다.

**thousandsstr, 기본값 `None`**
  천 단위 구분자입니다.

**decimalstr, 기본값 `'.'`**
  소수점으로 인식할 문자입니다. 예를 들어 유럽 데이터에는 `','`를 사용합니다.

**float_precisionstring, 기본값 None**
  C 엔진이 부동소수점 값에 사용할 변환기를 지정합니다. 옵션은 일반 변환기를 뜻하는 `None`, 고정밀 변환기를 뜻하는 `high`, 왕복 변환기를 뜻하는 `round_trip`입니다.

**lineterminatorstr(길이 1), 기본값 `None`**
  파일을 줄로 나누는 문자입니다. C 파서에서만 유효합니다.

**quotecharstr(길이 1)**
  따옴표로 묶인 항목의 시작과 끝을 나타내는 데 사용하는 문자입니다. 따옴표로 묶인 항목에는 구분자가 들어갈 수 있으며 이는 무시됩니다.

**quotingint 또는 `csv.QUOTE_*` 인스턴스, 기본값 `0`**
  `csv.QUOTE_*` 상수에 따라 필드의 따옴표 처리 동작을 제어합니다. `QUOTE_MINIMAL`(0), `QUOTE_ALL`(1), `QUOTE_NONNUMERIC`(2), `QUOTE_NONE`(3) 중 하나를 사용하세요.

**doublequoteboolean, 기본값 `True`**
  `quotechar`를 지정하고 `quoting`이 `QUOTE_NONE`이 아닐 때, 필드 **안에** 연속된 두 개의 `quotechar` 요소를 하나의 `quotechar` 요소로 해석할지 나타냅니다.

**escapecharstr(길이 1), 기본값 `None`**
  따옴표 처리가 `QUOTE_NONE`일 때 구분자를 이스케이프하는 데 사용하는 한 글자 문자열입니다.

**commentstr, 기본값 `None`**
  줄의 나머지를 파싱하지 않아야 함을 나타냅니다. 줄의 시작에 있으면 그 줄 전체를 무시합니다. 이 매개변수는 한 글자여야 합니다. (`skip_blank_lines=True`인 한) 빈 줄과 마찬가지로, 완전히 주석 처리된 줄은 `header` 매개변수에서는 무시되지만 `skiprows`에서는 무시되지 않습니다. 예를 들어 `comment='#'`이면, ‘#empty\na,b,c\n1,2,3’을 `header=0`으로 파싱하면 ‘a,b,c’가 머리글로 처리됩니다.

**encodingstr, 기본값 `None`**
  읽거나 쓸 때 UTF에 사용할 인코딩입니다(예: `'utf-8'`). [Python 표준 인코딩 목록](https://docs.python.org/3/library/codecs.html#standard-encodings).

**dialectstr 또는 [`csv.Dialect`](../../python/library/csv.md#csv.Dialect "(in Python v3.15)") 인스턴스, 기본값 `None`**
  이 매개변수를 제공하면 다음 매개변수의 값(기본값이든 아니든)을 재정의합니다: `delimiter`, `doublequote`, `escapechar`, `skipinitialspace`, `quotechar`, `quoting`. 값을 재정의해야 하면 ParserWarning이 발생합니다. 자세한 내용은 [`csv.Dialect`](../../python/library/csv.md#csv.Dialect "(in Python v3.15)") 문서를 참고하세요.

#### 오류 처리

**on_bad_lines(‘error’, ‘warn’, ‘skip’), 기본값 ‘error’**
  잘못된 줄(필드가 너무 많은 줄)을 만났을 때 할 일을 지정합니다. 허용되는 값은 다음과 같습니다.

  - ‘error’, 잘못된 줄을 만나면 ParserError를 발생시킵니다.
  - ‘warn’, 잘못된 줄을 만나면 경고를 출력하고 그 줄을 건너뜁니다.
  - ‘skip’, 잘못된 줄을 만나면 오류나 경고 없이 건너뜁니다.

### 열 데이터 타입 지정하기

`DataFrame` 전체나 개별 열의 데이터 타입을 지정할 수 있습니다.

```ipython
In [9]: import numpy as np

In [10]: data = "a,b,c,d\n1,2,3,4\n5,6,7,8\n9,10,11"

In [11]: print(data)
a,b,c,d
1,2,3,4
5,6,7,8
9,10,11

In [12]: df = pd.read_csv(StringIO(data), dtype=object)

In [13]: df
Out[13]: 
   a   b   c    d
0  1   2   3    4
1  5   6   7    8
2  9  10  11  NaN

In [14]: df["a"][0]
Out[14]: '1'

In [15]: df = pd.read_csv(StringIO(data), dtype={"b": object, "c": np.float64, "d": "Int64"})

In [16]: df.dtypes
Out[16]: 
a      int64
b     object
c    float64
d      Int64
dtype: object
```

다행히 pandas는 열에 `dtype`이 하나만 있도록 보장하는 방법을 둘 이상 제공합니다. 이러한 개념에 익숙하지 않다면 dtype에 관해서는 [여기](basics.md#basics-dtypes)를, pandas의 `object` 변환에 관해서는 [여기](basics.md#basics-object-conversion)를 참고하세요.

예를 들어 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")의 `converters` 인수를 사용할 수 있습니다.

```ipython
In [17]: data = "col_1\n1\n2\n'A'\n4.22"

In [18]: df = pd.read_csv(StringIO(data), converters={"col_1": str})

In [19]: df
Out[19]: 
  col_1
0     1
1     2
2   'A'
3  4.22

In [20]: df["col_1"].apply(type).value_counts()
Out[20]: 
col_1
<class 'str'>    4
Name: count, dtype: int64
```

또는 데이터를 읽어 들인 뒤 [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)") 함수를 사용해 dtype을 강제 변환할 수 있습니다.

```ipython
In [21]: df2 = pd.read_csv(StringIO(data))

In [22]: df2["col_1"] = pd.to_numeric(df2["col_1"], errors="coerce")

In [23]: df2
Out[23]: 
   col_1
0   1.00
1   2.00
2    NaN
3   4.22

In [24]: df2["col_1"].apply(type).value_counts()
Out[24]: 
col_1
<class 'float'>    4
Name: count, dtype: int64
```

이는 유효하게 파싱되는 것을 모두 부동소수점으로 변환하고, 유효하지 않은 것은 `NaN`으로 남깁니다.

결국 섞인 dtype이 들어 있는 열을 어떻게 읽어 들일지는 구체적인 필요에 따라 다릅니다. 위의 경우 비정상 데이터를 `NaN`으로 만들고 싶다면 [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")이 아마 가장 좋은 선택입니다. 그러나 타입에 관계없이 모든 데이터를 강제 변환하고 싶다면 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")의 `converters` 인수를 사용해 볼 만합니다.

참고

경우에 따라 섞인 dtype이 있는 열을 담은 비정상 데이터를 읽어 들이면 일관성 없는 데이터셋이 만들어집니다. pandas가 열의 dtype을 추론하는 데 의존하면, 파싱 엔진은 전체 데이터셋을 한 번에 보지 않고 데이터의 청크마다 dtype을 추론합니다. 그 결과 섞인 dtype의 열이 생길 수 있습니다. 예를 들어

```ipython
In [25]: col_1 = list(range(500000)) + ["a", "b"] + list(range(500000))

In [26]: df = pd.DataFrame({"col_1": col_1})

In [27]: df.to_csv("foo.csv")

In [28]: mixed_df = pd.read_csv("foo.csv")

In [29]: mixed_df["col_1"].apply(type).value_counts()
Out[29]: 
col_1
<class 'int'>    737858
<class 'str'>    262144
Name: count, dtype: int64

In [30]: mixed_df["col_1"].dtype
Out[30]: dtype('O')
```

위 코드의 `mixed_df`는 읽어 들인 데이터의 섞인 dtype 때문에 열의 일부 청크는 `int` dtype을, 나머지는 `str`을 담게 됩니다. 전체 열은 섞인 dtype의 열에 사용되는 `object` `dtype`으로 표시된다는 점에 유의해야 합니다.

`dtype_backend="numpy_nullable"`로 설정하면 모든 열에 널 허용 dtype이 사용됩니다.

```ipython
In [31]: data = """a,b,c,d,e,f,g,h,i,j
   ....: 1,2.5,True,a,,,,,12-31-2019,
   ....: 3,4.5,False,b,6,7.5,True,a,12-31-2019,
   ....: """
   ....: 

In [32]: df = pd.read_csv(StringIO(data), dtype_backend="numpy_nullable", parse_dates=["i"])

In [33]: df
Out[33]: 
   a    b      c  d     e     f     g     h          i     j
0  1  2.5   True  a  <NA>  <NA>  <NA>  <NA> 2019-12-31  <NA>
1  3  4.5  False  b     6   7.5  True     a 2019-12-31  <NA>

In [34]: df.dtypes
Out[34]: 
a             Int64
b           Float64
c           boolean
d            string
e             Int64
f           Float64
g           boolean
h            string
i    datetime64[us]
j             Int64
dtype: object
```

### 범주형 dtype 지정하기

`dtype='category'`나 `dtype=CategoricalDtype(categories, ordered)`를 지정하면 `Categorical` 열을 직접 파싱할 수 있습니다.

```ipython
In [35]: data = "col1,col2,col3\na,b,1\na,b,2\nc,d,3"

In [36]: pd.read_csv(StringIO(data))
Out[36]: 
  col1 col2  col3
0    a    b     1
1    a    b     2
2    c    d     3

In [37]: pd.read_csv(StringIO(data)).dtypes
Out[37]: 
col1      str
col2      str
col3    int64
dtype: object

In [38]: pd.read_csv(StringIO(data), dtype="category").dtypes
Out[38]: 
col1    category
col2    category
col3    category
dtype: object
```

딕셔너리로 지정하면 개별 열을 `Categorical`로 파싱할 수 있습니다.

```ipython
In [39]: pd.read_csv(StringIO(data), dtype={"col1": "category"}).dtypes
Out[39]: 
col1    category
col2         str
col3       int64
dtype: object
```

`dtype='category'`를 지정하면 아래에 설명하는 숫자 및 불리언 추론을 거친 뒤, 데이터에서 관측된 고유 값이 `categories`인 순서 없는 `Categorical`이 만들어집니다. 범주와 순서를 더 세밀하게 제어하려면 미리 `CategoricalDtype`을 만들어 그 열의 `dtype`으로 전달하세요.

```ipython
In [40]: from pandas.api.types import CategoricalDtype

In [41]: dtype = CategoricalDtype(["d", "c", "b", "a"], ordered=True)

In [42]: pd.read_csv(StringIO(data), dtype={"col1": dtype}).dtypes
Out[42]: 
col1    category
col2         str
col3       int64
dtype: object
```

`dtype=CategoricalDtype`을 사용하면 `dtype.categories` 밖의 “예상치 못한” 값은 결측값으로 처리됩니다.

```ipython
In [43]: dtype = CategoricalDtype(["a", "b", "d"])  # No 'c'

In [44]: pd.read_csv(StringIO(data), dtype={"col1": dtype}).col1
Out[44]: 
0      a
1      a
2    NaN
Name: col1, dtype: category
Categories (3, str): ['a', 'b', 'd']
```

이는 [`Categorical.set_categories()`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.set_categories.html#pandas.Categorical.set_categories "(pandasref에서)")의 동작과 일치합니다. 이 동작은 사용 중단되었습니다. 향후 버전에서는 지정한 범주에 속하지 않는 NA 아닌 값이 있으면 예외가 발생합니다.

참고

`dtype="category"`를 사용하면 숫자 범주와 불리언 범주를 추론합니다.

버전 3.1.0에서 변경: 이전에는 범주가 항상 문자열로 파싱되었습니다.

```ipython
In [45]: df = pd.read_csv(StringIO(data), dtype="category")

In [46]: df.dtypes
Out[46]: 
col1    category
col2    category
col3    category
dtype: object

In [47]: df["col3"]
Out[47]: 
0    1
1    2
2    3
Name: col3, dtype: category
Categories (3, int64): [1, 2, 3]
```

값이 모두 숫자나 불리언으로 파싱되지는 않는 열은 문자열 범주를 유지하며, [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)") 같은 명시적인 변환기로 변환할 수 있습니다.

기본값이 아닌 `thousands`나 `decimal` 옵션으로 읽은 열도 문자열 범주를 유지합니다. 추론이 이러한 옵션을 알지 못하기 때문입니다. 이를 변환하기 전에 구분자를 제거하세요. `thousands="."`이면 [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")은 `"1.000"`을 `1000`이 아니라 `1.0`으로 읽습니다.

`dtype`이 동종 `categories`(모두 숫자, 모두 datetime 등)를 가진 `CategoricalDtype`이면 변환이 자동으로 이루어집니다.

### 열 이름 지정과 사용

#### 열 이름 처리하기

파일에는 머리글 행이 있을 수도 있고 없을 수도 있습니다. pandas는 첫 번째 행을 열 이름으로 사용해야 한다고 가정합니다.

```ipython
In [48]: data = "a,b,c\n1,2,3\n4,5,6\n7,8,9"

In [49]: print(data)
a,b,c
1,2,3
4,5,6
7,8,9

In [50]: pd.read_csv(StringIO(data))
Out[50]: 
   a  b  c
0  1  2  3
1  4  5  6
2  7  8  9
```

`names` 인수를 `header`와 함께 지정하면 사용할 다른 이름과 (있다면) 머리글 행을 버릴지 여부를 나타낼 수 있습니다.

```ipython
In [51]: print(data)
a,b,c
1,2,3
4,5,6
7,8,9

In [52]: pd.read_csv(StringIO(data), names=["foo", "bar", "baz"], header=0)
Out[52]: 
   foo  bar  baz
0    1    2    3
1    4    5    6
2    7    8    9

In [53]: pd.read_csv(StringIO(data), names=["foo", "bar", "baz"], header=None)
Out[53]: 
  foo bar baz
0   a   b   c
1   1   2   3
2   4   5   6
3   7   8   9
```

머리글이 첫 번째가 아닌 다른 행에 있으면 `header`에 행 번호를 전달하세요. 그러면 앞의 행을 건너뜁니다.

```ipython
In [54]: data = "skip this skip it\na,b,c\n1,2,3\n4,5,6\n7,8,9"

In [55]: pd.read_csv(StringIO(data), header=1)
Out[55]: 
   a  b  c
0  1  2  3
1  4  5  6
2  7  8  9
```

참고

기본 동작은 열 이름을 추론하는 것입니다. 이름을 전달하지 않으면 `header=0`과 똑같이 동작하며 파일의 비어 있지 않은 첫 번째 줄에서 열 이름을 추론합니다. 열 이름을 명시적으로 전달하면 `header=None`과 똑같이 동작합니다.

### 중복 이름 파싱

파일이나 머리글에 중복 이름이 있으면 pandas는 데이터를 덮어쓰지 않도록 기본적으로 이들을 구별합니다.

```ipython
In [56]: data = "a,b,a\n0,1,2\n3,4,5"

In [57]: pd.read_csv(StringIO(data))
Out[57]: 
   a  b  a.1
0  0  1    2
1  3  4    5
```

중복된 열 ‘X’, …, ‘X’가 ‘X’, ‘X.1’, …, ‘X.N’이 되므로 더 이상 중복 데이터가 없습니다.

#### 열 필터링(`usecols`)

`usecols` 인수를 사용하면 열 이름, 위치 번호, 콜러블 중 하나로 파일의 열을 원하는 만큼 선택할 수 있습니다.

```ipython
In [58]: data = "a,b,c,d\n1,2,3,foo\n4,5,6,bar\n7,8,9,baz"

In [59]: pd.read_csv(StringIO(data))
Out[59]: 
   a  b  c    d
0  1  2  3  foo
1  4  5  6  bar
2  7  8  9  baz

In [60]: pd.read_csv(StringIO(data), usecols=["b", "d"])
Out[60]: 
   b    d
0  2  foo
1  5  bar
2  8  baz

In [61]: pd.read_csv(StringIO(data), usecols=[0, 2, 3])
Out[61]: 
   a  c    d
0  1  3  foo
1  4  6  bar
2  7  9  baz

In [62]: pd.read_csv(StringIO(data), usecols=lambda x: x.upper() in ["A", "C"])
Out[62]: 
   a  c
0  1  3
1  4  6
2  7  9
```

`usecols` 인수는 최종 결과에서 사용하지 않을 열을 지정하는 데도 사용할 수 있습니다.

```ipython
In [63]: pd.read_csv(StringIO(data), usecols=lambda x: x not in ["a", "c"])
Out[63]: 
   b    d
0  2  foo
1  5  bar
2  8  baz
```

이 경우 콜러블은 “a”와 “c” 열을 출력에서 제외하도록 지정합니다.

### 주석과 빈 줄

#### 줄 주석과 빈 줄 무시하기

`comment` 매개변수를 지정하면 완전히 주석 처리된 줄을 무시합니다. 기본적으로 완전히 빈 줄도 무시합니다.

```ipython
In [64]: data = "\na,b,c\n  \n# commented line\n1,2,3\n\n4,5,6"

In [65]: print(data)

a,b,c
  
# commented line
1,2,3

4,5,6

In [66]: pd.read_csv(StringIO(data), comment="#")
Out[66]: 
   a  b  c
0  1  2  3
1  4  5  6
```

`skip_blank_lines=False`이면 `read_csv`는 빈 줄을 무시하지 않습니다.

```ipython
In [67]: data = "a,b,c\n\n1,2,3\n\n\n4,5,6"

In [68]: pd.read_csv(StringIO(data), skip_blank_lines=False)
Out[68]: 
     a    b    c
0  NaN  NaN  NaN
1  1.0  2.0  3.0
2  NaN  NaN  NaN
3  NaN  NaN  NaN
4  4.0  5.0  6.0
```

경고

무시되는 줄이 있으면 줄 번호와 관련해 모호함이 생길 수 있습니다. `header` 매개변수는 (주석/빈 줄을 무시한) 행 번호를 사용하고, `skiprows`는 (주석/빈 줄을 포함한) 줄 번호를 사용합니다.

```ipython
In [69]: data = "#comment\na,b,c\nA,B,C\n1,2,3"

In [70]: pd.read_csv(StringIO(data), comment="#", header=1)
Out[70]: 
   A  B  C
0  1  2  3

In [71]: data = "A,B,C\n#comment\na,b,c\n1,2,3"

In [72]: pd.read_csv(StringIO(data), comment="#", skiprows=2)
Out[72]: 
   a  b  c
0  1  2  3
```

`header`와 `skiprows`를 모두 지정하면 `header`는 `skiprows`의 끝을 기준으로 합니다. 예를 들면 다음과 같습니다.

```ipython
In [73]: data = (
   ....:     "# empty\n"
   ....:     "# second empty line\n"
   ....:     "# third emptyline\n"
   ....:     "X,Y,Z\n"
   ....:     "1,2,3\n"
   ....:     "A,B,C\n"
   ....:     "1,2.,4.\n"
   ....:     "5.,NaN,10.0\n"
   ....: )
   ....: 

In [74]: print(data)
# empty
# second empty line
# third emptyline
X,Y,Z
1,2,3
A,B,C
1,2.,4.
5.,NaN,10.0

In [75]: pd.read_csv(StringIO(data), comment="#", skiprows=4, header=1)
Out[75]: 
     A    B     C
0  1.0  2.0   4.0
1  5.0  NaN  10.0
```

#### 주석

파일에 주석이나 메타데이터가 들어 있는 경우가 있습니다.

```ipython
In [76]: data = (
   ....:     "ID,level,category\n"
   ....:     "Patient1,123000,x # really unpleasant\n"
   ....:     "Patient2,23000,y # wouldn't take his medicine\n"
   ....:     "Patient3,1234018,z # awesome"
   ....: )
   ....: 

In [77]: with open("tmp.csv", "w") as fh:
   ....:     fh.write(data)
   ....: 

In [78]: print(open("tmp.csv").read())
ID,level,category
Patient1,123000,x # really unpleasant
Patient2,23000,y # wouldn't take his medicine
Patient3,1234018,z # awesome
```

기본적으로 파서는 출력에 주석을 포함합니다.

```ipython
In [79]: df = pd.read_csv("tmp.csv")

In [80]: df
Out[80]: 
         ID    level                        category
0  Patient1   123000           x # really unpleasant
1  Patient2    23000  y # wouldn't take his medicine
2  Patient3  1234018                     z # awesome
```

`comment` 키워드를 사용해 주석을 없앨 수 있습니다.

```ipython
In [81]: df = pd.read_csv("tmp.csv", comment="#")

In [82]: df
Out[82]: 
         ID    level category
0  Patient1   123000       x 
1  Patient2    23000       y 
2  Patient3  1234018       z
```

### 유니코드 데이터 다루기

인코딩된 유니코드 데이터에는 `encoding` 인수를 사용해야 하며, 그러면 결과에서 바이트 문자열이 유니코드로 디코딩됩니다.

```ipython
In [83]: from io import BytesIO

In [84]: data = b"word,length\n" b"Tr\xc3\xa4umen,7\n" b"Gr\xc3\xbc\xc3\x9fe,5"

In [85]: data = data.decode("utf8").encode("latin-1")

In [86]: df = pd.read_csv(BytesIO(data), encoding="latin-1")

In [87]: df
Out[87]: 
      word  length
0  Träumen       7
1    Grüße       5

In [88]: df["word"][1]
Out[88]: 'Grüße'
```

UTF-16처럼 모든 문자를 여러 바이트로 인코딩하는 일부 형식은 인코딩을 지정하지 않으면 전혀 올바르게 파싱되지 않습니다. [Python 표준 인코딩 전체 목록](https://docs.python.org/3/library/codecs.html#standard-encodings).

### 인덱스 열과 뒤쪽 구분자

파일의 데이터 열이 열 이름의 수보다 하나 많으면 첫 번째 열이 `DataFrame`의 행 이름으로 사용됩니다.

```ipython
In [89]: data = "a,b,c\n4,apple,bat,5.7\n8,orange,cow,10"

In [90]: pd.read_csv(StringIO(data))
Out[90]: 
        a    b     c
4   apple  bat   5.7
8  orange  cow  10.0
```

```ipython
In [91]: data = "index,a,b,c\n4,apple,bat,5.7\n8,orange,cow,10"

In [92]: pd.read_csv(StringIO(data), index_col=0)
Out[92]: 
            a    b     c
index                   
4       apple  bat   5.7
8      orange  cow  10.0
```

보통은 `index_col` 옵션으로 이 동작을 얻을 수 있습니다.

각 데이터 줄 끝에 구분자가 있도록 파일이 준비되어 파서를 혼란스럽게 하는 예외적인 경우가 있습니다. 인덱스 열 추론을 명시적으로 끄고 마지막 열을 버리려면 `index_col=False`를 전달하세요.

```ipython
In [93]: data = "a,b,c\n4,apple,bat,\n8,orange,cow,"

In [94]: print(data)
a,b,c
4,apple,bat,
8,orange,cow,

In [95]: pd.read_csv(StringIO(data))
Out[95]: 
        a    b   c
4   apple  bat NaN
8  orange  cow NaN

In [96]: pd.read_csv(StringIO(data), index_col=False)
Out[96]: 
   a       b    c
0  4   apple  bat
1  8  orange  cow
```

`usecols` 옵션으로 데이터의 일부를 파싱하는 경우, `index_col` 지정은 원래 데이터가 아니라 그 일부를 기준으로 합니다.

```ipython
In [97]: data = "a,b,c\n4,apple,bat,\n8,orange,cow,"

In [98]: print(data)
a,b,c
4,apple,bat,
8,orange,cow,

In [99]: pd.read_csv(StringIO(data), usecols=["b", "c"])
Out[99]: 
     b   c
4  bat NaN
8  cow NaN

In [100]: pd.read_csv(StringIO(data), usecols=["b", "c"], index_col=0)
Out[100]: 
     b   c
4  bat NaN
8  cow NaN
```

### 날짜 처리

#### 날짜 열 지정하기

날짜 시간 데이터를 더 쉽게 다룰 수 있도록 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")는 키워드 인수 `parse_dates`와 `date_format`을 사용해, 입력 텍스트 데이터를 `datetime` 객체로 바꿀 다양한 열과 날짜/시간 형식을 지정할 수 있게 합니다.

가장 간단한 경우는 `parse_dates=True`를 전달하는 것입니다.

```ipython
In [101]: with open("foo.csv", mode="w") as f:
   .....:     f.write("date,A,B,C\n20090101,a,1,2\n20090102,b,3,4\n20090103,c,4,5")
   .....: 

# Use a column as an index, and parse it as dates.
In [102]: df = pd.read_csv("foo.csv", index_col=0, parse_dates=True)

In [103]: df
Out[103]: 
            A  B  C
date               
2009-01-01  a  1  2
2009-01-02  b  3  4
2009-01-03  c  4  5

# These are Python datetime objects
In [104]: df.index
Out[104]: 
DatetimeIndex(['2009-01-01', '2009-01-02', '2009-01-03'],
              dtype='datetime64[us]', name='date', freq=None)
```

`parse_dates` 키워드로 날짜로 파싱할 열을 지정할 수 있습니다.

참고

열이나 인덱스에 파싱할 수 없는 날짜가 있으면 열이나 인덱스 전체가 object 데이터 타입으로 변경 없이 반환됩니다. 표준이 아닌 날짜 시간 파싱에는 `pd.read_csv` 뒤에 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")을 사용하세요.

참고

read_csv에는 iso8601 형식의 날짜 시간 문자열(예: “2000-01-01T00:01:02+00:00”과 비슷한 변형)을 파싱하는 빠른 경로가 있습니다. 데이터의 날짜 시간을 이 형식으로 저장하도록 할 수 있다면 불러오는 시간이 상당히 빨라지며, 약 20배까지 관측된 바 있습니다.

#### 날짜 파싱 함수

마지막으로 파서에서는 사용자 지정 `date_format`을 지정할 수 있습니다. 성능 면에서는 다음 순서로 날짜 파싱 방법을 시도하는 것이 좋습니다.

1. 형식을 알고 있다면 `date_format`을 사용하세요. 예: `date_format="%d/%m/%Y"` 또는 `date_format={column_name: "%d/%m/%Y"}`.
2. 원본 CSV가 열마다 다른 형식을 사용하거나 `to_datetime`에 추가 옵션(예: `utc`)을 전달하려면, 데이터를 `object` dtype으로 읽어 들인 다음 `to_datetime`을 사용해야 합니다.

#### 시간대가 섞인 CSV 파싱하기

pandas는 시간대가 섞인 열이나 인덱스를 기본적으로 나타낼 수 없습니다. CSV 파일에 시간대가 섞인 열이 있으면, `parse_dates`를 사용하더라도 기본 결과는 문자열을 담은 object dtype 열이 됩니다. 시간대가 섞인 값을 datetime 열로 파싱하려면 `object` dtype으로 읽어 들인 다음 `utc=True`로 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")을 호출하세요.

```ipython
In [105]: content = """\
   .....: a
   .....: 2000-01-01T00:00:00+05:00
   .....: 2000-01-01T00:00:00+06:00"""
   .....: 

In [106]: df = pd.read_csv(StringIO(content))

In [107]: df["a"] = pd.to_datetime(df["a"], utc=True)

In [108]: df["a"]
Out[108]: 
0   1999-12-31 19:00:00+00:00
1   1999-12-31 18:00:00+00:00
Name: a, dtype: datetime64[us, UTC]
```

#### 날짜 시간 형식 추론하기

다음은 추측할 수 있는 날짜 시간 문자열의 예입니다(모두 2011년 12월 30일 00:00:00을 나타냄).

- “20111230”
- “2011/12/30”
- “20111230 00:00:00”
- “12/30/2011 00:00:00”
- “30/Dec/2011 00:00:00”
- “30/December/2011 00:00:00”

형식 추론은 `dayfirst`에 민감하다는 점에 유의하세요. `dayfirst=True`이면 “01/12/2011”을 12월 1일로 추측합니다. `dayfirst=False`(기본값)이면 “01/12/2011”을 1월 12일로 추측합니다.

날짜 문자열 열을 파싱하려고 하면 pandas는 NaN이 아닌 첫 번째 요소에서 형식을 추측한 다음, 그 형식으로 열의 나머지를 파싱합니다. pandas가 형식을 추측하지 못하면(예를 들어 첫 번째 문자열이 `'01 December US/Pacific 2000'`이면) 경고가 발생하고 각 행을 `dateutil.parser.parse`로 개별적으로 파싱합니다. 날짜를 파싱하는 가장 안전한 방법은 `format=`을 명시적으로 설정하는 것입니다.

```ipython
In [109]: df = pd.read_csv(
   .....:     "foo.csv",
   .....:     index_col=0,
   .....:     parse_dates=True,
   .....: )
   .....: 

In [110]: df
Out[110]: 
            A  B  C
date               
2009-01-01  a  1  2
2009-01-02  b  3  4
2009-01-03  c  4  5
```

같은 열에 날짜 시간 형식이 섞여 있으면 `format='mixed'`를 전달할 수 있습니다

```ipython
In [111]: data = StringIO("date\n12 Jan 2000\n2000-01-13\n")

In [112]: df = pd.read_csv(data)

In [113]: df['date'] = pd.to_datetime(df['date'], format='mixed')

In [114]: df
Out[114]: 
        date
0 2000-01-12
1 2000-01-13
```

또는 날짜 시간 형식이 모두 ISO8601이면(똑같은 형식이 아닐 수도 있음) 다음과 같이 할 수 있습니다.

```ipython
In [115]: data = StringIO("date\n2020-01-01\n2020-01-01 03:00\n")

In [116]: df = pd.read_csv(data)

In [117]: df['date'] = pd.to_datetime(df['date'], format='ISO8601')

In [118]: df
Out[118]: 
                 date
0 2020-01-01 00:00:00
1 2020-01-01 03:00:00
```

#### 국제 날짜 형식

미국 날짜 형식은 MM/DD/YYYY인 경향이 있지만, 많은 국제 형식은 대신 DD/MM/YYYY를 사용합니다. 편의를 위해 `dayfirst` 키워드가 제공됩니다.

```ipython
In [119]: data = "date,value,cat\n1/6/2000,5,a\n2/6/2000,10,b\n3/6/2000,15,c"

In [120]: print(data)
date,value,cat
1/6/2000,5,a
2/6/2000,10,b
3/6/2000,15,c

In [121]: with open("tmp.csv", "w") as fh:
   .....:     fh.write(data)
   .....: 

In [122]: pd.read_csv("tmp.csv", parse_dates=[0])
Out[122]: 
        date  value cat
0 2000-01-06      5   a
1 2000-02-06     10   b
2 2000-03-06     15   c

In [123]: pd.read_csv("tmp.csv", dayfirst=True, parse_dates=[0])
Out[123]: 
        date  value cat
0 2000-06-01      5   a
1 2000-06-02     10   b
2 2000-06-03     15   c
```

#### 바이너리 파일 객체에 CSV 쓰기

`df.to_csv(..., mode="wb")`를 사용하면 바이너리 모드로 연 파일 객체에 CSV를 쓸 수 있습니다. pandas가 파일 객체가 텍스트 모드로 열렸는지 바이너리 모드로 열렸는지 자동으로 감지하므로 대부분의 경우 `mode`를 지정할 필요가 없습니다.

```ipython
In [124]: import io

In [125]: data = pd.DataFrame([0, 1, 2])

In [126]: buffer = io.BytesIO()

In [127]: data.to_csv(buffer, encoding="utf-8", compression="gzip")
```

### 부동소수점 변환 방법 지정하기

버전 3.1.0부터 폐지됨: `float_precision` 매개변수는 사용 중단되었습니다. 이제 모든 부동소수점 정밀도 모드가 같은 변환기를 사용합니다.

C 엔진으로 파싱할 때 특정 부동소수점 변환기를 사용하기 위해 `float_precision` 매개변수를 지정할 수 있습니다. 옵션은 일반 변환기, 고정밀 변환기, 왕복 변환기(파일에 쓴 뒤 값이 왕복 보존됨을 보장)입니다. 예를 들면 다음과 같습니다.

```ipython
In [128]: val = "0.3066101993807095471566981359501369297504425048828125"

In [129]: data = "a,b,c\n1,2,{0}".format(val)

In [130]: abs(
   .....:     pd.read_csv(
   .....:         StringIO(data),
   .....:         engine="c",
   .....:         float_precision=None,
   .....:     )["c"][0] - float(val)
   .....: )
   .....: 
Out[130]: np.float64(0.0)
```

### 천 단위 구분자

천 단위 구분자로 작성된 큰 수의 경우, 정수가 올바르게 파싱되도록 `thousands` 키워드를 길이가 1인 문자열로 설정할 수 있습니다.

기본적으로 천 단위 구분자가 있는 수는 문자열로 파싱됩니다.

```ipython
In [131]: data = (
   .....:     "ID|level|category\n"
   .....:     "Patient1|123,000|x\n"
   .....:     "Patient2|23,000|y\n"
   .....:     "Patient3|1,234,018|z"
   .....: )
   .....: 

In [132]: with open("tmp.csv", "w") as fh:
   .....:     fh.write(data)
   .....: 

In [133]: df = pd.read_csv("tmp.csv", sep="|")

In [134]: df
Out[134]: 
         ID      level category
0  Patient1    123,000        x
1  Patient2     23,000        y
2  Patient3  1,234,018        z

In [135]: df.level.dtype
Out[135]: <StringDtype(na_value=nan)>
```

`thousands` 키워드를 사용하면 정수가 올바르게 파싱됩니다.

```ipython
In [136]: df = pd.read_csv("tmp.csv", sep="|", thousands=",")

In [137]: df
Out[137]: 
         ID    level category
0  Patient1   123000        x
1  Patient2    23000        y
2  Patient3  1234018        z

In [138]: df.level.dtype
Out[138]: dtype('int64')
```

### NA 값

어떤 값을 (`NaN`으로 표시되는) 결측값으로 파싱할지 제어하려면 `na_values`에 문자열을 지정하세요. 문자열 리스트를 지정하면 그 안의 모든 값이 결측값으로 간주됩니다. 숫자(`5.0` 같은 `float`이나 `5` 같은 `integer`)를 지정하면 대응하는 동등한 값도 결측값을 뜻하게 됩니다(이 경우 사실상 `[5.0, 5]`가 `NaN`으로 인식됨).

결측으로 인식되는 기본값을 완전히 재정의하려면 `keep_default_na=False`를 지정하세요.

기본적으로 `NaN`으로 인식되는 값은 `['-1.#IND', '1.#QNAN', '1.#IND', '-1.#QNAN', '#N/A N/A', '#N/A', 'N/A', 'n/a', 'NA', '<NA>', '#NA', 'NULL', 'null', 'NaN', '-NaN', 'nan', '-nan', 'None', '']`입니다.

몇 가지 예를 살펴봅시다.

```python
pd.read_csv("path_to_file.csv", na_values=[5])
```

위 예제에서는 기본값에 더해 `5`와 `5.0`이 `NaN`으로 인식됩니다. 문자열은 먼저 숫자 `5`로 해석된 다음 `NaN`으로 해석됩니다.

```python
pd.read_csv("path_to_file.csv", keep_default_na=False, na_values=[""])
```

위에서는 빈 필드만 `NaN`으로 인식됩니다.

```python
pd.read_csv("path_to_file.csv", keep_default_na=False, na_values=["NA", "0"])
```

위에서는 문자열 `NA`와 `0`이 모두 `NaN`입니다.

```python
pd.read_csv("path_to_file.csv", na_values=["Nope"])
```

기본값에 더해 문자열 `"Nope"`가 `NaN`으로 인식됩니다.

### 무한대

`inf`와 비슷한 값은 `np.inf`(양의 무한대)로, `-inf`는 `-np.inf`(음의 무한대)로 파싱됩니다. 값의 대소문자를 무시하므로 `Inf`도 `np.inf`로 파싱됩니다.

### 불리언 값

일반적인 값 `True`, `False`, `TRUE`, `FALSE`는 모두 불리언으로 인식됩니다. 가끔 다른 값을 불리언으로 인식하고 싶을 수 있습니다. 그러려면 다음과 같이 `true_values`와 `false_values` 옵션을 사용하세요.

```ipython
In [139]: data = "a,b,c\n1,Yes,2\n3,No,4"

In [140]: print(data)
a,b,c
1,Yes,2
3,No,4

In [141]: pd.read_csv(StringIO(data))
Out[141]: 
   a    b  c
0  1  Yes  2
1  3   No  4

In [142]: pd.read_csv(StringIO(data), true_values=["Yes"], false_values=["No"])
Out[142]: 
   a      b  c
0  1   True  2
1  3  False  4
```

### “잘못된” 줄 처리하기

일부 파일에는 필드가 너무 적거나 너무 많은 잘못된 형식의 줄이 있을 수 있습니다. 필드가 너무 적은 줄은 뒤쪽 필드가 NA 값으로 채워집니다. 필드가 너무 많은 줄은 기본적으로 오류를 발생시킵니다.

```ipython
In [143]: data = "a,b,c\n1,2,3\n4,5,6,7\n8,9,10"

In [144]: pd.read_csv(StringIO(data))
---------------------------------------------------------------------------
ParserError                               Traceback (most recent call last)
Cell In[144], line 1
----> 1 pd.read_csv(StringIO(data))

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:1876, in read_csv(filepath_or_buffer, sep, delimiter, header, names, index_col, usecols, dtype, engine, converters, true_values, false_values, skipinitialspace, skiprows, skipfooter, nrows, na_values, keep_default_na, na_filter, skip_blank_lines, parse_dates, date_format, dayfirst, cache_dates, iterator, chunksize, compression, thousands, decimal, lineterminator, quotechar, quoting, doublequote, escapechar, comment, encoding, encoding_errors, dialect, on_bad_lines, low_memory, memory_map, float_precision, storage_options, dtype_backend)
   1863 kwds_defaults = _refine_defaults_read(
   1864     dialect,
   1865     delimiter,
   (...)   1872     lineterminator=lineterminator,
   1873 )
   1874 kwds.update(kwds_defaults)
-> 1876 return _read(filepath_or_buffer, kwds)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:431, in _read(filepath_or_buffer, kwds)
    428     return parser
    430 with parser:
--> 431     return parser.read(nrows)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:3071, in TextFileReader.read(self, nrows)
   3064 nrows = validate_integer("nrows", nrows)
   3065 try:
   3066     # error: "ParserBase" has no attribute "read"
   3067     (
   3068         index,
   3069         columns,
   3070         col_dict,
-> 3071     ) = self._engine.read(  # type: ignore[attr-defined]
   3072         nrows
   3073     )
   3074 except Exception:
   3075     self.close()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/c_parser_wrapper.py:297, in CParserWrapper.read(self, nrows)
    295 try:
    296     if self.low_memory:
--> 297         chunks = self._reader.read_low_memory(nrows)
    298         # destructive to chunks
    299         data = _concatenate_chunks(
    300             chunks, self._low_memory_column_labels(chunks)
    301         )

File pandas/_libs/parsers.pyx:1041, in pandas._libs.parsers.TextReader.read_low_memory()
-> 1041 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/parsers.pyx:1182, in pandas._libs.parsers.TextReader._read_rows()
-> 1182 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/parsers.pyx:1149, in pandas._libs.parsers.TextReader._tokenize_rows()
-> 1149 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/parsers.pyx:1170, in pandas._libs.parsers.TextReader._check_tokenize_status()
-> 1170 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/parsers.pyx:4400, in pandas._libs.parsers.raise_parser_error()
-> 4400 'Could not get source, probably due dynamically evaluated source code.'
ParserError: Error tokenizing data. C error: Expected 3 fields in line 3, saw 4
```

잘못된 줄을 건너뛰도록 할 수 있습니다.

```ipython
In [145]: data = "a,b,c\n1,2,3\n4,5,6,7\n8,9,10"

In [146]: pd.read_csv(StringIO(data), on_bad_lines="skip")
Out[146]: 
   a  b   c
0  1  2   3
1  8  9  10
```

또는 `engine="python"`이면 잘못된 줄을 처리할 콜러블 함수를 전달할 수 있습니다. 잘못된 줄은 `sep`으로 나눈 문자열의 리스트로 전달됩니다.

```ipython
In [147]: external_list = []

In [148]: def bad_lines_func(line):
   .....:     external_list.append(line)
   .....:     return line[-3:]
   .....: 

In [149]: external_list
Out[149]: []
```

참고

콜러블 함수는 필드가 너무 많은 줄만 처리합니다. 다른 오류로 인한 잘못된 줄은 조용히 건너뜁니다.

```ipython
In [150]: bad_lines_func = lambda line: print(line)

In [151]: data = 'name,type\nname a,a is of type a\nname b,"b\" is of type b"'

In [152]: data
Out[152]: 'name,type\nname a,a is of type a\nname b,"b" is of type b"'

In [153]: pd.read_csv(StringIO(data), on_bad_lines=bad_lines_func, engine="python")
Out[153]: 
     name            type
0  name a  a is of type a
```

이 경우 “잘못된 줄”은 이스케이프 문자 때문에 생긴 것이므로 줄이 처리되지 않았습니다.

`usecols` 매개변수를 사용해 일부 줄에만 나타나는 불필요한 열 데이터를 제거할 수도 있습니다.

```ipython
In [154]: pd.read_csv(StringIO(data), usecols=[0, 1, 2])
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[154], line 1
----> 1 pd.read_csv(StringIO(data), usecols=[0, 1, 2])

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:1876, in read_csv(filepath_or_buffer, sep, delimiter, header, names, index_col, usecols, dtype, engine, converters, true_values, false_values, skipinitialspace, skiprows, skipfooter, nrows, na_values, keep_default_na, na_filter, skip_blank_lines, parse_dates, date_format, dayfirst, cache_dates, iterator, chunksize, compression, thousands, decimal, lineterminator, quotechar, quoting, doublequote, escapechar, comment, encoding, encoding_errors, dialect, on_bad_lines, low_memory, memory_map, float_precision, storage_options, dtype_backend)
   1863 kwds_defaults = _refine_defaults_read(
   1864     dialect,
   1865     delimiter,
   (...)   1872     lineterminator=lineterminator,
   1873 )
   1874 kwds.update(kwds_defaults)
-> 1876 return _read(filepath_or_buffer, kwds)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:425, in _read(filepath_or_buffer, kwds)
    422             return result
    424 # Create the parser.
--> 425 parser = TextFileReader(filepath_or_buffer, **kwds)
    427 if chunksize or iterator:
    428     return parser

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:2731, in TextFileReader.__init__(self, f, engine, **kwds)
   2728     self.options["has_index_names"] = kwds["has_index_names"]
   2730 self.handles: IOHandles | None = None
-> 2731 self._engine = self._make_engine(f, self.engine)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/readers.py:3016, in TextFileReader._make_engine(self, f, engine)
   3013     raise ValueError(msg)
   3015 try:
-> 3016     return mapping[engine](f, **self.options)
   3017 except Exception:
   3018     if self.handles is not None:

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/c_parser_wrapper.py:162, in CParserWrapper.__init__(self, src, **kwds)
    155         self.names = [
    156             n
    157             for i, n in enumerate(self.names)
    158             if (i in usecols or n in usecols)
    159         ]
    161     if len(self.names) < len(usecols):
--> 162         self._validate_usecols_names(
    163             usecols,
    164             self.names,
    165         )
    167 validate_parse_dates_presence(self.parse_dates, self.names)
    168 self._set_noconvert_columns()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/parsers/base_parser.py:674, in ParserBase._validate_usecols_names(self, usecols, names)
    672 missing = [c for c in usecols if c not in names]
    673 if len(missing) > 0:
--> 674     raise ValueError(
    675         f"Usecols do not match columns, columns expected but not found: "
    676         f"{missing}"
    677     )
    679 return usecols

ValueError: Usecols do not match columns, columns expected but not found: [0, 1, 2]
```

필드가 너무 많은 줄을 포함해 모든 데이터를 유지하려면 충분한 수의 `names`를 지정할 수 있습니다. 그러면 필드가 부족한 줄은 `NaN`으로 채워집니다.

```ipython
In [155]: pd.read_csv(StringIO(data), names=['a', 'b', 'c', 'd'])
Out[155]: 
        a                b   c   d
0    name             type NaN NaN
1  name a   a is of type a NaN NaN
2  name b  b is of type b" NaN NaN
```

### 다이얼렉트

`dialect` 키워드를 사용하면 파일 형식을 더 유연하게 지정할 수 있습니다. 기본적으로 Excel 다이얼렉트를 사용하지만, 다이얼렉트 이름이나 [`csv.Dialect`](../../python/library/csv.md#csv.Dialect "(in Python v3.15)") 인스턴스를 지정할 수 있습니다.

닫히지 않은 따옴표가 있는 데이터가 있다고 합시다.

```ipython
In [156]: data = "label1,label2,label3\n" 'index1,"a,c,e\n' "index2,b,d,f"

In [157]: print(data)
label1,label2,label3
index1,"a,c,e
index2,b,d,f
```

기본적으로 `read_csv`는 Excel 다이얼렉트를 사용하고 큰따옴표를 따옴표 문자로 취급하므로, 닫는 큰따옴표를 찾기 전에 줄바꿈을 만나면 실패합니다.

`dialect`를 사용해 이를 해결할 수 있습니다.

```ipython
In [158]: import csv

In [159]: dia = csv.excel()

In [160]: dia.quoting = csv.QUOTE_NONE

In [161]: pd.read_csv(StringIO(data), dialect=dia)
Out[161]: 
       label1 label2 label3
index1     "a      c      e
index2      b      d      f
```

모든 다이얼렉트 옵션은 키워드 인수로 따로 지정할 수 있습니다.

```ipython
In [162]: data = "a,b,c~1,2,3~4,5,6"

In [163]: pd.read_csv(StringIO(data), lineterminator="~")
Out[163]: 
   a  b  c
0  1  2  3
1  4  5  6
```

또 다른 일반적인 다이얼렉트 옵션은 구분자 뒤의 모든 공백을 건너뛰는 `skipinitialspace`입니다.

```ipython
In [164]: data = "a, b, c\n1, 2, 3\n4, 5, 6"

In [165]: print(data)
a, b, c
1, 2, 3
4, 5, 6

In [166]: pd.read_csv(StringIO(data), skipinitialspace=True)
Out[166]: 
   a  b  c
0  1  2  3
1  4  5  6
```

파서는 “올바른 일을 하고” 쉽게 깨지지 않도록 최선을 다합니다. 타입 추론은 꽤 중요한 일입니다. 내용을 변경하지 않고 열을 정수 dtype으로 강제 변환할 수 있으면 파서는 그렇게 합니다. 숫자가 아닌 열은 나머지 pandas 객체와 마찬가지로 object dtype으로 들어옵니다.

### 따옴표와 이스케이프 문자

필드 안에 포함된 따옴표(와 다른 이스케이프 문자)는 여러 가지 방법으로 처리할 수 있습니다. 한 가지 방법은 백슬래시를 사용하는 것입니다. 이 데이터를 올바르게 파싱하려면 `escapechar` 옵션을 전달해야 합니다.

```ipython
In [167]: data = 'a,b\n"hello, \\"Bob\\", nice to see you",5'

In [168]: print(data)
a,b
"hello, \"Bob\", nice to see you",5

In [169]: pd.read_csv(StringIO(data), escapechar="\\")
Out[169]: 
                               a  b
0  hello, "Bob", nice to see you  5
```

### 열 너비가 고정된 파일

[`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")가 구분자로 나뉜 데이터를 읽는 반면, [`read_fwf()`](https://pandas.pydata.org/docs/reference/api/pandas.read_fwf.html#pandas.read_fwf "(pandasref에서)") 함수는 열 너비가 알려져 있고 고정된 데이터 파일을 다룹니다. `read_fwf`의 함수 매개변수는 대체로 `read_csv`와 같지만, 추가 매개변수가 두 개 있고 `delimiter` 매개변수의 용법이 다릅니다.

- `colspecs`: 각 줄의 고정 너비 필드의 범위를 반열린 구간(즉 [from, to[ )으로 나타내는 쌍(튜플)의 리스트입니다. 문자열 값 ‘infer’를 사용하면 파서가 데이터의 처음 100개 행에서 열 지정을 감지하도록 지시할 수 있습니다. 지정하지 않으면 기본 동작은 추론하는 것입니다.
- `widths`: 구간이 연속적이면 ‘colspecs’ 대신 사용할 수 있는 필드 너비의 리스트입니다.
- `delimiter`: 고정 너비 파일에서 채움 문자로 간주할 문자입니다. 필드의 채움 문자가 공백이 아닌 경우(예: ‘~’) 이를 지정하는 데 사용할 수 있습니다.

전형적인 고정 너비 데이터 파일을 생각해 봅시다.

```ipython
In [170]: data1 = (
   .....:     "id8141    360.242940   149.910199   11950.7\n"
   .....:     "id1594    444.953632   166.985655   11788.4\n"
   .....:     "id1849    364.136849   183.628767   11806.2\n"
   .....:     "id1230    413.836124   184.375703   11916.8\n"
   .....:     "id1948    502.953953   173.237159   12468.3"
   .....: )
   .....: 

In [171]: with open("bar.csv", "w") as f:
   .....:     f.write(data1)
   .....:
```

이 파일을 `DataFrame`으로 파싱하려면 파일 이름과 함께 열 지정을 `read_fwf` 함수에 제공하기만 하면 됩니다.

```ipython
# Column specifications are a list of half-intervals
In [172]: colspecs = [(0, 6), (8, 20), (21, 33), (34, 43)]

In [173]: df = pd.read_fwf("bar.csv", colspecs=colspecs, header=None, index_col=0)

In [174]: df
Out[174]: 
                 1           2        3
0                                      
id8141  360.242940  149.910199  11950.7
id1594  444.953632  166.985655  11788.4
id1849  364.136849  183.628767  11806.2
id1230  413.836124  184.375703  11916.8
id1948  502.953953  173.237159  12468.3
```

`header=None` 인수를 지정하면 파서가 자동으로 열 이름을 X.<열 번호>로 고른다는 점에 주목하세요. 또는 연속된 열의 열 너비만 제공할 수도 있습니다.

```ipython
# Widths are a list of integers
In [175]: widths = [6, 14, 13, 10]

In [176]: df = pd.read_fwf("bar.csv", widths=widths, header=None)

In [177]: df
Out[177]: 
        0           1           2        3
0  id8141  360.242940  149.910199  11950.7
1  id1594  444.953632  166.985655  11788.4
2  id1849  364.136849  183.628767  11806.2
3  id1230  413.836124  184.375703  11916.8
4  id1948  502.953953  173.237159  12468.3
```

파서가 열 주위의 여분의 공백을 처리하므로 파일에서 열 사이에 간격이 더 있어도 괜찮습니다.

기본적으로 `read_fwf`는 파일의 처음 100개 행을 사용해 파일의 `colspecs`를 추론하려고 합니다. 이는 열이 정렬되어 있고 제공한 `delimiter`(기본 구분자는 공백)로 올바르게 구분된 경우에만 가능합니다.

```ipython
In [178]: df = pd.read_fwf("bar.csv", header=None, index_col=0)

In [179]: df
Out[179]: 
                 1           2        3
0                                      
id8141  360.242940  149.910199  11950.7
id1594  444.953632  166.985655  11788.4
id1849  364.136849  183.628767  11806.2
id1230  413.836124  184.375703  11916.8
id1948  502.953953  173.237159  12468.3
```

추론에 사용하는 행의 수는 `infer_nrows` 매개변수로 제어합니다. 열에 처음 `infer_nrows`개 행에 나타나는 것보다 넓은 값이 있으면 그 값이 잘릴 수 있습니다. 파일 전체에서 열 지정을 추론하려면 `infer_nrows=np.inf`를 전달하세요.

```ipython
In [180]: df = pd.read_fwf("bar.csv", header=None, index_col=0, infer_nrows=np.inf)

In [181]: df
Out[181]: 
                 1           2        3
0                                      
id8141  360.242940  149.910199  11950.7
id1594  444.953632  166.985655  11788.4
id1849  364.136849  183.628767  11806.2
id1230  413.836124  184.375703  11916.8
id1948  502.953953  173.237159  12468.3
```

`read_fwf`는 파싱한 열의 타입을 추론된 타입과 다르게 지정하는 `dtype` 매개변수를 지원합니다.

```ipython
In [182]: pd.read_fwf("bar.csv", header=None, index_col=0).dtypes
Out[182]: 
1    float64
2    float64
3    float64
dtype: object

In [183]: pd.read_fwf("bar.csv", header=None, dtype={2: "object"}).dtypes
Out[183]: 
0        str
1    float64
2     object
3    float64
dtype: object
```

### 인덱스

#### “암시적” 인덱스 열이 있는 파일

머리글의 항목이 데이터 열의 수보다 하나 적은 파일을 생각해 봅시다.

```ipython
In [184]: data = "A,B,C\n20090101,a,1,2\n20090102,b,3,4\n20090103,c,4,5"

In [185]: print(data)
A,B,C
20090101,a,1,2
20090102,b,3,4
20090103,c,4,5

In [186]: with open("foo.csv", "w") as f:
   .....:     f.write(data)
   .....:
```

이 특별한 경우에 `read_csv`는 첫 번째 열이 `DataFrame`의 인덱스로 사용될 것이라고 가정합니다.

```ipython
In [187]: pd.read_csv("foo.csv")
Out[187]: 
          A  B  C
20090101  a  1  2
20090102  b  3  4
20090103  c  4  5
```

날짜가 자동으로 파싱되지 않았다는 점에 유의하세요. 이 경우 앞에서와 같이 해야 합니다.

```ipython
In [188]: df = pd.read_csv("foo.csv", parse_dates=True)

In [189]: df.index
Out[189]: 
DatetimeIndex(['2009-01-01', '2009-01-02', '2009-01-03'],
              dtype='datetime64[us]', freq=None)
```

#### `MultiIndex`가 있는 인덱스 읽기

두 열로 인덱싱된 데이터가 있다고 합시다.

```ipython
In [190]: data = 'year,indiv,zit,xit\n1977,"A",1.2,.6\n1977,"B",1.5,.5'

In [191]: print(data)
year,indiv,zit,xit
1977,"A",1.2,.6
1977,"B",1.5,.5

In [192]: with open("mindex_ex.csv", mode="w") as f:
   .....:     f.write(data)
   .....:
```

`read_csv`의 `index_col` 인수는 열 번호의 리스트를 받아 여러 열을 반환 객체의 인덱스를 위한 `MultiIndex`로 만들 수 있습니다.

```ipython
In [193]: df = pd.read_csv("mindex_ex.csv", index_col=[0, 1])

In [194]: df
Out[194]: 
            zit  xit
year indiv          
1977 A      1.2  0.6
     B      1.5  0.5

In [195]: df.loc[1977]
Out[195]: 
       zit  xit
indiv          
A      1.2  0.6
B      1.5  0.5
```

#### `MultiIndex`가 있는 열 읽기

`header` 인수에 행 위치의 리스트를 지정하면 열의 `MultiIndex`를 읽어 들일 수 있습니다. 연속하지 않은 행을 지정하면 중간 행을 건너뜁니다.

```ipython
In [196]: mi_idx = pd.MultiIndex.from_arrays([[1, 2, 3, 4], list("abcd")], names=list("ab"))

In [197]: mi_col = pd.MultiIndex.from_arrays([[1, 2], list("ab")], names=list("cd"))

In [198]: df = pd.DataFrame(np.ones((4, 2)), index=mi_idx, columns=mi_col)

In [199]: df.to_csv("mi.csv")

In [200]: print(open("mi.csv").read())
c,,1,2
d,,a,b
a,b,,
1,a,1.0,1.0
2,b,1.0,1.0
3,c,1.0,1.0
4,d,1.0,1.0

In [201]: pd.read_csv("mi.csv", header=[0, 1, 2, 3], index_col=[0, 1])
Out[201]: 
c                    1                  2
d                    a                  b
a   Unnamed: 2_level_2 Unnamed: 3_level_2
1                  1.0                1.0
2 b                1.0                1.0
3 c                1.0                1.0
4 d                1.0                1.0
```

`read_csv`는 더 일반적인 형식의 다중 열 인덱스도 해석할 수 있습니다.

```ipython
In [202]: data = ",a,a,a,b,c,c\n,q,r,s,t,u,v\none,1,2,3,4,5,6\ntwo,7,8,9,10,11,12"

In [203]: print(data)
,a,a,a,b,c,c
,q,r,s,t,u,v
one,1,2,3,4,5,6
two,7,8,9,10,11,12

In [204]: with open("mi2.csv", "w") as fh:
   .....:     fh.write(data)
   .....: 

In [205]: pd.read_csv("mi2.csv", header=[0, 1], index_col=0)
Out[205]: 
     a         b   c    
     q  r  s   t   u   v
one  1  2  3   4   5   6
two  7  8  9  10  11  12
```

참고

`index_col`을 지정하지 않으면(예: 인덱스가 없거나 `df.to_csv(..., index=False)`로 쓴 경우), 열 인덱스의 `names`는 *사라집니다*.

### 구분자 자동 “감지”

pandas는 csv 모듈의 [`csv.Sniffer`](../../python/library/csv.md#csv.Sniffer "(in Python v3.15)") 클래스를 사용하므로, `read_csv`는 (반드시 쉼표로 구분되지는 않은) 구분자 파일을 추론할 수 있습니다. 그러려면 `sep=None`을 지정해야 합니다. `engine='python'`도 함께 전달하면 대체 동작으로 발생하는 `ParserWarning`을 피할 수 있습니다.

```ipython
In [206]: df = pd.DataFrame(np.random.randn(10, 4))

In [207]: df.to_csv("tmp2.csv", sep=":", index=False)

In [208]: pd.read_csv("tmp2.csv", sep=None, engine="python")
Out[208]: 
          0         1         2         3
0  0.469112 -0.282863 -1.509059 -1.135632
1  1.212112 -0.173215  0.119209 -1.044236
2 -0.861849 -2.104569 -0.494929  1.071804
3  0.721555 -0.706771 -1.039575  0.271860
4 -0.424972  0.567020  0.276232 -1.087401
5 -0.673690  0.113648 -1.478427  0.524988
6  0.404705  0.577046 -1.715002 -1.039268
7 -0.370647 -1.157892 -1.344312  0.844885
8  1.075770 -0.109050  1.643563 -1.469388
9  0.357021 -0.674600 -1.776904 -0.968914
```

### 여러 파일을 읽어 하나의 DataFrame 만들기

여러 파일을 결합하려면 [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 사용하는 것이 가장 좋습니다. 예제는 [쿡북](cookbook.md#cookbook-csv-multiple-files)을 참고하세요.

### 파일을 청크 단위로 반복하기

다음과 같은 (매우 클 수도 있는) 파일을 전체를 메모리로 읽지 않고 지연 방식으로 반복하고 싶다고 합시다.

```ipython
In [209]: df = pd.DataFrame(np.random.randn(10, 4))

In [210]: df.to_csv("tmp.csv", index=False)

In [211]: table = pd.read_csv("tmp.csv")

In [212]: table
Out[212]: 
          0         1         2         3
0 -1.294524  0.413738  0.276662 -0.472035
1 -0.013960 -0.362543 -0.006154 -0.923061
2  0.895717  0.805244 -1.206412  2.565646
3  1.431256  1.340309 -1.170299 -0.226169
4  0.410835  0.813850  0.132003 -0.827317
5 -0.076467 -1.187678  1.130127 -1.436737
6 -1.413681  1.607920  1.024180  0.569605
7  0.875906 -2.211372  0.974466 -2.006747
8 -0.410001 -0.078638  0.545952 -1.219217
9 -1.226825  0.769804 -1.281247 -0.727707
```

[`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")에 `chunksize`를 지정하고 컨텍스트 관리자로 사용하면, 반환값은 `TextFileReader` 타입의 이터러블 객체입니다.

```ipython
In [213]: with pd.read_csv("tmp.csv", chunksize=4) as reader:
   .....:     print(reader)
   .....:     for chunk in reader:
   .....:         print(chunk)
   .....: 
<pandas.io.parsers.readers.TextFileReader object at 0x7fd89bc6dc70>
          0         1         2         3
0 -1.294524  0.413738  0.276662 -0.472035
1 -0.013960 -0.362543 -0.006154 -0.923061
2  0.895717  0.805244 -1.206412  2.565646
3  1.431256  1.340309 -1.170299 -0.226169
          0         1         2         3
4  0.410835  0.813850  0.132003 -0.827317
5 -0.076467 -1.187678  1.130127 -1.436737
6 -1.413681  1.607920  1.024180  0.569605
7  0.875906 -2.211372  0.974466 -2.006747
          0         1         2         3
8 -0.410001 -0.078638  0.545952 -1.219217
9 -1.226825  0.769804 -1.281247 -0.727707
```

`iterator=True`를 지정해도 `TextFileReader` 객체를 반환합니다.

```ipython
In [214]: with pd.read_csv("tmp.csv", iterator=True) as reader:
   .....:     print(reader.get_chunk(5))
   .....: 
          0         1         2         3
0 -1.294524  0.413738  0.276662 -0.472035
1 -0.013960 -0.362543 -0.006154 -0.923061
2  0.895717  0.805244 -1.206412  2.565646
3  1.431256  1.340309 -1.170299 -0.226169
4  0.410835  0.813850  0.132003 -0.827317
```

### 파서 엔진 지정하기

pandas는 `engine` 키워드로 선택하는 세 가지 파서 엔진을 지원합니다. C 엔진(`engine='c'`, 기본값), python 엔진(`engine='python'`), pyarrow 엔진(`engine='pyarrow'`, `pyarrow` 패키지 필요)입니다. 일반적으로 pyarrow 엔진은 큰 작업에서 가장 빠르고 대부분의 다른 작업에서는 C 엔진과 속도가 비슷합니다. python 엔진은 가장 느리지만 정규식 구분자와 `skipfooter`를 지원하는 유일한 엔진입니다. 아래 표는 세 엔진을 비교합니다.

|  | `'c'` | `'python'` | `'pyarrow'` |
| --- | --- | --- | --- |
| 기본 엔진 | 예 |  |  |
| 상대 속도 | 빠름 | 가장 느림 | 큰 작업에서 가장 빠름 |
| 멀티스레드 | [큰 파일의 경우](#io-csv-parallel) | 아니요 | 예 |
| 정규식 또는 여러 문자로 된 `sep` | 아니요 | 예 | 아니요 |
| `sep=None`(구분자 자동 감지) | 아니요 | 예 | 아니요 |
| `skipfooter` | 아니요 | 예 | 아니요 |
| `low_memory` | 예 | 아니요 | 아니요 |
| `lineterminator` | 예 | 아니요 | 아니요 |
| `memory_map` | 예 | 예 | 아니요 |
| `iterator` / `chunksize` / `nrows` | 예 | 예 | 아니요 |
| `comment`, `thousands`, `skipinitialspace` | 예 | 예 | 아니요 |
| `dayfirst` | 예 | 예 | 아니요 |
| `converters` | 예 | 예 | 아니요 |
| `quoting`, `dialect` | 예 | 예 | 아니요 |
| `na_filter` | 예 | 예 | 아니요 |

pandas는 가능하면 C 파서(`engine='c'`로 지정)를 사용하지만, C가 지원하지 않는 옵션을 지정하면 Python으로 대체할 수 있습니다. python 엔진만 지원하는 옵션을 전달하면, `engine='python'`으로 python 엔진을 명시적으로 선택하지 않는 한 `ParserWarning`이 발생합니다. 대신 C 엔진을 명시적으로 선택하면 `ValueError`가 발생하며, `engine='pyarrow'`와 함께 pyarrow 엔진이 지원하지 않는 옵션을 전달할 때도 마찬가지입니다.

### 큰 파일을 병렬로 읽기

버전 3.1.0에 추가.

C 엔진으로 큰 파일을 읽을 때 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")는 파일을 청크로 나누어 여러 스레드에서 파싱하며, 이로써 읽기 속도가 상당히 빨라질 수 있습니다. 다음 조건이 모두 성립하면 자동으로 그렇게 합니다.

- `filepath_or_buffer`가 압축되지 않은 로컬 파일 경로임
- C 엔진을 사용함(기본값)
- 머리글 앞부분을 제외한 파일의 데이터 행이 총 5MB 이상임
- 둘 이상의 스레드를 사용함. 아래의 `mode.max_threads`를 참고하세요. 프로세스가 단일 CPU로 제한되면 기본값은 `1`입니다
- `iterator`, `chunksize`, `nrows`, `usecols`, `index_col`, `parse_dates`, 리스트/콜러블 `skiprows`, 여러 행 머리글, UTF-8이 아닌 인코딩처럼 파일을 전체로 파싱해야 하는 옵션을 전달하지 않음

조건에 맞지 않는 호출은 직렬 경로로 대체되며, 결과는 항상 직렬 읽기와 똑같습니다.

스레드 수는 `mode.max_threads` 옵션으로 제어합니다. 기본값은 CPU 코어 수이며, 상한은 `6`이고 프로세스가 사용할 수 있는 CPU로 제한됩니다. 즉 CPU 선호도와, Docker나 Kubernetes에서처럼 프로세스가 자체 cgroup 네임스페이스에서 실행될 때의 cgroup CPU 할당량이 적용됩니다. 병렬 읽기를 끄려면 옵션을 `1`로 설정하세요. 예를 들어 이미 작업을 병렬화하는 애플리케이션 안에서 pandas를 실행할 때입니다.

```python
with pd.option_context("mode.max_threads", 1):
    df = pd.read_csv("large.csv")
```

### 원격 파일 읽기/쓰기

많은 pandas 입출력 함수에 URL을 전달해 원격 파일을 읽거나 쓸 수 있습니다. 다음 예제는 CSV 파일을 읽는 방법을 보여 줍니다.

```python
df = pd.read_csv("https://download.bls.gov/pub/time.series/cu/cu.item", sep="\t")
```

아래와 같이 헤더 키와 값의 매핑을 담은 딕셔너리를 `storage_options` 키워드 인수에 전달하면 HTTP(s) 요청과 함께 사용자 지정 헤더를 보낼 수 있습니다.

```python
headers = {"User-Agent": "pandas"}
df = pd.read_csv(
    "https://download.bls.gov/pub/time.series/cu/cu.item",
    sep="\t",
    storage_options=headers
)
```

로컬 파일이나 HTTP(s)가 아닌 모든 URL은 [fsspec](https://filesystem-spec.readthedocs.io/en/latest/)이 설치되어 있으면 fsspec과 그 여러 파일 시스템 구현(Amazon S3, Google Cloud, SSH, FTP, webHDFS 등 포함)이 처리합니다. 이러한 구현 중 일부는 추가 패키지를 설치해야 합니다. 예를 들어 S3 URL에는 [s3fs](https://pypi.org/project/s3fs/) 라이브러리가 필요합니다.

```python
df = pd.read_json("s3://pandas-test/adatafile.json")
```

원격 저장소 시스템을 다룰 때는 환경 변수나 특별한 위치의 구성 파일로 추가 구성을 해야 할 수 있습니다. 예를 들어 S3 버킷의 데이터에 접근하려면 [S3Fs 문서](https://s3fs.readthedocs.io/en/latest/#credentials)에 나열된 여러 방법 중 하나로 자격 증명을 정의해야 합니다. 여러 저장소 백엔드도 마찬가지이며, `fsspec`에 내장된 구현은 [fsimpl1](https://filesystem-spec.readthedocs.io/en/latest/api.html#built-in-implementations)의 링크를, 기본 `fsspec` 배포판에 포함되지 않은 구현은 [fsimpl2](https://filesystem-spec.readthedocs.io/en/latest/api.html#other-known-implementations)의 링크를 따라가야 합니다.

매개변수를 백엔드 드라이버에 직접 전달할 수도 있습니다. `fsspec`은 `AWS_S3_HOST` 환경 변수를 사용하지 않으므로, endpoint_url을 담은 딕셔너리를 직접 정의해 storage option 매개변수로 전달할 수 있습니다.

```python
storage_options = {"client_kwargs": {"endpoint_url": "http://127.0.0.1:5555"}}
df = pd.read_json("s3://pandas-test/test-1", storage_options=storage_options)
```

더 많은 구성 예제와 문서는 [S3Fs 문서](https://s3fs.readthedocs.io/en/latest/index.html?highlight=host#s3-compatible-storage)에서 볼 수 있습니다.

S3 자격 증명이 *없더라도* 다음과 같이 익명 연결을 지정하면 공개 데이터에 접근할 수 있습니다.

```python
pd.read_csv(
    "s3://ncei-wcsd-archive/data/processed/SH1305/18kHz/SaKe2013"
    "-D20130523-T080854_to_SaKe2013-D20130523-T085643.csv",
    storage_options={"anon": True},
)
```

`fsspec`은 압축 아카이브의 데이터 접근, 파일의 로컬 캐싱 등을 위한 복잡한 URL도 허용합니다. 위 예제를 로컬에 캐싱하려면 호출을 다음과 같이 수정합니다.

```python
pd.read_csv(
    "simplecache::s3://ncei-wcsd-archive/data/processed/SH1305/18kHz/"
    "SaKe2013-D20130523-T080854_to_SaKe2013-D20130523-T085643.csv",
    storage_options={"s3": {"anon": True}},
)
```

여기서 “anon” 매개변수가 캐싱 구현이 아니라 구현의 “s3” 부분을 위한 것임을 지정합니다. 이는 세션이 지속되는 동안에만 임시 디렉터리에 캐싱하지만, 영구 저장소를 지정할 수도 있습니다.

### 데이터 쓰기

#### CSV 형식으로 쓰기

`Series`와 `DataFrame` 객체에는 객체의 내용을 쉼표로 구분된 값 파일로 저장하는 인스턴스 메서드 `to_csv`가 있습니다. 이 함수는 여러 인수를 받습니다. 첫 번째 인수만 필수입니다.

- `path_or_buf`: 쓸 파일의 문자열 경로 또는 파일 객체입니다. 파일 객체이면 `newline=''`로 열어야 합니다
- `sep`: 출력 파일의 필드 구분자(기본값 “,”)
- `na_rep`: 결측값의 문자열 표현(기본값 ‘’)
- `float_format`: 부동소수점 수의 형식 문자열
- `columns`: 쓸 열(기본값 None)
- `header`: 열 이름을 쓸지 여부(기본값 True)
- `index`: 행(인덱스) 이름을 쓸지 여부(기본값 True)
- `index_label`: 원하는 경우 인덱스 열의 열 레이블. None(기본값)이고 `header`와 `index`가 True이면 인덱스 이름이 사용됩니다. (`DataFrame`이 MultiIndex를 사용하면 시퀀스를 제공해야 합니다.)
- `mode`: Python 쓰기 모드, 기본값 ‘w’
- `encoding`: Python 3 이전 버전에서 내용이 ASCII가 아닌 경우 사용할 인코딩을 나타내는 문자열
- `lineterminator`: 줄 끝을 나타내는 문자 시퀀스(기본값 `os.linesep`)
- `quoting`: csv 모듈과 같은 따옴표 규칙을 설정합니다(기본값 csv.QUOTE_MINIMAL). `float_format`을 설정하면 부동소수점 수가 문자열로 변환되어 csv.QUOTE_NONNUMERIC이 이를 숫자가 아닌 것으로 취급한다는 점에 유의하세요
- `quotechar`: 필드를 따옴표로 묶는 데 사용하는 문자(기본값 ‘”’)
- `doublequote`: 필드 안의 `quotechar` 처리를 제어합니다(기본값 True)
- `escapechar`: 필요할 때 `sep`과 `quotechar`를 이스케이프하는 데 사용하는 문자(기본값 None)
- `chunksize`: 한 번에 쓸 행의 수
- `date_format`: datetime 객체의 형식 문자열

#### 형식화된 문자열 쓰기

`DataFrame` 객체에는 객체의 문자열 표현을 제어할 수 있는 인스턴스 메서드 `to_string`이 있습니다. 모든 인수는 선택 사항입니다.

- `buf` 기본값 None, 예를 들어 StringIO 객체
- `columns` 기본값 None, 쓸 열
- `col_space` 기본값 None, 각 열의 최소 너비.
- `na_rep` 기본값 `NaN`, NA 값의 표현
- `formatters` 기본값 None, 각각 인수 하나를 받아 형식화된 문자열을 반환하는 함수의 (열별) 딕셔너리
- `float_format` 기본값 None, (부동소수점) 인수 하나를 받아 형식화된 문자열을 반환하는 함수. `DataFrame`의 부동소수점 수에 적용됩니다.
- `sparsify` 기본값 True, 계층적 인덱스가 있는 `DataFrame`에서 각 행마다 모든 MultiIndex 키를 출력하려면 False로 설정합니다.
- `index_names` 기본값 True, 인덱스의 이름을 출력합니다
- `index` 기본값 True, 인덱스(즉 행 레이블)를 출력합니다
- `header` 기본값 True, 열 레이블을 출력합니다
- `justify` 기본값 `left`, 열 머리글을 왼쪽 또는 오른쪽 정렬로 출력합니다

`Series` 객체에도 `to_string` 메서드가 있지만 `buf`, `na_rep`, `float_format` 인수만 있습니다. `True`로 설정하면 Series의 길이를 추가로 출력하는 `length` 인수도 있습니다.

## JSON

`JSON` 형식의 파일과 문자열을 읽고 씁니다.

### JSON 쓰기

`Series`나 `DataFrame`은 유효한 JSON 문자열로 변환할 수 있습니다. 선택적 매개변수와 함께 `to_json`을 사용하세요.

- `path_or_buf`: 출력을 쓸 경로 이름 또는 버퍼. `None`일 수 있으며, 이 경우 JSON 문자열이 반환됩니다.
- `orient` :

  **`Series`:**
    - 기본값은 `index`입니다
    - 허용되는 값은 {`split`, `records`, `index`}입니다

  **`DataFrame`:**
    - 기본값은 `columns`입니다
    - 허용되는 값은 {`split`, `records`, `index`, `columns`, `values`, `table`}입니다

  JSON 문자열의 형식

  |  |  |
  | --- | --- |
  | `split` | {index -> [index]; columns -> [columns]; data -> [values]} 형태의 딕셔너리 |
  | `records` | [{column -> value}; … ] 형태의 리스트 |
  | `index` | {index -> {column -> value}} 형태의 딕셔너리 |
  | `columns` | {column -> {index -> value}} 형태의 딕셔너리 |
  | `values` | 값 배열만 |
  | `table` | JSON [Table Schema](https://specs.frictionlessdata.io/table-schema/)를 따름 |
- `date_format`: 문자열, 날짜 변환의 종류. 타임스탬프는 ‘epoch’, ISO8601은 ‘iso’.
- `double_precision`: 부동소수점 값을 인코딩할 때 사용할 소수 자릿수, 기본값 10.
- `force_ascii`: 인코딩된 문자열을 ASCII로 강제함, 기본값 True.
- `date_unit`: 인코딩할 시간 단위로, 타임스탬프와 ISO8601 정밀도를 결정합니다. 초, 밀리초, 마이크로초, 나노초에 대해 각각 ‘s’, ‘ms’, ‘us’, ‘ns’ 중 하나입니다. 기본값 ‘ms’.
- `default_handler`: 객체를 JSON에 적합한 형식으로 달리 변환할 수 없을 때 호출할 핸들러. 변환할 객체인 인수 하나를 받아 직렬화할 수 있는 객체를 반환합니다.
- `lines`: `records` orient이면 각 레코드를 한 줄에 하나씩 json으로 씁니다.
- `mode`: 문자열, 경로에 쓸 때의 쓰기 모드. 쓰기는 ‘w’, 덧붙이기는 ‘a’. 기본값 ‘w’

`NaN`, `NaT`, `None`은 `null`로 변환되고, `datetime` 객체는 `date_format`과 `date_unit` 매개변수에 따라 변환된다는 점에 유의하세요.

```ipython
In [215]: dfj = pd.DataFrame(np.random.randn(5, 2), columns=list("AB"))

In [216]: json = dfj.to_json()

In [217]: json
Out[217]: '{"A":{"0":-0.1213062281,"1":0.6957746499,"2":0.9597255933,"3":-0.6199759194,"4":-0.7323393705},"B":{"0":-0.0978826728,"1":0.3417343559,"2":-1.1103361029,"3":0.1497483186,"4":0.6877383895}}'
```

#### orient 옵션

결과 JSON 파일 / 문자열의 형식에는 여러 가지 옵션이 있습니다. 다음 `DataFrame`과 `Series`를 생각해 봅시다.

```ipython
In [218]: dfjo = pd.DataFrame(
   .....:     dict(A=range(1, 4), B=range(4, 7), C=range(7, 10)),
   .....:     columns=list("ABC"),
   .....:     index=list("xyz"),
   .....: )
   .....: 

In [219]: dfjo
Out[219]: 
   A  B  C
x  1  4  7
y  2  5  8
z  3  6  9

In [220]: sjo = pd.Series(dict(x=15, y=16, z=17), name="D")

In [221]: sjo
Out[221]: 
x    15
y    16
z    17
Name: D, dtype: int64
```

**열 지향**(`DataFrame`의 기본값)은 열 레이블을 기본 인덱스로 하는 중첩된 JSON 객체로 데이터를 직렬화합니다.

```ipython
In [222]: dfjo.to_json(orient="columns")
Out[222]: '{"A":{"x":1,"y":2,"z":3},"B":{"x":4,"y":5,"z":6},"C":{"x":7,"y":8,"z":9}}'

# Not available for Series
```

**인덱스 지향**(`Series`의 기본값)은 열 지향과 비슷하지만 인덱스 레이블이 기본이 됩니다.

```ipython
In [223]: dfjo.to_json(orient="index")
Out[223]: '{"x":{"A":1,"B":4,"C":7},"y":{"A":2,"B":5,"C":8},"z":{"A":3,"B":6,"C":9}}'

In [224]: sjo.to_json(orient="index")
Out[224]: '{"x":15,"y":16,"z":17}'
```

**레코드 지향**은 데이터를 열 -> 값 레코드의 JSON 배열로 직렬화하며 인덱스 레이블은 포함하지 않습니다. 이는 `DataFrame` 데이터를 JavaScript 라이브러리 `d3.js` 같은 플롯 라이브러리에 전달할 때 유용합니다.

```ipython
In [225]: dfjo.to_json(orient="records")
Out[225]: '[{"A":1,"B":4,"C":7},{"A":2,"B":5,"C":8},{"A":3,"B":6,"C":9}]'

In [226]: sjo.to_json(orient="records")
Out[226]: '[15,16,17]'
```

**값 지향**은 값만 중첩된 JSON 배열로 직렬화하는 최소한의 옵션이며, 열 레이블과 인덱스 레이블은 포함하지 않습니다.

```ipython
In [227]: dfjo.to_json(orient="values")
Out[227]: '[[1,4,7],[2,5,8],[3,6,9]]'

# Not available for Series
```

**분할 지향**은 값, 인덱스, 열의 항목이 따로 있는 JSON 객체로 직렬화합니다. `Series`에서는 이름도 포함됩니다.

```ipython
In [228]: dfjo.to_json(orient="split")
Out[228]: '{"columns":["A","B","C"],"index":["x","y","z"],"data":[[1,4,7],[2,5,8],[3,6,9]]}'

In [229]: sjo.to_json(orient="split")
Out[229]: '{"name":"D","index":["x","y","z"],"data":[15,16,17]}'
```

**테이블 지향**은 JSON [Table Schema](https://specs.frictionlessdata.io/table-schema/)로 직렬화하며, dtype과 인덱스 이름을 비롯한 메타데이터를 보존할 수 있습니다.

참고

JSON 객체로 인코딩하는 orient 옵션은 왕복 직렬화에서 인덱스 레이블과 열 레이블의 순서를 유지하지 않습니다. 레이블 순서를 유지하려면 순서 있는 컨테이너를 사용하는 `split` 옵션을 사용하세요.

#### 날짜 처리

ISO 날짜 형식으로 쓰기:

```ipython
In [230]: dfd = pd.DataFrame(np.random.randn(5, 2), columns=list("AB"))

In [231]: dfd["date"] = pd.Timestamp("20130101")

In [232]: dfd = dfd.sort_index(axis=1, ascending=False)

In [233]: json = dfd.to_json(date_format="iso")

In [234]: json
Out[234]: '{"date":{"0":"2013-01-01T00:00:00.000","1":"2013-01-01T00:00:00.000","2":"2013-01-01T00:00:00.000","3":"2013-01-01T00:00:00.000","4":"2013-01-01T00:00:00.000"},"B":{"0":0.403309524,"1":0.3016244523,"2":-1.3698493577,"3":1.4626960492,"4":-0.8265909164},"A":{"0":0.1764443426,"1":-0.1549507744,"2":-2.1798606054,"3":-0.9542078401,"4":-1.7431609117}}'
```

마이크로초가 있는 ISO 날짜 형식으로 쓰기:

```ipython
In [235]: json = dfd.to_json(date_format="iso", date_unit="us")

In [236]: json
Out[236]: '{"date":{"0":"2013-01-01T00:00:00.000000","1":"2013-01-01T00:00:00.000000","2":"2013-01-01T00:00:00.000000","3":"2013-01-01T00:00:00.000000","4":"2013-01-01T00:00:00.000000"},"B":{"0":0.403309524,"1":0.3016244523,"2":-1.3698493577,"3":1.4626960492,"4":-0.8265909164},"A":{"0":0.1764443426,"1":-0.1549507744,"2":-2.1798606054,"3":-0.9542078401,"4":-1.7431609117}}'
```

날짜 인덱스와 날짜 열을 파일에 쓰기:

```ipython
In [237]: dfj2 = dfj.copy()

In [238]: dfj2["date"] = pd.Timestamp("20130101")

In [239]: dfj2["ints"] = list(range(5))

In [240]: dfj2["bools"] = True

In [241]: dfj2.index = pd.date_range("20130101", periods=5)

In [242]: dfj2.to_json("test.json", date_format="iso")

In [243]: with open("test.json") as fh:
   .....:     print(fh.read())
   .....: 
{"A":{"2013-01-01T00:00:00.000":-0.1213062281,"2013-01-02T00:00:00.000":0.6957746499,"2013-01-03T00:00:00.000":0.9597255933,"2013-01-04T00:00:00.000":-0.6199759194,"2013-01-05T00:00:00.000":-0.7323393705},"B":{"2013-01-01T00:00:00.000":-0.0978826728,"2013-01-02T00:00:00.000":0.3417343559,"2013-01-03T00:00:00.000":-1.1103361029,"2013-01-04T00:00:00.000":0.1497483186,"2013-01-05T00:00:00.000":0.6877383895},"date":{"2013-01-01T00:00:00.000":"2013-01-01T00:00:00.000","2013-01-02T00:00:00.000":"2013-01-01T00:00:00.000","2013-01-03T00:00:00.000":"2013-01-01T00:00:00.000","2013-01-04T00:00:00.000":"2013-01-01T00:00:00.000","2013-01-05T00:00:00.000":"2013-01-01T00:00:00.000"},"ints":{"2013-01-01T00:00:00.000":0,"2013-01-02T00:00:00.000":1,"2013-01-03T00:00:00.000":2,"2013-01-04T00:00:00.000":3,"2013-01-05T00:00:00.000":4},"bools":{"2013-01-01T00:00:00.000":true,"2013-01-02T00:00:00.000":true,"2013-01-03T00:00:00.000":true,"2013-01-04T00:00:00.000":true,"2013-01-05T00:00:00.000":true}}
```

#### 대체 동작

JSON 직렬화기가 컨테이너의 내용을 직접 처리할 수 없으면 다음과 같은 방식으로 대체합니다.

- dtype이 지원되지 않으면(예: `np.complex_`), `default_handler`가 제공된 경우 각 값에 대해 이를 호출하고, 그렇지 않으면 예외가 발생합니다.
- 객체가 지원되지 않으면 다음을 시도합니다.

  > - 객체에 `toDict` 메서드가 정의되어 있는지 확인하고 호출합니다. `toDict` 메서드는 `dict`를 반환해야 하며, 이것이 JSON으로 직렬화됩니다.
  > - `default_handler`가 제공되었으면 호출합니다.
  > - 내용을 순회해 객체를 `dict`로 변환합니다. 그러나 이는 자주 `OverflowError`로 실패하거나 예상치 못한 결과를 냅니다.

일반적으로 지원되지 않는 객체나 dtype에 대한 가장 좋은 접근법은 `default_handler`를 제공하는 것입니다. 예를 들면 다음과 같습니다.

```python
>>> DataFrame([1.0, 2.0, complex(1.0, 2.0)]).to_json()  # raises
RuntimeError: Unhandled numpy dtype 15
```

위 경우는 간단한 `default_handler`를 지정해 처리할 수 있습니다.

```ipython
In [244]: pd.DataFrame([1.0, 2.0, complex(1.0, 2.0)]).to_json(default_handler=str)
Out[244]: '{"0":{"0":"(1+0j)","1":"(2+0j)","2":"(1+2j)"}}'
```

### JSON 읽기

JSON 문자열을 pandas 객체로 읽을 때는 여러 매개변수를 사용할 수 있습니다. `typ`을 제공하지 않거나 `None`이면 파서는 `DataFrame`을 파싱하려고 합니다. `Series` 파싱을 명시적으로 강제하려면 `typ=series`를 전달하세요

- `filepath_or_buffer`: **유효한** JSON 문자열 또는 파일 핸들 / StringIO. 문자열은 URL일 수 있습니다. 유효한 URL 스킴에는 http, ftp, S3, file이 있습니다. file URL에는 호스트가 필요합니다. 예를 들어 로컬 파일은 file ://localhost/path/to/table.json 일 수 있습니다
- `typ`: 복원할 객체의 타입(series 또는 frame), 기본값 ‘frame’
- `orient` :

  **Series :**
    - 기본값은 `index`입니다
    - 허용되는 값은 {`split`, `records`, `index`}입니다

  **DataFrame**
    - 기본값은 `columns`입니다
    - 허용되는 값은 {`split`, `records`, `index`, `columns`, `values`, `table`}입니다

  JSON 문자열의 형식

  |  |  |
  | --- | --- |
  | `split` | {index -> [index]; columns -> [columns]; data -> [values]} 형태의 딕셔너리 |
  | `records` | [{column -> value} …] 형태의 리스트 |
  | `index` | {index -> {column -> value}} 형태의 딕셔너리 |
  | `columns` | {column -> {index -> value}} 형태의 딕셔너리 |
  | `values` | 값 배열만 |
  | `table` | JSON [Table Schema](https://specs.frictionlessdata.io/table-schema/)를 따름 |
- `dtype`: True이면 dtype을 추론하고, 열에서 dtype으로의 딕셔너리이면 그것을 사용하며, `False`이면 dtype을 전혀 추론하지 않습니다. 기본값은 True이며 데이터에만 적용됩니다.
- `convert_axes`: 불리언, 축을 적절한 dtype으로 변환하려고 시도함, 기본값은 `True`
- `convert_dates`: 날짜로 파싱할 열의 리스트. `True`이면 날짜와 비슷한 열을 파싱하려고 시도함, 기본값은 `True`.

  버전 3.1.0부터 폐지됨: 타입 변환을 끄려면 `dtype=False`를 전달하고, 또는 읽은 뒤 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")으로 날짜 열을 파싱하세요.
- `keep_default_dates`: 불리언, 기본값 `True`. 날짜를 파싱하는 경우 기본 날짜 유사 열을 파싱합니다.

  버전 3.1.0부터 폐지됨: 타입 변환을 끄려면 `dtype=False`를 전달하고, 또는 읽은 뒤 [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")으로 날짜 열을 파싱하세요.
- `precise_float`: 불리언, 기본값 `False`. 문자열을 배정밀도 값으로 디코딩할 때 정밀도가 더 높은 함수(strtod)를 사용하려면 설정하세요. 기본값(`False`)은 빠르지만 덜 정밀한 내장 기능을 사용합니다.
- `date_unit`: 문자열, 날짜를 변환할 때 감지할 타임스탬프 단위. 기본값 None. 기본적으로 타임스탬프 정밀도를 감지하며, 이를 원하지 않으면 ‘s’, ‘ms’, ‘us’, ‘ns’ 중 하나를 전달해 타임스탬프 정밀도를 각각 초, 밀리초, 마이크로초, 나노초로 강제하세요.
- `lines`: 파일을 한 줄에 json 객체 하나씩으로 읽습니다.
- `encoding`: py3 바이트를 디코딩하는 데 사용할 인코딩.
- `chunksize`: `lines=True`와 함께 사용하면, 반복마다 `chunksize`개 줄을 읽어 들이는 `pandas.api.typing.JsonReader`를 반환합니다.
- `engine`: 내장 JSON 파서인 `"ujson"` 또는 pyarrow의 `pyarrow.json.read_json`으로 디스패치하는 `"pyarrow"`. `"pyarrow"`는 `lines=True`일 때만 사용할 수 있습니다

JSON을 파싱할 수 없으면 파서는 `ValueError/TypeError/AssertionError` 중 하나를 발생시킵니다.

JSON으로 인코딩할 때 기본값이 아닌 `orient`를 사용했다면, 디코딩이 합리적인 결과를 내도록 여기에도 같은 옵션을 전달해야 합니다. 개요는 [Orient Options](#orient-options)를 참고하세요.

#### 데이터 변환

기본값인 `convert_axes=True`, `dtype=True`, `convert_dates=True`는 축과 모든 데이터를 날짜를 포함한 적절한 타입으로 파싱하려고 합니다. 특정 dtype을 재정의해야 하면 `dtype`에 딕셔너리를 전달하세요. `convert_axes`는 축에 있는 문자열과 비슷한 숫자(예: ‘1’, ‘2’)를 유지해야 하는 경우에만 `False`로 설정해야 합니다.

참고

`convert_dates=True`이고 데이터나 열 레이블이 ‘날짜와 비슷해’ 보이면 큰 정수 값이 날짜로 변환될 수 있습니다. 정확한 임계값은 지정한 `date_unit`에 따라 다릅니다. ‘날짜와 비슷하다’는 것은 열 레이블이 다음 기준 중 하나를 만족한다는 뜻입니다.

- `'_at'`으로 끝남
- `'_time'`으로 끝남
- `'timestamp'`로 시작함
- `'modified'`임
- `'date'`임

경고

JSON 데이터를 읽을 때 dtype으로의 자동 강제 변환에는 몇 가지 특이점이 있습니다.

- 인덱스는 직렬화와 다른 순서로 재구성될 수 있습니다. 즉 반환된 순서가 직렬화 전과 같다고 보장되지 않습니다
- `float` 데이터였던 열은 안전하게 할 수 있으면 `integer`로 변환됩니다. 예: `1.`의 열
- 불리언 열은 재구성할 때 `integer`로 변환됩니다

따라서 `dtype` 키워드 인수로 특정 dtype을 지정하고 싶은 경우가 있습니다.

JSON 문자열에서 읽기:

```ipython
In [245]: from io import StringIO

In [246]: pd.read_json(StringIO(json))
Out[246]: 
        date         B         A
0 2013-01-01  0.403310  0.176444
1 2013-01-01  0.301624 -0.154951
2 2013-01-01 -1.369849 -2.179861
3 2013-01-01  1.462696 -0.954208
4 2013-01-01 -0.826591 -1.743161
```

파일에서 읽기:

```ipython
In [247]: pd.read_json("test.json")
Out[247]: 
                   A         B       date  ints  bools
2013-01-01 -0.121306 -0.097883 2013-01-01     0   True
2013-01-02  0.695775  0.341734 2013-01-01     1   True
2013-01-03  0.959726 -1.110336 2013-01-01     2   True
2013-01-04 -0.619976  0.149748 2013-01-01     3   True
2013-01-05 -0.732339  0.687738 2013-01-01     4   True
```

데이터를 변환하지 않기(축과 날짜는 여전히 변환):

```ipython
In [248]: pd.read_json("test.json", dtype=object).dtypes
Out[248]: 
A                object
B                object
date     datetime64[us]
ints             object
bools            object
dtype: object
```

변환할 dtype 지정하기:

```ipython
In [249]: pd.read_json("test.json", dtype={"A": "float32", "bools": "int8"}).dtypes
Out[249]: 
A               float32
B               float64
date     datetime64[us]
ints              int64
bools              int8
dtype: object
```

문자열 인덱스 유지하기:

```ipython
In [250]: from io import StringIO

In [251]: si = pd.DataFrame(
   .....:     np.zeros((4, 4)), columns=list(range(4)), index=[str(i) for i in range(4)]
   .....: )
   .....: 

In [252]: si
Out[252]: 
     0    1    2    3
0  0.0  0.0  0.0  0.0
1  0.0  0.0  0.0  0.0
2  0.0  0.0  0.0  0.0
3  0.0  0.0  0.0  0.0

In [253]: si.index
Out[253]: Index(['0', '1', '2', '3'], dtype='str')

In [254]: si.columns
Out[254]: Index([0, 1, 2, 3], dtype='int64')

In [255]: json = si.to_json()

In [256]: sij = pd.read_json(StringIO(json), convert_axes=False)

In [257]: sij
Out[257]: 
   0  1  2  3
0  0  0  0  0
1  0  0  0  0
2  0  0  0  0
3  0  0  0  0

In [258]: sij.index
Out[258]: Index(['0', '1', '2', '3'], dtype='str')

In [259]: sij.columns
Out[259]: Index(['0', '1', '2', '3'], dtype='str')
```

나노초로 쓴 날짜는 나노초로 다시 읽어야 합니다.

```ipython
In [260]: from io import StringIO

In [261]: json = dfj2.to_json(date_format="iso", date_unit="ns")

# Try to parse timestamps as milliseconds -> Won't Work
In [262]: dfju = pd.read_json(StringIO(json), date_unit="ms")

In [263]: dfju
Out[263]: 
                   A         B       date  ints  bools
2013-01-01 -0.121306 -0.097883 2013-01-01     0   True
2013-01-02  0.695775  0.341734 2013-01-01     1   True
2013-01-03  0.959726 -1.110336 2013-01-01     2   True
2013-01-04 -0.619976  0.149748 2013-01-01     3   True
2013-01-05 -0.732339  0.687738 2013-01-01     4   True

# Let pandas detect the correct precision
In [264]: dfju = pd.read_json(StringIO(json))

In [265]: dfju
Out[265]: 
                   A         B       date  ints  bools
2013-01-01 -0.121306 -0.097883 2013-01-01     0   True
2013-01-02  0.695775  0.341734 2013-01-01     1   True
2013-01-03  0.959726 -1.110336 2013-01-01     2   True
2013-01-04 -0.619976  0.149748 2013-01-01     3   True
2013-01-05 -0.732339  0.687738 2013-01-01     4   True

# Or specify that all timestamps are in nanoseconds
In [266]: dfju = pd.read_json(StringIO(json), date_unit="ns")

In [267]: dfju
Out[267]: 
                   A         B       date  ints  bools
2013-01-01 -0.121306 -0.097883 2013-01-01     0   True
2013-01-02  0.695775  0.341734 2013-01-01     1   True
2013-01-03  0.959726 -1.110336 2013-01-01     2   True
2013-01-04 -0.619976  0.149748 2013-01-01     3   True
2013-01-05 -0.732339  0.687738 2013-01-01     4   True
```

`dtype_backend` 인수를 설정하면 결과 DataFrame에 사용되는 기본 dtype을 제어할 수 있습니다.

```ipython
In [268]: data = (
   .....:  '{"a":{"0":1,"1":3},"b":{"0":2.5,"1":4.5},"c":{"0":true,"1":false},"d":{"0":"a","1":"b"},'
   .....:  '"e":{"0":null,"1":6.0},"f":{"0":null,"1":7.5},"g":{"0":null,"1":true},"h":{"0":null,"1":"a"},'
   .....:  '"i":{"0":"12-31-2019","1":"12-31-2019"},"j":{"0":null,"1":null}}'
   .....: )
   .....: 

In [269]: df = pd.read_json(StringIO(data), dtype_backend="pyarrow")

In [270]: df
Out[270]: 
   a    b      c  d     e     f     g     h           i     j
0  1  2.5   True  a  <NA>  <NA>  <NA>  <NA>  12-31-2019  None
1  3  4.5  False  b     6   7.5  True     a  12-31-2019  None

In [271]: df.dtypes
Out[271]: 
a     int64[pyarrow]
b    double[pyarrow]
c      bool[pyarrow]
d    string[pyarrow]
e     int64[pyarrow]
f    double[pyarrow]
g      bool[pyarrow]
h    string[pyarrow]
i    string[pyarrow]
j      null[pyarrow]
dtype: object
```

### 정규화

pandas는 딕셔너리나 딕셔너리의 리스트를 받아 이 반구조화된 데이터를 평평한 테이블로 *정규화*하는 유틸리티 함수를 제공합니다.

```ipython
In [272]: data = [
   .....:     {"id": 1, "name": {"first": "Coleen", "last": "Volk"}},
   .....:     {"name": {"given": "Mark", "family": "Regner"}},
   .....:     {"id": 2, "name": "Faye Raker"},
   .....: ]
   .....: 

In [273]: pd.json_normalize(data)
Out[273]: 
    id name.first name.last name.given name.family        name
0  1.0     Coleen      Volk        NaN         NaN         NaN
1  NaN        NaN       NaN       Mark      Regner         NaN
2  2.0        NaN       NaN        NaN         NaN  Faye Raker
```

```ipython
In [274]: data = [
   .....:     {
   .....:         "state": "Florida",
   .....:         "shortname": "FL",
   .....:         "info": {"governor": "Rick Scott"},
   .....:         "county": [
   .....:             {"name": "Dade", "population": 12345},
   .....:             {"name": "Broward", "population": 40000},
   .....:             {"name": "Palm Beach", "population": 60000},
   .....:         ],
   .....:     },
   .....:     {
   .....:         "state": "Ohio",
   .....:         "shortname": "OH",
   .....:         "info": {"governor": "John Kasich"},
   .....:         "county": [
   .....:             {"name": "Summit", "population": 1234},
   .....:             {"name": "Cuyahoga", "population": 1337},
   .....:         ],
   .....:     },
   .....: ]
   .....: 

In [275]: pd.json_normalize(data, "county", ["state", "shortname", ["info", "governor"]])
Out[275]: 
         name  population    state shortname info.governor
0        Dade       12345  Florida        FL    Rick Scott
1     Broward       40000  Florida        FL    Rick Scott
2  Palm Beach       60000  Florida        FL    Rick Scott
3      Summit        1234     Ohio        OH   John Kasich
4    Cuyahoga        1337     Ohio        OH   John Kasich
```

max_level 매개변수를 사용하면 어느 레벨에서 정규화를 끝낼지 더 세밀하게 제어할 수 있습니다. max_level=1이면 다음 코드는 제공된 딕셔너리의 첫 번째 중첩 레벨까지 정규화합니다.

```ipython
In [276]: data = [
   .....:     {
   .....:         "CreatedBy": {"Name": "User001"},
   .....:         "Lookup": {
   .....:             "TextField": "Some text",
   .....:             "UserField": {"Id": "ID001", "Name": "Name001"},
   .....:         },
   .....:         "Image": {"a": "b"},
   .....:     }
   .....: ]
   .....: 

In [277]: pd.json_normalize(data, max_level=1)
Out[277]: 
  CreatedBy.Name Lookup.TextField                    Lookup.UserField Image.a
0        User001        Some text  {'Id': 'ID001', 'Name': 'Name001'}       b
```

### 줄로 구분된 json

pandas는 Hadoop이나 Spark를 사용하는 데이터 처리 파이프라인에서 흔한 줄로 구분된 json 파일을 읽고 쓸 수 있습니다.

줄로 구분된 json 파일의 경우 pandas는 한 번에 `chunksize`개 줄을 읽어 들이는 이터레이터도 반환할 수 있습니다. 이는 큰 파일이나 스트림에서 읽을 때 유용할 수 있습니다.

```ipython
In [278]: from io import StringIO

In [279]: jsonl = """
   .....:     {"a": 1, "b": 2}
   .....:     {"a": 3, "b": 4}
   .....: """
   .....: 

In [280]: df = pd.read_json(StringIO(jsonl), lines=True)

In [281]: df
Out[281]: 
   a  b
0  1  2
1  3  4

In [282]: df.to_json(orient="records", lines=True)
Out[282]: '{"a":1,"b":2}\n{"a":3,"b":4}\n'

# reader is an iterator that returns ``chunksize`` lines each iteration
In [283]: with pd.read_json(StringIO(jsonl), lines=True, chunksize=1) as reader:
   .....:     reader
   .....:     for chunk in reader:
   .....:         print(chunk)
   .....: 
Empty DataFrame
Columns: []
Index: []
   a  b
0  1  2
   a  b
1  3  4
```

`engine="pyarrow"`를 지정하면 pyarrow 리더로도 줄로 구분된 json을 읽을 수 있습니다.

```ipython
In [284]: from io import BytesIO

In [285]: df = pd.read_json(BytesIO(jsonl.encode()), lines=True, engine="pyarrow")

In [286]: df
Out[286]: 
   a  b
0  1  2
1  3  4
```

버전 2.0.0에 추가.

### 테이블 스키마

[Table Schema](https://specs.frictionlessdata.io/table-schema/)는 표 형식 데이터셋을 JSON 객체로 기술하는 사양입니다. JSON에는 필드 이름, 타입, 기타 속성에 관한 정보가 포함됩니다. orient `table`을 사용하면 `schema`와 `data` 두 필드가 있는 JSON 문자열을 만들 수 있습니다.

```ipython
In [287]: df = pd.DataFrame(
   .....:     {
   .....:         "A": [1, 2, 3],
   .....:         "B": ["a", "b", "c"],
   .....:         "C": pd.date_range("2016-01-01", freq="D", periods=3),
   .....:     },
   .....:     index=pd.Index(range(3), name="idx"),
   .....: )
   .....: 

In [288]: df
Out[288]: 
     A  B          C
idx                 
0    1  a 2016-01-01
1    2  b 2016-01-02
2    3  c 2016-01-03

In [289]: df.to_json(orient="table", date_format="iso")
Out[289]: '{"schema":{"fields":[{"name":"idx","type":"integer"},{"name":"A","type":"integer"},{"name":"B","type":"string","extDtype":"str"},{"name":"C","type":"datetime"}],"primaryKey":["idx"],"pandas_version":"1.4.0"},"data":[{"idx":0,"A":1,"B":"a","C":"2016-01-01T00:00:00.000"},{"idx":1,"A":2,"B":"b","C":"2016-01-02T00:00:00.000"},{"idx":2,"A":3,"B":"c","C":"2016-01-03T00:00:00.000"}]}'
```

`schema` 필드에는 `fields` 키가 있으며, 그 안에는 `Index`나 `MultiIndex`를 포함한 열 이름과 타입 쌍의 리스트가 있습니다(타입 목록은 아래 참고). (Multi)index가 고유하면 `schema` 필드에 `primaryKey` 필드도 포함됩니다.

두 번째 필드 `data`에는 `records` orient로 직렬화된 데이터가 들어 있습니다. 인덱스가 포함되며, 모든 날짜 시간은 Table Schema 사양의 요구에 따라 ISO 8601 형식입니다.

지원되는 타입의 전체 목록은 Table Schema 사양에 설명되어 있습니다. 이 표는 pandas 타입의 대응을 보여 줍니다.

| pandas 타입 | Table Schema 타입 |
| --- | --- |
| int64 | integer |
| float64 | number |
| bool | boolean |
| datetime64[ns] | datetime |
| timedelta64[ns] | duration |
| categorical | any |
| object | str |

생성된 테이블 스키마에 관한 몇 가지 참고 사항은 다음과 같습니다.

- `schema` 객체에는 `pandas_version` 필드가 있습니다. 여기에는 pandas의 스키마 방언 버전이 들어 있으며, 개정될 때마다 증가합니다.
- 모든 날짜는 직렬화할 때 UTC로 변환됩니다. 시간대 정보가 없는 값도 마찬가지이며, 이는 오프셋이 0인 UTC로 취급됩니다.

  ```ipython
  In [290]: from pandas.io.json import build_table_schema

  In [291]: s = pd.Series(pd.date_range("2016", periods=4))

  In [292]: build_table_schema(s)
  Out[292]: 
  {'fields': [{'name': 'index', 'type': 'integer'},
    {'name': 'values', 'type': 'datetime'}],
   'primaryKey': ['index'],
   'pandas_version': '1.4.0'}
  ```
- 시간대가 있는 날짜 시간(직렬화 전)에는 시간대 이름을 담은 추가 필드 `tz`가 포함됩니다(예: `'US/Central'`).

  ```ipython
  In [293]: s_tz = pd.Series(pd.date_range("2016", periods=12, tz="US/Central"))

  In [294]: build_table_schema(s_tz)
  Out[294]: 
  {'fields': [{'name': 'index', 'type': 'integer'},
    {'name': 'values', 'type': 'datetime', 'tz': 'US/Central'}],
   'primaryKey': ['index'],
   'pandas_version': '1.4.0'}
  ```
- Period는 직렬화 전에 타임스탬프로 변환되므로 똑같이 UTC로 변환되는 동작을 합니다. 또한 period에는 기간의 빈도를 담은 추가 필드 `freq`가 있습니다. 예: `'A-DEC'`.

  ```ipython
  In [295]: s_per = pd.Series(1, index=pd.period_range("2016", freq="Y-DEC", periods=4))

  In [296]: build_table_schema(s_per)
  Out[296]: 
  {'fields': [{'name': 'index', 'type': 'datetime', 'freq': 'YE-DEC'},
    {'name': 'values', 'type': 'integer'}],
   'primaryKey': ['index'],
   'pandas_version': '1.4.0'}
  ```
- 범주형은 `any` 타입과 가능한 값의 집합을 나열하는 `enum` 제약 조건을 사용합니다. 추가로 `ordered` 필드가 포함됩니다.

  ```ipython
  In [297]: s_cat = pd.Series(pd.Categorical(["a", "b", "a"]))

  In [298]: build_table_schema(s_cat)
  Out[298]: 
  {'fields': [{'name': 'index', 'type': 'integer'},
    {'name': 'values',
     'type': 'any',
     'constraints': {'enum': ['a', 'b']},
     'ordered': False}],
   'primaryKey': ['index'],
   'pandas_version': '1.4.0'}
  ```
- *인덱스가 고유하면* 레이블 배열을 담은 `primaryKey` 필드가 포함됩니다.

  ```ipython
  In [299]: s_dupe = pd.Series([1, 2], index=[1, 1])

  In [300]: build_table_schema(s_dupe)
  Out[300]: 
  {'fields': [{'name': 'index', 'type': 'integer'},
    {'name': 'values', 'type': 'integer'}],
   'pandas_version': '1.4.0'}
  ```
- MultiIndex에서도 `primaryKey`의 동작은 같지만, 이 경우 `primaryKey`는 배열입니다.

  ```ipython
  In [301]: s_multi = pd.Series(1, index=pd.MultiIndex.from_product([("a", "b"), (0, 1)]))

  In [302]: build_table_schema(s_multi)
  Out[302]: 
  {'fields': [{'name': 'level_0', 'type': 'string', 'extDtype': 'str'},
    {'name': 'level_1', 'type': 'integer'},
    {'name': 'values', 'type': 'integer'}],
   'primaryKey': FrozenList(['level_0', 'level_1']),
   'pandas_version': '1.4.0'}
  ```
- 기본 이름 지정은 대체로 다음 규칙을 따릅니다.

  > - series의 경우 `object.name`을 사용합니다. 그것이 none이면 이름은 `values`입니다
  > - `DataFrames`의 경우 열 이름을 문자열로 바꾼 것을 사용합니다
  > - `Index`(`MultiIndex` 아님)의 경우 `index.name`을 사용하며, 그것이 None이면 `index`로 대체합니다.
  > - `MultiIndex`의 경우 `mi.names`를 사용합니다. 이름이 없는 레벨이 있으면 `level_<i>`를 사용합니다.

`read_json`도 `orient='table'`을 인수로 받습니다. 이를 통해 dtype과 인덱스 이름 같은 메타데이터를 왕복 가능한 방식으로 보존할 수 있습니다.

```ipython
In [303]: df = pd.DataFrame(
   .....:     {
   .....:         "foo": [1, 2, 3, 4],
   .....:         "bar": ["a", "b", "c", "d"],
   .....:         "baz": pd.date_range("2018-01-01", freq="D", periods=4),
   .....:         "qux": pd.Categorical(["a", "b", "c", "c"]),
   .....:     },
   .....:     index=pd.Index(range(4), name="idx"),
   .....: )
   .....: 

In [304]: df
Out[304]: 
     foo bar        baz qux
idx                        
0      1   a 2018-01-01   a
1      2   b 2018-01-02   b
2      3   c 2018-01-03   c
3      4   d 2018-01-04   c

In [305]: df.dtypes
Out[305]: 
foo             int64
bar               str
baz    datetime64[us]
qux          category
dtype: object

In [306]: df.to_json("test.json", orient="table")

In [307]: new_df = pd.read_json("test.json", orient="table")

In [308]: new_df
Out[308]: 
     foo bar        baz qux
idx                        
0      1   a 2018-01-01   a
1      2   b 2018-01-02   b
2      3   c 2018-01-03   c
3      4   d 2018-01-04   c

In [309]: new_df.dtypes
Out[309]: 
foo             int64
bar               str
baz    datetime64[ns]
qux          category
dtype: object
```

[`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")의 이름으로 쓰인 리터럴 문자열 ‘index’는 왕복할 수 없으며, [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)") 안에서 `'level_'`로 시작하는 이름도 마찬가지라는 점에 유의하세요. 이들은 [`DataFrame.to_json()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_json.html#pandas.DataFrame.to_json "(pandasref에서)")에서 결측값을 나타내는 데 기본적으로 사용되며, 이후 읽을 때 의도를 구별할 수 없습니다.

```ipython
In [310]: df.index.name = "index"

In [311]: df.to_json("test.json", orient="table")

In [312]: new_df = pd.read_json("test.json", orient="table")

In [313]: print(new_df.index.name)
None
```

사용자 정의 `ExtensionArray`와 함께 `orient='table'`을 사용하면, 생성된 스키마의 해당 `fields` 요소에 추가 `extDtype` 키가 들어갑니다. 이 추가 키는 표준은 아니지만 확장 타입의 JSON 왕복을 가능하게 합니다(예: `read_json(df.to_json(orient="table"), orient="table")`).

`extDtype` 키에는 확장의 이름이 들어 있습니다. `ExtensionDtype`을 올바르게 등록했다면 pandas는 그 이름으로 레지스트리를 조회해 직렬화된 데이터를 사용자 정의 dtype으로 다시 변환합니다.

## HTML

### HTML 내용 읽기

경고

BeautifulSoup4/html5lib/lxml 파서를 둘러싼 문제에 관한 아래의 [HTML 테이블 파싱의 주의 사항](#io-html-gotchas)을 읽어 보기를 **적극 권장**합니다.

최상위 `read_html()` 함수는 HTML 문자열/파일/URL을 받아 HTML 테이블을 pandas `DataFrames`의 리스트로 파싱합니다. 몇 가지 예제를 살펴봅시다.

참고

`read_html`은 HTML 내용에 테이블이 하나만 있더라도 `DataFrame` 객체의 `list`를 반환합니다.

옵션 없이 URL 읽기:

```ipython
In [320]: url = "https://www.fdic.gov/resources/resolutions/bank-failures/failed-bank-list"

In [321]: pd.read_html(url)
Out[321]:
[                         Bank NameBank           CityCity StateSt  ...              Acquiring InstitutionAI Closing DateClosing FundFund
 0                    Almena State Bank             Almena      KS  ...                          Equity Bank    October 23, 2020    10538
 1           First City Bank of Florida  Fort Walton Beach      FL  ...            United Fidelity Bank, fsb    October 16, 2020    10537
 2                 The First State Bank      Barboursville      WV  ...                       MVB Bank, Inc.       April 3, 2020    10536
 3                   Ericson State Bank            Ericson      NE  ...           Farmers and Merchants Bank   February 14, 2020    10535
 4     City National Bank of New Jersey             Newark      NJ  ...                      Industrial Bank    November 1, 2019    10534
 ..                                 ...                ...     ...  ...                                  ...                 ...      ...
 558                 Superior Bank, FSB           Hinsdale      IL  ...                Superior Federal, FSB       July 27, 2001     6004
 559                Malta National Bank              Malta      OH  ...                    North Valley Bank         May 3, 2001     4648
 560    First Alliance Bank & Trust Co.         Manchester      NH  ...  Southern New Hampshire Bank & Trust    February 2, 2001     4647
 561  National State Bank of Metropolis         Metropolis      IL  ...              Banterra Bank of Marion   December 14, 2000     4646
 562                   Bank of Honolulu           Honolulu      HI  ...                   Bank of the Orient    October 13, 2000     4645

 [563 rows x 7 columns]]
```

참고

위 URL의 데이터는 매주 월요일에 바뀌므로 위의 결과 데이터는 약간 다를 수 있습니다.

`read_html`을 사용해 파일에서 HTML 내용 읽기:

```ipython
In [314]: html_str = """
   .....:          <table>
   .....:              <tr>
   .....:                  <th>A</th>
   .....:                  <th colspan="1">B</th>
   .....:                  <th rowspan="1">C</th>
   .....:              </tr>
   .....:              <tr>
   .....:                  <td>a</td>
   .....:                  <td>b</td>
   .....:                  <td>c</td>
   .....:              </tr>
   .....:          </table>
   .....:      """
   .....: 

In [315]: with open("tmp.html", "w") as f:
   .....:     f.write(html_str)
   .....: 

In [316]: df = pd.read_html("tmp.html")

In [317]: df[0]
Out[317]: 
   A  B  C
0  a  b  c
```

원한다면 `StringIO` 인스턴스를 전달할 수도 있습니다.

```ipython
In [318]: dfs = pd.read_html(StringIO(html_str))

In [319]: dfs[0]
Out[319]: 
   A  B  C
0  a  b  c
```

참고

다음 예제들은 네트워크에 접근하는 함수가 너무 많으면 문서 빌드가 느려지므로 IPython 평가기로 실행하지 않습니다. 오류나 실행되지 않는 예제를 발견하면 주저하지 말고 [pandas GitHub 이슈 페이지](https://github.com/pandas-dev/pandas/issues)에 신고해 주세요.

URL을 읽고 특정 텍스트가 있는 테이블 찾기:

```python
match = "Metcalf Bank"
df_list = pd.read_html(url, match=match)
```

머리글 행을 지정합니다(기본적으로 `<thead>` 안에 있는 `<th>`나 `<td>` 요소로 열 인덱스를 만들며, `<thead>` 안에 여러 행이 있으면 MultiIndex가 만들어집니다). 지정하면 머리글 행은 파싱된 머리글 요소(`<th>` 요소)를 뺀 데이터에서 취합니다.

```python
dfs = pd.read_html(url, header=0)
```

인덱스 열 지정하기:

```python
dfs = pd.read_html(url, index_col=0)
```

건너뛸 행 수 지정하기:

```python
dfs = pd.read_html(url, skiprows=0)
```

리스트로 건너뛸 행 지정하기(`range`도 사용 가능):

```python
dfs = pd.read_html(url, skiprows=range(2))
```

HTML 속성 지정하기:

```python
dfs1 = pd.read_html(url, attrs={"id": "table"})
dfs2 = pd.read_html(url, attrs={"class": "sortable"})
print(np.array_equal(dfs1[0], dfs2[0]))  # Should be True
```

NaN으로 변환할 값 지정하기:

```python
dfs = pd.read_html(url, na_values=["No Acquirer"])
```

기본 NaN 값 집합을 유지할지 지정하기:

```python
dfs = pd.read_html(url, keep_default_na=False)
```

열의 변환기를 지정합니다. 이는 앞에 0이 있는 숫자 텍스트 데이터에 유용합니다. 기본적으로 숫자인 열은 숫자 타입으로 변환되고 앞의 0은 사라집니다. 이를 피하려면 이 열을 문자열로 변환할 수 있습니다.

```python
url_mcc = "https://en.wikipedia.org/wiki/Mobile_country_code?oldid=899173761"
dfs = pd.read_html(
    url_mcc,
    match="Telekom Albania",
    header=0,
    converters={"MNC": str},
)
```

위의 것들을 조합해 사용하기:

```python
dfs = pd.read_html(url, match="Metcalf Bank", index_col=0)
```

pandas `to_html` 출력 읽어 들이기(부동소수점 정밀도가 일부 손실됨):

```python
df = pd.DataFrame(np.random.randn(2, 2))
s = df.to_html(float_format="{0:.40g}".format)
dfin = pd.read_html(s, index_col=0)
```

`lxml` 백엔드가 제공한 유일한 파서이면, 파싱에 실패할 때 오류가 발생합니다. 파서가 하나뿐이면 문자열만 제공할 수도 있지만, 예를 들어 함수가 문자열의 시퀀스를 기대하는 경우에는 문자열 하나를 담은 리스트를 전달하는 것이 좋은 관행으로 여겨집니다. 다음과 같이 사용할 수 있습니다.

```python
dfs = pd.read_html(url, "Metcalf Bank", index_col=0, flavor=["lxml"])
```

또는 리스트 없이 `flavor='lxml'`을 전달할 수 있습니다.

```python
dfs = pd.read_html(url, "Metcalf Bank", index_col=0, flavor="lxml")
```

그러나 bs4와 html5lib이 설치되어 있고 `None`이나 `['lxml', 'bs4']`를 전달하면 파싱이 성공할 가능성이 매우 높습니다. *파싱이 성공하는 즉시 함수가 반환된다는 점*에 유의하세요.

```python
dfs = pd.read_html(url, "Metcalf Bank", index_col=0, flavor=["lxml", "bs4"])
```

`extract_links="all"`을 사용하면 셀에서 텍스트와 함께 링크를 추출할 수 있습니다.

```ipython
In [320]: html_table = """
   .....: <table>
   .....:   <tr>
   .....:     <th>GitHub</th>
   .....:   </tr>
   .....:   <tr>
   .....:     <td><a href="https://github.com/pandas-dev/pandas">pandas</a></td>
   .....:   </tr>
   .....: </table>
   .....: """
   .....: 

In [321]: df = pd.read_html(
   .....:     StringIO(html_table),
   .....:     extract_links="all"
   .....: )[0]
   .....: 

In [322]: df
Out[322]: 
                                   (GitHub, None)
0  (pandas, https://github.com/pandas-dev/pandas)

In [323]: df[("GitHub", None)]
Out[323]: 
0    (pandas, https://github.com/pandas-dev/pandas)
Name: (GitHub, None), dtype: object

In [324]: df[("GitHub", None)].str[1]
Out[324]: 
0    https://github.com/pandas-dev/pandas
Name: (GitHub, None), dtype: object
```

### HTML 파일에 쓰기

`DataFrame` 객체에는 `DataFrame`의 내용을 HTML 테이블로 렌더링하는 인스턴스 메서드 `to_html`이 있습니다. 함수 인수는 위에서 설명한 `to_string` 메서드와 같습니다.

참고

간결함을 위해 여기서는 `DataFrame.to_html`의 가능한 옵션을 모두 보여 주지 않습니다. 전체 옵션은 [`DataFrame.to_html()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_html.html#pandas.DataFrame.to_html "(pandasref에서)")을 참고하세요.

참고

Jupyter Notebook처럼 HTML 렌더링을 지원하는 환경에서 `` display(HTML(...))` ``은 원시 HTML을 환경에 렌더링합니다.

```ipython
In [325]: from IPython.display import display, HTML

In [326]: df = pd.DataFrame(np.random.randn(2, 2))

In [327]: df
Out[327]: 
          0         1
0 -0.345352  1.314232
1  0.690579  0.995761

In [328]: html = df.to_html()

In [329]: print(html)  # raw html
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>0</th>
      <th>1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>-0.345352</td>
      <td>1.314232</td>
    </tr>
    <tr>
      <th>1</th>
      <td>0.690579</td>
      <td>0.995761</td>
    </tr>
  </tbody>
</table>

In [330]: display(HTML(html))
<IPython.core.display.HTML object>
```

`columns` 인수는 표시할 열을 제한합니다.

```ipython
In [331]: html = df.to_html(columns=[0])

In [332]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>0</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>-0.345352</td>
    </tr>
    <tr>
      <th>1</th>
      <td>0.690579</td>
    </tr>
  </tbody>
</table>

In [333]: display(HTML(html))
<IPython.core.display.HTML object>
```

`float_format`은 부동소수점 값의 정밀도를 제어하는 Python 콜러블을 받습니다.

```ipython
In [334]: html = df.to_html(float_format="{0:.10f}".format)

In [335]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>0</th>
      <th>1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>-0.3453521949</td>
      <td>1.3142323796</td>
    </tr>
    <tr>
      <th>1</th>
      <td>0.6905793352</td>
      <td>0.9957609037</td>
    </tr>
  </tbody>
</table>

In [336]: display(HTML(html))
<IPython.core.display.HTML object>
```

`bold_rows`는 기본적으로 행 레이블을 굵게 만들지만 끌 수 있습니다.

```ipython
In [337]: html = df.to_html(bold_rows=False)

In [338]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>0</th>
      <th>1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>0</td>
      <td>-0.345352</td>
      <td>1.314232</td>
    </tr>
    <tr>
      <td>1</td>
      <td>0.690579</td>
      <td>0.995761</td>
    </tr>
  </tbody>
</table>

In [339]: display(HTML(html))
<IPython.core.display.HTML object>
```

`classes` 인수를 사용하면 결과 HTML 테이블에 CSS 클래스를 부여할 수 있습니다. 이 클래스들은 기존 `'dataframe'` 클래스에 *추가됩니다*.

```ipython
In [340]: print(df.to_html(classes=["awesome_table_class", "even_more_awesome_class"]))
<table border="1" class="dataframe awesome_table_class even_more_awesome_class">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>0</th>
      <th>1</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>-0.345352</td>
      <td>1.314232</td>
    </tr>
    <tr>
      <th>1</th>
      <td>0.690579</td>
      <td>0.995761</td>
    </tr>
  </tbody>
</table>
```

`render_links` 인수를 사용하면 URL이 있는 셀에 하이퍼링크를 추가할 수 있습니다.

```ipython
In [341]: url_df = pd.DataFrame(
   .....:     {
   .....:         "name": ["Python", "pandas"],
   .....:         "url": ["https://www.python.org/", "https://pandas.pydata.org"],
   .....:     }
   .....: )
   .....: 

In [342]: html = url_df.to_html(render_links=True)

In [343]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>name</th>
      <th>url</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>Python</td>
      <td><a href="https://www.python.org/" target="_blank">https://www.python.org/</a></td>
    </tr>
    <tr>
      <th>1</th>
      <td>pandas</td>
      <td><a href="https://pandas.pydata.org" target="_blank">https://pandas.pydata.org</a></td>
    </tr>
  </tbody>
</table>

In [344]: display(HTML(html))
<IPython.core.display.HTML object>
```

마지막으로 `escape` 인수를 사용하면 결과 HTML에서 “<”, “>”, “&” 문자를 이스케이프할지 제어할 수 있습니다(기본값은 `True`). 따라서 이스케이프된 문자 없이 HTML을 얻으려면 `escape=False`를 전달하세요

```ipython
In [345]: df = pd.DataFrame({"a": list("&<>"), "b": np.random.randn(3)})
```

이스케이프함:

```ipython
In [346]: html = df.to_html()

In [347]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>a</th>
      <th>b</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>&amp;</td>
      <td>2.396780</td>
    </tr>
    <tr>
      <th>1</th>
      <td>&lt;</td>
      <td>0.014871</td>
    </tr>
    <tr>
      <th>2</th>
      <td>&gt;</td>
      <td>3.357427</td>
    </tr>
  </tbody>
</table>

In [348]: display(HTML(html))
<IPython.core.display.HTML object>
```

이스케이프하지 않음:

```ipython
In [349]: html = df.to_html(escape=False)

In [350]: print(html)
<table border="1" class="dataframe">
  <thead>
    <tr style="text-align: right;">
      <th></th>
      <th>a</th>
      <th>b</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <th>0</th>
      <td>&</td>
      <td>2.396780</td>
    </tr>
    <tr>
      <th>1</th>
      <td><</td>
      <td>0.014871</td>
    </tr>
    <tr>
      <th>2</th>
      <td>></td>
      <td>3.357427</td>
    </tr>
  </tbody>
</table>

In [351]: display(HTML(html))
<IPython.core.display.HTML object>
```

참고

일부 브라우저에서는 앞의 두 HTML 테이블의 렌더링에 차이가 보이지 않을 수 있습니다.

### HTML 테이블 파싱의 주의 사항

최상위 pandas 입출력 함수 `read_html`에서 HTML 테이블을 파싱하는 데 사용하는 라이브러리에는 몇 가지 버전 관련 문제가 있습니다.

**다음 라이브러리의 문제:** [**lxml**](https://lxml.de)

- 장점

  > - [**lxml**](https://lxml.de)은 매우 빠릅니다.
  > - [**lxml**](https://lxml.de)을 올바르게 설치하려면 Cython이 필요합니다.
- 단점

  > - [**lxml**](https://lxml.de)은 [**strictly valid markup**](https://validator.w3.org/docs/help.html#validation_basics)가 주어지지 *않는 한* 파싱 결과에 대해 *아무런* 보장도 하지 않습니다.
  > - 위 사항을 고려해 우리는 사용자가 [**lxml**](https://lxml.de) 백엔드를 사용할 수 있게 했지만, [**lxml**](https://lxml.de)이 파싱에 실패하면 **이 백엔드는** [**html5lib**](https://github.com/html5lib/html5lib-python)을 **사용합니다**
  > - 따라서 [**lxml**](https://lxml.de)이 실패하더라도 (다른 모든 것이 유효하다면) 유효한 결과를 얻을 수 있도록 [**BeautifulSoup4**](https://www.crummy.com/software/BeautifulSoup)와 [**html5lib**](https://github.com/html5lib/html5lib-python)을 모두 설치하는 것을 *적극 권장*합니다.

[**lxml**](https://lxml.de)을 **백엔드로 사용하는** [**BeautifulSoup4**](https://www.crummy.com/software/BeautifulSoup)의 **문제**

- [**BeautifulSoup4**](https://www.crummy.com/software/BeautifulSoup)는 본질적으로 파서 백엔드를 감싸는 래퍼일 뿐이므로 위 문제가 여기에도 해당합니다.

[**html5lib**](https://github.com/html5lib/html5lib-python)을 **백엔드로 사용하는** [**BeautifulSoup4**](https://www.crummy.com/software/BeautifulSoup)의 **문제**

- 장점

  > - [**html5lib**](https://github.com/html5lib/html5lib-python)은 [**lxml**](https://lxml.de)보다 훨씬 관대하므로, 예컨대 알리지도 않고 요소를 버리는 대신 *실제 마크업*을 훨씬 합리적인 방식으로 처리합니다.
  > - [**html5lib**](https://github.com/html5lib/html5lib-python)은 *유효하지 않은 마크업에서 유효한 HTML5 마크업을 자동으로 생성합니다*. 이는 유효한 문서를 보장하므로 HTML 테이블 파싱에 매우 중요합니다. 그러나 마크업을 고치는 과정에 단일한 정의가 없으므로 이것이 “올바르다”는 뜻은 아닙니다.
  > - [**html5lib**](https://github.com/html5lib/html5lib-python)은 순수 Python이며 자체 설치 외에 추가 빌드 단계가 필요하지 않습니다.
- 단점

  > - [**html5lib**](https://github.com/html5lib/html5lib-python)을 사용할 때의 가장 큰 단점은 몹시 느리다는 것입니다. 그러나 웹의 많은 테이블은 파싱 알고리즘의 실행 시간이 문제가 될 만큼 크지 않다는 사실을 고려하세요. 병목은 웹을 통해 URL에서 원시 텍스트를 읽는 과정, 즉 IO(입출력)에 있을 가능성이 더 높습니다. 매우 큰 테이블에서는 그렇지 않을 수도 있습니다.

## LaTeX

현재 LaTeX에서 읽는 메서드는 없고 출력 메서드만 있습니다.

### LaTeX 파일에 쓰기

참고

현재 DataFrame *과* Styler 객체에는 `to_latex` 메서드가 있습니다. 조건부 스타일링의 유연성이 더 크고 [DataFrame.to_latex()](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_latex.html)는 향후 사용 중단될 가능성이 있으므로, [Styler.to_latex()](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_latex.html) 메서드를 권장합니다.

조건부 스타일링의 예제를 제공하고 키워드 인수의 동작을 설명하는 [Styler.to_latex](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_latex.html) 문서를 살펴보세요.

간단한 용도에는 다음 패턴으로 충분합니다.

```ipython
In [352]: df = pd.DataFrame([[1, 2], [3, 4]], index=["a", "b"], columns=["c", "d"])

In [353]: print(df.style.to_latex())
\begin{tabular}{lrr}
 & c & d \\
a & 1 & 2 \\
b & 3 & 4 \\
\end{tabular}
```

출력하기 전에 값의 형식을 지정하려면 [Styler.format](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.format.html) 메서드를 연결하세요.

```ipython
In [354]: print(df.style.format("€ {}").to_latex())
\begin{tabular}{lrr}
 & c & d \\
a & € 1 & € 2 \\
b & € 3 & € 4 \\
\end{tabular}
```

## XML

### XML 읽기

최상위 `read_xml()` 함수는 XML 문자열/파일/URL을 받아 노드와 속성을 pandas `DataFrame`으로 파싱합니다.

참고

설계 방식이 여러 가지로 다를 수 있어 표준 XML 구조가 없으므로, `read_xml`은 평평하고 얕은 구조에서 가장 잘 동작합니다. XML 문서가 깊이 중첩되어 있으면 `stylesheet` 기능을 사용해 XML을 더 평평한 버전으로 변환하세요.

몇 가지 예제를 살펴봅시다.

XML 문자열 읽기:

```ipython
In [355]: from io import StringIO

In [356]: xml = """<?xml version="1.0" encoding="UTF-8"?>
   .....: <bookstore>
   .....:   <book category="cooking">
   .....:     <title lang="en">Everyday Italian</title>
   .....:     <author>Giada De Laurentiis</author>
   .....:     <year>2005</year>
   .....:     <price>30.00</price>
   .....:   </book>
   .....:   <book category="children">
   .....:     <title lang="en">Harry Potter</title>
   .....:     <author>J K. Rowling</author>
   .....:     <year>2005</year>
   .....:     <price>29.99</price>
   .....:   </book>
   .....:   <book category="web">
   .....:     <title lang="en">Learning XML</title>
   .....:     <author>Erik T. Ray</author>
   .....:     <year>2003</year>
   .....:     <price>39.95</price>
   .....:   </book>
   .....: </bookstore>"""
   .....: 

In [357]: df = pd.read_xml(StringIO(xml))

In [358]: df
Out[358]: 
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
2       web      Learning XML          Erik T. Ray  2003  39.95
```

옵션 없이 URL 읽기:

```ipython
In [362]: df = pd.read_xml("https://www.w3schools.com/xml/books.xml")

In [363]: df
Out[363]:
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
2       web      Learning XML          Erik T. Ray  2003  39.95
```

“books.xml” 파일의 내용을 읽어 들여 문자열로 `read_xml`에 전달하기:

```ipython
In [359]: file_path = "books.xml"

In [360]: with open(file_path, "w") as f:
   .....:     f.write(xml)
   .....: 

In [361]: with open(file_path, "r") as f:
   .....:     df = pd.read_xml(StringIO(f.read()))
   .....: 

In [362]: df
Out[362]: 
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
2       web      Learning XML          Erik T. Ray  2003  39.95
```

“books.xml”의 내용을 `StringIO`나 `BytesIO` 인스턴스로 읽어 들여 `read_xml`에 전달하기:

```ipython
In [363]: with open(file_path, "r") as f:
   .....:     sio = StringIO(f.read())
   .....: 

In [364]: df = pd.read_xml(sio)

In [365]: df
Out[365]: 
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
2       web      Learning XML          Erik T. Ray  2003  39.95
```

```ipython
In [366]: with open(file_path, "rb") as f:
   .....:     bio = BytesIO(f.read())
   .....: 

In [367]: df = pd.read_xml(bio)

In [368]: df
Out[368]: 
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
2       web      Learning XML          Erik T. Ray  2003  39.95
```

생의학 및 생명과학 저널을 제공하는 NIH NCBI PMC Article Datasets 같은 AWS S3 버킷에서 XML을 읽을 수도 있습니다.

```python
>>> df = pd.read_xml(
...    "s3://pmc-oa-opendata/oa_comm/xml/all/PMC1236943.xml",
...    xpath=".//journal-meta",
...)
>>> df
      journal-id  journal-title  issn  publisher
0 Cardiovasc Ultrasound Cardiovascular Ultrasound 1476-7120 NaN
```

기본 `parser`인 [lxml](https://lxml.de)을 사용하면 Python의 ElementTree API를 확장하는 모든 기능을 갖춘 XML 라이브러리를 이용할 수 있습니다. 강력한 도구 중 하나는 더 표현력 있는 XPath로 노드를 선택적으로 또는 조건부로 쿼리하는 기능입니다.

```ipython
In [369]: df = pd.read_xml(file_path, xpath="//book[year=2005]")

In [370]: df
Out[370]: 
   category             title               author  year  price
0   cooking  Everyday Italian  Giada De Laurentiis  2005  30.00
1  children      Harry Potter         J K. Rowling  2005  29.99
```

요소만 또는 속성만 파싱하도록 지정하기:

```ipython
In [371]: df = pd.read_xml(file_path, elems_only=True)

In [372]: df
Out[372]: 
              title               author  year  price
0  Everyday Italian  Giada De Laurentiis  2005  30.00
1      Harry Potter         J K. Rowling  2005  29.99
2      Learning XML          Erik T. Ray  2003  39.95
```

```ipython
In [373]: df = pd.read_xml(file_path, attrs_only=True)

In [374]: df
Out[374]: 
   category
0   cooking
1  children
2       web
```

XML 문서에는 접두사가 있는 네임스페이스와 접두사가 없는 기본 네임스페이스가 있을 수 있으며, 둘 다 특수 속성 `xmlns`로 표시됩니다. 네임스페이스 컨텍스트 아래의 노드를 파싱하려면 `xpath`가 접두사를 참조해야 합니다.

예를 들어 아래 XML에는 접두사가 `doc`이고 URI가 `https://example.com`인 네임스페이스가 있습니다. `doc:row` 노드를 파싱하려면 `namespaces`를 사용해야 합니다.

```ipython
In [375]: xml = """<?xml version='1.0' encoding='utf-8'?>
   .....: <doc:data xmlns:doc="https://example.com">
   .....:   <doc:row>
   .....:     <doc:shape>square</doc:shape>
   .....:     <doc:degrees>360</doc:degrees>
   .....:     <doc:sides>4.0</doc:sides>
   .....:   </doc:row>
   .....:   <doc:row>
   .....:     <doc:shape>circle</doc:shape>
   .....:     <doc:degrees>360</doc:degrees>
   .....:     <doc:sides/>
   .....:   </doc:row>
   .....:   <doc:row>
   .....:     <doc:shape>triangle</doc:shape>
   .....:     <doc:degrees>180</doc:degrees>
   .....:     <doc:sides>3.0</doc:sides>
   .....:   </doc:row>
   .....: </doc:data>"""
   .....: 

In [376]: df = pd.read_xml(StringIO(xml),
   .....:                  xpath="//doc:row",
   .....:                  namespaces={"doc": "https://example.com"})
   .....: 

In [377]: df
Out[377]: 
      shape  degrees  sides
0    square      360    4.0
1    circle      360    NaN
2  triangle      180    3.0
```

마찬가지로 XML 문서에는 접두사가 없는 기본 네임스페이스가 있을 수 있습니다. 임시 접두사를 할당하지 않으면 노드가 반환되지 않고 `ValueError`가 발생합니다. 그러나 올바른 URI에 *아무* 임시 이름이나 할당하면 노드로 파싱할 수 있습니다.

```ipython
In [378]: xml = """<?xml version='1.0' encoding='utf-8'?>
   .....: <data xmlns="https://example.com">
   .....:  <row>
   .....:    <shape>square</shape>
   .....:    <degrees>360</degrees>
   .....:    <sides>4.0</sides>
   .....:  </row>
   .....:  <row>
   .....:    <shape>circle</shape>
   .....:    <degrees>360</degrees>
   .....:    <sides/>
   .....:  </row>
   .....:  <row>
   .....:    <shape>triangle</shape>
   .....:    <degrees>180</degrees>
   .....:    <sides>3.0</sides>
   .....:  </row>
   .....: </data>"""
   .....: 

In [379]: df = pd.read_xml(StringIO(xml),
   .....:                  xpath="//pandas:row",
   .....:                  namespaces={"pandas": "https://example.com"})
   .....: 

In [380]: df
Out[380]: 
      shape  degrees  sides
0    square      360    4.0
1    circle      360    NaN
2  triangle      180    3.0
```

그러나 XPath가 기본값인 `/*`처럼 노드 이름을 참조하지 않으면 `namespaces`가 필요하지 않습니다.

참고

`xpath`는 파싱할 내용의 부모를 식별하므로, 자식 노드나 현재 속성을 포함하는 직계 자손만 파싱됩니다. 따라서 `read_xml`은 손자나 다른 자손의 텍스트를 파싱하지 않으며 어떤 자손의 속성도 파싱하지 않습니다. 더 낮은 수준의 내용을 가져오려면 xpath를 더 낮은 수준으로 조정하세요. 예를 들어

```ipython
In [381]: xml = """
   .....: <data>
   .....:   <row>
   .....:     <shape sides="4">square</shape>
   .....:     <degrees>360</degrees>
   .....:   </row>
   .....:   <row>
   .....:     <shape sides="0">circle</shape>
   .....:     <degrees>360</degrees>
   .....:   </row>
   .....:   <row>
   .....:     <shape sides="3">triangle</shape>
   .....:     <degrees>180</degrees>
   .....:   </row>
   .....: </data>"""
   .....: 

In [382]: df = pd.read_xml(StringIO(xml), xpath="./row")

In [383]: df
Out[383]: 
      shape  degrees
0    square      360
1    circle      360
2  triangle      180
```

위 코드는 `shape` 요소의 `sides` 속성이 예상대로 파싱되지 않았음을 보여 줍니다. 이 속성은 `row` 요소 자체가 아니라 `row` 요소의 자식에 있기 때문입니다. 다시 말해 `sides` 속성은 `row` 요소의 손자 수준 자손입니다. 그러나 `xpath`는 자식과 속성만 포함하는 `row` 요소를 대상으로 합니다.

[lxml](https://lxml.de)을 파서로 사용하면 XSLT 스크립트로 중첩된 XML 문서를 평평하게 만들 수 있으며, 스크립트도 문자열/파일/URL 타입일 수 있습니다. 배경 지식으로, [XSLT](https://www.w3.org/TR/xslt/)는 XSLT 프로세서를 사용해 원래 XML 문서를 다른 XML, HTML, 심지어 텍스트(CSV, JSON 등)로 변환할 수 있는 특수한 XML 파일로 작성하는 특수 목적 언어입니다.

예를 들어 station 요소와 rides 요소가 각자의 섹션에 데이터를 담는, 다소 중첩된 시카고 “L” 승차 구조를 생각해 봅시다. 아래 XSLT를 사용하면 `lxml`은 원래의 중첩된 문서를 (시연을 위해 아래에 보인 것처럼) 더 평평한 출력으로 변환해 `DataFrame`으로 쉽게 파싱할 수 있습니다.

```ipython
In [384]: xml = """<?xml version='1.0' encoding='utf-8'?>
   .....:  <response>
   .....:   <row>
   .....:     <station id="40850" name="Library"/>
   .....:     <month>2020-09-01T00:00:00</month>
   .....:     <rides>
   .....:       <avg_weekday_rides>864.2</avg_weekday_rides>
   .....:       <avg_saturday_rides>534</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>417.2</avg_sunday_holiday_rides>
   .....:     </rides>
   .....:   </row>
   .....:   <row>
   .....:     <station id="41700" name="Washington/Wabash"/>
   .....:     <month>2020-09-01T00:00:00</month>
   .....:     <rides>
   .....:       <avg_weekday_rides>2707.4</avg_weekday_rides>
   .....:       <avg_saturday_rides>1909.8</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>1438.6</avg_sunday_holiday_rides>
   .....:     </rides>
   .....:   </row>
   .....:   <row>
   .....:     <station id="40380" name="Clark/Lake"/>
   .....:     <month>2020-09-01T00:00:00</month>
   .....:     <rides>
   .....:       <avg_weekday_rides>2949.6</avg_weekday_rides>
   .....:       <avg_saturday_rides>1657</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>1453.8</avg_sunday_holiday_rides>
   .....:     </rides>
   .....:   </row>
   .....:  </response>"""
   .....: 

In [385]: xsl = """<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
   .....:    <xsl:output method="xml" omit-xml-declaration="no" indent="yes"/>
   .....:    <xsl:strip-space elements="*"/>
   .....:    <xsl:template match="/response">
   .....:       <xsl:copy>
   .....:         <xsl:apply-templates select="row"/>
   .....:       </xsl:copy>
   .....:    </xsl:template>
   .....:    <xsl:template match="row">
   .....:       <xsl:copy>
   .....:         <station_id><xsl:value-of select="station/@id"/></station_id>
   .....:         <station_name><xsl:value-of select="station/@name"/></station_name>
   .....:         <xsl:copy-of select="month|rides/*"/>
   .....:       </xsl:copy>
   .....:    </xsl:template>
   .....:  </xsl:stylesheet>"""
   .....: 

In [386]: output = """<?xml version='1.0' encoding='utf-8'?>
   .....:  <response>
   .....:    <row>
   .....:       <station_id>40850</station_id>
   .....:       <station_name>Library</station_name>
   .....:       <month>2020-09-01T00:00:00</month>
   .....:       <avg_weekday_rides>864.2</avg_weekday_rides>
   .....:       <avg_saturday_rides>534</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>417.2</avg_sunday_holiday_rides>
   .....:    </row>
   .....:    <row>
   .....:       <station_id>41700</station_id>
   .....:       <station_name>Washington/Wabash</station_name>
   .....:       <month>2020-09-01T00:00:00</month>
   .....:       <avg_weekday_rides>2707.4</avg_weekday_rides>
   .....:       <avg_saturday_rides>1909.8</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>1438.6</avg_sunday_holiday_rides>
   .....:    </row>
   .....:    <row>
   .....:       <station_id>40380</station_id>
   .....:       <station_name>Clark/Lake</station_name>
   .....:       <month>2020-09-01T00:00:00</month>
   .....:       <avg_weekday_rides>2949.6</avg_weekday_rides>
   .....:       <avg_saturday_rides>1657</avg_saturday_rides>
   .....:       <avg_sunday_holiday_rides>1453.8</avg_sunday_holiday_rides>
   .....:    </row>
   .....:  </response>"""
   .....: 

In [387]: df = pd.read_xml(StringIO(xml), stylesheet=StringIO(xsl))

In [388]: df
Out[388]: 
   station_id  ...  avg_sunday_holiday_rides
0       40850  ...                     417.2
1       41700  ...                    1438.6
2       40380  ...                    1453.8

[3 rows x 6 columns]
```

수백 메가바이트에서 기가바이트에 이를 수 있는 매우 큰 XML 파일의 경우, [`pandas.read_xml()`](https://pandas.pydata.org/docs/reference/api/pandas.read_xml.html#pandas.read_xml "(pandasref에서)")은 [lxml’s iterparse](https://lxml.de/3.2/parsing.html#iterparse-and-iterwalk)와 [etree’s iterparse](https://docs.python.org/3/library/xml.etree.elementtree.html#xml.etree.ElementTree.iterparse)를 사용해 이러한 큰 파일을 파싱하는 것을 지원합니다. 이들은 전체 트리를 메모리에 두지 않고 XML 트리를 반복하며 특정 요소와 속성을 추출하는 메모리 효율적인 방법입니다.

이 기능을 사용하려면 물리적인 XML 파일 경로를 `read_xml`에 전달하고 `iterparse` 인수를 사용해야 합니다. 파일은 압축되어 있거나 온라인 소스를 가리키지 않고 로컬 디스크에 저장되어 있어야 합니다. 또한 `iterparse`는 키가 문서에서 반복되는 노드(행이 됨)이고 값이 반복 노드의 자손(즉 자식, 손자)인 요소나 속성의 리스트인 딕셔너리여야 합니다. 이 방법에서는 XPath를 사용하지 않으므로 자손들이 서로 같은 관계를 공유할 필요가 없습니다. 아래는 Wikipedia의 매우 큰(12GB 이상) 최신 문서 데이터 덤프를 읽어 들이는 예제입니다.

```ipython
In [1]: df = pd.read_xml(
...         "/path/to/downloaded/enwikisource-latest-pages-articles.xml",
...         iterparse = {"page": ["title", "ns", "id"]}
...     )
...     df
Out[2]:
                                                     title   ns        id
0                                       Gettysburg Address    0     21450
1                                                Main Page    0     42950
2                            Declaration by United Nations    0      8435
3             Constitution of the United States of America    0      8435
4                     Declaration of Independence (Israel)    0     17858
...                                                    ...  ...       ...
3578760               Page:Black cat 1897 07 v2 n10.pdf/17  104    219649
3578761               Page:Black cat 1897 07 v2 n10.pdf/43  104    219649
3578762               Page:Black cat 1897 07 v2 n10.pdf/44  104    219649
3578763      The History of Tom Jones, a Foundling/Book IX    0  12084291
3578764  Page:Shakespeare of Stratford (1926) Yale.djvu/91  104     21450

[3578765 rows x 3 columns]
```

참고

`iterparse`는 `stylesheet`와 함께 사용할 수 없습니다. XSLT 변환에는 전체 트리가 메모리에 있어야 하는데 이는 바로 `iterparse`가 피하려는 것이므로, `iterparse`와 함께 전달한 `stylesheet`는 경고 없이 무시됩니다. XSLT로 문서를 변환하려면 대신 `xpath` 파싱을 사용하세요.

### XML 쓰기

`DataFrame` 객체에는 `DataFrame`의 내용을 XML 문서로 렌더링하는 인스턴스 메서드 `to_xml`이 있습니다.

참고

이 메서드는 DTD, CData, XSD 스키마, 처리 명령, 주석 등 XML의 특수 속성을 지원하지 않습니다. 루트 수준의 네임스페이스만 지원합니다. 그러나 `stylesheet`를 사용하면 초기 출력 후에 디자인을 변경할 수 있습니다.

몇 가지 예제를 살펴봅시다.

옵션 없이 XML 쓰기:

```ipython
In [389]: geom_df = pd.DataFrame(
   .....:     {
   .....:         "shape": ["square", "circle", "triangle"],
   .....:         "degrees": [360, 360, 180],
   .....:         "sides": [4, np.nan, 3],
   .....:     }
   .....: )
   .....: 

In [390]: print(geom_df.to_xml())
<?xml version='1.0' encoding='utf-8'?>
<data>
  <row>
    <index>0</index>
    <shape>square</shape>
    <degrees>360</degrees>
    <sides>4.0</sides>
  </row>
  <row>
    <index>1</index>
    <shape>circle</shape>
    <degrees>360</degrees>
    <sides/>
  </row>
  <row>
    <index>2</index>
    <shape>triangle</shape>
    <degrees>180</degrees>
    <sides>3.0</sides>
  </row>
</data>
```

새 루트 이름과 행 이름으로 XML 쓰기:

```ipython
In [391]: print(geom_df.to_xml(root_name="geometry", row_name="objects"))
<?xml version='1.0' encoding='utf-8'?>
<geometry>
  <objects>
    <index>0</index>
    <shape>square</shape>
    <degrees>360</degrees>
    <sides>4.0</sides>
  </objects>
  <objects>
    <index>1</index>
    <shape>circle</shape>
    <degrees>360</degrees>
    <sides/>
  </objects>
  <objects>
    <index>2</index>
    <shape>triangle</shape>
    <degrees>180</degrees>
    <sides>3.0</sides>
  </objects>
</geometry>
```

속성 중심 XML 쓰기:

```ipython
In [392]: print(geom_df.to_xml(attr_cols=geom_df.columns.tolist()))
<?xml version='1.0' encoding='utf-8'?>
<data>
  <row index="0" shape="square" degrees="360" sides="4.0"/>
  <row index="1" shape="circle" degrees="360"/>
  <row index="2" shape="triangle" degrees="180" sides="3.0"/>
</data>
```

요소와 속성을 섞어 쓰기:

```ipython
In [393]: print(
   .....:     geom_df.to_xml(
   .....:         index=False,
   .....:         attr_cols=['shape'],
   .....:         elem_cols=['degrees', 'sides'])
   .....: )
   .....: 
<?xml version='1.0' encoding='utf-8'?>
<data>
  <row shape="square">
    <degrees>360</degrees>
    <sides>4.0</sides>
  </row>
  <row shape="circle">
    <degrees>360</degrees>
    <sides/>
  </row>
  <row shape="triangle">
    <degrees>180</degrees>
    <sides>3.0</sides>
  </row>
</data>
```

계층적 열이 있는 `DataFrames`는 XML 요소 이름을 위해 평평해지며 레벨은 밑줄로 구분됩니다.

```ipython
In [394]: ext_geom_df = pd.DataFrame(
   .....:     {
   .....:         "type": ["polygon", "other", "polygon"],
   .....:         "shape": ["square", "circle", "triangle"],
   .....:         "degrees": [360, 360, 180],
   .....:         "sides": [4, np.nan, 3],
   .....:     }
   .....: )
   .....: 

In [395]: pvt_df = ext_geom_df.pivot_table(index='shape',
   .....:                                  columns='type',
   .....:                                  values=['degrees', 'sides'],
   .....:                                  aggfunc='sum')
   .....: 

In [396]: pvt_df
Out[396]: 
         degrees         sides        
type       other polygon other polygon
shape                                 
circle     360.0     NaN   0.0     NaN
square       NaN   360.0   NaN     4.0
triangle     NaN   180.0   NaN     3.0

In [397]: print(pvt_df.to_xml())
<?xml version='1.0' encoding='utf-8'?>
<data>
  <row>
    <shape>circle</shape>
    <degrees_other>360.0</degrees_other>
    <degrees_polygon/>
    <sides_other>0.0</sides_other>
    <sides_polygon/>
  </row>
  <row>
    <shape>square</shape>
    <degrees_other/>
    <degrees_polygon>360.0</degrees_polygon>
    <sides_other/>
    <sides_polygon>4.0</sides_polygon>
  </row>
  <row>
    <shape>triangle</shape>
    <degrees_other/>
    <degrees_polygon>180.0</degrees_polygon>
    <sides_other/>
    <sides_polygon>3.0</sides_polygon>
  </row>
</data>
```

기본 네임스페이스가 있는 XML 쓰기:

```ipython
In [398]: print(geom_df.to_xml(namespaces={"": "https://example.com"}))
<?xml version='1.0' encoding='utf-8'?>
<data xmlns="https://example.com">
  <row>
    <index>0</index>
    <shape>square</shape>
    <degrees>360</degrees>
    <sides>4.0</sides>
  </row>
  <row>
    <index>1</index>
    <shape>circle</shape>
    <degrees>360</degrees>
    <sides/>
  </row>
  <row>
    <index>2</index>
    <shape>triangle</shape>
    <degrees>180</degrees>
    <sides>3.0</sides>
  </row>
</data>
```

네임스페이스 접두사가 있는 XML 쓰기:

```ipython
In [399]: print(
   .....:     geom_df.to_xml(namespaces={"doc": "https://example.com"},
   .....:                    prefix="doc")
   .....: )
   .....: 
<?xml version='1.0' encoding='utf-8'?>
<doc:data xmlns:doc="https://example.com">
  <doc:row>
    <doc:index>0</doc:index>
    <doc:shape>square</doc:shape>
    <doc:degrees>360</doc:degrees>
    <doc:sides>4.0</doc:sides>
  </doc:row>
  <doc:row>
    <doc:index>1</doc:index>
    <doc:shape>circle</doc:shape>
    <doc:degrees>360</doc:degrees>
    <doc:sides/>
  </doc:row>
  <doc:row>
    <doc:index>2</doc:index>
    <doc:shape>triangle</doc:shape>
    <doc:degrees>180</doc:degrees>
    <doc:sides>3.0</doc:sides>
  </doc:row>
</doc:data>
```

선언이나 보기 좋은 출력 없이 XML 쓰기:

```ipython
In [400]: print(
   .....:     geom_df.to_xml(xml_declaration=False,
   .....:                    pretty_print=False)
   .....: )
   .....: 
<data><row><index>0</index><shape>square</shape><degrees>360</degrees><sides>4.0</sides></row><row><index>1</index><shape>circle</shape><degrees>360</degrees><sides/></row><row><index>2</index><shape>triangle</shape><degrees>180</degrees><sides>3.0</sides></row></data>
```

XML을 쓰고 스타일시트로 변환하기:

```ipython
In [401]: xsl = """<xsl:stylesheet version="1.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform">
   .....:    <xsl:output method="xml" omit-xml-declaration="no" indent="yes"/>
   .....:    <xsl:strip-space elements="*"/>
   .....:    <xsl:template match="/data">
   .....:      <geometry>
   .....:        <xsl:apply-templates select="row"/>
   .....:      </geometry>
   .....:    </xsl:template>
   .....:    <xsl:template match="row">
   .....:      <object index="{index}">
   .....:        <xsl:if test="shape!='circle'">
   .....:            <xsl:attribute name="type">polygon</xsl:attribute>
   .....:        </xsl:if>
   .....:        <xsl:copy-of select="shape"/>
   .....:        <property>
   .....:            <xsl:copy-of select="degrees|sides"/>
   .....:        </property>
   .....:      </object>
   .....:    </xsl:template>
   .....:  </xsl:stylesheet>"""
   .....: 

In [402]: print(geom_df.to_xml(stylesheet=StringIO(xsl)))
<?xml version="1.0"?>
<geometry>
  <object index="0" type="polygon">
    <shape>square</shape>
    <property>
      <degrees>360</degrees>
      <sides>4.0</sides>
    </property>
  </object>
  <object index="1">
    <shape>circle</shape>
    <property>
      <degrees>360</degrees>
      <sides/>
    </property>
  </object>
  <object index="2" type="polygon">
    <shape>triangle</shape>
    <property>
      <degrees>180</degrees>
      <sides>3.0</sides>
    </property>
  </object>
</geometry>
```

### XML 마무리 참고 사항

- 모든 XML 문서는 [W3C specifications](https://www.w3.org/TR/xml/)를 따릅니다. `etree`와 `lxml` 파서는 모두 형식이 올바르지 않거나 XML 구문 규칙을 따르지 않는 마크업 문서의 파싱에 실패합니다. HTML은 XHTML 사양을 따르지 않는 한 XML 문서가 아니라는 점에 유의하세요. 그러나 KML, XAML, RSS, MusicML, MathML 같은 다른 널리 쓰이는 마크업 종류는 규격을 따르는 [XML schemas](https://en.wikipedia.org/wiki/List_of_types_of_XML_schemas)입니다.
- 위와 같은 이유로, 애플리케이션이 pandas 연산 전에 XML을 만든다면 문자열 이어 붙이기나 정규식 조정이 아니라 `etree`와 `lxml` 같은 적절한 DOM 라이브러리를 사용해 필요한 문서를 만드세요. XML은 마크업 규칙이 있는 *특수한* 텍스트 파일임을 항상 기억하세요.
- 매우 큰 XML 파일(수백 MB에서 수 GB)에서는 XPath와 XSLT가 메모리를 많이 쓰는 연산이 될 수 있습니다. 큰 XML 파일을 읽고 쓸 때는 충분한 RAM(대략 텍스트 크기의 약 5배)이 있는지 확인하세요.
- XSLT는 프로그래밍 언어이므로 주의해서 사용하세요. 이러한 스크립트는 환경에 보안 위험을 일으킬 수 있고 크거나 무한한 재귀 연산을 실행할 수 있습니다. 전체를 실행하기 전에 항상 작은 조각에서 스크립트를 테스트하세요.
- [etree](https://docs.python.org/3/library/xml.etree.elementtree.html) 파서는 복잡한 XPath와 모든 XSLT를 제외하고 `read_xml`과 `to_xml`의 모든 기능을 지원합니다. 기능은 제한적이지만 `etree`는 여전히 신뢰할 수 있고 유능한 파서이자 트리 빌더입니다. 큰 파일에서는 성능이 `lxml`에 어느 정도 뒤질 수 있지만, 작거나 중간 크기의 파일에서는 비교적 눈에 띄지 않습니다.

## Excel 파일

[`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)") 메서드는 `openpyxl` Python 모듈을 사용해 Excel 2007 이상(`.xlsx`) 파일을 읽을 수 있습니다. Excel 2003(`.xls`)과 바이너리 Excel(`.xlsb`) 파일은 [calamine](#io-calamine) 엔진으로 읽을 수 있으며, 이 엔진은 다른 모든 Excel 형식도 지원합니다. [`to_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html#pandas.DataFrame.to_excel "(pandasref에서)") 인스턴스 메서드는 `DataFrame`을 Excel로 저장하는 데 사용합니다. 일반적으로 의미는 [csv](#io-read-csv-table) 데이터를 다루는 것과 비슷합니다. 몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-excel)을 참고하세요.

참고

`engine=None`이면 다음 논리에 따라 엔진을 결정합니다.

- `path_or_buffer`가 OpenDocument 형식(.odf, .ods, .odt)이면 [odf](https://pypi.org/project/odfpy/)를 사용합니다.
- 그렇지 않고 `path_or_buffer`가 xls 형식이면, 설치된 경우 `xlrd`를 사용하고(사용 중단), 그렇지 않으면 `calamine`을 사용합니다.
- 그렇지 않고 `path_or_buffer`가 xlsb 형식이면, 설치된 경우 `pyxlsb`를 사용하고(사용 중단), 그렇지 않으면 `calamine`을 사용합니다.
- 그렇지 않으면 `openpyxl`을 사용합니다(사용 중단된 기본값, 아래 참고).

버전 3.1.0부터 폐지됨: xlsx/xlsm 파일의 기본 엔진은 향후 버전에서 `openpyxl`에서 `calamine`으로 바뀝니다. 현재 동작을 유지하려면 `engine`을 명시적으로 전달하거나 `io.excel.xlsx.reader` 옵션을 설정하세요(xlsm 파일은 xlsx로 형식이 감지됩니다).

`xlrd`와 `pyxlsb` 엔진은 사용 중단 경고를 내며 향후 버전에서 제거됩니다. 지금 대체 엔진을 사용하려면 `engine="calamine"`을 전달하세요.

### Excel 파일 읽기

가장 기본적인 사용 사례에서 `read_excel`은 Excel 파일의 경로와 파싱할 시트를 나타내는 `sheet_name`을 받습니다.

`engine_kwargs` 매개변수를 사용하면 pandas가 이 인수들을 엔진에 전달합니다. 이를 위해서는 pandas가 내부적으로 어떤 함수를 사용하는지 아는 것이 중요합니다.

- openpyxl 엔진의 경우 pandas는 `openpyxl.load_workbook()`을 사용해 (`.xlsx`)와 (`.xlsm`) 파일을 읽어 들입니다.
- xlrd 엔진(사용 중단)의 경우 pandas는 `xlrd.open_workbook()`을 사용해 (`.xls`) 파일을 읽어 들입니다.
- pyxlsb 엔진(사용 중단)의 경우 pandas는 `pyxlsb.open_workbook()`을 사용해 (`.xlsb`) 파일을 읽어 들입니다.
- odf 엔진의 경우 pandas는 `odf.opendocument.load()`를 사용해 (`.ods`) 파일을 읽어 들입니다.
- calamine 엔진의 경우 pandas는 `python_calamine.load_workbook()`을 사용해 (`.xlsx`), (`.xlsm`), (`.xls`), (`.xlsb`), (`.ods`) 파일을 읽어 들입니다.

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsx", sheet_name="Sheet1")
```

#### `ExcelFile` 클래스

같은 파일의 여러 시트를 쉽게 다룰 수 있도록 `ExcelFile` 클래스로 파일을 감싸 `read_excel`에 전달할 수 있습니다. 파일을 메모리로 한 번만 읽으므로 여러 시트를 읽을 때 성능상 이점이 있습니다.

```python
xlsx = pd.ExcelFile("path_to_file.xlsx")
df = pd.read_excel(xlsx, "Sheet1")
```

`ExcelFile` 클래스는 컨텍스트 관리자로도 사용할 수 있습니다.

```python
with pd.ExcelFile("path_to_file.xlsx") as xls:
    df1 = pd.read_excel(xls, "Sheet1")
    df2 = pd.read_excel(xls, "Sheet2")
```

`sheet_names` 프로퍼티는 파일에 있는 시트 이름의 리스트를 만듭니다.

`ExcelFile`의 주된 용도는 서로 다른 매개변수로 여러 시트를 파싱하는 것입니다.

```python
data = {}
# For when Sheet1's format differs from Sheet2
with pd.ExcelFile("path_to_file.xlsx") as xls:
    data["Sheet1"] = pd.read_excel(xls, "Sheet1", index_col=None, na_values=["NA"])
    data["Sheet2"] = pd.read_excel(xls, "Sheet2", index_col=1)
```

모든 시트에 같은 파싱 매개변수를 사용한다면, 성능 손실 없이 시트 이름의 리스트를 `read_excel`에 전달하면 됩니다.

```python
# using the ExcelFile class
data = {}
with pd.ExcelFile("path_to_file.xlsx") as xls:
    data["Sheet1"] = pd.read_excel(xls, "Sheet1", index_col=None, na_values=["NA"])
    data["Sheet2"] = pd.read_excel(xls, "Sheet2", index_col=None, na_values=["NA"])

# equivalent using the read_excel function
data = pd.read_excel(
    "path_to_file.xlsx", ["Sheet1", "Sheet2"], index_col=None, na_values=["NA"]
)
```

#### 시트 지정하기

참고

두 번째 인수는 `sheet_name`이며 `ExcelFile.sheet_names`와 혼동하지 마세요.

참고

ExcelFile의 어트리뷰트 `sheet_names`로 시트의 리스트에 접근할 수 있습니다.

- `sheet_name` 인수로 읽을 시트를 하나 이상 지정할 수 있습니다.
- `sheet_name`의 기본값은 0이며, 첫 번째 시트를 읽는다는 뜻입니다
- 문자열을 전달하면 통합 문서에 있는 특정 시트의 이름을 가리킵니다.
- 정수를 전달하면 시트의 인덱스를 가리킵니다. 인덱스는 Python 규칙에 따라 0부터 시작합니다.
- 문자열이나 정수의 리스트를 전달하면 지정한 시트의 딕셔너리를 반환합니다.
- `None`을 전달하면 사용할 수 있는 모든 시트의 딕셔너리를 반환합니다.

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsx", "Sheet1", index_col=None, na_values=["NA"])
```

시트 인덱스 사용하기:

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsx", 0, index_col=None, na_values=["NA"])
```

모든 기본값 사용하기:

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsx")
```

None을 사용해 모든 시트 가져오기:

```python
# Returns a dictionary of DataFrames
pd.read_excel("path_to_file.xlsx", sheet_name=None)
```

리스트를 사용해 여러 시트 가져오기:

```python
# Returns the 1st and 4th sheet, as a dictionary of DataFrames.
pd.read_excel("path_to_file.xlsx", sheet_name=["Sheet1", 3])
```

`sheet_name`을 시트 이름의 리스트나 시트 위치의 리스트로 설정하거나, 모든 시트를 읽도록 `None`으로 설정하면 `read_excel`로 둘 이상의 시트를 읽을 수 있습니다. 시트는 각각 정수와 문자열을 사용해 시트 인덱스나 시트 이름으로 지정할 수 있습니다.

#### `MultiIndex` 읽기

`read_excel`은 `index_col`에 열의 리스트를 전달해 `MultiIndex` 인덱스를, `header`에 행의 리스트를 전달해 `MultiIndex` 열을 읽을 수 있습니다. `index`나 `columns`에 직렬화된 레벨 이름이 있으면, 레벨을 이루는 행/열을 지정할 때 이름도 함께 읽어 들입니다.

예를 들어 이름 없는 `MultiIndex` 인덱스를 읽으려면 다음과 같이 합니다.

```ipython
In [403]: df = pd.DataFrame(
   .....:     {"a": [1, 2, 3, 4], "b": [5, 6, 7, 8]},
   .....:     index=pd.MultiIndex.from_product([["a", "b"], ["c", "d"]]),
   .....: )
   .....: 

In [404]: df.to_excel("path_to_file.xlsx")

In [405]: df = pd.read_excel("path_to_file.xlsx", index_col=[0, 1], engine="openpyxl")

In [406]: df
Out[406]: 
     a  b
a c  1  5
  d  2  6
b c  3  7
  d  4  8
```

인덱스에 레벨 이름이 있으면 같은 매개변수로 이름도 파싱됩니다.

```ipython
In [407]: df.index = df.index.set_names(["lvl1", "lvl2"])

In [408]: df.to_excel("path_to_file.xlsx")

In [409]: df = pd.read_excel("path_to_file.xlsx", index_col=[0, 1], engine="openpyxl")

In [410]: df
Out[410]: 
           a  b
lvl1 lvl2      
a    c     1  5
     d     2  6
b    c     3  7
     d     4  8
```

원본 파일에 `MultiIndex` 인덱스와 열이 모두 있으면, 각각을 지정하는 리스트를 `index_col`과 `header`에 전달해야 합니다.

```ipython
In [411]: df.columns = pd.MultiIndex.from_product([["a"], ["b", "d"]], names=["c1", "c2"])

In [412]: df.to_excel("path_to_file.xlsx")

In [413]: df = pd.read_excel("path_to_file.xlsx", index_col=[0, 1], header=[0, 1], engine="openpyxl")

In [414]: df
Out[414]: 
c1         a   
c2         b  d
lvl1 lvl2      
a    c     1  5
     d     2  6
b    c     3  7
     d     4  8
```

참고

`MultiIndex` 열이 있는 `DataFrame`을 [`to_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html#pandas.DataFrame.to_excel "(pandasref에서)")로 쓰면, 인덱스 이름을 담은 행(인덱스에 이름이 없으면 빈 행)이 항상 머리글 행과 데이터 사이에 삽입됩니다. 이로써 형식이 모호하지 않게 되며, `read_excel`은 `header`가 둘 이상의 행 리스트이고 `index_col`이 주어지면 이 레이아웃을 가정합니다. 즉 마지막 머리글 행 다음 행에서 `index_col` 밖의 셀이 모두 비어 있으면, 그 행을 데이터가 아니라 인덱스 이름으로 해석합니다. 따라서 pandas가 쓰지 않았고 이 구분 행이 없는 스프레드시트는, 첫 번째 데이터 행이 인덱스 열에만 값이 있으면 그 행을 인덱스 이름으로 잃게 됩니다. 파서가 두 레이아웃을 구별할 방법은 없습니다. 파일에 구분 행이 없다면 `index_col` 없이 읽은 다음 결과 열에 [`set_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_index.html#pandas.DataFrame.set_index "(pandasref에서)")를 호출하세요.

`index_col`에 지정한 열의 결측값은 `merged_cells=True`인 `to_excel`과 왕복할 수 있도록 앞으로 채워집니다. 결측값을 앞으로 채우지 않으려면 `index_col` 대신 데이터를 읽은 뒤 `set_index`를 사용하세요.

#### 특정 열 파싱하기

사용자가 Excel에서 임시 계산을 하려고 열을 삽입하는 경우가 자주 있으며, 그 열을 읽어 들이고 싶지 않을 수 있습니다. `read_excel`은 파싱할 열의 일부를 지정하는 `usecols` 키워드를 받습니다.

쉼표로 구분된 Excel 열과 범위의 집합을 문자열로 지정할 수 있습니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", usecols="A,C:E")
```

`usecols`가 정수의 리스트이면 파싱할 파일 열의 인덱스로 간주합니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", usecols=[0, 2, 3])
```

요소의 순서는 무시되므로 `usecols=[0, 1]`은 `[1, 0]`과 같습니다.

`usecols`가 문자열의 리스트이면, 각 문자열이 사용자가 `names`로 제공하거나 문서 머리글 행에서 추론한 열 이름에 해당한다고 간주합니다. 이 문자열들이 파싱할 열을 정의합니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", usecols=["foo", "bar"])
```

요소의 순서는 무시되므로 `usecols=['baz', 'joe']`는 `['joe', 'baz']`와 같습니다.

`usecols`가 콜러블이면 콜러블 함수를 열 이름에 대해 평가해, 함수가 `True`로 평가되는 이름을 반환합니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", usecols=lambda x: x.isalpha())
```

#### 날짜 파싱하기

datetime과 비슷한 값은 보통 excel 파일을 읽을 때 자동으로 적절한 dtype으로 변환됩니다. 그러나 날짜처럼 *보이는*(하지만 excel에서 실제로 날짜 서식이 아닌) 문자열 열이 있다면, `parse_dates` 키워드를 사용해 그 문자열을 datetime으로 파싱할 수 있습니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", parse_dates=["date_strings"])
```

#### 셀 변환기

`converters` 옵션으로 Excel 셀의 내용을 변환할 수 있습니다. 예를 들어 열을 불리언으로 변환하려면 다음과 같이 합니다.

```python
pd.read_excel("path_to_file.xlsx", "Sheet1", converters={"MyBools": bool})
```

이 옵션은 결측값을 처리하고 변환기에서 발생한 예외를 결측 데이터로 취급합니다. 변환은 열 전체가 아니라 셀마다 적용되므로 배열 dtype은 보장되지 않습니다. 예를 들어 결측값이 있는 정수 열은 정수 dtype 배열로 변환할 수 없습니다. NaN은 엄밀히 부동소수점 수이기 때문입니다. 결측 데이터를 직접 마스크해 정수 dtype을 복원할 수 있습니다.

```python
def cfun(x):
    return int(x) if x else -1

pd.read_excel("path_to_file.xlsx", "Sheet1", converters={"MyInts": cfun})
```

#### dtype 지정

변환기 대신, 열 이름을 타입에 대응시키는 딕셔너리를 받는 `dtype` 키워드로 열 전체의 타입을 지정할 수 있습니다. 타입 추론 없이 데이터를 해석하려면 `str`이나 `object` 타입을 사용하세요.

```python
pd.read_excel("path_to_file.xlsx", dtype={"MyInts": "int64", "MyText": str})
```

### Excel 파일 쓰기

#### Excel 파일을 디스크에 쓰기

`DataFrame` 객체를 Excel 파일의 시트에 쓰려면 `to_excel` 인스턴스 메서드를 사용할 수 있습니다. 인수는 위에서 설명한 `to_csv`와 대체로 같으며, 첫 번째 인수는 excel 파일의 이름이고 선택적인 두 번째 인수는 `DataFrame`을 쓸 시트의 이름입니다. 예를 들면 다음과 같습니다.

```python
df.to_excel("path_to_file.xlsx", sheet_name="Sheet1")
```

확장자가 `.xlsx`인 파일은 (사용할 수 있으면) `xlsxwriter`나 `openpyxl`로 씁니다.

`DataFrame`은 REPL 출력을 흉내 내는 방식으로 쓰입니다. `index_label`은 첫 번째 행이 아니라 두 번째 행에 놓입니다. `to_excel()`의 `merge_cells` 옵션을 `False`로 설정하면 첫 번째 행에 놓을 수 있습니다.

```python
df.to_excel("path_to_file.xlsx", index_label="label", merge_cells=False)
```

하나의 Excel 파일에서 별도의 `DataFrames`를 별도의 시트에 쓰려면 `ExcelWriter`를 전달할 수 있습니다.

```python
with pd.ExcelWriter("path_to_file.xlsx") as writer:
    df1.to_excel(writer, sheet_name="Sheet1")
    df2.to_excel(writer, sheet_name="Sheet2")
```

`engine_kwargs` 매개변수를 사용하면 pandas가 이 인수들을 엔진에 전달합니다. 이를 위해서는 pandas가 내부적으로 어떤 함수를 사용하는지 아는 것이 중요합니다.

- openpyxl 엔진의 경우 pandas는 `openpyxl.Workbook()`을 사용해 새 시트를 만들고 `openpyxl.load_workbook()`을 사용해 기존 시트에 데이터를 덧붙입니다. openpyxl 엔진은 (`.xlsx`)와 (`.xlsm`) 파일에 씁니다.
- xlsxwriter 엔진의 경우 pandas는 `xlsxwriter.Workbook()`을 사용해 (`.xlsx`) 파일에 씁니다.
- odf 엔진의 경우 pandas는 `odf.opendocument.OpenDocumentSpreadsheet()`를 사용해 (`.ods`) 파일에 씁니다.

#### Excel 파일을 메모리에 쓰기

pandas는 `ExcelWriter`를 사용해 `StringIO`나 `BytesIO` 같은 버퍼 유사 객체에 Excel 파일을 쓰는 것을 지원합니다.

```python
from io import BytesIO

bio = BytesIO()

# By setting the 'engine' in the ExcelWriter constructor.
writer = pd.ExcelWriter(bio, engine="xlsxwriter")
df.to_excel(writer, sheet_name="Sheet1")

# Save and close the workbook
writer.close()

# Seek to the beginning and read to copy the workbook to a variable in memory
bio.seek(0)
workbook = bio.read()
```

참고

`engine`은 선택 사항이지만 권장됩니다. 엔진을 설정하면 만들어지는 통합 문서의 버전이 결정됩니다. `'openpyxl'`이나 `'xlsxwriter'`를 사용하면 Excel 2007 형식의 통합 문서(xlsx)가 만들어집니다. 생략하면 Excel 2007 형식의 통합 문서가 만들어집니다.

### Excel 쓰기 엔진

pandas는 두 가지 방법으로 Excel 라이터를 선택합니다.

1. `engine` 키워드 인수
2. 파일 이름 확장자(구성 옵션에 지정된 기본값을 통해)

기본적으로 pandas는 `.xlsx`에는 [XlsxWriter](https://xlsxwriter.readthedocs.io)를, `.xlsm`에는 [openpyxl](https://openpyxl.readthedocs.io/)을, `.ods`에는 [odfpy](https://pypi.org/project/odfpy/)를 사용합니다. 여러 엔진이 설치되어 있으면 [구성 옵션](options.md#options)인 `io.excel.xlsx.writer`, `io.excel.xlsm.writer`, `io.excel.ods.writer`를 설정해 기본 엔진을 정할 수 있습니다. [XlsxWriter](https://xlsxwriter.readthedocs.io)를 사용할 수 없으면 pandas는 `.xlsx` 파일에 [openpyxl](https://openpyxl.readthedocs.io/)을 대신 사용합니다.

사용할 라이터를 지정하려면 `to_excel`과 `ExcelWriter`에 engine 키워드 인수를 전달할 수 있습니다. 내장 엔진은 다음과 같습니다.

- `openpyxl`
- `xlsxwriter`
- `odf`

```python
# By setting the 'engine' in the DataFrame 'to_excel()' methods.
df.to_excel("path_to_file.xlsx", sheet_name="Sheet1", engine="xlsxwriter")

# By setting the 'engine' in the ExcelWriter constructor.
writer = pd.ExcelWriter("path_to_file.xlsx", engine="xlsxwriter")

# Or via pandas configuration.
from pandas import options  # noqa: E402

options.io.excel.xlsx.writer = "xlsxwriter"

df.to_excel("path_to_file.xlsx", sheet_name="Sheet1")
```

### 스타일과 서식

pandas로 만든 Excel 워크시트의 모양은 `DataFrame`의 `to_excel` 메서드에 있는 다음 매개변수로 바꿀 수 있습니다.

- `float_format`: 부동소수점 수의 형식 문자열(기본값 `None`).
- `freeze_panes`: 고정할 가장 아래 행과 가장 오른쪽 열을 나타내는 두 정수의 튜플입니다. 각 매개변수는 1부터 시작하므로 (1, 1)은 첫 번째 행과 첫 번째 열을 고정합니다(기본값 `None`).
- `autofilter`: 모든 열에 자동 필터를 추가할지 나타내는 불리언(기본값 `False`).

참고

pandas 3.0부터 `to_excel` 메서드로 만든 스프레드시트에는 기본적으로 스타일이 없습니다. `to_excel`이 출력한 워크시트에서 텍스트를 굵게 하거나 테두리 스타일 등을 추가하려면 `Styler.to_excel()`을 사용해 스타일이 적용된 excel 파일을 만들 수 있습니다. 스프레드시트 스타일링에 관한 문서는 [여기](https://pandas.pydata.org/docs/user_guide/style.html#Export-to-Excel)를 참고하세요.

```python
css = "border: 1px solid black; font-weight: bold;"
df.style.map_index(lambda x: css).map_index(lambda x: css, axis=1).to_excel("myfile.xlsx")
```

[Xlsxwriter](https://xlsxwriter.readthedocs.io) 엔진을 사용하면 `to_excel` 메서드로 만든 Excel 워크시트의 형식을 제어하는 많은 옵션을 사용할 수 있습니다. 훌륭한 예제는 [Xlsxwriter](https://xlsxwriter.readthedocs.io) 문서에서 볼 수 있습니다: <https://xlsxwriter.readthedocs.io/working_with_pandas.html>

## OpenDocument 스프레드시트

[Excel files](#excel-files)의 io 메서드는 [odfpy](https://pypi.org/project/odfpy/) 모듈을 사용해 OpenDocument 스프레드시트를 읽고 쓰는 것도 지원합니다. OpenDocument 스프레드시트를 읽고 쓰는 의미와 기능은 `engine='odf'`를 사용해 [Excel files](#excel-files)로 할 수 있는 것과 같습니다. 선택적 의존성 ‘odfpy’를 설치해야 합니다.

[`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)") 메서드는 OpenDocument 스프레드시트를 읽을 수 있습니다

```python
# Returns a DataFrame
pd.read_excel("path_to_file.ods", engine="odf")
```

마찬가지로 `to_excel()` 메서드는 OpenDocument 스프레드시트를 쓸 수 있습니다

```python
# Writes DataFrame to a .ods file
df.to_excel("path_to_file.ods", engine="odf")
```

## 바이너리 Excel(.xlsb) 파일

[`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)") 메서드는 [calamine](#io-calamine) 엔진을 사용해 바이너리 Excel 파일도 읽을 수 있습니다. 바이너리 Excel 파일을 읽는 의미와 기능은 [Excel files](#excel-files)로 할 수 있는 것과 대체로 같습니다.

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsb", engine="calamine")
```

참고

`pyxlsb` 엔진이 설치되어 있으면 여전히 `.xlsb` 파일에 기본으로 사용되지만, 이 엔진은 사용 중단되었으며 파일의 datetime 타입을 인식하지 못하고 대신 원시 Excel 일련번호를 반환합니다. `engine="calamine"`을 사용하는 것이 좋습니다.

참고

현재 pandas는 바이너리 Excel 파일의 *읽기만* 지원합니다. 쓰기는 구현되어 있지 않습니다.

## Calamine(Excel과 ODS 파일)

[`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)") 메서드는 `python-calamine` 모듈을 사용해 Excel 파일(`.xlsx`, `.xlsm`, `.xls`, `.xlsb`)과 OpenDocument 스프레드시트(`.ods`)를 읽을 수 있습니다. 이 모듈은 Rust 라이브러리 [calamine](https://crates.io/crates/calamine)의 바인딩이며 대부분의 경우 다른 엔진보다 빠릅니다. 선택적 의존성 ‘python-calamine’을 설치해야 합니다.

```python
# Returns a DataFrame
pd.read_excel("path_to_file.xlsb", engine="calamine")
```

## 클립보드

데이터를 가져오는 편리한 방법은 `read_clipboard()` 메서드를 사용하는 것입니다. 이 메서드는 클립보드 버퍼의 내용을 가져와 `read_csv` 메서드에 전달합니다. 예를 들어 다음 텍스트를 클립보드에 복사할 수 있습니다(많은 운영 체제에서 CTRL-C).

```console
  A B C
x 1 4 p
y 2 5 q
z 3 6 r
```

그런 다음 다음과 같이 호출해 데이터를 `DataFrame`으로 직접 가져올 수 있습니다.

```python
>>> clipdf = pd.read_clipboard()
>>> clipdf
  A B C
x 1 4 p
y 2 5 q
z 3 6 r
```

`to_clipboard` 메서드를 사용하면 `DataFrame`의 내용을 클립보드에 쓸 수 있습니다. 그 후 클립보드 내용을 다른 애플리케이션에 붙여 넣을 수 있습니다(많은 운영 체제에서 CTRL-V). 여기서는 `DataFrame`을 클립보드에 쓰고 다시 읽어 들이는 것을 보여 줍니다.

```python
>>> df = pd.DataFrame(
...     {"A": [1, 2, 3], "B": [4, 5, 6], "C": ["p", "q", "r"]}, index=["x", "y", "z"]
... )

>>> df
  A B C
x 1 4 p
y 2 5 q
z 3 6 r
>>> df.to_clipboard()
>>> pd.read_clipboard()
  A B C
x 1 4 p
y 2 5 q
z 3 6 r
```

앞서 클립보드에 쓴 것과 같은 내용을 다시 얻었음을 알 수 있습니다.

참고

Linux에서 이 메서드들을 사용하려면 (PyQt5, PyQt4 또는 qtpy와 함께) xclip이나 xsel을 설치해야 할 수 있습니다.

## 피클링

모든 pandas 객체에는 Python의 `cPickle` 모듈을 사용해 자료 구조를 pickle 형식으로 디스크에 저장하는 `to_pickle` 메서드가 있습니다.

```ipython
In [415]: df
Out[415]: 
c1         a   
c2         b  d
lvl1 lvl2      
a    c     1  5
     d     2  6
b    c     3  7
     d     4  8

In [416]: df.to_pickle("foo.pkl")
```

`pandas` 네임스페이스의 `read_pickle` 함수를 사용하면 피클된 pandas 객체(또는 다른 모든 피클된 객체)를 파일에서 불러올 수 있습니다.

```ipython
In [417]: pd.read_pickle("foo.pkl")
Out[417]: 
c1         a   
c2         b  d
lvl1 lvl2      
a    c     1  5
     d     2  6
b    c     3  7
     d     4  8
```

경고

신뢰할 수 없는 출처에서 받은 피클된 데이터를 불러오는 것은 안전하지 않을 수 있습니다.

참고: <https://docs.python.org/3/library/pickle.html>

경고

[`read_pickle()`](https://pandas.pydata.org/docs/reference/api/pandas.read_pickle.html#pandas.read_pickle "(pandasref에서)")은 pandas의 현재 또는 이전 주 버전이 만든 피클에 대해서만 하위 호환성이 보장됩니다. 예를 들어 pandas 3.x.y에서 지원되는 가장 이른 피클은 2.0.0의 것입니다.

### 압축된 pickle 파일

[`read_pickle()`](https://pandas.pydata.org/docs/reference/api/pandas.read_pickle.html#pandas.read_pickle "(pandasref에서)"), [`DataFrame.to_pickle()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_pickle.html#pandas.DataFrame.to_pickle "(pandasref에서)"), [`Series.to_pickle()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_pickle.html#pandas.Series.to_pickle "(pandasref에서)")은 압축된 pickle 파일을 읽고 쓸 수 있습니다. 읽기와 쓰기에 `gzip`, `bz2`, `xz`, `zstd` 압축 타입이 지원됩니다. `zip` 파일 형식은 읽기만 지원하며, 읽을 데이터 파일이 하나만 들어 있어야 합니다.

압축 타입은 명시적 매개변수로 지정하거나 파일 확장자에서 추론할 수 있습니다. ‘infer’이면 파일 이름이 각각 `'.gz'`, `'.bz2'`, `'.zip'`, `'.xz'`, `'.zst'`로 끝날 때 `gzip`, `bz2`, `zip`, `xz`, `zstd`를 사용합니다.

압축 프로토콜에 옵션을 전달하기 위해 compression 매개변수에 `dict`를 지정할 수도 있습니다. 이 딕셔너리에는 압축 프로토콜의 이름으로 설정된 `'method'` 키가 있어야 하며, 그 값은 {`'zip'`, `'gzip'`, `'bz2'`, `'xz'`, `'zstd'`} 중 하나여야 합니다. 다른 모든 키-값 쌍은 내부 압축 라이브러리에 전달됩니다.

```ipython
In [418]: df = pd.DataFrame(
   .....:     {
   .....:         "A": np.random.randn(1000),
   .....:         "B": "foo",
   .....:         "C": pd.date_range("20130101", periods=1000, freq="s"),
   .....:     }
   .....: )
   .....: 

In [419]: df
Out[419]: 
            A    B                   C
0   -0.317441  foo 2013-01-01 00:00:00
1   -1.236269  foo 2013-01-01 00:00:01
2    0.896171  foo 2013-01-01 00:00:02
3   -0.487602  foo 2013-01-01 00:00:03
4   -0.082240  foo 2013-01-01 00:00:04
..        ...  ...                 ...
995 -0.171092  foo 2013-01-01 00:16:35
996  1.786173  foo 2013-01-01 00:16:36
997 -0.575189  foo 2013-01-01 00:16:37
998  0.820750  foo 2013-01-01 00:16:38
999 -1.256530  foo 2013-01-01 00:16:39

[1000 rows x 3 columns]
```

압축 타입을 명시적으로 사용하기:

```ipython
In [420]: df.to_pickle("data.pkl.compress", compression="gzip")

In [421]: rt = pd.read_pickle("data.pkl.compress", compression="gzip")

In [422]: rt
Out[422]: 
            A    B                   C
0   -0.317441  foo 2013-01-01 00:00:00
1   -1.236269  foo 2013-01-01 00:00:01
2    0.896171  foo 2013-01-01 00:00:02
3   -0.487602  foo 2013-01-01 00:00:03
4   -0.082240  foo 2013-01-01 00:00:04
..        ...  ...                 ...
995 -0.171092  foo 2013-01-01 00:16:35
996  1.786173  foo 2013-01-01 00:16:36
997 -0.575189  foo 2013-01-01 00:16:37
998  0.820750  foo 2013-01-01 00:16:38
999 -1.256530  foo 2013-01-01 00:16:39

[1000 rows x 3 columns]
```

확장자에서 압축 타입 추론하기:

```ipython
In [423]: df.to_pickle("data.pkl.xz", compression="infer")

In [424]: rt = pd.read_pickle("data.pkl.xz", compression="infer")

In [425]: rt
Out[425]: 
            A    B                   C
0   -0.317441  foo 2013-01-01 00:00:00
1   -1.236269  foo 2013-01-01 00:00:01
2    0.896171  foo 2013-01-01 00:00:02
3   -0.487602  foo 2013-01-01 00:00:03
4   -0.082240  foo 2013-01-01 00:00:04
..        ...  ...                 ...
995 -0.171092  foo 2013-01-01 00:16:35
996  1.786173  foo 2013-01-01 00:16:36
997 -0.575189  foo 2013-01-01 00:16:37
998  0.820750  foo 2013-01-01 00:16:38
999 -1.256530  foo 2013-01-01 00:16:39

[1000 rows x 3 columns]
```

기본값은 ‘infer’입니다.

```ipython
In [426]: df.to_pickle("data.pkl.gz")

In [427]: rt = pd.read_pickle("data.pkl.gz")

In [428]: rt
Out[428]: 
            A    B                   C
0   -0.317441  foo 2013-01-01 00:00:00
1   -1.236269  foo 2013-01-01 00:00:01
2    0.896171  foo 2013-01-01 00:00:02
3   -0.487602  foo 2013-01-01 00:00:03
4   -0.082240  foo 2013-01-01 00:00:04
..        ...  ...                 ...
995 -0.171092  foo 2013-01-01 00:16:35
996  1.786173  foo 2013-01-01 00:16:36
997 -0.575189  foo 2013-01-01 00:16:37
998  0.820750  foo 2013-01-01 00:16:38
999 -1.256530  foo 2013-01-01 00:16:39

[1000 rows x 3 columns]

In [429]: df["A"].to_pickle("s1.pkl.bz2")

In [430]: rt = pd.read_pickle("s1.pkl.bz2")

In [431]: rt
Out[431]: 
0     -0.317441
1     -1.236269
2      0.896171
3     -0.487602
4     -0.082240
         ...   
995   -0.171092
996    1.786173
997   -0.575189
998    0.820750
999   -1.256530
Name: A, Length: 1000, dtype: float64
```

압축 속도를 높이기 위해 압축 프로토콜에 옵션 전달하기:

```ipython
In [432]: df.to_pickle("data.pkl.gz", compression={"method": "gzip", "compresslevel": 1})
```

## msgpack

pandas의 `msgpack` 지원은 버전 1.0.0에서 제거되었습니다. 대신 [pickle](#io-pickle)을 사용하는 것이 좋습니다.

또는 pandas 객체의 유선 전송에 Arrow IPC 직렬화 형식을 사용할 수도 있습니다. pyarrow에 관한 문서는 [여기](https://arrow.apache.org/docs/python/ipc.html)를 참고하세요.

## HDF5(PyTables)

`HDFStore`는 훌륭한 [PyTables](https://www.pytables.org/) 라이브러리를 사용해 고성능 HDF5 형식으로 pandas를 읽고 쓰는 딕셔너리 유사 객체입니다. 몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-hdf)을 참고하세요

참고

pandas는 PyTables 위에 구축된 pandas 고유의 레이아웃을 사용해 HDF5 파일을 읽고 씁니다. [`read_hdf()`](https://pandas.pydata.org/docs/reference/api/pandas.read_hdf.html#pandas.read_hdf "(pandasref에서)")와 `HDFStore`는 pandas 객체를 왕복시키기 위한 것이며, `h5py`나 일반 PyTables가 직접 만든 것과 같은 **임의의 HDF5 파일은 읽지 않습니다**. 일반적인 HDF5 파일을 다루려면 `h5py`나 `PyTables`를 직접 사용하세요.

경고

pandas는 HDF5 파일을 읽고 쓰는 데 PyTables를 사용하며, PyTables는 object dtype 데이터를 pickle로 직렬화하는 것을 허용합니다. 신뢰할 수 없는 출처에서 받은 피클된 데이터를 불러오는 것은 안전하지 않을 수 있습니다.

자세한 내용은 <https://docs.python.org/3/library/pickle.html> 을 참고하세요.

```ipython
In [433]: store = pd.HDFStore("store.h5")

In [434]: print(store)
<class 'pandas.HDFStore'>
File path: store.h5
```

딕셔너리에 키-값 쌍을 추가하는 것처럼 객체를 파일에 쓸 수 있습니다.

```ipython
In [435]: index = pd.date_range("1/1/2000", periods=8)

In [436]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [437]: df = pd.DataFrame(np.random.randn(8, 3), index=index, columns=["A", "B", "C"])

# store.put('s', s) is an equivalent method
In [438]: store["s"] = s

In [439]: store["df"] = df

In [440]: store
Out[440]: 
<class 'pandas.HDFStore'>
File path: store.h5
```

현재 또는 이후의 Python 세션에서 저장된 객체를 가져올 수 있습니다.

```ipython
# store.get('df') is an equivalent method
In [441]: store["df"]
Out[441]: 
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517

# dotted (attribute) access provides get as well
In [442]: store.df
Out[442]: 
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517
```

키로 지정한 객체 삭제하기:

```ipython
# store.remove('df') is an equivalent method
In [443]: del store["df"]

In [444]: store
Out[444]: 
<class 'pandas.HDFStore'>
File path: store.h5
```

저장소를 닫고 컨텍스트 관리자 사용하기:

```ipython
In [445]: store.close()

In [446]: store
Out[446]: 
<class 'pandas.HDFStore'>
File path: store.h5

In [447]: store.is_open
Out[447]: False

# Working with, and automatically closing the store using a context manager
In [448]: with pd.HDFStore("store.h5") as store:
   .....:     store.keys()
   .....:
```

### 읽기/쓰기 API

`HDFStore`는 `read_csv`와 `to_csv`의 동작 방식과 비슷하게, 읽기에는 `read_hdf`를, 쓰기에는 `to_hdf`를 사용하는 최상위 API를 지원합니다.

```ipython
In [449]: df_tl = pd.DataFrame({"A": list(range(5)), "B": list(range(5))})

In [450]: df_tl.to_hdf("store_tl.h5", key="table", format="table", append=True)

In [451]: pd.read_hdf("store_tl.h5", "table", where=["index>2"])
Out[451]: 
   A  B
3  3  3
4  4  4
```

참고

`append=True`는 [table 형식](#io-hdf5-table)에서만 동작합니다. 기본 형식은 `fixed`이며, 이 형식은 더 빠르지만 덧붙이거나 쿼리할 수 없습니다. 기존 `fixed` 형식 객체에 `append=True`로 `to_hdf`를 호출하면 `ValueError`가 발생합니다. 나중에 덧붙일 생각이라면 `format="table"`을 전달하세요(또는 `pd.set_option("io.hdf.default_format", "table")`을 설정하세요). 덧붙일 때마다 기존 테이블과 정확히 같은 열을 같은 순서로 사용해야 합니다.

HDFStore는 기본적으로 모두 결측인 행을 삭제하지 않습니다. 쓰기 전에 모두 NaN인 행을 삭제하려면 [`to_hdf()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_hdf.html#pandas.DataFrame.to_hdf "(pandasref에서)")를 호출하기 전에 [`DataFrame.dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html#pandas.DataFrame.dropna "(pandasref에서)")를 사용하세요.

버전 3.1.0부터 폐지됨: [`to_hdf()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_hdf.html#pandas.DataFrame.to_hdf "(pandasref에서)"), [`HDFStore.put()`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.put.html#pandas.HDFStore.put "(pandasref에서)"), [`HDFStore.append()`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.append.html#pandas.HDFStore.append "(pandasref에서)"), [`HDFStore.append_to_multiple()`](https://pandas.pydata.org/docs/reference/api/pandas.HDFStore.append_to_multiple.html#pandas.HDFStore.append_to_multiple "(pandasref에서)")의 `dropna` 키워드와 `io.hdf.dropna_table` 옵션은 사용 중단되었습니다. 대신 쓰기 전에 [`DataFrame.dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html#pandas.DataFrame.dropna "(pandasref에서)")를 사용하세요.

```ipython
In [452]: df_with_missing = pd.DataFrame(
   .....:     {
   .....:         "col1": [0, np.nan, 2],
   .....:         "col2": [1, np.nan, np.nan],
   .....:     }
   .....: )
   .....: 

In [453]: df_with_missing
Out[453]: 
   col1  col2
0   0.0   1.0
1   NaN   NaN
2   2.0   NaN

In [454]: df_with_missing.to_hdf("file.h5", key="df_with_missing", format="table", mode="w")

In [455]: pd.read_hdf("file.h5", "df_with_missing")
Out[455]: 
   col1  col2
0   0.0   1.0
1   NaN   NaN
2   2.0   NaN

In [456]: df_with_missing.dropna(how="all").to_hdf(
   .....:     "file.h5", key="df_with_missing", format="table", mode="w"
   .....: )
   .....: 

In [457]: pd.read_hdf("file.h5", "df_with_missing")
Out[457]: 
   col1  col2
0   0.0   1.0
2   2.0   NaN
```

### fixed 형식

위 예제들은 `put`을 사용한 저장을 보여 줍니다. `put`은 `fixed` 형식이라고 하는 고정 배열 형식으로 HDF5를 `PyTables`에 씁니다. 이런 종류의 저장소는 한 번 쓰면 덧붙일 수 **없습니다**(단순히 제거하고 다시 쓸 수는 있습니다). **쿼리할 수도** 없으며 전체를 가져와야 합니다. 열 이름이 고유하지 않은 데이터프레임도 지원하지 않습니다. `fixed` 형식 저장소는 매우 빠른 쓰기와 `table` 저장소보다 약간 빠른 읽기를 제공합니다. `put`이나 `to_hdf`를 사용할 때 이 형식이 기본으로 지정되며, `format='fixed'`나 `format='f'`로도 지정할 수 있습니다.

경고

`where`를 사용해 가져오려고 하면 `fixed` 형식은 `TypeError`를 발생시킵니다.

```ipython
In [458]: pd.DataFrame(np.random.randn(10, 2)).to_hdf("test_fixed.h5", key="df")

In [459]: pd.read_hdf("test_fixed.h5", "df", where="index>5")
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[459], line 1
----> 1 pd.read_hdf("test_fixed.h5", "df", where="index>5")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:520, in read_hdf(path_or_buf, key, mode, errors, where, start, stop, columns, iterator, chunksize, **kwargs)
    515             raise ValueError(
    516                 "key must be provided when HDF5 "
    517                 "file contains multiple datasets."
    518             )
    519     key = candidate_only_group._v_pathname
--> 520 result = store.select(
    521     key,
    522     where=where,
    523     start=start,
    524     stop=stop,
    525     columns=columns,
    526     iterator=iterator,
    527     chunksize=chunksize,
    528     auto_close=auto_close,
    529 )
    530 read_succeeded = True
    531 return result

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:1058, in HDFStore.select(self, key, where, start, stop, columns, iterator, chunksize, auto_close)
   1044 # create the iterator
   1045 it = TableIterator(
   1046     self,
   1047     s,
   (...)   1055     auto_close=auto_close,
   1056 )
-> 1058 return it.get_result()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:2616, in TableIterator.get_result(self, coordinates)
   2613     where = self.where
   2615 # directly return the result
-> 2616 results = self.func(self.start, self.stop, where)
   2617 self.close()
   2618 return results

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:1042, in HDFStore.select.<locals>.func(_start, _stop, _where)
   1041 def func(_start, _stop, _where):
-> 1042     return s.read(start=_start, stop=_stop, where=_where, columns=columns)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:4156, in BlockManagerFixed.read(self, where, columns, start, stop)
   4148 def read(
   4149     self,
   4150     where=None,
   (...)   4154 ) -> DataFrame:
   4155     # start, stop applied to rows, so 0th axis only
-> 4156     self.validate_read(columns, where)
   4157     select_axis = self.obj_type()._get_block_manager_axis(0)
   4159     axes = []

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:3650, in GenericFixed.validate_read(self, columns, where)
   3645     raise TypeError(
   3646         "cannot pass a column specification when reading "
   3647         "a Fixed format store. this store must be selected in its entirety"
   3648     )
   3649 if where is not None:
-> 3650     raise TypeError(
   3651         "cannot pass a where specification when reading "
   3652         "from a Fixed format store. this store must be selected in its entirety"
   3653     )

TypeError: cannot pass a where specification when reading from a Fixed format store. this store must be selected in its entirety
```

### table 형식

`HDFStore`는 디스크에서 또 다른 `PyTables` 형식인 `table` 형식을 지원합니다. 개념적으로 `table`은 행과 열이 있어 DataFrame과 매우 비슷한 모양입니다. `table`에는 같은 세션이나 다른 세션에서 덧붙일 수 있습니다. 또한 삭제와 쿼리 유형의 연산도 지원합니다. 이 형식은 `append`나 `put`, `to_hdf`에 `format='table'`이나 `format='t'`로 지정합니다.

이 형식은 `pd.set_option('io.hdf.default_format','table')` 옵션으로도 설정할 수 있으며, 그러면 `put/append/to_hdf`가 기본적으로 `table` 형식으로 저장합니다.

```ipython
In [460]: store = pd.HDFStore("store.h5")

In [461]: df1 = df[0:4]

In [462]: df2 = df[4:]

# append data (creates a table automatically)
In [463]: store.append("df", df1)

In [464]: store.append("df", df2)

In [465]: store
Out[465]: 
<class 'pandas.HDFStore'>
File path: store.h5

# select the entire object
In [466]: store.select("df")
Out[466]: 
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517

# the type of stored data
In [467]: store.root.df._v_attrs.pandas_type
Out[467]: np.str_('frame_table')
```

참고

`put` 연산에 `format='table'`이나 `format='t'`를 전달해 `table`을 만들 수도 있습니다.

참고

`format='table'`로 또는 `append`를 통해 빈 `DataFrame`이나 `Series`를 쓰면 아무 일도 하지 않습니다. 저장소는 수정되지 않고 `UserWarning`이 발생합니다. 빈 객체를 저장하려면 `format='fixed'`를 사용하세요.

### 계층적 키

저장소의 키는 문자열로 지정할 수 있습니다. 키는 계층적인 경로 이름과 비슷한 형식(예: `foo/bar/bah`)일 수 있으며, 이 경우 하위 저장소(PyTables 용어로는 `Groups`)의 계층이 만들어집니다. 키는 앞의 ‘/’ 없이 지정할 수 있으며 **항상** 절대 경로입니다(예: ‘foo’는 ‘/foo’를 가리킵니다). 제거 연산은 하위 저장소와 **그 아래의** 모든 것을 제거할 수 있으므로 *주의하세요*.

```ipython
In [468]: store.put("foo/bar/bah", df, track_times=False)

In [469]: store.append("food/orange", df)

In [470]: store.append("food/apple", df)

In [471]: store
Out[471]: 
<class 'pandas.HDFStore'>
File path: store.h5

# a list of keys are returned
In [472]: store.keys()
Out[472]: ['/df', '/food/apple', '/food/orange', '/foo/bar/bah']

# remove all nodes under this level
In [473]: store.remove("food")

In [474]: store
Out[474]: 
<class 'pandas.HDFStore'>
File path: store.h5
```

각 그룹 키와 그 내용의 상대 키를 담은 튜플을 산출하는 `walk` 메서드로 그룹 계층을 순회할 수 있습니다.

```ipython
In [475]: for (path, subgroups, subkeys) in store.walk():
   .....:     for subgroup in subgroups:
   .....:         print("GROUP: {}/{}".format(path, subgroup))
   .....:     for subkey in subkeys:
   .....:         key = "/".join([path, subkey])
   .....:         print("KEY: {}".format(key))
   .....:         print(store.get(key))
   .....: 
GROUP: /foo
KEY: /df
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517
GROUP: /foo/bar
KEY: /foo/bar/bah
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517
```

경고

계층적 키는 위에서 루트 노드 아래에 저장된 항목에 대해 설명한 점(어트리뷰트) 접근으로 가져올 수 없습니다.

```ipython
In [476]: store.foo.bar.bah
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[476], line 1
----> 1 store.foo.bar.bah

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:706, in HDFStore.__getattr__(self, name)
    704 """allow attribute access to get stores"""
    705 try:
--> 706     return self.get(name)
    707 except (KeyError, ClosedFileError):
    708     pass

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:959, in HDFStore.get(self, key)
    957 if group is None:
    958     raise KeyError(f"No object named {key} in the file")
--> 959 return self._read_group(group)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:2432, in HDFStore._read_group(self, group)
   2431 def _read_group(self, group: Node):
-> 2432     s = self._create_storer(group)
   2433     s.infer_axes()
   2434     return s.read()

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/io/pytables.py:2295, in HDFStore._create_storer(self, group, format, value, encoding, errors)
   2293         tt = "generic_table"
   2294     else:
-> 2295         raise TypeError(
   2296             "cannot create a storer if the object is not existing "
   2297             "nor a value are passed"
   2298         )
   2299 else:
   2300     if isinstance(value, Series):

TypeError: cannot create a storer if the object is not existing nor a value are passed
```

```ipython
# you can directly access the actual PyTables node but using the root node
In [477]: store.root.foo.bar.bah
Out[477]: 
/foo/bar/bah (Group) np.str_('')
  children := ['axis0' (Array), 'axis1' (Array), 'block0_items' (Array), 'block0_values' (Array)]
```

대신 명시적인 문자열 기반 키를 사용하세요.

```ipython
In [478]: store["foo/bar/bah"]
Out[478]: 
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517
```

### 타입 저장하기

#### 테이블에 혼합 타입 저장하기

혼합 dtype 데이터의 저장이 지원됩니다. 문자열은 덧붙인 열의 최대 크기를 사용해 고정 너비로 저장됩니다. 이후 더 긴 문자열을 덧붙이려고 하면 `ValueError`가 발생합니다.

append에 `` min_itemsize={`values`: size} ``를 매개변수로 전달하면 문자열 열의 최솟값이 더 크게 설정됩니다. 현재 `floats, strings, ints, bools, datetime64`의 저장이 지원됩니다. 문자열 열의 경우 append에 `nan_rep`을 전달하면 결측값에 대해 디스크에서 사용되는 표현(`np.nan`과 상호 변환됨)이 바뀝니다. 아래의 [nan_rep](#io-hdf5-nan-rep)을 참고하세요.

```ipython
In [479]: df_mixed = pd.DataFrame(
   .....:     {
   .....:         "A": np.random.randn(8),
   .....:         "B": np.random.randn(8),
   .....:         "C": np.array(np.random.randn(8), dtype="float32"),
   .....:         "string": "string",
   .....:         "int": 1,
   .....:         "bool": True,
   .....:         "datetime64": pd.Timestamp("20010102"),
   .....:     },
   .....:     index=list(range(8)),
   .....: )
   .....: 

In [480]: df_mixed.loc[df_mixed.index[3:5], ["A", "B", "string", "datetime64"]] = np.nan

In [481]: store.append("df_mixed", df_mixed, min_itemsize={"values": 50})

In [482]: df_mixed1 = store.select("df_mixed")

In [483]: df_mixed1
Out[483]: 
          A         B         C  string  int  bool datetime64
0  0.013747 -1.166078 -1.292080  string    1  True 2001-01-02
1 -0.712009  0.247572  1.526911  string    1  True 2001-01-02
2 -0.645096  1.687406  0.288504  string    1  True 2001-01-02
3       NaN       NaN  0.097771     NaN    1  True        NaT
4       NaN       NaN  1.536408     NaN    1  True        NaT
5 -0.023202  0.043702  0.926790  string    1  True 2001-01-02
6  2.359782  0.088224 -0.676448  string    1  True 2001-01-02
7 -0.143428 -0.813360 -0.179724  string    1  True 2001-01-02

In [484]: df_mixed1.dtypes.value_counts()
Out[484]: 
float64           2
float32           1
str               1
int64             1
bool              1
datetime64[us]    1
Name: count, dtype: int64

# we have provided a minimum string column size
In [485]: store.root.df_mixed.table
Out[485]: 
/df_mixed/table (Table(np.int64(8),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": Float64Col(shape=(np.int64(2),), dflt=np.float64(0.0), pos=1),
  "values_block_1": Float32Col(shape=(np.int64(1),), dflt=np.float32(0.0), pos=2),
  "values_block_2": StringCol(itemsize=50, shape=(np.int64(1),), dflt=np.bytes_(b''), pos=3),
  "values_block_3": Int64Col(shape=(np.int64(1),), dflt=np.int64(0), pos=4),
  "values_block_4": BoolCol(shape=(np.int64(1),), dflt=np.False_, pos=5),
  "values_block_5": Int64Col(shape=(np.int64(1),), dflt=np.int64(0), pos=6)}
  byteorder := 'little'
  chunkshape := (np.int64(689),)
  autoindex := True
  colindexes := {
    "index": Index(6, mediumshuffle, zlib(1)).is_csi=False}
```

#### MultiIndex DataFrame 저장하기

MultiIndex `DataFrames`를 테이블로 저장하는 것은 동종 인덱스 `DataFrames`를 저장하고 선택하는 것과 매우 비슷합니다.

```ipython
In [486]: index = pd.MultiIndex(
   .....:    levels=[["foo", "bar", "baz", "qux"], ["one", "two", "three"]],
   .....:    codes=[[0, 0, 0, 1, 1, 2, 2, 3, 3, 3], [0, 1, 2, 0, 1, 1, 2, 0, 1, 2]],
   .....:    names=["foo", "bar"],
   .....: )
   .....: 

In [487]: df_mi = pd.DataFrame(np.random.randn(10, 3), index=index, columns=["A", "B", "C"])

In [488]: df_mi
Out[488]: 
                  A         B         C
foo bar                                
foo one   -1.303456 -0.642994 -0.649456
    two    1.012694  0.414147  1.950460
    three  1.094544 -0.802899 -0.583343
bar one    0.410395  0.618321  0.560398
    two    1.434027 -0.033270  0.343197
baz two   -1.646063 -0.695847 -0.429156
    three -0.244688 -1.428229 -0.138691
qux one    1.866184 -1.446617  0.036660
    two   -1.660522  0.929553 -1.298649
    three  3.565769  0.682402  1.041927

In [489]: store.append("df_mi", df_mi)

In [490]: store.select("df_mi")
Out[490]: 
                  A         B         C
foo bar                                
foo one   -1.303456 -0.642994 -0.649456
    two    1.012694  0.414147  1.950460
    three  1.094544 -0.802899 -0.583343
bar one    0.410395  0.618321  0.560398
    two    1.434027 -0.033270  0.343197
baz two   -1.646063 -0.695847 -0.429156
    three -0.244688 -1.428229 -0.138691
qux one    1.866184 -1.446617  0.036660
    two   -1.660522  0.929553 -1.298649
    three  3.565769  0.682402  1.041927

# the levels are automatically included as data columns
In [491]: store.select("df_mi", "foo=bar")
Out[491]: 
                A         B         C
foo bar                              
bar one  0.410395  0.618321  0.560398
    two  1.434027 -0.033270  0.343197
```

참고

`index` 키워드는 예약되어 있어 레벨 이름으로 사용할 수 없습니다.

### 쿼리하기

#### 테이블 쿼리하기

`select`와 `delete` 연산에는 데이터의 일부만 선택하거나 삭제하도록 지정할 수 있는 선택적 기준이 있습니다. 이를 통해 매우 큰 디스크상의 테이블을 두고 데이터의 일부만 가져올 수 있습니다.

쿼리는 내부적으로 `Term` 클래스를 사용해 불리언 표현식으로 지정합니다.

- `index`와 `columns`는 `DataFrames`에서 지원되는 인덱서입니다.
- `data_columns`를 지정하면 추가 인덱서로 사용할 수 있습니다.
- MultiIndex의 레벨 이름. 제공하지 않으면 기본 이름은 `level_0`, `level_1`, …입니다.

유효한 비교 연산자는 다음과 같습니다.

`=, ==, !=, >, >=, <, <=`

유효한 불리언 표현식은 다음으로 결합합니다.

- `|` : 또는(or)
- `&` : 그리고(and)
- `(`와 `)` : 그룹화용

이 규칙들은 pandas에서 인덱싱에 불리언 표현식을 사용하는 방법과 비슷합니다.

참고

- `=`는 비교 연산자 `==`로 자동 확장됩니다
- `~`는 not 연산자이지만 매우 제한된 상황에서만 사용할 수 있습니다
- 표현식의 리스트/튜플을 전달하면 `&`로 결합됩니다

다음은 유효한 표현식입니다.

- `'index >= date'`
- `"columns = ['A', 'D']"`
- `"columns in ['A', 'D']"`
- `'columns = A'`
- `'columns == A'`
- `"~(columns = ['A', 'B'])"`
- `'index > df.index[3] & string = "bar"'`
- `'(index > df.index[3] & index <= df.index[6]) | string = "bar"'`
- `"ts >= Timestamp('2012-02-01')"`
- `"major_axis>=20130101"`

`indexers`는 하위 표현식의 왼쪽에 옵니다.

`columns`, `major_axis`, `ts`

(비교 연산자 뒤에 오는) 하위 표현식의 오른쪽은 다음 중 하나일 수 있습니다.

- 평가될 함수. 예: `Timestamp('2012-02-01')`
- 문자열. 예: `"bar"`
- 날짜와 비슷한 것. 예: `20130101` 또는 `"20130101"`
- 리스트. 예: `"['A', 'B']"`
- 로컬 네임스페이스에 정의된 변수. 예: `date`

참고

문자열을 쿼리 표현식에 보간해 쿼리에 전달하는 것은 권장하지 않습니다. 원하는 문자열을 변수에 할당하고 그 변수를 표현식에 사용하면 됩니다. 예를 들어 다음과 같이 하세요

```python
string = "HolyMoly'"
store.select("df", "index == string")
```

다음과 같이 하지 마세요

```python
string = "HolyMoly'"
store.select('df', f'index == {string}')
```

후자는 동작하지 **않으며** `SyntaxError`가 발생합니다. `string` 변수에 작은따옴표 다음에 큰따옴표가 있다는 점에 유의하세요.

*반드시* 보간해야 한다면 `'%r'` 형식 지정자를 사용하세요

```python
store.select("df", "index == %r" % string)
```

그러면 `string`에 따옴표가 붙습니다.

몇 가지 예는 다음과 같습니다.

```ipython
In [492]: dfq = pd.DataFrame(
   .....:     np.random.randn(10, 4),
   .....:     columns=list("ABCD"),
   .....:     index=pd.date_range("20130101", periods=10),
   .....: )
   .....: 

In [493]: store.append("dfq", dfq, format="table", data_columns=True)
```

인라인 함수 평가와 함께 불리언 표현식을 사용합니다.

```ipython
In [494]: store.select("dfq", "index>pd.Timestamp('20130104') & columns=['A', 'B']")
Out[494]: 
                   A         B
2013-01-05 -0.830545 -0.457071
2013-01-06  0.431186  1.049421
2013-01-07  0.617509 -0.811230
2013-01-08  0.947422 -0.671233
2013-01-09 -0.183798 -1.211230
2013-01-10  0.361428  0.887304
```

인라인 열 참조를 사용합니다.

```ipython
In [495]: store.select("dfq", where="A>0 or C>0")
Out[495]: 
                   A         B         C         D
2013-01-02  0.658179  0.362814 -0.917897  0.010165
2013-01-03  0.905122  1.848731 -1.184241  0.932053
2013-01-05 -0.830545 -0.457071  1.565581  1.148032
2013-01-06  0.431186  1.049421  0.383309  0.595013
2013-01-07  0.617509 -0.811230 -2.088563 -1.393500
2013-01-08  0.947422 -0.671233 -0.847097 -1.187785
2013-01-10  0.361428  0.887304  0.266457 -0.399641
```

`columns` 키워드를 제공하면 반환할 열의 리스트를 선택할 수 있으며, 이는 `'columns=list_of_columns_to_filter'`를 전달하는 것과 같습니다.

```ipython
In [496]: store.select("df", "columns=['A', 'B']")
Out[496]: 
                   A         B
2000-01-01  0.858644 -0.851236
2000-01-02 -0.080372 -1.268121
2000-01-03  0.816983  1.965656
2000-01-04  0.712795 -0.062433
2000-01-05 -0.298721 -1.988045
2000-01-06  1.103675  1.382242
2000-01-07 -0.729161 -0.142928
2000-01-08 -1.005977  0.465222
```

참고

`PyTables` `table` 저장소는 행 지향이므로 `columns`를 전달해도 디스크에서 행 전체 너비를 읽는 것을 피할 수 없으며, 반환되는 객체만 필터링합니다. 넓은 테이블에서 선택할 때 최대 메모리를 제한하려면 `chunksize`를 전달하고 청크를 이어 붙이세요.

```python
pd.concat(store.select("df", columns=["A", "B"], chunksize=50000))
```

`start`와 `stop` 매개변수를 지정하면 전체 검색 공간을 제한할 수 있습니다. 이들은 테이블의 전체 행 수를 기준으로 합니다.

참고

`start`와 `stop`은 `where` 필터의 뒤가 아니라 **앞에** 테이블에 적용됩니다. `select(..., where="A > 0", stop=1)`은 테이블에서 첫 번째 행만 읽은 *다음* 그 행에 `where`를 적용하므로, 첫 번째 행이 일치하지 않으면 빈 결과를 반환합니다. 이는 SQL 관용구 `SELECT * FROM df WHERE A > 0 LIMIT 1`과 다릅니다.

참고

쿼리 표현식에 알 수 없는 변수 참조가 있으면 `select`는 `ValueError`를 발생시킵니다. 보통 이는 data_column이 **아닌** 열로 선택하려 한다는 뜻입니다.

쿼리 표현식이 유효하지 않으면 `select`는 `SyntaxError`를 발생시킵니다.

#### timedelta64[ns] 쿼리하기

`timedelta64[ns]` 타입을 사용해 저장하고 쿼리할 수 있습니다. 항은 `<float>(<unit>)` 형식으로 지정할 수 있으며, float은 부호가 있을 수 있고(소수도 가능) unit은 timedelta에 대해 `D,s,ms,us,ns`일 수 있습니다. 예는 다음과 같습니다.

```ipython
In [497]: from datetime import timedelta

In [498]: dftd = pd.DataFrame(
   .....:     {
   .....:         "A": pd.Timestamp("20130101"),
   .....:         "B": [
   .....:             pd.Timestamp("20130101") + timedelta(days=i, seconds=10)
   .....:             for i in range(10)
   .....:         ],
   .....:     }
   .....: )
   .....: 

In [499]: dftd["C"] = dftd["A"] - dftd["B"]

In [500]: dftd
Out[500]: 
           A                   B                  C
0 2013-01-01 2013-01-01 00:00:10  -1 days +23:59:50
1 2013-01-01 2013-01-02 00:00:10  -2 days +23:59:50
2 2013-01-01 2013-01-03 00:00:10  -3 days +23:59:50
3 2013-01-01 2013-01-04 00:00:10  -4 days +23:59:50
4 2013-01-01 2013-01-05 00:00:10  -5 days +23:59:50
5 2013-01-01 2013-01-06 00:00:10  -6 days +23:59:50
6 2013-01-01 2013-01-07 00:00:10  -7 days +23:59:50
7 2013-01-01 2013-01-08 00:00:10  -8 days +23:59:50
8 2013-01-01 2013-01-09 00:00:10  -9 days +23:59:50
9 2013-01-01 2013-01-10 00:00:10 -10 days +23:59:50

In [501]: store.append("dftd", dftd, data_columns=True)

In [502]: store.select("dftd", "C<'-3.5D'")
Out[502]: 
           A                   B                  C
4 2013-01-01 2013-01-05 00:00:10  -5 days +23:59:50
5 2013-01-01 2013-01-06 00:00:10  -6 days +23:59:50
6 2013-01-01 2013-01-07 00:00:10  -7 days +23:59:50
7 2013-01-01 2013-01-08 00:00:10  -8 days +23:59:50
8 2013-01-01 2013-01-09 00:00:10  -9 days +23:59:50
9 2013-01-01 2013-01-10 00:00:10 -10 days +23:59:50
```

#### MultiIndex 쿼리하기

레벨의 이름을 사용하면 `MultiIndex`에서 선택할 수 있습니다.

```ipython
In [503]: df_mi.index.names
Out[503]: FrozenList(['foo', 'bar'])

In [504]: store.select("df_mi", "foo=baz and bar=two")
Out[504]: 
                A         B         C
foo bar                              
baz two -1.646063 -0.695847 -0.429156
```

`MultiIndex` 레벨 이름이 `None`이면, 선택하려는 `MultiIndex`의 레벨을 `n`이라 할 때 `level_n` 키워드로 레벨을 자동으로 사용할 수 있습니다.

```ipython
In [505]: index = pd.MultiIndex(
   .....:     levels=[["foo", "bar", "baz", "qux"], ["one", "two", "three"]],
   .....:     codes=[[0, 0, 0, 1, 1, 2, 2, 3, 3, 3], [0, 1, 2, 0, 1, 1, 2, 0, 1, 2]],
   .....: )
   .....: 

In [506]: df_mi_2 = pd.DataFrame(np.random.randn(10, 3), index=index, columns=["A", "B", "C"])

In [507]: df_mi_2
Out[507]: 
                  A         B         C
foo one   -0.219582  1.186860 -1.437189
    two    0.053768  1.872644 -1.469813
    three -0.564201  0.876341  0.407749
bar one   -0.232583  0.179812  0.922152
    two   -1.820952 -0.641360  2.133239
baz two   -0.941248 -0.136307 -1.271305
    three -0.099774 -0.061438 -0.845172
qux one    0.465793  0.756995 -0.541690
    two   -0.802241  0.877657 -2.553831
    three  0.094899 -2.319519  0.293601

In [508]: store.append("df_mi_2", df_mi_2)

# the levels are automatically included as data columns with keyword level_n
In [509]: store.select("df_mi_2", "level_0=foo and level_1=two")
Out[509]: 
                A         B         C
foo two  0.053768  1.872644 -1.469813
```

#### 인덱싱

데이터가 이미 테이블에 있는 상태에서(`append/put` 연산 후) `create_table_index`로 테이블의 인덱스를 만들거나 수정할 수 있습니다. 테이블 인덱스를 만드는 것을 **매우** 권장합니다. 인덱싱된 차원을 `where`로 하여 `select`를 사용할 때 쿼리 속도가 크게 빨라집니다.

참고

인덱스는 indexable과 지정한 데이터 열에 자동으로 만들어집니다. `append`에 `index=False`를 전달해 이 동작을 끌 수 있습니다.

```ipython
# we have automagically already created an index (in the first section)
In [510]: i = store.root.df.table.cols.index.index

In [511]: i.optlevel, i.kind
Out[511]: (6, 'medium')

# change an index by passing new parameters
In [512]: store.create_table_index("df", optlevel=9, kind="full")

In [513]: i = store.root.df.table.cols.index.index

In [514]: i.optlevel, i.kind
Out[514]: (9, 'full')
```

많은 양의 데이터를 저장소에 덧붙일 때는 덧붙일 때마다 인덱스를 만들지 않도록 끄고 마지막에 다시 만드는 것이 유용한 경우가 많습니다.

```ipython
In [515]: df_1 = pd.DataFrame(np.random.randn(10, 2), columns=list("AB"))

In [516]: df_2 = pd.DataFrame(np.random.randn(10, 2), columns=list("AB"))

In [517]: st = pd.HDFStore("appends.h5", mode="w")

In [518]: st.append("df", df_1, data_columns=["B"], index=False)

In [519]: st.append("df", df_2, data_columns=["B"], index=False)

In [520]: st.get_storer("df").table
Out[520]: 
/df/table (Table(np.int64(20),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": Float64Col(shape=(np.int64(1),), dflt=np.float64(0.0), pos=1),
  "B": Float64Col(shape=(), dflt=np.float64(0.0), pos=2)}
  byteorder := 'little'
  chunkshape := (np.int64(2730),)
```

그런 다음 덧붙이기가 끝나면 인덱스를 만듭니다.

```ipython
In [521]: st.create_table_index("df", columns=["B"], optlevel=9, kind="full")

In [522]: st.get_storer("df").table
Out[522]: 
/df/table (Table(np.int64(20),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": Float64Col(shape=(np.int64(1),), dflt=np.float64(0.0), pos=1),
  "B": Float64Col(shape=(), dflt=np.float64(0.0), pos=2)}
  byteorder := 'little'
  chunkshape := (np.int64(2730),)
  autoindex := True
  colindexes := {
    "B": Index(9, fullshuffle, zlib(1)).is_csi=True}

In [523]: st.close()
```

기존 저장소에 완전히 정렬된 인덱스(CSI)를 만드는 방법은 [여기](https://stackoverflow.com/questions/17893370/ptrepack-sortby-needs-full-index)를 참고하세요.

#### 데이터 열로 쿼리하기

(항상 쿼리할 수 있는 `indexable` 열 외에) 쿼리할 수 있기를 원하는 특정 열을 지정하고 인덱싱할 수 있습니다. 예를 들어 디스크에서 이 일반적인 연산을 수행하고 이 쿼리와 일치하는 프레임만 반환하고 싶다고 합시다. `data_columns = True`를 지정하면 모든 열을 강제로 `data_columns`로 만들 수 있습니다.

```ipython
In [524]: df_dc = df.copy()

In [525]: df_dc["string"] = "foo"

In [526]: df_dc.loc[df_dc.index[4:6], "string"] = np.nan

In [527]: df_dc.loc[df_dc.index[7:9], "string"] = "bar"

In [528]: df_dc["string2"] = "cool"

In [529]: df_dc.loc[df_dc.index[1:3], ["B", "C"]] = 1.0

In [530]: df_dc
Out[530]: 
                   A         B         C string string2
2000-01-01  0.858644 -0.851236  1.058006    foo    cool
2000-01-02 -0.080372  1.000000  1.000000    foo    cool
2000-01-03  0.816983  1.000000  1.000000    foo    cool
2000-01-04  0.712795 -0.062433  0.736755    foo    cool
2000-01-05 -0.298721 -1.988045  1.475308    NaN    cool
2000-01-06  1.103675  1.382242 -0.650762    NaN    cool
2000-01-07 -0.729161 -0.142928 -1.063038    foo    cool
2000-01-08 -1.005977  0.465222 -0.094517    bar    cool

# on-disk operations
In [531]: store.append("df_dc", df_dc, data_columns=["B", "C", "string", "string2"])

In [532]: store.select("df_dc", where="B > 0")
Out[532]: 
                   A         B         C string string2
2000-01-02 -0.080372  1.000000  1.000000    foo    cool
2000-01-03  0.816983  1.000000  1.000000    foo    cool
2000-01-06  1.103675  1.382242 -0.650762    NaN    cool
2000-01-08 -1.005977  0.465222 -0.094517    bar    cool

# getting creative
In [533]: store.select("df_dc", "B > 0 & C > 0 & string == foo")
Out[533]: 
                   A    B    C string string2
2000-01-02 -0.080372  1.0  1.0    foo    cool
2000-01-03  0.816983  1.0  1.0    foo    cool

# this is in-memory version of this type of selection
In [534]: df_dc[(df_dc.B > 0) & (df_dc.C > 0) & (df_dc.string == "foo")]
Out[534]: 
                   A    B    C string string2
2000-01-02 -0.080372  1.0  1.0    foo    cool
2000-01-03  0.816983  1.0  1.0    foo    cool

# we have automagically created this index and the B/C/string/string2
# columns are stored separately as ``PyTables`` columns
In [535]: store.root.df_dc.table
Out[535]: 
/df_dc/table (Table(np.int64(8),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": Float64Col(shape=(np.int64(1),), dflt=np.float64(0.0), pos=1),
  "B": Float64Col(shape=(), dflt=np.float64(0.0), pos=2),
  "C": Float64Col(shape=(), dflt=np.float64(0.0), pos=3),
  "string": StringCol(itemsize=3, shape=(), dflt=np.bytes_(b''), pos=4),
  "string2": StringCol(itemsize=4, shape=(), dflt=np.bytes_(b''), pos=5)}
  byteorder := 'little'
  chunkshape := (np.int64(1680),)
  autoindex := True
  colindexes := {
    "index": Index(6, mediumshuffle, zlib(1)).is_csi=False,
    "B": Index(6, mediumshuffle, zlib(1)).is_csi=False,
    "C": Index(6, mediumshuffle, zlib(1)).is_csi=False,
    "string": Index(6, mediumshuffle, zlib(1)).is_csi=False,
    "string2": Index(6, mediumshuffle, zlib(1)).is_csi=False}
```

많은 열을 `data columns`로 만들면 성능이 어느 정도 저하되므로 이를 지정하는 것은 사용자의 몫입니다. 또한 첫 번째 append/put 연산 후에는 데이터 열(과 indexable)을 변경할 수 없습니다(물론 데이터를 읽어 들여 새 테이블을 만들면 됩니다!).

#### 이터레이터

`select`와 `select_as_multiple`에 `iterator=True`나 `chunksize=number_in_a_chunk`를 전달하면 결과에 대한 이터레이터를 반환할 수 있습니다. 기본값은 청크 하나에 50,000개 행을 반환하는 것입니다.

```ipython
In [536]: for df in store.select("df", chunksize=3):
   .....:     print(df)
   .....: 
                   A         B         C
2000-01-01  0.858644 -0.851236  1.058006
2000-01-02 -0.080372 -1.268121  1.561967
2000-01-03  0.816983  1.965656 -1.169408
                   A         B         C
2000-01-04  0.712795 -0.062433  0.736755
2000-01-05 -0.298721 -1.988045  1.475308
2000-01-06  1.103675  1.382242 -0.650762
                   A         B         C
2000-01-07 -0.729161 -0.142928 -1.063038
2000-01-08 -1.005977  0.465222 -0.094517
```

참고

`read_hdf`와 함께 이터레이터를 사용할 수도 있습니다. 이 경우 저장소를 열고 반복이 끝나면 자동으로 닫습니다.

```python
for df in pd.read_hdf("store.h5", "df", chunksize=3):
    print(df)
```

chunksize 키워드는 **원본** 행에 적용된다는 점에 유의하세요. 따라서 쿼리를 수행하면 chunksize가 테이블의 전체 행을 나누고 쿼리가 적용되어, 크기가 서로 다를 수 있는 청크에 대한 이터레이터가 반환됩니다.

다음은 쿼리를 생성하고 이를 사용해 같은 크기의 반환 청크를 만드는 방법입니다.

```ipython
In [537]: dfeq = pd.DataFrame({"number": np.arange(1, 11)})

In [538]: dfeq
Out[538]: 
   number
0       1
1       2
2       3
3       4
4       5
5       6
6       7
7       8
8       9
9      10

In [539]: store.append("dfeq", dfeq, data_columns=["number"])

In [540]: def chunks(l, n):
   .....:     return [l[i: i + n] for i in range(0, len(l), n)]
   .....: 

In [541]: evens = [2, 4, 6, 8, 10]

In [542]: coordinates = store.select_as_coordinates("dfeq", "number=evens")

In [543]: for c in chunks(coordinates, 2):
   .....:     print(store.select("dfeq", where=c))
   .....: 
   number
1       2
3       4
   number
5       6
7       8
   number
9      10
```

#### 고급 쿼리

##### 단일 열 선택하기

단일 indexable 또는 데이터 열을 가져오려면 `select_column` 메서드를 사용하세요. 예를 들어 이를 통해 인덱스를 매우 빠르게 얻을 수 있습니다. 이 메서드는 행 번호로 인덱싱된 결과의 `Series`를 반환합니다. 현재 `where` 선택자는 받지 않습니다.

```ipython
In [544]: store.select_column("df_dc", "index")
Out[544]: 
0   2000-01-01
1   2000-01-02
2   2000-01-03
3   2000-01-04
4   2000-01-05
5   2000-01-06
6   2000-01-07
7   2000-01-08
Name: index, dtype: datetime64[us]

In [545]: store.select_column("df_dc", "string")
Out[545]: 
0    foo
1    foo
2    foo
3    foo
4    NaN
5    NaN
6    foo
7    bar
Name: string, dtype: str
```

##### 좌표 선택하기

때로는 쿼리의 좌표(즉 인덱스 위치)를 얻고 싶을 수 있습니다. 이는 결과 위치의 `Index`를 반환합니다. 이 좌표는 이후의 `where` 연산에도 전달할 수 있습니다.

```ipython
In [546]: df_coord = pd.DataFrame(
   .....:     np.random.randn(1000, 2), index=pd.date_range("20000101", periods=1000)
   .....: )
   .....: 

In [547]: store.append("df_coord", df_coord)

In [548]: c = store.select_as_coordinates("df_coord", "index > 20020101")

In [549]: c
Out[549]: 
Index([732, 733, 734, 735, 736, 737, 738, 739, 740, 741,
       ...
       990, 991, 992, 993, 994, 995, 996, 997, 998, 999],
      dtype='int64', length=268)

In [550]: store.select("df_coord", where=c)
Out[550]: 
                   0         1
2002-01-02  0.007717  1.168386
2002-01-03  0.759328 -0.638934
2002-01-04 -1.154018 -0.324071
2002-01-05 -0.804551 -1.280593
2002-01-06 -0.047208  1.260503
...              ...       ...
2002-09-22 -1.139583  0.344316
2002-09-23 -0.760643 -1.306704
2002-09-24  0.059018  1.775482
2002-09-25  1.242255 -0.055457
2002-09-26  0.410317  2.194489

[268 rows x 2 columns]
```

##### where 마스크를 사용해 선택하기

때로는 쿼리에 선택할 행의 리스트를 만드는 과정이 포함될 수 있습니다. 보통 이 `mask`는 인덱싱 연산에서 나온 `index`입니다. 이 예제는 datetimeindex에서 월이 5인 것을 선택합니다.

```ipython
In [551]: df_mask = pd.DataFrame(
   .....:     np.random.randn(1000, 2), index=pd.date_range("20000101", periods=1000)
   .....: )
   .....: 

In [552]: store.append("df_mask", df_mask)

In [553]: c = store.select_column("df_mask", "index")

In [554]: where = c[pd.DatetimeIndex(c).month == 5].index

In [555]: store.select("df_mask", where=where)
Out[555]: 
                   0         1
2000-05-01  1.479511  0.516433
2000-05-02 -0.334984 -1.493537
2000-05-03  0.900321  0.049695
2000-05-04  0.614266 -1.077151
2000-05-05  0.233881  0.493246
...              ...       ...
2002-05-27  0.294122  0.457407
2002-05-28 -1.102535  1.215650
2002-05-29 -0.432911  0.753606
2002-05-30 -1.105212  2.311877
2002-05-31  2.567296  2.610691

[93 rows x 2 columns]
```

##### Storer 객체

저장된 객체를 살펴보려면 `get_storer`로 가져오세요. 예컨대 객체의 행 수를 얻는 데 프로그래밍 방식으로 사용할 수 있습니다.

```ipython
In [556]: store.get_storer("df_dc").nrows
Out[556]: np.int64(8)
```

#### 여러 테이블 쿼리하기

`append_to_multiple`과 `select_as_multiple` 메서드는 한 번에 여러 테이블에 덧붙이거나 여러 테이블에서 선택할 수 있습니다. 발상은 열의 대부분 또는 전부를 인덱싱하고 쿼리를 수행하는 테이블 하나(선택자 테이블이라고 부르겠습니다)를 두는 것입니다. 나머지 테이블은 인덱스가 선택자 테이블의 인덱스와 일치하는 데이터 테이블입니다. 그러면 선택자 테이블에서 매우 빠른 쿼리를 수행하면서도 많은 데이터를 돌려받을 수 있습니다. 이 방법은 매우 넓은 테이블을 두는 것과 비슷하지만 더 효율적인 쿼리를 가능하게 합니다.

`append_to_multiple` 메서드는 테이블 이름을 그 테이블에 넣고 싶은 ‘columns’의 리스트에 대응시키는 딕셔너리 `d`에 따라 주어진 단일 DataFrame을 여러 테이블로 나눕니다. 리스트 대신 `None`을 사용하면 그 테이블에는 주어진 DataFrame의 지정되지 않은 나머지 열이 들어갑니다. `selector` 인수는 어느 테이블이 선택자 테이블(쿼리를 수행할 수 있는 테이블)인지 정의합니다. `dropna` 인수는 테이블이 동기화되도록 입력 `DataFrame`에서 행을 삭제합니다. 즉 쓰는 테이블 중 하나의 행이 전부 `np.nan`이면 그 행은 모든 테이블에서 삭제됩니다.

`dropna`가 False이면 **테이블을 동기화할 책임은 사용자에게 있습니다**. 전부 `np.Nan`인 행은 HDFStore에 쓰이지 않는다는 점을 기억하세요. 따라서 `dropna=False`로 호출하면 일부 테이블의 행이 다른 테이블보다 많을 수 있고, 그 결과 `select_as_multiple`이 동작하지 않거나 예상치 못한 결과를 반환할 수 있습니다.

```ipython
In [557]: df_mt = pd.DataFrame(
   .....:     np.random.randn(8, 6),
   .....:     index=pd.date_range("1/1/2000", periods=8),
   .....:     columns=["A", "B", "C", "D", "E", "F"],
   .....: )
   .....: 

In [558]: df_mt["foo"] = "bar"

In [559]: df_mt.loc[df_mt.index[1], ("A", "B")] = np.nan

# you can also create the tables individually
In [560]: store.append_to_multiple(
   .....:     {"df1_mt": ["A", "B"], "df2_mt": None}, df_mt, selector="df1_mt"
   .....: )
   .....: 

In [561]: store
Out[561]: 
<class 'pandas.HDFStore'>
File path: store.h5

# individual tables were created
In [562]: store.select("df1_mt")
Out[562]: 
                   A         B
2000-01-01  0.162291 -0.430489
2000-01-02       NaN       NaN
2000-01-03  0.429207 -1.099274
2000-01-04  1.869081 -1.466039
2000-01-05  0.092130 -1.726280
2000-01-06  0.266901 -0.036854
2000-01-07 -0.517871 -0.990317
2000-01-08 -0.231342  0.557402

In [563]: store.select("df2_mt")
Out[563]: 
                   C         D         E         F  foo
2000-01-01 -2.502042  0.668149  0.460708  1.834518  bar
2000-01-02  0.130441 -0.608465  0.439872  0.506364  bar
2000-01-03 -1.069546  1.236277  0.116634 -1.772519  bar
2000-01-04  0.137462  0.313939  0.748471 -0.943009  bar
2000-01-05  0.836517  2.049798  0.562167  0.189952  bar
2000-01-06  1.112750 -0.151596  1.503311  0.939470  bar
2000-01-07 -0.294348  0.335844 -0.794159  1.495614  bar
2000-01-08  0.860312 -0.538674 -0.541986 -1.759606  bar

# as a multiple
In [564]: store.select_as_multiple(
   .....:     ["df1_mt", "df2_mt"],
   .....:     where=["A>0", "B>0"],
   .....:     selector="df1_mt",
   .....: )
   .....: 
Out[564]: 
Empty DataFrame
Columns: [A, B, C, D, E, F, foo]
Index: []
```

### 테이블에서 삭제하기

`where`를 지정해 테이블에서 선택적으로 삭제할 수 있습니다. 행을 삭제할 때는 `PyTables`가 행을 지운 다음 뒤따르는 데이터를 **옮기는** 방식으로 행을 삭제한다는 점을 이해하는 것이 중요합니다. 따라서 데이터의 방향에 따라 삭제는 비용이 매우 큰 연산이 될 수 있습니다. 최적의 성능을 얻으려면 삭제하는 차원이 `indexables`의 첫 번째가 되도록 하는 것이 좋습니다.

데이터는 (디스크에서) `indexables` 순서로 정렬됩니다. 간단한 사용 사례는 다음과 같습니다. `major_axis`에 날짜가 있고 `minor_axis`에 id가 있는 패널 타입의 데이터를 저장한다고 합시다. 그러면 데이터는 다음과 같이 교차 배치됩니다.

- **date_1**
    - id_1
    - id_2
    - .
    - id_n
- **date_2**
    - id_1
    - .
    - id_n

`major_axis`에 대한 삭제 연산은 청크 하나를 제거한 뒤 뒤따르는 데이터를 옮기므로 상당히 빠르다는 점이 분명합니다. 반면 `minor_axis`에 대한 삭제 연산은 비용이 매우 큽니다. 이 경우에는 제외할 데이터를 뺀 나머지를 모두 선택하는 `where`를 사용해 테이블을 다시 쓰는 것이 거의 확실히 더 빠릅니다.

경고

HDF5는 h5 파일의 **공간을 자동으로 회수하지 않는다는 점**에 유의하세요. 따라서 삭제(또는 노드 제거)와 추가를 반복하면 **파일 크기가 커지는 경향이 있습니다**.

파일을 *다시 압축하고 정리하려면* [ptrepack](#io-hdf5-ptrepack)을 사용하세요.

### 참고 및 주의 사항

#### 압축

`PyTables`에서는 저장된 데이터를 압축할 수 있습니다. 이는 테이블뿐 아니라 모든 종류의 저장소에 적용됩니다. 압축은 `complevel`과 `complib` 두 매개변수로 제어합니다.

- `complevel`은 데이터를 압축할지, 얼마나 강하게 압축할지를 지정합니다. `complevel=0`과 `complevel=None`은 압축을 끄고 `0<complevel<10`은 압축을 켭니다.
- `complib`은 사용할 압축 라이브러리를 지정합니다. 아무것도 지정하지 않으면 기본 라이브러리 `zlib`을 사용합니다. `complib`은 `complevel`이 `0`보다 크게 설정된 경우에만 효과가 있다는 점에 유의하세요. `complib`만 전달하면 데이터를 압축하지 않고 쓰며 `UserWarning`이 발생합니다. 압축 라이브러리는 보통 좋은 압축률이나 속도 중 하나에 최적화되어 있으며 결과는 데이터의 종류에 따라 다릅니다. 어떤 종류의 압축을 선택할지는 구체적인 요구와 데이터에 달려 있습니다. 지원되는 압축 라이브러리의 목록은 다음과 같습니다.

  - [zlib](https://zlib.net/): 기본 압축 라이브러리. 압축의 고전으로, 압축률은 좋지만 다소 느립니다.
  - [lzo](https://www.oberhumer.com/opensource/lzo/): 압축과 압축 해제가 빠릅니다.
  - [bzip2](https://sourceware.org/bzip2/): 압축률이 좋습니다.
  - [blosc](https://www.blosc.org/): 압축과 압축 해제가 빠릅니다.

    다른 blosc 압축기도 지원합니다.

    - [blosc:blosclz](https://www.blosc.org/) `blosc`의 기본 압축기입니다
    - [blosc:lz4](https://fastcompression.blogspot.com/p/lz4.html): 작고 매우 인기 있으며 빠른 압축기.
    - [blosc:lz4hc](https://fastcompression.blogspot.com/p/lz4.html): LZ4를 조정한 버전으로, 속도를 희생해 더 나은 압축률을 냅니다.
    - [blosc:snappy](https://google.github.io/snappy/): 여러 곳에서 사용되는 인기 있는 압축기.
    - [blosc:zlib](https://zlib.net/): 고전. 앞의 것들보다 다소 느리지만 더 나은 압축률을 달성합니다.
    - [blosc:zstd](https://facebook.github.io/zstd/): 매우 균형이 잘 잡힌 코덱. 위의 다른 것들 중 가장 좋은 압축률을 제공하며 속도도 꽤 빠릅니다.

  `complib`을 나열된 라이브러리가 아닌 것으로 정의하면 `ValueError` 예외가 발생합니다.

참고

`complib` 옵션으로 지정한 라이브러리가 플랫폼에 없으면 압축은 별다른 알림 없이 `zlib`을 기본으로 사용합니다.

파일 안의 모든 객체에 압축을 사용합니다.

```python
store_compressed = pd.HDFStore(
    "store_compressed.h5", complevel=9, complib="blosc:blosclz"
)
```

또는 압축이 켜져 있지 않은 저장소에서 즉석 압축을 사용합니다(테이블에만 적용됨).

```python
store.append("df", df, complib="zlib", complevel=5)
```

#### ptrepack

`PyTables`는 처음부터 압축을 켜는 것보다 테이블을 쓴 뒤에 압축할 때 더 나은 쓰기 성능을 제공합니다. 함께 제공되는 `PyTables` 유틸리티 `ptrepack`을 사용할 수 있습니다. 또한 `ptrepack`은 나중에 압축 수준을 바꿀 수도 있습니다.

```console
ptrepack --chunkshape=auto --propindexes --complevel=9 --complib=blosc in.h5 out.h5
```

나아가 `ptrepack in.h5 out.h5`는 이전에 삭제한 공간을 다시 사용할 수 있도록 파일을 *다시 압축합니다*. 또는 단순히 파일을 제거하고 다시 쓰거나 `copy` 메서드를 사용할 수 있습니다.

#### 주의 사항

경고

`HDFStore`는 **쓰기에 대해 스레드 안전하지 않습니다**. 내부의 `PyTables`는 (스레딩이나 프로세스를 통한) 동시 읽기만 지원합니다. 읽기와 쓰기를 *동시에* 해야 한다면 단일 프로세스의 단일 스레드에서 이 연산들을 직렬화해야 합니다. 그렇지 않으면 데이터가 손상됩니다. 자세한 내용은 ([GH 2397](https://github.com/pandas-dev/pandas/issues/2397))을 참고하세요.

- 여러 프로세스 사이의 쓰기 접근을 관리하는 데 락을 사용한다면, 쓰기 락을 해제하기 전에 [`fsync()`](../../python/library/os.md#os.fsync "(in Python v3.15)")를 사용하는 것이 좋을 수 있습니다. 편의를 위해 `store.flush(fsync=True)`를 사용하면 이를 대신 해 줍니다.
- `table`을 한 번 만들면 열(DataFrame)은 고정되며, 정확히 같은 열만 덧붙일 수 있습니다
- 시간대(예: `zoneinfo.ZoneInfo('US/Eastern')`)가 시간대 버전 사이에서 반드시 같지는 않다는 점에 유의하세요. 따라서 한 버전의 시간대 라이브러리를 사용해 HDFStore에서 데이터를 특정 시간대로 현지화하고 그 데이터를 다른 버전으로 갱신하면, 이 시간대들이 같다고 간주되지 않으므로 데이터가 UTC로 변환됩니다. 같은 버전의 시간대 라이브러리를 사용하거나, 갱신된 시간대 정의와 함께 `tz_convert`를 사용하세요.

경고

열 이름을 어트리뷰트 선택자로 사용할 수 없으면 `PyTables`가 `NaturalNameWarning`을 표시합니다. *자연스러운* 식별자는 글자, 숫자, 밑줄만 포함하며 숫자로 시작할 수 없습니다. 다른 식별자는 `where` 절에서 사용할 수 없으며 일반적으로 좋지 않습니다.

### 데이터 타입

`HDFStore`는 object dtype을 `PyTables`의 내부 dtype에 대응시킵니다. 이는 다음 타입들이 동작하는 것으로 알려져 있다는 뜻입니다.

| 타입 | 결측값을 나타내는 것 |
| --- | --- |
| 부동소수점 : `float64, float32, float16` | `np.nan` |
| 정수 : `int64, int32, int8, uint64,uint32, uint8` |  |
| boolean |  |
| `datetime64[ns]` | `NaT` |
| `timedelta64[ns]` | `NaT` |
| 범주형 : 아래 섹션 참고 |  |
| object : `strings` | `np.nan` |

`unicode` 열은 지원되지 않으며 **실패합니다**.

여러 확장 dtype은 DataFrame 열이나 Series 값으로 지원되지 않으며 쓸 때 [`NotImplementedError`](../../python/builtins/exceptions.md#NotImplementedError "(in Python v3.15)")가 발생합니다. 특히 [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html#pandas.IntervalDtype "(pandasref에서)"), [`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)"), 널 허용 정수/부동소수점/불리언 dtype(`Int8`, `Float64`, `boolean`, …)은 저장할 수 없습니다. 쓰기 전에 이러한 열을 NumPy dtype으로 변환하세요(예: `df["col"] = df["col"].astype("float64")`). 이 dtype들을 행 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")로 사용할 때도 같은 제한이 적용됩니다. 인덱스가 이 dtype 중 하나인 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")도 마찬가지로 쓸 수 없습니다.

#### 범주형 데이터

`category` dtype이 있는 데이터를 `HDFStore`에 쓸 수 있습니다. 쿼리는 object 배열인 것처럼 똑같이 동작합니다. 다만 순서 비교 `<`, `<=`, `>`, `>=`를 하려면 열을 `ordered=True`로 썼어야 하며, 값이 아니라 범주 순서로 비교합니다. 그러나 `category` dtype 데이터는 더 효율적인 방식으로 저장됩니다.

```ipython
In [565]: dfcat = pd.DataFrame(
   .....:     {"A": pd.Series(list("aabbcdba")).astype("category"), "B": np.random.randn(8)}
   .....: )
   .....: 

In [566]: dfcat
Out[566]: 
   A         B
0  a -1.520478
1  a -1.069391
2  b -0.551981
3  b  0.452407
4  c  0.409257
5  d  0.301911
6  b -0.640843
7  a -2.253022

In [567]: dfcat.dtypes
Out[567]: 
A    category
B     float64
dtype: object

In [568]: cstore = pd.HDFStore("cats.h5", mode="w")

In [569]: cstore.append("dfcat", dfcat, format="table", data_columns=["A"])

In [570]: result = cstore.select("dfcat", where="A in ['b', 'c']")

In [571]: result
Out[571]: 
   A         B
2  b -0.551981
3  b  0.452407
4  c  0.409257
6  b -0.640843

In [572]: result.dtypes
Out[572]: 
A    category
B     float64
dtype: object
```

#### 문자열 열

**min_itemsize**

`HDFStore`의 내부 구현은 문자열 열에 고정 열 너비(itemsize)를 사용합니다. 문자열 열의 itemsize는 **첫 번째 append에서** `HDFStore`에 전달된 (그 열의) 데이터 길이의 최댓값으로 계산됩니다. 이후의 append에서 열이 담을 수 있는 것보다 **큰** 문자열이 들어오면 예외가 발생합니다(그렇지 않으면 이 열이 조용히 잘려 정보가 손실될 수 있습니다). 앞으로는 이를 완화해 사용자가 지정한 잘라 내기를 허용할 수도 있습니다.

특정 문자열 열의 최소 길이를 미리 지정하려면 테이블을 처음 만들 때 `min_itemsize`를 전달하세요. `min_itemsize`는 정수이거나, 열 이름을 정수에 대응시키는 딕셔너리일 수 있습니다. `values`를 키로 전달하면 모든 *indexables*나 *data_columns*가 이 min_itemsize를 갖게 됩니다.

`min_itemsize` 딕셔너리를 전달하면 전달한 모든 열이 자동으로 *data_columns*로 만들어집니다.

참고

`data_columns`를 전달하지 않으면 `min_itemsize`는 전달한 문자열 길이의 최댓값이 됩니다

```ipython
In [573]: dfs = pd.DataFrame({"A": "foo", "B": "bar"}, index=list(range(5)))

In [574]: dfs
Out[574]: 
     A    B
0  foo  bar
1  foo  bar
2  foo  bar
3  foo  bar
4  foo  bar

# A and B have a size of 30
In [575]: store.append("dfs", dfs, min_itemsize=30)

In [576]: store.get_storer("dfs").table
Out[576]: 
/dfs/table (Table(np.int64(5),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": StringCol(itemsize=30, shape=(np.int64(1),), dflt=np.bytes_(b''), pos=1),
  "values_block_1": StringCol(itemsize=30, shape=(np.int64(1),), dflt=np.bytes_(b''), pos=2)}
  byteorder := 'little'
  chunkshape := (np.int64(963),)
  autoindex := True
  colindexes := {
    "index": Index(6, mediumshuffle, zlib(1)).is_csi=False}

# A is created as a data_column with a size of 30
# B is size is calculated
In [577]: store.append("dfs2", dfs, min_itemsize={"A": 30})

In [578]: store.get_storer("dfs2").table
Out[578]: 
/dfs2/table (Table(np.int64(5),)) np.str_('')
  description := {
  "index": Int64Col(shape=(), dflt=np.int64(0), pos=0),
  "values_block_0": StringCol(itemsize=3, shape=(np.int64(1),), dflt=np.bytes_(b''), pos=1),
  "A": StringCol(itemsize=30, shape=(), dflt=np.bytes_(b''), pos=2)}
  byteorder := 'little'
  chunkshape := (np.int64(1598),)
  autoindex := True
  colindexes := {
    "index": Index(6, mediumshuffle, zlib(1)).is_csi=False,
    "A": Index(6, mediumshuffle, zlib(1)).is_csi=False}
```

**nan_rep**

문자열 열은 결측값을 표식 문자열로 직렬화합니다. 기본적으로 이 표식은 열의 어떤 값과도 충돌하지 않도록 선택되므로, 리터럴 `"nan"`과 실제 결측값이 모두 왕복합니다.

```ipython
In [579]: dfss = pd.DataFrame({"A": ["foo", "bar", "nan", np.nan]})

In [580]: dfss
Out[580]: 
     A
0  foo
1  bar
2  nan
3  NaN

In [581]: store.append("dfss", dfss)

In [582]: store.select("dfss")
Out[582]: 
     A
0  foo
1  bar
2  nan
3  NaN
```

디스크상의 표현을 고정하려면, 예를 들어 파일의 다른 리더가 이를 인식하도록 하려면 `nan_rep`을 전달하세요. 그러면 전달한 `nan_rep`과 같은 값은 결측값으로 다시 읽히므로, 데이터에 있을 수 없는 값을 고르세요.

```ipython
In [583]: store.append("dfss2", dfss, nan_rep="nan")

In [584]: store.select("dfss2")
Out[584]: 
     A
0  foo
1  bar
2  NaN
3  NaN
```

### 성능

- `tables` 형식은 `fixed` 저장소에 비해 쓰기 성능이 떨어집니다. 이점은 덧붙이기/삭제와 쿼리를 할 수 있다는 것입니다(매우 많은 양의 데이터도 가능). 쓰기 시간은 일반 저장소에 비해 대체로 깁니다. 쿼리 시간은 특히 인덱싱된 축에서 상당히 빠를 수 있습니다.
- `append`에 `chunksize=<int>`를 전달해 쓰기 청크 크기를 지정할 수 있습니다(기본값은 50000). 그러면 쓸 때의 메모리 사용량이 크게 줄어듭니다.
- 첫 번째 `append`에 `expectedrows=<int>`를 전달해 `PyTables`가 예상할 전체 행 수를 설정할 수 있습니다. 그러면 읽기/쓰기 성능이 최적화됩니다.
- 중복된 행을 테이블에 쓸 수 있지만 선택할 때 걸러집니다(마지막 항목이 선택되므로 테이블은 major, minor 쌍에 대해 고유합니다)
- (고유 타입으로 저장되지 않고) PyTables가 피클할 타입을 저장하려고 하면 `PerformanceWarning`이 발생합니다. 자세한 내용과 몇 가지 해결책은 [여기](https://stackoverflow.com/questions/14355151/how-to-make-pandas-hdfstore-put-operation-faster/14370190#14370190)를 참고하세요.

## Feather

Feather는 데이터프레임을 위한 바이너리 열 지향 직렬화를 제공합니다. 데이터프레임의 읽기와 쓰기를 효율적으로 하고, 데이터 분석 언어 사이의 데이터 공유를 쉽게 하도록 설계되었습니다.

Feather는 범주형과 시간대가 있는 datetime 같은 확장 dtype을 포함해 모든 pandas dtype을 지원하며 DataFrame을 충실하게 직렬화하고 역직렬화하도록 설계되었습니다.

몇 가지 주의 사항은 다음과 같습니다.

- 이 형식은 `DataFrame`의 `Index`나 `MultiIndex`를 쓰지 않으며, 기본값이 아닌 인덱스가 있으면 오류가 발생합니다. `.reset_index()`로 인덱스를 저장하거나 `.reset_index(drop=True)`로 무시할 수 있습니다.
- 중복된 열 이름과 문자열이 아닌 열 이름은 지원되지 않습니다
- object dtype 열의 실제 Python 객체는 지원되지 않습니다. 직렬화를 시도하면 도움이 되는 오류 메시지가 발생합니다.

[전체 문서](https://github.com/wesm/feather)를 참고하세요.

```ipython
In [585]: import pytz

In [586]: df = pd.DataFrame(
   .....:     {
   .....:         "a": list("abc"),
   .....:         "b": list(range(1, 4)),
   .....:         "c": np.arange(3, 6).astype("u1"),
   .....:         "d": np.arange(4.0, 7.0, dtype="float64"),
   .....:         "e": [True, False, True],
   .....:         "f": pd.Categorical(list("abc")),
   .....:         "g": pd.date_range("20130101", periods=3),
   .....:         "h": pd.date_range("20130101", periods=3, tz=pytz.timezone("US/Eastern")),
   .....:         "i": pd.date_range("20130101", periods=3, freq="ns"),
   .....:     }
   .....: )
   .....: 

In [587]: df
Out[587]: 
   a  b  ...                         h                             i
0  a  1  ... 2013-01-01 00:00:00-05:00 2013-01-01 00:00:00.000000000
1  b  2  ... 2013-01-02 00:00:00-05:00 2013-01-01 00:00:00.000000001
2  c  3  ... 2013-01-03 00:00:00-05:00 2013-01-01 00:00:00.000000002

[3 rows x 9 columns]

In [588]: df.dtypes
Out[588]: 
a                           str
b                         int64
c                         uint8
d                       float64
e                          bool
f                      category
g                datetime64[us]
h    datetime64[us, US/Eastern]
i                datetime64[ns]
dtype: object
```

feather 파일에 쓰기.

```ipython
In [589]: df.to_feather("example.feather")
```

feather 파일에서 읽기.

```ipython
In [590]: result = pd.read_feather("example.feather")

In [591]: result
Out[591]: 
   a  b  ...                         h                             i
0  a  1  ... 2013-01-01 00:00:00-05:00 2013-01-01 00:00:00.000000000
1  b  2  ... 2013-01-02 00:00:00-05:00 2013-01-01 00:00:00.000000001
2  c  3  ... 2013-01-03 00:00:00-05:00 2013-01-01 00:00:00.000000002

[3 rows x 9 columns]

# we preserve dtypes
In [592]: result.dtypes
Out[592]: 
a                           str
b                         int64
c                         uint8
d                       float64
e                          bool
f                      category
g                datetime64[us]
h    datetime64[us, US/Eastern]
i                datetime64[ns]
dtype: object
```

## Parquet

[Apache Parquet](https://parquet.apache.org/)은 데이터프레임을 위한 분할된 바이너리 열 지향 직렬화를 제공합니다. 데이터프레임의 읽기와 쓰기를 효율적으로 하고, 데이터 분석 언어 사이의 데이터 공유를 쉽게 하도록 설계되었습니다. Parquet는 좋은 읽기 성능을 유지하면서 파일 크기를 가능한 한 줄이기 위해 다양한 압축 기법을 사용할 수 있습니다.

Parquet는 시간대가 있는 datetime 같은 확장 dtype을 포함해 모든 pandas dtype을 지원하며 `DataFrame`을 충실하게 직렬화하고 역직렬화하도록 설계되었습니다.

몇 가지 주의 사항이 있습니다.

- 중복된 열 이름과 문자열이 아닌 열 이름은 지원되지 않습니다.
- DataFrame 인덱스는 기본 범위 인덱스가 아니면 별도의 열로 쓰입니다. 이 추가 열은 이를 예상하지 못하는 pandas 이외의 소비자에게 문제를 일으킬 수 있습니다. `index` 인수로 인덱스를 강제로 포함하거나 생략할 수 있습니다.
- 인덱스 레벨 이름을 지정하는 경우 문자열이어야 합니다.
- `pyarrow` 엔진에서 문자열이 아닌 타입의 범주형 dtype은 parquet로 직렬화할 수 있지만, 원래의 기본 dtype으로 역직렬화됩니다.
- `pyarrow` 엔진은 `Period`와 `Interval` dtype을 지원합니다. `fastparquet`는 이를 지원하지 않습니다.
- 지원되지 않는 타입에는 실제 Python 객체 타입이 포함됩니다. 직렬화를 시도하면 도움이 되는 오류 메시지가 발생합니다.
- `pyarrow` 엔진은 널 허용 정수와 문자열 데이터 타입 같은 확장 데이터 타입을 보존합니다(외부 확장 타입에서도 동작할 수 있으며, 이를 위해서는 확장 타입이 필요한 프로토콜을 구현해야 합니다. [확장 타입 문서](https://pandas.pydata.org/docs/development/extending.html#extending-extension-arrow "(pandasref에서)")를 참고하세요).
- `pyarrow` 엔진에서 parquet 형식 `version="1.0"`으로 쓴 `uint32` 데이터는 `int64`로 저장되므로 왕복이 유지되지 않습니다. 기본 형식 버전(`"2.4"` 이상)은 `uint32`를 보존합니다([GH 37327](https://github.com/pandas-dev/pandas/issues/37327)).

직렬화를 수행할 `engine`을 지정할 수 있습니다. `pyarrow`, `fastparquet`, `auto` 중 하나일 수 있습니다. 엔진을 지정하지 않으면 `pd.options.io.parquet.engine` 옵션을 확인합니다. 이것도 `auto`이면 `pyarrow`가 설치된 경우 이를 사용하고, 그렇지 않으면 `fastparquet`로 대체합니다.

[pyarrow](https://arrow.apache.org/docs/python/)와 [fastparquet](https://fastparquet.readthedocs.io/en/latest/)의 문서를 참고하세요.

참고

이 엔진들은 매우 비슷하며 대부분의 경우 거의 똑같은 parquet 형식 파일을 읽고 씁니다. 이 라이브러리들은 내부 의존성이 다릅니다(`fastparquet`는 `numba`를 사용하고, `pyarrow`는 C 라이브러리를 사용합니다).

```ipython
In [593]: df = pd.DataFrame(
   .....:     {
   .....:         "a": list("abc"),
   .....:         "b": list(range(1, 4)),
   .....:         "c": np.arange(3, 6).astype("u1"),
   .....:         "d": np.arange(4.0, 7.0, dtype="float64"),
   .....:         "e": [True, False, True],
   .....:         "f": pd.date_range("20130101", periods=3),
   .....:         "g": pd.date_range("20130101", periods=3, tz="US/Eastern"),
   .....:         "h": pd.Categorical(list("abc")),
   .....:         "i": pd.Categorical(list("abc"), ordered=True),
   .....:     }
   .....: )
   .....: 

In [594]: df
Out[594]: 
   a  b  c    d      e          f                         g  h  i
0  a  1  3  4.0   True 2013-01-01 2013-01-01 00:00:00-05:00  a  a
1  b  2  4  5.0  False 2013-01-02 2013-01-02 00:00:00-05:00  b  b
2  c  3  5  6.0   True 2013-01-03 2013-01-03 00:00:00-05:00  c  c

In [595]: df.dtypes
Out[595]: 
a                           str
b                         int64
c                         uint8
d                       float64
e                          bool
f                datetime64[us]
g    datetime64[us, US/Eastern]
h                      category
i                      category
dtype: object
```

parquet 파일에 쓰기.

```ipython
# specify engine="pyarrow" or engine="fastparquet" to use a specific engine
In [596]: df.to_parquet("example.parquet")
```

parquet 파일에서 읽기.

```ipython
In [597]: result = pd.read_parquet("example.parquet")

In [598]: result.dtypes
Out[598]: 
a                           str
b                         int64
c                         uint8
d                       float64
e                          bool
f                datetime64[us]
g    datetime64[us, US/Eastern]
h                      category
i                      category
dtype: object
```

`dtype_backend` 인수를 설정하면 결과 DataFrame에 사용되는 기본 dtype을 제어할 수 있습니다.

```ipython
In [599]: result = pd.read_parquet("example.parquet", dtype_backend="pyarrow")

In [600]: result.dtypes
Out[600]: 
a                                large_string[pyarrow]
b                                       int64[pyarrow]
c                                       uint8[pyarrow]
d                                      double[pyarrow]
e                                        bool[pyarrow]
f                               timestamp[us][pyarrow]
g                timestamp[us, tz=US/Eastern][pyarrow]
h    dictionary<values=string, indices=int8, ordere...
i    dictionary<values=string, indices=int8, ordere...
dtype: object
```

참고

이는 `fastparquet`에서 지원되지 않는다는 점에 유의하세요.

parquet 파일의 특정 열만 읽기.

```ipython
In [601]: result = pd.read_parquet("example.parquet", columns=["a", "b"])

In [602]: result.dtypes
Out[602]: 
a      str
b    int64
dtype: object
```

### 인덱스 처리하기

`DataFrame`을 parquet로 직렬화하면 암시적 인덱스가 출력 파일에 하나 이상의 열로 포함될 수 있습니다. 예를 들어 다음 코드는

```ipython
In [603]: df = pd.DataFrame({"a": [1, 2], "b": [3, 4]}, index=[1, 2])

In [604]: df.to_parquet("test.parquet")
```

열이 *세 개* 있는 parquet 파일을 만듭니다(`pyarrow` 엔진을 사용하면 `a`, `b`, `__index_level_0__`이고, `fastparquet` 엔진을 사용하면 `index`, `a`, `b`입니다). 이 경우 인덱스가 기본 범위 인덱스가 아니기 때문입니다. 일반적으로 인덱스는 파일에 쓰일 *수도 있고 아닐 수도 있습니다*(기본 동작을 확인하려면 [pyarrow의 preserve_index 키워드](https://arrow.apache.org/docs/python/pandas.html#handling-pandas-indexes)나 [fastparquet의 write_index 키워드](https://fastparquet.readthedocs.io/en/latest/api.html#fastparquet.write)를 참고하세요).

예상치 못한 이 추가 열은 대상 테이블에 존재하지 않으므로, Amazon Redshift 같은 일부 데이터베이스는 이 때문에 파일을 거부합니다.

쓸 때 데이터프레임의 인덱스를 생략하려면 [`to_parquet()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_parquet.html#pandas.DataFrame.to_parquet "(pandasref에서)")에 `index=False`를 전달하세요.

```ipython
In [605]: df.to_parquet("test.parquet", index=False)
```

이렇게 하면 예상한 두 열 `a`와 `b`만 있는 parquet 파일이 만들어집니다. `DataFrame`에 사용자 지정 인덱스가 있으면, 이 파일을 `DataFrame`으로 불러올 때 그 인덱스를 되찾을 수 없습니다.

`index=True`를 전달하면 내부 엔진의 기본 동작이 아니더라도 *항상* 인덱스를 씁니다.

### Parquet 파일 분할하기

Parquet는 하나 이상의 열 값에 기반한 데이터 분할을 지원합니다.

```ipython
In [606]: df = pd.DataFrame({"a": [0, 0, 1, 1], "b": [0, 1, 0, 1]})

In [607]: df.to_parquet(path="test", partition_cols=["a"], compression=None)
```

`path`는 데이터를 저장할 상위 디렉터리를 지정합니다. `partition_cols`는 데이터셋을 분할할 열 이름입니다. 열은 주어진 순서대로 분할됩니다. 분할은 분할 열의 고유한 값에 따라 결정됩니다. 위 예제는 다음과 같은 모습일 수 있는 분할된 데이터셋을 만듭니다.

```text
test
├── a=0
│   ├── 0bac803e32dc42ae83fddfd029cbdebc.parquet
│   └──  ...
└── a=1
    ├── e6ab24a4f45147b49b54a662f0c412a3.parquet
    └── ...
```

## Iceberg

버전 3.0.0에 추가.

Apache Iceberg는 대규모 분석 테이블을 위한 고성능 오픈 소스 형식입니다. Iceberg는 빅데이터에 SQL 테이블을 사용할 수 있게 하는 동시에, 서로 다른 엔진이 같은 테이블을 동시에 안전하게 다룰 수 있게 합니다.

Iceberg는 조건자 푸시다운과 열 가지치기를 지원하며, pandas 사용자는 [`read_iceberg()`](https://pandas.pydata.org/docs/reference/api/pandas.read_iceberg.html#pandas.read_iceberg "(pandasref에서)") 함수의 `row_filter`와 `selected_fields` 매개변수로 이를 사용할 수 있습니다. 이는 큰 테이블에서 메모리에 들어가는 일부를 pandas `DataFrame`으로 추출하는 데 편리합니다.

내부적으로 pandas는 [PyIceberg](https://py.iceberg.apache.org/)를 사용해 Iceberg를 쿼리합니다.

`my_catalog` 카탈로그에 정의된 Iceberg 테이블 `my_table`의 모든 데이터를 불러오는 간단한 예제입니다.

```python
df = pd.read_iceberg("my_table", catalog_name="my_catalog")
```

카탈로그는 보통 홈 디렉터리에 있는 `.pyiceberg.yaml` 파일에 정의해야 합니다. `catalog_properties` 매개변수로 카탈로그 정의의 속성을 바꿀 수 있습니다.

```python
df = pd.read_iceberg(
    "my_table",
    catalog_name="my_catalog",
    catalog_properties={"s3.secret-access-key": "my_secret"},
)
```

`catalog_name`을 제공하지 않고 `catalog_properties`에 카탈로그를 완전히 지정할 수도 있습니다.

```python
df = pd.read_iceberg(
    "my_table",
    catalog_properties={
        "uri": "http://127.0.0.1:8181",
        "s3.endpoint": "http://127.0.0.1:9000",
    },
)
```

열의 일부만으로 `DataFrame`을 만들려면 다음과 같이 합니다.

```python
df = pd.read_iceberg(
    "my_table",
    catalog_name="my_catalog",
    selected_fields=["my_column_3", "my_column_7"]
)
```

다른 열을 읽지 않으므로 함수가 더 빨리 실행됩니다. 또한 다른 열의 데이터가 `DataFrame`의 내부 메모리에 로드되지 않으므로 메모리도 절약됩니다.

행의 일부만 가져오려면 `limit` 매개변수를 사용할 수 있습니다.

```python
df = pd.read_iceberg(
    "my_table",
    catalog_name="my_catalog",
    limit=100,
)
```

이렇게 하면 테이블에 행이 적어도 이만큼 있다고 가정할 때 100개 행이 있는 `DataFrame`이 만들어집니다.

조건에 따라 행의 일부를 가져오려면 `row_filter` 매개변수를 사용할 수 있습니다.

```python
df = pd.read_iceberg(
    "my_table",
    catalog_name="my_catalog",
    row_filter="distance > 10.0",
)
```

스냅샷 ID를 `snapshot_id`의 인수로 제공해 특정 스냅샷을 읽을 수도 있습니다.

`DataFrame`을 Iceberg에 저장하려면 [`DataFrame.to_iceberg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_iceberg.html#pandas.DataFrame.to_iceberg "(pandasref에서)") 메서드를 사용할 수 있습니다.

```python
df.to_iceberg("my_table", catalog_name="my_catalog")
```

카탈로그를 지정하는 방법은 [`read_iceberg()`](https://pandas.pydata.org/docs/reference/api/pandas.read_iceberg.html#pandas.read_iceberg "(pandasref에서)")와 마찬가지로 `catalog_name`과 `catalog_properties` 매개변수를 사용하는 것입니다.

테이블의 위치는 `location` 매개변수로 지정할 수 있습니다.

```python
df.to_iceberg(
    "my_table",
    catalog_name="my_catalog",
    location="s://my-data-lake/my-iceberg-tables",
)
```

`snapshot_properties` 매개변수에 딕셔너리를 전달해 테이블 스냅샷에 속성을 추가할 수 있습니다.

Iceberg 형식에 관한 자세한 내용은 [Apache Iceberg 공식 페이지](https://iceberg.apache.org/)에서 볼 수 있습니다.

## ORC

[parquet](#io-parquet) 형식과 비슷하게 [ORC 형식](https://orc.apache.org/)은 데이터프레임을 위한 바이너리 열 지향 직렬화입니다. 데이터프레임의 읽기를 효율적으로 하도록 설계되었습니다. pandas는 ORC 형식의 리더와 라이터인 [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")와 [`to_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_orc.html#pandas.DataFrame.to_orc "(pandasref에서)")를 모두 제공합니다. 이를 위해서는 [pyarrow](https://arrow.apache.org/docs/python/) 라이브러리가 필요합니다.

경고

- pyarrow로 인해 발생하는 몇 가지 문제 때문에 conda로 pyarrow를 설치하는 것을 *적극 권장*합니다.
- [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")와 [`to_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_orc.html#pandas.DataFrame.to_orc "(pandasref에서)")는 아직 Windows에서 지원되지 않습니다. 유효한 환경은 [선택적 의존성 설치](../getting_started/install.md#install-warn-orc)에서 볼 수 있습니다.
- 지원되는 dtype은 [Arrow에서 지원되는 ORC 기능](https://arrow.apache.org/docs/cpp/orc.html#data-types)을 참고하세요.
- 현재 데이터프레임을 ORC 파일로 변환하면 datetime 열의 시간대가 보존되지 않습니다.

```ipython
In [608]: df = pd.DataFrame(
   .....:     {
   .....:         "a": list("abc"),
   .....:         "b": list(range(1, 4)),
   .....:         "c": np.arange(4.0, 7.0, dtype="float64"),
   .....:         "d": [True, False, True],
   .....:         "e": pd.date_range("20130101", periods=3),
   .....:     }
   .....: )
   .....: 

In [609]: df
Out[609]: 
   a  b    c      d          e
0  a  1  4.0   True 2013-01-01
1  b  2  5.0  False 2013-01-02
2  c  3  6.0   True 2013-01-03

In [610]: df.dtypes
Out[610]: 
a               str
b             int64
c           float64
d              bool
e    datetime64[us]
dtype: object
```

orc 파일에 쓰기.

```ipython
In [611]: df.to_orc("example_pa.orc", engine="pyarrow")
```

orc 파일에서 읽기.

```ipython
In [612]: result = pd.read_orc("example_pa.orc")

In [613]: result.dtypes
Out[613]: 
a               str
b             int64
c           float64
d              bool
e    datetime64[ns]
dtype: object
```

orc 파일의 특정 열만 읽기.

```ipython
In [614]: result = pd.read_orc(
   .....:     "example_pa.orc",
   .....:     columns=["a", "b"],
   .....: )
   .....: 

In [615]: result.dtypes
Out[615]: 
a      str
b    int64
dtype: object
```

## SQL 쿼리

`pandas.io.sql` 모듈은 데이터를 쉽게 가져오고 DB별 API에 대한 의존성을 줄이기 위한 쿼리 래퍼 모음을 제공합니다.

사용할 수 있는 경우 먼저 [Apache Arrow ADBC](https://arrow.apache.org/adbc/current/index.html) 드라이버를 선택하는 것이 좋습니다. 이 드라이버들은 최상의 성능, 널 처리, 타입 감지를 제공합니다.

> 버전 2.2.0에 추가: ADBC 드라이버에 대한 네이티브 지원을 추가했습니다

ADBC 드라이버의 전체 목록과 개발 상태는 [ADBC 드라이버 구현 상태](https://arrow.apache.org/adbc/current/driver/status.html) 문서를 참고하세요.

ADBC 드라이버를 사용할 수 없거나 기능이 빠져 있는 경우에는 데이터베이스 드라이버 라이브러리와 함께 SQLAlchemy를 설치하는 것이 좋습니다. 이러한 드라이버의 예로 PostgreSQL용 [psycopg2](https://www.psycopg.org/)와 MySQL용 [pymysql](https://github.com/PyMySQL/PyMySQL)이 있습니다. [SQLite](https://docs.python.org/3/library/sqlite3.html)의 드라이버는 Python 표준 라이브러리에 기본으로 포함되어 있습니다. 각 SQL 방언에서 지원되는 드라이버의 개요는 [SQLAlchemy 문서](https://docs.sqlalchemy.org/en/latest/dialects/index.html)에서 볼 수 있습니다.

SQLAlchemy가 설치되어 있지 않으면 SQLAlchemy 엔진, 연결, URI 문자열 대신 [`sqlite3.Connection`](../../python/library/sqlite3.md#sqlite3.Connection "(in Python v3.15)")을 사용할 수 있습니다.

몇 가지 고급 전략은 [쿡북 예제](cookbook.md#cookbook-sql)도 참고하세요.

핵심 함수는 다음과 같습니다.

|  |  |
| --- | --- |
| [`read_sql_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")(table_name, con[, schema, ...]) | SQL 데이터베이스 테이블을 DataFrame으로 읽습니다. |
| [`read_sql_query`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html#pandas.read_sql_query "(pandasref에서)")(sql, con[, index_col, ...]) | SQL 쿼리를 DataFrame으로 읽습니다. |
| [`read_sql`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html#pandas.read_sql "(pandasref에서)")(sql, con[, index_col, ...]) | SQL 쿼리나 데이터베이스 테이블을 DataFrame으로 읽습니다. |
| [`DataFrame.to_sql`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")(name, con, *[, schema, ...]) | DataFrame에 저장된 레코드를 SQL 데이터베이스에 씁니다. |

참고

[`read_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html#pandas.read_sql "(pandasref에서)") 함수는 [`read_sql_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")과 [`read_sql_query()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html#pandas.read_sql_query "(pandasref에서)")를 감싼 편의 래퍼이며(하위 호환성을 위한 것이기도 함), 제공된 입력(데이터베이스 테이블 이름 또는 sql 쿼리)에 따라 특정 함수에 위임합니다. 테이블 이름에 특수 문자가 있어도 따옴표로 묶을 필요가 없습니다.

다음 예제에서는 [SQlite](https://www.sqlite.org/index.html) SQL 데이터베이스 엔진을 사용합니다. 데이터가 “메모리”에 저장되는 임시 SQLite 데이터베이스를 사용할 수 있습니다.

ADBC 드라이버로 연결하려면 패키지 관리자로 `adbc_driver_sqlite`를 설치해야 합니다. 설치한 뒤에는 ADBC 드라이버가 제공하는 DBAPI 인터페이스로 데이터베이스에 연결할 수 있습니다.

```python
import adbc_driver_sqlite.dbapi as sqlite_dbapi

# Create the connection
with sqlite_dbapi.connect("sqlite:///:memory:") as conn:
     df = pd.read_sql_table("data", conn)
```

SQLAlchemy로 연결하려면 `create_engine()` 함수를 사용해 데이터베이스 URI에서 엔진 객체를 만듭니다. 연결하는 데이터베이스마다 엔진을 한 번만 만들면 됩니다. `create_engine()`과 URI 형식에 관한 자세한 내용은 아래의 예제와 SQLAlchemy [문서](https://docs.sqlalchemy.org/en/latest/core/engines.html)를 참고하세요

```ipython
In [616]: from sqlalchemy import create_engine

# Create your engine.
In [617]: engine = create_engine("sqlite:///:memory:")
```

연결을 직접 관리하고 싶다면 대신 연결을 전달할 수 있습니다. 아래 예제는 블록이 끝난 뒤 자동으로 연결을 닫는 Python 컨텍스트 관리자를 사용해 데이터베이스 연결을 엽니다. 데이터베이스 연결을 처리하는 방법에 관한 설명은 [SQLAlchemy 문서](https://docs.sqlalchemy.org/en/latest/core/connections.html#basic-usage)를 참고하세요.

```python
with engine.connect() as conn, conn.begin():
    data = pd.read_sql_table("data", conn)
```

경고

데이터베이스 연결을 열면 닫을 책임도 있습니다. 연결을 열어 둔 채로 두면 데이터베이스가 잠기거나 다른 문제가 되는 동작이 부작용으로 생길 수 있습니다.

### DataFrame 쓰기

다음 데이터가 `DataFrame` `data`에 있다고 가정하면, [`to_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")을 사용해 데이터베이스에 삽입할 수 있습니다.

| id | Date | Col_1 | Col_2 | Col_3 |
| --- | --- | --- | --- | --- |
| 26 | 2012-10-18 | X | 25.7 | True |
| 42 | 2012-10-19 | Y | -12.4 | False |
| 63 | 2012-10-20 | Z | 5.73 | True |

```ipython
In [618]: import datetime

In [619]: c = ["id", "Date", "Col_1", "Col_2", "Col_3"]

In [620]: d = [
   .....:     (26, datetime.datetime(2010, 10, 18), "X", 27.5, True),
   .....:     (42, datetime.datetime(2010, 10, 19), "Y", -12.5, False),
   .....:     (63, datetime.datetime(2010, 10, 20), "Z", 5.73, True),
   .....: ]
   .....: 

In [621]: data = pd.DataFrame(d, columns=c)

In [622]: data
Out[622]: 
   id       Date Col_1  Col_2  Col_3
0  26 2010-10-18     X  27.50   True
1  42 2010-10-19     Y -12.50  False
2  63 2010-10-20     Z   5.73   True

In [623]: data.to_sql("data", con=engine)
Out[623]: 3
```

일부 데이터베이스에서는 큰 DataFrame을 쓸 때 패킷 크기 제한을 초과해 오류가 날 수 있습니다. `to_sql`을 호출할 때 `chunksize` 매개변수를 설정하면 이를 피할 수 있습니다. 예를 들어 다음은 `data`를 한 번에 1000개 행씩 배치로 데이터베이스에 씁니다.

```ipython
In [624]: data.to_sql("data_chunked", con=engine, chunksize=1000)
Out[624]: 3
```

#### SQL 데이터 타입

여러 SQL 데이터베이스에서 일관된 데이터 타입 관리를 보장하기는 어렵습니다. 모든 SQL 데이터베이스가 같은 타입을 제공하지는 않으며, 제공하더라도 주어진 타입의 구현이 달라 타입을 보존하는 방식에 미묘한 영향을 줄 수 있습니다.

데이터베이스 타입을 가장 잘 보존하려면 사용할 수 있는 경우 ADBC 드라이버를 사용하는 것이 좋습니다. Arrow 타입 시스템은 전통적인 pandas/NumPy 타입 시스템보다 데이터베이스 타입과 더 가깝게 일치하는 폭넓은 타입을 제공합니다. 이를 보여 주기 위해, 여러 데이터베이스와 pandas 백엔드에서 사용할 수 있는 타입의 (전부는 아닌) 다음 목록을 살펴보세요.

| numpy/pandas | arrow | postgres | sqlite |
| --- | --- | --- | --- |
| int16/Int16 | int16 | SMALLINT | INTEGER |
| int32/Int32 | int32 | INTEGER | INTEGER |
| int64/Int64 | int64 | BIGINT | INTEGER |
| float32 | float32 | REAL | REAL |
| float64 | float64 | DOUBLE PRECISION | REAL |
| object | string | TEXT | TEXT |
| bool | `bool_` | BOOLEAN |  |
| datetime64[ns] | timestamp(us) | TIMESTAMP |  |
| datetime64[ns,tz] | timestamp(us,tz) | TIMESTAMPTZ |  |
|  | date32 | DATE |  |
|  | month_day_nano_interval | INTERVAL |  |
|  | 바이너리 | BINARY | BLOB |
|  | decimal128 | DECIMAL [[1]](#f1) |  |
|  | list | ARRAY [[1]](#f1) |  |
|  | struct | **COMPOSITE TYPE**    [[1]](#f1) |  |

각주

[1]
([1](#id5),[2](#id6),[3](#id7))

작성 시점에는 구현되어 있지 않지만 이론적으로는 가능합니다

DataFrame의 수명 주기 전체에서 데이터베이스 타입을 최대한 보존하는 데 관심이 있다면 [`read_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html#pandas.read_sql "(pandasref에서)")의 `dtype_backend="pyarrow"` 인수를 활용하는 것이 좋습니다

```ipython
# for roundtripping
with pg_dbapi.connect(uri) as conn:
    df2 = pd.read_sql("pandas_table", conn, dtype_backend="pyarrow")
```

이렇게 하면 데이터가 전통적인 pandas/NumPy 타입 시스템으로 변환되지 않습니다. 이 타입 시스템은 SQL 타입을 왕복이 불가능한 방식으로 변환하는 경우가 많습니다.

ADBC 드라이버를 사용할 수 없는 경우 [`to_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")은 데이터의 dtype에 기반해 데이터를 적절한 SQL 데이터 타입에 대응시키려고 합니다. dtype이 `object`인 열이 있으면 pandas는 데이터 타입을 추론하려고 합니다.

`dtype` 인수를 사용해 열의 원하는 SQL 타입을 지정하면 언제든지 기본 타입을 재정의할 수 있습니다. 이 인수에는 열 이름을 SQLAlchemy 타입(또는 sqlite3 대체 모드의 경우 문자열)에 대응시키는 딕셔너리가 필요합니다. 예를 들어 문자열 열에 기본 `Text` 타입 대신 sqlalchemy `String` 타입을 사용하도록 지정합니다.

```ipython
In [625]: from sqlalchemy.types import String

In [626]: data.to_sql("data_dtype", con=engine, dtype={"Col_1": String})
Out[626]: 3
```

참고

여러 데이터베이스 종류에서 timedelta에 대한 지원이 제한적이므로, 타입이 `timedelta64`인 열은 나노초 정수 값으로 데이터베이스에 쓰이며 경고가 발생합니다. 유일한 예외는 ADBC PostgreSQL 드라이버를 사용하는 경우로, 이때 timedelta는 `INTERVAL`로 데이터베이스에 쓰입니다

참고

`category` dtype의 열은 `np.asarray(categorical)`로 얻는 것과 같은 조밀한 표현으로 변환됩니다(예: 문자열 범주의 경우 문자열 배열이 됩니다). 이 때문에 데이터베이스 테이블을 다시 읽어 들여도 범주형이 만들어지지 **않습니다**.

### 날짜 시간 데이터 타입

ADBC나 SQLAlchemy를 사용하면 [`to_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")은 시간대 정보가 없거나 있는 datetime 데이터를 쓸 수 있습니다. 그러나 데이터베이스에 저장되는 결과 데이터는 궁극적으로 사용하는 데이터베이스 시스템이 datetime 데이터에 지원하는 데이터 타입에 달려 있습니다.

다음 표는 몇몇 일반적인 데이터베이스에서 datetime 데이터에 지원되는 데이터 타입을 나열합니다. 다른 데이터베이스 방언에서는 datetime 데이터의 데이터 타입이 다를 수 있습니다.

| 데이터베이스 | SQL 날짜 시간 타입 | 시간대 지원 |
| --- | --- | --- |
| SQLite | `TEXT` | 아니요 |
| MySQL | `TIMESTAMP` 또는 `DATETIME` | 아니요 |
| PostgreSQL | `TIMESTAMP` 또는 `TIMESTAMP WITH TIME ZONE` | 예 |

시간대를 지원하지 않는 데이터베이스에 시간대 정보가 있는 데이터를 쓰면, 데이터는 해당 시간대의 현지 시간을 나타내는 시간대 정보 없는 타임스탬프로 쓰입니다.

[`read_sql_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")도 시간대 정보가 있거나 없는 datetime 데이터를 읽을 수 있습니다. `TIMESTAMP WITH TIME ZONE` 타입을 읽을 때 pandas는 데이터를 UTC로 변환합니다.

참고

Microsoft SQL Server와 pyodbc에서 `fast_executemany=True`로 [`to_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)")을 사용하면, 로컬 임시 테이블(이름이 `#`으로 시작하는 테이블)에 쓸 때 datetime 정밀도가 손실될 수 있습니다. 이 코드 경로는 매개변수를 배열로 바인딩하고 ODBC 드라이버가 임시 테이블의 열 타입을 추론하는 데 의존하는데, 드라이버가 임시 테이블에 대해서는 이를 할 수 없기 때문입니다. 기본(행별) 삽입 경로는 영향을 받지 않습니다.

SQL Server 임시 테이블에서 datetime 정밀도를 보존하려면 연결 문자열에 `UseFMTONLY=Yes`를 추가하세요.

```python
from sqlalchemy import create_engine

connection_string = (
    "mssql+pyodbc://user:password@server/database"
    "?driver=ODBC+Driver+17+for+SQL+Server"
    "&UseFMTONLY=Yes"
)
engine = create_engine(connection_string)
```

또는 로컬 임시 테이블(`#table_name`) 대신 전역 임시 테이블(`##table_name`)을 사용하세요. 자세한 내용은 [pyodbc 문서](https://github.com/mkleehammer/pyodbc/wiki/Tips-and-Tricks-by-Database-Platform#using-fast_executemany-with-a-temporary-table)를 참고하세요.

#### 삽입 방법

`method` 매개변수는 사용할 SQL 삽입 절을 제어합니다. 가능한 값은 다음과 같습니다.

- `None`: 표준 SQL `INSERT` 절을 사용합니다(행마다 하나).
- `'multi'`: 하나의 `INSERT` 절에 여러 값을 전달합니다. 모든 백엔드가 지원하지는 않는 *특수한* SQL 구문을 사용합니다. 이는 보통 *Presto*와 *Redshift* 같은 분석 데이터베이스에서 더 나은 성능을 제공하지만, 테이블에 열이 많으면 전통적인 SQL 백엔드에서는 성능이 더 나쁩니다. 자세한 내용은 SQLAlchemy [문서](https://docs.sqlalchemy.org/en/latest/core/dml.html#sqlalchemy.sql.expression.Insert.values.params.*args)를 확인하세요.
- 시그니처가 `(pd_table, conn, keys, data_iter)`인 콜러블: 특정 백엔드 방언의 기능에 기반해 성능이 더 좋은 삽입 방법을 구현하는 데 사용할 수 있습니다.

PostgreSQL [COPY 절](https://www.postgresql.org/docs/current/sql-copy.html)을 사용하는 콜러블의 예:

```python
# Alternative to_sql() *method* for DBs that support COPY FROM
import csv
from io import StringIO

def psql_insert_copy(table, conn, keys, data_iter):
    """
    Execute SQL statement inserting data

    Parameters
    ----------
    table : pandas.io.sql.SQLTable
    conn : sqlalchemy.engine.Engine or sqlalchemy.engine.Connection
    keys : list of str
        Column names
    data_iter : Iterable that iterates the values to be inserted
    """
    # gets a DBAPI connection that can provide a cursor
    dbapi_conn = conn.connection
    with dbapi_conn.cursor() as cur:
        s_buf = StringIO()
        writer = csv.writer(s_buf)
        writer.writerows(data_iter)
        s_buf.seek(0)

        columns = ', '.join(['"{}"'.format(k) for k in keys])
        if table.schema:
            table_name = '"{}"."{}"'.format(table.schema, table.name)
        else:
            table_name = '"{}"'.format(table.name)

        sql = 'COPY {} ({}) FROM STDIN WITH CSV'.format(
            table_name, columns)
        cur.copy_expert(sql=sql, file=s_buf)
```

### 테이블 읽기

[`read_sql_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")은 테이블 이름과 선택적으로 읽을 열의 일부가 주어지면 데이터베이스 테이블을 읽습니다.

참고

[`read_sql_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")을 사용하려면 **반드시** ADBC 드라이버나 SQLAlchemy 선택적 의존성을 설치해야 합니다.

```ipython
In [627]: pd.read_sql_table("data", engine)
Out[627]: 
   index  id       Date Col_1  Col_2  Col_3
0      0  26 2010-10-18     X  27.50   True
1      1  42 2010-10-19     Y -12.50  False
2      2  63 2010-10-20     Z   5.73   True
```

참고

ADBC 드라이버는 데이터베이스 타입을 arrow 타입으로 직접 대응시킵니다. 다른 드라이버의 경우 pandas는 물리적 데이터베이스 스키마에서 데이터 타입을 조회하지 않고 쿼리 출력에서 열 dtype을 추론한다는 점에 유의하세요. 예를 들어 `userid`가 테이블의 정수 열이라고 가정합시다. 그러면 직관적으로 `select userid ...`는 정수 값 series를 반환하고 `select cast(userid as text) ...`는 object 값(str) series를 반환합니다. 따라서 쿼리 출력이 비어 있으면 결과 열은 모두 (가장 일반적인) object 값으로 반환됩니다. 쿼리가 때때로 빈 결과를 낼 것으로 예상된다면, dtype의 무결성을 보장하기 위해 나중에 명시적으로 타입 변환을 하는 것이 좋을 수 있습니다.

열의 이름을 `DataFrame` 인덱스로 지정하고, 읽을 열의 일부를 지정할 수도 있습니다.

```ipython
In [628]: pd.read_sql_table("data", engine, index_col="id")
Out[628]: 
    index       Date Col_1  Col_2  Col_3
id                                      
26      0 2010-10-18     X  27.50   True
42      1 2010-10-19     Y -12.50  False
63      2 2010-10-20     Z   5.73   True

In [629]: pd.read_sql_table("data", engine, columns=["Col_1", "Col_2"])
Out[629]: 
  Col_1  Col_2
0     X  27.50
1     Y -12.50
2     Z   5.73
```

그리고 열을 날짜로 파싱하도록 명시적으로 강제할 수 있습니다.

```ipython
In [630]: pd.read_sql_table("data", engine, parse_dates=["Date"])
Out[630]: 
   index  id       Date Col_1  Col_2  Col_3
0      0  26 2010-10-18     X  27.50   True
1      1  42 2010-10-19     Y -12.50  False
2      2  63 2010-10-20     Z   5.73   True
```

필요하면 형식 문자열이나 [`pandas.to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")에 전달할 인수의 딕셔너리를 명시적으로 지정할 수 있습니다.

```python
pd.read_sql_table("data", engine, parse_dates={"Date": "%Y-%m-%d"})
pd.read_sql_table(
    "data",
    engine,
    parse_dates={"Date": {"format": "%Y-%m-%d %H:%M:%S"}},
)
```

`has_table()`을 사용해 테이블이 존재하는지 확인할 수 있습니다

### 스키마 지원

[`read_sql_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_table.html#pandas.read_sql_table "(pandasref에서)")과 [`to_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_sql.html#pandas.DataFrame.to_sql "(pandasref에서)") 함수의 `schema` 키워드를 통해 서로 다른 스키마에서 읽고 쓰는 것이 지원됩니다. 다만 이는 데이터베이스 종류에 따라 다르다는 점에 유의하세요(sqlite에는 스키마가 없습니다). 예를 들면 다음과 같습니다.

```python
df.to_sql(name="table", con=engine, schema="other_schema")
pd.read_sql_table("table", engine, schema="other_schema")
```

### 쿼리하기

[`read_sql_query()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html#pandas.read_sql_query "(pandasref에서)") 함수에서 원시 SQL로 쿼리할 수 있습니다. 이 경우 데이터베이스에 적합한 SQL 변형을 사용해야 합니다. SQLAlchemy를 사용하면 데이터베이스에 구애받지 않는 SQLAlchemy 표현식 언어 구문을 전달할 수도 있습니다.

```ipython
In [631]: pd.read_sql_query("SELECT * FROM data", engine)
Out[631]: 
   index  id                        Date Col_1  Col_2  Col_3
0      0  26  2010-10-18 00:00:00.000000     X  27.50      1
1      1  42  2010-10-19 00:00:00.000000     Y -12.50      0
2      2  63  2010-10-20 00:00:00.000000     Z   5.73      1
```

물론 더 “복잡한” 쿼리를 지정할 수도 있습니다.

```ipython
In [632]: pd.read_sql_query("SELECT id, Col_1, Col_2 FROM data WHERE id = 42;", engine)
Out[632]: 
   id Col_1  Col_2
0  42     Y  -12.5
```

[`read_sql_query()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql_query.html#pandas.read_sql_query "(pandasref에서)") 함수는 `chunksize` 인수를 지원합니다. 이를 지정하면 쿼리 결과의 청크를 순회하는 이터레이터를 반환합니다.

```ipython
In [633]: df = pd.DataFrame(np.random.randn(20, 3), columns=list("abc"))

In [634]: df.to_sql(name="data_chunks", con=engine, index=False)
Out[634]: 20
```

```ipython
In [635]: for chunk in pd.read_sql_query("SELECT * FROM data_chunks", engine, chunksize=5):
   .....:     print(chunk)
   .....: 
          a         b         c
0 -0.395347 -0.822726 -0.363777
1  1.676124 -0.908102 -1.391346
2 -1.094269  0.278380  1.205899
3  1.503443  0.932171 -0.709459
4 -0.645944 -1.351389  0.132023
          a         b         c
0  0.210427  0.192202  0.661949
1  1.690629 -1.046044  0.618697
2 -0.013863  1.314289  1.951611
3 -1.485026  0.304662  1.194757
4 -0.446717  0.528496 -0.657575
          a         b         c
0 -0.876654  0.336252  0.172668
1  0.337684 -0.411202 -0.828394
2 -0.244413  1.094948  0.087183
3  1.125934 -1.480095  1.205944
4 -0.451849  0.452214 -2.208192
          a         b         c
0 -2.061019  0.044184 -0.017118
1  1.248959 -0.675595 -1.908296
2 -0.125934  1.491974  0.648726
3  0.391214  0.438609  1.634248
4  1.208707 -1.535740  1.620399
```

참고

`chunksize`는 pandas가 한 번에 몇 개의 행을 `DataFrame`으로 변환할지만 제어하며, 그 자체로는 보통 최대 메모리 사용량을 줄이지 않습니다. 대부분의 데이터베이스 드라이버는 첫 번째 청크가 만들어지기 전에 전체 결과 집합을 클라이언트 메모리로 가져옵니다. 실제로 결과를 스트리밍하려면 서버 측 커서가 필요하며, SQLAlchemy에서는 `stream_results` 실행 옵션으로 이를 요청합니다(예컨대 psycopg2와 pymysql 드라이버가 지원하며, 서버 측 커서를 지원하지 않는 드라이버는 이를 무시합니다).

```python
with engine.connect().execution_options(stream_results=True) as conn:
    for chunk in pd.read_sql_query("SELECT * FROM data_chunks", conn, chunksize=5):
        print(chunk)
```

### 엔진 연결 예제

SQLAlchemy로 연결하려면 `create_engine()` 함수를 사용해 데이터베이스 URI에서 엔진 객체를 만듭니다. 연결하는 데이터베이스마다 엔진을 한 번만 만들면 됩니다.

```python
from sqlalchemy import create_engine

engine = create_engine("postgresql://scott:tiger@localhost:5432/mydatabase")

engine = create_engine("mysql+mysqldb://scott:tiger@localhost/foo")

engine = create_engine("oracle://scott:tiger@127.0.0.1:1521/sidname")

engine = create_engine("mssql+pyodbc://mydsn")

# sqlite://<nohostname>/<path>
# where <path> is relative:
engine = create_engine("sqlite:///foo.db")

# or absolute, starting with a slash:
engine = create_engine("sqlite:////absolute/path/to/foo.db")
```

자세한 내용은 SQLAlchemy [문서](https://docs.sqlalchemy.org/en/latest/core/engines.html)의 예제를 참고하세요

### 고급 SQLAlchemy 쿼리

SQLAlchemy 구문을 사용해 쿼리를 기술할 수 있습니다.

백엔드에 중립적인 방식으로 쿼리 매개변수를 지정하려면 `sqlalchemy.text()`를 사용하세요

```ipython
In [636]: import sqlalchemy as sa

In [637]: pd.read_sql(
   .....:     sa.text("SELECT * FROM data where Col_1=:col1"), engine, params={"col1": "X"}
   .....: )
   .....: 
Out[637]: 
   index  id                        Date Col_1  Col_2  Col_3
0      0  26  2010-10-18 00:00:00.000000     X   27.5      1
```

데이터베이스의 SQLAlchemy 기술이 있다면 SQLAlchemy 표현식으로 where 조건을 표현할 수 있습니다

```ipython
In [638]: metadata = sa.MetaData()

In [639]: data_table = sa.Table(
   .....:     "data",
   .....:     metadata,
   .....:     sa.Column("index", sa.Integer),
   .....:     sa.Column("Date", sa.DateTime),
   .....:     sa.Column("Col_1", sa.String),
   .....:     sa.Column("Col_2", sa.Float),
   .....:     sa.Column("Col_3", sa.Boolean),
   .....: )
   .....: 

In [640]: pd.read_sql(sa.select(data_table).where(data_table.c.Col_3 is True), engine)
Out[640]: 
Empty DataFrame
Columns: [index, Date, Col_1, Col_2, Col_3]
Index: []
```

`sqlalchemy.bindparam()`을 사용하면 SQLAlchemy 표현식을 [`read_sql()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sql.html#pandas.read_sql "(pandasref에서)")에 전달한 매개변수와 결합할 수 있습니다

```ipython
In [641]: import datetime as dt

In [642]: expr = sa.select(data_table).where(data_table.c.Date > sa.bindparam("date"))

In [643]: pd.read_sql(expr, engine, params={"date": dt.datetime(2010, 10, 18)})
Out[643]: 
   index       Date Col_1  Col_2  Col_3
0      1 2010-10-19     Y -12.50  False
1      2 2010-10-20     Z   5.73   True
```

### Sqlite 대체 모드

SQLAlchemy를 사용하지 않고도 sqlite를 사용할 수 있습니다. 이 모드에는 [Python DB-API](https://www.python.org/dev/peps/pep-0249/)를 따르는 Python 데이터베이스 어댑터가 필요합니다.

다음과 같이 연결을 만들 수 있습니다.

```python
import sqlite3

con = sqlite3.connect(":memory:")
```

그런 다음 다음 쿼리를 실행합니다.

```python
data.to_sql("data", con)
pd.read_sql_query("SELECT * FROM data", con)
```

## Google BigQuery

`pandas-gbq` 패키지는 Google BigQuery에서 읽고 쓰는 기능을 제공합니다.

전체 문서는 [여기](https://pandas-gbq.readthedocs.io/en/latest/)에서 볼 수 있습니다.

## STATA 형식

### stata 형식으로 쓰기

[`DataFrame.to_stata()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_stata.html#pandas.DataFrame.to_stata "(pandasref에서)") 메서드는 DataFrame을 .dta 파일에 씁니다. 이 파일의 형식 버전은 항상 115(Stata 12)입니다.

```ipython
In [644]: df = pd.DataFrame(np.random.randn(10, 2), columns=list("AB"))

In [645]: df.to_stata("stata.dta")
```

*Stata* 데이터 파일은 데이터 타입 지원이 제한적입니다. `.dta` 파일에는 244자 이하의 문자열, `int8`, `int16`, `int32`, `float32`, `float64`만 저장할 수 있습니다. 또한 *Stata*는 결측 데이터를 나타내기 위해 특정 값을 예약합니다. 특정 데이터 타입에 대해 Stata에서 허용되는 범위를 벗어난 결측이 아닌 값을 내보내면 변수의 타입이 그다음 큰 크기로 바뀝니다. 예를 들어 Stata에서 `int8` 값은 -127에서 100 사이로 제한되므로, 100을 넘는 값이 있는 변수는 `int16`으로 변환됩니다. 부동소수점 데이터 타입의 `nan` 값은 기본 결측 데이터 타입(*Stata*의 `.`)으로 저장됩니다.

참고

정수 데이터 타입의 결측 데이터 값은 내보낼 수 없습니다.

*Stata* 라이터는 `int64`, `bool`, `uint8`, `uint16`, `uint32`를 비롯한 다른 데이터 타입을 데이터를 나타낼 수 있는 가장 작은 지원 타입으로 변환해 매끄럽게 처리합니다. 예를 들어 타입이 `uint8`인 데이터는 모든 값이 100(*Stata*에서 결측이 아닌 `int8` 데이터의 상한)보다 작으면 `int8`로 변환되고, 값이 이 범위를 벗어나면 변수는 `int16`으로 변환됩니다.

경고

`int64` 값이 2**53보다 크면 `int64`에서 `float64`로의 변환에서 정밀도가 손실될 수 있습니다.

경고

`StataWriter`와 [`DataFrame.to_stata()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_stata.html#pandas.DataFrame.to_stata "(pandasref에서)")는 최대 244자를 포함하는 고정 너비 문자열만 지원하며, 이는 버전 115 dta 파일 형식이 부과하는 제한입니다. 244자보다 긴 문자열이 있는 *Stata* dta 파일을 쓰려고 하면 `ValueError`가 발생합니다.

### Stata 형식에서 읽기

최상위 함수 `read_stata`는 dta 파일을 읽고 `DataFrame` 또는 파일을 점진적으로 읽는 데 사용할 수 있는 `pandas.api.typing.StataReader`를 반환합니다.

```ipython
In [646]: pd.read_stata("stata.dta")
Out[646]: 
   index         A         B
0      0 -0.165614  0.490482
1      1 -0.637829  0.067091
2      2 -0.242577  1.348038
3      3  0.647699 -0.644937
4      4  0.625771  0.918376
5      5  0.401781 -1.488919
6      6 -0.981845 -0.046882
7      7 -0.306796  0.877025
8      8 -0.336606  0.624747
9      9 -1.582600  0.806340
```

`chunksize`를 지정하면 파일에서 한 번에 `chunksize`개 줄을 읽는 데 사용할 수 있는 `pandas.api.typing.StataReader` 인스턴스가 반환됩니다. `StataReader` 객체는 이터레이터로 사용할 수 있습니다.

```ipython
In [647]: with pd.read_stata("stata.dta", chunksize=3) as reader:
   .....:     for df in reader:
   .....:         print(df.shape)
   .....: 
(3, 3)
(3, 3)
(3, 3)
(1, 3)
```

더 세밀하게 제어하려면 `iterator=True`를 사용하고 `read()`를 호출할 때마다 `chunksize`를 지정하세요.

```ipython
In [648]: with pd.read_stata("stata.dta", iterator=True) as reader:
   .....:     chunk1 = reader.read(5)
   .....:     chunk2 = reader.read(5)
   .....:
```

현재 `index`는 열로 가져옵니다.

`convert_categoricals` 매개변수는 값 레이블을 읽어 `Categorical` 변수를 만드는 데 사용할지를 나타냅니다. 값 레이블은 `value_labels` 함수로도 가져올 수 있으며, 이 함수를 사용하기 전에 `read()`를 호출해야 합니다.

`convert_missing` 매개변수는 Stata의 결측값 표현을 보존할지를 나타냅니다. `False`(기본값)이면 결측값은 `np.nan`으로 나타냅니다. `True`이면 결측값은 `StataMissingValue` 객체로 나타내며, 결측값이 있는 열은 `object` 데이터 타입이 됩니다.

참고

[`read_stata()`](https://pandas.pydata.org/docs/reference/api/pandas.read_stata.html#pandas.read_stata "(pandasref에서)")와 `StataReader`는 .dta 형식 113-115(Stata 10-12), 117(Stata 13), 118(Stata 14)을 지원합니다.

참고

`preserve_dtypes=False`로 설정하면 표준 pandas 데이터 타입으로 업캐스팅됩니다. 모든 정수 타입은 `int64`로, 부동소수점 데이터는 `float64`로 바뀝니다. 기본적으로 Stata 데이터 타입은 가져올 때 보존됩니다.

참고

모든 `StataReader` 객체는 [`read_stata()`](https://pandas.pydata.org/docs/reference/api/pandas.read_stata.html#pandas.read_stata "(pandasref에서)")로(`iterator=True`나 `chunksize`를 사용해) 만들었든 직접 인스턴스화했든 컨텍스트 관리자로(예: `with` 문) 사용해야 합니다. `close()` 메서드를 사용할 수는 있지만 지원되지 않습니다. 이 메서드는 공개 API의 일부가 아니며 향후 경고 없이 제거됩니다.

#### 범주형 데이터

`Categorical` 데이터는 값 레이블이 있는 데이터로 *Stata* 데이터 파일에 내보낼 수 있습니다. 내보낸 데이터는 정수 데이터 값인 내부 범주 코드와 값 레이블인 범주로 구성됩니다. *Stata*에는 `Categorical`에 명시적으로 대응하는 것이 없으며, 내보낼 때 변수에 순서가 *있는지*에 관한 정보는 사라집니다.

경고

*Stata*는 문자열 값 레이블만 지원하므로 데이터를 내보낼 때 범주에 `str`이 호출됩니다. 문자열이 아닌 범주가 있는 `Categorical` 변수를 내보내면 경고가 발생하며, 범주의 `str` 표현이 고유하지 않으면 정보가 손실될 수 있습니다.

마찬가지로 키워드 인수 `convert_categoricals`(기본값 `True`)를 사용해 레이블이 있는 데이터를 *Stata* 데이터 파일에서 `Categorical` 변수로 가져올 수 있습니다. 키워드 인수 `order_categoricals`(기본값 `True`)는 가져온 `Categorical` 변수에 순서가 있는지를 결정합니다.

참고

범주형 데이터를 가져올 때 *Stata* 데이터 파일의 변수 값은 보존되지 않습니다. `Categorical` 변수는 항상 `-1`에서 `n-1` 사이의 정수 데이터 타입을 사용하기 때문이며, 여기서 `n`은 범주의 수입니다. *Stata* 데이터 파일의 원래 값이 필요하면 `convert_categoricals=False`로 설정해 가져올 수 있으며, 그러면 원래 데이터를 가져옵니다(변수 레이블은 가져오지 않음). 원래의 *Stata* 데이터 값과 가져온 Categorical 변수의 범주 코드 사이에는 간단한 대응 관계가 있으므로 원래 값을 가져온 범주형 데이터와 맞춰 볼 수 있습니다. 결측값에는 코드 `-1`이 할당되고, 가장 작은 원래 값에는 `0`이, 두 번째로 작은 값에는 `1`이 할당되며, 이런 식으로 가장 큰 원래 값에 코드 `n-1`이 할당될 때까지 계속됩니다.

참고

*Stata*는 부분적으로 레이블이 있는 series를 지원합니다. 이러한 series는 일부 데이터 값에만 값 레이블이 있습니다. 부분적으로 레이블이 있는 series를 가져오면 레이블이 있는 값에는 문자열 범주가, 레이블이 없는 값에는 숫자 범주가 있는 `Categorical`이 만들어집니다.

## SAS 형식

최상위 함수 [`read_sas()`](https://pandas.pydata.org/docs/reference/api/pandas.read_sas.html#pandas.read_sas "(pandasref에서)")는 SAS XPORT(.xpt)와 SAS7BDAT(.sas7bdat) 형식 파일을 읽을 수 있습니다(쓸 수는 없음).

SAS 파일에는 ASCII 텍스트와 부동소수점 값(보통 8바이트이지만 때때로 잘림) 두 가지 값 타입만 있습니다. xport 파일의 경우 정수, 날짜, 범주형으로의 자동 타입 변환이 없습니다. SAS7BDAT 파일의 경우 형식 코드를 통해 날짜 변수가 자동으로 날짜로 변환될 수 있습니다. 기본적으로 전체 파일을 읽어 `DataFrame`으로 반환합니다.

파일을 점진적으로 읽는 리더 객체(`XportReader` 또는 `SAS7BDATReader`)를 얻으려면 `chunksize`를 지정하거나 `iterator=True`를 사용하세요. 리더 객체에는 파일과 그 변수에 관한 추가 정보를 담은 어트리뷰트도 있습니다.

`encoding`을 지정하지 않으면 텍스트는 원시 바이트로 반환됩니다. 파일 헤더에 기록된 인코딩으로 디코딩하려면 `encoding="infer"`를 전달하세요. 향후 버전에서는 이것이 기본값이 됩니다.

SAS7BDAT 파일 읽기:

```python
df = pd.read_sas("sas_data.sas7bdat")
```

이터레이터를 얻어 XPORT 파일을 한 번에 100,000줄씩 읽기:

```python
def do_something(chunk):
    pass

with pd.read_sas("sas_xport.xpt", chunksize=100000) as rdr:
    for chunk in rdr:
        do_something(chunk)
```

xport 파일 형식의 사양([specification](https://support.sas.com/content/dam/SAS/support/en/technical-papers/record-layout-of-a-sas-version-5-or-6-data-set-in-sas-transport-xport-format.pdf))은 SAS 웹 사이트에서 볼 수 있습니다.

SAS7BDAT 형식에 대한 공식 문서는 없습니다.

## SPSS 형식

최상위 함수 [`read_spss()`](https://pandas.pydata.org/docs/reference/api/pandas.read_spss.html#pandas.read_spss "(pandasref에서)")는 SPSS SAV(.sav)와 ZSAV(.zsav) 형식 파일을 읽을 수 있습니다(쓸 수는 없음).

SPSS 파일에는 열 이름이 있습니다. 기본적으로 전체 파일을 읽고 범주형 열을 `pd.Categorical`로 변환하며, 모든 열이 있는 `DataFrame`을 반환합니다.

열의 일부를 얻으려면 `usecols` 매개변수를 지정하세요. 범주형 열을 `pd.Categorical`로 변환하지 않으려면 `convert_categoricals=False`를 지정하세요.

SPSS 파일 읽기:

```python
df = pd.read_spss("spss_data.sav")
```

SPSS 파일에서 `usecols`에 담긴 열의 일부를 추출하고 범주형 열을 `pd.Categorical`로 변환하지 않기:

```python
df = pd.read_spss(
    "spss_data.sav",
    usecols=["foo", "bar"],
    convert_categoricals=False,
)
```

SAV와 ZSAV 파일 형식에 관한 자세한 내용은 여기([here](https://www.ibm.com/docs/en/spss-statistics/22.0.0))에서 볼 수 있습니다.

## 기타 파일 형식

pandas 자체는 표 형식 데이터 모델에 깔끔하게 대응하는 제한된 파일 형식에 대해서만 입출력을 지원합니다. 다른 파일 형식을 pandas로 읽거나 pandas에서 쓰려면 더 넓은 커뮤니티의 다음 패키지를 권장합니다.

### netCDF

[xarray](https://xarray.pydata.org/en/stable/)는 다차원 데이터셋을 다루기 위해 pandas `DataFrame`에서 영감을 받은 자료 구조를 제공하며, netCDF 파일 형식과 pandas와의 쉬운 상호 변환에 중점을 둡니다.

## 성능 고려 사항

다음은 pandas 0.24.2를 사용해 여러 입출력 방법을 비공식적으로 비교한 것입니다. 시간은 머신에 따라 다르며 작은 차이는 무시해야 합니다.

```ipython
In [1]: sz = 1000000
In [2]: df = pd.DataFrame({'A': np.random.randn(sz), 'B': [1] * sz})

In [3]: df.info()
<class 'pandas.DataFrame'>
RangeIndex: 1000000 entries, 0 to 999999
Data columns (total 2 columns):
A    1000000 non-null float64
B    1000000 non-null int64
dtypes: float64(1), int64(1)
memory usage: 15.3 MB
```

아래에서 여러 입출력 방법의 성능을 비교하는 데 다음 테스트 함수를 사용합니다.

```python
import numpy as np

import os

sz = 1000000
df = pd.DataFrame({"A": np.random.randn(sz), "B": [1] * sz})

sz = 1000000
np.random.seed(42)
df = pd.DataFrame({"A": np.random.randn(sz), "B": [1] * sz})

def test_sql_write(df):
    if os.path.exists("test.sql"):
        os.remove("test.sql")
    sql_db = sqlite3.connect("test.sql")
    df.to_sql(name="test_table", con=sql_db)
    sql_db.close()

def test_sql_read():
    sql_db = sqlite3.connect("test.sql")
    pd.read_sql_query("select * from test_table", sql_db)
    sql_db.close()

def test_hdf_fixed_write(df):
    df.to_hdf("test_fixed.hdf", key="test", mode="w")

def test_hdf_fixed_read():
    pd.read_hdf("test_fixed.hdf", "test")

def test_hdf_fixed_write_compress(df):
    df.to_hdf(
        "test_fixed_compress.hdf", key="test", mode="w", complib="blosc", complevel=9
    )

def test_hdf_fixed_read_compress():
    pd.read_hdf("test_fixed_compress.hdf", "test")

def test_hdf_table_write(df):
    df.to_hdf("test_table.hdf", key="test", mode="w", format="table")

def test_hdf_table_read():
    pd.read_hdf("test_table.hdf", "test")

def test_hdf_table_write_compress(df):
    df.to_hdf(
        "test_table_compress.hdf",
        key="test",
        mode="w",
        complib="blosc",
        complevel=9,
        format="table",
    )

def test_hdf_table_read_compress():
    pd.read_hdf("test_table_compress.hdf", "test")

def test_csv_write(df):
    df.to_csv("test.csv", mode="w")

def test_csv_read():
    pd.read_csv("test.csv", index_col=0)

def test_feather_write(df):
    df.to_feather("test.feather")

def test_feather_read():
    pd.read_feather("test.feather")

def test_pickle_write(df):
    df.to_pickle("test.pkl")

def test_pickle_read():
    pd.read_pickle("test.pkl")

def test_pickle_write_compress(df):
    df.to_pickle("test.pkl.compress", compression="xz")

def test_pickle_read_compress():
    pd.read_pickle("test.pkl.compress", compression="xz")

def test_parquet_write(df):
    df.to_parquet("test.parquet")

def test_parquet_read():
    pd.read_parquet("test.parquet")
```

쓰기에서 속도가 가장 빠른 세 함수는 `test_feather_write`, `test_hdf_fixed_write`, `test_hdf_fixed_write_compress`입니다.

```ipython
In [4]: %timeit test_sql_write(df)
3.29 s ± 43.2 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [5]: %timeit test_hdf_fixed_write(df)
19.4 ms ± 560 µs per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [6]: %timeit test_hdf_fixed_write_compress(df)
19.6 ms ± 308 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [7]: %timeit test_hdf_table_write(df)
449 ms ± 5.61 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [8]: %timeit test_hdf_table_write_compress(df)
448 ms ± 11.9 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [9]: %timeit test_csv_write(df)
3.66 s ± 26.2 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [10]: %timeit test_feather_write(df)
9.75 ms ± 117 µs per loop (mean ± std. dev. of 7 runs, 100 loops each)

In [11]: %timeit test_pickle_write(df)
30.1 ms ± 229 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [12]: %timeit test_pickle_write_compress(df)
4.29 s ± 15.9 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [13]: %timeit test_parquet_write(df)
67.6 ms ± 706 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)
```

읽기에서 속도가 가장 빠른 세 함수는 `test_feather_read`, `test_pickle_read`, `test_hdf_fixed_read`입니다.

```ipython
In [14]: %timeit test_sql_read()
1.77 s ± 17.7 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [15]: %timeit test_hdf_fixed_read()
19.4 ms ± 436 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [16]: %timeit test_hdf_fixed_read_compress()
19.5 ms ± 222 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [17]: %timeit test_hdf_table_read()
38.6 ms ± 857 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [18]: %timeit test_hdf_table_read_compress()
38.8 ms ± 1.49 ms per loop (mean ± std. dev. of 7 runs, 10 loops each)

In [19]: %timeit test_csv_read()
452 ms ± 9.04 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [20]: %timeit test_feather_read()
12.4 ms ± 99.7 µs per loop (mean ± std. dev. of 7 runs, 100 loops each)

In [21]: %timeit test_pickle_read()
18.4 ms ± 191 µs per loop (mean ± std. dev. of 7 runs, 100 loops each)

In [22]: %timeit test_pickle_read_compress()
915 ms ± 7.48 ms per loop (mean ± std. dev. of 7 runs, 1 loop each)

In [23]: %timeit test_parquet_read()
24.4 ms ± 146 µs per loop (mean ± std. dev. of 7 runs, 10 loops each)
```

디스크 공간을 가장 적게(바이트 단위) 차지한 파일은 `test.pkl.compress`, `test.parquet`, `test.feather`입니다.

```text
29519500 Oct 10 06:45 test.csv
16000248 Oct 10 06:45 test.feather
8281983  Oct 10 06:49 test.parquet
16000857 Oct 10 06:47 test.pkl
7552144  Oct 10 06:48 test.pkl.compress
34816000 Oct 10 06:42 test.sql
24009288 Oct 10 06:43 test_fixed.hdf
24009288 Oct 10 06:43 test_fixed_compress.hdf
24458940 Oct 10 06:44 test_table.hdf
24458940 Oct 10 06:44 test_table_compress.hdf
```
