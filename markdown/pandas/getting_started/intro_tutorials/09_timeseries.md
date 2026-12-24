<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/09_timeseries.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

```ipython
In [1]: import pandas as pd

In [2]: import matplotlib.pyplot as plt
```

이 튜토리얼에서 사용하는 데이터:

- 대기질 데이터

  이 튜토리얼에서는 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 내려받은, \(NO_2\)와 2.5마이크로미터 미만의 미세먼지에 관한 대기질 데이터를 사용합니다. `air_quality_no2_long.csv"` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(NO_2\) 값을 제공합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_no2_long.csv)

  ```ipython
  In [3]: air_quality = pd.read_csv("data/air_quality_no2_long.csv")

  In [4]: air_quality = air_quality.rename(columns={"date.utc": "datetime"})

  In [5]: air_quality.head()
  Out[5]: 
      city country                   datetime location parameter  value   unit
  0  Paris      FR  2019-06-21 00:00:00+00:00  FR04014       no2   20.0  µg/m³
  1  Paris      FR  2019-06-20 23:00:00+00:00  FR04014       no2   21.8  µg/m³
  2  Paris      FR  2019-06-20 22:00:00+00:00  FR04014       no2   26.5  µg/m³
  3  Paris      FR  2019-06-20 21:00:00+00:00  FR04014       no2   24.9  µg/m³
  4  Paris      FR  2019-06-20 20:00:00+00:00  FR04014       no2   21.4  µg/m³
  ```

  ```ipython
  In [6]: air_quality.city.unique()
  Out[6]: 
  <ArrowStringArray>
  ['Paris', 'Antwerpen', 'London']
  Length: 3, dtype: str
  ```

# 시계열 데이터를 어떻게 쉽게 다루나요?

## pandas의 datetime 프로퍼티 사용하기

- `datetime` 열의 날짜를 일반 텍스트 대신 datetime 객체로 다루고 싶습니다

  ```ipython
  In [7]: air_quality["datetime"] = pd.to_datetime(air_quality["datetime"])

  In [8]: air_quality["datetime"]
  Out[8]: 
  0      2019-06-21 00:00:00+00:00
  1      2019-06-20 23:00:00+00:00
  2      2019-06-20 22:00:00+00:00
  3      2019-06-20 21:00:00+00:00
  4      2019-06-20 20:00:00+00:00
                    ...           
  2063   2019-05-07 06:00:00+00:00
  2064   2019-05-07 04:00:00+00:00
  2065   2019-05-07 03:00:00+00:00
  2066   2019-05-07 02:00:00+00:00
  2067   2019-05-07 01:00:00+00:00
  Name: datetime, Length: 2068, dtype: datetime64[us, UTC]
  ```

  처음에 `datetime`의 값은 문자열이며 datetime 연산(예: 연도나 요일 추출)을 제공하지 않습니다. `to_datetime` 함수를 적용하면 pandas가 문자열을 해석해 datetime(즉 `datetime64[us, UTC]`) 객체로 변환합니다. 표준 라이브러리의 `datetime.datetime`과 비슷한 이러한 datetime 객체를 pandas에서는 [`pandas.Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")라고 합니다.

참고

많은 데이터셋이 열 중 하나에 날짜 시간 정보를 담고 있으므로, [`pandas.read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")와 [`pandas.read_json()`](https://pandas.pydata.org/docs/reference/api/pandas.read_json.html#pandas.read_json "(pandasref에서)") 같은 pandas 입력 함수는 Timestamp로 읽을 열의 리스트를 `parse_dates` 매개변수로 받아 데이터를 읽을 때 날짜로 변환할 수 있습니다.

```python
pd.read_csv("../data/air_quality_no2_long.csv", parse_dates=["datetime"])
```

이러한 [`pandas.Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") 객체는 왜 유용할까요? 몇 가지 예시로 그 부가 가치를 살펴봅시다.

> 지금 다루는 시계열 데이터셋의 시작 날짜와 끝 날짜는 언제인가요?

```ipython
In [9]: air_quality["datetime"].min(), air_quality["datetime"].max()
Out[9]: 
(Timestamp('2019-05-07 01:00:00+0000', tz='UTC'),
 Timestamp('2019-06-21 00:00:00+0000', tz='UTC'))
```

날짜 시간에 [`pandas.Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")를 사용하면 날짜 정보로 계산하고 서로 비교할 수 있습니다. 따라서 이를 사용해 시계열의 길이를 구할 수 있습니다.

```ipython
In [10]: air_quality["datetime"].max() - air_quality["datetime"].min()
Out[10]: Timedelta('44 days 23:00:00')
```

결과는 표준 Python 라이브러리의 `datetime.timedelta`와 비슷하며 시간 간격을 정의하는 [`pandas.Timedelta`](https://pandas.pydata.org/docs/reference/api/pandas.Timedelta.html#pandas.Timedelta "(pandasref에서)") 객체입니다.

사용자 안내서로 이동

pandas가 지원하는 여러 시간 개념은 사용자 안내서의 [시간 관련 개념](../../user_guide/timeseries.md#timeseries-overview) 절에서 설명합니다.

- 측정한 월만 담은 새 열을 `DataFrame`에 추가하고 싶습니다

  ```ipython
  In [11]: air_quality["month"] = air_quality["datetime"].dt.month

  In [12]: air_quality.head()
  Out[12]: 
      city country                  datetime  ...  value   unit  month
  0  Paris      FR 2019-06-21 00:00:00+00:00  ...   20.0  µg/m³      6
  1  Paris      FR 2019-06-20 23:00:00+00:00  ...   21.8  µg/m³      6
  2  Paris      FR 2019-06-20 22:00:00+00:00  ...   26.5  µg/m³      6
  3  Paris      FR 2019-06-20 21:00:00+00:00  ...   24.9  µg/m³      6
  4  Paris      FR 2019-06-20 20:00:00+00:00  ...   21.4  µg/m³      6

  [5 rows x 8 columns]
  ```

  날짜에 `Timestamp` 객체를 사용하면 pandas가 시간과 관련된 많은 프로퍼티를 제공합니다. 예를 들어 `month`뿐 아니라 `year`, `quarter` 등도 있습니다. 이 모든 프로퍼티는 `dt` 접근자(accessor)로 접근할 수 있습니다.

사용자 안내서로 이동

기존 날짜 프로퍼티의 개요는 [시간과 날짜 구성 요소 개요 표](../../user_guide/timeseries.md#timeseries-components)에 있습니다. datetime과 비슷한 프로퍼티를 반환하는 `dt` 접근자에 관한 자세한 내용은 [dt 접근자](../../user_guide/basics.md#basics-dt-accessors)를 다루는 절에서 설명합니다.

- 각 측정 위치의 요일별 평균 \(NO_2\) 농도는 얼마인가요?

  ```ipython
  In [13]: air_quality.groupby(
     ....:     [air_quality["datetime"].dt.day_of_week, "location"])["value"].mean()
     ....: 
  Out[13]: 
  datetime  location          
  0         BETR801               27.875000
            FR04014               24.856250
            London Westminster    23.969697
  1         BETR801               22.214286
            FR04014               30.999359
                                    ...    
  5         FR04014               25.266154
            London Westminster    24.977612
  6         BETR801               21.896552
            FR04014               23.274306
            London Westminster    24.859155
  Name: value, Length: 21, dtype: float64
  ```

  [통계 계산 튜토리얼](06_calculate_statistics.md#min-tut-06-stats)에서 `groupby`가 제공하던 분할-적용-결합 패턴을 기억하시나요? 여기서는 주어진 통계(예: 평균 \(NO_2\))를 **각 요일별로** 그리고 **각 측정 위치별로** 계산하려고 합니다. 요일별로 그룹화하기 위해 pandas `Timestamp`의 datetime 프로퍼티인 `day_of_week`(월요일=0, 일요일=6)를 사용하며, 이것도 `dt` 접근자로 접근할 수 있습니다. 위치와 요일 모두로 그룹화하면 이 조합 각각에 대해 평균 계산을 나눌 수 있습니다.

  위험

  이 예제에서는 매우 짧은 시계열을 다루므로 분석이 장기적으로 대표성 있는 결과를 제공하지는 않습니다!

- 모든 측정소를 합쳐 시계열의 하루 동안 전형적인 \(NO_2\) 패턴을 그립니다. 다시 말해 하루의 각 시간대별 평균값은 얼마인가요?

  ```ipython
  In [14]: fig, axs = plt.subplots(figsize=(12, 4))

  In [15]: air_quality.groupby(air_quality["datetime"].dt.hour)["value"].mean().plot(
     ....:     kind='bar', rot=0, ax=axs
     ....: )
     ....: 
  Out[15]: <Axes: xlabel='datetime'>

  In [16]: plt.xlabel("Hour of the day");  # custom x label using Matplotlib

  In [17]: plt.ylabel("$NO_2 (µg/m^3)$");
  ```

  ![../../../../../pandas/_images/09_bar_chart.png.webp](../../../../pandas/_images/09_bar_chart.png.webp)

  앞의 경우와 비슷하게 주어진 통계(예: 평균 \(NO_2\))를 **하루의 각 시간대별로** 계산하려고 하며, 다시 분할-적용-결합 접근법을 사용할 수 있습니다. 이번에는 pandas `Timestamp`의 datetime 프로퍼티인 `hour`를 사용하며, 이것도 `dt` 접근자로 접근할 수 있습니다.

## 인덱스로 사용하는 datetime

[재구성 튜토리얼](07_reshape_table_layout.md#min-tut-07-reshape)에서 각 측정 위치를 별도의 열로 만들도록 데이터 테이블을 재구성하는 [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")을 소개했습니다.

```ipython
In [18]: no_2 = air_quality.pivot(index="datetime", columns="location", values="value")

In [19]: no_2.head()
Out[19]: 
location                   BETR801  FR04014  London Westminster
datetime                                                       
2019-05-07 01:00:00+00:00     50.5     25.0                23.0
2019-05-07 02:00:00+00:00     45.0     27.7                19.0
2019-05-07 03:00:00+00:00      NaN     50.4                19.0
2019-05-07 04:00:00+00:00      NaN     61.9                16.0
2019-05-07 05:00:00+00:00      NaN     72.4                 NaN
```

참고

데이터를 피벗하면서 날짜 시간 정보가 테이블의 인덱스가 되었습니다. 일반적으로 열을 인덱스로 설정하는 일은 `set_index` 함수로 할 수 있습니다.

datetime 인덱스(즉 `DatetimeIndex`)를 다루면 강력한 기능을 사용할 수 있습니다. 예를 들어 시계열 프로퍼티를 얻는 데 `dt` 접근자가 필요 없고, 인덱스에서 직접 이 프로퍼티를 사용할 수 있습니다.

```ipython
In [20]: no_2.index.year, no_2.index.day_of_week
Out[20]: 
(Index([2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019,
        ...
        2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019, 2019],
       dtype='int32', name='datetime', length=1033),
 Index([1, 1, 1, 1, 1, 1, 1, 1, 1, 1,
        ...
        3, 3, 3, 3, 3, 3, 3, 3, 3, 4],
       dtype='int32', name='datetime', length=1033))
```

그 밖의 장점으로는 편리한 기간 부분 선택과 플롯에서의 시간 눈금 조정이 있습니다. 우리 데이터에 적용해 봅시다.

- 5월 20일부터 5월 21일 끝까지 여러 측정소의 \(NO_2\) 값을 그리는 플롯을 만듭니다.

  ```ipython
  In [21]: no_2["2019-05-20":"2019-05-21"].plot();
  ```

  ![../../../../../pandas/_images/09_time_section.png.webp](../../../../pandas/_images/09_time_section.png.webp)

  **datetime으로 파싱되는 문자열**을 제공하면 `DatetimeIndex`에서 데이터의 특정 부분을 선택할 수 있습니다.

사용자 안내서로 이동

`DatetimeIndex`와 문자열을 사용한 슬라이싱에 관한 자세한 정보는 [시계열 인덱싱](../../user_guide/timeseries.md#timeseries-datetimeindex) 절에 있습니다.

## 시계열을 다른 빈도로 리샘플링하기

- 현재의 시간별 시계열 값을 각 측정소의 월별 최댓값으로 집계합니다.

  ```ipython
  In [22]: monthly_max = no_2.resample("MS").max()

  In [23]: monthly_max
  Out[23]: 
  location                   BETR801  FR04014  London Westminster
  datetime                                                       
  2019-05-01 00:00:00+00:00     74.5     97.0                97.0
  2019-06-01 00:00:00+00:00     52.5     84.7                52.0
  ```

  datetime 인덱스가 있는 시계열 데이터에서 매우 강력한 방법은 시계열을 다른 빈도로 [`resample()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.resample.html#pandas.Series.resample "(pandasref에서)")하는 기능입니다(예: 초 단위 데이터를 5분 단위 데이터로 변환).

[`resample()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.resample.html#pandas.Series.resample "(pandasref에서)") 메서드는 groupby 연산과 비슷합니다.

- 목표 빈도를 정의하는 문자열(예: `M`, `5H` 등)을 사용해 시간 기반 그룹화를 제공합니다
- `mean`, `max` 같은 집계 함수가 필요합니다

사용자 안내서로 이동

시계열 빈도를 정의하는 데 사용되는 별칭의 개요는 [오프셋 별칭 개요 표](../../user_guide/timeseries.md#timeseries-offset-aliases)에 있습니다.

빈도가 정의되어 있으면 `freq` 어트리뷰트가 시계열의 빈도를 제공합니다.

```ipython
In [24]: monthly_max.index.freq
Out[24]: <MonthBegin>
```

- 각 측정소의 일별 평균 \(NO_2\) 값을 플롯으로 만듭니다.

  ```ipython
  In [25]: no_2.resample("D").mean().plot(style="-o", figsize=(10, 5));
  ```

  ![../../../../../pandas/_images/09_resample_mean.png.webp](../../../../pandas/_images/09_resample_mean.png.webp)

사용자 안내서로 이동

시계열 `resampling`의 강력한 기능에 관한 자세한 내용은 사용자 안내서의 [리샘플링](../../user_guide/timeseries.md#timeseries-resampling) 절에 있습니다.

#### 기억하기

- 유효한 날짜 문자열은 `to_datetime` 함수를 사용하거나 읽기 함수의 일부로 datetime 객체로 변환할 수 있습니다.
- pandas의 datetime 객체는 `dt` 접근자를 사용한 계산, 논리 연산, 편리한 날짜 관련 프로퍼티를 지원합니다.
- `DatetimeIndex`는 이러한 날짜 관련 프로퍼티를 담고 있으며 편리한 슬라이싱을 지원합니다.
- `Resample`은 시계열의 빈도를 바꾸는 강력한 메서드입니다.

사용자 안내서로 이동

시계열에 관한 전체 개요는 [시계열과 날짜 기능](../../user_guide/timeseries.md#timeseries) 페이지에 있습니다.
