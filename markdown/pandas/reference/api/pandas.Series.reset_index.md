<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.reset_index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.reset_index

**Series.reset_index(*level=None*, *, *drop=False*, *name=<no_default>*, *inplace=<no_default>*, *allow_duplicates=False*)**
  인덱스를 재설정한 새 DataFrame 또는 Series를 생성합니다.

  인덱스를 열로 다루어야 할 때, 또는 인덱스에 의미가 없어 다른 연산을 하기 전에 기본값으로 재설정해야 할 때 유용합니다.

  **매개변수:**
    **level : int, str, tuple, or list, default optional**
      MultiIndex가 있는 Series에서 지정한 레벨만 인덱스에서 제거합니다. 기본적으로 모든 레벨을 제거합니다.

    **drop : bool, default False**
      인덱스를 새 DataFrame에 열로 삽입하지 않고 재설정하기만 합니다.

    **name : object, optional**
      원래 Series 값을 담는 열에 사용할 이름입니다. 기본적으로 `self.name`을 사용합니다. drop이 True이면 이 인수는 무시됩니다.

    **inplace : bool, default False**
      Series를 제자리에서 수정합니다(새 객체를 만들지 않습니다).

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **allow_duplicates : bool, default False**
      중복된 열 레이블을 만들 수 있도록 허용합니다.

  **반환값:**
    **Series or DataFrame or None**
      drop이 False(기본값)이면 DataFrame을 반환합니다. 새로 만들어진 열이 DataFrame의 맨 앞에 오고 그 뒤에 원래 Series 값이 옵니다. drop이 True이면 Series를 반환합니다. 어느 경우든 `inplace=True`이면 값을 반환하지 않습니다.

  더 보기

  **[`DataFrame.reset_index`](pandas.DataFrame.reset_index.md#pandas.DataFrame.reset_index "pandas.DataFrame.reset_index")**
    DataFrame의 유사한 함수입니다.

  예제

  ```python
  >>> s = pd.Series(
  ...     [1, 2, 3, 4],
  ...     name="foo",
  ...     index=pd.Index(["a", "b", "c", "d"], name="idx"),
  ... )
  ```

  기본 인덱스를 가진 DataFrame을 생성합니다.

  ```python
  >>> s.reset_index()
    idx  foo
  0   a    1
  1   b    2
  2   c    3
  3   d    4
  ```

  새 열의 이름을 지정하려면 name을 사용합니다.

  ```python
  >>> s.reset_index(name="values")
    idx  values
  0   a       1
  1   b       2
  2   c       3
  3   d       4
  ```

  기본 인덱스를 가진 새 Series를 생성하려면 drop을 True로 설정합니다.

  ```python
  >>> s.reset_index(drop=True)
  0    1
  1    2
  2    3
  3    4
  Name: foo, dtype: int64
  ```

  level 매개변수는 다중 레벨 인덱스가 있는 Series에서 유용합니다.

  ```python
  >>> arrays = [
  ...     np.array(["bar", "bar", "baz", "baz"]),
  ...     np.array(["one", "two", "one", "two"]),
  ... ]
  >>> s2 = pd.Series(
  ...     range(4),
  ...     name="foo",
  ...     index=pd.MultiIndex.from_arrays(arrays, names=["a", "b"]),
  ... )
  ```

  Index에서 특정 레벨을 제거하려면 level을 사용합니다.

  ```python
  >>> s2.reset_index(level="a")
         a  foo
  b
  one  bar    0
  two  bar    1
  one  baz    2
  two  baz    3
  ```

  level을 설정하지 않으면 Index에서 모든 레벨이 제거됩니다.

  ```python
  >>> s2.reset_index()
       a    b  foo
  0  bar  one    0
  1  bar  two    1
  2  baz  one    2
  3  baz  two    3
  ```
