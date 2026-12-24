<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.apply.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.apply

**Rolling.apply(*func*, *raw=False*, *engine=None*, *engine_kwargs=None*, *args=None*, *kwargs=None*)**
  롤링 사용자 정의 집계 함수를 계산합니다.

  각 롤링 윈도우에 임의의 함수를 적용합니다. 내장 롤링 메서드로 원하는 계산을 할 수 없을 때 유용합니다.

  **매개변수:**
    **func : function**
      `raw=True`이면 ndarray 입력에서, `raw=False`이면 Series에서 단일 값을 만들어 내야 합니다. `engine='numba'`를 지정하면 Numba JIT 함수도 받을 수 있습니다.

    **raw : bool, default False**
      - `False` : 각 행 또는 열을 함수에 Series로 전달합니다.
      - `True` : 전달된 함수는 대신 ndarray 객체를 받습니다. `.iloc`나 `.index` 같은 pandas 전용 어트리뷰트는 ndarray에서 사용할 수 없으며, `func` 안에서 사용하면 `AttributeError`가 발생합니다.

      단지 NumPy 축소 함수를 적용하는 것이라면 이 방식의 성능이 훨씬 좋습니다.

    **engine : str, default None**
      - `'cython'` : cython의 C 확장을 통해 롤링 apply를 실행합니다.
      - `'numba'` : numba의 JIT 컴파일된 코드를 통해 롤링 apply를 실행합니다. `raw`를 `True`로 설정한 경우에만 사용할 수 있습니다.
      - `None` : 기본값은 `'cython'` 또는 전역 설정 `compute.use_numba`입니다.

    **engine_kwargs : dict, default None**
      - `'cython'` 엔진에는 허용되는 `engine_kwargs`가 없습니다.
      - `'numba'` 엔진은 `nogil`과 `parallel` 딕셔너리 키를 받을 수 있습니다. 값은 `True` 또는 `False`여야 합니다.

      `'numba'` 엔진의 기본 `engine_kwargs`는 `{'nogil': False, 'parallel': False}`이며 `func`와 `apply` 롤링 집계 모두에 적용됩니다.

    **args : tuple, default None**
      func에 전달할 위치 인수입니다.

    **kwargs : dict, default None**
      func에 전달할 키워드 인수입니다.

  **반환값:**
    **Series 또는 DataFrame**
      반환 타입은 원래 객체와 같으며 dtype은 `np.float64`입니다.

  더 보기

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 rolling을 호출합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame으로 rolling을 호출합니다.

  **[`Series.apply`](pandas.Series.apply.md)**
    Series에 대한 apply 집계입니다.

  **[`DataFrame.apply`](pandas.DataFrame.apply.md)**
    DataFrame에 대한 apply 집계입니다.

  비고

  `raw=False`이면 `func`에 전달되는 [`Series`](pandas.Series.md)의 인덱스는 롤링 윈도우를 계산하는 데 사용한 열 또는 [`Index`](pandas.Index.md)입니다. `on=col`로 [`DataFrame.rolling()`](pandas.DataFrame.rolling.md)을 호출했다면 전달되는 [`Series`](pandas.Series.md)의 인덱스는 원래 [`DataFrame`](pandas.DataFrame.md) 인덱스가 아니라 `col`의 값입니다. `on`을 지정하지 않으면 전달되는 [`Series`](pandas.Series.md)의 인덱스는 입력의 원래 인덱스입니다.

  예제

  ```python
  >>> ser = pd.Series([1, 6, 5, 4])
  >>> ser.rolling(2).apply(lambda s: s.sum() - s.min())
  0    NaN
  1    6.0
  2    6.0
  3    5.0
  dtype: float64
  ```

  기본적으로 `func`는 각 열에 독립적으로 적용됩니다. 함수가 여러 열을 결합할 수 있도록 [`DataFrame`](pandas.DataFrame.md) 윈도우 전체를 하나의 2차원 ndarray로 `func`에 전달하려면 `method="table"`을 사용하세요(`engine="numba"`와 `raw=True`가 필요합니다). 여기서는 열 `A`와 `B`의 롤링 내적을 계산하며, 스칼라 결과는 열 전체에 브로드캐스트됩니다.

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3, 4, 5], "B": [5, 4, 3, 2, 1]})
  >>> def dot(window):
  ...     return (window[:, 0] * window[:, 1]).sum()
  >>> df.rolling(3, method="table").apply(
  ...     dot, engine="numba", raw=True
  ... )
        A     B
  0   NaN   NaN
  1   NaN   NaN
  2  22.0  22.0
  3  25.0  25.0
  4  22.0  22.0
  ```
