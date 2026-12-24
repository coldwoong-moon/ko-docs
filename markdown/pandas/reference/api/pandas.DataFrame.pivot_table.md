<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.pivot_table

**DataFrame.pivot_table(*values=None*, *index=None*, *columns=None*, *aggfunc='mean'*, *fill_value=None*, *margins=False*, *dropna=True*, *margins_name='All'*, *observed=True*, *sort=True*, *kwargs*)**
  스프레드시트 스타일의 피벗 테이블을 DataFrame으로 만듭니다.

  피벗 테이블의 레벨은 결과 DataFrame의 인덱스와 열에 있는 MultiIndex 객체(계층적 인덱스)에 저장됩니다.

  **매개변수:**
    **values : list-like or scalar, optional**
      집계할 하나 이상의 열입니다.

    **index : 열, Grouper, 배열 또는 이들의 시퀀스**
      피벗 테이블 인덱스에서 그룹화할 기준 키입니다. 리스트를 전달하면 다른 타입(리스트 제외)은 무엇이든 담을 수 있습니다. 배열을 전달하면 데이터와 길이가 같아야 하며 열 값과 같은 방식으로 사용됩니다.

    **columns : 열, Grouper, 배열 또는 이들의 시퀀스**
      피벗 테이블 열에서 그룹화할 기준 키입니다. 리스트를 전달하면 다른 타입(리스트 제외)은 무엇이든 담을 수 있습니다. 배열을 전달하면 데이터와 길이가 같아야 하며 열 값과 같은 방식으로 사용됩니다.

    **aggfunc : 함수, 함수의 리스트, 딕셔너리, default “mean”**
      함수의 리스트를 전달하면 결과 피벗 테이블은 최상위 레벨이 함수 이름(함수 객체 자체에서 추론)인 계층적 열을 가집니다. dict를 전달하면 키는 집계할 열이고 값은 함수 또는 함수의 리스트입니다. `margin=True`이면 aggfunc를 사용해 부분 집계를 계산합니다.

    **fill_value : scalar, default None**
      (집계 후 결과 피벗 테이블에서) 결측값을 대체할 값입니다.

    **margins : bool, default False**
      `margins=True`이면 행과 열의 범주에 걸친 부분 그룹 집계를 담은 특별한 `All` 열과 행이 추가됩니다.

    **dropna : bool, default True**
      항목이 모두 NaN인 열을 포함하지 않습니다. True이면,

      - 어느 열에든 NA 값이 있는 행은 여백을 계산하기 전에 제외되고,
      - NA 값을 포함하는 인덱스/열 키를 제거합니다([`DataFrame.groupby()`](pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")의 `dropna` 매개변수 참고).

    **margins_name : str, default ‘All’**
      margins가 True일 때 합계를 담을 행 / 열의 이름입니다.

    **observed : bool, default True**
      그루퍼 중 하나라도 Categorical인 경우에만 적용됩니다. True이면 범주형 그루퍼의 관측된 값만 표시합니다. False이면 범주형 그루퍼의 모든 값을 표시합니다.

      버전 3.0.0에서 변경: 이제 기본값은 `True`입니다.

    **sort : bool, default True**
      결과를 정렬할지 지정합니다.

    **kwargs : dict**
      `aggfunc`에 전달할 선택적 키워드 인수입니다.

  **반환값:**
    **DataFrame**
      Excel 스타일의 피벗 테이블입니다.

  더 보기

  **[`DataFrame.pivot`](pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")**
    숫자가 아닌 데이터를 처리할 수 있는, 집계 없는 피벗입니다.

  **[`DataFrame.melt`](pandas.DataFrame.melt.md#pandas.DataFrame.melt "pandas.DataFrame.melt")**
    DataFrame을 넓은 형식에서 긴 형식으로 언피벗하며, 선택적으로 식별자를 설정된 채로 남깁니다.

  **[`wide_to_long`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html)**
    넓은 패널을 긴 형식으로 변환합니다. melt보다 유연성은 떨어지지만 사용하기 더 쉽습니다.

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-pivot)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [
  ...             "foo",
  ...             "foo",
  ...             "foo",
  ...             "foo",
  ...             "foo",
  ...             "bar",
  ...             "bar",
  ...             "bar",
  ...             "bar",
  ...         ],
  ...         "B": [
  ...             "one",
  ...             "one",
  ...             "one",
  ...             "two",
  ...             "two",
  ...             "one",
  ...             "one",
  ...             "two",
  ...             "two",
  ...         ],
  ...         "C": [
  ...             "small",
  ...             "large",
  ...             "large",
  ...             "small",
  ...             "small",
  ...             "large",
  ...             "small",
  ...             "small",
  ...             "large",
  ...         ],
  ...         "D": [1, 2, 2, 3, 3, 4, 5, 6, 7],
  ...         "E": [2, 4, 5, 5, 6, 6, 8, 9, 9],
  ...     }
  ... )
  >>> df
       A    B      C  D  E
  0  foo  one  small  1  2
  1  foo  one  large  2  4
  2  foo  one  large  2  5
  3  foo  two  small  3  5
  4  foo  two  small  3  6
  5  bar  one  large  4  6
  6  bar  one  small  5  8
  7  bar  two  small  6  9
  8  bar  two  large  7  9
  ```

  이 첫 번째 예제는 합을 구해 값을 집계합니다.

  ```python
  >>> table = pd.pivot_table(
  ...     df, values="D", index=["A", "B"], columns=["C"], aggfunc="sum"
  ... )
  >>> table
  C        large  small
  A   B
  bar one    4.0    5.0
      two    7.0    6.0
  foo one    4.0    1.0
      two    NaN    6.0
  ```

  fill_value 매개변수를 사용해 결측값을 채울 수도 있습니다.

  ```python
  >>> table = pd.pivot_table(
  ...     df,
  ...     values="D",
  ...     index=["A", "B"],
  ...     columns=["C"],
  ...     aggfunc="sum",
  ...     fill_value=0,
  ... )
  >>> table
  C        large  small
  A   B
  bar one      4      5
      two      7      6
  foo one      4      1
      two      0      6
  ```

  다음 예제는 여러 열에 걸쳐 평균을 구해 집계합니다.

  ```python
  >>> table = pd.pivot_table(
  ...     df,
  ...     values=["D", "E"],
  ...     index=["A", "C"],
  ...     aggfunc={"D": "mean", "E": "mean"},
  ... )
  >>> table
                  D         E
  A   C
  bar large  5.500000  7.500000
      small  5.500000  8.500000
  foo large  2.000000  4.500000
      small  2.333333  4.333333
  ```

  주어진 값 열에 대해 여러 유형의 집계를 계산할 수도 있습니다.

  ```python
  >>> table = pd.pivot_table(
  ...     df,
  ...     values=["D", "E"],
  ...     index=["A", "C"],
  ...     aggfunc={"D": "mean", "E": ["min", "max", "mean"]},
  ... )
  >>> table
                    D   E
                 mean max      mean  min
  A   C
  bar large  5.500000   9  7.500000    6
      small  5.500000   9  8.500000    8
  foo large  2.000000   5  4.500000    4
      small  2.333333   6  4.333333    2
  ```
