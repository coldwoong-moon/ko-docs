<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.max.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.max

**Rolling.max(*numeric_only=False*, args*, *engine=None*, *engine_kwargs=None*, *kwargs*)**
  롤링 최댓값을 계산합니다.

  각 롤링 윈도우에 `numpy.max`를 적용하는 것과 동등합니다.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다.

    ***args : iterable, optional**
      `func`에 전달되는 위치 인수입니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 연산을 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 연산을 실행합니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다.

      `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`입니다.

    **kwargs : mapping, optional**
      `func`에 전달되는 키워드 인수의 딕셔너리입니다.

  **반환값:**
    **Series 또는 DataFrame**
      반환 타입은 원래 객체와 같으며 dtype은 `np.float64`입니다.

  더 보기

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 rolling을 호출합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 rolling을 호출합니다.

  **[`Series.max`](pandas.Series.max.md)**
    Series에 대한 max 집계입니다.

  **[`DataFrame.max`](pandas.DataFrame.max.md)**
    DataFrame에 대한 max 집계입니다.

  비고

  Numba 엔진에 관한 더 자세한 문서와 성능 고려 사항은 [Numba 엔진](../../user_guide/window.md#window-numba-engine)과 [Numba(JIT 컴파일)](../../user_guide/enhancingperf.md#enhancingperf-numba)를 참고하세요.

  예제

  ```python
  >>> ser = pd.Series([1, 2, 3, 4])
  >>> ser.rolling(2).max()
  0    NaN
  1    2.0
  2    3.0
  3    4.0
  dtype: float64
  ```
