<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.filter.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.filter

**DataFrame.filter(*arg=None*, */*, *like=None*, *regex=None*, *axis=None*, *, *items=None*, *cond=None*, *na=False*)**
  불리언 마스크 또는 레이블에 따라 행이나 열의 부분집합을 구합니다.

  행(`axis=1`이면 열)은 불리언 마스크가 True인 곳에서 유지되거나, `items`, `like`, `regex`를 사용해 레이블로 선택됩니다.

  **매개변수:**
    **arg : 콜러블, 표현식 또는 리스트형 객체, optional**
      위치 전용입니다. 콜러블이나 [`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)")로 만든 표현식은 불리언 마스크입니다. `cond`를 참고하세요. 그 밖의 리스트형 객체는 레이블을 선택합니다. `items`를 참고하세요. 불리언으로 이루어진 리스트형 객체도 레이블을 선택하지만, 마스크로 의도했을 가능성이 높으므로 경고가 발생합니다. 명시적으로 나타내려면 대신 `items`나 `cond`를 전달하세요.

    **like : str**
      축에서 “like in label == True”인 레이블을 유지합니다. 향후 버전에서 사용 중단될 예정입니다. 대신 `obj.filter(lambda obj: obj.columns.astype(str).str.contains(like, regex=False), axis=1)`을 사용하세요.

    **regex : str (regular expression)**
      축에서 re.search(regex, label) == True인 레이블을 유지합니다. 향후 버전에서 사용 중단될 예정입니다. 대신 `obj.filter(lambda obj: obj.columns.astype(str).str.contains(regex), axis=1)`을 사용하세요.

    **axis : {0 or ‘index’, 1 or ‘columns’, None}, default None**
      필터링할 축으로, 인덱스(int)나 축 이름(str)으로 표현합니다. 기본값은 불리언 마스크의 경우 인덱스이고, 레이블을 선택할 때는 정보 축(`DataFrame`의 경우 ‘columns’)입니다. 표현식은 인덱스만 지원합니다. `Series`에서는 이 매개변수를 사용하지 않으며 기본값은 `None`입니다.

    **items : list-like, optional**
      축에서 `items`에 있는 레이블을 유지합니다. 향후 버전에서 사용 중단될 예정입니다. `items`가 모두 열에 있으면 대신 [`DataFrame.select()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select.html)를 사용하고, 그렇지 않으면 `obj.loc[:, pd.Index(items).intersection(obj.columns)]`(또는 인덱스에 대한 동등한 코드)를 사용하세요.

    **cond : bool의 배열형 객체, 콜러블 또는 표현식, optional**
      유지할 항목을 선택하는 불리언 마스크입니다. [`Series`](pandas.Series.md#pandas.Series "pandas.Series")는 필터링하는 축의 레이블에 맞춰 정렬되며, 그 밖의 배열형 객체는 해당 축과 길이가 같아야 합니다. 콜러블은 객체를 인수로 호출되며 불리언 마스크를 반환해야 합니다. `pd.col("a") > 1`과 같은 표현식은 DataFrame에 대해 평가되며 `axis=0`일 때만 지원됩니다.

      버전 3.1.0에 추가.

    **na : {“raise”, True, False}, default False**
      불리언 마스크의 결측값을 처리하는 방법입니다. `True`나 `False`는 결측값을 그 값으로 취급하며, 널 허용 불리언 dtype의 마스크를 사용한 `obj[mask]`와 일치합니다. `"raise"`는 `ValueError`를 발생시킵니다. 레이블을 선택할 때는 무시됩니다.

      버전 3.1.0에 추가.

  **반환값:**
    **호출한 객체와 같은 타입**
      DataFrame 또는 Series에서 필터링한 부분 집합입니다.

  **예외:**
    **TypeError**
      위치 인수, `items`, `cond`, `like`, `regex` 중 아무것도 전달하지 않거나 둘 이상을 전달한 경우, 또는 `cond`가 1차원 불리언 마스크가 아닌 경우.

    **ValueError**
      마스크에 결측값이 있고 `na="raise"`인 경우, 불리언 배열이 1차원이 아닌 경우, 또는 표현식을 `axis=1`과 함께 전달한 경우.

    **IndexError**
      Series가 아닌 마스크의 길이가 필터링하는 축과 다른 경우.

    **IndexingError**
      Series 마스크를 필터링하는 축에 맞춰 정렬할 수 없는 경우.

  **경고:**
    **UserWarning**
      불리언으로 이루어진 리스트형 객체를 위치 인수로 전달한 경우.

  더 보기

  **[`DataFrame.loc`](pandas.DataFrame.loc.md#pandas.DataFrame.loc "pandas.DataFrame.loc")**
    레이블 또는 불리언 배열로 행과 열의 그룹에 접근합니다.

  **[`DataFrame.where`](pandas.DataFrame.where.md#pandas.DataFrame.where "pandas.DataFrame.where")**
    조건이 False인 곳의 값을 바꿉니다.

  비고

  위치 인수는 콜러블이나 표현식일 때만 불리언 마스크입니다. 불리언으로 이루어진 리스트형 객체를 포함한 그 밖의 값은 레이블을 선택합니다. 불리언 배열이나 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")로 필터링하려면 `cond`를 사용하세요.

  `items`, `like`, `regex`로 레이블을 선택하는 방식은 향후 버전에서 사용 중단될 예정입니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {"one": [1, 4], "two": [2, 5], "three": [3, 6]},
  ...     index=["mouse", "rabbit"],
  ... )
  >>> df
          one  two  three
  mouse     1    2      3
  rabbit    4    5      6
  ```

  불리언 Series로 행을 필터링합니다.

  ```python
  >>> df.filter(cond=df["two"] > 2)
          one  two  three
  rabbit    4    5      6
  ```

  표현식이나 콜러블을 사용한 같은 예입니다. 메서드 체인에서 편리하며 위치 인수로 전달할 수 있습니다.

  ```python
  >>> df.filter(pd.col("two") > 2)
          one  two  three
  rabbit    4    5      6
  >>> df.filter(lambda df: df["two"] > 2)
          one  two  three
  rabbit    4    5      6
  ```

  불리언 배열로 열을 필터링합니다.

  ```python
  >>> df.filter(cond=df.columns.str.endswith("e"), axis=1)
          one  three
  mouse     1      3
  rabbit    4      6
  ```

  마스크의 결측값은 기본적으로 False로 취급합니다. 대신 예외를 발생시키려면 `na="raise"`를, 유지하려면 `na=True`를 전달하세요.

  ```python
  >>> mask = pd.array([True, None], dtype="boolean")
  >>> df.filter(cond=mask)
         one  two  three
  mouse    1    2      3
  >>> df.filter(cond=mask, na=True)
          one  two  three
  mouse     1    2      3
  rabbit    4    5      6
  ```

  레이블로 열을 선택합니다.

  ```python
  >>> df.filter(items=["one", "three"])
          one  three
  mouse     1      3
  rabbit    4      6
  >>> df.filter(regex="e$", axis=1)
          one  three
  mouse     1      3
  rabbit    4      6
  >>> df.filter(like="bbi", axis=0)
          one  two  three
  rabbit    4    5      6
  ```
