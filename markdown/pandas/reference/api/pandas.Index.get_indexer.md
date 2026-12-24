<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Index.get_indexer

**final Index.get_indexer(*target*, *method=None*, *limit=None*, *tolerance=None*)**
  현재 인덱스를 기준으로 새 인덱스에 대한 인덱서와 마스크를 계산합니다.

  이 인덱서는 현재 데이터를 새 인덱스에 정렬(맞춤)하기 위해 ndarray.take의 입력으로 사용해야 합니다.

  **매개변수:**
    **target : Index**
      인덱서를 계산하는 데 사용할 값을 담은 이터러블입니다.

    **method : {None, ‘pad’/’ffill’, ‘backfill’/’bfill’, ‘nearest’}, optional**
      - default: 정확히 일치하는 값만 찾습니다.
      - pad / ffill: 정확히 일치하는 값이 없으면 이전(PREVIOUS) 인덱스 값을 찾습니다.
      - backfill / bfill: 정확히 일치하는 값이 없으면 다음(NEXT) 인덱스 값을 사용합니다.
      - nearest: 정확히 일치하는 값이 없으면 가장 가까운(NEAREST) 인덱스 값을 사용합니다. 거리가 같으면 더 큰 인덱스 값을 우선합니다.

    **limit : int, optional**
      정확하지 않은 일치에서 `target`의 연속된 레이블을 일치시킬 최대 개수입니다.

    **tolerance : optional**
      정확하지 않은 일치에서 원래 레이블과 새 레이블 사이의 최대 거리입니다. 일치하는 위치의 인덱스 값은 `abs(index[indexer] - target) <= tolerance` 식을 만족해야 합니다.

      tolerance는 모든 값에 같은 허용 오차를 적용하는 스칼라 값이거나, 요소마다 다른 허용 오차를 적용하는 리스트형 객체일 수 있습니다. 리스트형 객체에는 리스트, 튜플, 배열, Series가 포함되며, 인덱스와 크기가 같아야 하고 dtype이 인덱스의 타입과 정확히 일치해야 합니다.

  **반환값:**
    **np.ndarray[np.intp]**
      0부터 n - 1까지의 정수로, 이 위치의 인덱스가 해당하는 대상 값과 일치함을 나타냅니다. 대상에서 찾지 못한 값은 -1로 표시됩니다.

  더 보기

  **[`Index.get_indexer_for`](https://pandas.pydata.org/docs/reference/api/pandas.Index.get_indexer_for.html)**
    고유하지 않은 경우에도 인덱서를 반환합니다.

  **`Index.get_non_unique`**
    현재 인덱스를 기준으로 새 인덱스의 인덱서와 마스크를 반환합니다.

  비고

  일치하지 않는 값에는 -1을 반환합니다. 자세한 설명은 아래 예제를 참고하세요.

  예제

  ```python
  >>> index = pd.Index(["c", "a", "b"])
  >>> index.get_indexer(["a", "b", "x"])
  array([ 1,  2, -1])
  ```

  반환 값은 `index` 안의 위치를 담은 배열이며, `x`는 `index`에 없으므로 -1로 표시된다는 점에 유의하세요.
