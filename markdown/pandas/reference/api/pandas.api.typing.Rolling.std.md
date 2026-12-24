<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.std.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.std

**Rolling.std(*ddof=1*, *numeric_only=False*, *engine=None*, *engine_kwargs=None*)**
  롤링 표준 편차를 계산합니다.

  각 롤링 윈도우에 `numpy.std`를 (지정한 `ddof`로) 적용하는 것과 동등합니다.

  **매개변수:**
    **ddof : int, default 1**
      델타 자유도입니다. 계산에 사용하는 제수는 `N - ddof`이며, 여기서 `N`은 요소의 개수를 나타냅니다.

    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 연산을 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 연산을 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다.

      `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`입니다.

  **반환값:**
    **Series 또는 DataFrame**
      반환 타입은 원래 객체와 같으며 dtype은 `np.float64`입니다.

  더 보기

  **[`numpy.std`](https://numpy.org/doc/stable/reference/generated/numpy.std.html#numpy.std "(numpyref에서)")**
    NumPy 배열의 동등한 메서드입니다.

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 rolling을 호출합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 rolling을 호출합니다.

  **[`Series.std`](pandas.Series.std.md)**
    Series에 대한 std 집계입니다.

  **[`DataFrame.std`](pandas.DataFrame.std.md)**
    DataFrame에 대한 std 집계입니다.

  비고

  [`Series.std()`](pandas.Series.std.md)에서 사용하는 `ddof`의 기본값 1은 [`numpy.std()`](https://numpy.org/doc/stable/reference/generated/numpy.std.html#numpy.std "(numpyref에서)")의 `ddof` 기본값 0과 다릅니다.

  롤링 계산에는 최소 한 개의 기간이 필요합니다.

  예제

  ```python
  >>> s = pd.Series([5, 5, 6, 7, 5, 5, 5])
  >>> s.rolling(3).std()
  0         NaN
  1         NaN
  2    0.577350
  3    1.000000
  4    1.000000
  5    1.154701
  6    0.000000
  dtype: float64
  ```
