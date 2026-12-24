<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.groupby

**DataFrame.groupby(*by=None*, *level=None*, *, *as_index=True*, *sort=True*, *group_keys=True*, *observed=True*, *dropna=True*)**
  매퍼나 열의 Series로 DataFrame을 그룹화합니다.

  groupby 연산은 객체 분할, 함수 적용, 결과 결합의 조합으로 이루어집니다. 많은 양의 데이터를 그룹화하고 이러한 그룹에 대한 연산을 계산하는 데 사용할 수 있습니다.

  **매개변수:**
    **by : 매핑, 함수, 레이블, pd.Grouper 또는 그 리스트**
      groupby의 그룹을 결정하는 데 사용합니다. `by`가 함수이면 객체 인덱스의 각 값에 대해 호출됩니다. 딕셔너리나 Series를 전달하면 Series 또는 딕셔너리의 값(VALUES)을 사용해 그룹을 결정합니다(Series의 값은 먼저 정렬(맞춤)됩니다. `.align()` 메서드 참고). 행 수와 길이가 같은 리스트나 ndarray를 전달하면([groupby 사용자 가이드](https://pandas.pydata.org/pandas-docs/stable/user_guide/groupby.html#splitting-an-object-into-groups) 참고) 값을 그대로 사용해 그룹을 결정합니다. 레이블 또는 레이블의 리스트를 전달해 `self`의 열을 기준으로 그룹화할 수 있습니다. 튜플은 (단일) 키로 해석된다는 점에 유의하세요.

    **level : int, 레벨 이름 또는 그 시퀀스, default None**
      축이 MultiIndex(계층적)이면 특정 레벨 하나 또는 여러 개로 그룹화합니다. `by`와 `level`을 모두 지정하지 마세요.

    **as_index : bool, default True**
      그룹 레이블을 인덱스로 하는 객체를 반환합니다. DataFrame 입력에만 해당합니다. as_index=False는 사실상 “SQL 방식”의 그룹화된 출력입니다. 이 인수는 `head()`, `tail()`, `nth()` 같은 필터링([사용자 가이드의 필터링](https://pandas.pydata.org/docs/dev/user_guide/groupby.html#filtration) 참고)과 변환([사용자 가이드의 변환](https://pandas.pydata.org/docs/dev/user_guide/groupby.html#transformation) 참고)에는 영향을 주지 않습니다.

    **sort : bool, default True**
      그룹 키를 정렬합니다. 이를 끄면 성능이 좋아집니다. 이 설정은 각 그룹 안의 관측값 순서에는 영향을 주지 않습니다. groupby는 각 그룹 안의 행 순서를 유지합니다. False이면 그룹은 원래 DataFrame에서와 같은 순서로 나타납니다. 이 인수는 `head()`, `tail()`, `nth()` 같은 필터링([사용자 가이드의 필터링](https://pandas.pydata.org/docs/dev/user_guide/groupby.html#filtration) 참고)과 변환([사용자 가이드의 변환](https://pandas.pydata.org/docs/dev/user_guide/groupby.html#transformation) 참고)에는 영향을 주지 않습니다.

      버전 2.0.0에서 변경: 순서 있는 범주형 그룹화 기준에 `sort=False`를 지정하면 더 이상 값을 정렬하지 않습니다.

    **group_keys : bool, default True**
      apply를 호출할 때 `by` 인수가 같은 인덱스를 가진 결과(즉, [변환](../../user_guide/groupby.md#groupby-transform))를 만들면, 조각을 식별할 수 있도록 그룹 키를 인덱스에 추가합니다. 기본적으로 결과의 인덱스(및 열) 레이블이 입력과 일치하면 그룹 키를 포함하지 않고, 그렇지 않으면 포함합니다.

      버전 2.0.0에서 변경: 이제 `group_keys`의 기본값은 `True`입니다.

    **observed : bool, default True**
      그루퍼 중 하나라도 Categorical인 경우에만 적용됩니다. True이면 범주형 그루퍼의 관측된 값만 표시합니다. False이면 범주형 그루퍼의 모든 값을 표시합니다.

      버전 3.0.0에서 변경: 이제 기본값은 `True`입니다.

    **dropna : bool, default True**
      True이고 그룹 키에 NA 값이 있으면 NA 값을 해당 행/열과 함께 삭제합니다. False이면 NA 값도 그룹의 키로 취급합니다.

  **반환값:**
    **pandas.api.typing.DataFrameGroupBy**
      그룹에 대한 정보를 담은 groupby 객체를 반환합니다.

  더 보기

  **[`resample`](pandas.DataFrame.resample.md#pandas.DataFrame.resample "pandas.DataFrame.resample")**
    시계열의 빈도 변환과 리샘플링을 위한 편의 메서드입니다.

  비고

  객체를 그룹으로 분할하기, 그룹 순회하기, 그룹 선택하기, 집계 등을 포함한 자세한 사용법과 예제는 [사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/groupby.html)를 참고하세요.

  groupby의 구현은 해시 기반입니다. 이는 특히 비교해서 같은 객체는 같은 그룹에 속하는 것으로 간주한다는 뜻입니다. 예외적으로 pandas는 NA 값을 특별하게 처리합니다. 모든 NA 값은 비교 결과와 관계없이 하나의 그룹으로 합쳐집니다. 자세한 내용은 위에 링크된 사용자 안내서를 참고하세요.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Animal": ["Falcon", "Falcon", "Parrot", "Parrot"],
  ...         "Max Speed": [380.0, 370.0, 24.0, 26.0],
  ...     }
  ... )
  >>> df
     Animal  Max Speed
  0  Falcon      380.0
  1  Falcon      370.0
  2  Parrot       24.0
  3  Parrot       26.0
  >>> df.groupby(["Animal"]).mean()
          Max Speed
  Animal
  Falcon      375.0
  Parrot       25.0
  ```

  **계층형 인덱스**

  level 매개변수를 사용해 계층적 인덱스의 서로 다른 레벨로 그룹화할 수 있습니다.

  ```python
  >>> arrays = [
  ...     ["Falcon", "Falcon", "Parrot", "Parrot"],
  ...     ["Captive", "Wild", "Captive", "Wild"],
  ... ]
  >>> index = pd.MultiIndex.from_arrays(arrays, names=("Animal", "Type"))
  >>> df = pd.DataFrame({"Max Speed": [390.0, 350.0, 30.0, 20.0]}, index=index)
  >>> df
                  Max Speed
  Animal Type
  Falcon Captive      390.0
         Wild         350.0
  Parrot Captive       30.0
         Wild          20.0
  >>> df.groupby(level=0).mean()
          Max Speed
  Animal
  Falcon      370.0
  Parrot       25.0
  >>> df.groupby(level="Type").mean()
           Max Speed
  Type
  Captive      210.0
  Wild         185.0
  ```

  dropna 매개변수를 설정해 그룹 키에 NA를 포함할지 여부를 선택할 수도 있으며, 기본 설정은 True입니다.

  ```python
  >>> arr = [[1, 2, 3], [1, None, 4], [2, 1, 3], [1, 2, 2]]
  >>> df = pd.DataFrame(arr, columns=["a", "b", "c"])
  ```

  ```python
  >>> df.groupby(by=["b"]).sum()
      a   c
  b
  1.0 2   3
  2.0 2   5
  ```

  ```python
  >>> df.groupby(by=["b"], dropna=False).sum()
      a   c
  b
  1.0 2   3
  2.0 2   5
  NaN 1   4
  ```

  ```python
  >>> arr = [["a", 12, 12], [None, 12.3, 33.0], ["b", 12.3, 123], ["a", 1, 1]]
  >>> df = pd.DataFrame(arr, columns=["a", "b", "c"])
  ```

  ```python
  >>> df.groupby(by="a").sum()
      b     c
  a
  a   13.0   13.0
  b   12.3  123.0
  ```

  ```python
  >>> df.groupby(by="a", dropna=False).sum()
      b     c
  a
  a   13.0   13.0
  b   12.3  123.0
  NaN 12.3   33.0
  ```

  `.apply()`를 사용할 때 그룹 키를 포함하거나 제외하려면 `group_keys`를 사용합니다. `group_keys` 인수의 기본값은 `True`(포함)입니다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "Animal": ["Falcon", "Falcon", "Parrot", "Parrot"],
  ...         "Max Speed": [380.0, 370.0, 24.0, 26.0],
  ...     }
  ... )
  >>> df.groupby("Animal", group_keys=True)[["Max Speed"]].apply(lambda x: x)
            Max Speed
  Animal
  Falcon 0      380.0
         1      370.0
  Parrot 2       24.0
         3       26.0
  ```

  ```python
  >>> df.groupby("Animal", group_keys=False)[["Max Speed"]].apply(lambda x: x)
     Max Speed
  0      380.0
  1      370.0
  2       24.0
  3       26.0
  ```
