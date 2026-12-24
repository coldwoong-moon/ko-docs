<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.to_excel

**DataFrame.to_excel(*excel_writer*, *, *sheet_name='Sheet1'*, *na_rep=''*, *float_format=None*, *columns=None*, *header=True*, *index=True*, *index_label=None*, *startrow=0*, *startcol=0*, *engine=None*, *merge_cells=True*, *inf_rep='inf'*, *freeze_panes=None*, *storage_options=None*, *engine_kwargs=None*, *autofilter=False*)**
  객체를 Excel 시트에 씁니다.

  단일 객체를 Excel .xlsx 파일에 쓰려면 대상 파일 이름만 지정하면 됩니다. 여러 시트에 쓰려면 대상 파일 이름으로 ExcelWriter 객체를 만들고 파일에서 쓸 시트를 지정해야 합니다.

  고유한 sheet_name을 지정해 여러 시트에 쓸 수 있습니다. 모든 데이터를 파일에 쓴 후에는 변경 사항을 저장해야 합니다. 기본 모드가 쓰기이므로, 이미 존재하는 파일 이름으로 ExcelWriter 객체를 만들면 기존 파일을 덮어쓴다는 점에 유의하세요.

  **매개변수:**
    **excel_writer : 경로 유사 객체, 파일 유사 객체 또는 ExcelWriter 객체**
      파일 경로 또는 기존 ExcelWriter입니다.

    **sheet_name : str, default ‘Sheet1’**
      DataFrame을 담을 시트의 이름입니다.

    **na_rep : str, default ‘’**
      결측 데이터의 표현입니다.

    **float_format : str, 선택 사항**
      부동소수점 숫자의 형식 문자열입니다. 예를 들어 `float_format="%.2f"`는 0.1234를 0.12로 형식화합니다.

    **columns : sequence or list of str, optional**
      쓸 열입니다.

    **header : bool or list of str, default True**
      열 이름을 씁니다. 문자열 리스트를 지정하면 열 이름의 별칭으로 간주합니다.

    **index : bool, default True**
      행 이름(인덱스)을 씁니다.

    **index_label : str or sequence, optional**
      원하는 경우 인덱스 열에 사용할 열 레이블입니다. 지정하지 않고 header와 index가 True이면 인덱스 이름을 사용합니다. DataFrame이 MultiIndex를 사용하면 시퀀스를 지정해야 합니다.

    **startrow : int, default 0**
      데이터 프레임을 쓸 왼쪽 위 셀의 행입니다.

    **startcol : int, default 0**
      데이터 프레임을 쓸 왼쪽 위 셀의 열입니다.

    **engine : str, 선택 사항**
      사용할 쓰기 엔진이며, ‘openpyxl’ 또는 ‘xlsxwriter’입니다. `io.excel.xlsx.writer` 또는 `io.excel.xlsm.writer` 옵션으로 설정할 수도 있습니다.

    **merge_cells : bool or ‘columns’, default True**
      True이면 MultiIndex 인덱스와 열을 병합된 셀로 씁니다. ‘columns’이면 MultiIndex 열 셀만 병합합니다.

    **inf_rep : str, default ‘inf’**
      무한대의 표현입니다(Excel에는 무한대에 대한 기본 표현이 없습니다).

    **freeze_panes : tuple of int (length 2), optional**
      고정할 맨 아래 행과 맨 오른쪽 열을 1부터 시작하는 번호로 지정합니다.

    **storage_options : dict, optional**
      호스트, 포트, 사용자 이름, 비밀번호 등 특정 스토리지 연결에 필요한 추가 옵션입니다. HTTP(S) URL의 경우 키-값 쌍이 헤더 옵션으로 `urllib.request.Request`에 전달됩니다. 그 밖의 URL(예: “s3://”나 “gcs://”로 시작하는 URL)의 경우 키-값 쌍이 `fsspec.open`에 전달됩니다. 자세한 내용은 `fsspec`과 `urllib`를 참고하고, 스토리지 옵션에 대한 더 많은 예제는 [여기](https://pandas.pydata.org/docs/user_guide/io.html?highlight=storage_options#reading-writing-remote-files)를 참고하세요.

    **engine_kwargs : dict, optional**
      Excel 엔진에 전달되는 임의의 키워드 인수입니다.

    **autofilter : bool, default False**
      True이면 모든 열에 자동 필터를 추가합니다.

  더 보기

  **[`to_csv`](pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")**
    DataFrame을 쉼표로 구분된 값(csv) 파일로 씁니다.

  **[`ExcelWriter`](https://pandas.pydata.org/docs/reference/api/pandas.ExcelWriter.html)**
    DataFrame 객체를 Excel 시트에 쓰기 위한 클래스입니다.

  **[`read_excel`](pandas.read_excel.md#pandas.read_excel "pandas.read_excel")**
    Excel 파일을 pandas DataFrame으로 읽습니다.

  **[`read_csv`](pandas.read_csv.md#pandas.read_csv "pandas.read_csv")**
    쉼표로 구분된 값(csv) 파일을 DataFrame으로 읽습니다.

  **[`io.formats.style.Styler.to_excel`](https://pandas.pydata.org/docs/reference/api/pandas.io.formats.style.Styler.to_excel.html)**
    Excel 시트에 스타일을 추가합니다.

  비고

  [`to_csv()`](pandas.DataFrame.to_csv.md#pandas.DataFrame.to_csv "pandas.DataFrame.to_csv")와의 호환성을 위해 to_excel은 쓰기 전에 리스트와 dict를 문자열로 직렬화합니다.

  통합 문서를 저장한 후에는 전체 통합 문서를 다시 쓰지 않고는 데이터를 추가로 쓸 수 없습니다.

  pandas는 행 수, 열 수, 셀 문자 수가 Excel의 제한을 초과하지 않는지 확인합니다. 그 밖의 모든 제한은 사용자가 확인해야 합니다.

  예제

  통합 문서를 만들고, 쓰고, 저장합니다.

  ```python
  >>> df1 = pd.DataFrame(
  ...     [["a", "b"], ["c", "d"]],
  ...     index=["row 1", "row 2"],
  ...     columns=["col 1", "col 2"],
  ... )
  >>> df1.to_excel("output.xlsx")
  ```

  시트 이름을 지정하려면 다음과 같이 합니다.

  ```python
  >>> df1.to_excel("output.xlsx", sheet_name="Sheet_name_1")
  ```

  통합 문서에서 둘 이상의 시트에 쓰려면 ExcelWriter 객체를 지정해야 합니다.

  ```python
  >>> df2 = df1.copy()
  >>> with pd.ExcelWriter("output.xlsx") as writer:
  ...     df1.to_excel(writer, sheet_name="Sheet_name_1")
  ...     df2.to_excel(writer, sheet_name="Sheet_name_2")
  ```

  ExcelWriter를 사용해 기존 Excel 파일에 추가할 수도 있습니다.

  ```python
  >>> with pd.ExcelWriter("output.xlsx", mode="a") as writer:
  ...     df1.to_excel(writer, sheet_name="Sheet_name_3")
  ```

  Excel 파일을 쓰는 데 사용할 라이브러리를 설정하려면 engine 키워드를 전달하면 됩니다(기본 엔진은 파일 확장자에 따라 자동으로 선택됩니다).

  ```python
  >>> df1.to_excel("output1.xlsx", engine="xlsxwriter")
  ```
