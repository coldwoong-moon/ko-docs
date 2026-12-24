<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.pivot.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.pivot

**pandas.pivot(*data*, *, *columns*, *index=<no_default>*, *values=<no_default>*)**
  주어진 인덱스 / 열 값으로 구성한, 재구성된 DataFrame을 반환합니다.

  열 값을 기준으로 데이터를 재구성합니다(“피벗” 테이블을 만듭니다). 지정한 index / columns의 고유값을 사용해 결과 DataFrame의 축을 구성합니다. 이 함수는 데이터 집계를 지원하지 않으며, 값이 여러 개이면 열이 MultiIndex가 됩니다. 재구성에 관한 자세한 내용은 [사용자 안내서](../../user_guide/reshaping.md#reshaping)를 참고하세요.

  **매개변수:**
    **data : DataFrame**
      입력 pandas DataFrame 객체입니다.

    **columns : Hashable 또는 이들의 시퀀스**
      새 프레임의 열을 만드는 데 사용할 열입니다.

    **index : Hashable 또는 이들의 시퀀스, optional**
      새 프레임의 인덱스를 만드는 데 사용할 열입니다. 지정하지 않으면 기존 인덱스를 사용합니다.

    **values : Hashable 또는 이들의 시퀀스, optional**
      새 프레임의 값을 채우는 데 사용할 열입니다. 지정하지 않으면 나머지 모든 열을 사용하며, 결과는 계층적으로 인덱싱된 열을 갖습니다.

  **반환값:**
    **DataFrame**
      재구성된 DataFrame을 반환합니다.

  **예외:**
    **ValueError:**
      값이 여러 개인 index, columns 조합이 있는 경우. 집계가 필요하면 DataFrame.pivot_table을 사용하세요.

  더 보기

  **[`DataFrame.pivot_table`](pandas.DataFrame.pivot_table.md#pandas.DataFrame.pivot_table "pandas.DataFrame.pivot_table")**
    하나의 인덱스/열 쌍에 대한 중복 값을 처리할 수 있는 pivot의 일반화입니다.

  **[`DataFrame.unstack`](pandas.DataFrame.unstack.md#pandas.DataFrame.unstack "pandas.DataFrame.unstack")**
    열 대신 인덱스 값을 기준으로 피벗합니다.

  **[`wide_to_long`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html#pandas.wide_to_long "(pandasref에서)")**
    넓은 패널을 긴 형식으로 변환합니다. melt보다 유연성은 떨어지지만 사용하기 더 쉽습니다.

  비고

  더 세밀하게 제어하려면 관련된 stack/unstack 메서드와 함께 계층적 인덱싱 문서를 참고하세요.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-pivot)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "foo": ["one", "one", "one", "two", "two", "two"],
  ...         "bar": ["A", "B", "C", "A", "B", "C"],
  ...         "baz": [1, 2, 3, 4, 5, 6],
  ...         "zoo": ["x", "y", "z", "q", "w", "t"],
  ...     }
  ... )
  >>> df
      foo   bar  baz  zoo
  0   one   A    1    x
  1   one   B    2    y
  2   one   C    3    z
  3   two   A    4    q
  4   two   B    5    w
  5   two   C    6    t
  ```

  ```python
  >>> df.pivot(index="foo", columns="bar", values="baz")
  bar  A   B   C
  foo
  one  1   2   3
  two  4   5   6
  ```

  ```python
  >>> df.pivot(index="foo", columns="bar")["baz"]
  bar  A   B   C
  foo
  one  1   2   3
  two  4   5   6
  ```

  ```python
  >>> df.pivot(index="foo", columns="bar", values=["baz", "zoo"])
        baz       zoo
  bar   A  B  C   A  B  C
  foo
  one   1  2  3   x  y  z
  two   4  5  6   q  w  t
  ```

  열 이름의 리스트나 인덱스 이름의 리스트를 지정할 수도 있습니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "lev1": [1, 1, 1, 2, 2, 2],
  ...         "lev2": [1, 1, 2, 1, 1, 2],
  ...         "lev3": [1, 2, 1, 2, 1, 2],
  ...         "lev4": [1, 2, 3, 4, 5, 6],
  ...         "values": [0, 1, 2, 3, 4, 5],
  ...     }
  ... )
  >>> df
      lev1 lev2 lev3 lev4 values
  0   1    1    1    1    0
  1   1    1    2    2    1
  2   1    2    1    3    2
  3   2    1    2    4    3
  4   2    1    1    5    4
  5   2    2    2    6    5
  ```

  ```python
  >>> df.pivot(index="lev1", columns=["lev2", "lev3"], values="values")
  lev2    1         2
  lev3    1    2    1    2
  lev1
  1     0.0  1.0  2.0  NaN
  2     4.0  3.0  NaN  5.0
  ```

  ```python
  >>> df.pivot(index=["lev1", "lev2"], columns=["lev3"], values="values")
        lev3    1    2
  lev1  lev2
     1     1  0.0  1.0
           2  2.0  NaN
     2     1  4.0  3.0
           2  NaN  5.0
  ```

  중복이 있으면 ValueError가 발생합니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "foo": ["one", "one", "two", "two"],
  ...         "bar": ["A", "A", "B", "C"],
  ...         "baz": [1, 2, 3, 4],
  ...     }
  ... )
  >>> df
     foo bar  baz
  0  one   A    1
  1  one   A    2
  2  two   B    3
  3  two   C    4
  ```

  처음 두 행은 index와 columns 인수에 대해 같다는 점에 주목하세요.

  ```python
  >>> df.pivot(index="foo", columns="bar", values="baz")
  Traceback (most recent call last):
     ...
  ValueError: Index contains duplicate entries, cannot reshape
  ```
