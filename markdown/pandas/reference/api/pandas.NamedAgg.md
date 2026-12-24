<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.NamedAgg.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.NamedAgg

**class pandas.NamedAgg(*column*, *aggfunc*, args*, *kwargs*)**
  출력 열 이름을 제어하면서 열별로 집계하기 위한 도우미입니다.

  `DataFrame.groupby().agg()`와 함께 사용해 특정 열에 대한 집계를 지정하고 결과 열에 사용자 정의 이름을 할당하는 데이터클래스입니다. 추가 위치 인수와 키워드 인수를 집계 함수에 전달할 수 있습니다.

  **매개변수:**
    **column : Hashable**
      aggfunc를 적용할 DataFrame의 열 레이블입니다.

    **aggfunc : function or str**
      지정한 열에 적용할 함수입니다. 문자열이면 pandas 내장 함수의 이름입니다.

    ***args, kwargs : Any**
      `aggfunc`에 전달되는 선택적 위치 인수와 키워드 인수입니다.

  더 보기

  **[`DataFrame.groupby`](pandas.DataFrame.groupby.md#pandas.DataFrame.groupby "pandas.DataFrame.groupby")**
    매퍼나 열의 Series로 DataFrame을 그룹화합니다.

  예제

  ```python
  >>> df = pd.DataFrame({"key": [1, 1, 2], "a": [-1, 0, 1], 1: [10, 11, 12]})
  >>> agg_a = pd.NamedAgg(column="a", aggfunc="min")
  >>> agg_1 = pd.NamedAgg(column=1, aggfunc=lambda x: np.mean(x))
  >>> df.groupby("key").agg(result_a=agg_a, result_1=agg_1)
      result_a  result_1
  key
  1          -1      10.5
  2           1      12.0
  ```

  ```python
  >>> def n_between(ser, low, high, **kwargs):
  ...     return ser.between(low, high, **kwargs).sum()
  ```

  ```python
  >>> agg_between = pd.NamedAgg("a", n_between, 0, 1)
  >>> df.groupby("key").agg(count_between=agg_between)
      count_between
  key
  1               1
  2               1
  ```

  ```python
  >>> agg_between_kw = pd.NamedAgg("a", n_between, 0, 1, inclusive="both")
  >>> df.groupby("key").agg(count_between_kw=agg_between_kw)
      count_between_kw
  key
  1                   1
  2                   1
  ```
