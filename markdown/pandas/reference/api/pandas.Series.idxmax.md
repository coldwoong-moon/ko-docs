<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.idxmax.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.idxmax

**Series.idxmax(*axis=0*, *skipna=True*, args*, *kwargs*)**
  최댓값의 행 레이블을 반환합니다.

  최댓값과 같은 값이 여러 개이면 그 값을 가진 첫 번째 행 레이블을 반환합니다.

  **매개변수:**
    **axis : {0 or ‘index’}**
      사용되지 않습니다. DataFrame과의 호환성을 위해 필요한 매개변수입니다.

    **skipna : bool, default True**
      NA/null 값을 제외합니다. Series 전체가 NA이거나, `skipna=False`이고 NA 값이 있으면 이 메서드는 `ValueError`를 발생시킵니다.

    ***args, kwargs**
      추가 인수와 키워드는 아무 효과가 없지만 NumPy와의 호환성을 위해 허용될 수 있습니다. 자세한 내용은 [NumPy 호환성 kwargs](../../user_guide/gotchas.md#gotchas-numpy-kwargs)를 참고하세요.

  **반환값:**
    **Index**
      최댓값의 레이블입니다.

  **예외:**
    **ValueError**
      Series가 비어 있는 경우.

  더 보기

  **[`numpy.argmax`](https://numpy.org/doc/stable/reference/generated/numpy.argmax.html#numpy.argmax "(numpyref에서)")**
    주어진 축을 따라 최댓값의 인덱스를 반환합니다.

  **[`DataFrame.idxmax`](pandas.DataFrame.idxmax.md#pandas.DataFrame.idxmax "pandas.DataFrame.idxmax")**
    요청한 축에서 최댓값이 처음 나타나는 인덱스를 반환합니다.

  **[`Series.idxmin`](pandas.Series.idxmin.md#pandas.Series.idxmin "pandas.Series.idxmin")**
    최솟값이 처음 나타나는 인덱스 *레이블*을 반환합니다.

  비고

  이 메서드는 `ndarray.argmax`의 Series 버전입니다. 이 메서드는 최댓값의 레이블을 반환하지만 `ndarray.argmax`는 위치를 반환합니다. 위치를 얻으려면 `series.values.argmax()`를 사용하세요.

  예제

  ```python
  >>> s = pd.Series(data=[1, None, 4, 3, 4], index=["A", "B", "C", "D", "E"])
  >>> s
  A    1.0
  B    NaN
  C    4.0
  D    3.0
  E    4.0
  dtype: float64
  ```

  ```python
  >>> s.idxmax()
  'C'
  ```
