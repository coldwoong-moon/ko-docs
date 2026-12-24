<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.unstack

**DataFrame.unstack(*level=-1*, *fill_value=None*, *sort=True*)**
  (반드시 계층적인) 인덱스 레이블의 한 레벨을 피벗합니다.

  새로운 열 레이블 레벨을 가진 DataFrame을 반환하며, 가장 안쪽 레벨은 피벗된 인덱스 레이블로 구성됩니다.

  인덱스가 MultiIndex가 아니면 출력은 Series입니다(열이 MultiIndex가 아닐 때의 stack과 유사합니다).

  **매개변수:**
    **level : int, str 또는 이들의 리스트, default -1(마지막 레벨)**
      펼칠 인덱스의 레벨입니다. 레벨 이름을 전달할 수 있습니다.

    **fill_value : scalar**
      unstack으로 결측값이 생기면 NaN을 이 값으로 대체합니다.

    **sort : bool, default True**
      결과 MultiIndex 열의 레벨을 정렬합니다. 결과의 행 순서도 이에 따라 정해집니다. `True`이면 나머지 레벨을 기준으로 정렬하고, `False`이면 처음 나타난 순서를 따릅니다.

  **반환값:**
    **Series 또는 DataFrame**
      인덱스가 MultiIndex이면 피벗된 인덱스 레이블을 새로운 가장 안쪽 레벨의 열 레이블로 가진 DataFrame이고, 그렇지 않으면 Series입니다.

  더 보기

  **[`DataFrame.pivot`](pandas.DataFrame.pivot.md#pandas.DataFrame.pivot "pandas.DataFrame.pivot")**
    열 값을 기준으로 테이블을 피벗합니다.

  **[`DataFrame.stack`](pandas.DataFrame.stack.md#pandas.DataFrame.stack "pandas.DataFrame.stack")**
    열 레이블의 레벨을 피벗합니다(unstack의 역연산).

  비고

  더 많은 예제는 [사용자 안내서](../../user_guide/reshaping.md#reshaping-stacking)를 참고하세요.

  예제

  ```python
  >>> index = pd.MultiIndex.from_tuples(
  ...     [("one", "a"), ("one", "b"), ("two", "a"), ("two", "b")]
  ... )
  >>> s = pd.Series(np.arange(1.0, 5.0), index=index)
  >>> s
  one  a   1.0
       b   2.0
  two  a   3.0
       b   4.0
  dtype: float64
  ```

  ```python
  >>> s.unstack(level=-1)
       a   b
  one  1.0  2.0
  two  3.0  4.0
  ```

  ```python
  >>> s.unstack(level=0)
     one  two
  a  1.0   3.0
  b  2.0   4.0
  ```

  ```python
  >>> df = s.unstack(level=0)
  >>> df.unstack()
  one  a  1.0
       b  2.0
  two  a  3.0
       b  4.0
  dtype: float64
  ```
