<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.merge.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.merge

**pandas.merge(*left*, *right*, *how='inner'*, *on=None*, *left_on=None*, *right_on=None*, *left_index=False*, *right_index=False*, *sort=False*, *suffixes=('_x'*, *'_y')*, *copy=<no_default>*, *indicator=False*, *validate=None*)**
  DataFrame이나 이름 있는 Series 객체를 데이터베이스 스타일 조인으로 병합합니다.

  이름 있는 Series 객체는 이름 있는 열이 하나인 DataFrame으로 취급합니다.

  조인은 열 또는 인덱스를 기준으로 수행됩니다. 열과 열을 조인하면 DataFrame 인덱스는 *무시됩니다*. 그렇지 않고 인덱스와 인덱스를 조인하거나 인덱스를 하나 이상의 열과 조인하면 인덱스가 전달됩니다. 교차 병합을 수행할 때는 병합 기준 열을 지정할 수 없습니다.

  경고

  두 키 열 모두에 키가 null 값인 행이 있으면 그 행들은 서로 일치하는 것으로 처리됩니다. 이는 일반적인 SQL 조인 동작과 다르며 예상치 못한 결과로 이어질 수 있습니다.

  **매개변수:**
    **left : DataFrame 또는 이름 있는 Series**
      병합할 첫 번째 pandas 객체입니다.

    **right : DataFrame 또는 이름 있는 Series**
      병합할 두 번째 pandas 객체입니다.

    **how : {‘left’, ‘right’, ‘outer’, ‘inner’, ‘cross’, ‘left_anti’, ‘right_anti},**
      기본값은 ‘inner’입니다. 수행할 병합의 유형입니다.

      - left: 왼쪽 프레임의 키만 사용합니다. SQL left outer join과 비슷하며, 키 순서를 보존합니다.
      - right: 오른쪽 프레임의 키만 사용합니다. SQL right outer join과 비슷하며, 키 순서를 보존합니다.
      - outer: 두 프레임의 키의 합집합을 사용합니다. SQL full outer join과 비슷하며, 키를 사전순으로 정렬합니다.
      - inner: 두 프레임의 키의 교집합을 사용합니다. SQL inner join과 비슷하며, 왼쪽 키의 순서를 보존합니다.
      - cross: 두 프레임의 데카르트 곱을 만들고, 왼쪽 키의 순서를 보존합니다.
      - left_anti: 왼쪽 프레임의 키 중 오른쪽 프레임에 없는 키만 사용합니다. SQL left anti join과 비슷하며, 키 순서를 보존합니다.
      - right_anti: 오른쪽 프레임의 키 중 왼쪽 프레임에 없는 키만 사용합니다. SQL right anti join과 비슷하며, 키 순서를 보존합니다.

    **on : Hashable 또는 이들의 시퀀스**
      조인 기준이 되는 열 또는 인덱스 레벨 이름입니다. 두 DataFrame에 모두 있어야 합니다. on이 None이고 인덱스를 기준으로 병합하지 않으면, 기본값은 두 DataFrame의 열의 교집합입니다.

    **left_on : Hashable 또는 이들의 시퀀스, 또는 배열형 객체**
      왼쪽 DataFrame에서 조인 기준이 되는 열 또는 인덱스 레벨 이름입니다. 왼쪽 DataFrame과 길이가 같은 배열 또는 배열의 리스트일 수도 있습니다. 이 배열들은 열인 것처럼 취급됩니다.

    **right_on : Hashable 또는 이들의 시퀀스, 또는 배열형 객체**
      오른쪽 DataFrame에서 조인 기준이 되는 열 또는 인덱스 레벨 이름입니다. 오른쪽 DataFrame과 길이가 같은 배열 또는 배열의 리스트일 수도 있습니다. 이 배열들은 열인 것처럼 취급됩니다.

    **left_index : bool, default False**
      왼쪽 DataFrame의 인덱스를 조인 키로 사용합니다. MultiIndex이면 다른 DataFrame의 키 개수(인덱스 또는 열의 개수)가 레벨의 개수와 일치해야 합니다.

    **right_index : bool, default False**
      오른쪽 DataFrame의 인덱스를 조인 키로 사용합니다. left_index와 같은 주의 사항이 적용됩니다.

    **sort : bool, default False**
      결과 DataFrame에서 조인 키를 사전순으로 정렬합니다. False이면 조인 키의 순서는 조인 유형(how 키워드)에 따라 달라집니다.

    **suffixes : list-like, default is (“_x”, “_y”)**
      길이가 2인 시퀀스로, 각 요소는 선택적으로 left와 right의 겹치는 열 이름에 각각 붙일 접미사를 나타내는 문자열입니다. left 또는 right의 열 이름을 접미사 없이 그대로 두려면 문자열 대신 None 값을 전달하세요. 값 중 적어도 하나는 None이 아니어야 합니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **indicator : bool or str, default False**
      True이면 각 행의 출처에 관한 정보를 담은 “_merge”라는 열을 출력 DataFrame에 추가합니다. 문자열 인수를 제공해 열에 다른 이름을 붙일 수 있습니다. 이 열은 Categorical 타입이며, 병합 키가 왼쪽 DataFrame에만 나타나는 관측값은 “left_only”, 오른쪽 DataFrame에만 나타나는 관측값은 “right_only”, 두 DataFrame 모두에서 발견되는 관측값은 “both” 값을 갖습니다.

    **validate : str, 선택 사항**
      지정하면 병합이 지정한 유형인지 확인합니다.

      - “one_to_one” 또는 “1:1”: 병합 키가 왼쪽과 오른쪽 데이터셋 모두에서 고유한지 확인합니다.
      - “one_to_many” 또는 “1:m”: 병합 키가 왼쪽 데이터셋에서 고유한지 확인합니다.
      - “many_to_one” 또는 “m:1”: 병합 키가 오른쪽 데이터셋에서 고유한지 확인합니다.
      - “many_to_many” 또는 “m:m”: 허용되지만 확인은 수행하지 않습니다.

  **반환값:**
    **DataFrame**
      병합된 두 객체의 DataFrame입니다.

  더 보기

  **[`merge_ordered`](https://pandas.pydata.org/docs/reference/api/pandas.merge_ordered.html#pandas.merge_ordered "(pandasref에서)")**
    선택적으로 채우기/보간을 하며 병합합니다.

  **[`merge_asof`](https://pandas.pydata.org/docs/reference/api/pandas.merge_asof.html#pandas.merge_asof "(pandasref에서)")**
    가장 가까운 키를 기준으로 병합합니다.

  **[`DataFrame.join`](pandas.DataFrame.join.md#pandas.DataFrame.join "pandas.DataFrame.join")**
    인덱스를 사용하는 비슷한 메서드입니다.

  예제

  ```python
  >>> df1 = pd.DataFrame(
  ...     {"lkey": ["foo", "bar", "baz", "foo"], "value": [1, 2, 3, 5]}
  ... )
  >>> df2 = pd.DataFrame(
  ...     {"rkey": ["foo", "bar", "baz", "foo"], "value": [5, 6, 7, 8]}
  ... )
  >>> df1
      lkey value
  0   foo      1
  1   bar      2
  2   baz      3
  3   foo      5
  >>> df2
      rkey value
  0   foo      5
  1   bar      6
  2   baz      7
  3   foo      8
  ```

  lkey 열과 rkey 열을 기준으로 df1과 df2를 병합합니다. value 열에는 기본 접미사 _x와 _y가 붙습니다.

  ```python
  >>> df1.merge(df2, left_on="lkey", right_on="rkey")
    lkey  value_x rkey  value_y
  0  foo        1  foo        5
  1  foo        1  foo        8
  2  bar        2  bar        6
  3  baz        3  baz        7
  4  foo        5  foo        5
  5  foo        5  foo        8
  ```

  겹치는 열에 지정한 왼쪽 및 오른쪽 접미사를 붙여 DataFrame df1과 df2를 병합합니다.

  ```python
  >>> df1.merge(df2, left_on="lkey", right_on="rkey", suffixes=("_left", "_right"))
    lkey  value_left rkey  value_right
  0  foo           1  foo            5
  1  foo           1  foo            8
  2  bar           2  bar            6
  3  baz           3  baz            7
  4  foo           5  foo            5
  5  foo           5  foo            8
  ```

  DataFrame df1과 df2를 병합하되, 겹치는 열이 있으면 예외를 발생시킵니다.

  ```python
  >>> df1.merge(df2, left_on="lkey", right_on="rkey", suffixes=(False, False))
  Traceback (most recent call last):
  ...
  ValueError: columns overlap but no suffix specified:
      Index(['value'], dtype='str')
  ```

  ```python
  >>> df1 = pd.DataFrame({"a": ["foo", "bar"], "b": [1, 2]})
  >>> df2 = pd.DataFrame({"a": ["foo", "baz"], "c": [3, 4]})
  >>> df1
        a  b
  0   foo  1
  1   bar  2
  >>> df2
        a  c
  0   foo  3
  1   baz  4
  ```

  ```python
  >>> df1.merge(df2, how="inner", on="a")
        a  b  c
  0   foo  1  3
  ```

  ```python
  >>> df1.merge(df2, how="left", on="a")
        a  b  c
  0   foo  1  3.0
  1   bar  2  NaN
  ```

  ```python
  >>> df1 = pd.DataFrame({"left": ["foo", "bar"]})
  >>> df2 = pd.DataFrame({"right": [7, 8]})
  >>> df1
      left
  0   foo
  1   bar
  >>> df2
      right
  0   7
  1   8
  ```

  ```python
  >>> df1.merge(df2, how="cross")
     left  right
  0   foo      7
  1   foo      8
  2   bar      7
  3   bar      8
  ```
