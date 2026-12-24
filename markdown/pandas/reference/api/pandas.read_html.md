<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.read_html.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.read_html

**pandas.read_html(*io*, *, *match='.+'*, *flavor=None*, *header=None*, *index_col=None*, *skiprows=None*, *attrs=None*, *parse_dates=False*, *thousands='*, *'*, *encoding=None*, *decimal='.'*, *converters=None*, *na_values=None*, *keep_default_na=True*, *displayed_only=True*, *extract_links=None*, *dtype_backend=<no_default>*, *storage_options=None*)**
  HTML 테이블을 `DataFrame` 객체의 `list`로 읽습니다.

  이 함수에는 다음 라이브러리 중 하나가 필요합니다: [lxml](https://lxml.de/), [html5lib](https://github.com/html5lib/html5lib-python) 또는 [beautifulsoup4](https://www.crummy.com/software/BeautifulSoup/).

  이 함수는 HTML 문서 안의 `<table>` 요소를 검색하여 그 행과 열을 DataFrame으로 구문 분석합니다. URL, 파일 경로 또는 원시 HTML 문자열에서 읽을 수 있으며, 정규식으로 텍스트 내용을 일치시켜 테이블을 필터링하는 기능을 지원합니다.

  **매개변수:**
    **io : str, path object, or file-like object**
      문자열 경로, 경로 객체(`os.PathLike[str]` 구현) 또는 문자열 `read()` 함수를 구현한 파일류 객체입니다. 문자열은 URL을 나타낼 수 있습니다. lxml은 http, ftp, file URL 프로토콜만 받는다는 점에 유의하세요. URL이 `'https'`로 시작하면 `'s'`를 제거해 볼 수 있습니다.

    **match : str 또는 컴파일된 정규식, optional**
      이 정규식이나 문자열과 일치하는 텍스트가 포함된 테이블의 집합이 반환됩니다. HTML이 아주 단순하지 않다면 대개 비어 있지 않은 문자열을 전달해야 합니다. 기본값은 ‘.+’(비어 있지 않은 모든 문자열과 일치)입니다. 기본값은 페이지에 포함된 모든 테이블을 반환합니다. 이 값은 정규식으로 변환되므로 Beautiful Soup과 lxml의 동작이 일관됩니다.

    **flavor : {“lxml”, “html5lib”, “bs4”} or list-like, optional**
      사용할 구문 분석 엔진(또는 구문 분석 엔진의 리스트)입니다. ‘bs4’와 ‘html5lib’는 서로 동의어이며, 둘 다 하위 호환성을 위해 존재합니다. 기본값 `None`은 먼저 `lxml`로 구문 분석을 시도하고, 실패하면 `bs4` + `html5lib`로 대체합니다.

    **header : int or list-like, optional**
      열 헤더를 만드는 데 사용할 행(또는 [`MultiIndex`](pandas.MultiIndex.md#pandas.MultiIndex "pandas.MultiIndex")의 경우 행의 리스트)입니다.

    **index_col : int or list-like, optional**
      인덱스를 만드는 데 사용할 열(또는 열의 리스트)입니다.

    **skiprows : int, list-like or slice, optional**
      헤더를 구문 분석한 후 건너뛸 행의 수입니다. 0부터 시작합니다. 정수의 시퀀스나 슬라이스를 지정하면 해당 시퀀스로 인덱싱된 행을 건너뜁니다. 요소가 하나인 시퀀스는 ‘n번째 행을 건너뛰기’를 뜻하고, 정수는 ‘n개의 행을 건너뛰기’를 뜻한다는 점에 유의하세요.

    **attrs : dict, optional**
      HTML에서 테이블을 식별하는 데 사용하도록 전달할 수 있는 어트리뷰트의 딕셔너리입니다. lxml이나 Beautiful Soup에 전달되기 전에 유효성을 검사하지 않습니다. 하지만 올바르게 동작하려면 유효한 HTML 테이블 어트리뷰트여야 합니다. 예를 들어 다음은

      ```python
      attrs = {"id": "table"}
      ```

      유효한 어트리뷰트 딕셔너리입니다. [이 문서](https://html.spec.whatwg.org/multipage/dom.html#global-attributes)에 따르면 HTML 태그 어트리뷰트 ‘id’는 *모든* HTML 태그에 유효한 HTML 어트리뷰트이기 때문입니다. 반면 다음은

      ```python
      attrs = {"asdf": "table"}
      ```

      유효한 어트리뷰트 딕셔너리가 *아닙니다*. ‘asdf’는 유효한 XML 어트리뷰트이더라도 유효한 HTML 어트리뷰트가 아니기 때문입니다. 유효한 HTML 4.01 테이블 어트리뷰트는 [여기](http://www.w3.org/TR/REC-html40/struct/tables.html#h-11.2)에서 볼 수 있습니다. HTML 5 명세의 작업 초안은 [여기](https://html.spec.whatwg.org/multipage/tables.html)에서 볼 수 있습니다. 여기에는 현대 웹의 테이블 어트리뷰트에 대한 최신 정보가 들어 있습니다.

    **parse_dates : bool, optional**
      자세한 내용은 [`read_csv()`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")를 참고하세요.

    **thousands : str, 선택 사항**
      천 단위를 구문 분석하는 데 사용할 구분자입니다. 기본값은 `','`입니다.

    **encoding : str, 선택 사항**
      웹 페이지를 디코딩하는 데 사용할 인코딩입니다. 기본값은 `None`입니다. `None`은 이전의 인코딩 동작을 유지하며, 이는 기반 파서 라이브러리에 따라 달라집니다(예: 파서 라이브러리는 문서에서 제공하는 인코딩을 사용하려고 시도합니다).

    **decimal : str, default ‘.’**
      소수점으로 인식할 문자입니다(예: 유럽 데이터에는 ‘,’ 사용).

    **converters : dict, default None**
      특정 열의 값을 변환하는 함수의 dict입니다. 키는 정수 또는 열 레이블일 수 있고, 값은 (열이 아닌) 셀 내용이라는 입력 인수 하나를 받아 변환된 내용을 반환하는 함수입니다.

    **na_values : iterable, default None**
      사용자 정의 NA 값입니다.

    **keep_default_na : bool, default True**
      na_values를 지정하고 keep_default_na가 False이면 기본 NaN 값을 재정의하고, 그렇지 않으면 기본 NaN 값에 추가합니다.

    **displayed_only : bool, default True**
      “display: none”인 요소를 구문 분석할지 여부입니다.

    **extract_links : {None, “all”, “header”, “body”, “footer”}**
      지정한 섹션에서 <a> 태그가 있는 테이블 요소의 href를 추출합니다.

    **dtype_backend : {‘numpy_nullable’, ‘pyarrow’}**
      결과 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 적용할 백엔드 데이터 타입입니다(아직 실험적). 지정하지 않으면 기본 동작은 널 허용 데이터 타입을 사용하지 않는 것입니다. 지정하면 동작은 다음과 같습니다.

      - `"numpy_nullable"`: 널 허용 dtype 기반 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.
      - `"pyarrow"`: pyarrow 기반의 널 허용 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)") [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 반환합니다.

      버전 2.0에 추가.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

      버전 2.1.0에 추가.

  **반환값:**
    **dfs**
      DataFrame의 리스트입니다.

  더 보기

  **[`read_csv`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")**
    쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다.

  비고

  이 함수를 사용하기 전에 [HTML 구문 분석 라이브러리의 주의 사항](../../user_guide/io.md#io-html-gotchas)을 읽어야 합니다.

  이 함수를 호출한 뒤에는 어느 정도 정리 작업이 필요할 것으로 예상하세요. 예를 들어 header=0 인수를 전달했을 때 열 이름이 NaN으로 변환되면 열 이름을 직접 할당해야 할 수 있습니다. pandas는 테이블의 구조에 대해 가능한 한 적게 가정하고, 테이블에 담긴 HTML의 특이한 부분은 사용자가 처리하도록 맡깁니다.

  이 함수는 `<table>` 요소를 검색하며, 테이블 안의 `<tr>` 및 `<th>` 행과 각 `<tr>` 또는 `<th>` 요소 안의 `<td>` 요소만 검색합니다. `<td>`는 “table data”를 뜻합니다. 이 함수는 `colspan`과 `rowspan` 어트리뷰트를 올바르게 처리하려고 시도합니다. 함수에 `<thead>` 인수가 있으면 이를 사용하여 헤더를 구성하고, 그렇지 않으면 본문에서 헤더를 찾으려고 시도합니다(`<th>` 요소만 있는 행을 헤더에 넣는 방식).

  [`read_csv()`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")와 비슷하게 header 인수는 skiprows가 적용된 **후에** 적용됩니다.

  이 함수는 *항상* [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")의 리스트를 반환하거나, *아니면* 실패합니다. 즉, 드문 몇몇 경우를 제외하면 빈 리스트를 반환하지 *않습니다*. 행이 하나뿐이고 `<td>`에 공백만 있는 입력의 경우에는 빈 리스트를 반환할 수 있습니다.

  예제

  HTML 테이블을 읽는 몇 가지 예제는 [문서 IO 섹션의 read_html 설명](../../user_guide/io.md#io-read-html)을 참고하세요.
