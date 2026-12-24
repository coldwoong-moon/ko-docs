<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.value_counts

**Series.value_counts(*normalize=False*, *sort=True*, *ascending=False*, *bins=None*, *dropna=True*)**
  고유한 값의 개수를 담은 Series를 반환합니다.

  결과 객체는 내림차순이므로 첫 번째 요소가 가장 자주 나타나는 요소입니다. 기본적으로 NA 값은 제외합니다.

  **매개변수:**
    **normalize : bool, default False**
      True이면 반환되는 객체에 고유값의 상대 빈도가 담깁니다.

    **sort : bool, default True**
      True이면 빈도를 기준으로 안정 정렬합니다. False이면 데이터의 순서를 유지합니다.

      버전 3.0.0에서 변경: 3.0.0 이전에는 정렬이 안정적이지 않았습니다.

    **ascending : bool, default False**
      오름차순으로 정렬합니다.

    **bins : int, optional**
      값을 세는 대신 반열린 구간으로 묶습니다. `pd.cut`을 편리하게 쓰기 위한 것이며, 숫자 데이터에만 동작합니다.

    **dropna : bool, default True**
      NaN의 개수를 포함하지 않습니다.

  **반환값:**
    **Series**
      고유값의 개수를 담은 Series입니다.

  더 보기

  **[`Series.count`](pandas.Series.count.md#pandas.Series.count "pandas.Series.count")**
    Series에서 NA가 아닌 요소의 개수입니다.

  **[`DataFrame.count`](pandas.DataFrame.count.md#pandas.DataFrame.count "pandas.DataFrame.count")**
    DataFrame에서 NA가 아닌 요소의 개수입니다.

  **[`DataFrame.value_counts`](pandas.DataFrame.value_counts.md#pandas.DataFrame.value_counts "pandas.DataFrame.value_counts")**
    DataFrame의 동등한 메서드입니다.

  예제

  ```python
  >>> index = pd.Index([3, 1, 2, 3, 4, np.nan])
  >>> index.value_counts()
  3.0    2
  1.0    1
  2.0    1
  4.0    1
  Name: count, dtype: int64
  ```

  normalize를 True로 설정하면 모든 값을 값의 합으로 나눈 상대 빈도를 반환합니다.

  ```python
  >>> s = pd.Series([3, 1, 2, 3, 4, np.nan])
  >>> s.value_counts(normalize=True)
  3.0    0.4
  1.0    0.2
  2.0    0.2
  4.0    0.2
  Name: proportion, dtype: float64
  ```

  **bins**

  구간은 연속형 변수를 범주형 변수로 바꿀 때 유용할 수 있습니다. 값의 고유한 출현 횟수를 세는 대신 인덱스를 지정한 개수의 반열린 구간으로 나눕니다.

  ```python
  >>> s.value_counts(bins=3)
  (0.996, 2.0]    2
  (2.0, 3.0]      2
  (3.0, 4.0]      1
  Name: count, dtype: int64
  ```

  **dropna**

  dropna를 False로 설정하면 NaN 인덱스 값도 볼 수 있습니다.

  ```python
  >>> s.value_counts(dropna=False)
  3.0    2
  1.0    1
  2.0    1
  4.0    1
  NaN    1
  Name: count, dtype: int64
  ```

  **범주형 Dtype**

  범주형 타입의 행은 범주와 순서가 같으면 한 그룹으로 셉니다. 아래 예에서 `a`, `c`, `d`는 모두 데이터 타입이 `category`로 같지만, `a`의 범주가 다르므로 `c`와 `d`만 한 그룹으로 셉니다.

  ```python
  >>> df = pd.DataFrame({"a": [1], "b": ["2"], "c": [3], "d": [3]})
  >>> df = df.astype({"a": "category", "c": "category", "d": "category"})
  >>> df
     a  b  c  d
  0  1  2  3  3
  ```

  ```python
  >>> df.dtypes
  a    category
  b      str
  c    category
  d    category
  dtype: object
  ```

  ```python
  >>> df.dtypes.value_counts()
  category    2
  category    1
  str         1
  Name: count, dtype: int64
  ```
