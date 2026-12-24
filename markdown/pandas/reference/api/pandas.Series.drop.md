<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.drop.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.drop

**Series.drop(*labels=None*, *, *axis=0*, *index=None*, *columns=None*, *level=None*, *inplace=<no_default>*, *errors='raise'*)**
  지정한 인덱스 레이블을 제거한 Series를 반환합니다.

  지정한 인덱스 레이블을 기준으로 Series의 요소를 제거합니다. 다중 인덱스를 사용할 때는 레벨을 지정해 서로 다른 레벨의 레이블을 제거할 수 있습니다.

  **매개변수:**
    **labels : 단일 레이블 또는 리스트형 객체**
      삭제할 인덱스 레이블입니다.

    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **index : 단일 레이블 또는 리스트형 객체**
      Series에 적용할 때는 불필요하지만, ‘labels’ 대신 ‘index’를 사용할 수 있습니다.

    **columns : 단일 레이블 또는 리스트형 객체**
      Series에는 아무 변경도 가하지 않습니다. 대신 ‘index’나 ‘labels’를 사용하세요.

    **level : int or level name, optional**
      MultiIndex의 경우 레이블을 제거할 레벨입니다.

    **inplace : bool, default False**
      True이면 연산을 제자리에서 수행하고 None을 반환합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **errors : {‘ignore’, ‘raise’}, default ‘raise’**
      ‘ignore’이면 오류를 억제하고 존재하는 레이블만 삭제합니다.

  **반환값:**
    **Series or None**
      지정한 인덱스 레이블이 제거된 Series, 또는 `inplace=True`이면 None입니다.

  **예외:**
    **KeyError**
      인덱스에서 레이블을 하나도 찾지 못한 경우.

  더 보기

  **[`Series.reindex`](pandas.Series.reindex.md#pandas.Series.reindex "pandas.Series.reindex")**
    Series에서 지정한 인덱스 레이블만 반환합니다.

  **[`Series.dropna`](pandas.Series.dropna.md#pandas.Series.dropna "pandas.Series.dropna")**
    null 값이 없는 Series를 반환합니다.

  **[`Series.drop_duplicates`](pandas.Series.drop_duplicates.md#pandas.Series.drop_duplicates "pandas.Series.drop_duplicates")**
    중복 값을 제거한 Series를 반환합니다.

  **[`DataFrame.drop`](pandas.DataFrame.drop.md#pandas.DataFrame.drop "pandas.DataFrame.drop")**
    행이나 열에서 지정한 레이블을 제거합니다.

  예제

  ```python
  >>> s = pd.Series(data=np.arange(3), index=["A", "B", "C"])
  >>> s
  A  0
  B  1
  C  2
  dtype: int64
  ```

  레이블 B와 C 삭제하기

  ```python
  >>> s.drop(labels=["B", "C"])
  A  0
  dtype: int64
  ```

  MultiIndex Series에서 두 번째 레벨의 레이블 삭제하기

  ```python
  >>> midx = pd.MultiIndex(
  ...     levels=[["llama", "cow", "falcon"], ["speed", "weight", "length"]],
  ...     codes=[[0, 0, 0, 1, 1, 1, 2, 2, 2], [0, 1, 2, 0, 1, 2, 0, 1, 2]],
  ... )
  >>> s = pd.Series([45, 200, 1.2, 30, 250, 1.5, 320, 1, 0.3], index=midx)
  >>> s
  llama   speed      45.0
          weight    200.0
          length      1.2
  cow     speed      30.0
          weight    250.0
          length      1.5
  falcon  speed     320.0
          weight      1.0
          length      0.3
  dtype: float64
  ```

  ```python
  >>> s.drop(labels="weight", level=1)
  llama   speed      45.0
          length      1.2
  cow     speed      30.0
          length      1.5
  falcon  speed     320.0
          length      0.3
  dtype: float64
  ```
