<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isin.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.isin

**DataFrame.isin(*values*)**
  DataFrame의 각 요소가 값들에 포함되는지 여부입니다.

  같은 형상의 불리언 값 DataFrame을 반환합니다. 요소가 `values`의 대응하는 구조에 있으면 True, 그렇지 않으면 False입니다. `values`는 리스트, 딕셔너리, Series 또는 DataFrame일 수 있으며, 정렬(맞춤) 규칙은 그 타입에 따라 달라집니다.

  **매개변수:**
    **values : iterable, Series, DataFrame or dict**
      모든 레이블이 일치하는 위치에서만 결과가 true입니다. values가 Series이면 레이블은 인덱스입니다. values가 딕셔너리이면 키는 열 이름이어야 하며 열 이름과 일치해야 합니다. values가 DataFrame이면 인덱스와 열 레이블이 모두 일치해야 합니다.

  **반환값:**
    **DataFrame**
      DataFrame의 각 요소가 values에 포함되어 있는지 보여 주는 불리언 DataFrame입니다.

  더 보기

  **[`DataFrame.eq`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eq.html)**
    DataFrame의 동등성을 검사합니다.

  **[`Series.isin`](pandas.Series.isin.md#pandas.Series.isin "pandas.Series.isin")**
    Series의 동등한 메서드입니다.

  **[`Series.str.contains`](pandas.Series.str.contains.md#pandas.Series.str.contains "pandas.Series.str.contains")**
    패턴 또는 정규식이 Series 또는 Index의 문자열 안에 포함되어 있는지 검사합니다.

  비고

  DataFrame의 요소를 포함하는지 확인할 때 values를 순회하는 데 (`__contains__`가 아니라) `__iter__`를 사용합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"num_legs": [2, 4], "num_wings": [2, 0]}, index=["falcon", "dog"]
  ... )
  >>> df
          num_legs  num_wings
  falcon         2          2
  dog            4          0
  ```

  `values`가 리스트이면 DataFrame의 모든 값이 리스트에 있는지 확인합니다(다리나 날개가 0개 또는 2개인 동물 찾기).

  ```python
  >>> df.isin([0, 2])
          num_legs  num_wings
  falcon      True       True
  dog        False       True
  ```

  `values`가 DataFrame에 *없는지* 확인하려면 `~` 연산자를 사용합니다.

  ```python
  >>> ~df.isin([0, 2])
          num_legs  num_wings
  falcon     False      False
  dog         True      False
  ```

  `values`가 딕셔너리이면 각 열에 대해 개별적으로 확인할 값을 전달할 수 있습니다.

  ```python
  >>> df.isin({"num_wings": [0, 3]})
          num_legs  num_wings
  falcon     False      False
  dog        False       True
  ```

  `values`가 Series 또는 DataFrame이면 인덱스와 열이 일치해야 합니다. other의 다리 수를 기준으로 ‘falcon’은 일치하지 않는다는 점에 유의하세요.

  ```python
  >>> other = pd.DataFrame(
  ...     {"num_legs": [8, 3], "num_wings": [0, 2]}, index=["spider", "falcon"]
  ... )
  >>> df.isin(other)
          num_legs  num_wings
  falcon     False       True
  dog        False      False
  ```
