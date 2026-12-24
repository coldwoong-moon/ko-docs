<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.cut.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.cut

**pandas.cut(*x*, *bins*, *right=True*, *labels=None*, *retbins=False*, *precision=3*, *include_lowest=False*, *duplicates='raise'*, *ordered=True*)**
  값을 이산 구간으로 나눕니다.

  데이터 값을 구간으로 나누고 정렬해야 할 때 cut을 사용하세요. 이 함수는 연속형 변수를 범주형 변수로 바꿀 때도 유용합니다. 예를 들어 cut으로 나이를 연령대 그룹으로 변환할 수 있습니다. 같은 너비의 구간 여러 개로 나누거나 미리 지정한 구간 배열로 나누는 것을 지원합니다.

  **매개변수:**
    **x : 1d ndarray or Series**
      구간으로 나눌 입력 배열입니다. 1차원이어야 합니다.

    **bins : int, sequence of scalars, or IntervalIndex**
      구간을 나누는 기준입니다.

      - int : x의 범위에서 너비가 같은 구간의 개수를 정의합니다. x의 최솟값과 최댓값을 포함하도록 x의 범위를 양쪽으로 .1%씩 확장합니다.
      - 스칼라의 시퀀스 : 균일하지 않은 너비를 허용하는 구간 경계를 정의합니다. x의 범위는 확장하지 않습니다.
      - IntervalIndex : 사용할 정확한 구간을 정의합니다. bins에 사용하는 IntervalIndex는 서로 겹치지 않아야 합니다.

    **right : bool, default True**
      bins가 가장 오른쪽 경계를 포함하는지 여부를 나타냅니다. `right == True`(기본값)이면 bins `[1, 2, 3, 4]`는 (1,2], (2,3], (3,4]를 나타냅니다. bins가 IntervalIndex이면 이 인수는 무시됩니다.

    **labels : array or False, default None**
      반환되는 구간의 레이블을 지정합니다. 결과 구간과 길이가 같아야 합니다. False이면 구간의 정수 지시자만 반환합니다. 이는 출력 컨테이너의 타입에 영향을 줍니다(아래 참고). bins가 IntervalIndex이면 이 인수는 무시됩니다. True이면 오류가 발생합니다. ordered=False이면 레이블을 제공해야 합니다.

    **retbins : bool, default False**
      구간을 반환할지 여부입니다. bins를 스칼라로 제공할 때 유용합니다.

    **precision : int, default 3**
      구간 레이블을 저장하고 표시할 정밀도입니다.

    **include_lowest : bool, default False**
      첫 번째 구간 경계와 같은 값을 첫 번째 구간에 넣을지 여부입니다. 반환되는 구간은 모두 같은 쪽이 닫혀 있어야 하므로 첫 번째 기본 레이블의 왼쪽 경계를 약간 낮춥니다. 따라서 정수 구간이 부동소수점 레이블을 갖게 됩니다. 낮춘 경계와 첫 번째 구간 경계 사이의 값은 여전히 NA입니다. `right=False`이거나 bins가 IntervalIndex이면 아무런 영향이 없습니다.

    **duplicates : {‘raise’, ‘drop’}, default ‘raise’**
      구간 경계가 고유하지 않으면 ValueError를 발생시키거나 고유하지 않은 것을 제거합니다.

    **ordered : bool, default True**
      레이블에 순서가 있는지 여부입니다. 반환 타입 Categorical과 (Categorical dtype의) Series에 적용됩니다. True이면 결과 범주형에 순서가 있습니다. False이면 결과 범주형에 순서가 없습니다(레이블을 제공해야 합니다).

  **반환값:**
    **out : Categorical, Series, or ndarray**
      x의 각 값에 대응하는 구간을 나타내는 배열형 객체입니다. 타입은 labels의 값에 따라 다릅니다.

      - None (기본값) : x가 Series이면 Series를, 그 밖의 모든 입력에는 Categorical을 반환합니다. 안에 저장된 값은 Interval dtype입니다.
      - 스칼라의 시퀀스 : x가 Series이면 Series를, 그 밖의 모든 입력에는 Categorical을 반환합니다. 안에 저장된 값은 시퀀스의 타입을 따릅니다.
      - False : 정수의 1차원 ndarray 또는 Series를 반환합니다.

    **bins : numpy.ndarray 또는 IntervalIndex.**
      계산했거나 지정한 구간입니다. retbins=True일 때만 반환됩니다. bins가 스칼라 또는 시퀀스이면 계산된 구간을 담은 ndarray입니다. duplicates=drop으로 설정하면 bins에서 고유하지 않은 구간을 제거합니다. bins가 IntervalIndex이면 bins와 같습니다.

  더 보기

  **[`qcut`](pandas.qcut.md#pandas.qcut "pandas.qcut")**
    순위 또는 표본 분위수를 기준으로 변수를 크기가 같은 버킷으로 이산화합니다.

  **[`Categorical`](pandas.Categorical.md#pandas.Categorical "pandas.Categorical")**
    고정된 값 집합에서 나온 데이터를 저장하는 배열 타입입니다.

  **[`Series`](pandas.Series.md#pandas.Series "pandas.Series")**
    축 레이블이 있는 1차원 배열입니다(시계열 포함).

  **[`IntervalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.html#pandas.IntervalIndex "(pandasref에서)")**
    순서가 있고 슬라이싱할 수 있는 집합을 구현하는 불변 Index입니다.

  **[`numpy.histogram_bin_edges`](https://numpy.org/doc/stable/reference/generated/numpy.histogram_bin_edges.html#numpy.histogram_bin_edges "(numpyref에서)")**
    히스토그램 함수가 사용하는 구간의 경계만 계산하는 함수입니다.

  비고

  NA 값은 결과에서도 NA입니다. bins의 범위를 벗어나는 값(또는 bins가 연속되지 않은 IntervalIndex일 때 두 구간 사이에 있는 값)은 어떤 구간에도 할당되지 않으며, 결과 Series 또는 Categorical 객체에서 NA가 됩니다.

  `numpy.histogram_bin_edges`를 cut과 함께 사용하면 미리 정의된 방법에 따라 구간을 계산할 수 있습니다.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-tile-cut)를 참고하세요.

  예제

  크기가 같은 세 구간으로 이산화합니다.

  ```python
  >>> pd.cut(np.array([1, 7, 5, 4, 6, 3]), 3)
  ...
  [(0.994, 3.0], (5.0, 7.0], (3.0, 5.0], (3.0, 5.0], (5.0, 7.0], ...
  Categories (3, interval[float64, right]): [(0.994, 3.0] < (3.0, 5.0] ...
  ```

  ```python
  >>> pd.cut(np.array([1, 7, 5, 4, 6, 3]), 3, retbins=True)
  ...
  ([(0.994, 3.0], (5.0, 7.0], (3.0, 5.0], (3.0, 5.0], (5.0, 7.0], ...
  Categories (3, interval[float64, right]): [(0.994, 3.0] < (3.0, 5.0] ...
  array([0.994, 3.   , 5.   , 7.   ]))
  ```

  같은 구간을 찾되 특정 레이블을 할당합니다. 반환된 Categorical의 범주가 labels이고 순서가 있다는 점에 주목하세요.

  ```python
  >>> pd.cut(np.array([1, 7, 5, 4, 6, 3]), 3, labels=["bad", "medium", "good"])
  ['bad', 'good', 'medium', 'medium', 'good', 'bad']
  Categories (3, str): ['bad' < 'medium' < 'good']
  ```

  `ordered=False`이면 레이블을 전달했을 때 순서가 없는 범주가 됩니다. 이 매개변수를 사용하면 고유하지 않은 레이블을 허용할 수 있습니다.

  ```python
  >>> pd.cut(np.array([1, 7, 5, 4, 6, 3]), 3, labels=["B", "A", "B"], ordered=False)
  ['B', 'B', 'A', 'A', 'B', 'B']
  Categories (2, str): ['A', 'B']
  ```

  `labels=False`는 구간만 돌려받고 싶다는 뜻입니다.

  ```python
  >>> pd.cut([0, 1, 1, 2], bins=4, labels=False)
  array([0, 1, 1, 3])
  ```

  Series를 입력으로 전달하면 범주형 dtype의 Series를 반환합니다.

  ```python
  >>> s = pd.Series(np.array([2, 4, 6, 8, 10]), index=["a", "b", "c", "d", "e"])
  >>> pd.cut(s, 3)
  ...
  a    (1.992, 4.667]
  b    (1.992, 4.667]
  c    (4.667, 7.333]
  d     (7.333, 10.0]
  e     (7.333, 10.0]
  dtype: category
  Categories (3, interval[float64, right]): [(1.992, 4.667] < (4.667, ...
  ```

  Series를 입력으로 전달하면 매핑된 값을 담은 Series를 반환합니다. 구간을 기준으로 값을 숫자로 매핑하는 데 사용합니다.

  ```python
  >>> s = pd.Series(np.array([2, 4, 6, 8, 10]), index=["a", "b", "c", "d", "e"])
  >>> pd.cut(s, [0, 2, 4, 6, 8, 10], labels=False, retbins=True, right=False)
  ...
  (a    1.0
   b    2.0
   c    3.0
   d    4.0
   e    NaN
   dtype: float64,
   array([ 0,  2,  4,  6,  8, 10]))
  ```

  구간이 고유하지 않을 때 drop 옵션을 사용합니다.

  ```python
  >>> pd.cut(
  ...     s,
  ...     [0, 2, 4, 6, 10, 10],
  ...     labels=False,
  ...     retbins=True,
  ...     right=False,
  ...     duplicates="drop",
  ... )
  ...
  (a    1.0
   b    2.0
   c    3.0
   d    3.0
   e    NaN
   dtype: float64,
   array([ 0,  2,  4,  6, 10]))
  ```

  bins에 IntervalIndex를 전달하면 정확히 그 범주들이 됩니다. IntervalIndex가 포함하지 않는 값은 NaN으로 설정된다는 점에 주목하세요. 0은 첫 번째 구간(오른쪽이 닫힌 구간)의 왼쪽에 있고, 1.5는 두 구간 사이에 있습니다.

  ```python
  >>> bins = pd.IntervalIndex.from_tuples([(0, 1), (2, 3), (4, 5)])
  >>> pd.cut([0, 0.5, 1.5, 2.5, 4.5], bins)
  [NaN, (0.0, 1.0], NaN, (2.0, 3.0], (4.0, 5.0]]
  Categories (3, interval[int64, right]): [(0, 1] < (2, 3] < (4, 5]]
  ```

  cut과 함께 np.histogram_bin_edges 사용하기

  ```python
  >>> pd.cut(
  ...     np.array([1, 7, 5, 4]),
  ...     bins=np.histogram_bin_edges(np.array([1, 7, 5, 4]), bins="auto"),
  ... )
  ...
  [NaN, (5.0, 7.0], (3.0, 5.0], (3.0, 5.0]]
  Categories (3, interval[float64, right]): [(1.0, 3.0] < (3.0, 5.0] < (5.0, 7.0]]
  ```
