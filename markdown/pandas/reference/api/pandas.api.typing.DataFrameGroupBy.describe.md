<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.describe.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.describe

**DataFrameGroupBy.describe(*percentiles=None*, *include=None*, *exclude=None*)**
  각 그룹의 기술 통계를 생성합니다.

  각 그룹 안에서 `NaN` 값을 제외하고 분석 대상인 각 열의 분포의 중심 경향, 산포, 형태를 요약합니다. 기본적으로 숫자 열만 분석합니다. 숫자가 아닌 열도 분석하려면 `include`를 전달하세요(또는 dtype을 기준으로 열을 빼려면 `exclude`를 전달하세요).

  **매개변수:**
    **percentiles : list-like of numbers, optional**
      출력에 포함할 백분위수입니다. 모두 0과 1 사이여야 합니다. 기본값 `None`은 25번째, 50번째, 75번째 백분위수를 반환합니다.

    **include : ‘all’, list-like of dtypes or None (default), optional**
      포함할 열 dtype입니다. 선택지는 다음과 같습니다.

      - `'all'` : 숫자가 아닌 열을 포함해 모든 열을 포함합니다.
      - dtype의 리스트형 객체 : [`DataFrame.select_dtypes()`](pandas.DataFrame.select_dtypes.md)와 같은 방식으로 결과를 주어진 dtype의 열로 제한합니다(예: `include=[np.number]` 또는 `include=["category"]`).
      - `None` (기본값) : 숫자 열만 포함하며, 숫자 열이 없으면 대신 object 열과 범주형 열을 포함합니다.

    **exclude : list-like of dtypes or None (default), optional**
      [`DataFrame.select_dtypes()`](pandas.DataFrame.select_dtypes.md)와 같은 방식으로 결과에서 뺄 열 dtype입니다. `None`(기본값)이면 아무것도 제외하지 않습니다.

  **반환값:**
    **DataFrame**
      그룹마다 행이 하나씩 있습니다. 열은 MultiIndex를 이루며, 바깥쪽 레벨은 분석한 열이고 안쪽 레벨은 통계량 이름입니다.

  더 보기

  **[`DataFrame.describe`](pandas.DataFrame.describe.md)**
    DataFrame의 기술 통계량을 생성합니다.

  **[`SeriesGroupBy.describe`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.describe.html#pandas.api.typing.SeriesGroupBy.describe "(pandasref에서)")**
    Series의 각 그룹에 대한 기술 통계량을 생성합니다.

  **[`DataFrame.select_dtypes`](pandas.DataFrame.select_dtypes.md)**
    dtype을 기준으로 열을 포함하거나 제외한 DataFrame의 부분집합입니다.

  비고

  숫자 열의 그룹별 통계량은 `count`, `mean`, `std`, `min`, `max`와 요청한 백분위수입니다. 기본적으로 하위 백분위수는 `25`이고 상위 백분위수는 `75`입니다. `50` 백분위수는 중앙값과 같습니다.

  object 열의 그룹별 통계량은 `count`, `unique`, `top`, `freq`입니다. `top`은 그룹 안에서 가장 흔한 값이고 `freq`는 그 값의 개수입니다.

  예제

  ```python
  >>> df = pd.DataFrame({"group": ["a", "a", "b", "b"], "value": [1, 2, 3, 4]})
  >>> df.groupby("group").describe()
        value
        count mean       std  min   25%  50%   75%  max
  group
  a       2.0  1.5  0.707107  1.0  1.25  1.5  1.75  2.0
  b       2.0  3.5  0.707107  3.0  3.25  3.5  3.75  4.0
  ```
