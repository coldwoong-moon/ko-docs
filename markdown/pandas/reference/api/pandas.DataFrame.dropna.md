<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.dropna

**DataFrame.dropna(*, *axis=0*, *how=<no_default>*, *thresh=<no_default>*, *subset=None*, *inplace=<no_default>*, *ignore_index=False*)**
  결측값을 제거합니다.

  어떤 값을 결측으로 간주하는지와 결측 데이터를 다루는 방법에 대한 자세한 내용은 [사용자 안내서](../../user_guide/missing_data.md#missing-data)를 참고하세요.

  **매개변수:**
    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      결측값을 포함하는 행을 제거할지 열을 제거할지 결정합니다.

      - 0 또는 ‘index’ : 결측값을 포함하는 행을 제거합니다.
      - 1 또는 ‘columns’ : 결측값을 포함하는 열을 제거합니다.

      축은 하나만 허용됩니다.

    **how : {‘any’, ‘all’}, default ‘any’**
      NA가 하나 이상 있을 때 또는 모두 NA일 때 DataFrame에서 행이나 열을 제거할지 결정합니다.

      - ‘any’ : NA 값이 하나라도 있으면 해당 행이나 열을 제거합니다.
      - ‘all’ : 모든 값이 NA이면 해당 행이나 열을 제거합니다.

    **thresh : int, optional**
      지정한 수만큼의 NA가 아닌 값을 요구합니다. how와 함께 사용할 수 없습니다.

    **subset : column label or iterable of labels, optional**
      고려할 다른 축의 레이블입니다. 예를 들어 행을 제거하는 경우 포함할 열의 리스트가 됩니다.

    **inplace : bool, default False**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **ignore_index : bool, default `False`**
      `True`이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

      버전 2.0.0에 추가.

  **반환값:**
    **DataFrame or None**
      NA 항목이 제거된 DataFrame이거나, `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.isna`](pandas.DataFrame.isna.md#pandas.DataFrame.isna "pandas.DataFrame.isna")**
    결측값을 나타냅니다.

  **[`DataFrame.notna`](pandas.DataFrame.notna.md#pandas.DataFrame.notna "pandas.DataFrame.notna")**
    존재하는(결측이 아닌) 값을 나타냅니다.

  **[`DataFrame.fillna`](pandas.DataFrame.fillna.md#pandas.DataFrame.fillna "pandas.DataFrame.fillna")**
    결측값을 대체합니다.

  **[`Series.dropna`](pandas.Series.dropna.md#pandas.Series.dropna "pandas.Series.dropna")**
    결측값을 제거합니다.

  **[`Index.dropna`](https://pandas.pydata.org/docs/reference/api/pandas.Index.dropna.html)**
    결측 인덱스를 삭제합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "name": ["Alfred", "Batman", "Catwoman"],
  ...         "toy": [np.nan, "Batmobile", "Bullwhip"],
  ...         "born": [pd.NaT, pd.Timestamp("1940-04-25"), pd.NaT],
  ...     }
  ... )
  >>> df
         name        toy       born
  0    Alfred        NaN        NaT
  1    Batman  Batmobile 1940-04-25
  2  Catwoman   Bullwhip        NaT
  ```

  요소가 하나 이상 결측인 행을 제거합니다.

  ```python
  >>> df.dropna()
       name        toy       born
  1  Batman  Batmobile 1940-04-25
  ```

  요소가 하나 이상 결측인 열을 제거합니다.

  ```python
  >>> df.dropna(axis="columns")
         name
  0    Alfred
  1    Batman
  2  Catwoman
  ```

  모든 요소가 결측인 행을 제거합니다.

  ```python
  >>> df.dropna(how="all")
         name        toy       born
  0    Alfred        NaN        NaT
  1    Batman  Batmobile 1940-04-25
  2  Catwoman   Bullwhip        NaT
  ```

  NA가 아닌 값이 2개 이상인 행만 유지합니다.

  ```python
  >>> df.dropna(thresh=2)
         name        toy       born
  1    Batman  Batmobile 1940-04-25
  2  Catwoman   Bullwhip        NaT
  ```

  결측값을 찾을 열을 정의합니다.

  ```python
  >>> df.dropna(subset=["name", "toy"])
         name        toy       born
  1    Batman  Batmobile 1940-04-25
  2  Catwoman   Bullwhip        NaT
  ```
