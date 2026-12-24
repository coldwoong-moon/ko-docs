<!-- 원문: https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas.to_datetime

**pandas.to_datetime(*arg*, *errors='raise'*, *dayfirst=False*, *yearfirst=False*, *utc=False*, *format=None*, *exact=<no_default>*, *unit=None*, *origin='unix'*, *cache=True*)**
  인수를 datetime으로 변환합니다.

  이 함수는 스칼라, 배열형, [`Series`](pandas.Series.md#pandas.Series "pandas.Series") 또는 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")/딕셔너리형을 pandas datetime 객체로 변환합니다.

  **매개변수:**
    **arg : int, float, str, datetime, list, tuple, 1차원 배열, Series, DataFrame/딕셔너리형**
      datetime으로 변환할 객체입니다. [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 제공하면 이 메서드는 최소한 `"year"`, `"month"`, `"day"` 열이 있을 것으로 예상합니다. “year” 열은 4자리 형식으로 지정해야 합니다.

    **errors : {‘raise’, ‘coerce’}, default ‘raise’**
      - `'raise'`이면 유효하지 않은 구문 분석에서 예외가 발생합니다.
      - `'coerce'`이면 유효하지 않은 구문 분석 결과는 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 설정됩니다.

    **dayfirst : bool, default False**
      arg가 str이거나 리스트형인 경우 날짜 구문 분석 순서를 지정합니다. `True`이면 일(day)을 먼저 두고 날짜를 구문 분석합니다. 예를 들어 `"10/11/12"`는 `2012-11-10`으로 구문 분석됩니다.

      경고

      `dayfirst=True`는 엄격하지 않으며, 일을 먼저 두고 구문 분석하는 것을 선호할 뿐입니다.

    **yearfirst : bool, default False**
      arg가 str이거나 리스트형인 경우 날짜 구문 분석 순서를 지정합니다.

      - `True`이면 연도를 먼저 두고 날짜를 구문 분석합니다. 예를 들어 `"10/11/12"`는 `2010-11-12`로 구문 분석됩니다.
      - dayfirst와 yearfirst가 모두 `True`이면 yearfirst가 우선합니다(`dateutil`과 같음).

      경고

      `yearfirst=True`는 엄격하지 않으며, 연도를 먼저 두고 구문 분석하는 것을 선호할 뿐입니다.

    **utc : bool, default False**
      시간대와 관련된 구문 분석, 현지화, 변환을 제어합니다.

      - `True`이면 함수는 *항상* 시간대를 인식하고 UTC로 현지화된 [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp"), [`Series`](pandas.Series.md#pandas.Series "pandas.Series") 또는 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")를 반환합니다. 이를 위해 시간대를 인식하지 않는 입력은 UTC로 *현지화*되고, 시간대를 인식하는 입력은 UTC로 *변환*됩니다.
      - `False`(기본값)이면 입력을 UTC로 강제 변환하지 않습니다. 시간대를 인식하지 않는 입력은 그대로 유지되고, 시간대를 인식하는 입력은 시간 오프셋을 유지합니다. 오프셋이 섞여 있는 경우(일반적으로 일광 절약 시간)에는 제한이 있습니다. 자세한 내용은 [예제](#to-datetime-tz-examples) 섹션을 참고하세요.

      함께 보기: [시간대 변환과 현지화](https://pandas.pydata.org/pandas-docs/stable/user_guide/timeseries.html#time-zone-handling)에 대한 pandas 일반 문서.

    **format : str, default None**
      시간을 구문 분석할 strftime이며, 예를 들면 `"%d/%m/%Y"`입니다. 선택지에 대한 자세한 내용은 [strftime 문서](https://docs.python.org/3/library/datetime.html#strftime-and-strptime-behavior)를 참고하세요. 다만 `"%f"`는 나노초까지 모두 구문 분석한다는 점에 유의하세요. 다음 값을 전달할 수도 있습니다.

      - “ISO8601”: 모든 [ISO8601](https://en.wikipedia.org/wiki/ISO_8601) 시간 문자열을 구문 분석합니다(반드시 정확히 같은 형식일 필요는 없습니다).
      - “mixed”: 각 요소의 형식을 개별적으로 추론합니다. 이는 위험하므로 dayfirst와 함께 사용하는 것이 좋습니다.

      버전 3.1.0부터 폐지됨: `format`과 함께 정수나 float 값을 전달하는 것은 사용 중단되었습니다. 먼저 문자열로 변환하세요. 향후 버전에서는 숫자 값이 대신 `unit`을 통해 에포크로 해석되고, `format`은 문자열 입력에만 적용될 예정입니다.

      참고

      [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")을 전달하면 format은 효과가 없습니다.

      참고

      `format`을 사용할 때 형식 문자열에 없는 datetime 구성 요소는 Python의 [`datetime.datetime.strptime()`](../../../python/library/datetime.md#datetime.datetime.strptime "(in Python v3.15)") 동작과 일관되게 `1900-01-01 00:00:00`을 기본값으로 사용합니다. 예를 들어 `to_datetime(["1", "2"], format="%d")`는 1900년 1월의 날짜를 반환합니다. `origin` 매개변수는 `format`을 통한 문자열 구문 분석에 영향을 주지 않으며, `unit`을 통해 해석되는 숫자 입력에만 적용됩니다.

    **exact : bool, default True**
      format을 사용하는 방식을 제어합니다.

      - `True`이면 format과 정확히 일치해야 합니다.
      - `False`이면 대상 문자열의 어느 위치에서든 format과 일치하는 것을 허용합니다.

      `format='ISO8601'`이나 `format='mixed'`와 함께 사용할 수 없습니다.

    **unit : str, default ‘ns’**
      숫자 arg의 단위입니다(Y, M, W, D, h, m, s, ms, us, ns, ps, fs, as). arg가 숫자(int 또는 float)일 때 `origin`을 기준으로 해석되는 입력 값의 단위를 지정합니다. 예를 들어 `unit='ms'`와 `origin='unix'`를 사용하면 입력 값은 유닉스 에포크(1970-01-01)로부터의 밀리초 오프셋으로 취급됩니다.

      이는 datetime류 입력을 지정한 단위로 자르거나 반올림하지 않습니다. 결과의 해상도를 변경하려면 [`Series.dt.as_unit()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.as_unit.html#pandas.Series.dt.as_unit "(pandasref에서)")을 사용하세요. datetime 값을 자르려면 [`Series.dt.floor()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.floor.html#pandas.Series.dt.floor "(pandasref에서)")나 [`Series.dt.normalize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.normalize.html#pandas.Series.dt.normalize "(pandasref에서)")를 사용하세요.

      숫자 입력에만 적용되며, datetime류 입력이거나 `format`을 지정한 경우에는 효과가 없습니다.

    **origin : scalar, default ‘unix’**
      기준 날짜를 정의합니다. 숫자 값은 이 기준 날짜로부터의 (`unit`으로 정의된) 단위 수로 구문 분석됩니다.

      - `'unix'`(또는 POSIX) 시간이면 원점이 1970-01-01로 설정됩니다.
      - `'julian'`이면 단위는 `'D'`여야 하며, 원점은 율리우스력의 시작으로 설정됩니다. 율리우스일 번호 `0`은 기원전 4713년 1월 1일 정오에 시작하는 날에 할당됩니다.
      - Timestamp로 변환할 수 있으면(Timestamp, dt.datetime, np.datetime64 또는 날짜 문자열) 원점은 origin이 나타내는 Timestamp로 설정됩니다.
      - float이나 정수이면 원점은 1970-01-01을 기준으로 한 차이(`unit` 인수로 정해지는 단위)입니다.

      참고

      이 매개변수는 `unit`과 함께 사용하는 숫자 입력에만 영향을 줍니다. `format`을 통한 문자열 구문 분석에는 영향을 주지 않습니다. 문자열을 구문 분석할 때 기본값을 처리하는 방식은 `format` 매개변수를 참고하세요.

    **cache : bool, default True**
      `True`이면 변환된 고유한 날짜의 캐시를 사용하여 datetime 변환을 적용합니다. 중복된 날짜 문자열, 특히 시간대 오프셋이 있는 문자열을 구문 분석할 때 속도가 크게 향상될 수 있습니다. 캐시는 값이 50개 이상일 때만 사용됩니다. 범위를 벗어난 값이 있으면 캐시를 사용할 수 없게 되고 구문 분석이 느려질 수 있습니다.

  **반환값:**
    **datetime**
      구문 분석에 성공한 경우의 결과입니다. 반환 타입은 입력에 따라 달라집니다(괄호 안의 타입은 시간대 구문 분석에 실패했거나 타임스탬프가 범위를 벗어난 경우의 대체 타입입니다).

      - scalar: [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp") (or [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)"))
      - array-like: [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)") (or [`Series`](pandas.Series.md#pandas.Series "pandas.Series") with
        [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype containing [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)"))
      - Series: [`Series`](pandas.Series.md#pandas.Series "pandas.Series") of `datetime64` dtype (or
        [`Series`](pandas.Series.md#pandas.Series "pandas.Series") of [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype containing
        [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)"))
      - DataFrame: [`Series`](pandas.Series.md#pandas.Series "pandas.Series") of `datetime64` dtype (or
        [`Series`](pandas.Series.md#pandas.Series "pandas.Series") of [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype containing
        [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)"))

  **예외:**
    **ParserError**
      문자열에서 날짜를 구문 분석하는 데 실패한 경우.

    **ValueError**
      다른 datetime 변환 오류가 발생한 경우. 예를 들어 [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")에 ‘year’, ‘month’, day’ 열 중 하나가 없는 경우, 시간 오프셋이 섞여 있는 배열형에서 시간대를 인식하는 [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")이 발견되고 `utc=False`인 경우, 또는 `utc=True`가 아닌데 시간대가 섞여 있는 datetime을 구문 분석하는 경우입니다. 시간대가 섞여 있는 datetime을 구문 분석하려면 `utc=True`를 지정하세요.

  더 보기

  **[`DataFrame.astype`](pandas.DataFrame.astype.md#pandas.DataFrame.astype "pandas.DataFrame.astype")**
    인수를 지정한 dtype으로 변환합니다.

  **[`to_timedelta`](pandas.to_timedelta.md#pandas.to_timedelta "pandas.to_timedelta")**
    인수를 timedelta로 변환합니다.

  **`convert_dtypes`**
    dtype을 변환합니다.

  비고

  많은 입력 타입이 지원되며, 입력 타입에 따라 출력 타입이 달라집니다.

  - **스칼라**는 int, float, str, datetime 객체(표준 라이브러리 [`datetime`](../../../python/library/datetime.md#module-datetime "(in Python v3.15)") 모듈 또는 [`numpy`](https://numpy.org/doc/stable/reference/index.html#module-numpy "(numpyref에서)")의 객체)일 수 있습니다. 가능하면 [`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp")로 변환되고, 그렇지 않으면 [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")으로 변환됩니다. None/NaN/null 스칼라는 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 변환됩니다.
  - **배열형**은 int, float, str, datetime 객체를 포함할 수 있습니다. 가능하면 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")로 변환되고, 그렇지 않으면 [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 담은 [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype의 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")로 변환됩니다. 두 경우 모두 None/NaN/null 항목은 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 변환됩니다.
  - **Series**는 가능하면 `datetime64` dtype의 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")로 변환되고, 그렇지 않으면 [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)")을 담은 [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype의 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")로 변환됩니다. 두 경우 모두 None/NaN/null 항목은 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 변환됩니다.
  - **DataFrame/딕셔너리형**은 `datetime64` dtype의 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")로 변환됩니다. 각 행마다 데이터프레임의 여러 열을 조합하여 datetime을 만듭니다. 열 키는 [‘year’, ‘month’, ‘day’, ‘minute’, ‘second’, ‘ms’, ‘us’, ‘ns’])와 같은 일반적인 약어이거나 그 복수형일 수 있습니다.

  적절한 pandas 지정 타입([`Timestamp`](pandas.Timestamp.md#pandas.Timestamp "pandas.Timestamp"), [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)") 또는 `datetime64` dtype의 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")) 대신 [`datetime.datetime`](../../../python/library/datetime.md#datetime.datetime "(in Python v3.15)") 객체가 (경우에 따라 [`object`](../../../python/builtins/functions.md#object "(in Python v3.15)") dtype의 [`Index`](pandas.Index.md#pandas.Index "pandas.Index")나 [`Series`](pandas.Series.md#pandas.Series "pandas.Series") 안에 담겨) 반환되는 원인은 다음과 같습니다.

  - 입력 요소 중 하나라도 [`Timestamp.min`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.min.html)보다 이전이거나 [`Timestamp.max`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.max.html)보다 이후인 경우. [타임스탬프 제한](https://pandas.pydata.org/pandas-docs/stable/user_guide/timeseries.html#timeseries-timestamp-limits)을 참고하세요.
  - `utc=False`(기본값)이고, 입력이 시간대를 인식하는 datetime과 인식하지 않는 datetime이 섞여 있거나 시간 오프셋이 섞인 시간대 인식 datetime을 담은 배열형 또는 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")인 경우. 이는 시간대에 일광 절약 시간 정책이 있는 (꽤 흔한) 상황에서 발생한다는 점에 유의하세요. 그런 경우에는 `utc=True`를 사용하는 것이 좋을 수 있습니다.

  예제

  **다양한 입력 형식 처리**

  [`DataFrame`](pandas.DataFrame.md#pandas.DataFrame "pandas.DataFrame")의 여러 열을 조합하여 datetime을 만듭니다. 키는 [‘year’, ‘month’, ‘day’, ‘minute’, ‘second’, ‘ms’, ‘us’, ‘ns’])와 같은 일반적인 약어이거나 그 복수형일 수 있습니다.

  ```python
  >>> df = pd.DataFrame({"year": [2015, 2016], "month": [2, 3], "day": [4, 5]})
  >>> pd.to_datetime(df)
  0   2015-02-04
  1   2016-03-05
  dtype: datetime64[us]
  ```

  유닉스 에포크 시간 사용하기

  ```python
  >>> pd.to_datetime(1490195805, unit="s")
  Timestamp('2017-03-22 15:16:45')
  >>> pd.to_datetime(1490195805433502912, unit="ns")
  Timestamp('2017-03-22 15:16:45.433502912')
  ```

  경고

  float 인수의 경우 정밀도 반올림이 발생할 수 있습니다. 예기치 않은 동작을 방지하려면 고정 너비의 정확한 타입을 사용하세요.

  유닉스 에포크가 아닌 원점 사용하기

  ```python
  >>> pd.to_datetime([1, 2, 3], unit="D", origin=pd.Timestamp("1960-01-01"))
  DatetimeIndex(['1960-01-02', '1960-01-03', '1960-01-04'],
                dtype='datetime64[us]', freq=None)
  ```

  **strptime 동작과의 차이점**

  `"%f"`는 나노초까지 모두 구문 분석합니다.

  ```python
  >>> pd.to_datetime("2018-10-26 12:00:00.0000000011", format="%Y-%m-%d %H:%M:%S.%f")
  Timestamp('2018-10-26 12:00:00.000000001')
  ```

  **변환할 수 없는 날짜/시간**

  `errors='coerce'`를 전달하면 날짜가 아닌 값(또는 구문 분석할 수 없는 날짜)을 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 강제할 뿐 아니라, 범위를 벗어난 날짜도 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html)로 강제합니다.

  ```python
  >>> pd.to_datetime("invalid for Ymd", format="%Y%m%d", errors="coerce")
  NaT
  ```

  **시간대와 시간 오프셋**

  기본 동작(`utc=False`)은 다음과 같습니다.

  - 시간대를 인식하지 않는 입력은 시간대를 인식하지 않는 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")로 변환됩니다.

  ```python
  >>> pd.to_datetime(["2018-10-26 12:00:00", "2018-10-26 13:00:15"])
  DatetimeIndex(['2018-10-26 12:00:00', '2018-10-26 13:00:15'],
                dtype='datetime64[us]', freq=None)
  ```

  - *시간 오프셋이 일정한*, 시간대를 인식하는 입력은 시간대를 인식하는 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")로 변환됩니다.

  ```python
  >>> pd.to_datetime(["2018-10-26 12:00 -0500", "2018-10-26 13:00 -0500"])
  DatetimeIndex(['2018-10-26 12:00:00-05:00', '2018-10-26 13:00:00-05:00'],
                dtype='datetime64[us, UTC-05:00]', freq=None)
  ```

  - 하지만 *시간 오프셋이 섞여 있는*, 시간대를 인식하는 입력(예: Europe/Paris처럼 일광 절약 시간이 있는 시간대에서 나온 입력)은 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")로 **변환되지 않습니다**. 시간대가 섞여 있는 datetime을 구문 분석하면 `utc=True`가 아닌 한 ValueError가 발생합니다.

  ```python
  >>> pd.to_datetime(
  ...     ["2020-10-25 02:00 +0200", "2020-10-25 04:00 +0100"]
  ... )
  ValueError: Mixed timezones detected. Pass utc=True in to_datetime
  or tz='UTC' in DatetimeIndex to convert to a common timezone.
  ```

  - 오프셋이 섞여 있고 `object` dtype인 [`Series`](pandas.Series.md#pandas.Series "pandas.Series")를 만들려면 [`Series.apply()`](pandas.Series.apply.md#pandas.Series.apply "pandas.Series.apply")와 `datetime.datetime.strptime()`을 사용하세요.

  ```python
  >>> import datetime as dt
  >>> ser = pd.Series(["2020-10-25 02:00 +0200", "2020-10-25 04:00 +0100"])
  >>> ser.apply(lambda x: dt.datetime.strptime(x, "%Y-%m-%d %H:%M %z"))
  0    2020-10-25 02:00:00+02:00
  1    2020-10-25 04:00:00+01:00
  dtype: object
  ```

  - 시간대를 인식하는 입력과 인식하지 않는 입력이 섞여 있는 경우에도 `utc=True`가 아닌 한 ValueError가 발생합니다.

  ```python
  >>> from datetime import datetime
  >>> pd.to_datetime(
  ...     ["2020-01-01 01:00:00-01:00", datetime(2020, 1, 1, 3, 0)]
  ... )
  ValueError: Mixed timezones detected. Pass utc=True in to_datetime
  or tz='UTC' in DatetimeIndex to convert to a common timezone.
  ```

  `utc=True`로 설정하면 위의 문제가 대부분 해결됩니다.

  - 시간대를 인식하지 않는 입력은 UTC로 *현지화*됩니다.

  ```python
  >>> pd.to_datetime(["2018-10-26 12:00", "2018-10-26 13:00"], utc=True)
  DatetimeIndex(['2018-10-26 12:00:00+00:00', '2018-10-26 13:00:00+00:00'],
                dtype='datetime64[us, UTC]', freq=None)
  ```

  - 시간대를 인식하는 입력은 UTC로 *변환*됩니다(출력은 정확히 같은 datetime을 나타내지만 UTC 시간 오프셋 +00:00을 기준으로 표시됩니다).

  ```python
  >>> pd.to_datetime(["2018-10-26 12:00 -0530", "2018-10-26 12:00 -0500"], utc=True)
  DatetimeIndex(['2018-10-26 17:30:00+00:00', '2018-10-26 17:00:00+00:00'],
                dtype='datetime64[us, UTC]', freq=None)
  ```

  - 입력에는 문자열과 datetime이 모두 포함될 수 있으며, 이때도 위의 규칙이 그대로 적용됩니다.

  ```python
  >>> pd.to_datetime(["2018-10-26 12:00", datetime(2020, 1, 1, 18)], utc=True)
  DatetimeIndex(['2018-10-26 12:00:00+00:00', '2020-01-01 18:00:00+00:00'],
                dtype='datetime64[us, UTC]', freq=None)
  ```
