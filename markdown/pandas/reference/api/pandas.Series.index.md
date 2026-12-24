<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.index.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.index

**Series.index**
  Series의 인덱스(축 레이블)입니다.

  Series의 인덱스는 내부 데이터의 각 요소에 레이블을 붙이고 식별하는 데 사용합니다. 인덱스는 불변인 순서 있는 집합(중복 레이블을 포함할 수 있으므로 엄밀히는 다중 집합)으로 볼 수 있으며, pandas에서 데이터를 인덱싱하고 정렬(맞춤)하는 데 사용합니다.

  **반환값:**
    **Index**
      Series의 인덱스 레이블입니다.

  더 보기

  **[`Series.reindex`](pandas.Series.reindex.md#pandas.Series.reindex "pandas.Series.reindex")**
    Series를 새 인덱스에 맞춥니다.

  **[`Index`](pandas.Index.md#pandas.Index "pandas.Index")**
    pandas의 기본 인덱스 타입입니다.

  비고

  pandas 인덱싱에 대한 자세한 내용은 [인덱싱 사용자 안내서](https://pandas.pydata.org/docs/user_guide/indexing.html)를 참고하세요.

  예제

  사용자 정의 인덱스로 Series를 만들고 인덱스 레이블을 확인합니다.

  ```python
  >>> cities = ['Kolkata', 'Chicago', 'Toronto', 'Lisbon']
  >>> populations = [14.85, 2.71, 2.93, 0.51]
  >>> city_series = pd.Series(populations, index=cities)
  >>> city_series.index
  Index(['Kolkata', 'Chicago', 'Toronto', 'Lisbon'], dtype='object')
  ```

  기존 Series의 인덱스 레이블을 변경합니다.

  ```python
  >>> city_series.index = ['KOL', 'CHI', 'TOR', 'LIS']
  >>> city_series.index
  Index(['KOL', 'CHI', 'TOR', 'LIS'], dtype='object')
  ```
