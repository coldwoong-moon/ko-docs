<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.ffill.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.ffill

**DataFrame.ffill(*, *axis=None*, *inplace=False*, *limit=None*, *limit_area=None*)**
  마지막 유효 관측값을 다음 유효 관측값까지 전파하여 NA/NaN 값을 채웁니다.

  이 메서드는 순방향 채우기로 결측값을 채웁니다. 마지막 유효한 관측값을 앞으로 전파해 간격을 메웁니다.

  **매개변수:**
    **axis : Series는 {0 or ‘index’}, DataFrame은 {0 or ‘index’, 1 or ‘columns’}**
      결측값을 채울 축입니다. Series에서는 이 매개변수를 사용하지 않으며 기본값은 0입니다.

    **inplace : bool, default False**
      True이면 제자리에서 채웁니다. 참고: 이렇게 하면 이 객체에 대한 다른 뷰(예: DataFrame의 열에 대한 복사 없는 슬라이스)도 수정됩니다.

    **limit : int, default None**
      채울 연속된 NaN 값의 최대 개수입니다. 즉, 연속된 NaN이 이 개수보다 많은 간격은 일부만 채워집니다. None이 아니면 0보다 커야 합니다.

    **limit_area : {None, ‘inside’, ‘outside’}, default None**
      유효한 값에 대한 상대적 위치를 기준으로 채울 NaN을 제한합니다.

      - `None`: 채우기를 제한하지 않습니다.
      - ‘inside’: 유효한 값으로 둘러싸인 NaN만 채웁니다(보간).
      - ‘outside’: 유효한 값 바깥의 NaN만 채웁니다(외삽).

      버전 2.2.0에 추가.

  **반환값:**
    **Series/DataFrame**
      결측값이 채워진 객체입니다.

  더 보기

  **[`DataFrame.bfill`](pandas.DataFrame.bfill.md#pandas.DataFrame.bfill "pandas.DataFrame.bfill")**
    다음 유효 관측값으로 빈 곳을 메워 NA/NaN 값을 채웁니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [
  ...         [np.nan, 2, np.nan, 0],
  ...         [3, 4, np.nan, 1],
  ...         [np.nan, np.nan, np.nan, np.nan],
  ...         [np.nan, 3, np.nan, 4],
  ...     ],
  ...     columns=list("ABCD"),
  ... )
  >>> df
       A    B   C    D
  0  NaN  2.0 NaN  0.0
  1  3.0  4.0 NaN  1.0
  2  NaN  NaN NaN  NaN
  3  NaN  3.0 NaN  4.0
  ```

  ```python
  >>> df.ffill()
       A    B   C    D
  0  NaN  2.0 NaN  0.0
  1  3.0  4.0 NaN  1.0
  2  3.0  4.0 NaN  1.0
  3  3.0  3.0 NaN  4.0
  ```

  ```python
  >>> ser = pd.Series([1, np.nan, 2, 3])
  >>> ser.ffill()
  0   1.0
  1   1.0
  2   2.0
  3   3.0
  dtype: float64
  ```
