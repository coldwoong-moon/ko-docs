<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.searchsorted.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.searchsorted

**Series.searchsorted(*value*, *side='left'*, *sorter=None*)**
  순서를 유지하려면 요소를 삽입해야 하는 인덱스를 찾습니다.

  value의 대응하는 요소를 해당 인덱스 앞에 삽입했을 때 self의 순서가 유지되는, 정렬된 Series self 안의 인덱스를 찾습니다.

  참고

  Series는 *반드시* 단조롭게 정렬되어 있어야 합니다. 그렇지 않으면 잘못된 위치가 반환될 가능성이 높습니다. pandas는 이를 확인해 주지 *않습니다*.

  **매개변수:**
    **value : array-like or scalar**
      self에 삽입할 값입니다.

    **side : {‘left’, ‘right’}, optional**
      ‘left’이면 찾은 첫 번째 적합한 위치의 인덱스를 제공합니다. ‘right’이면 그러한 마지막 인덱스를 반환합니다. 적합한 인덱스가 없으면 0 또는 N을 반환합니다(여기서 N은 self의 길이입니다).

    **sorter : 1-D array-like, optional**
      self를 오름차순으로 정렬하는 정수 인덱스의 선택적 배열입니다. 일반적으로 `np.argsort`의 결과입니다.

  **반환값:**
    **int or array of int**
      value와 형상이 같은, 삽입 지점의 스칼라 또는 배열입니다.

  더 보기

  **[`sort_values`](pandas.Series.sort_values.md#pandas.Series.sort_values "pandas.Series.sort_values")**
    두 축 중 하나를 따라 값을 기준으로 정렬합니다.

  **[`numpy.searchsorted`](https://numpy.org/doc/stable/reference/generated/numpy.searchsorted.html#numpy.searchsorted "(numpyref에서)")**
    NumPy의 비슷한 메서드입니다.

  비고

  필요한 삽입 지점을 찾는 데 이진 탐색을 사용합니다.

  예제

  ```python
  >>> ser = pd.Series([1, 2, 3])
  >>> ser
  0    1
  1    2
  2    3
  dtype: int64
  >>> ser.searchsorted(4)
  3
  >>> ser.searchsorted([0, 4])
  array([0, 3])
  >>> ser.searchsorted([1, 3], side="left")
  array([0, 2])
  >>> ser.searchsorted([1, 3], side="right")
  array([1, 3])
  >>> ser = pd.Series(pd.to_datetime(["3/11/2000", "3/12/2000", "3/13/2000"]))
  >>> ser
  0   2000-03-11
  1   2000-03-12
  2   2000-03-13
  dtype: datetime64[us]
  >>> ser.searchsorted("3/14/2000")
  3
  >>> ser = pd.Categorical(
  ...     ["apple", "bread", "bread", "cheese", "milk"], ordered=True
  ... )
  >>> ser
  ['apple', 'bread', 'bread', 'cheese', 'milk']
  Categories (4, str): ['apple' < 'bread' < 'cheese' < 'milk']
  >>> ser.searchsorted("bread")
  np.int64(1)
  >>> ser.searchsorted(["bread"], side="right")
  array([3])
  ```

  값이 단조롭게 정렬되어 있지 않으면 잘못된 위치가 반환될 수 있습니다.

  ```python
  >>> ser = pd.Series([2, 1, 3])
  >>> ser
  0    2
  1    1
  2    3
  dtype: int64
  >>> ser.searchsorted(1)
  0  # wrong result, correct would be 1
  ```
