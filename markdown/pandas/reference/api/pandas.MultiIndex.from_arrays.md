<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_arrays.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.MultiIndex.from_arrays

**classmethod MultiIndex.from_arrays(*arrays*, *sortorder=None*, *names=<no_default>*)**
  배열들을 MultiIndex로 변환합니다.

  입력의 각 배열은 출력 MultiIndex의 한 레벨에 해당합니다. 각 배열의 i번째 요소가 함께 결과 MultiIndex의 i번째 튜플을 이룹니다.

  **매개변수:**
    **arrays : 배열형의 리스트 / 시퀀스**
      각 배열형은 각 데이터 포인트에 대한 한 레벨의 값을 제공합니다. len(arrays)는 레벨의 개수입니다.

    **sortorder : int or None**
      정렬된 정도를 나타내는 레벨입니다(그 레벨까지 사전순으로 정렬되어 있어야 합니다).

    **names : list / sequence of str, optional**
      인덱스 레벨의 이름입니다.

  **반환값:**
    **MultiIndex**

  더 보기

  **[`MultiIndex.from_tuples`](pandas.MultiIndex.from_tuples.md#pandas.MultiIndex.from_tuples "pandas.MultiIndex.from_tuples")**
    튜플의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_product`](pandas.MultiIndex.from_product.md#pandas.MultiIndex.from_product "pandas.MultiIndex.from_product")**
    이터러블의 데카르트 곱으로 MultiIndex를 만듭니다.

  **[`MultiIndex.from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html)**
    DataFrame으로 MultiIndex를 만듭니다.

  예제

  ```python
  >>> arrays = [[1, 1, 2, 2], ["red", "blue", "red", "blue"]]
  >>> pd.MultiIndex.from_arrays(arrays, names=("number", "color"))
  MultiIndex([(1,  'red'),
              (1, 'blue'),
              (2,  'red'),
              (2, 'blue')],
             names=['number', 'color'])
  ```
