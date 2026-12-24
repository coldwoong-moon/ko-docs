<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.month_name.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.Series.dt.month_name

**Series.dt.month_name(*locale=None*)**
  지정한 로캘로 월 이름을 반환합니다.

  이 메서드는 Series/Index의 각 datetime 값에 대해 월의 전체 이름(예: “January”, “February”)을 반환합니다. locale 매개변수를 사용해 이름을 여러 언어로 현지화할 수 있습니다.

  **매개변수:**
    **locale : str, 선택 사항**
      월 이름을 반환할 언어를 결정하는 로캘입니다. 기본값은 영어 로캘(`'en_US.utf8'`)입니다. Unix 시스템에서는 터미널에서 `locale -a` 명령을 사용해 로캘 언어 코드를 찾을 수 있습니다.

  **반환값:**
    **Series or Index**
      월 이름의 Series 또는 Index입니다.

  더 보기

  **[`DatetimeIndex.day_name`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.day_name.html)**
    지정한 로캘로 요일 이름을 반환합니다.

  예제

  ```python
  >>> s = pd.Series(pd.date_range(start="2018-01", freq="ME", periods=3))
  >>> s
  0   2018-01-31
  1   2018-02-28
  2   2018-03-31
  dtype: datetime64[us]
  >>> s.dt.month_name()
  0     January
  1    February
  2       March
  dtype: str
  ```

  ```python
  >>> idx = pd.date_range(start="2018-01", freq="ME", periods=3)
  >>> idx
  DatetimeIndex(['2018-01-31', '2018-02-28', '2018-03-31'],
                dtype='datetime64[us]', freq='ME')
  >>> idx.month_name()
  Index(['January', 'February', 'March'], dtype='str')
  ```

  `locale` 매개변수를 사용하면 다른 로캘 언어를 설정할 수 있습니다. 예를 들어 `idx.month_name(locale='pt_BR.utf8')`은 월 이름을 브라질 포르투갈어로 반환합니다.

  ```python
  >>> idx = pd.date_range(start="2018-01", freq="ME", periods=3)
  >>> idx
  DatetimeIndex(['2018-01-31', '2018-02-28', '2018-03-31'],
                dtype='datetime64[us]', freq='ME')
  >>> idx.month_name(locale="pt_BR.utf8")
  Index(['Janeiro', 'Fevereiro', 'Março'], dtype='str')
  ```
