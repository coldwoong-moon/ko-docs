<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.map.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.map

**DataFrame.map(*func*, *na_action=None*, *kwargs*)**
  DataFrame에 함수를 요소별로 적용합니다.

  버전 2.1.0에 추가: DataFrame.applymap은 사용 중단되고 DataFrame.map으로 이름이 바뀌었습니다.

  이 메서드는 스칼라를 받아 스칼라를 반환하는 함수를 DataFrame의 모든 요소에 적용합니다.

  **매개변수:**
    **func : callable**
      단일 값을 받아 단일 값을 반환하는 Python 함수입니다.

    **na_action : {None, ‘ignore’}, default None**
      ‘ignore’이면 NaN 값을 func에 전달하지 않고 그대로 전파합니다.

    **kwargs**
      func에 키워드 인수로 전달할 추가 키워드 인수입니다.

  **반환값:**
    **DataFrame**
      변환된 DataFrame입니다.

  더 보기

  **[`DataFrame.apply`](pandas.DataFrame.apply.md#pandas.DataFrame.apply "pandas.DataFrame.apply")**
    DataFrame의 입력 축을 따라 함수를 적용합니다.

  **[`DataFrame.replace`](pandas.DataFrame.replace.md#pandas.DataFrame.replace "pandas.DataFrame.replace")**
    to_replace에 주어진 값을 value로 바꿉니다.

  **[`Series.map`](pandas.Series.map.md#pandas.Series.map "pandas.Series.map")**
    Series에 함수를 요소별로 적용합니다.

  예제

  ```python
  >>> df = pd.DataFrame([[1, 2.12], [3.356, 4.567]])
  >>> df
         0      1
  0  1.000  2.120
  1  3.356  4.567
  ```

  ```python
  >>> df.map(lambda x: len(str(x)))
     0  1
  0  3  4
  1  5  5
  ```

  Series.map과 마찬가지로 NA 값을 무시할 수 있습니다.

  ```python
  >>> df_copy = df.copy()
  >>> df_copy.iloc[0, 0] = pd.NA
  >>> df_copy.map(lambda x: len(str(x)), na_action="ignore")
       0  1
  0  NaN  4
  1  5.0  5
  ```

  lambda 함수가 아닌 함수에도 map을 사용할 수 있습니다.

  ```python
  >>> df.map(round, ndigits=1)
       0    1
  0  1.0  2.1
  1  3.4  4.6
  ```

  func의 벡터화된 버전이 있는 경우가 많으며, 그쪽이 훨씬 빠릅니다. 다음과 같이 각 숫자를 요소별로 제곱할 수 있습니다.

  ```python
  >>> df.map(lambda x: x**2)
             0          1
  0   1.000000   4.494400
  1  11.262736  20.857489
  ```

  하지만 이런 경우에는 map을 사용하지 않는 것이 좋습니다.

  ```python
  >>> df**2
             0          1
  0   1.000000   4.494400
  1  11.262736  20.857489
  ```
