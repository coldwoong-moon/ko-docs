<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.shape.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.shape

**property DataFrame.shape**
  DataFrame의 차원을 나타내는 튜플을 반환합니다.

  행의 개수만 반환하는 len() 메서드와 달리 shape는 행과 열의 개수를 모두 제공하므로 데이터셋의 크기를 파악하는 데 더 유용합니다.

  더 보기

  **[`numpy.ndarray.shape`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)")**
    배열 차원의 튜플입니다.

  예제

  ```python
  >>> df = pd.DataFrame({"col1": [1, 2], "col2": [3, 4]})
  >>> df.shape
  (2, 2)
  ```

  ```python
  >>> df = pd.DataFrame({"col1": [1, 2], "col2": [3, 4], "col3": [5, 6]})
  >>> df.shape
  (2, 3)
  ```
