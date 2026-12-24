<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.update.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.update

**DataFrame.update(*other*, *join='left'*, *overwrite=True*, *filter_func=None*, *errors='ignore'*)**
  다른 DataFrame의 NA가 아닌 값을 사용해 제자리에서 수정합니다.

  인덱스를 기준으로 정렬(맞춤)합니다. 반환 값은 없습니다.

  **매개변수:**
    **other : DataFrame 또는 DataFrame으로 강제 변환할 수 있는 객체**
      원본 DataFrame과 일치하는 인덱스/열 레이블이 적어도 하나 있어야 합니다. Series를 전달하면 name 어트리뷰트가 설정되어 있어야 하며, 이를 원본 DataFrame과 정렬(맞춤)할 열 이름으로 사용합니다.

    **join : {‘left’}, default ‘left’**
      원본 객체의 인덱스와 열을 유지하는 왼쪽 조인만 구현되어 있습니다.

    **overwrite : bool, default True**
      겹치는 키에서 NA가 아닌 값을 처리하는 방법입니다.

      - True: 원본 DataFrame의 값을 other의 값으로 덮어씁니다.
      - False: 원본 DataFrame에서 NA인 값만 업데이트합니다.

    **filter_func : callable(1d-array) -> bool 1차원 배열, optional**
      NA가 아닌 값을 대체하도록 선택할 수 있습니다. 업데이트해야 하는 값에 True를 반환합니다.

    **errors : {‘raise’, ‘ignore’}, default ‘ignore’**
      ‘raise’이면 DataFrame과 other의 같은 위치에 모두 NA가 아닌 데이터가 있을 때 ValueError가 발생합니다.

  **반환값:**
    **없음**
      이 메서드는 호출한 객체를 직접 변경합니다.

  **예외:**
    **ValueError**
      - errors=’raise’이고 겹치는 NA가 아닌 데이터가 있는 경우.
      - errors가 ‘ignore’도 ‘raise’도 아닌 경우.

    **NotImplementedError**
      - join != ‘left’인 경우.

  더 보기

  **[`dict.update`](../../../python/builtins/stdtypes.md#dict.update "(in Python v3.15)")**
    딕셔너리의 비슷한 메서드입니다.

  **[`DataFrame.merge`](pandas.DataFrame.merge.md#pandas.DataFrame.merge "pandas.DataFrame.merge")**
    열 대 열 연산에 사용합니다.

  비고

  1. other의 중복 인덱스는 지원되지 않으며 ValueError가 발생합니다.

  예제

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3], "B": [400, 500, 600]})
  >>> new_df = pd.DataFrame({"B": [4, 5, 6], "C": [7, 8, 9]})
  >>> df.update(new_df)
  >>> df
     A  B
  0  1  4
  1  2  5
  2  3  6
  ```

  업데이트해도 DataFrame의 길이는 늘어나지 않으며, 일치하는 인덱스/열 레이블의 값만 업데이트됩니다.

  ```python
  >>> df = pd.DataFrame({"A": ["a", "b", "c"], "B": ["x", "y", "z"]})
  >>> new_df = pd.DataFrame({"B": ["d", "e", "f", "g", "h", "i"]})
  >>> df.update(new_df)
  >>> df
     A  B
  0  a  d
  1  b  e
  2  c  f
  ```

  ```python
  >>> df = pd.DataFrame({"A": ["a", "b", "c"], "B": ["x", "y", "z"]})
  >>> new_df = pd.DataFrame({"B": ["d", "f"]}, index=[0, 2])
  >>> df.update(new_df)
  >>> df
     A  B
  0  a  d
  1  b  y
  2  c  f
  ```

  Series의 경우 name 어트리뷰트를 설정해야 합니다.

  ```python
  >>> df = pd.DataFrame({"A": ["a", "b", "c"], "B": ["x", "y", "z"]})
  >>> new_column = pd.Series(["d", "e", "f"], name="B")
  >>> df.update(new_column)
  >>> df
     A  B
  0  a  d
  1  b  e
  2  c  f
  ```

  other에 NaN이 있으면 원본 DataFrame에서 해당 값은 업데이트되지 않습니다.

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3], "B": [400.0, 500.0, 600.0]})
  >>> new_df = pd.DataFrame({"B": [4, np.nan, 6]})
  >>> df.update(new_df)
  >>> df
     A      B
  0  1    4.0
  1  2  500.0
  2  3    6.0
  ```
