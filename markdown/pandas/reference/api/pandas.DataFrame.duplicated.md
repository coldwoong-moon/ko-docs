<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.duplicated.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.duplicated

**DataFrame.duplicated(*subset=None*, *keep='first'*)**
  중복 행을 나타내는 불리언 Series를 반환합니다.

  요청한 열에서 같은 값이 두 번 이상 나타나면 행이 중복된 것으로 간주합니다. 특정 열만 고려하는 것은 선택 사항입니다.

  **매개변수:**
    **subset : column label or iterable of labels, optional**
      중복을 식별할 때 특정 열만 고려합니다. 기본적으로 모든 열을 사용합니다.

    **keep : {‘first’, ‘last’, False}, default ‘first’**
      어떤 중복을 표시할지(있는 경우) 결정합니다.

      - `first` : 첫 번째로 나타난 것을 제외한 중복을 `True`로 표시합니다.
      - `last` : 마지막으로 나타난 것을 제외한 중복을 `True`로 표시합니다.
      - False : 모든 중복을 `True`로 표시합니다.

  **반환값:**
    **Series**
      `keep`에 따라 각 행이 중복 행인지 나타내는 불리언 Series입니다.

  더 보기

  **[`Index.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)**
    인덱스의 동등한 메서드입니다.

  **[`Series.duplicated`](pandas.Series.duplicated.md#pandas.Series.duplicated "pandas.Series.duplicated")**
    Series의 동등한 메서드입니다.

  **[`Series.drop_duplicates`](pandas.Series.drop_duplicates.md#pandas.Series.drop_duplicates "pandas.Series.drop_duplicates")**
    Series에서 중복된 값을 제거합니다.

  **[`DataFrame.drop_duplicates`](pandas.DataFrame.drop_duplicates.md#pandas.DataFrame.drop_duplicates "pandas.DataFrame.drop_duplicates")**
    DataFrame에서 중복 값을 제거합니다.

  예제

  라면 평점을 담은 데이터셋을 생각해 봅시다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "brand": ["Yum Yum", "Yum Yum", "Indomie", "Indomie", "Indomie"],
  ...         "style": ["cup", "cup", "cup", "pack", "pack"],
  ...         "rating": [4, 4, 3.5, 15, 5],
  ...     }
  ... )
  >>> df
      brand style  rating
  0  Yum Yum   cup     4.0
  1  Yum Yum   cup     4.0
  2  Indomie   cup     3.5
  3  Indomie  pack    15.0
  4  Indomie  pack     5.0
  ```

  기본적으로 중복된 값의 각 집합에서 첫 번째로 나타난 것은 False로, 나머지는 모두 True로 설정됩니다.

  ```python
  >>> df.duplicated()
  0    False
  1     True
  2    False
  3    False
  4    False
  dtype: bool
  ```

  ‘last’를 사용하면 중복된 값의 각 집합에서 마지막으로 나타난 것은 False로, 나머지는 모두 True로 설정됩니다.

  ```python
  >>> df.duplicated(keep="last")
  0     True
  1    False
  2    False
  3    False
  4    False
  dtype: bool
  ```

  `keep`을 False로 설정하면 모든 중복이 True입니다.

  ```python
  >>> df.duplicated(keep=False)
  0     True
  1     True
  2    False
  3    False
  4    False
  dtype: bool
  ```

  특정 열에서 중복을 찾으려면 `subset`을 사용합니다.

  ```python
  >>> df.duplicated(subset=["brand"])
  0    False
  1     True
  2    False
  3     True
  4     True
  dtype: bool
  ```
