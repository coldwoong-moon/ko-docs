<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.sum.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.sum

**Rolling.sum(*numeric_only=False*, *engine=None*, *engine_kwargs=None*)**
  롤링 합을 계산합니다.

  각 롤링 윈도우에 `numpy.sum`을 적용하는 것과 동등합니다. 결측값(NaN)은 계산에서 제외됩니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 연산을 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 연산을 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다. `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`입니다.

  **반환값:**
    **Series 또는 DataFrame**
      반환 타입은 원래 객체와 같으며 dtype은 `np.float64`입니다.

  더 보기

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 rolling을 호출합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 rolling을 호출합니다.

  **[`Series.sum`](pandas.Series.sum.md)**
    Series에 대한 sum 집계입니다.

  **[`DataFrame.sum`](pandas.DataFrame.sum.md)**
    DataFrame에 대한 sum 집계입니다.

  비고

  Numba 엔진에 관한 더 자세한 문서와 성능 고려 사항은 [Numba 엔진](../../user_guide/window.md#window-numba-engine)과 [Numba(JIT 컴파일)](../../user_guide/enhancingperf.md#enhancingperf-numba)를 참고하세요.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3, 4, 5])
  >>> s
  0    1
  1    2
  2    3
  3    4
  4    5
  dtype: int64
  ```

  ```python
  >>> s.rolling(3).sum()
  0     NaN
  1     NaN
  2     6.0
  3     9.0
  4    12.0
  dtype: float64
  ```

  ```python
  >>> s.rolling(3, center=True).sum()
  0     NaN
  1     6.0
  2     9.0
  3    12.0
  4     NaN
  dtype: float64
  ```

  DataFrame의 경우 각 합은 열 단위로 계산됩니다.

  ```python
  >>> df = pd.DataFrame({"A": s, "B": s**2})
  >>> df
  A   B
  0  1   1
  1  2   4
  2  3   9
  3  4  16
  4  5  25
  ```

  ```python
  >>> df.rolling(3).sum()
       A     B
  0   NaN   NaN
  1   NaN   NaN
  2   6.0  14.0
  3   9.0  29.0
  4  12.0  50.0
  ```
