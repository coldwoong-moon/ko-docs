<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.shape.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.shape

**property Series.shape**
  기반 데이터의 형상을 나타내는 튜플을 반환합니다.

  Series에서는 `(length,)`이고, 1차원 Index에서도 마찬가지로 요소가 하나인 튜플입니다. NumPy 및 다른 배열형 API와의 호환성에 유용합니다.

  더 보기

  **[`Series.ndim`](https://pandas.pydata.org/docs/reference/api/pandas.Series.ndim.html)**
    내부 데이터의 차원 수입니다.

  **[`Series.size`](https://pandas.pydata.org/docs/reference/api/pandas.Series.size.html)**
    기반 데이터의 요소 수를 반환합니다.

  **[`Series.nbytes`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nbytes.html)**
    기반 데이터의 바이트 수를 반환합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.shape
  (3,)
  ```
