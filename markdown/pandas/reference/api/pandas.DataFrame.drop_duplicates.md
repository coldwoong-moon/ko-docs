<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.drop_duplicates

**DataFrame.drop_duplicates(*subset=None*, *, *keep='first'*, *inplace=<no_default>*, *ignore_index=False*)**
  중복 행을 제거한 DataFrame을 반환합니다.

  특정 열만 고려하는 것은 선택 사항입니다. 시간 인덱스를 포함한 인덱스는 무시됩니다.

  **매개변수:**
    **subset : column label or iterable of labels, optional**
      중복을 식별할 때 특정 열만 고려합니다. 기본적으로 모든 열을 사용합니다.

    **keep : {‘first’, ‘last’, `False`}, default ‘first’**
      어떤 중복을 유지할지(있는 경우) 결정합니다.

      - ‘first’ : 첫 번째 항목을 제외한 중복을 삭제합니다.
      - ‘last’ : 마지막 항목을 제외한 중복을 삭제합니다.
      - `False` : 모든 중복을 삭제합니다.

    **inplace : bool, default `False`**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **ignore_index : bool, default `False`**
      `True`이면 결과 축에 0, 1, …, n - 1 레이블이 붙습니다.

  **반환값:**
    **DataFrame or None**
      중복이 제거된 DataFrame이거나, `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.value_counts`](pandas.DataFrame.value_counts.md#pandas.DataFrame.value_counts "pandas.DataFrame.value_counts")**
    열의 고유한 조합 수를 셉니다.

  **[`Index.duplicated`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)**
    중복된 인덱스 값을 표시합니다.

  비고

  이 메서드를 사용하려면 `subset`으로 지정한 열이 해시 가능한 타입이어야 합니다. 해시할 수 없는 열을 전달하면 `TypeError`가 발생합니다.

  예제

  라면 평점을 담은 데이터셋을 생각해 봅시다.

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "brand": ["Yum Yum", "Yum Yum", "Indomie", "Indomie", "Indomie"],
  ...         "style": ["cup", "cup", "cup", "pack", "pack"],
  ...         "rating": [4, 4, 3.5, 15, 5],
  ...     }
  ... )
  >>> df
      brand style  rating
  0  Yum Yum   cup     4.0
  1  Yum Yum   cup     4.0
  2  Indomie   cup     3.5
  3  Indomie  pack    15.0
  4  Indomie  pack     5.0
  ```

  기본적으로 모든 열을 기준으로 중복 행을 제거합니다.

  ```python
  >>> df.drop_duplicates()
      brand style  rating
  0  Yum Yum   cup     4.0
  2  Indomie   cup     3.5
  3  Indomie  pack    15.0
  4  Indomie  pack     5.0
  ```

  특정 열을 기준으로 중복을 제거하려면 `subset`을 사용합니다.

  ```python
  >>> df.drop_duplicates(subset=["brand"])
      brand style  rating
  0  Yum Yum   cup     4.0
  2  Indomie   cup     3.5
  ```

  중복을 제거하고 마지막으로 나타난 것을 유지하려면 `keep`을 사용합니다.

  ```python
  >>> df.drop_duplicates(subset=["brand", "style"], keep="last")
      brand style  rating
  1  Yum Yum   cup     4.0
  2  Indomie   cup     3.5
  4  Indomie  pack     5.0
  ```

  인덱스의 중복은 고려하지 않습니다. 인덱스 레이블이 중복된 행을 제거하려면 불리언 인덱싱과 함께 [`Index.duplicated()`](https://pandas.pydata.org/docs/reference/api/pandas.Index.duplicated.html)를 사용하세요.

  ```python
  >>> indexed = df.set_index("brand")
  >>> indexed[~indexed.index.duplicated(keep="first")]
          style  rating
  brand
  Yum Yum   cup     4.0
  Indomie   cup     3.5
  ```
