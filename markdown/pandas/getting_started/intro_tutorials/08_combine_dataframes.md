<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/08_combine_dataframes.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

```ipython
In [1]: import pandas as pd
```

이 튜토리얼에서 사용하는 데이터:

- 대기질 질산염 데이터

  이 튜토리얼에서는 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 내려받은 \(NO_2\) 관련 대기질 데이터를 사용합니다.

  `air_quality_no2_long.csv` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(NO_2\) 값을 제공합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_no2_long.csv)

  ```ipython
  In [2]: air_quality_no2 = pd.read_csv("data/air_quality_no2_long.csv",
     ...:                               parse_dates=True)
     ...: 

  In [3]: air_quality_no2 = air_quality_no2[["date.utc", "location",
     ...:                                    "parameter", "value"]]
     ...: 

  In [4]: air_quality_no2.head()
  Out[4]: 
                      date.utc location parameter  value
  0  2019-06-21 00:00:00+00:00  FR04014       no2   20.0
  1  2019-06-20 23:00:00+00:00  FR04014       no2   21.8
  2  2019-06-20 22:00:00+00:00  FR04014       no2   26.5
  3  2019-06-20 21:00:00+00:00  FR04014       no2   24.9
  4  2019-06-20 20:00:00+00:00  FR04014       no2   21.4
  ```
- 대기질 미세먼지 데이터

  이 튜토리얼에서는 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 내려받은 2.5마이크로미터 미만의 미세먼지 관련 대기질 데이터를 사용합니다.

  `air_quality_pm25_long.csv` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(PM_{25}\) 값을 제공합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_pm25_long.csv)

  ```ipython
  In [5]: air_quality_pm25 = pd.read_csv("data/air_quality_pm25_long.csv",
     ...:                                parse_dates=True)
     ...: 

  In [6]: air_quality_pm25 = air_quality_pm25[["date.utc", "location",
     ...:                                      "parameter", "value"]]
     ...: 

  In [7]: air_quality_pm25.head()
  Out[7]: 
                      date.utc location parameter  value
  0  2019-06-18 06:00:00+00:00  BETR801      pm25   18.0
  1  2019-06-17 08:00:00+00:00  BETR801      pm25    6.5
  2  2019-06-17 07:00:00+00:00  BETR801      pm25   18.5
  3  2019-06-17 06:00:00+00:00  BETR801      pm25   16.0
  4  2019-06-17 05:00:00+00:00  BETR801      pm25    7.5
  ```

# 여러 테이블의 데이터를 어떻게 결합하나요?

## 객체 이어 붙이기

![../../../../../pandas/_images/08_concat_row.svg](../../../../pandas/_images/08_concat_row.svg)

- 구조가 비슷한 두 테이블인 \(NO_2\)와 \(PM_{25}\) 측정값을 하나의 테이블로 결합하고 싶습니다.

  ```ipython
  In [8]: air_quality = pd.concat([air_quality_pm25, air_quality_no2], axis=0)

  In [9]: air_quality.head()
  Out[9]: 
                      date.utc location parameter  value
  0  2019-06-18 06:00:00+00:00  BETR801      pm25   18.0
  1  2019-06-17 08:00:00+00:00  BETR801      pm25    6.5
  2  2019-06-17 07:00:00+00:00  BETR801      pm25   18.5
  3  2019-06-17 06:00:00+00:00  BETR801      pm25   16.0
  4  2019-06-17 05:00:00+00:00  BETR801      pm25    7.5
  ```

  [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)") 함수는 축 중 하나를 따라(행 방향 또는 열 방향으로) 여러 테이블을 이어 붙이는 연산을 수행합니다.

기본적으로 이어 붙이기는 축 0을 따라 이루어지므로, 결과 테이블은 입력 테이블의 행을 결합합니다. 원래 테이블과 이어 붙인 테이블의 형상을 확인해 연산을 검증해 봅시다.

```ipython
In [10]: print('Shape of the ``air_quality_pm25`` table: ', air_quality_pm25.shape)
Shape of the ``air_quality_pm25`` table:  (1110, 4)

In [11]: print('Shape of the ``air_quality_no2`` table: ', air_quality_no2.shape)
Shape of the ``air_quality_no2`` table:  (2068, 4)

In [12]: print('Shape of the resulting ``air_quality`` table: ', air_quality.shape)
Shape of the resulting ``air_quality`` table:  (3178, 4)
```

따라서 결과 테이블의 행은 3178 = 1110 + 2068개입니다.

참고

**axis** 인수는 **축을 따라** 적용할 수 있는 여러 pandas 메서드에 등장합니다. `DataFrame`에는 대응하는 두 축이 있습니다. 첫 번째는 행을 가로질러 수직으로 아래로 향하고(축 0), 두 번째는 열을 가로질러 수평으로 향합니다(축 1). 이어 붙이기나 요약 통계 같은 대부분의 연산은 기본적으로 행을 가로지르지만(축 0), 열을 가로질러 적용할 수도 있습니다.

날짜 시간 정보로 테이블을 정렬해도 두 테이블이 결합된 것을 볼 수 있으며, `parameter` 열이 테이블의 출처를 나타냅니다(`air_quality_no2` 테이블에서 온 `no2` 또는 `air_quality_pm25` 테이블에서 온 `pm25`).

```ipython
In [13]: air_quality = air_quality.sort_values("date.utc")

In [14]: air_quality.head()
Out[14]: 
                       date.utc            location parameter  value
100   2019-05-07 01:00:00+00:00             BETR801      pm25   12.5
1109  2019-05-07 01:00:00+00:00  London Westminster      pm25    8.0
1003  2019-05-07 01:00:00+00:00             FR04014       no2   25.0
1098  2019-05-07 01:00:00+00:00             BETR801       no2   50.5
2067  2019-05-07 01:00:00+00:00  London Westminster       no2   23.0
```

이 예제에서는 데이터가 제공하는 `parameter` 열 덕분에 원래의 각 테이블을 식별할 수 있습니다. 항상 그런 것은 아닙니다. `concat` 함수는 추가적인 (계층적) 행 인덱스를 더하는 `keys` 인수로 편리한 해결책을 제공합니다. 예를 들면 다음과 같습니다.

```ipython
In [15]: air_quality_ = pd.concat([air_quality_pm25, air_quality_no2], keys=["PM25", "NO2"])

In [16]: air_quality_.head()
Out[16]: 
                         date.utc location parameter  value
PM25 0  2019-06-18 06:00:00+00:00  BETR801      pm25   18.0
     1  2019-06-17 08:00:00+00:00  BETR801      pm25    6.5
     2  2019-06-17 07:00:00+00:00  BETR801      pm25   18.5
     3  2019-06-17 06:00:00+00:00  BETR801      pm25   16.0
     4  2019-06-17 05:00:00+00:00  BETR801      pm25    7.5
```

참고

이 튜토리얼들에서는 여러 행/열 인덱스가 동시에 존재할 수 있다는 것을 언급하지 않았습니다. *계층적 인덱싱(hierarchical indexing)* 또는 *MultiIndex*는 고차원 데이터를 분석하기 위한 고급의 강력한 pandas 기능입니다.

다중 인덱싱은 이 pandas 소개의 범위를 벗어납니다. 지금은 `reset_index` 함수를 사용해 인덱스의 어떤 레벨이든 열로 변환할 수 있다는 것만 기억하세요. 예: `air_quality.reset_index(level=0)`

사용자 안내서로 이동

다중 인덱싱의 세계로 뛰어들고 싶다면 사용자 안내서의 [고급 인덱싱](../../user_guide/advanced.md#advanced) 절을 보세요.

사용자 안내서로 이동

테이블 이어 붙이기(행 방향과 열 방향)의 더 많은 옵션과, `concat`을 사용해 다른 축의 인덱스에 대한 논리(합집합 또는 교집합)를 정의하는 방법은 [객체 이어 붙이기](../../user_guide/merging.md#merging-concat) 절에 있습니다.

## 공통 식별자로 테이블 조인하기

![../../../../../pandas/_images/08_merge_left.svg](../../../../pandas/_images/08_merge_left.svg)

- 측정소 메타데이터 테이블이 제공하는 측정소 좌표를 측정값 테이블의 해당 행에 추가합니다.

  경고

  대기질 측정소의 좌표는 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지로 내려받은 데이터 파일 `air_quality_stations.csv`에 저장되어 있습니다.

  ```ipython
  In [17]: stations_coord = pd.read_csv("data/air_quality_stations.csv")

  In [18]: stations_coord.head()
  Out[18]: 
    location  coordinates.latitude  coordinates.longitude
  0  BELAL01              51.23619                4.38522
  1  BELHB23              51.17030                4.34100
  2  BELLD01              51.10998                5.00486
  3  BELLD02              51.12038                5.02155
  4  BELR833              51.32766                4.36226
  ```

  참고

  이 예제에 사용된 측정소(FR04014, BETR801, London Westminster)는 메타데이터 테이블에 나열된 항목 중 세 개일 뿐입니다. 이 세 측정소의 좌표만 측정값 테이블에, 각각 `air_quality` 테이블의 해당 행에 추가하려고 합니다.

  ```ipython
  In [19]: air_quality.head()
  Out[19]: 
                         date.utc            location parameter  value
  100   2019-05-07 01:00:00+00:00             BETR801      pm25   12.5
  1109  2019-05-07 01:00:00+00:00  London Westminster      pm25    8.0
  1003  2019-05-07 01:00:00+00:00             FR04014       no2   25.0
  1098  2019-05-07 01:00:00+00:00             BETR801       no2   50.5
  2067  2019-05-07 01:00:00+00:00  London Westminster       no2   23.0
  ```

  ```ipython
  In [20]: air_quality = pd.merge(air_quality, stations_coord, how="left", on="location")

  In [21]: air_quality.head()
  Out[21]: 
                      date.utc  ...  coordinates.longitude
  0  2019-05-07 01:00:00+00:00  ...                4.43182
  1  2019-05-07 01:00:00+00:00  ...               -0.13193
  2  2019-05-07 01:00:00+00:00  ...                2.39390
  3  2019-05-07 01:00:00+00:00  ...                2.39390
  4  2019-05-07 01:00:00+00:00  ...                4.43182

  [5 rows x 6 columns]
  ```

  [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)") 함수를 사용하면 `air_quality` 테이블의 각 행에 `air_quality_stations_coord` 테이블의 해당 좌표가 추가됩니다. 두 테이블에는 공통으로 `location` 열이 있으며, 이를 키로 사용해 정보를 결합합니다. `left` 조인을 선택하면 `air_quality`(왼쪽) 테이블에 있는 위치, 즉 FR04014, BETR801, London Westminster만 결과 테이블에 들어갑니다. `merge` 함수는 데이터베이스 방식의 연산과 비슷한 여러 조인 옵션을 지원합니다.

- 매개변수 메타데이터 테이블이 제공하는 측정 항목의 전체 설명과 이름을 측정값 테이블에 추가합니다.

  경고

  대기질 측정 항목의 메타데이터는 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지로 내려받은 데이터 파일 `air_quality_parameters.csv`에 저장되어 있습니다.

  ```ipython
  In [22]: air_quality_parameters = pd.read_csv("data/air_quality_parameters.csv")

  In [23]: air_quality_parameters.head()
  Out[23]: 
       id                                        description  name
  0    bc                                       Black Carbon    BC
  1    co                                    Carbon Monoxide    CO
  2   no2                                   Nitrogen Dioxide   NO2
  3    o3                                              Ozone    O3
  4  pm10  Particulate matter less than 10 micrometers in...  PM10
  ```

  ```ipython
  In [24]: air_quality = pd.merge(air_quality, air_quality_parameters,
     ....:                        how='left', left_on='parameter', right_on='id')
     ....: 

  In [25]: air_quality.head()
  Out[25]: 
                      date.utc  ...   name
  0  2019-05-07 01:00:00+00:00  ...  PM2.5
  1  2019-05-07 01:00:00+00:00  ...  PM2.5
  2  2019-05-07 01:00:00+00:00  ...    NO2
  3  2019-05-07 01:00:00+00:00  ...    NO2
  4  2019-05-07 01:00:00+00:00  ...    NO2

  [5 rows x 9 columns]
  ```

  앞의 예제와 달리 공통된 열 이름이 없습니다. 그러나 `air_quality` 테이블의 `parameter` 열과 `air_quality_parameters` 테이블의 `id` 열은 모두 측정된 변수를 공통 형식으로 제공합니다. 여기서는 두 테이블을 연결하기 위해 (단순히 `on` 대신) `left_on`과 `right_on` 인수를 사용합니다.

사용자 안내서로 이동

pandas는 내부 조인, 외부 조인, 오른쪽 조인도 지원합니다. 테이블의 조인/병합에 관한 자세한 정보는 사용자 안내서의 [데이터베이스 방식의 테이블 병합](../../user_guide/merging.md#merging-join) 절에 있습니다. 또는 [SQL과의 비교](../comparison/comparison_with_sql.md#compare-with-sql-join) 페이지를 살펴보세요.

#### 기억하기

- `concat` 함수를 사용해 여러 테이블을 열 방향 또는 행 방향으로 이어 붙일 수 있습니다.
- 데이터베이스와 비슷한 테이블 병합/조인에는 `merge` 함수를 사용합니다.

사용자 안내서로 이동

[데이터 테이블을 결합하는 여러 기능](../../user_guide/merging.md#merging)의 전체 설명은 사용자 안내서를 참고하세요.
