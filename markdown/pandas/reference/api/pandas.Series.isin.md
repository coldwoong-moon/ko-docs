<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.isin

**Series.isin(*values*)**
  Series의 요소가 values에 포함되어 있는지를 나타냅니다.

  Series의 각 요소가 전달된 values 시퀀스의 요소와 정확히 일치하는지를 나타내는 불리언 Series를 반환합니다.

  **매개변수:**
    **values : set or list-like**
      검사할 값의 시퀀스입니다. 단일 문자열을 전달하면 `TypeError`가 발생합니다. 대신 단일 문자열을 요소가 하나인 리스트로 바꾸세요.

  **반환값:**
    **Series**
      각 요소가 values에 있는지를 나타내는 불리언 Series입니다.

  **예외:**
    **TypeError**
      - values가 문자열인 경우

  더 보기

  **[`DataFrame.isin`](pandas.DataFrame.isin.md#pandas.DataFrame.isin "pandas.DataFrame.isin")**
    DataFrame의 동등한 메서드입니다.

  예제

  ```python
  >>> s = pd.Series(
  ...     ["llama", "cow", "llama", "beetle", "llama", "hippo"], name="animal"
  ... )
  >>> s.isin(["cow", "llama"])
  0     True
  1     True
  2     True
  3    False
  4     True
  5    False
  Name: animal, dtype: bool
  ```

  불리언 값을 반전하려면 `~` 연산자를 사용합니다.

  ```python
  >>> ~s.isin(["cow", "llama"])
  0    False
  1    False
  2    False
  3     True
  4    False
  5     True
  Name: animal, dtype: bool
  ```

  `s.isin('llama')`처럼 단일 문자열을 전달하면 오류가 발생합니다. 대신 요소가 하나인 리스트를 사용하세요.

  ```python
  >>> s.isin(["llama"])
  0     True
  1    False
  2     True
  3    False
  4     True
  5    False
  Name: animal, dtype: bool
  ```

  문자열과 정수는 서로 구별되므로 비교할 수 없습니다.

  ```python
  >>> pd.Series([1]).isin(["1"])
  0    False
  dtype: bool
  >>> pd.Series([1.1]).isin(["1.1"])
  0    False
  dtype: bool
  ```
