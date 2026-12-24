<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.memory_usage.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.memory_usage

**DataFrame.memory_usage(*index=True*, *deep=False*)**
  각 열의 메모리 사용량을 바이트 단위로 반환합니다.

  메모리 사용량에는 인덱스와 object dtype 요소가 차지하는 양을 선택적으로 포함할 수 있습니다.

  이 값은 기본적으로 DataFrame.info에 표시됩니다. `pandas.options.display.memory_usage`를 False로 설정하면 표시하지 않을 수 있습니다.

  **매개변수:**
    **index : bool, default True**
      반환되는 Series에 DataFrame 인덱스의 메모리 사용량을 포함할지 지정합니다. `index=True`이면 인덱스의 메모리 사용량이 출력의 첫 번째 항목이 됩니다.

    **deep : bool, default False**
      True이면 object dtype을 조사해 시스템 수준의 메모리 사용량까지 데이터를 깊이 살펴보고, 이를 반환값에 포함합니다.

  **반환값:**
    **Series**
      인덱스가 원래 열 이름이고 값이 각 열의 메모리 사용량(바이트)인 Series입니다.

  더 보기

  **[`numpy.ndarray.nbytes`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.nbytes.html#numpy.ndarray.nbytes "(numpyref에서)")**
    ndarray의 요소가 사용하는 총 바이트 수입니다.

  **[`Series.memory_usage`](pandas.Series.memory_usage.md#pandas.Series.memory_usage "pandas.Series.memory_usage")**
    Series가 사용하는 바이트 수입니다.

  **[`Categorical`](pandas.Categorical.md#pandas.Categorical "pandas.Categorical")**
    반복되는 값이 많은 문자열 값을 위한 메모리 효율적인 배열입니다.

  **[`DataFrame.info`](pandas.DataFrame.info.md#pandas.DataFrame.info "pandas.DataFrame.info")**
    DataFrame의 간결한 요약입니다.

  비고

  자세한 내용은 [자주 묻는 질문](../../user_guide/gotchas.md#df-memory-usage)을 참고하세요.

  예제

  ```python
  >>> dtypes = ["int64", "float64", "complex128", "object", "bool"]
  >>> data = dict([(t, np.ones(shape=5000, dtype=int).astype(t)) for t in dtypes])
  >>> df = pd.DataFrame(data)
  >>> df.head()
     int64  float64            complex128  object  bool
  0      1      1.0              1.0+0.0j       1  True
  1      1      1.0              1.0+0.0j       1  True
  2      1      1.0              1.0+0.0j       1  True
  3      1      1.0              1.0+0.0j       1  True
  4      1      1.0              1.0+0.0j       1  True
  ```

  ```python
  >>> df.memory_usage()
  Index           132
  int64         40000
  float64       40000
  complex128    80000
  object        40000
  bool           5000
  dtype: int64
  ```

  ```python
  >>> df.memory_usage(index=False)
  int64         40000
  float64       40000
  complex128    80000
  object        40000
  bool           5000
  dtype: int64
  ```

  object dtype 열의 메모리 사용량은 기본적으로 무시됩니다.

  ```python
  >>> df.memory_usage(deep=True)
  Index            132
  int64          40000
  float64        40000
  complex128     80000
  object        180000
  bool            5000
  dtype: int64
  ```

  반복되는 값이 많은 object dtype 열을 효율적으로 저장하려면 Categorical을 사용하세요.

  ```python
  >>> df["object"].astype("category").memory_usage(deep=True)
  5140
  ```
