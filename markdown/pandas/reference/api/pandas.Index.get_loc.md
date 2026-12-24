<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.get_loc.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.get_loc

**Index.get_loc(*key*)**
  요청한 레이블의 정수 위치, 슬라이스 또는 불리언 마스크를 가져옵니다.

  반환 타입은 인덱스의 특성에 따라 다릅니다. 고유한 인덱스이면 정수, 중복 항목이 있는 단조 인덱스이면 슬라이스, 중복이 있는 비단조 인덱스이면 불리언 마스크입니다.

  **매개변수:**
    **key : label**
      인덱스에 존재하는 경우 위치를 확인할 키입니다.

  **반환값:**
    **고유한 인덱스이면 int, 단조 인덱스이면 slice, 그렇지 않으면 mask**
      정수 위치, 슬라이스 또는 불리언 마스크입니다.

  더 보기

  **[`Index.get_slice_bound`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_slice_bound.html)**
    주어진 레이블에 해당하는 슬라이스 경계를 계산합니다.

  **[`Index.get_indexer`](pandas.Index.get_indexer.md#pandas.Index.get_indexer "pandas.Index.get_indexer")**
    현재 인덱스를 기준으로 새 인덱스의 인덱서와 마스크를 계산합니다.

  **`Index.get_non_unique`**
    현재 인덱스를 기준으로 새 인덱스의 인덱서와 마스크를 반환합니다.

  **[`Index.get_indexer_for`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer_for.html)**
    고유하지 않은 경우에도 인덱서를 반환합니다.

  예제

  ```python
  >>> unique_index = pd.Index(list("abc"))
  >>> unique_index.get_loc("b")
  1
  ```

  ```python
  >>> monotonic_index = pd.Index(list("abbc"))
  >>> monotonic_index.get_loc("b")
  slice(1, 3, None)
  ```

  ```python
  >>> non_monotonic_index = pd.Index(list("abcb"))
  >>> non_monotonic_index.get_loc("b")
  array([False,  True, False,  True])
  ```
