<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.info.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.info

**Series.info(*verbose=None*, *buf=None*, *max_cols=None*, *memory_usage=None*, *show_counts=True*)**
  Series의 간결한 요약을 출력합니다.

  이 메서드는 인덱스 dtype, NA가 아닌 값, 메모리 사용량을 포함한 Series의 정보를 출력합니다.

  **매개변수:**
    **verbose : bool, optional**
      전체 요약을 출력할지 여부입니다. 기본적으로 `pandas.options.display.max_info_columns` 설정을 따릅니다.

    **buf : 쓰기 가능한 버퍼, defaults to sys.stdout**
      출력을 보낼 곳입니다. 기본적으로 sys.stdout에 출력합니다. 출력을 추가로 처리해야 하면 쓰기 가능한 버퍼를 전달하세요.

    **max_cols : int, optional**
      사용하지 않으며, DataFrame.info와의 호환성을 위해서만 존재합니다.

    **memory_usage : bool, str, optional**
      Series 요소(인덱스 포함)의 총 메모리 사용량을 표시할지 지정합니다. 기본적으로 `pandas.options.display.memory_usage` 설정을 따릅니다.

      True이면 항상 메모리 사용량을 표시합니다. False이면 메모리 사용량을 표시하지 않습니다. 값 ‘deep’은 “심층 검사를 사용하는 True”와 동등합니다. 메모리 사용량은 사람이 읽기 쉬운 단위(2진 표현)로 표시됩니다. 심층 검사를 사용하지 않으면, 대응하는 dtype의 값이 같은 양의 메모리를 소비한다고 가정하고 열 dtype과 행 수를 바탕으로 메모리를 추정합니다. 심층 메모리 검사를 사용하면 계산 자원을 들여 실제 메모리 사용량을 계산합니다. 자세한 내용은 [자주 묻는 질문](../../user_guide/gotchas.md#df-memory-usage)을 참고하세요.

    **show_counts : bool, optional**
      null이 아닌 값의 개수를 표시할지 여부입니다. 기본적으로 DataFrame이 `pandas.options.display.max_info_rows`와 `pandas.options.display.max_info_columns`보다 작을 때만 표시합니다. True이면 항상 개수를 표시하고, False이면 개수를 표시하지 않습니다.

  **반환값:**
    **없음**
      이 메서드는 Series의 요약을 출력하고 None을 반환합니다.

  더 보기

  **[`Series.describe`](pandas.Series.describe.md#pandas.Series.describe "pandas.Series.describe")**
    Series의 기술 통계량을 생성합니다.

  **[`Series.memory_usage`](pandas.Series.memory_usage.md#pandas.Series.memory_usage "pandas.Series.memory_usage")**
    Series의 메모리 사용량입니다.

  예제

  ```python
  >>> int_values = [1, 2, 3, 4, 5]
  >>> text_values = ["alpha", "beta", "gamma", "delta", "epsilon"]
  >>> s = pd.Series(text_values, index=int_values)
  >>> s.info()
  <class 'pandas.Series'>
  Index: 5 entries, 1 to 5
  Series name: None
  Non-Null Count  Dtype
  --------------  -----
  5 non-null      str
  dtypes: str(1)
  memory usage: 106.0 bytes
  ```

  값에 대한 정보를 제외한 요약을 출력합니다.

  ```python
  >>> s.info(verbose=False)
  <class 'pandas.Series'>
  Index: 5 entries, 1 to 5
  dtypes: str(1)
  memory usage: 106.0 bytes
  ```

  Series.info의 출력을 sys.stdout 대신 버퍼로 보내고, 버퍼 내용을 가져와 텍스트 파일에 씁니다.

  ```python
  >>> import io
  >>> buffer = io.StringIO()
  >>> s.info(buf=buffer)
  >>> s = buffer.getvalue()
  >>> with open("df_info.txt", "w", encoding="utf-8") as f:
  ...     f.write(s)
  260
  ```

  memory_usage 매개변수를 사용하면 심층 검사 모드를 쓸 수 있으며, 큰 Series와 세밀한 메모리 최적화에 특히 유용합니다.

  ```python
  >>> random_strings_array = np.random.choice(["a", "b", "c"], 10**6)
  >>> s = pd.Series(np.random.choice(["a", "b", "c"], 10**6))
  >>> s.info()
  <class 'pandas.Series'>
  RangeIndex: 1000000 entries, 0 to 999999
  Series name: None
  Non-Null Count    Dtype
  --------------    -----
  1000000 non-null  str
  dtypes: str(1)
  memory usage: 8.6 MB
  ```

  ```python
  >>> s.info(memory_usage="deep")
  <class 'pandas.Series'>
  RangeIndex: 1000000 entries, 0 to 999999
  Series name: None
  Non-Null Count    Dtype
  --------------    -----
  1000000 non-null  str
  dtypes: str(1)
  memory usage: 8.6 MB
  ```
