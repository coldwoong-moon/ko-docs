<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.mean.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.mean

**DataFrameGroupBy.mean(*numeric_only=False*, *skipna=True*, *engine=None*, *engine_kwargs=None*)**
  결측값을 제외하고 그룹의 평균을 계산합니다.

  각 그룹의 산술 평균을 반환합니다. 그룹 전체가 NA가 아닌 한 결측값은 무시됩니다. 그룹 전체가 NA이면 그 그룹의 결과는 NA입니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

      버전 2.0.0에서 변경: numeric_only는 더 이상 `None`을 받지 않으며 기본값은 `False`입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. 그룹 전체가 NA이면 결과는 NA입니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 연산을 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 연산을 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`입니다.

  **반환값:**
    **pandas.Series or pandas.DataFrame**
      각 그룹 안의 값의 평균입니다. 호출자와 객체 타입이 같습니다.

  더 보기

  **[`Series.mean`](pandas.Series.mean.md)**
    Series에 mean 함수를 적용합니다.

  **[`DataFrame.mean`](pandas.DataFrame.mean.md)**
    DataFrame의 각 행 또는 열에 mean 함수를 적용합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"A": [1, 1, 2, 1, 2], "B": [np.nan, 2, 3, 4, 5], "C": [1, 2, 1, 1, 2]},
  ...     columns=["A", "B", "C"],
  ... )
  ```

  한 열로 그룹화하고 각 그룹에서 나머지 열의 평균을 반환합니다.

  ```python
  >>> df.groupby("A").mean()
       B         C
  A
  1  3.0  1.333333
  2  4.0  1.500000
  ```

  두 열로 그룹화하고 나머지 열의 평균을 반환합니다.

  ```python
  >>> df.groupby(["A", "B"]).mean()
           C
  A B
  1 2.0  2.0
    4.0  1.0
  2 3.0  1.0
    5.0  2.0
  ```

  한 열로 그룹화하고 그룹에서 특정 열의 평균만 반환합니다.

  ```python
  >>> df.groupby("A")["B"].mean()
  A
  1    3.0
  2    4.0
  Name: B, dtype: float64
  ```
