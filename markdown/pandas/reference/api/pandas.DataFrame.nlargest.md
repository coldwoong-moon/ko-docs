<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.nlargest.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.nlargest

**DataFrame.nlargest(*n*, *columns*, *keep='first'*)**
  columns를 기준으로 내림차순으로 정렬한 처음 n개 행을 반환합니다.

  columns의 값이 가장 큰 처음 n개 행을 내림차순으로 반환합니다. 지정하지 않은 열도 함께 반환되지만 순서를 정하는 데는 사용되지 않습니다.

  이 메서드는 `df.sort_values(columns, ascending=False).head(n)`과 동등하지만 성능이 더 좋습니다.

  **매개변수:**
    **n : int**
      반환할 행의 개수입니다.

    **columns : Hashable 또는 이들의 시퀀스**
      순서를 정하는 기준이 되는 열 레이블입니다.

    **keep : {‘first’, ‘last’, ‘all’}, default ‘first’**
      중복 값이 있는 경우의 처리 방법입니다.

      - `first` : 먼저 나타나는 항목을 우선합니다.
      - `last` : 마지막에 나타나는 항목을 우선합니다.
      - `all` : `n`개보다 많은 항목을 선택하게 되더라도 가장 작은 항목과 동률인 항목을 모두 유지합니다.

  **반환값:**
    **DataFrame**
      지정한 열을 기준으로 내림차순으로 정렬한 처음 n개 행입니다.

  더 보기

  **[`DataFrame.nsmallest`](pandas.DataFrame.nsmallest.md#pandas.DataFrame.nsmallest "pandas.DataFrame.nsmallest")**
    columns를 기준으로 오름차순으로 정렬한 처음 n개 행을 반환합니다.

  **[`DataFrame.sort_values`](pandas.DataFrame.sort_values.md#pandas.DataFrame.sort_values "pandas.DataFrame.sort_values")**
    값을 기준으로 DataFrame을 정렬합니다.

  **[`DataFrame.head`](pandas.DataFrame.head.md#pandas.DataFrame.head "pandas.DataFrame.head")**
    순서를 바꾸지 않고 처음 n개 행을 반환합니다.

  비고

  이 함수는 모든 열 타입에 사용할 수 있는 것은 아닙니다. 예를 들어 object나 category dtype의 열을 지정하면 `TypeError`가 발생합니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "population": [
  ...             59000000,
  ...             65000000,
  ...             434000,
  ...             434000,
  ...             434000,
  ...             337000,
  ...             11300,
  ...             11300,
  ...             11300,
  ...         ],
  ...         "GDP": [1937894, 2583560, 12011, 4520, 12128, 17036, 182, 38, 311],
  ...         "alpha-2": ["IT", "FR", "MT", "MV", "BN", "IS", "NR", "TV", "AI"],
  ...     },
  ...     index=[
  ...         "Italy",
  ...         "France",
  ...         "Malta",
  ...         "Maldives",
  ...         "Brunei",
  ...         "Iceland",
  ...         "Nauru",
  ...         "Tuvalu",
  ...         "Anguilla",
  ...     ],
  ... )
  >>> df
            population      GDP alpha-2
  Italy       59000000  1937894      IT
  France      65000000  2583560      FR
  Malta         434000    12011      MT
  Maldives      434000     4520      MV
  Brunei        434000    12128      BN
  Iceland       337000    17036      IS
  Nauru          11300      182      NR
  Tuvalu         11300       38      TV
  Anguilla       11300      311      AI
  ```

  다음 예제에서는 `nlargest`를 사용해 “population” 열의 값이 가장 큰 세 행을 선택합니다.

  ```python
  >>> df.nlargest(3, "population")
          population      GDP alpha-2
  France    65000000  2583560      FR
  Italy     59000000  1937894      IT
  Malta       434000    12011      MT
  ```

  `keep='last'`를 사용하면 동률을 역순으로 처리합니다.

  ```python
  >>> df.nlargest(3, "population", keep="last")
          population      GDP alpha-2
  France    65000000  2583560      FR
  Italy     59000000  1937894      IT
  Brunei      434000    12128      BN
  ```

  `keep='all'`을 사용할 때 가장 작은 요소에 중복 값이 있으면 유지되는 요소의 수가 `n`을 넘을 수 있으며, 동률인 항목이 모두 유지됩니다.

  ```python
  >>> df.nlargest(3, "population", keep="all")
            population      GDP alpha-2
  France      65000000  2583560      FR
  Italy       59000000  1937894      IT
  Malta         434000    12011      MT
  Maldives      434000     4520      MV
  Brunei        434000    12128      BN
  ```

  하지만 `nlargest`가 서로 다른 가장 큰 요소 `n`개를 유지하는 것은 아닙니다.

  ```python
  >>> df.nlargest(5, "population", keep="all")
            population      GDP alpha-2
  France      65000000  2583560      FR
  Italy       59000000  1937894      IT
  Malta         434000    12011      MT
  Maldives      434000     4520      MV
  Brunei        434000    12128      BN
  ```

  “population” 열에 이어 “GDP” 열의 가장 큰 값을 기준으로 정렬하려면 다음 예제처럼 여러 열을 지정할 수 있습니다.

  ```python
  >>> df.nlargest(3, ["population", "GDP"])
          population      GDP alpha-2
  France    65000000  2583560      FR
  Italy     59000000  1937894      IT
  Brunei      434000    12128      BN
  ```
