<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.last.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.last

**DataFrameGroupBy.last(*numeric_only=False*, *min_count=-1*, *skipna=True*)**
  각 그룹 안에서 각 열의 마지막 항목을 계산합니다.

  NA 값은 기본적으로 건너뛰므로, 결과는 열마다 NA가 아닌 마지막 값입니다. 이 값은 그룹의 마지막 행과 다를 수 있습니다. NA를 유지하려면 `skipna=False`를 전달하세요.

  **매개변수:**
    **numeric_only : bool, default False**
      float, int, boolean 열만 포함합니다. None이면 모든 열을 사용해 보고, 안 되면 숫자 데이터만 사용합니다.

    **min_count : int, default -1**
      연산을 수행하는 데 필요한 유효한 값의 개수입니다. 유효한 값이 `min_count`개보다 적으면 결과는 NA입니다.

    **skipna : bool, default True**
      NA 값을 제외합니다. 그룹 전체가 NA이면 결과는 NA입니다.

      버전 2.2.1에 추가.

  **반환값:**
    **Series 또는 DataFrame**
      각 그룹 안의 마지막 값입니다.

  더 보기

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md)**
    DataFrame의 각 행 또는 열에 groupby 함수를 적용합니다.

  **[`api.typing.DataFrameGroupBy.first`](pandas.api.typing.DataFrameGroupBy.first.md)**
    각 그룹 안에서 각 열의 첫 번째 항목을 계산합니다.

  **[`api.typing.DataFrameGroupBy.nth`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nth.html)**
    각 그룹에서 n번째 행을 가져옵니다.

  예제

  ```python
  >>> df = pd.DataFrame(dict(A=[1, 1, 3], B=[5, None, 6], C=[1, 2, 3]))
  >>> df.groupby("A").last()
       B  C
  A
  1  5.0  2
  3  6.0  3
  ```
