<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.std.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.std

**DataFrameGroupBy.std(*ddof=1*, *engine=None*, *engine_kwargs=None*, *numeric_only=False*, *skipna=True*)**
  결측값을 제외하고 그룹의 표준 편차를 계산합니다.

  여러 기준으로 그룹화하면 결과 인덱스는 MultiIndex가 됩니다.

  **매개변수:**
    **ddof : int, default 1**
      델타 자유도입니다. 계산에 사용하는 제수는 `N - ddof`이며, 여기서 `N`은 요소의 개수를 나타냅니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 연산을 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 연산을 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`입니다.

    **numeric_only : bool, default False**
      float, int 또는 boolean 데이터만 포함합니다.

      버전 2.0.0에서 변경: 이제 numeric_only의 기본값은 `False`입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 그룹 전체가 NA이면 결과는 NA입니다.

      버전 3.0.0에 추가.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 값의 표준 편차입니다.

  더 보기

  **[`Series.std`](pandas.Series.std.md)**
    Series에 std 함수를 적용합니다.

  **[`DataFrame.std`](pandas.DataFrame.std.md)**
    DataFrame의 각 행 또는 열에 std 함수를 적용합니다.

  비고

  `numpy.std`와 같은 동작을 얻으려면 `ddof=0`(기본값 `ddof=1` 대신)과 `skipna=False`를 사용하세요.

  예제

  SeriesGroupBy의 경우:

  ```python
  >>> lst = ["a", "a", "a", "b", "b", "b"]
  >>> ser = pd.Series([7, 2, 8, 4, 3, 3], index=lst)
  >>> ser
  a     7
  a     2
  a     8
  b     4
  b     3
  b     3
  dtype: int64
  >>> ser.groupby(level=0).std()
  a    3.21455
  b    0.57735
  dtype: float64
  ```

  DataFrameGroupBy의 경우:

  ```python
  >>> data = {"a": [1, 3, 5, 7, 7, 8, 3], "b": [1, 4, 8, 4, 4, 2, 1]}
  >>> df = pd.DataFrame(
  ...     data, index=["dog", "dog", "dog", "mouse", "mouse", "mouse", "mouse"]
  ... )
  >>> df
           a  b
    dog    1  1
    dog    3  4
    dog    5  8
  mouse    7  4
  mouse    7  4
  mouse    8  2
  mouse    3  1
  >>> df.groupby(level=0).std()
                a         b
  dog    2.000000  3.511885
  mouse  2.217356  1.500000
  ```
