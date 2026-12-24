<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.explode

**Series.explode(*ignore_index=False*)**
  리스트와 유사한 객체의 각 요소를 행으로 변환합니다.

  이 메서드는 리스트형 요소를 펼쳐 리스트의 각 항목이 자체 행을 갖게 합니다. 리스트와 유사하지 않은 요소는 그대로 둡니다. 펼쳐진 행의 인덱스는 중복됩니다.

  **매개변수:**
    **ignore_index : bool, default False**
      True이면 결과 인덱스에 0, 1, …, n - 1 레이블이 붙습니다.

  **반환값:**
    **Series**
      리스트를 행으로 펼친 결과입니다. 이러한 행의 인덱스는 중복됩니다.

  더 보기

  **[`Series.str.split`](pandas.Series.str.split.md#pandas.Series.str.split "pandas.Series.str.split")**
    지정한 구분자로 문자열 값을 분할합니다.

  **[`Series.unstack`](pandas.Series.unstack.md#pandas.Series.unstack "pandas.Series.unstack")**
    MultiIndex가 있는 Series를 언스택(피벗이라고도 함)해 DataFrame을 만듭니다.

  **[`DataFrame.melt`](pandas.DataFrame.melt.md#pandas.DataFrame.melt "pandas.DataFrame.melt")**
    DataFrame을 넓은 형식에서 긴 형식으로 언피벗합니다.

  **[`DataFrame.explode`](pandas.DataFrame.explode.md#pandas.DataFrame.explode "pandas.DataFrame.explode")**
    리스트형 열이 있는 DataFrame을 긴 형식으로 펼칩니다.

  비고

  이 루틴은 리스트, 튜플, 집합, Series, np.ndarray를 포함한 리스트형 객체를 펼칩니다. 부분 집합 행의 결과 dtype은 object입니다. 스칼라는 변경 없이 반환되며, 빈 리스트형 객체는 해당 행에서 np.nan이 됩니다. 또한 집합을 펼칠 때 출력 요소의 순서는 비결정적입니다.

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-explode)를 참고하세요.

  예제

  ```python
  >>> s = pd.Series([[1, 2, 3], "foo", [], [3, 4]])
  >>> s
  0    [1, 2, 3]
  1          foo
  2           []
  3       [3, 4]
  dtype: object
  ```

  ```python
  >>> s.explode()
  0      1
  0      2
  0      3
  1    foo
  2    NaN
  3      3
  3      4
  dtype: object
  ```
