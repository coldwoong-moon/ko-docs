<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.value_counts.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.value_counts

**DataFrame.value_counts(*subset=None*, *normalize=False*, *sort=True*, *ascending=False*, *dropna=True*)**
  DataFrame에서 서로 다른 각 행의 빈도를 담은 Series를 반환합니다.

  결과 Series의 인덱스는 DataFrame(또는 지정한 열의 부분 집합)에서 찾은 고유한 행 조합입니다. 기본적으로 개수는 내림차순으로 정렬되며, 어느 열에든 `NaN` 값이 있는 행은 제외됩니다.

  **매개변수:**
    **subset : Hashable 또는 이들의 시퀀스, optional**
      고유한 조합을 셀 때 사용할 열입니다.

    **normalize : bool, default False**
      빈도 대신 비율을 반환합니다.

    **sort : bool, default True**
      True이면 빈도를 기준으로 안정 정렬합니다. False이면 데이터의 순서를 유지합니다.

      버전 3.0.0에서 변경: 3.0.0 이전에는 `sort=False`이면 열의 값으로 정렬했습니다.

      버전 3.0.0에서 변경: 3.0.0 이전에는 정렬이 안정적이지 않았습니다.

    **ascending : bool, default False**
      오름차순으로 정렬합니다.

    **dropna : bool, default True**
      NA 값이 있는 행의 개수를 포함하지 않습니다.

  **반환값:**
    **Series**
      DataFrame에 있는 서로 다른 각 행의 빈도를 담은 Series입니다.

  더 보기

  **[`Series.value_counts`](pandas.Series.value_counts.md#pandas.Series.value_counts "pandas.Series.value_counts")**
    Series의 동등한 메서드입니다.

  비고

  반환되는 Series는 입력 열마다 레벨이 하나씩 있는 MultiIndex를 가지지만, 레이블이 하나이면 (다중이 아닌) Index를 가집니다. 기본적으로 NA 값이 하나라도 있는 행은 결과에서 제외됩니다. 기본적으로 결과 Series는 빈도의 내림차순으로 정렬되므로 첫 번째 요소가 가장 자주 나타나는 행입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"num_legs": [2, 4, 4, 6], "num_wings": [2, 0, 0, 0]},
  ...     index=["falcon", "dog", "cat", "ant"],
  ... )
  >>> df
          num_legs  num_wings
  falcon         2          2
  dog            4          0
  cat            4          0
  ant            6          0
  ```

  ```python
  >>> df.value_counts()
  num_legs  num_wings
  4         0            2
  2         2            1
  6         0            1
  Name: count, dtype: int64
  ```

  ```python
  >>> df.value_counts(sort=False)
  num_legs  num_wings
  2         2            1
  4         0            2
  6         0            1
  Name: count, dtype: int64
  ```

  ```python
  >>> df.value_counts(ascending=True)
  num_legs  num_wings
  2         2            1
  6         0            1
  4         0            2
  Name: count, dtype: int64
  ```

  ```python
  >>> df.value_counts(normalize=True)
  num_legs  num_wings
  4         0            0.50
  2         2            0.25
  6         0            0.25
  Name: proportion, dtype: float64
  ```

  dropna를 False로 설정하면 NA 값이 있는 행의 개수도 셀 수 있습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "first_name": ["John", "Anne", "John", "Beth"],
  ...         "middle_name": ["Smith", pd.NA, pd.NA, "Louise"],
  ...     }
  ... )
  >>> df
    first_name middle_name
  0       John       Smith
  1       Anne         NaN
  2       John         NaN
  3       Beth      Louise
  ```

  ```python
  >>> df.value_counts()
  first_name  middle_name
  John        Smith          1
  Beth        Louise         1
  Name: count, dtype: int64
  ```

  ```python
  >>> df.value_counts(dropna=False)
  first_name  middle_name
  John        Smith          1
  Anne        NaN            1
  John        NaN            1
  Beth        Louise         1
  Name: count, dtype: int64
  ```

  ```python
  >>> df.value_counts("first_name")
  first_name
  John    2
  Anne    1
  Beth    1
  Name: count, dtype: int64
  ```
