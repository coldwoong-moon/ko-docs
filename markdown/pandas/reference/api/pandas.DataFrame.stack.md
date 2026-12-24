<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.stack

**DataFrame.stack(*level=-1*, *dropna=<no_default>*, *sort=<no_default>*, *future_stack=True*)**
  지정한 레벨을 열에서 인덱스로 쌓습니다.

  현재 DataFrame보다 하나 이상의 가장 안쪽 레벨이 새로 추가된 다중 레벨 인덱스를 가지도록 재구성한 DataFrame 또는 Series를 반환합니다. 새로운 가장 안쪽 레벨은 현재 DataFrame의 열을 피벗하여 만듭니다.

  - 열이 단일 레벨이면 출력은 Series입니다.
  - 열이 여러 레벨이면 지정한 레벨에서 새 인덱스 레벨을 가져오며 출력은 DataFrame입니다.

  **매개변수:**
    **level : int, str, list, default -1**
      열 축에서 인덱스 축으로 쌓을 레벨입니다. 하나의 인덱스나 레이블, 또는 인덱스나 레이블의 리스트로 정의합니다.

    **dropna : bool, default True**
      결과 DataFrame/Series에서 결측값이 있는 행을 삭제할지 여부입니다. 열 레벨을 인덱스 축으로 쌓으면 원본 DataFrame에 없는 인덱스와 열 값의 조합이 만들어질 수 있습니다. 예제 절을 참고하세요.

      버전 3.0부터 폐지됨: 이 매개변수는 사용 중단되었으며 pandas의 향후 버전에서 제거될 예정입니다.

    **sort : bool, default True**
      결과 MultiIndex의 레벨을 정렬할지 여부입니다.

      버전 3.0부터 폐지됨: 이 매개변수는 사용 중단되었으며 pandas의 향후 버전에서 제거될 예정입니다.

    **future_stack : bool, default True**
      새로운 stack 구현을 사용할지 여부입니다. pandas 3.0부터 이것이 기본값입니다. True이면 dropna와 sort는 결과에 영향을 주지 않으며 지정하지 않은 상태로 두어야 합니다. 자세한 내용은 [pandas 2.1.0 릴리스 노트](../../whatsnew/v2.1.0.md#whatsnew-210-enhancements-new-stack)를 참고하세요.

      버전 3.0부터 폐지됨: 이 매개변수는 사용 중단되었으며 pandas의 향후 버전에서 제거될 예정입니다.

  **반환값:**
    **DataFrame or Series**
      쌓은 DataFrame 또는 Series입니다.

  더 보기

  **[`DataFrame.unstack`](pandas.DataFrame.unstack.md#pandas.DataFrame.unstack "pandas.DataFrame.unstack")**
    지정한 레벨을 인덱스 축에서 열 축으로 펼칩니다.

  **[`DataFrame.pivot`](pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")**
    DataFrame을 긴 형식에서 넓은 형식으로 재구성합니다.

  **[`DataFrame.pivot_table`](pandas.DataFrame.pivot_table.md#pandas.DataFrame.pivot_table "pandas.DataFrame.pivot_table")**
    스프레드시트 스타일의 피벗 테이블을 DataFrame으로 만듭니다.

  비고

  이 함수의 이름은 가로로 나란히 놓여 있던 책 모음(DataFrame의 열)을 세로로 차곡차곡 쌓도록(DataFrame의 인덱스) 재배치하는 것에 빗대어 지었습니다.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-stacking)를 참고하세요.

  예제

  **단일 레벨 열**

  ```python
  >>> df_single_level_cols = pd.DataFrame(
  ...     [[0, 1], [2, 3]], index=["cat", "dog"], columns=["weight", "height"]
  ... )
  ```

  열 축이 단일 레벨인 DataFrame을 쌓으면 Series를 반환합니다.

  ```python
  >>> df_single_level_cols
       weight height
  cat       0      1
  dog       2      3
  >>> df_single_level_cols.stack()
  cat  weight    0
       height    1
  dog  weight    2
       height    3
  dtype: int64
  ```

  **다중 레벨 열: 간단한 경우**

  ```python
  >>> multicol1 = pd.MultiIndex.from_tuples(
  ...     [("weight", "kg"), ("weight", "pounds")]
  ... )
  >>> df_multi_level_cols1 = pd.DataFrame(
  ...     [[1, 2], [2, 4]], index=["cat", "dog"], columns=multicol1
  ... )
  ```

  열 축이 다중 레벨인 DataFrame을 쌓습니다.

  ```python
  >>> df_multi_level_cols1
       weight
           kg    pounds
  cat       1        2
  dog       2        4
  >>> df_multi_level_cols1.stack()
              weight
  cat kg           1
      pounds       2
  dog kg           2
      pounds       4
  ```

  **결측값**

  ```python
  >>> multicol2 = pd.MultiIndex.from_tuples([("weight", "kg"), ("height", "m")])
  >>> df_multi_level_cols2 = pd.DataFrame(
  ...     [[1.0, 2.0], [3.0, 4.0]], index=["cat", "dog"], columns=multicol2
  ... )
  ```

  열이 다중 레벨인 DataFrame을 쌓으면 대개 원본 DataFrame보다 값이 많아지므로 결측값이 생기는 경우가 흔합니다. 결측값은 NaN으로 채워집니다.

  ```python
  >>> df_multi_level_cols2
      weight height
          kg      m
  cat    1.0    2.0
  dog    3.0    4.0
  >>> df_multi_level_cols2.stack()
          weight  height
  cat kg     1.0     NaN
      m      NaN     2.0
  dog kg     3.0     NaN
      m      NaN     4.0
  ```

  **쌓을 레벨 지정**

  첫 번째 매개변수는 쌓을 레벨을 제어합니다.

  ```python
  >>> df_multi_level_cols2.stack(0)
               kg    m
  cat weight  1.0  NaN
      height  NaN  2.0
  dog weight  3.0  NaN
      height  NaN  4.0
  >>> df_multi_level_cols2.stack([0, 1])
  cat  weight  kg    1.0
       height  m     2.0
  dog  weight  kg    3.0
       height  m     4.0
  dtype: float64
  ```
