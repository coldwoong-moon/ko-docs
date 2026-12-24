<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.aggregate.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.aggregate

**DataFrame.aggregate(*func=None*, *axis=0*, args*, *kwargs*)**
  지정한 축을 따라 하나 이상의 연산으로 집계합니다.

  이 메서드를 사용하면 `sum`, `mean`, `min` 같은 여러 집계 함수를 한 번에 결합할 수 있으며, 열별 또는 행별로 적용할 수 있습니다. 함수는 문자열, 콜러블, 리스트, 또는 열 레이블을 원하는 집계에 매핑하는 딕셔너리로 받습니다.

  **매개변수:**
    **func : function, str, list or dict**
      데이터를 집계하는 데 사용할 함수입니다. 함수라면 DataFrame을 전달받거나 DataFrame.apply에 전달되었을 때 동작해야 합니다.

      허용되는 조합은 다음과 같습니다.

      - function
      - string function name
      - 함수 및/또는 함수 이름의 리스트. 예: `[np.sum, 'mean']`
      - 축 레이블 -> 함수, 함수 이름 또는 이들의 리스트로 이루어진 딕셔너리.

    **axis : {0 or ‘index’, 1 or ‘columns’}, default 0**
      0 또는 ‘index’이면 각 열에 함수를 적용합니다. 1 또는 ‘columns’이면 각 행에 함수를 적용합니다.

    ***args**
      func에 전달할 위치 인수입니다.

    **kwargs**
      func에 전달할 키워드 인수입니다.

  **반환값:**
    **scalar, Series or DataFrame**
      반환값은 다음 중 하나일 수 있습니다.

      - scalar : Series.agg를 단일 함수로 호출한 경우
      - Series : DataFrame.agg를 단일 함수로 호출한 경우
      - DataFrame : DataFrame.agg를 여러 함수로 호출한 경우

  더 보기

  **[`DataFrame.apply`](pandas.DataFrame.apply.md#pandas.DataFrame.apply "pandas.DataFrame.apply")**
    모든 종류의 연산을 수행합니다.

  **[`DataFrame.transform`](pandas.DataFrame.transform.md#pandas.DataFrame.transform "pandas.DataFrame.transform")**
    변환 유형의 연산을 수행합니다.

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")**
    그룹에 대해 연산을 수행합니다.

  **[`DataFrame.resample`](pandas.DataFrame.resample.md#pandas.DataFrame.resample "pandas.DataFrame.resample")**
    리샘플링된 구간에 대해 연산을 수행합니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md#pandas.DataFrame.rolling "pandas.DataFrame.rolling")**
    이동 윈도우에 대해 연산을 수행합니다.

  **[`DataFrame.expanding`](pandas.DataFrame.expanding.md#pandas.DataFrame.expanding "pandas.DataFrame.expanding")**
    확장 윈도우에 대해 연산을 수행합니다.

  **`core.window.ewm.ExponentialMovingWindow`**
    지수 가중 윈도우에 대해 연산을 수행합니다.

  비고

  집계 연산은 항상 인덱스(기본값) 또는 열 축 중 한 축에 대해 수행됩니다. 이 동작은 numpy 집계 함수(mean, median, prod, sum, std, var)와 다릅니다. numpy에서는 기본적으로 평탄화한 배열의 집계를 계산합니다. 예를 들어 `numpy.mean(arr_2d, axis=0)`이 아니라 `numpy.mean(arr_2d)`와 같습니다.

  agg는 aggregate의 별칭입니다. 별칭을 사용하세요.

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  전달된 사용자 정의 함수는 평가를 위해 Series를 전달받습니다.

  `func`가 인덱스 레이블 재지정을 정의하면 `axis`는 `0` 또는 `index`여야 합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [[1, 2, 3], [4, 5, 6], [7, 8, 9], [np.nan, np.nan, np.nan]],
  ...     columns=["A", "B", "C"],
  ... )
  ```

  행에 대해 이 함수들을 집계합니다.

  ```python
  >>> df.agg(["sum", "min"])
          A     B     C
  sum  12.0  15.0  18.0
  min   1.0   2.0   3.0
  ```

  열마다 다른 집계를 수행합니다.

  ```python
  >>> df.agg({"A": ["sum", "min"], "B": ["min", "max"]})
          A    B
  sum  12.0  NaN
  min   1.0  2.0
  max   NaN  8.0
  ```

  열에 대해 서로 다른 함수를 집계하고 결과 DataFrame의 인덱스 이름을 바꿉니다.

  ```python
  >>> df.agg(x=("A", "max"), y=("B", "min"), z=("C", "mean"))
       A    B    C
  x  7.0  NaN  NaN
  y  NaN  2.0  NaN
  z  NaN  NaN  6.0
  ```

  열에 대해 집계합니다.

  ```python
  >>> df.agg("mean", axis="columns")
  0    2.0
  1    5.0
  2    8.0
  3    NaN
  dtype: float64
  ```
