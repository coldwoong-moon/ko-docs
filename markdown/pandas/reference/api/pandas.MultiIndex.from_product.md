<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_product.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.MultiIndex.from_product

**classmethod MultiIndex.from_product(*iterables*, *sortorder=None*, *names=<no_default>*)**
  여러 이터러블의 데카르트 곱으로 MultiIndex를 만듭니다.

  이 메서드는 데카르트 곱을 계산하는 것과 비슷하게 입력 이터러블의 모든 조합을 담은 MultiIndex를 생성합니다.

  **매개변수:**
    **iterables : 이터러블의 리스트 / 시퀀스**
      각 이터러블은 인덱스의 한 레벨에 대한 레이블을 제공합니다. 비교했을 때 같은 레이블(예: `1`, `1.0`, `True`)은 하나의 레이블로 합쳐지며, 처음 나타난 것이 레벨에 저장되는 값을 결정합니다.

    **sortorder : int or None**
      정렬된 정도를 나타내는 레벨입니다(그 레벨까지 사전순으로 정렬되어 있어야 합니다).

    **names : list / sequence of str, optional**
      인덱스 레벨의 이름입니다. 명시적으로 제공하지 않으면, iterables의 요소에 name 어트리뷰트가 있는 경우 그 요소에서 이름을 추론합니다.

  **반환값:**
    **MultiIndex**

  더 보기

  **[`MultiIndex.from_arrays`](pandas.MultiIndex.from_arrays.md#pandas.MultiIndex.from_arrays "pandas.MultiIndex.from_arrays")**
    배열의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_tuples`](pandas.MultiIndex.from_tuples.md#pandas.MultiIndex.from_tuples "pandas.MultiIndex.from_tuples")**
    튜플의 리스트를 MultiIndex로 변환합니다.

  **[`MultiIndex.from_frame`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.from_frame.html)**
    DataFrame으로 MultiIndex를 만듭니다.

  예제

  ```python
  >>> numbers = [0, 1, 2]
  >>> colors = ["green", "purple"]
  >>> pd.MultiIndex.from_product([numbers, colors], names=["number", "color"])
  MultiIndex([(0,  'green'),
              (0, 'purple'),
              (1,  'green'),
              (1, 'purple'),
              (2,  'green'),
              (2, 'purple')],
             names=['number', 'color'])
  ```
