<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.nsmallest.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.nsmallest

**Series.nsmallest(*n=5*, *keep='first'*)**
  가장 작은 n개의 요소를 반환합니다.

  이 메서드는 하위 값 몇 개만 필요할 때 Series 전체를 정렬하는 것보다 성능이 좋도록 최적화되어 있습니다.

  **매개변수:**
    **n : int, default 5**
      오름차순으로 정렬된 값을 이 개수만큼 반환합니다.

    **keep : {‘first’, ‘last’, ‘all’}, default ‘first’**
      중복된 값이 있어 요소가 n개인 Series에 모두 들어갈 수 없는 경우:

      - `first` : 나타나는 순서대로 처음 n개 항목을 반환합니다.
      - `last` : 나타나는 순서의 역순으로 마지막 n개 항목을 반환합니다.
      - `all` : 모든 항목을 유지합니다. 이 경우 크기가 n보다 큰 Series가 만들어질 수 있습니다.

  **반환값:**
    **Series**
      Series에서 가장 작은 값 n개를 오름차순으로 정렬한 것입니다.

  더 보기

  **[`Series.nlargest`](pandas.Series.nlargest.md#pandas.Series.nlargest "pandas.Series.nlargest")**
    가장 큰 요소 n개를 가져옵니다.

  **[`Series.sort_values`](pandas.Series.sort_values.md#pandas.Series.sort_values "pandas.Series.sort_values")**
    값을 기준으로 Series를 정렬합니다.

  **[`Series.head`](pandas.Series.head.md#pandas.Series.head "pandas.Series.head")**
    처음 n개의 행을 반환합니다.

  비고

  `Series` 객체의 크기에 비해 n이 작으면 `.sort_values().head(n)`보다 빠릅니다.

  예제

  ```python
  >>> countries_population = {
  ...     "Italy": 59000000,
  ...     "France": 65000000,
  ...     "Brunei": 434000,
  ...     "Malta": 434000,
  ...     "Maldives": 434000,
  ...     "Iceland": 337000,
  ...     "Nauru": 11300,
  ...     "Tuvalu": 11300,
  ...     "Anguilla": 11300,
  ...     "Montserrat": 5200,
  ... }
  >>> s = pd.Series(countries_population)
  >>> s
  Italy       59000000
  France      65000000
  Brunei        434000
  Malta         434000
  Maldives      434000
  Iceland       337000
  Nauru          11300
  Tuvalu         11300
  Anguilla       11300
  Montserrat      5200
  dtype: int64
  ```

  가장 작은 요소 n개입니다. 기본값은 `n=5`입니다.

  ```python
  >>> s.nsmallest()
  Montserrat    5200
  Nauru        11300
  Tuvalu       11300
  Anguilla     11300
  Iceland     337000
  dtype: int64
  ```

  `n=3`일 때 가장 작은 요소 n개입니다. 기본 keep 값이 ‘first’이므로 Nauru와 Tuvalu가 유지됩니다.

  ```python
  >>> s.nsmallest(3)
  Montserrat   5200
  Nauru       11300
  Tuvalu      11300
  dtype: int64
  ```

  `n=3`이고 마지막 중복을 유지할 때 가장 작은 요소 n개입니다. 인덱스 순서상 값이 11300인 마지막 항목들이므로 Anguilla와 Tuvalu가 유지됩니다.

  ```python
  >>> s.nsmallest(3, keep="last")
  Montserrat   5200
  Anguilla    11300
  Tuvalu      11300
  dtype: int64
  ```

  `n=3`이고 모든 중복을 유지할 때 가장 작은 요소 n개입니다. 중복이 세 개이므로 반환된 Series에 요소가 네 개 있다는 점에 유의하세요.

  ```python
  >>> s.nsmallest(3, keep="all")
  Montserrat   5200
  Nauru       11300
  Tuvalu      11300
  Anguilla    11300
  dtype: int64
  ```
