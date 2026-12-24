<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.value_counts.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.api.typing.DataFrameGroupBy.value_counts

**DataFrameGroupBy.value_counts(*subset=None*, *normalize=False*, *sort=True*, *ascending=False*, *dropna=True*)**
  고유한 행의 개수를 담은 Series 또는 DataFrame을 반환합니다.

  결과 객체는 내림차순이므로 각 그룹의 첫 번째 요소가 가장 자주 나타나는 행입니다.

  **매개변수:**
    **subset : list-like, optional**
      고유한 조합을 셀 때 사용할 열입니다.

    **normalize : bool, default False**
      빈도 대신 비율을 반환합니다.

    **sort : bool, default True**
      True이면 빈도를 기준으로 안정 정렬합니다. False이면 그룹화에 쓰이지 않은 열은 그룹 안에서 나타나는 순서대로 나타납니다.

      버전 3.0.0에서 변경: 이전 버전에서는 `sort=False`가 그룹화에 쓰이지 않은 열을 레이블 순으로 정렬했습니다.

    **ascending : bool, default False**
      오름차순으로 정렬합니다.

    **dropna : bool, default True**
      NA 값이 있는 행의 개수를 포함하지 않습니다.

  **반환값:**
    **Series 또는 DataFrame**
      groupby의 `as_index`가 True이면 Series, 그렇지 않으면 DataFrame입니다.

  더 보기

  **[`Series.value_counts`](pandas.Series.value_counts.md)**
    Series의 동등한 메서드입니다.

  **[`DataFrame.value_counts`](pandas.DataFrame.value_counts.md)**
    DataFrame의 동등한 메서드입니다.

  **[`SeriesGroupBy.value_counts`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.value_counts.html#pandas.api.typing.SeriesGroupBy.value_counts "(pandasref에서)")**
    SeriesGroupBy의 동등한 메서드입니다.

  비고

  - groupby의 `as_index`가 True이면 반환되는 Series는 입력 열마다 레벨이 하나씩 있는 MultiIndex를 갖습니다.
  - groupby의 `as_index`가 False이면 반환되는 DataFrame에는 value_counts를 담은 열이 추가됩니다. 이 열의 레이블은 `normalize` 매개변수에 따라 ‘count’ 또는 ‘proportion’입니다.

  기본적으로 NA 값이 하나라도 있는 행은 결과에서 빠집니다.

  기본적으로 결과는 내림차순이므로 각 그룹의 첫 번째 요소가 가장 자주 나타나는 행입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "gender": ["male", "male", "female", "male", "female", "male"],
  ...         "education": ["low", "medium", "high", "low", "high", "low"],
  ...         "country": ["US", "FR", "US", "FR", "FR", "FR"],
  ...     }
  ... )
  ```

  ```python
  >>> df
          gender  education   country
  0       male    low         US
  1       male    medium      FR
  2       female  high        US
  3       male    low         FR
  4       female  high        FR
  5       male    low         FR
  ```

  ```python
  >>> df.groupby("gender").value_counts()
  gender  education  country
  female  high       US         1
                     FR         1
  male    low        FR         2
                     US         1
          medium     FR         1
  Name: count, dtype: int64
  ```

  ```python
  >>> df.groupby("gender").value_counts(ascending=True)
  gender  education  country
  female  high       US         1
                     FR         1
  male    low        US         1
          medium     FR         1
          low        FR         2
  Name: count, dtype: int64
  ```

  ```python
  >>> df.groupby("gender").value_counts(normalize=True)
  gender  education  country
  female  high       US         0.50
                     FR         0.50
  male    low        FR         0.50
                     US         0.25
          medium     FR         0.25
  Name: proportion, dtype: float64
  ```

  ```python
  >>> df.groupby("gender", as_index=False).value_counts()
     gender education country  count
  0  female      high      US      1
  1  female      high      FR      1
  2    male       low      FR      2
  3    male       low      US      1
  4    male    medium      FR      1
  ```

  ```python
  >>> df.groupby("gender", as_index=False).value_counts(normalize=True)
     gender education country  proportion
  0  female      high      US        0.50
  1  female      high      FR        0.50
  2    male       low      FR        0.50
  3    male       low      US        0.25
  4    male    medium      FR        0.25
  ```
