<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.drop

**DataFrame.drop(*labels=None*, *, *axis=0*, *index=None*, *columns=None*, *level=None*, *inplace=<no_default>*, *errors='raise'*)**
  행이나 열에서 지정한 레이블을 제거합니다.

  레이블 이름과 해당 축을 지정하거나, 인덱스 또는 열 이름을 직접 지정해 행이나 열을 제거합니다. 다중 인덱스를 사용할 때는 레벨을 지정해 서로 다른 레벨의 레이블을 제거할 수 있습니다. 이제 사용되지 않는 레벨에 관한 자세한 내용은 [사용자 가이드](../../user_guide/advanced.md#advanced-shown-levels)를 참고하세요.

  **매개변수:**
    **labels : 단일 레이블 또는 레이블의 이터러블**
      제거할 인덱스 또는 열 레이블입니다. 튜플은 단일 레이블로 사용되며 이터러블로 취급되지 않습니다.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      인덱스(0 또는 ‘index’)에서 레이블을 제거할지 열(1 또는 ‘columns’)에서 제거할지 지정합니다.

    **index : 단일 레이블 또는 레이블의 이터러블**
      axis를 지정하는 대신 사용합니다(`labels, axis=0`은 `index=labels`와 같습니다).

    **columns : 단일 레이블 또는 레이블의 이터러블**
      axis를 지정하는 대신 사용합니다(`labels, axis=1`은 `columns=labels`와 같습니다).

    **level : int or level name, optional**
      MultiIndex의 경우 레이블을 제거할 레벨입니다.

    **inplace : bool, default False**
      False이면 사본을 반환합니다. 그렇지 않으면 제자리에서 연산을 수행하고 None을 반환합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **errors : {‘ignore’, ‘raise’}, default ‘raise’**
      ‘ignore’이면 오류를 억제하고 존재하는 레이블만 삭제합니다.

  **반환값:**
    **DataFrame or None**
      DataFrame 또는 None을 반환합니다. 지정한 인덱스 또는 열 레이블이 제거된 DataFrame이거나, inplace=True이면 None입니다.

  **예외:**
    **KeyError**
      선택한 축에서 레이블 중 하나라도 찾을 수 없는 경우.

  더 보기

  **[`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")**
    레이블로 선택하기 위한 레이블 위치 기반 인덱서입니다.

  **[`DataFrame.dropna`](pandas.DataFrame.dropna.md#pandas.DataFrame.dropna "pandas.DataFrame.dropna")**
    주어진 축에서 데이터가 (전부 또는 하나라도) 결측인 레이블을 제외한 DataFrame을 반환합니다.

  **[`DataFrame.drop_duplicates`](pandas.DataFrame.drop_duplicates.md#pandas.DataFrame.drop_duplicates "pandas.DataFrame.drop_duplicates")**
    중복 행을 제거한 DataFrame을 반환하며, 선택적으로 특정 열만 고려합니다.

  **[`Series.drop`](pandas.Series.drop.md#pandas.Series.drop "pandas.Series.drop")**
    지정한 인덱스 레이블을 제거한 Series를 반환합니다.

  예제

  ```python
  >>> df = pd.DataFrame(np.arange(12).reshape(3, 4), columns=["A", "B", "C", "D"])
  >>> df
     A  B   C   D
  0  0  1   2   3
  1  4  5   6   7
  2  8  9  10  11
  ```

  열을 제거합니다.

  ```python
  >>> df.drop(["B", "C"], axis=1)
     A   D
  0  0   3
  1  4   7
  2  8  11
  ```

  ```python
  >>> df.drop(columns=["B", "C"])
     A   D
  0  0   3
  1  4   7
  2  8  11
  ```

  인덱스로 행을 제거합니다.

  ```python
  >>> df.drop([0, 1])
     A  B   C   D
  2  8  9  10  11
  ```

  MultiIndex DataFrame의 열 및/또는 행을 제거합니다.

  ```python
  >>> midx = pd.MultiIndex(
  ...     levels=[["llama", "cow", "falcon"], ["speed", "weight", "length"]],
  ...     codes=[[0, 0, 0, 1, 1, 1, 2, 2, 2], [0, 1, 2, 0, 1, 2, 0, 1, 2]],
  ... )
  >>> df = pd.DataFrame(
  ...     index=midx,
  ...     columns=["big", "small"],
  ...     data=[
  ...         [45, 30],
  ...         [200, 100],
  ...         [1.5, 1],
  ...         [30, 20],
  ...         [250, 150],
  ...         [1.5, 0.8],
  ...         [320, 250],
  ...         [1, 0.8],
  ...         [0.3, 0.2],
  ...     ],
  ... )
  >>> df
                  big     small
  llama   speed   45.0    30.0
          weight  200.0   100.0
          length  1.5     1.0
  cow     speed   30.0    20.0
          weight  250.0   150.0
          length  1.5     0.8
  falcon  speed   320.0   250.0
          weight  1.0     0.8
          length  0.3     0.2
  ```

  MultiIndex DataFrame에서 특정 인덱스 조합을 제거합니다. 즉, `'falcon'`과 `'weight'` 조합을 제거하며, 해당하는 행만 삭제됩니다.

  ```python
  >>> df.drop(index=("falcon", "weight"))
                  big     small
  llama   speed   45.0    30.0
          weight  200.0   100.0
          length  1.5     1.0
  cow     speed   30.0    20.0
          weight  250.0   150.0
          length  1.5     0.8
  falcon  speed   320.0   250.0
          length  0.3     0.2
  ```

  ```python
  >>> df.drop(index="cow", columns="small")
                  big
  llama   speed   45.0
          weight  200.0
          length  1.5
  falcon  speed   320.0
          weight  1.0
          length  0.3
  ```

  ```python
  >>> df.drop(index="length", level=1)
                  big     small
  llama   speed   45.0    30.0
          weight  200.0   100.0
  cow     speed   30.0    20.0
          weight  250.0   150.0
  falcon  speed   320.0   250.0
          weight  1.0     0.8
  ```
