<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.drop_duplicates.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.drop_duplicates

**Series.drop_duplicates(*, *keep='first'*, *inplace=<no_default>*, *ignore_index=False*)**
  중복 값을 제거한 Series를 반환합니다.

  이 메서드는 Series에서 중복된 값을 식별해 제거합니다. `keep` 매개변수에 따라 중복 항목 중 첫 번째나 마지막을 유지하거나, 아무것도 유지하지 않습니다.

  **매개변수:**
    **keep : {‘first’, ‘last’, `False`}, default ‘first’**
      중복을 삭제하는 방식입니다.

      - ‘first’ : 첫 번째 항목을 제외한 중복을 삭제합니다.
      - ‘last’ : 마지막 항목을 제외한 중복을 삭제합니다.
      - `False` : 모든 중복을 삭제합니다.

    **inplace : bool, default `False`**
      `True`이면 연산을 제자리에서 수행하고 None을 반환합니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **ignore_index : bool, default `False`**
      `True`이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

      버전 2.0.0에 추가.

  **반환값:**
    **Series or None**
      중복이 삭제된 Series, 또는 `inplace=True`이면 None입니다.

  더 보기

  **[`Index.drop_duplicates`](https://pandas.pydata.org/docs/reference/api/pandas.Index.drop_duplicates.html)**
    Index의 동등한 메서드입니다.

  **[`DataFrame.drop_duplicates`](pandas.DataFrame.drop_duplicates.md#pandas.DataFrame.drop_duplicates "pandas.DataFrame.drop_duplicates")**
    DataFrame의 동등한 메서드입니다.

  **[`Series.duplicated`](pandas.Series.duplicated.md#pandas.Series.duplicated "pandas.Series.duplicated")**
    Series의 관련 메서드로, 중복된 Series 값을 나타냅니다.

  **[`Series.unique`](pandas.Series.unique.md#pandas.Series.unique "pandas.Series.unique")**
    고유한 값을 배열로 반환합니다.

  **[`Index.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)**
    중복된 인덱스 값을 표시합니다.

  예제

  중복된 항목이 있는 Series를 생성합니다.

  ```python
  >>> s = pd.Series(
  ...     ["llama", "cow", "llama", "beetle", "llama", "hippo"], name="animal"
  ... )
  >>> s
  0     llama
  1       cow
  2     llama
  3    beetle
  4     llama
  5     hippo
  Name: animal, dtype: str
  ```

  ‘keep’ 매개변수로 중복된 값의 선택 동작을 바꿀 수 있습니다. 값 ‘first’는 중복된 항목의 각 집합에서 첫 번째 항목을 유지합니다. keep의 기본값은 ‘first’입니다.

  ```python
  >>> s.drop_duplicates()
  0     llama
  1       cow
  3    beetle
  5     hippo
  Name: animal, dtype: str
  ```

  ‘keep’ 매개변수의 값 ‘last’는 중복된 항목의 각 집합에서 마지막 항목을 유지합니다.

  ```python
  >>> s.drop_duplicates(keep="last")
  1       cow
  3    beetle
  4     llama
  5     hippo
  Name: animal, dtype: str
  ```

  ‘keep’ 매개변수의 값 `False`는 중복된 항목의 모든 집합을 버립니다.

  ```python
  >>> s.drop_duplicates(keep=False)
  1       cow
  3    beetle
  5     hippo
  Name: animal, dtype: str
  ```

  인덱스가 아니라 값만 고려합니다. 인덱스 레이블이 중복된 항목을 삭제하려면 불리언 인덱싱과 함께 [`Index.duplicated()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)를 사용하세요.

  ```python
  >>> s.index = ["a", "b", "b", "c", "c", "d"]
  >>> s[~s.index.duplicated(keep="first")]
  a     llama
  b       cow
  c    beetle
  d     hippo
  Name: animal, dtype: str
  ```
