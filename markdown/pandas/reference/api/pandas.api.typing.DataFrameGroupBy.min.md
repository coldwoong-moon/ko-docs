<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.min.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.min

**DataFrameGroupBy.min(*numeric_only=False*, *min_count=-1*, *skipna=True*, *engine=None*, *engine_kwargs=None*)**
  그룹 값의 최솟값을 계산합니다.

  각 그룹의 최솟값을 반환합니다. 결측값은 기본적으로 제외되지만, 이 동작은 `skipna` 매개변수로 제어할 수 있습니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

      버전 2.0.0에서 변경: numeric_only는 더 이상 `None`을 받지 않습니다.

    **min_count : int, default -1**
      연산을 수행하는 데 필요한 유효한 값의 개수입니다. NA가 아닌 값이 `min_count`개보다 적으면 결과는 NA입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 그룹 전체가 NA이고 `skipna`가 `True`이면 결과는 NA입니다.

      버전 3.0.0에서 변경.

    **engine : str, default None None**
      - `'cython'` : cython의 C 확장을 통해 롤링 apply를 실행합니다.
      - **`'numba'` : numba의 JIT 컴파일된 코드를 통해 롤링 apply를 실행합니다.**
          `raw`를 `True`로 설정한 경우에만 사용할 수 있습니다.
      - **`None` : 기본값은 `'cython'` 또는 전역 설정입니다. : 기본값은 `'cython'` 또는 전역 설정입니다.**
          `compute.use_numba`

    **engine_kwargs : dict, default None None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - **`'numba'` 엔진은 `nogil`**
          및 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`이며 `func`와 `apply` groupby 집계 모두에 적용됩니다.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 값에 대해 계산한 최솟값입니다.

  더 보기

  **[`Series.min`](pandas.Series.min.md)**
    요청한 축을 따라 값의 최솟값을 반환합니다.

  **[`DataFrame.min`](pandas.DataFrame.min.md)**
    요청한 축을 따라 값의 최솟값을 반환합니다.

  예제

  SeriesGroupBy의 경우:

  ```python
  >>> lst = ["a", "a", "b", "b"]
  >>> ser = pd.Series([1, 2, 3, 4], index=lst)
  >>> ser
  a    1
  a    2
  b    3
  b    4
  dtype: int64
  >>> ser.groupby(level=0).min()
  a    1
  b    3
  dtype: int64
  ```

  DataFrameGroupBy의 경우:

  ```python
  >>> data = [[1, 8, 2], [1, 2, 5], [2, 5, 8], [2, 6, 9]]
  >>> df = pd.DataFrame(
  ...     data,
  ...     columns=["a", "b", "c"],
  ...     index=["tiger", "leopard", "cheetah", "lion"],
  ... )
  >>> df
            a  b  c
    tiger   1  8  2
  leopard   1  2  5
  cheetah   2  5  8
     lion   2  6  9
  >>> df.groupby("a").min()
      b  c
  a
  1   2  2
  2   5  8
  ```
