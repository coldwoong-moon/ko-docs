<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.idxmin.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.idxmin

**DataFrame.idxmin(*axis=0*, *skipna=True*, *numeric_only=False*)**
  요청한 축에서 최솟값이 처음 나타나는 인덱스를 반환합니다.

  NA/null 값은 제외됩니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      사용할 축입니다. 0 또는 ‘index’이면 행 방향, 1 또는 ‘columns’이면 열 방향입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. DataFrame 전체가 NA이거나, `skipna=False`이고 NA 값이 있으면 이 메서드는 `ValueError`를 발생시킵니다.

    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

  **반환값:**
    **Series**
      지정한 축을 따른 최솟값의 인덱스입니다.

  **예외:**
    **ValueError**
      - 행/열이 비어 있는 경우.

  더 보기

  **[`Series.idxmin`](pandas.Series.idxmin.md#pandas.Series.idxmin "pandas.Series.idxmin")**
    최소 요소의 인덱스를 반환합니다.

  비고

  이 메서드는 `ndarray.argmin`의 DataFrame 버전입니다.

  예제

  아르헨티나의 식품 소비량을 담은 데이터셋을 생각해 봅시다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "consumption": [10.51, 103.11, 55.48],
  ...         "co2_emissions": [37.2, 19.66, 1712],
  ...     },
  ...     index=["Pork", "Wheat Products", "Beef"],
  ... )
  ```

  ```python
  >>> df
                  consumption  co2_emissions
  Pork                  10.51         37.20
  Wheat Products       103.11         19.66
  Beef                  55.48       1712.00
  ```

  기본적으로 각 열에서 최솟값의 인덱스를 반환합니다.

  ```python
  >>> df.idxmin()
  consumption                Pork
  co2_emissions    Wheat Products
  dtype: str
  ```

  각 행에서 최솟값의 인덱스를 반환하려면 `axis="columns"`를 사용합니다.

  ```python
  >>> df.idxmin(axis="columns")
  Pork                consumption
  Wheat Products    co2_emissions
  Beef                consumption
  dtype: str
  ```
