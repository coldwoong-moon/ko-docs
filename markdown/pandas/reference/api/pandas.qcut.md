<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.qcut.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.qcut

**pandas.qcut(*x*, *q*, *labels=None*, *retbins=False*, *precision=3*, *duplicates='raise'*)**
  분위수 기반 이산화 함수입니다.

  순위 또는 표본 분위수를 기준으로 변수를 크기가 같은 버킷으로 이산화합니다. 예를 들어 값 1000개를 10개의 분위수로 나누면 각 데이터 점이 속한 분위수를 나타내는 Categorical 객체가 만들어집니다.

  **매개변수:**
    **x : 1d ndarray or Series**
      이산화할 입력 Numpy 배열 또는 pandas Series 객체입니다.

    **q : int or list-like of float**
      분위수의 개수입니다. 십분위수는 10, 사분위수는 4 등입니다. 또는 분위수의 배열일 수 있습니다. 예를 들어 사분위수는 [0, .25, .5, .75, 1.]입니다.

    **labels : array or False, default None**
      결과 구간의 레이블로 사용합니다. 결과 구간과 길이가 같아야 합니다. False이면 구간의 정수 지시자만 반환합니다. True이면 오류가 발생합니다.

    **retbins : bool, optional**
      (bins, labels)를 반환할지 여부입니다. bins를 스칼라로 지정할 때 유용할 수 있습니다.

    **precision : int, optional**
      구간 레이블을 저장하고 표시할 정밀도입니다.

    **duplicates : {default ‘raise’, ‘drop’}, optional**
      구간 경계가 고유하지 않으면 ValueError를 발생시키거나 고유하지 않은 것을 제거합니다.

  **반환값:**
    **out : Categorical 또는 Series, labels가 False이면 정수 배열**
      반환 타입(Categorical 또는 Series)은 입력에 따라 다릅니다. 입력이 Series이면 category 타입의 Series이고, 그렇지 않으면 Categorical입니다. 범주형 데이터를 반환할 때 구간은 범주로 표현됩니다.

    **bins : ndarray of floats**
      retbins가 True인 경우에만 반환됩니다.

  더 보기

  **[`cut`](pandas.cut.md#pandas.cut "pandas.cut")**
    값을 이산 구간으로 나눕니다.

  **[`Series.quantile`](pandas.Series.quantile.md#pandas.Series.quantile "pandas.Series.quantile")**
    주어진 분위수에 해당하는 값을 반환합니다.

  비고

  범위를 벗어난 값은 결과 Categorical 객체에서 NA가 됩니다. 더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-tile)를 참고하세요.

  예제

  ```python
  >>> pd.qcut(range(5), 4)
  ...
  [(-0.001, 1.0], (-0.001, 1.0], (1.0, 2.0], (2.0, 3.0], (3.0, 4.0]]
  Categories (4, interval[float64, right]): [(-0.001, 1.0] < (1.0, 2.0] ...
  ```

  ```python
  >>> pd.qcut(range(5), 3, labels=["good", "medium", "bad"])
  ...
  [good, good, medium, bad, bad]
  Categories (3, str): [good < medium < bad]
  ```

  ```python
  >>> pd.qcut(range(5), 4, labels=False)
  array([0, 0, 1, 2, 3])
  ```
