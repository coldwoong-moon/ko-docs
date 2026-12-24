<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.set_index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.set_index

**DataFrame.set_index(*keys*, *, *drop=True*, *append=False*, *inplace=<no_default>*, *verify_integrity=<no_default>*)**
  기존 열을 사용해 DataFrame 인덱스를 설정합니다.

  하나 이상의 기존 열이나 (올바른 길이의) 배열을 사용해 DataFrame 인덱스(행 레이블)를 설정합니다. 이 인덱스는 기존 인덱스를 대체하거나 확장할 수 있습니다.

  **매개변수:**
    **keys : 레이블, 배열형, 또는 레이블/배열의 리스트**
      이 매개변수는 단일 열 키, 호출한 DataFrame과 길이가 같은 단일 배열, 또는 열 키와 배열을 임의로 조합한 리스트일 수 있습니다. 여기서 “배열”은 [`Series`](pandas.Series.md#pandas.Series "pandas.Series"), [`Index`](pandas.Index.md#pandas.Index "pandas.Index"), `np.ndarray`, 그리고 [`Iterator`](../../../python/library/collections.abc.md#collections.abc.Iterator "(in Python v3.15)")의 인스턴스를 포괄합니다.

    **drop : bool, default True**
      새 인덱스로 사용할 열을 삭제합니다.

    **append : bool, default False**
      기존 인덱스에 열을 추가할지 여부입니다. True로 설정하면 새 열을 기존 인덱스에 추가합니다. False로 설정하면 현재 인덱스를 DataFrame에서 삭제합니다.

    **inplace : bool, default False**
      새 DataFrame을 만드는 대신 이 DataFrame을 수정할지 여부입니다.

      버전 3.1.0부터 폐지됨: 이 키워드는 사용 중단되었으며 pandas 4.0에서 제거될 예정입니다. 자세한 내용은 [PDEP-8에 대한 새 소식 참고 사항](https://pandas.pydata.org/docs/dev/whatsnew/v3.1.0.html#deprecation-inplace)을 참고하세요.

    **verify_integrity : bool, default False**
      새 인덱스에 중복이 있는지 검사합니다. 그렇지 않으면 필요할 때까지 검사를 미룹니다. False로 설정하면 이 메서드의 성능이 향상됩니다.

      버전 3.0.0부터 폐지됨: `verify_integrity` 키워드는 사용 중단되었으며 향후 버전에서 제거될 예정입니다. 대신 `result.index.is_unique`를 직접 확인하세요.

  **반환값:**
    **DataFrame or None**
      행 레이블이 변경된 DataFrame이거나, `inplace=True`이면 None입니다.

  더 보기

  **[`DataFrame.reset_index`](pandas.DataFrame.reset_index.md#pandas.DataFrame.reset_index "pandas.DataFrame.reset_index")**
    set_index의 반대 동작입니다.

  **[`DataFrame.reindex`](pandas.DataFrame.reindex.md#pandas.DataFrame.reindex "pandas.DataFrame.reindex")**
    새 인덱스로 변경하거나 인덱스를 확장합니다.

  **[`DataFrame.reindex_like`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex_like.html)**
    다른 DataFrame과 같은 인덱스로 변경합니다.

  비고

  열과 Series는 `freq`를 저장하지 않으므로, 열에서 만든 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html)나 [`TimedeltaIndex`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.html)는 `freq=None`입니다. 이를 복원하려면 결과에서 `.index.freq`를 설정하세요. 인덱스를 `keys`로 직접 전달하면 `freq`가 유지됩니다.

  예제

  ```python
  >>> df = pd.DataFrame(
  ...     {
  ...         "month": [1, 4, 7, 10],
  ...         "year": [2012, 2014, 2013, 2014],
  ...         "sale": [55, 40, 84, 31],
  ...     }
  ... )
  >>> df
     month  year  sale
  0      1  2012    55
  1      4  2014    40
  2      7  2013    84
  3     10  2014    31
  ```

  ‘month’ 열을 인덱스로 설정합니다.

  ```python
  >>> df.set_index("month")
         year  sale
  month
  1      2012    55
  4      2014    40
  7      2013    84
  10     2014    31
  ```

  ‘year’와 ‘month’ 열을 사용해 MultiIndex를 만듭니다.

  ```python
  >>> df.set_index(["year", "month"])
              sale
  year  month
  2012  1     55
  2014  4     40
  2013  7     84
  2014  10    31
  ```

  Index와 열을 사용해 MultiIndex를 만듭니다.

  ```python
  >>> df.set_index([pd.Index([1, 2, 3, 4]), "year"])
           month  sale
     year
  1  2012  1      55
  2  2014  4      40
  3  2013  7      84
  4  2014  10     31
  ```

  두 Series를 사용해 MultiIndex를 만듭니다.

  ```python
  >>> s = pd.Series([1, 2, 3, 4])
  >>> df.set_index([s, s**2])
        month  year  sale
  1 1       1  2012    55
  2 4       4  2014    40
  3 9       7  2013    84
  4 16     10  2014    31
  ```

  기존 인덱스에 열을 추가합니다.

  ```python
  >>> df = df.set_index("month")
  >>> df.set_index("year", append=True)
                sale
  month  year
  1      2012    55
  4      2014    40
  7      2013    84
  10     2014    31
  ```

  ```python
  >>> df.set_index("year", append=False)
         sale
  year
  2012    55
  2014    40
  2013    84
  2014    31
  ```
