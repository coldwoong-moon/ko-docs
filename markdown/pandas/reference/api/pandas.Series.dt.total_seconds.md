<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.total_seconds.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.total_seconds

**Series.dt.total_seconds()**
  각 요소의 전체 지속 시간을 초로 나타내어 반환합니다.

  이 메서드는 TimedeltaArray와 TimedeltaIndex에서 직접 사용할 수 있으며, timedelta 값을 담은 Series에서는 `.dt` 네임스페이스에서 사용할 수 있습니다.

  **반환값:**
    **ndarray, Index or Series**
      호출한 객체가 TimedeltaArray이면 반환 타입은 ndarray입니다. 호출한 객체가 TimedeltaIndex이면 반환 타입은 float64 dtype의 Index입니다. 호출한 객체가 Series이면 반환 타입은 원본과 인덱스가 같은 float64 타입의 Series입니다.

  더 보기

  **[`datetime.timedelta.total_seconds`](../../../python/library/datetime.md#datetime.timedelta.total_seconds "(in Python v3.15)")**
    이 메서드의 표준 라이브러리 버전입니다.

  **[`TimedeltaIndex.components`](https://pandas.pydata.org/docs/reference/api/pandas.TimedeltaIndex.components.html)**
    각 Timedelta의 구성 요소를 담은 DataFrame을 반환합니다.

  예제

  **Series**

  ```python
  >>> s = pd.Series(pd.to_timedelta(np.arange(5), unit="D"))
  >>> s
  0   0 days
  1   1 days
  2   2 days
  3   3 days
  4   4 days
  dtype: timedelta64[us]
  ```

  ```python
  >>> s.dt.total_seconds()
  0         0.0
  1     86400.0
  2    172800.0
  3    259200.0
  4    345600.0
  dtype: float64
  ```

  **TimedeltaIndex**

  ```python
  >>> idx = pd.to_timedelta(np.arange(5), unit="D")
  >>> idx
  TimedeltaIndex(['0 days', '1 days', '2 days', '3 days', '4 days'],
                 dtype='timedelta64[us]', freq=None)
  ```

  ```python
  >>> idx.total_seconds()
  Index([0.0, 86400.0, 172800.0, 259200.0, 345600.0], dtype='float64')
  ```
