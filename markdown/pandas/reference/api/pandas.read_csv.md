<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_csv

**pandas.read_csv(*filepath_or_buffer*, *, *sep=<no_default>*, *delimiter=<no_default>*, *header='infer'*, *names=<no_default>*, *index_col=None*, *usecols=None*, *dtype=None*, *engine=None*, *converters=None*, *true_values=None*, *false_values=None*, *skipinitialspace=False*, *skiprows=None*, *skipfooter=0*, *nrows=None*, *na_values=None*, *keep_default_na=True*, *na_filter=True*, *skip_blank_lines=True*, *parse_dates=None*, *date_format=None*, *dayfirst=False*, *cache_dates=True*, *iterator=False*, *chunksize=None*, *compression='infer'*, *thousands=None*, *decimal='.'*, *lineterminator=None*, *quotechar='"'*, *quoting=0*, *doublequote=True*, *escapechar=None*, *comment=None*, *encoding=None*, *encoding_errors='strict'*, *dialect=None*, *on_bad_lines='error'*, *low_memory=True*, *memory_map=False*, *float_precision=None*, *storage_options=None*, *dtype_backend=<no_default>*)**
  쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다.

  파일을 선택적으로 반복해서 읽거나 청크로 나누어 읽는 것도 지원합니다.

  추가 도움말은 온라인 문서의 [IO Tools](https://pandas.pydata.org/pandas-docs/stable/user_guide/io.html)에서 볼 수 있습니다.

  **매개변수:**
    **filepath_or_buffer : str, path object or file-like object**
      유효한 문자열 경로는 모두 사용할 수 있습니다. 문자열은 URL이어도 됩니다. 유효한 URL 스킴으로는 http, ftp, s3, gs, file이 있습니다. file URL에는 호스트가 있어야 합니다. 로컬 파일은 [file://localhost/path/to/table](https://pandas.pydata.org/docs/reference/api/pandas.read_csv/file:/localhost/path/to/table.html).csv와 같이 쓸 수 있습니다.

      일부 URL 스킴에는 추가 패키지가 필요할 수 있습니다. 예를 들어 S3 URL에는 `s3fs` 라이브러리가 필요합니다. 전체 목록은 [선택적 의존성](../../getting_started/install.md#install-optional-dependencies)를 참고하세요.

      경로 객체를 전달하려는 경우 pandas는 모든 `os.PathLike`를 받습니다.

      파일류 객체란 선택적 크기 인수를 받는 `read()` 메서드가 있는 객체를 말하며, 파일 핸들(예: 내장 `open` 함수로 얻은 것)이나 `StringIO` 등이 있습니다.

    **sep : str, default ‘,’**
      구분자로 취급할 문자 또는 정규식 패턴입니다. `sep=None`은 Python의 내장 탐지 도구인 `csv.Sniffer`를 사용하여 파일의 첫 번째 유효한 행에서 구분자를 탐지합니다. 이는 Python 구문 분석 엔진에서만 지원되며, 이 경우 해당 엔진이 자동으로 사용됩니다. 또한 1자보다 길고 `'\s+'`와 다른 구분자는 정규식으로 해석되며 Python 구문 분석 엔진을 강제로 사용하게 합니다. 정규식 구분자는 따옴표로 묶인 데이터를 무시하기 쉽다는 점에 유의하세요. 정규식 예: `'\r\t'`.

    **delimiter : str, 선택 사항**
      `sep`의 별칭입니다.

    **header : int, Sequence of int, ‘infer’ or None, default ‘infer’**
      DataFrame의 열 레이블로 사용할, 파일에 있는 행의 인덱스(하나 또는 여러 개)입니다. 인덱스는 0부터 시작하며 `skip_blank_lines=True`일 때는 비어 있지 않고 주석이 아닌 줄만 셉니다. 따라서 `header=0`은 파일의 첫 줄이 아니라 데이터의 첫 줄을 뜻합니다. 유효한 인수는 다음과 같습니다.

      - `int`: 열 레이블을 읽을 줄 인덱스입니다.
      - `int`의 시퀀스: 열 레이블을 읽어 열의 [`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")로 결합할 줄 인덱스들입니다(예: `[0, 1, 3]`). 지정하지 않은 중간 행은 건너뜁니다(이 예에서는 2번 행).
      - `None`: 파일의 어떤 행도 열 레이블로 해석하지 않습니다. 열의 레이블은 정수 위치로 지정되거나, `names`를 제공한 경우 거기에 전달된 값으로 지정됩니다. 헤더 행이 없는 파일에 사용하세요. 파일에 헤더 행이 있고 이를 `names`로 재정의해야 한다면 대신 `header=0`을 전달하세요.
      - `'infer'` (기본값): `names`를 전달하지 않으면 `header=0`과 같고, 전달하면 `header=None`과 같습니다.

      파일 내용에서 헤더를 추론할 때는 중복된 이름에 1부터 시작하는 `".{count}"` 형식의 숫자 접미사를 붙여 이름을 바꿈으로써 헤더를 서로 구별되게 합니다(예: `"foo"`와 `"foo.1"`). 빈 헤더의 이름은 `"Unnamed: {i}"`가 되고, MultiIndex 열의 경우 `"Unnamed: {i}_level_{level}"`이 됩니다.

    **names : Sequence of Hashable, optional**
      적용할 열 레이블의 시퀀스입니다. 파일에 헤더 행이 있으면 `header=0`을 명시적으로 전달하여 열 이름을 재정의해야 합니다. 이 목록에는 중복이 허용되지 않습니다.

    **index_col : Hashable, Sequence of Hashable or False, optional**
      행 레이블로 사용할 열이며, 열 레이블 또는 열 인덱스로 나타냅니다. 레이블이나 인덱스의 시퀀스를 지정하면 행 레이블이 [`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")로 만들어집니다.

      참고: `index_col=False`를 사용하면 pandas가 첫 번째 열을 인덱스로 사용하지 *않도록* 강제할 수 있습니다. 예를 들어 각 줄 끝에 구분자가 있는 잘못된 형식의 파일에 유용합니다.

    **usecols : Sequence of Hashable or Callable, optional**
      선택할 열의 부분 집합이며, 열 레이블 또는 열 인덱스로 나타냅니다. 리스트형인 경우 모든 요소는 위치(즉, 문서 열에 대한 정수 인덱스)이거나, 사용자가 `names`로 제공했거나 문서의 헤더 행에서 추론한 열 이름에 해당하는 문자열이어야 합니다. `names`를 지정하면 문서의 헤더 행은 고려하지 않습니다. 예를 들어 유효한 리스트형 `usecols` 매개변수로는 `[0, 1, 2]`나 `['foo', 'bar', 'baz']`가 있습니다. 요소의 순서는 무시되므로 `usecols=[0, 1]`은 `[1, 0]`과 같습니다. 요소의 순서를 유지하면서 `data`에서 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 만들려면, 열을 `['foo', 'bar']` 순서로 얻을 때는 `pd.read_csv(data, usecols=['foo', 'bar'])[['foo', 'bar']]`를, `['bar', 'foo']` 순서로 얻을 때는 `pd.read_csv(data, usecols=['foo', 'bar'])[['bar', 'foo']]`를 사용하세요.

      콜러블인 경우 열 이름에 대해 콜러블 함수를 평가하고, 콜러블 함수가 `True`로 평가되는 이름을 반환합니다. 유효한 콜러블 인수의 예로는 `lambda x: x.upper() in ['AAA', 'BBB', 'DDD']`가 있습니다. 이 매개변수를 사용하면 구문 분석 시간이 훨씬 빨라지고 메모리 사용량이 줄어듭니다.

    **dtype : dtype or dict of {Hashable : dtype}, optional**
      전체 데이터세트 또는 개별 열에 적용할 데이터 타입입니다. 예: `{'a': np.float64, 'b': np.int32, 'c': 'Int64'}`. `dtype`을 해석하지 않고 그대로 보존하려면 `str`이나 `object`를 적절한 `na_values` 설정과 함께 사용하세요. `dtype`을 지정해도 결측값을 구문 분석하는 방식은 바뀌지 않습니다. 결측으로 인식된 값(`na_values`와 `keep_default_na` 참고)은 요청한 `dtype`으로 변환되지 않고 여전히 `NaN`(또는 해당 dtype의 NA 값)으로 읽힙니다. `converters`를 지정하면 `dtype` 변환 대신 converters가 적용됩니다. 명시적으로 나열하지 않은 열의 `dtype`을 기본값으로 정하려면 `defaultdict`를 입력으로 지정하세요.

    **engine : {‘c’, ‘python’, ‘pyarrow’}, optional**
      사용할 구문 분석 엔진입니다. C 엔진과 pyarrow 엔진이 더 빠르지만, 현재는 python 엔진이 기능을 더 완전하게 갖추고 있습니다. pyarrow 엔진은 멀티스레드로 동작하며, C 엔진은 충분히 큰 파일을 병렬로 읽습니다. “pyarrow” 엔진에서는 일부 기능이 지원되지 않거나 올바르게 동작하지 않을 수 있습니다.

    **converters : dict of {Hashable : Callable}, optional**
      지정한 열의 값을 변환하는 함수입니다. 키는 열 레이블 또는 열 인덱스일 수 있습니다. 함수는 파일에서 읽은 원시 텍스트에 적용되므로 빈 필드는 빈 문자열 `''`로 전달됩니다. 그런 다음 함수가 반환한 값에 `na_values`와 `keep_default_na`가 적용됩니다.

    **true_values : list, optional**
      대소문자를 구분하지 않는 ‘True’의 변형들 외에 추가로 `True`로 간주할 값입니다.

    **false_values : list, optional**
      대소문자를 구분하지 않는 ‘False’의 변형들 외에 추가로 `False`로 간주할 값입니다.

    **skipinitialspace : bool, default False**
      구분자 뒤의 공백을 건너뜁니다.

    **skiprows : int, list of int or Callable, optional**
      건너뛸 줄 번호(0부터 시작) 또는 파일 시작 부분에서 건너뛸 줄 수(`int`)입니다.

      콜러블인 경우 행 인덱스에 대해 콜러블 함수를 평가하며, 행을 건너뛰어야 하면 `True`를, 그렇지 않으면 `False`를 반환해야 합니다. 유효한 콜러블 인수의 예로는 `lambda x: x in [0, 2]`가 있습니다.

    **skipfooter : int, default 0**
      파일 끝부분에서 건너뛸 줄 수입니다(`engine='c'`에서는 지원되지 않습니다).

    **nrows : int, optional**
      읽을 파일의 행 수입니다. 큰 파일의 일부를 읽을 때 유용합니다. 반환되는 DataFrame의 데이터 행 수를 가리키며, 다음은 제외합니다.

      - 열 이름이 들어 있는 헤더 행.
      - `header=1` 이상인 경우 헤더 행 앞의 행들.

      사용 예:

      - 처음 999,999개의 (헤더가 아닌) 행을 읽으려면: `read_csv(..., nrows=999999)`
      - 1,000,000번부터 1,999,999번까지의 행을 읽으려면: `read_csv(..., skiprows=1000000, nrows=999999)`

    **na_values : Hashable, Iterable of Hashable or dict of {Hashable : Iterable},**
      optional `NA`/`NaN`으로 인식할 추가 문자열입니다. `dict`를 전달하면 열별 `NA` 값을 지정합니다. 기본적으로 빈 문자열, “NaN”, “N/A”, “NULL” 및 그 밖에 결측 데이터를 나타내는 일반적인 표현이 `NaN`으로 해석됩니다.

    **keep_default_na : bool, default True**
      데이터를 구문 분석할 때 기본 `NaN` 값을 포함할지 여부입니다. `na_values`를 전달했는지에 따라 동작은 다음과 같습니다.

      - `keep_default_na`가 `True`이고 `na_values`를 지정하면, 구문 분석에 사용하는 기본 `NaN` 값에 `na_values`가 추가됩니다.
      - `keep_default_na`가 `True`이고 `na_values`를 지정하지 않으면, 기본 `NaN` 값만 구문 분석에 사용됩니다.
      - `keep_default_na`가 `False`이고 `na_values`를 지정하면, `na_values`에 지정한 `NaN` 값만 구문 분석에 사용됩니다.
      - `keep_default_na`가 `False`이고 `na_values`를 지정하지 않으면, 어떤 문자열도 `NaN`으로 구문 분석되지 않습니다.

      `na_filter`를 `False`로 전달하면 `keep_default_na`와 `na_values` 매개변수는 무시된다는 점에 유의하세요.

    **na_filter : bool, default True**
      결측값 표시자(빈 문자열과 `na_values`의 값)를 탐지합니다. `NA` 값이 전혀 없는 데이터에서는 `na_filter=False`를 전달하면 큰 파일을 읽는 성능이 향상될 수 있습니다.

    **skip_blank_lines : bool, default True**
      `True`이면 빈 줄을 `NaN` 값으로 해석하지 않고 건너뜁니다.

    **parse_dates : bool, None, list of Hashable, default None**
      동작은 다음과 같습니다.

      - `bool`. `True`이면 -> 인덱스의 구문 분석을 시도합니다.
      - `None`. `date_format`이 지정되면 `True`처럼 동작합니다.
      - `int` 또는 이름의 `list`. 예: `[1, 2, 3]`이면 -> 1, 2, 3번 열을 각각 별도의 날짜 열로 구문 분석을 시도합니다.

      구문 분석할 수 없는 값이 있거나 시간대가 섞여 있는 등의 이유로 열이나 인덱스를 `datetime` 배열로 나타낼 수 없으면, 해당 열이나 인덱스는 변경되지 않은 채 `object` 데이터 타입으로 반환됩니다. 표준이 아닌 `datetime` 구문 분석에는 [`read_csv()`](#pandas.read_csv "pandas.read_csv") 후에 [`to_datetime()`](pandas.to_datetime.md#pandas.to_datetime "pandas.to_datetime")을 사용하세요.

      참고: iso8601 형식의 날짜에는 빠른 경로가 있습니다.

    **date_format : str or dict of column -> format, optional**
      `parse_dates`와 함께 사용할 때 날짜 및/또는 시간을 구문 분석하는 데 쓸 형식입니다. 시간을 구문 분석할 strftime이며, 예를 들면 `"%d/%m/%Y"`입니다. 선택지에 대한 자세한 내용은 [strftime 문서](https://docs.python.org/3/library/datetime.html#strftime-and-strptime-behavior)를 참고하세요. 다만 `"%f"`는 나노초까지 모두 구문 분석한다는 점에 유의하세요. 다음 값을 전달할 수도 있습니다.

      - “ISO8601”: 모든 [ISO8601](https://en.wikipedia.org/wiki/ISO_8601) 시간 문자열을 구문 분석합니다(반드시 정확히 같은 형식일 필요는 없습니다).
      - “mixed”: 각 요소의 형식을 개별적으로 추론합니다. 이는 위험하므로 dayfirst와 함께 사용하는 것이 좋습니다.

      버전 2.0.0에 추가.

    **dayfirst : bool, default False**
      DD/MM 형식의 날짜, 국제 및 유럽 형식.

    **cache_dates : bool, default True**
      `True`이면 변환된 고유한 날짜의 캐시를 사용하여 `datetime` 변환을 적용합니다. 중복된 날짜 문자열, 특히 시간대 오프셋이 있는 문자열을 구문 분석할 때 속도가 크게 향상될 수 있습니다.

    **iterator : bool, default False**
      반복하거나 `get_chunk()`로 청크를 가져오기 위한 `TextFileReader` 객체를 반환합니다.

    **chunksize : int, optional**
      청크마다 파일에서 읽을 줄 수입니다. 값을 전달하면 함수가 반복에 사용할 `TextFileReader` 객체를 반환합니다. `iterator`와 `chunksize`에 대한 자세한 내용은 [IO Tools 문서](https://pandas.pydata.org/docs/user_guide/io.html#io-chunking)를 참고하세요.

    **compression : str or dict, default ‘infer’**
      디스크에 있는 데이터를 즉석에서 압축 해제하기 위한 매개변수입니다. ‘infer’이고 ‘filepath_or_buffer’가 경로류이면 ‘.gz’, ‘.bz2’, ‘.zip’, ‘.xz’, ‘.zst’, ‘.tar’, ‘.tar.gz’, ‘.tar.xz’, ‘.tar.bz2’ 확장자에서 압축 방식을 탐지합니다(그 밖의 경우에는 압축 없음). ‘zip’이나 ‘tar’를 사용하는 경우 ZIP 파일에는 읽어 들일 데이터 파일이 하나만 있어야 합니다. 압축을 해제하지 않으려면 `None`으로 설정하세요. `'method'` 키를 {`'zip'`, `'gzip'`, `'bz2'`, `'zstd'`, `'xz'`, `'tar'`} 중 하나로 설정한 dict일 수도 있으며, 다른 키-값 쌍은 각각 `zipfile.ZipFile`, `gzip.GzipFile`, `bz2.BZ2File`, `zstandard.ZstdDecompressor`, `lzma.LZMAFile` 또는 `tarfile.TarFile`로 전달됩니다. 예를 들어 사용자 정의 압축 사전을 사용하는 Zstandard 압축 해제에는 다음을 전달할 수 있습니다: `compression={'method': 'zstd', 'dict_data': my_compression_dict}`.

    **thousands : str (length 1), optional**
      숫자 값에서 천 단위 구분자로 쓰이는 문자입니다.

    **decimal : str (length 1), default ‘.’**
      소수점으로 인식할 문자입니다(예: 유럽 데이터에는 ‘,’ 사용).

    **lineterminator : str (length 1), optional**
      줄바꿈을 나타내는 데 사용되는 문자입니다. C 파서에서만 유효합니다.

    **quotechar : str (length 1), optional**
      따옴표로 묶인 항목의 시작과 끝을 나타내는 데 사용되는 문자입니다. 따옴표로 묶인 항목에는 `delimiter`가 포함될 수 있으며, 이는 무시됩니다.

    **quoting : {0, 1, 2, 3}, default csv.QUOTE_MINIMAL**
      `csv.QUOTE_*` 상수에 따라 필드의 따옴표 처리 동작을 제어합니다. `0` 또는 `csv.QUOTE_MINIMAL`, `1` 또는 `csv.QUOTE_ALL`, `2` 또는 `csv.QUOTE_NONNUMERIC`, `3` 또는 `csv.QUOTE_NONE` 중 하나를 사용하세요. 기본값은 `csv.QUOTE_MINIMAL`(즉, 0)이며, 특수 문자(예: `quotechar`, `delimiter`, `lineterminator`에 정의된 문자)가 포함된 필드만 따옴표로 묶는다는 뜻입니다.

    **doublequote : bool, default True**
      `quotechar`가 지정되고 `quoting`이 `QUOTE_NONE`이 아닐 때, 필드 안에 연속된 두 개의 `quotechar` 요소를 하나의 `quotechar` 요소로 해석할지 여부를 나타냅니다.

    **escapechar : str (length 1), optional**
      다른 문자를 이스케이프하는 데 사용되는 문자입니다.

    **comment : str (length 1), optional**
      줄의 나머지 부분을 구문 분석하지 않아야 함을 나타내는 문자입니다. 줄의 시작 부분에서 발견되면 그 줄 전체가 무시됩니다. 이 매개변수는 단일 문자여야 합니다. 빈 줄과 마찬가지로(`skip_blank_lines=True`인 한) 전체가 주석인 줄은 `header` 매개변수에서는 무시되지만 `skiprows`에서는 무시되지 않습니다. 예를 들어 `comment='#'`일 때 `#empty\na,b,c\n1,2,3`을 `header=0`으로 구문 분석하면 `'a,b,c'`가 헤더로 취급됩니다.

    **encoding : str, optional, default ‘utf-8’**
      읽거나 쓸 때 UTF에 사용할 인코딩입니다(예: `'utf-8'`). [Python 표준 인코딩 목록](https://docs.python.org/3/library/codecs.html#standard-encodings)을 참고하세요.

    **encoding_errors : str, optional, default ‘strict’**
      인코딩 오류를 처리하는 방식입니다. [가능한 값 목록](https://docs.python.org/3/library/codecs.html#error-handlers)을 참고하세요.

    **dialect : str or csv.Dialect, optional**
      이 매개변수를 제공하면 `delimiter`, `doublequote`, `escapechar`, `skipinitialspace`, `quotechar`, `quoting` 매개변수의 값(기본값이든 아니든)을 재정의합니다. 값을 재정의해야 하는 경우 `ParserWarning`이 발생합니다. 자세한 내용은 `csv.Dialect` 문서를 참고하세요.

    **on_bad_lines : {‘error’, ‘warn’, ‘skip’} or Callable, default ‘error’**
      잘못된 줄(필드가 너무 많은 줄)을 만났을 때 수행할 동작을 지정합니다. 허용되는 값은 다음과 같습니다.

      - `'error'`: 잘못된 줄을 만나면 예외를 발생시킵니다.
      - `'warn'`: 잘못된 줄을 만나면 경고를 발생시키고 그 줄을 건너뜁니다.
      - `'skip'`: 잘못된 줄을 만나면 예외나 경고 없이 건너뜁니다.
      - **콜러블: 잘못된 줄 하나를 처리하는 함수입니다.**
          - `engine='python'`인 경우 시그니처가 `(bad_line: list[str]) -> list[str] | None`인 함수입니다. `bad_line`은 `sep`으로 분할된 문자열의 리스트입니다. 함수가 `None`을 반환하면 잘못된 줄은 무시됩니다. 함수가 예상보다 많은 요소를 가진 새 문자열 `list`를 반환하면, 초과 요소를 버리면서 `ParserWarning`이 발생합니다.
          - `engine='pyarrow'`인 경우 시그니처가 pyarrow 문서에 설명된 것과 같은 함수입니다: [invalid_row_handler](https://arrow.apache.org/docs/python/generated/pyarrow.csv.ParseOptions.html#pyarrow.csv.ParseOptions.invalid_row_handler).

      버전 2.2.0에서 변경: `engine='pyarrow'`용 콜러블

    **low_memory : bool, default True**
      내부적으로 파일을 청크 단위로 처리하여 구문 분석 중 메모리 사용량을 줄이지만, 타입 추론 결과가 섞일 수 있습니다. 각 청크의 타입을 독립적으로 추론하므로 같은 리터럴이 한 청크에서는 `int`로, 다른 청크에서는 `str`로 구문 분석될 수 있습니다. 연결한 뒤의 열은 `object` dtype이 되고 두 표현을 모두 포함하므로, `df["col"] == 12345`나 `df["col"] == "12345"` 같은 비교는 그 값을 가진 행의 일부에만 일치합니다. 이런 일이 발생하면 [`DtypeWarning`](https://pandas.pydata.org/docs/reference/api/pandas.errors.DtypeWarning.html#pandas.errors.DtypeWarning "(pandasref에서)")이 발생합니다. 타입이 섞이지 않게 하려면 `False`로 설정하거나 `dtype` 매개변수로 타입을 지정하세요. 이와 관계없이 파일 전체가 하나의 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")으로 읽힌다는 점에 유의하세요. 데이터를 청크 단위로 반환받으려면 `chunksize`나 `iterator` 매개변수를 사용하세요. (C 파서에서만 유효합니다.)

    **memory_map : bool, default False**
      `filepath_or_buffer`에 파일 경로를 제공하면 파일 객체를 메모리에 직접 매핑하고 거기서 데이터에 직접 접근합니다. 이 옵션을 사용하면 입출력 오버헤드가 없어지므로 성능이 향상될 수 있습니다.

    **float_precision : {‘high’, ‘legacy’, ‘round_trip’}, optional**
      C 엔진이 부동소수점 값에 사용할 변환기를 지정합니다. 선택지는 일반 변환기인 `None` 또는 `'high'`, 정밀도가 더 낮은 원래의 pandas 변환기인 `'legacy'`, 왕복 변환기인 `'round_trip'`입니다.

      버전 3.1.0부터 폐지됨: 이제 모든 부동소수점 정밀도 모드가 같은 변환기를 사용합니다. `float_precision` 인수는 향후 버전에서 제거될 예정입니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

  **반환값:**
    **DataFrame 또는 TextFileReader**
      쉼표로 구분된 값(csv) 파일을 레이블이 있는 축을 가진 2차원 데이터 구조로 반환합니다.

  더 보기

  **[`DataFrame.to_csv`](pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")**
    DataFrame을 쉼표로 구분된 값(csv) 파일로 씁니다.

  **[`read_table`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html#pandas.read_table "(pandasref에서)")**
    일반적인 구분자로 구분된 파일을 DataFrame으로 읽습니다.

  **[`read_fwf`](https://pandas.pydata.org/docs/reference/api/pandas.read_fwf.html#pandas.read_fwf "(pandasref에서)")**
    고정 폭 형식의 줄로 이루어진 테이블을 DataFrame으로 읽습니다.

  비고

  헤더 행에서 읽은 열 레이블은 항상 문자열입니다. 다른 타입의 열 레이블을 사용하려면 `names`로 명시적으로 전달하고, 파일에 헤더 행이 있으면 `header=0`으로 설정하세요.

  C 엔진으로 읽는, 충분히 크고 압축되지 않은 로컬 파일은 여러 스레드가 병렬로 구문 분석할 수 있습니다. 이를 제한하거나 비활성화하려면 `mode.max_threads` 옵션을 사용하세요. 자세한 내용은 [큰 파일을 병렬로 읽기](../../user_guide/io.md#io-csv-parallel)을 참고하세요.

  예제

  ```python
  >>> pd.read_csv("data.csv")
     Name  Value
  0   foo      1
  1   bar      2
  2  #baz      3
  ```

  인덱스와 헤더는 index_col과 header 인수로 지정할 수 있습니다.

  ```python
  >>> pd.read_csv("data.csv", header=None)
        0      1
  0  Name  Value
  1   foo      1
  2   bar      2
  3  #baz      3
  ```

  ```python
  >>> pd.read_csv("data.csv", index_col="Value")
         Name
  Value
  1       foo
  2       bar
  3      #baz
  ```

  열 타입은 추론되지만 dtype 인수를 사용하여 명시적으로 지정할 수 있습니다.

  ```python
  >>> pd.read_csv("data.csv", dtype={"Value": float})
     Name  Value
  0   foo    1.0
  1   bar    2.0
  2  #baz    3.0
  ```

  True, False, NA 값과 천 단위 구분자에는 기본값이 있지만, 이것도 명시적으로 지정할 수 있습니다. 원하는 값을 문자열이나 문자열 리스트로 제공하세요!

  ```python
  >>> pd.read_csv("data.csv", na_values=["foo", "bar"])
     Name  Value
  0   NaN      1
  1   NaN      2
  2  #baz      3
  ```

  입력 파일의 주석 줄은 comment 인수를 사용하여 건너뛸 수 있습니다.

  ```python
  >>> pd.read_csv("data.csv", comment="#")
    Name  Value
  0  foo      1
  1  bar      2
  ```

  기본적으로 날짜가 있는 열은 `datetime`이 아니라 `object`로 읽힙니다.

  ```python
  >>> df = pd.read_csv("tmp.csv")
  ```

  ```python
  >>> df
     col 1       col 2            col 3
  0     10  10/04/2018  Sun 15 Jan 2023
  1     20  15/04/2018  Fri 12 May 2023
  ```

  ```python
  >>> df.dtypes
  col 1     int64
  col 2    object
  col 3    object
  dtype: object
  ```

  parse_dates와 date_format 인수를 사용하여 특정 열을 날짜로 구문 분석할 수 있습니다.

  ```python
  >>> df = pd.read_csv(
  ...     "tmp.csv",
  ...     parse_dates=[1, 2],
  ...     date_format={"col 2": "%d/%m/%Y", "col 3": "%a %d %b %Y"},
  ... )
  ```

  ```python
  >>> df.dtypes
  col 1             int64
  col 2    datetime64[ns]
  col 3    datetime64[ns]
  dtype: object
  ```
