<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.DataFrame.reindex

**DataFrame.reindex(*labels=None*, *, *index=None*, *columns=None*, *axis=None*, *method=None*, *copy=<no_default>*, *level=None*, *fill_value=nan*, *limit=None*, *tolerance=None*)**
  DataFrame을 새 인덱스에 맞추며, 선택적으로 채우기 로직을 적용합니다.

  이전 인덱스에 값이 없던 위치에 NA/NaN을 넣습니다. 새 인덱스가 현재 인덱스와 동등하고 `copy=False`인 경우가 아니면 새 객체를 만듭니다.

  **매개변수:**
    **labels : array-like, optional**
      ‘axis’로 지정한 축을 맞출 새 레이블/인덱스입니다.

    **index : array-like, optional**
      인덱스의 새 레이블입니다. 데이터 중복을 피하려면 Index 객체를 사용하는 것이 좋습니다.

    **columns : array-like, optional**
      열의 새 레이블입니다. 데이터 중복을 피하려면 Index 객체를 사용하는 것이 좋습니다.

    **axis : int or str, optional**
      대상 축입니다. 축 이름(‘index’, ‘columns’) 또는 숫자(0, 1)일 수 있습니다.

    **method : {None, ‘backfill’/’bfill’, ‘pad’/’ffill’, ‘nearest’}**
      재인덱싱된 DataFrame의 빈 곳을 채우는 데 사용할 방법입니다. 이 방법은 인덱스가 단조 증가/감소하는 DataFrame/Series에만 적용할 수 있습니다. 채우기는 기존 레이블에 대한 각 새 레이블의 상대적 위치를 기준으로 하며 인덱스와 열 모두에 적용됩니다. 예를 들어 `method='ffill'`을 사용하고 인덱스가 단조 증가하면, 새 레이블은 정렬 순서에서 그 앞에 오는 가장 가까운 기존 레이블의 값으로 채워집니다. 따라서 레이블이 기존 두 열 사이에 놓이는 새 열은 앞 열의 값을 가져옵니다.

      - None(기본값): 간격을 채우지 않습니다
      - pad / ffill: 마지막 유효한 관측값을 다음 유효한 값까지 앞으로 전파합니다.
      - backfill / bfill: 다음 유효한 관측값을 사용해 간격을 채웁니다.
      - nearest: 가장 가까운 유효한 관측값을 사용해 간격을 채웁니다.

    **copy : bool, default False**
      이 키워드는 이제 무시됩니다. 값을 바꾸어도 메서드에 아무런 영향이 없습니다.

      버전 3.0.0부터 폐지됨: 이 키워드는 무시되며 pandas 4.0에서 제거될 예정입니다. pandas 3.0부터 이 메서드는 필요할 때까지 복사를 미루는 지연 복사 메커니즘(Copy-on-Write)을 사용해 항상 새 객체를 반환합니다. 자세한 내용은 [Copy-on-Write 사용자 안내서](https://pandas.pydata.org/docs/dev/user_guide/migration.html)를 참고하세요.

    **level : int or name**
      MultiIndex의 지정한 레벨에서 인덱스 값을 맞춥니다. MultiIndex는 호출한 객체나 대상 인덱스 중 어느 쪽에 있어도 됩니다. 둘 다 MultiIndex일 때 `level`을 사용하면 모호하므로 `TypeError`가 발생합니다. 새 레이블은 그 단일 레벨의 값에 맞춰 정렬되며 다른 레벨은 변경되지 않습니다. 단층 인덱스를 `level`과 함께 전달해도 나머지 레벨의 데카르트 곱을 만들지 않습니다. 의도된 용법은 [고급 재인덱싱과 정렬](../../user_guide/advanced.md#advanced-advanced-reindex)를 참고하세요.

    **fill_value : scalar, default np.nan**
      결측값에 사용할 값입니다. 기본값은 NaN이지만 “호환되는” 값이면 무엇이든 가능합니다.

    **limit : int, default None**
      순방향 또는 역방향으로 채울 연속된 요소의 최대 개수입니다.

    **tolerance : optional**
      부정확한 일치에서 원래 레이블과 새 레이블 사이의 최대 거리입니다. 일치하는 위치의 인덱스 값은 `abs(index[indexer] - target) <= tolerance` 식을 만족해야 합니다.

      tolerance는 모든 값에 같은 허용 오차를 적용하는 스칼라 값이거나, 요소마다 다른 허용 오차를 적용하는 리스트형 객체일 수 있습니다. 리스트형 객체에는 리스트, 튜플, 배열, Series가 포함되며, 인덱스와 크기가 같아야 하고 dtype이 인덱스의 타입과 정확히 일치해야 합니다.

  **반환값:**
    **DataFrame**
      인덱스가 변경된 DataFrame입니다.

  더 보기

  **[`DataFrame.set_index`](pandas.DataFrame.set_index.md#pandas.DataFrame.set_index "pandas.DataFrame.set_index")**
    행 레이블을 설정합니다.

  **[`DataFrame.reset_index`](pandas.DataFrame.reset_index.md#pandas.DataFrame.reset_index "pandas.DataFrame.reset_index")**
    행 레이블을 제거하거나 새 열로 옮깁니다.

  **[`DataFrame.reindex_like`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex_like.html)**
    다른 DataFrame과 같은 인덱스로 변경합니다.

  예제

  `DataFrame.reindex`는 두 가지 호출 방식을 지원합니다

  - `(index=index_labels, columns=column_labels, ...)`
  - `(labels, axis={'index', 'columns'}, ...)`

  의도를 분명히 하도록 키워드 인수를 사용하기를 *강력히* 권장합니다.

  가상의 데이터로 DataFrame을 만듭니다.

  ```python
  >>> index = ["Firefox", "Chrome", "Safari", "IE10", "Konqueror"]
  >>> columns = ["http_status", "response_time"]
  >>> df = pd.DataFrame(
  ...     [[200, 0.04], [200, 0.02], [404, 0.07], [404, 0.08], [301, 1.0]],
  ...     columns=columns,
  ...     index=index,
  ... )
  >>> df
             http_status  response_time
  Firefox            200           0.04
  Chrome             200           0.02
  Safari             404           0.07
  IE10               404           0.08
  Konqueror          301           1.00
  ```

  새 인덱스를 만들고 DataFrame을 재인덱싱합니다. 기본적으로 새 인덱스의 값 중 DataFrame에 대응하는 레코드가 없는 값에는 `NaN`이 할당됩니다.

  ```python
  >>> new_index = ["Safari", "Iceweasel", "Comodo Dragon", "IE10", "Chrome"]
  >>> df.reindex(new_index)
                 http_status  response_time
  Safari               404.0           0.07
  Iceweasel              NaN            NaN
  Comodo Dragon          NaN            NaN
  IE10                 404.0           0.08
  Chrome               200.0           0.02
  ```

  `fill_value` 키워드에 값을 전달해 결측값을 채울 수 있습니다. 인덱스가 단조 증가하거나 단조 감소하지 않으므로 `method` 키워드의 인수로 `NaN` 값을 채울 수는 없습니다.

  ```python
  >>> df.reindex(new_index, fill_value=0)
                 http_status  response_time
  Safari                 404           0.07
  Iceweasel                0           0.00
  Comodo Dragon            0           0.00
  IE10                   404           0.08
  Chrome                 200           0.02
  ```

  열도 재인덱싱할 수 있습니다.

  ```python
  >>> df.reindex(columns=["http_status", "user_agent"])
             http_status  user_agent
  Firefox            200         NaN
  Chrome             200         NaN
  Safari             404         NaN
  IE10               404         NaN
  Konqueror          301         NaN
  ```

  또는 “축 스타일” 키워드 인수를 사용할 수 있습니다

  ```python
  >>> df.reindex(["http_status", "user_agent"], axis="columns")
             http_status  user_agent
  Firefox            200         NaN
  Chrome             200         NaN
  Safari             404         NaN
  IE10               404         NaN
  Konqueror          301         NaN
  ```

  `reindex`의 채우기 기능을 더 자세히 보여 주기 위해 인덱스가 단조 증가하는(예: 날짜의 시퀀스) DataFrame을 만들겠습니다.

  ```python
  >>> date_index = pd.date_range("1/1/2010", periods=6, freq="D")
  >>> df2 = pd.DataFrame(
  ...     {"prices": [100, 101, np.nan, 100, 89, 88]}, index=date_index
  ... )
  >>> df2
              prices
  2010-01-01   100.0
  2010-01-02   101.0
  2010-01-03     NaN
  2010-01-04   100.0
  2010-01-05    89.0
  2010-01-06    88.0
  ```

  더 넓은 날짜 범위를 포함하도록 DataFrame을 확장하기로 했다고 가정해 보겠습니다.

  ```python
  >>> date_index2 = pd.date_range("12/29/2009", periods=10, freq="D")
  >>> df2.reindex(date_index2)
              prices
  2009-12-29     NaN
  2009-12-30     NaN
  2009-12-31     NaN
  2010-01-01   100.0
  2010-01-02   101.0
  2010-01-03     NaN
  2010-01-04   100.0
  2010-01-05    89.0
  2010-01-06    88.0
  2010-01-07     NaN
  ```

  원래 데이터 프레임에 값이 없던 인덱스 항목(예: ‘2009-12-29’)은 기본적으로 `NaN`으로 채워집니다. 원한다면 여러 옵션 중 하나를 사용해 결측값을 채울 수 있습니다.

  예를 들어 마지막 유효한 값을 역방향으로 전파해 `NaN` 값을 채우려면 `method` 키워드의 인수로 `bfill`을 전달합니다.

  ```python
  >>> df2.reindex(date_index2, method="bfill")
              prices
  2009-12-29   100.0
  2009-12-30   100.0
  2009-12-31   100.0
  2010-01-01   100.0
  2010-01-02   101.0
  2010-01-03     NaN
  2010-01-04   100.0
  2010-01-05    89.0
  2010-01-06    88.0
  2010-01-07     NaN
  ```

  원래 DataFrame에 있던 `NaN` 값(인덱스 값 2010-01-03)은 어떤 값 전파 방식으로도 채워지지 않는다는 점에 유의하세요. 재인덱싱하면서 채울 때는 DataFrame의 값을 보지 않고 원래 인덱스와 원하는 인덱스만 비교하기 때문입니다. 원래 DataFrame에 있던 `NaN` 값을 채우려면 `fillna()` 메서드를 사용하세요.

  `method="bfill"`은 원래 인덱스에 있는 다음 항목으로 각 새 레이블을 채우므로, 마지막 항목인 2010-01-07은 `NaN`으로 남습니다. 그 뒤에 원래 인덱스 항목이 없기 때문입니다. 반대로 `method="ffill"`은 앞쪽 항목(첫 번째 원래 인덱스 항목보다 앞에 있는 항목)을 채우지 않은 채로 둡니다.

  자세한 내용은 [사용자 안내서](../../user_guide/basics.md#basics-reindexing)를 참고하세요.
