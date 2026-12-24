<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.explode.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.explode

**DataFrame.explode(*column*, *ignore_index=False*)**
  리스트형의 각 요소를 행으로 변환하고 인덱스 값을 복제합니다.

  이 메서드는 다른 열과의 관계를 유지하면서 리스트 같은 중첩 데이터 구조를 별도의 행으로 확장할 때 유용합니다.

  **매개변수:**
    **column : IndexLabel**
      펼칠 열입니다. 여러 열의 경우 각 요소가 str 또는 튜플인 비어 있지 않은 리스트를 지정하며, 프레임의 같은 행에서 지정한 모든 열의 리스트형 데이터 길이가 일치해야 합니다.

    **ignore_index : bool, default False**
      True이면 결과 인덱스에 0, 1, …, n - 1 레이블이 붙습니다.

  **반환값:**
    **DataFrame**
      지정한 열의 리스트를 행으로 펼친 결과입니다. 이 행들의 인덱스는 중복됩니다.

  **예외:**
    **ValueError**
      - 프레임의 열이 고유하지 않은 경우.
      - 펼치도록 지정한 열이 빈 리스트인 경우.
      - 펼치도록 지정한 열들의 요소 개수가 프레임의 행별로 일치하지 않는 경우.

  더 보기

  **[`DataFrame.unstack`](pandas.DataFrame.unstack.md#pandas.DataFrame.unstack "pandas.DataFrame.unstack")**
    (반드시 계층적인) 인덱스 레이블의 한 레벨을 피벗합니다.

  **[`DataFrame.melt`](pandas.DataFrame.melt.md#pandas.DataFrame.melt "pandas.DataFrame.melt")**
    DataFrame을 넓은 형식에서 긴 형식으로 언피벗합니다.

  **[`Series.explode`](pandas.Series.explode.md#pandas.Series.explode "pandas.Series.explode")**
    리스트형 열이 있는 DataFrame을 긴 형식으로 펼칩니다.

  비고

  이 루틴은 리스트, 튜플, 집합, Series, np.ndarray를 포함한 리스트형을 펼칩니다. 해당 행의 결과 dtype은 object입니다. 스칼라는 변경 없이 반환되며, 빈 리스트형은 해당 행에서 np.nan이 됩니다. 또한 집합을 펼칠 때 출력의 행 순서는 비결정적입니다.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-explode)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "A": [[0, 1, 2], "foo", [], [3, 4]],
  ...         "B": 1,
  ...         "C": [["a", "b", "c"], np.nan, [], ["d", "e"]],
  ...     }
  ... )
  >>> df
             A  B          C
  0  [0, 1, 2]  1  [a, b, c]
  1        foo  1        NaN
  2         []  1         []
  3     [3, 4]  1     [d, e]
  ```

  단일 열을 펼칩니다.

  ```python
  >>> df.explode("A")
       A  B          C
  0    0  1  [a, b, c]
  0    1  1  [a, b, c]
  0    2  1  [a, b, c]
  1  foo  1        NaN
  2  NaN  1         []
  3    3  1     [d, e]
  3    4  1     [d, e]
  ```

  여러 열을 펼칩니다.

  ```python
  >>> df.explode(list("AC"))
       A  B    C
  0    0  1    a
  0    1  1    b
  0    2  1    c
  1  foo  1  NaN
  2  NaN  1  NaN
  3    3  1    d
  3    4  1    e
  ```
