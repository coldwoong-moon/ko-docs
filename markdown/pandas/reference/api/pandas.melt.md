<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.melt.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.melt

**pandas.melt(*frame*, *id_vars=None*, *value_vars=None*, *var_name=None*, *value_name='value'*, *col_level=None*, *ignore_index=True*)**
  DataFrame을 넓은 형식에서 긴 형식으로 언피벗하며, 선택적으로 식별자를 설정된 채로 남깁니다.

  이 함수는 하나 이상의 열이 식별자 변수(id_vars)이고 나머지 모든 열은 측정 변수(value_vars)로 간주되어 행 축으로 “언피벗”되는 형식으로 DataFrame을 재구성할 때 유용합니다. 그 결과 식별자가 아닌 열은 ‘variable’과 ‘value’ 두 개만 남습니다.

  **매개변수:**
    **frame : DataFrame**
      언피벗할 DataFrame입니다.

    **id_vars : scalar, tuple, list, or ndarray, optional**
      식별자 변수로 사용할 열입니다.

    **value_vars : scalar, tuple, list, or ndarray, optional**
      언피벗할 열입니다. 지정하지 않으면 id_vars로 설정되지 않은 모든 열을 사용합니다.

    **var_name : scalar, tuple, list, or ndarray, optional**
      ‘variable’ 열에 사용할 이름입니다. None이면 `frame.columns.name` 또는 ‘variable’을 사용합니다. 열이 MultiIndex이면 스칼라여야 합니다.

    **value_name : scalar, default ‘value’**
      ‘value’ 열에 사용할 이름입니다. 기존 열 레이블일 수 없습니다.

    **col_level : scalar, optional**
      열이 MultiIndex이면 이 레벨을 사용해 melt합니다.

    **ignore_index : bool, default True**
      True이면 원래 인덱스를 무시합니다. False이면 원래 인덱스를 유지합니다. 인덱스 레이블은 필요에 따라 반복됩니다.

  **반환값:**
    **DataFrame**
      언피벗된 DataFrame입니다.

  더 보기

  **[`DataFrame.melt`](pandas.DataFrame.melt.md#pandas.DataFrame.melt "pandas.DataFrame.melt")**
    동일한 메서드입니다.

  **[`pivot_table`](pandas.pivot_table.md#pandas.pivot_table "pandas.pivot_table")**
    스프레드시트 스타일의 피벗 테이블을 DataFrame으로 만듭니다.

  **[`DataFrame.pivot`](pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")**
    주어진 인덱스 / 열 값으로 구성한, 재구성된 DataFrame을 반환합니다.

  **[`DataFrame.explode`](pandas.DataFrame.explode.md#pandas.DataFrame.explode "pandas.DataFrame.explode")**
    리스트형 열이 있는 DataFrame을 긴 형식으로 펼칩니다.

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-melt)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": {0: "a", 1: "b", 2: "c"},
  ...         "B": {0: 1, 1: 3, 2: 5},
  ...         "C": {0: 2, 1: 4, 2: 6},
  ...     }
  ... )
  >>> df
     A  B  C
  0  a  1  2
  1  b  3  4
  2  c  5  6
  ```

  ```python
  >>> pd.melt(df, id_vars=["A"], value_vars=["B"])
     A variable  value
  0  a        B      1
  1  b        B      3
  2  c        B      5
  ```

  ```python
  >>> pd.melt(df, id_vars=["A"], value_vars=["B", "C"])
     A variable  value
  0  a        B      1
  1  b        B      3
  2  c        B      5
  3  a        C      2
  4  b        C      4
  5  c        C      6
  ```

  ‘variable’과 ‘value’ 열의 이름을 사용자 지정할 수 있습니다.

  ```python
  >>> pd.melt(
  ...     df,
  ...     id_vars=["A"],
  ...     value_vars=["B"],
  ...     var_name="myVarname",
  ...     value_name="myValname",
  ... )
     A myVarname  myValname
  0  a         B          1
  1  b         B          3
  2  c         B          5
  ```

  원래 인덱스 값을 유지할 수 있습니다.

  ```python
  >>> pd.melt(df, id_vars=["A"], value_vars=["B", "C"], ignore_index=False)
     A variable  value
  0  a        B      1
  1  b        B      3
  2  c        B      5
  0  a        C      2
  1  b        C      4
  2  c        C      6
  ```

  다중 인덱스 열이 있는 경우:

  ```python
  >>> df.columns = [list("ABC"), list("DEF")]
  >>> df
     A  B  C
     D  E  F
  0  a  1  2
  1  b  3  4
  2  c  5  6
  ```

  ```python
  >>> pd.melt(df, col_level=0, id_vars=["A"], value_vars=["B"])
     A variable  value
  0  a        B      1
  1  b        B      3
  2  c        B      5
  ```

  ```python
  >>> pd.melt(df, id_vars=[("A", "D")], value_vars=[("B", "E")])
    (A, D) variable_0 variable_1  value
  0      a          B          E      1
  1      b          B          E      3
  2      c          B          E      5
  ```
