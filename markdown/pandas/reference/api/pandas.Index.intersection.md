<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.intersection.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.intersection

**final Index.intersection(*other*, *sort=False*)**
  두 Index 객체의 교집합을 만듭니다.

  인덱스와 other에 공통인 요소를 담은 새 Index를 반환합니다.

  **매개변수:**
    **other : Index or array-like**
      원본 Index와 교집합을 이룰 요소를 담은 Index 또는 배열형 객체입니다.

    **sort : True, False or None, default False**
      결과 인덱스를 정렬할지 여부입니다.

      - None : self와 other가 같거나 값을 비교할 수 없는 경우를 제외하고 결과를 정렬합니다.
      - False : 결과를 정렬하지 않습니다.
      - True : 결과를 정렬합니다(TypeError가 발생할 수 있습니다).

  **반환값:**
    **Index**
      원본 Index와 other Index 모두에 공통인 요소를 담은 새 Index 객체를 반환합니다.

  더 보기

  **[`Index.union`](pandas.Index.union.md#pandas.Index.union "pandas.Index.union")**
    두 Index 객체의 합집합을 만듭니다.

  **[`Index.difference`](https://pandas.pydata.org/docs/reference/api/pandas.Index.difference.html)**
    인덱스의 요소 중 other에 없는 것을 담은 새 Index를 반환합니다.

  **[`Index.isin`](pandas.Index.isin.md#pandas.Index.isin "pandas.Index.isin")**
    인덱스 값이 values에 있는지를 나타내는 불리언 배열을 반환합니다.

  예제

  ```python
  >>> idx1 = pd.Index([1, 2, 3, 4])
  >>> idx2 = pd.Index([3, 4, 5, 6])
  >>> idx1.intersection(idx2)
  Index([3, 4], dtype='int64')
  ```
