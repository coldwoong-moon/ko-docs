<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.crosstab

**pandas.crosstab(*index*, *columns*, *values=None*, *rownames=None*, *colnames=None*, *aggfunc=None*, *margins=False*, *margins_name='All'*, *dropna=True*, *normalize=False*)**
  두 개 이상의 요인에 대한 단순 교차표를 계산합니다.

  기본적으로, 값의 배열과 집계 함수를 전달하지 않으면 요인의 빈도표를 계산합니다.

  **매개변수:**
    **index : 배열형 객체, Series 또는 배열/Series의 리스트**
      행에서 그룹화할 기준 값입니다.

    **columns : 배열형 객체, Series 또는 배열/Series의 리스트**
      열에서 그룹화할 기준 값입니다.

    **values : array-like, optional**
      요인에 따라 집계할 값의 배열입니다. aggfunc를 지정해야 합니다.

    **rownames : sequence, default None**
      전달하면 전달한 행 배열의 개수와 일치해야 합니다.

    **colnames : sequence, default None**
      전달하면 전달한 열 배열의 개수와 일치해야 합니다.

    **aggfunc : function, optional**
      지정하면 values도 지정해야 합니다.

    **margins : bool, default False**
      행/열 여백(소계)을 추가합니다.

    **margins_name : str, default ‘All’**
      margins가 True일 때 합계를 담을 행/열의 이름입니다.

    **dropna : bool, default True**
      항목이 모두 NaN인 열을 포함하지 않습니다.

    **normalize : bool, {‘all’, ‘index’, ‘columns’}, or {0,1}, default False**
      모든 값을 값의 합으로 나누어 정규화합니다.

      - ‘all’ 또는 True를 전달하면 모든 값에 대해 정규화합니다.
      - ‘index’를 전달하면 각 행에 대해 정규화합니다.
      - ‘columns’를 전달하면 각 열에 대해 정규화합니다.
      - margins가 True이면 여백 값도 정규화합니다.

  **반환값:**
    **DataFrame**
      데이터의 교차표입니다.

  더 보기

  **[`DataFrame.pivot`](pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")**
    열 값을 기준으로 데이터를 재구성합니다.

  **[`pivot_table`](pandas.pivot_table.md#pandas.pivot_table "pandas.pivot_table")**
    DataFrame으로 피벗 테이블을 만듭니다.

  비고

  교차표의 행 또는 열 이름을 지정하지 않으면, 전달된 Series의 name 어트리뷰트를 사용합니다.

  기본값인 `dropna=True`에서는 입력에서 관측된 사례가 없는 범주가 교차표에서 제거됩니다. `dropna=False`이면 실제 데이터에 특정 범주의 사례가 없더라도 모든 Categorical 입력의 모든 범주가 포함됩니다.

  Series 인수는 표를 만들기 전에 인덱스를 기준으로 맞춰집니다. 맞춘 뒤 값이 하나라도 누락된 행(예: 모든 Series에 있지는 않은 인덱스 레이블)은 제거됩니다. 겹치는 인덱스가 없으면 빈 DataFrame을 반환합니다.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-crosstabulations)를 참고하세요.

  예제

  ```python
  >>> a = np.array(
  ...     [
  ...         "foo",
  ...         "foo",
  ...         "foo",
  ...         "foo",
  ...         "bar",
  ...         "bar",
  ...         "bar",
  ...         "bar",
  ...         "foo",
  ...         "foo",
  ...         "foo",
  ...     ],
  ...     dtype=object,
  ... )
  >>> b = np.array(
  ...     [
  ...         "one",
  ...         "one",
  ...         "one",
  ...         "two",
  ...         "one",
  ...         "one",
  ...         "one",
  ...         "two",
  ...         "two",
  ...         "two",
  ...         "one",
  ...     ],
  ...     dtype=object,
  ... )
  >>> c = np.array(
  ...     [
  ...         "dull",
  ...         "dull",
  ...         "shiny",
  ...         "dull",
  ...         "dull",
  ...         "shiny",
  ...         "shiny",
  ...         "dull",
  ...         "shiny",
  ...         "shiny",
  ...         "shiny",
  ...     ],
  ...     dtype=object,
  ... )
  >>> pd.crosstab(a, [b, c], rownames=["a"], colnames=["b", "c"])
  b   one        two
  c   dull shiny dull shiny
  a
  bar    1     2    1     0
  foo    2     2    1     2
  ```

  values와 aggfunc를 전달하면 개수를 세는 대신 각 그룹 안에서 값을 집계합니다.

  ```python
  >>> vals = np.array([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11])
  >>> pd.crosstab(a, b, values=vals, aggfunc="sum", rownames=["a"], colnames=["b"])
  b    one  two
  a
  bar   18    8
  foo   17   23
  ```

  여기서 ‘c’와 ‘f’는 데이터에 나타나지 않으며, dropna의 기본값이 True이므로 출력에 표시되지 않습니다. 데이터가 없는 범주를 보존하려면 dropna=False로 설정하세요.

  ```python
  >>> foo = pd.Categorical(["a", "b"], categories=["a", "b", "c"])
  >>> bar = pd.Categorical(["d", "e"], categories=["d", "e", "f"])
  >>> pd.crosstab(foo, bar)
  col_0  d  e
  row_0
  a      1  0
  b      0  1
  >>> pd.crosstab(foo, bar, dropna=False)
  col_0  d  e  f
  row_0
  a      1  0  0
  b      0  1  0
  c      0  0  0
  ```
