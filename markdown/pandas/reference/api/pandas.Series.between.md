<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.between.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.between

**Series.between(*left*, *right*, *inclusive='both'*)**
  left <= series <= right에 해당하는 불리언 Series를 반환합니다.

  이 함수는 대응하는 Series 요소가 경계값 left와 right 사이에 있는 곳마다 True를 담은 불리언 벡터를 반환합니다. NA 값은 False로 취급합니다.

  **매개변수:**
    **left : scalar or list-like**
      왼쪽 경계입니다.

    **right : scalar or list-like**
      오른쪽 경계입니다.

    **inclusive : {“both”, “neither”, “left”, “right”}**
      경계를 포함할지 지정합니다. 각 경계를 닫힌 경계로 설정할지 열린 경계로 설정할지를 나타냅니다.

  **반환값:**
    **Series**
      각 요소가 left와 right 사이에 있는지(경계 포함)를 나타내는 Series입니다.

  더 보기

  **[`Series.gt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.gt.html)**
    Series가 other보다 큰지 비교합니다.

  **[`Series.lt`](https://pandas.pydata.org/docs/reference/api/pandas.Series.lt.html)**
    Series가 other보다 작은지 비교합니다.

  비고

  이 함수는 `(left <= ser) & (ser <= right)`와 동등합니다

  예제

  ```python
  >>> s = pd.Series([2, 0, 4, 8, np.nan])
  ```

  경계값은 기본적으로 포함됩니다.

  ```python
  >>> s.between(1, 4)
  0     True
  1    False
  2     True
  3    False
  4    False
  dtype: bool
  ```

  inclusive를 `"neither"`로 설정하면 경계값이 제외됩니다.

  ```python
  >>> s.between(1, 4, inclusive="neither")
  0     True
  1    False
  2    False
  3    False
  4    False
  dtype: bool
  ```

  left와 right는 임의의 스칼라 값일 수 있습니다.

  ```python
  >>> s = pd.Series(["Alice", "Bob", "Carol", "Eve"])
  >>> s.between("Anna", "Daniel")
  0    False
  1     True
  2     True
  3    False
  dtype: bool
  ```
