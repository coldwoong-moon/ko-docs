<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_tuples.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.MultiIndex.from_tuples

**classmethod MultiIndex.from_tuples(*tuples*, *sortorder=None*, *names=None*)**
  튜플의 리스트를 MultiIndex로 변환합니다.

  입력의 각 튜플은 결과 MultiIndex의 단일 항목을 나타냅니다. 각 튜플의 요소 개수가 레벨의 개수를 결정합니다.

  **매개변수:**
    **tuples : list-like of tuples**
      각 튜플은 한 행/열의 인덱스입니다.

    **sortorder : int or None**
      정렬된 정도를 나타내는 레벨입니다(그 레벨까지 사전순으로 정렬되어 있어야 합니다).

    **names : list / sequence of str, optional**
      인덱스 레벨의 이름입니다.

  **반환값:**
    **MultiIndex**

  더 보기

  **[`MultiIndex.from_arrays`](pandas.MultiIndex.from_arrays.md#pandas.MultiIndex.from_arrays "pandas.MultiIndex.from_arrays")**
    배열의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_product`](pandas.MultiIndex.from_product.md#pandas.MultiIndex.from_product "pandas.MultiIndex.from_product")**
    이터러블의 데카르트 곱으로 MultiIndex를 만듭니다.

  **[`MultiIndex.from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html)**
    DataFrame으로 MultiIndex를 만듭니다.

  예제

  ```python
  >>> tuples = [(1, "red"), (1, "blue"), (2, "red"), (2, "blue")]
  >>> pd.MultiIndex.from_tuples(tuples, names=("number", "color"))
  MultiIndex([(1,  'red'),
              (1, 'blue'),
              (2,  'red'),
              (2, 'blue')],
             names=['number', 'color'])
  ```
