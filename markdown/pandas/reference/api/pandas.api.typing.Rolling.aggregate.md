<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.Rolling.aggregate.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.Rolling.aggregate

**Rolling.aggregate(*func=None*, args*, *kwargs*)**
  지정한 축을 따라 하나 이상의 연산으로 집계합니다.

  이 메서드는 여러 집계 함수(예: `'sum'`, `'mean'`)를 한 번의 호출로 결합할 수 있게 해 주며, 각 롤링 윈도우에 적용한 함수마다 결과를 반환합니다.

  **매개변수:**
    **func : function, str, list or dict**
      데이터를 집계하는 데 사용할 함수입니다. 함수라면 Series/Dataframe을 전달받거나 Series/Dataframe.apply에 전달되었을 때 동작해야 합니다.

      허용되는 조합은 다음과 같습니다.

      - function
      - string function name
      - 함수 및/또는 함수 이름의 리스트. 예: `[np.sum, 'mean']`
      - 축 레이블 -> 함수, 함수 이름 또는 이들의 리스트로 이루어진 딕셔너리.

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

  **[`Series.rolling`](pandas.Series.rolling.md)**
    Series 데이터로 호출하는 객체입니다.

  **[`DataFrame.rolling`](pandas.DataFrame.rolling.md)**
    DataFrame 데이터로 호출하는 객체입니다.

  비고

  집계 연산은 항상 인덱스(기본값) 또는 열 축 중 한 축에 대해 수행됩니다. 이 동작은 numpy 집계 함수(mean, median, prod, sum, std, var)와 다릅니다. numpy에서는 기본적으로 평탄화한 배열의 집계를 계산합니다. 예를 들어 `numpy.mean(arr_2d, axis=0)`이 아니라 `numpy.mean(arr_2d)`와 같습니다.

  agg는 aggregate의 별칭입니다. 별칭을 사용하세요.

  전달된 객체를 변경하는 함수는 예기치 않은 동작이나 오류를 일으킬 수 있으며 지원되지 않습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](../../user_guide/gotchas.md#gotchas-udf-mutation)을 참고하세요.

  전달된 사용자 정의 함수는 평가를 위해 Series를 전달받습니다.

  `func`가 인덱스 레이블 재지정을 정의하면 `axis`는 `0` 또는 `index`여야 합니다.

  예제

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3], "B": [4, 5, 6], "C": [7, 8, 9]})
  >>> df
  A  B  C
  0  1  4  7
  1  2  5  8
  2  3  6  9
  ```

  ```python
  >>> df.rolling(2).sum()
      A     B     C
  0  NaN   NaN   NaN
  1  3.0   9.0  15.0
  2  5.0  11.0  17.0
  ```

  ```python
  >>> df.rolling(2).agg({"A": "sum", "B": "min"})
      A    B
  0  NaN  NaN
  1  3.0  4.0
  2  5.0  5.0
  ```
