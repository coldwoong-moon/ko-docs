<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.str.len.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.str.len

**Series.str.len()**
  Series/Index에 있는 각 요소의 길이를 계산합니다.

  요소는 시퀀스(문자열, 튜플, 리스트 등) 또는 컬렉션(딕셔너리 등)일 수 있습니다.

  **반환값:**
    **Series or Index of int**
      Series 또는 Index에 있는 각 요소의 길이를 나타내는 정수 값의 Series 또는 Index입니다.

  더 보기

  **`str.len`**
    객체의 길이를 반환하는 Python 내장 함수입니다.

  **[`Series.size`](https://pandas.pydata.org/docs/reference/api/pandas.Series.size.html)**
    Series의 길이를 반환합니다.

  예제

  문자열의 길이(문자 수)를 반환합니다. 딕셔너리, 리스트, 튜플에서는 항목의 수를 반환합니다.

  ```python
  >>> s = pd.Series(
  ...     ["dog", "", 5, {"foo": "bar"}, [2, 3, 5, 7], ("one", "two", "three")]
  ... )
  >>> s
  0                  dog
  1
  2                    5
  3       {'foo': 'bar'}
  4         [2, 3, 5, 7]
  5    (one, two, three)
  dtype: object
  >>> s.str.len()
  0    3.0
  1    0.0
  2    NaN
  3    1.0
  4    4.0
  5    3.0
  dtype: float64
  ```
