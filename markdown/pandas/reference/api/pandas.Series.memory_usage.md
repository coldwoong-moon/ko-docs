<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.memory_usage.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.memory_usage

**Series.memory_usage(*index=True*, *deep=False*)**
  Series의 메모리 사용량을 반환합니다.

  메모리 사용량에는 선택적으로 인덱스와 object dtype 요소의 사용량을 포함할 수 있습니다.

  **매개변수:**
    **index : bool, default True**
      Series 인덱스의 메모리 사용량을 포함할지 지정합니다.

    **deep : bool, default False**
      True이면 object dtype의 시스템 수준 메모리 소비량을 조회해 데이터를 심층 검사하고, 반환 값에 포함합니다.

  **반환값:**
    **int**
      소비한 메모리의 바이트 수입니다.

  더 보기

  **[`numpy.ndarray.nbytes`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.nbytes.html#numpy.ndarray.nbytes "(numpyref에서)")**
    배열의 요소가 소비한 총 바이트 수입니다.

  **[`DataFrame.memory_usage`](pandas.DataFrame.memory_usage.md#pandas.DataFrame.memory_usage "pandas.DataFrame.memory_usage")**
    DataFrame이 소비한 바이트 수입니다.

  예제

  ```python
  >>> s = pd.Series(range(3))
  >>> s.memory_usage()
  156
  ```

  인덱스를 포함하지 않으면 나머지 데이터의 크기를 얻으며, 이 값은 당연히 더 작습니다.

  ```python
  >>> s.memory_usage(index=False)
  24
  ```

  object 값의 메모리 사용량은 기본적으로 무시됩니다.

  ```python
  >>> s = pd.Series(["a", "b"])
  >>> s.values
  <ArrowStringArray>
  ['a', 'b']
  Length: 2, dtype: str
  >>> s.memory_usage()
  150
  >>> s.memory_usage(deep=True)
  150
  ```
