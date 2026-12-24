<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.to_list.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.to_list

**Series.to_list()**
  값의 리스트를 반환합니다.

  각각은 스칼라 타입이며, Python 스칼라(str, int, float의 경우) 또는 pandas 스칼라(Timestamp/Timedelta/Interval/Period의 경우)입니다

  **반환값:**
    **list**
      Python 또는 pandas 스칼라로 된 값을 담은 리스트입니다.

  더 보기

  **[`numpy.ndarray.tolist`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.tolist.html#numpy.ndarray.tolist "(numpyref에서)")**
    배열을 a.ndim 레벨 깊이로 중첩된 Python 스칼라 리스트로 반환합니다.

  예제

  Series의 경우

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.to_list()
  [1, 2, 3]
  ```

  Index의 경우:

  ```python
  >>> idx = pd.Index([1, 2, 3])
  >>> idx
  Index([1, 2, 3], dtype='int64')
  ```

  ```python
  >>> idx.to_list()
  [1, 2, 3]
  ```
