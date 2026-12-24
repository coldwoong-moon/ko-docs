<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.loc

**property DataFrame.loc**
  레이블 또는 불리언 배열로 행과 열의 그룹에 접근합니다.

  `.loc[]`은 주로 레이블을 기반으로 하지만, 불리언 배열과 함께 사용할 수도 있습니다.

  허용되는 입력은 다음과 같습니다.

  - 단일 레이블, 예: `5` 또는 `'a'` (`5`는 인덱스의 *레이블*로 해석되며, 인덱스의 정수 위치로는 **절대** 해석되지 않는다는 점에 유의하세요).
  - 레이블의 리스트 또는 배열, 예: `['a', 'b', 'c']`.
  - 레이블로 된 슬라이스 객체, 예: `'a':'f'`.

    경고

    일반적인 Python 슬라이스와 달리 시작과 끝이 **모두** 포함된다는 점에 유의하세요
  - 슬라이싱하는 축과 길이가 같은 불리언 배열, 예: `[True, False, True]`.
  - 정렬(맞춤)할 수 있는 불리언 Series. 마스킹하기 전에 키의 인덱스를 맞춥니다.
  - 정렬(맞춤)할 수 있는 Index. 반환되는 선택 결과의 Index는 입력과 같습니다.
  - 인수 하나(호출한 Series 또는 DataFrame)를 받아 인덱싱에 유효한 출력(위의 항목 중 하나)을 반환하는 `callable` 함수

  자세한 내용은 [레이블로 선택하기](../../user_guide/indexing.md#indexing-label)를 참고하세요.

  **예외:**
    **KeyError**
      찾을 수 없는 항목이 있는 경우.

    **IndexingError**
      인덱스가 있는 키를 전달했는데 그 인덱스를 프레임의 인덱스에 맞춰 정렬할 수 없는 경우.

  더 보기

  **[`DataFrame.at`](pandas.DataFrame.at.md#pandas.DataFrame.at "pandas.DataFrame.at")**
    행/열 레이블 쌍에 해당하는 단일 값에 접근합니다.

  **[`DataFrame.iloc`](pandas.DataFrame.iloc.md#pandas.DataFrame.iloc "pandas.DataFrame.iloc")**
    정수 위치로 행과 열의 그룹에 접근합니다.

  **[`DataFrame.xs`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.xs.html)**
    Series/DataFrame에서 횡단면(행 또는 열)을 반환합니다.

  **[`Series.loc`](pandas.Series.loc.md#pandas.Series.loc "pandas.Series.loc")**
    레이블을 사용해 값의 그룹에 접근합니다.

  예제

  **값 가져오기**

  ```python
  >>> df = pd.DataFrame(
  ...     [[1, 2], [4, 5], [7, 8]],
  ...     index=["cobra", "viper", "sidewinder"],
  ...     columns=["max_speed", "shield"],
  ... )
  >>> df
              max_speed  shield
  cobra               1       2
  viper               4       5
  sidewinder          7       8
  ```

  단일 레이블입니다. 행을 Series로 반환한다는 점에 유의하세요.

  ```python
  >>> df.loc["viper"]
  max_speed    4
  shield       5
  Name: viper, dtype: int64
  ```

  레이블의 리스트입니다. `[[]]`를 사용하면 DataFrame을 반환한다는 점에 유의하세요.

  ```python
  >>> df.loc[["viper", "sidewinder"]]
              max_speed  shield
  viper               4       5
  sidewinder          7       8
  ```

  행과 열에 대한 단일 레이블

  ```python
  >>> df.loc["cobra", "shield"]
  2
  ```

  행에는 레이블 슬라이스를, 열에는 단일 레이블을 사용합니다. 위에서 언급했듯이 슬라이스의 시작과 끝이 모두 포함된다는 점에 유의하세요.

  ```python
  >>> df.loc["cobra":"viper", "max_speed"]
  cobra    1
  viper    4
  Name: max_speed, dtype: int64
  ```

  행 축과 길이가 같은 불리언 리스트

  ```python
  >>> df.loc[[False, False, True]]
              max_speed  shield
  sidewinder          7       8
  ```

  정렬(맞춤)할 수 있는 불리언 Series:

  ```python
  >>> df.loc[
  ...     pd.Series([False, True, False], index=["viper", "sidewinder", "cobra"])
  ... ]
                       max_speed  shield
  sidewinder          7       8
  ```

  불리언 Series를 반환하는 조건식

  ```python
  >>> df.loc[df["shield"] > 6]
              max_speed  shield
  sidewinder          7       8
  ```

  열 레이블을 지정하고 불리언 Series를 반환하는 조건식을 사용하는 경우

  ```python
  >>> df.loc[df["shield"] > 6, ["max_speed"]]
              max_speed
  sidewinder          7
  ```

  `&`를 사용해 불리언 Series를 반환하는 다중 조건식

  ```python
  >>> df.loc[(df["max_speed"] > 1) & (df["shield"] < 8)]
              max_speed  shield
  viper          4       5
  ```

  `|`를 사용해 불리언 Series를 반환하는 다중 조건식

  ```python
  >>> df.loc[(df["max_speed"] > 4) | (df["shield"] < 5)]
              max_speed  shield
  cobra               1       2
  sidewinder          7       8
  ```

  각 조건을 반드시 괄호 `()`로 감싸세요. 불리언 인덱싱에 대한 자세한 내용과 설명은 [사용자 안내서](../../user_guide/indexing.md#indexing-boolean)를 참고하세요.

  참고

  `.loc[]`에서 조건식을 3개 이상 사용하고 있다면 [고급 인덱싱](../../user_guide/advanced.md#advanced-advanced-hierarchical)을 사용하는 것을 고려해 보세요.

  MultiIndex DataFrame에 `.loc[]`을 사용하는 방법은 아래를 참고하세요.

  불리언 Series를 반환하는 콜러블

  ```python
  >>> df.loc[lambda df: df["shield"] == 8]
              max_speed  shield
  sidewinder          7       8
  ```

  **명시적인 축을 따라 선택하기**

  `.loc`를 `axis` 인수와 함께 호출하면 해당 축에 단일 인덱서를 적용할 수 있습니다.

  ```python
  >>> df.loc(axis=0)["viper"]
  max_speed    4
  shield       5
  Name: viper, dtype: int64
  ```

  ```python
  >>> df.loc(axis=1)["shield"]
  cobra         2
  viper         5
  sidewinder    8
  Name: shield, dtype: int64
  ```

  **값 설정하기**

  레이블 리스트와 일치하는 모든 항목에 값 설정하기

  ```python
  >>> df.loc[["viper", "sidewinder"], ["shield"]] = 50
  >>> df
              max_speed  shield
  cobra               1       2
  viper               4      50
  sidewinder          7      50
  ```

  행 전체에 값 설정하기

  ```python
  >>> df.loc["cobra"] = 10
  >>> df
              max_speed  shield
  cobra              10      10
  viper               4      50
  sidewinder          7      50
  ```

  열 전체에 값 설정하기

  ```python
  >>> df.loc[:, "max_speed"] = 30
  >>> df
              max_speed  shield
  cobra              30      10
  viper              30      50
  sidewinder         30      50
  ```

  콜러블 조건과 일치하는 행에 값 설정하기

  ```python
  >>> df.loc[df["shield"] > 35] = 0
  >>> df
              max_speed  shield
  cobra              30      10
  viper               0       0
  sidewinder          0       0
  ```

  일치하는 위치에 값 더하기

  ```python
  >>> df.loc["viper", "shield"] += 5
  >>> df
              max_speed  shield
  cobra              30      10
  viper               0       5
  sidewinder          0       0
  ```

  `Series`나 `DataFrame`을 사용해 설정하면 인덱스 위치가 아니라 인덱스 레이블이 일치하는 값을 설정합니다.

  ```python
  >>> shuffled_df = df.loc[["viper", "cobra", "sidewinder"]]
  >>> df.loc[:] += shuffled_df
  >>> df
              max_speed  shield
  cobra              60      20
  viper               0      10
  sidewinder          0       0
  ```

  **인덱스 레이블이 정수인 DataFrame에서 값 가져오기**

  인덱스에 정수를 사용하는 또 다른 예

  ```python
  >>> df = pd.DataFrame(
  ...     [[1, 2], [4, 5], [7, 8]],
  ...     index=[7, 8, 9],
  ...     columns=["max_speed", "shield"],
  ... )
  >>> df
     max_speed  shield
  7          1       2
  8          4       5
  9          7       8
  ```

  행에 정수 레이블 슬라이스를 사용합니다. 위에서 언급했듯이 슬라이스의 시작과 끝이 모두 포함된다는 점에 유의하세요.

  ```python
  >>> df.loc[7:9]
     max_speed  shield
  7          1       2
  8          4       5
  9          7       8
  ```

  **MultiIndex로 값 가져오기**

  MultiIndex가 있는 DataFrame을 사용하는 여러 예

  ```python
  >>> tuples = [
  ...     ("cobra", "mark i"),
  ...     ("cobra", "mark ii"),
  ...     ("sidewinder", "mark i"),
  ...     ("sidewinder", "mark ii"),
  ...     ("viper", "mark ii"),
  ...     ("viper", "mark iii"),
  ... ]
  >>> index = pd.MultiIndex.from_tuples(tuples)
  >>> values = [[12, 2], [0, 4], [10, 20], [1, 4], [7, 1], [16, 36]]
  >>> df = pd.DataFrame(values, columns=["max_speed", "shield"], index=index)
  >>> df
                       max_speed  shield
  cobra      mark i           12       2
             mark ii           0       4
  sidewinder mark i           10      20
             mark ii           1       4
  viper      mark ii           7       1
             mark iii         16      36
  ```

  단일 레이블입니다. 단일 인덱스를 가진 DataFrame을 반환한다는 점에 유의하세요.

  ```python
  >>> df.loc["cobra"]
           max_speed  shield
  mark i          12       2
  mark ii          0       4
  ```

  단일 인덱스 튜플입니다. Series를 반환한다는 점에 유의하세요.

  ```python
  >>> df.loc[("cobra", "mark ii")]
  max_speed    0
  shield       4
  Name: (cobra, mark ii), dtype: int64
  ```

  행과 열에 대한 단일 레이블입니다. 튜플을 전달하는 것과 비슷하게 Series를 반환합니다.

  ```python
  >>> df.loc["cobra", "mark i"]
  max_speed    12
  shield        2
  Name: (cobra, mark i), dtype: int64
  ```

  단일 튜플입니다. `[[]]`를 사용하면 DataFrame을 반환한다는 점에 유의하세요.

  ```python
  >>> df.loc[[("cobra", "mark ii")]]
                 max_speed  shield
  cobra mark ii          0       4
  ```

  인덱스에는 단일 튜플을, 열에는 단일 레이블을 사용하는 경우

  ```python
  >>> df.loc[("cobra", "mark i"), "shield"]
  2
  ```

  인덱스 튜플부터 단일 레이블까지의 슬라이스

  ```python
  >>> df.loc[("cobra", "mark i") : "viper"]
                       max_speed  shield
  cobra      mark i           12       2
             mark ii           0       4
  sidewinder mark i           10      20
             mark ii           1       4
  viper      mark ii           7       1
             mark iii         16      36
  ```

  인덱스 튜플부터 인덱스 튜플까지의 슬라이스

  ```python
  >>> df.loc[("cobra", "mark i") : ("viper", "mark ii")]
                      max_speed  shield
  cobra      mark i          12       2
             mark ii          0       4
  sidewinder mark i          10      20
             mark ii          1       4
  viper      mark ii          7       1
  ```

  고급 인덱싱에 대한 자세한 내용과 설명은 [사용자 안내서](../../user_guide/advanced.md#advanced-advanced-hierarchical)를 참고하세요.

  **Series로 할당하기**

  Series를 .loc[row_indexer, col_indexer]에 할당하면 pandas는 순서나 위치가 아니라 인덱스 레이블을 기준으로 Series를 정렬(맞춤)합니다.

  .loc를 사용한 Series 할당과 인덱스 정렬(맞춤):

  ```python
  >>> df = pd.DataFrame({"A": [1, 2, 3]}, index=[0, 1, 2])
  >>> s = pd.Series([10, 20], index=[1, 0])  # Note reversed order
  >>> df.loc[:, "B"] = s  # Aligns by index, not order
  >>> df
     A   B
  0  1  20.0
  1  2  10.0
  2  3 NaN
  ```
