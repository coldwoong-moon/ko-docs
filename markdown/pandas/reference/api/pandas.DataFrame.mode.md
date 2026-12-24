<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mode.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.mode

**DataFrame.mode(*axis=0*, *numeric_only=False*, *dropna=True*)**
  선택한 축을 따라 각 요소의 최빈값을 가져옵니다.

  값 집합의 최빈값은 가장 자주 나타나는 값입니다. 값이 여러 개일 수도 있습니다.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      최빈값을 찾을 때 순회할 축입니다.

      - 0 또는 ‘index’ : 각 열의 최빈값을 구합니다.
      - 1 또는 ‘columns’ : 각 행의 최빈값을 구합니다.

    **numeric_only : bool, default False**
      True이면 숫자 열에만 적용합니다.

    **dropna : bool, default True**
      NaN/NaT의 개수를 고려하지 않습니다.

  **반환값:**
    **DataFrame**
      각 열 또는 행의 최빈값입니다.

  더 보기

  **[`Series.mode`](pandas.Series.mode.md#pandas.Series.mode "pandas.Series.mode")**
    Series에서 빈도가 가장 높은 값을 반환합니다.

  **[`Series.value_counts`](pandas.Series.value_counts.md#pandas.Series.value_counts "pandas.Series.value_counts")**
    Series에 있는 값의 개수를 반환합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [
  ...         ("bird", 2, 2),
  ...         ("mammal", 4, np.nan),
  ...         ("arthropod", 8, 0),
  ...         ("bird", 2, np.nan),
  ...     ],
  ...     index=("falcon", "horse", "spider", "ostrich"),
  ...     columns=("species", "legs", "wings"),
  ... )
  >>> df
             species  legs  wings
  falcon        bird     2    2.0
  horse       mammal     4    NaN
  spider   arthropod     8    0.0
  ostrich       bird     2    NaN
  ```

  기본적으로 결측값은 고려하지 않으며, wings의 최빈값은 0과 2 둘 다입니다. 결과 DataFrame에 행이 두 개 있으므로 `species`와 `legs`의 두 번째 행에는 `NaN`이 들어갑니다.

  ```python
  >>> df.mode()
    species  legs  wings
  0    bird   2.0    0.0
  1     NaN   NaN    2.0
  ```

  `dropna=False`로 설정하면 `NaN` 값을 고려하며, wings의 경우처럼 최빈값이 될 수 있습니다.

  ```python
  >>> df.mode(dropna=False)
    species  legs  wings
  0    bird     2    NaN
  ```

  `numeric_only=True`로 설정하면 숫자 열의 최빈값만 계산하고 다른 타입의 열은 무시합니다.

  ```python
  >>> df.mode(numeric_only=True)
     legs  wings
  0   2.0    0.0
  1   NaN    2.0
  ```

  행이 아니라 열에 걸쳐 최빈값을 계산하려면 axis 매개변수를 사용하세요.

  ```python
  >>> df.mode(axis="columns", numeric_only=True)
             0    1
  falcon   2.0  NaN
  horse    4.0  NaN
  spider   0.0  8.0
  ostrich  2.0  NaN
  ```
