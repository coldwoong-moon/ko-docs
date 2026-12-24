<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.union.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.union

**final Index.union(*other*, *sort=None*)**
  두 Index 객체의 합집합을 만듭니다.

  Index 객체가 서로 호환되지 않으면 먼저 두 Index 객체를 모두 dtype(‘object’)로 캐스팅합니다.

  **매개변수:**
    **other : Index or array-like**
      원본 Index와 합집합을 이룰 요소를 담은 Index 또는 배열형 객체입니다.

    **sort : bool or None, default None**
      결과 Index를 정렬할지 여부입니다.

      - None : 다음 경우를 제외하고 결과를 정렬합니다.

        1. self와 other가 같은 경우.
        2. self 또는 other의 길이가 0인 경우.
        3. self 또는 other의 일부 값을 비교할 수 없는 경우. 이 경우 RuntimeWarning이 발생합니다.
      - False : 결과를 정렬하지 않습니다.
      - True : 결과를 정렬합니다(TypeError가 발생할 수 있습니다).

  **반환값:**
    **Index**
      원본 Index와 `other` Index 양쪽의 요소를 담은 새 Index 객체를 반환합니다.

      어느 한 인덱스에 중복 항목이 있으면, 결과는 두 인덱스 중 더 많이 나타나는 횟수만큼 중복을 보존합니다.

  더 보기

  **[`Index.unique`](pandas.Index.unique.md#pandas.Index.unique "pandas.Index.unique")**
    인덱스의 고유한 값을 반환합니다.

  **[`Index.intersection`](pandas.Index.intersection.md#pandas.Index.intersection "pandas.Index.intersection")**
    두 Index 객체의 교집합을 만듭니다.

  **[`Index.difference`](https://pandas.pydata.org/docs/reference/api/pandas.Index.difference.html)**
    인덱스의 요소 가운데 other에 없는 것을 담은 새 Index를 반환합니다.

  예제

  dtype이 일치하는 합집합

  ```python
  >>> idx1 = pd.Index([1, 2, 3, 4])
  >>> idx2 = pd.Index([3, 4, 5, 6])
  >>> idx1.union(idx2)
  Index([1, 2, 3, 4, 5, 6], dtype='int64')
  ```

  dtype이 일치하지 않는 합집합

  ```python
  >>> idx1 = pd.Index(["a", "b", "c", "d"])
  >>> idx2 = pd.Index([1, 2, 3, 4])
  >>> idx1.union(idx2)
  Index(['a', 'b', 'c', 'd', 1, 2, 3, 4], dtype='object')
  ```

  중복 값이 있는 합집합

  ```python
  >>> idx1 = pd.Index([1, 2, 2, 3])
  >>> idx2 = pd.Index([3, 3, 4])
  >>> idx1.union(idx2)
  Index([1, 2, 2, 3, 3, 4], dtype='int64')
  ```

  MultiIndex의 경우

  ```python
  >>> idx1 = pd.MultiIndex.from_arrays(
  ...     [[1, 1, 2, 2], ["Red", "Blue", "Red", "Blue"]]
  ... )
  >>> idx1
  MultiIndex([(1,  'Red'),
      (1, 'Blue'),
      (2,  'Red'),
      (2, 'Blue')],
     )
  >>> idx2 = pd.MultiIndex.from_arrays(
  ...     [[3, 3, 2, 2], ["Red", "Green", "Red", "Green"]]
  ... )
  >>> idx2
  MultiIndex([(3,   'Red'),
      (3, 'Green'),
      (2,   'Red'),
      (2, 'Green')],
     )
  >>> idx1.union(idx2)
  MultiIndex([(1,  'Blue'),
      (1,   'Red'),
      (2,  'Blue'),
      (2, 'Green'),
      (2,   'Red'),
      (3, 'Green'),
      (3,   'Red')],
     )
  >>> idx1.union(idx2, sort=False)
  MultiIndex([(1,   'Red'),
      (1,  'Blue'),
      (2,   'Red'),
      (2,  'Blue'),
      (3,   'Red'),
      (3, 'Green'),
      (2, 'Green')],
     )
  ```
