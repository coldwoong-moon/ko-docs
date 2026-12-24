<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reset_index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.reset_index

**DataFrame.reset_index(*level=None*, *, *drop=False*, *inplace=<no_default>*, *col_level=0*, *col_fill=''*, *allow_duplicates=False*, *names=None*)**
  인덱스 또는 인덱스의 한 레벨을 재설정합니다.

  DataFrame의 인덱스를 재설정하고 대신 기본 인덱스를 사용합니다. DataFrame에 MultiIndex가 있으면 이 메서드로 하나 이상의 레벨을 제거할 수 있습니다.

  **매개변수:**
    **level : int, str, tuple, or list, default None**
      인덱스에서 지정한 레벨만 제거합니다. 기본적으로 모든 레벨을 제거합니다.

    **drop : bool, default False**
      인덱스를 데이터프레임의 열로 삽입하지 않습니다. 인덱스를 기본 정수 인덱스로 재설정합니다.

    **inplace : bool, default False**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **col_level : int or str, default 0**
      열에 여러 레벨이 있으면 레이블을 어느 레벨에 삽입할지 결정합니다. 기본적으로 첫 번째 레벨에 삽입합니다.

    **col_fill : object, default ‘’**
      열에 여러 레벨이 있으면 다른 레벨의 이름을 어떻게 지정할지 결정합니다. None이면 인덱스 이름을 반복합니다.

    **allow_duplicates : bool, default False**
      중복된 열 레이블을 만들 수 있도록 허용합니다.

    **names : int, str 또는 1차원 리스트, default None**
      지정한 문자열을 사용해 인덱스 데이터를 담은 DataFrame 열의 이름을 바꿉니다. DataFrame에 MultiIndex가 있으면 레벨 수와 길이가 같은 리스트여야 합니다.

  **반환값:**
    **DataFrame or None**
      새 인덱스를 가진 DataFrame입니다. `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.set_index`](pandas.DataFrame.set_index.md#pandas.DataFrame.set_index "pandas.DataFrame.set_index")**
    reset_index의 반대입니다.

  **[`DataFrame.reindex`](pandas.DataFrame.reindex.md#pandas.DataFrame.reindex "pandas.DataFrame.reindex")**
    새 인덱스로 변경하거나 인덱스를 확장합니다.

  **[`DataFrame.reindex_like`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex_like.html)**
    다른 DataFrame과 같은 인덱스로 변경합니다.

  비고

  열은 `freq`를 저장하지 않으므로, [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html)나 [`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html)를 열로 삽입하면 `freq`가 사라지며, 이후 [`DataFrame.set_index()`](pandas.DataFrame.set_index.md#pandas.DataFrame.set_index "pandas.DataFrame.set_index")를 호출해도 복원되지 않습니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     [("bird", 389.0), ("bird", 24.0), ("mammal", 80.5), ("mammal", np.nan)],
  ...     index=["falcon", "parrot", "lion", "monkey"],
  ...     columns=("class", "max_speed"),
  ... )
  >>> df
           class  max_speed
  falcon    bird      389.0
  parrot    bird       24.0
  lion    mammal       80.5
  monkey  mammal        NaN
  ```

  인덱스를 재설정하면 이전 인덱스가 열로 추가되고 새로운 순차 인덱스가 사용됩니다.

  ```python
  >>> df.reset_index()
      index   class  max_speed
  0  falcon    bird      389.0
  1  parrot    bird       24.0
  2    lion  mammal       80.5
  3  monkey  mammal        NaN
  ```

  drop 매개변수를 사용하면 이전 인덱스가 열로 추가되지 않게 할 수 있습니다.

  ```python
  >>> df.reset_index(drop=True)
      class  max_speed
  0    bird      389.0
  1    bird       24.0
  2  mammal       80.5
  3  mammal        NaN
  ```

  MultiIndex에도 reset_index를 사용할 수 있습니다.

  ```python
  >>> index = pd.MultiIndex.from_tuples(
  ...     [
  ...         ("bird", "falcon"),
  ...         ("bird", "parrot"),
  ...         ("mammal", "lion"),
  ...         ("mammal", "monkey"),
  ...     ],
  ...     names=["class", "name"],
  ... )
  >>> columns = pd.MultiIndex.from_tuples([("speed", "max"), ("species", "type")])
  >>> df = pd.DataFrame(
  ...     [(389.0, "fly"), (24.0, "fly"), (80.5, "run"), (np.nan, "jump")],
  ...     index=index,
  ...     columns=columns,
  ... )
  >>> df
                 speed species
                   max    type
  class  name
  bird   falcon  389.0     fly
         parrot   24.0     fly
  mammal lion     80.5     run
         monkey    NaN    jump
  ```

  names 매개변수를 사용해 인덱스 열의 이름을 선택합니다.

  ```python
  >>> df.reset_index(names=["classes", "names"])
    classes   names  speed species
                       max    type
  0    bird  falcon  389.0     fly
  1    bird  parrot   24.0     fly
  2  mammal    lion   80.5     run
  3  mammal  monkey    NaN    jump
  ```

  인덱스에 여러 레벨이 있으면 그중 일부만 재설정할 수 있습니다.

  ```python
  >>> df.reset_index(level="class")
           class  speed species
                    max    type
  name
  falcon    bird  389.0     fly
  parrot    bird   24.0     fly
  lion    mammal   80.5     run
  monkey  mammal    NaN    jump
  ```

  인덱스를 삭제하지 않으면 기본적으로 최상위 레벨에 배치됩니다. 다른 레벨에 배치할 수도 있습니다.

  ```python
  >>> df.reset_index(level="class", col_level=1)
                  speed species
           class    max    type
  name
  falcon    bird  389.0     fly
  parrot    bird   24.0     fly
  lion    mammal   80.5     run
  monkey  mammal    NaN    jump
  ```

  인덱스를 다른 레벨 아래에 삽입할 때 col_fill 매개변수로 어느 레벨 아래에 넣을지 지정할 수 있습니다.

  ```python
  >>> df.reset_index(level="class", col_level=1, col_fill="species")
                species  speed species
                  class    max    type
  name
  falcon           bird  389.0     fly
  parrot           bird   24.0     fly
  lion           mammal   80.5     run
  monkey         mammal    NaN    jump
  ```

  col_fill에 존재하지 않는 레벨을 지정하면 그 레벨이 만들어집니다.

  ```python
  >>> df.reset_index(level="class", col_level=1, col_fill="genus")
                  genus  speed species
                  class    max    type
  name
  falcon           bird  389.0     fly
  parrot           bird   24.0     fly
  lion           mammal   80.5     run
  monkey         mammal    NaN    jump
  ```
