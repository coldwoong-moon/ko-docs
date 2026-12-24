<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.pipe.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.pipe

**DataFrameGroupBy.pipe(*func*, args*, *kwargs*)**
  이 GroupBy 객체에 `func`를 인수와 함께 적용하고 그 결과를 반환합니다.

  Series, DataFrame, GroupBy 또는 Resampler 객체를 기대하는 함수들을 연결해 가독성을 높이고 싶을 때 .pipe를 사용하세요. 다음과 같이 쓰는 대신

  ```python
  >>> h = lambda x, arg2, arg3: x + 1 - arg2 * arg3
  >>> g = lambda x, arg1: x * 5 / arg1
  >>> f = lambda x: x**4
  >>> df = pd.DataFrame([["a", 4], ["b", 5]], columns=["group", "value"])
  >>> h(g(f(df.groupby("group")), arg1=1), arg2=2, arg3=3)
  ```

  이렇게 쓸 수 있습니다.

  ```python
  >>> (
  ...     df.groupby("group").pipe(f).pipe(g, arg1=1).pipe(h, arg2=2, arg3=3)
  ... )
  ```

  이 편이 훨씬 읽기 쉽습니다.

  **매개변수:**
    **func : callable or tuple of (callable, str)**
      이 GroupBy 객체에 적용할 함수입니다. 또는 (callable, data_keyword) 튜플이며, 여기서 data_keyword는 callable에서 GroupBy 객체를 기대하는 키워드를 나타내는 문자열입니다.

    ***args : iterable, optional**
      func에 전달되는 위치 인수입니다.

    **kwargs : dict, optional**
      func에 전달되는 키워드 인수의 딕셔너리입니다.

  **반환값:**
    **GroupBy**
      func의 반환 타입입니다.

  더 보기

  **[`Series.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.Series.pipe.html)**
    series에 인수와 함께 함수를 적용합니다.

  **[`DataFrame.pipe`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html)**
    dataframe에 인수와 함께 함수를 적용합니다.

  **[`apply`](pandas.api.typing.DataFrameGroupBy.apply.md#pandas.api.typing.DataFrameGroupBy.apply "pandas.api.typing.DataFrameGroupBy.apply")**
    전체 GroupBy 객체가 아니라 각 그룹에 함수를 적용합니다.

  비고

  자세한 내용은 [여기](https://pandas.pydata.org/pandas-docs/stable/user_guide/groupby.html#piping-function-calls)를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame({"A": "a b a b".split(), "B": [1, 2, 3, 4]})
  >>> df
     A  B
  0  a  1
  1  b  2
  2  a  3
  3  b  4
  ```

  각 그룹의 최댓값과 최솟값의 차이를 한 번에 구하려면 다음과 같이 할 수 있습니다.

  ```python
  >>> df.groupby("A").pipe(lambda x: x.max() - x.min())
     B
  A
  a  2
  b  2
  ```
