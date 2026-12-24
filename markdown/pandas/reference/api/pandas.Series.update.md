<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.update.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.update

**Series.update(*other*)**
  전달된 Series의 값을 사용해 Series를 제자리에서 수정합니다.

  전달된 Series의 NA가 아닌 값을 사용해 갱신합니다. 인덱스를 기준으로 정렬(맞춤)합니다.

  **매개변수:**
    **other : Series 또는 Series로 변환할 수 있는 객체**
      현재 Series를 갱신할 값을 제공하는 다른 Series입니다.

  더 보기

  **[`Series.combine`](https://pandas.pydata.org/docs/reference/api/pandas.Series.combine.html)**
    주어진 함수를 사용해 두 Series에 요소별 연산을 수행합니다.

  **[`Series.transform`](pandas.Series.transform.md#pandas.Series.transform "pandas.Series.transform")**
    함수를 사용해 Series를 수정합니다.

  예제

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.update(pd.Series([4, 5, 6]))
  >>> s
  0    4
  1    5
  2    6
  dtype: int64
  ```

  ```python
  >>> s = pd.Series(["a", "b", "c"])
  >>> s.update(pd.Series(["d", "e"], index=[0, 2]))
  >>> s
  0    d
  1    b
  2    e
  dtype: str
  ```

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.update(pd.Series([4, 5, 6, 7, 8]))
  >>> s
  0    4
  1    5
  2    6
  dtype: int64
  ```

  `other`에 NaN이 있으면 원래 Series에서 그에 대응하는 값은 갱신되지 않습니다.

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.update(pd.Series([4, np.nan, 6]))
  >>> s
  0    4
  1    2
  2    6
  dtype: int64
  ```

  `other`는 Series로 변환할 수 있는, Series가 아닌 객체 타입일 수도 있습니다.

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.update([4, np.nan, 6])
  >>> s
  0    4
  1    2
  2    6
  dtype: int64
  ```

  ```python
  >>> s = pd.Series([1, 2, 3])
  >>> s.update({1: 9})
  >>> s
  0    1
  1    9
  2    3
  dtype: int64
  ```
