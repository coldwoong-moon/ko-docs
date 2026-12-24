<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.unstack.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.unstack

**Series.unstack(*level=-1*, *fill_value=None*, *sort=True*)**
  MultiIndex가 있는 Series를 언스택(피벗이라고도 함)하여 DataFrame을 만듭니다.

  이 메서드는 MultiIndex 레이블의 한 레벨을 피벗해, 언스택된 레벨이 열이 되는 DataFrame으로 Series를 재구성합니다.

  **매개변수:**
    **level : int, str 또는 이들의 리스트, default 마지막 레벨**
      언스택할 레벨입니다. 레벨 이름을 전달할 수 있습니다.

    **fill_value : 스칼라 값, default None**
      NaN 값을 대체할 때 사용할 값입니다.

    **sort : bool, default True**
      결과 MultiIndex 열의 레벨을 정렬합니다. 결과의 행 순서도 이에 따라 정해집니다. `True`이면 나머지 레벨을 기준으로 정렬하고, `False`이면 처음 나타난 순서를 따릅니다.

  **반환값:**
    **DataFrame**
      언스택된 Series입니다.

  더 보기

  **[`DataFrame.unstack`](pandas.DataFrame.unstack.md#pandas.DataFrame.unstack "pandas.DataFrame.unstack")**
    DataFrame의 MultiIndex를 피벗합니다.

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-stacking)를 참고하세요.

  예제

  ```python
  >>> s = pd.Series(
  ...     [1, 2, 3, 4],
  ...     index=pd.MultiIndex.from_product([["one", "two"], ["a", "b"]]),
  ... )
  >>> s
  one  a    1
       b    2
  two  a    3
       b    4
  dtype: int64
  ```

  ```python
  >>> s.unstack(level=-1)
       a  b
  one  1  2
  two  3  4
  ```

  ```python
  >>> s.unstack(level=0)
     one  two
  a    1    3
  b    2    4
  ```
