<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.bfill.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.bfill

**DataFrame.bfill(*, *axis=None*, *inplace=False*, *limit=None*, *limit_area=None*)**
  다음 유효 관측값으로 빈 곳을 메워 NA/NaN 값을 채웁니다.

  이 메서드는 지정한 축을 따라 역방향으로 결측값을 채웁니다. 뒤쪽 위치의 null이 아닌 값을 NaN이 있는 앞쪽 위치로 전파합니다.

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

  **[`DataFrame.ffill`](pandas.DataFrame.ffill.md#pandas.DataFrame.ffill "pandas.DataFrame.ffill")**
    마지막 유효 관측값을 다음 유효 관측값까지 전파하여 NA/NaN 값을 채웁니다.

  예제

  Series의 경우:

  ```python
  >>> s = pd.Series([1, None, None, 2])
  >>> s.bfill()
  0    1.0
  1    2.0
  2    2.0
  3    2.0
  dtype: float64
  >>> s.bfill(limit=1)
  0    1.0
  1    NaN
  2    2.0
  3    2.0
  dtype: float64
  ```

  DataFrame을 사용하는 경우:

  ```python
  >>> df = pd.DataFrame({"A": [1, None, None, 4], "B": [None, 5, None, 7]})
  >>> df
        A     B
  0   1.0   NaN
  1   NaN   5.0
  2   NaN   NaN
  3   4.0   7.0
  >>> df.bfill()
        A     B
  0   1.0   5.0
  1   4.0   5.0
  2   4.0   7.0
  3   4.0   7.0
  >>> df.bfill(limit=1)
        A     B
  0   1.0   5.0
  1   NaN   5.0
  2   4.0   7.0
  3   4.0   7.0
  ```
