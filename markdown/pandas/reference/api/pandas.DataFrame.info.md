<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.info

**DataFrame.info(*verbose=None*, *buf=None*, *max_cols=None*, *memory_usage=None*, *show_counts=None*)**
  DataFrame의 간결한 요약을 출력합니다.

  이 메서드는 인덱스 dtype과 열, NA가 아닌 값, 메모리 사용량을 포함한 DataFrame 정보를 출력합니다.

  **매개변수:**
    **verbose : bool, optional**
      전체 요약을 출력할지 여부입니다. 기본적으로 `pandas.options.display.max_info_columns` 설정을 따릅니다.

    **buf : 쓰기 가능한 버퍼, defaults to sys.stdout**
      출력을 보낼 곳입니다. 기본적으로 sys.stdout에 출력합니다. 출력을 추가로 처리해야 하면 쓰기 가능한 버퍼를 전달하세요.

    **max_cols : int, optional**
      상세 출력에서 축약된 출력으로 전환할 시점입니다. DataFrame의 열이 max_cols개보다 많으면 축약된 출력을 사용합니다. 기본적으로 `pandas.options.display.max_info_columns`의 설정을 사용합니다.

    **memory_usage : bool, str, optional**
      DataFrame 요소(인덱스 포함)의 총 메모리 사용량을 표시할지 지정합니다. 기본적으로 `pandas.options.display.memory_usage` 설정을 따릅니다.

      True이면 항상 메모리 사용량을 표시합니다. False이면 메모리 사용량을 표시하지 않습니다. 값 ‘deep’은 “심층 검사를 사용하는 True”와 동등합니다. 메모리 사용량은 사람이 읽기 쉬운 단위(2진 표현)로 표시됩니다. 심층 검사를 사용하지 않으면, 대응하는 dtype의 값이 같은 양의 메모리를 소비한다고 가정하고 열 dtype과 행 수를 바탕으로 메모리를 추정합니다. 심층 메모리 검사를 사용하면 계산 자원을 들여 실제 메모리 사용량을 계산합니다. 자세한 내용은 [자주 묻는 질문](../../user_guide/gotchas.md#df-memory-usage)을 참고하세요.

    **show_counts : bool, optional**
      null이 아닌 값의 개수를 표시할지 여부입니다. 기본적으로 DataFrame이 `pandas.options.display.max_info_rows`와 `pandas.options.display.max_info_columns`보다 작을 때만 표시합니다. True이면 항상 개수를 표시하고, False이면 개수를 표시하지 않습니다.

  **반환값:**
    **없음**
      이 메서드는 DataFrame의 요약을 출력하고 None을 반환합니다.

  더 보기

  **[`DataFrame.describe`](pandas.DataFrame.describe.md#pandas.DataFrame.describe "pandas.DataFrame.describe")**
    DataFrame 열의 기술 통계량을 생성합니다.

  **[`DataFrame.memory_usage`](pandas.DataFrame.memory_usage.md#pandas.DataFrame.memory_usage "pandas.DataFrame.memory_usage")**
    DataFrame 열의 메모리 사용량입니다.

  예제

  ```python
  >>> int_values = [1, 2, 3, 4, 5]
  >>> text_values = ["alpha", "beta", "gamma", "delta", "epsilon"]
  >>> float_values = [0.0, 0.25, 0.5, 0.75, 1.0]
  >>> df = pd.DataFrame(
  ...     {
  ...         "int_col": int_values,
  ...         "text_col": text_values,
  ...         "float_col": float_values,
  ...     }
  ... )
  >>> df
      int_col text_col  float_col
  0        1    alpha       0.00
  1        2     beta       0.25
  2        3    gamma       0.50
  3        4    delta       0.75
  4        5  epsilon       1.00
  ```

  모든 열의 정보를 출력합니다.

  ```python
  >>> df.info(verbose=True)
  <class 'pandas.DataFrame'>
  RangeIndex: 5 entries, 0 to 4
  Data columns (total 3 columns):
   #   Column     Non-Null Count  Dtype
  ---  ------     --------------  -----
   0   int_col    5 non-null      int64
   1   text_col   5 non-null      str
   2   float_col  5 non-null      float64
  dtypes: float64(1), int64(1), str(1)
  memory usage: 278.0 bytes
  ```

  열별 정보 없이 열의 개수와 dtype에 대한 요약을 출력합니다.

  ```python
  >>> df.info(verbose=False)
  <class 'pandas.DataFrame'>
  RangeIndex: 5 entries, 0 to 4
  Columns: 3 entries, int_col to float_col
  dtypes: float64(1), int64(1), str(1)
  memory usage: 278.0 bytes
  ```

  DataFrame.info의 출력을 sys.stdout 대신 버퍼로 보내고, 버퍼 내용을 가져와 텍스트 파일에 씁니다.

  ```python
  >>> import io
  >>> buffer = io.StringIO()
  >>> df.info(buf=buffer)
  >>> s = buffer.getvalue()
  >>> with open("df_info.txt", "w", encoding="utf-8") as f:
  ...     f.write(s)
  260
  ```

  memory_usage 매개변수를 사용하면 심층 검사 모드를 쓸 수 있으며, 큰 DataFrame과 세밀한 메모리 최적화에 특히 유용합니다.

  ```python
  >>> random_strings_array = np.random.choice(["a", "b", "c"], 10**6)
  >>> df = pd.DataFrame(
  ...     {
  ...         "column_1": np.random.choice(["a", "b", "c"], 10**6),
  ...         "column_2": np.random.choice(["a", "b", "c"], 10**6),
  ...         "column_3": np.random.choice(["a", "b", "c"], 10**6),
  ...     }
  ... )
  >>> df.info()
  <class 'pandas.DataFrame'>
  RangeIndex: 1000000 entries, 0 to 999999
  Data columns (total 3 columns):
   #   Column    Non-Null Count    Dtype
  ---  ------    --------------    -----
   0   column_1  1000000 non-null  str
   1   column_2  1000000 non-null  str
   2   column_3  1000000 non-null  str
  dtypes: str(3)
  memory usage: 25.7 MB
  ```

  ```python
  >>> df.info(memory_usage="deep")
  <class 'pandas.DataFrame'>
  RangeIndex: 1000000 entries, 0 to 999999
  Data columns (total 3 columns):
   #   Column    Non-Null Count    Dtype
  ---  ------    --------------    -----
   0   column_1  1000000 non-null  str
   1   column_2  1000000 non-null  str
   2   column_3  1000000 non-null  str
  dtypes: str(3)
  memory usage: 25.7 MB
  ```
