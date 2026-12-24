<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/07_reshape_table_layout.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

```ipython
In [1]: import pandas as pd
```

이 튜토리얼에서 사용하는 데이터:

- 타이타닉 데이터

  이 튜토리얼은 CSV로 저장된 타이타닉 데이터셋을 사용합니다. 데이터는 다음 열로 이루어져 있습니다.

  - PassengerId: 각 승객의 ID.
  - Survived: 승객의 생존 여부. `0`은 아니요, `1`은 예입니다.
  - Pclass: 3가지 티켓 등급 중 하나. 등급 `1`, 등급 `2`, 등급 `3`이 있습니다.
  - Name: 승객의 이름.
  - Sex: 승객의 성별.
  - Age: 승객의 나이(세).
  - SibSp: 함께 탑승한 형제자매 또는 배우자의 수.
  - Parch: 함께 탑승한 부모 또는 자녀의 수.
  - Ticket: 승객의 티켓 번호.
  - Fare: 요금.
  - Cabin: 승객의 객실 번호.
  - Embarked: 승선한 항구.[원시 데이터로 이동](https://github.com/pandas-dev/pandas/raw/main/doc/data/titanic.csv)

  ```ipython
  In [2]: titanic = pd.read_csv("data/titanic.csv")

  In [3]: titanic.head()
  Out[3]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  0            1         0       3  ...   7.2500   NaN        S
  1            2         1       1  ...  71.2833   C85        C
  2            3         1       3  ...   7.9250   NaN        S
  3            4         1       1  ...  53.1000  C123        S
  4            5         0       3  ...   8.0500   NaN        S

  [5 rows x 12 columns]
  ```
- 대기질 데이터

  이 튜토리얼은 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 얻은, \(NO_2\)와 2.5마이크로미터 미만의 미세먼지(particulate matter)에 관한 대기질 데이터를 사용합니다. `air_quality_long.csv` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(NO_2\)와 \(PM_{25}\) 값을 제공합니다.

  대기질 데이터셋에는 다음 열이 있습니다.

  - city: 센서가 사용된 도시. 파리, 안트베르펜, 런던 중 하나
  - country: 센서가 사용된 국가. FR, BE, GB 중 하나
  - location: 센서의 id. *FR04014*, *BETR801*, *London Westminster* 중 하나
  - parameter: 센서가 측정한 항목. \(NO_2\) 또는 미세먼지
  - value: 측정값
  - unit: 측정 항목의 단위. 이 경우 ‘µg/m³’

  그리고 `DataFrame`의 인덱스는 측정 일시인 `datetime`입니다.

  참고

  대기질 데이터는 각 관측이 별도의 행에 있고 각 변수가 데이터 테이블의 별도 열에 있는, 이른바 *긴 형식(long format)* 데이터 표현으로 제공됩니다. 길고/좁은 형식은 [깔끔한(tidy) 데이터 형식](https://www.jstatsoft.org/article/view/v059i10)이라고도 합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_long.csv)

  ```ipython
  In [4]: air_quality = pd.read_csv(
     ...:     "data/air_quality_long.csv", index_col="date.utc", parse_dates=True
     ...: )
     ...: 

  In [5]: air_quality.head()
  Out[5]: 
                                  city country location parameter  value   unit
  date.utc                                                                     
  2019-06-18 06:00:00+00:00  Antwerpen      BE  BETR801      pm25   18.0  µg/m³
  2019-06-17 08:00:00+00:00  Antwerpen      BE  BETR801      pm25    6.5  µg/m³
  2019-06-17 07:00:00+00:00  Antwerpen      BE  BETR801      pm25   18.5  µg/m³
  2019-06-17 06:00:00+00:00  Antwerpen      BE  BETR801      pm25   16.0  µg/m³
  2019-06-17 05:00:00+00:00  Antwerpen      BE  BETR801      pm25    7.5  µg/m³
  ```

# 테이블의 레이아웃을 어떻게 재구성하나요?

## 테이블의 행 정렬하기

- 타이타닉 데이터를 승객의 나이순으로 정렬하고 싶습니다.

  ```ipython
  In [6]: titanic.sort_values(by="Age").head()
  Out[6]: 
       PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  803          804         1       3  ...   8.5167   NaN        C
  755          756         1       2  ...  14.5000   NaN        S
  469          470         1       3  ...  19.2583   NaN        C
  644          645         1       3  ...  19.2583   NaN        C
  78            79         1       2  ...  29.0000   NaN        S

  [5 rows x 12 columns]
  ```

- 타이타닉 데이터를 객실 등급과 나이의 내림차순으로 정렬하고 싶습니다.

  ```ipython
  In [7]: titanic.sort_values(by=['Pclass', 'Age'], ascending=False).head()
  Out[7]: 
       PassengerId  Survived  Pclass  ...    Fare Cabin Embarked
  851          852         0       3  ...  7.7750   NaN        S
  116          117         0       3  ...  7.7500   NaN        Q
  280          281         0       3  ...  7.7500   NaN        Q
  483          484         1       3  ...  9.5875   NaN        S
  326          327         0       3  ...  6.2375   NaN        S

  [5 rows x 12 columns]
  ```

  [`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)")를 사용하면 정의한 열에 따라 테이블의 행이 정렬됩니다. 인덱스는 행 순서를 따릅니다.

사용자 안내서로 이동

테이블 정렬에 관한 더 자세한 내용은 사용자 안내서의 [데이터 정렬](../../user_guide/basics.md#basics-sorting) 절에 있습니다.

## 긴 형식에서 넓은 형식의 테이블로

대기질 데이터셋의 작은 일부를 사용해 봅시다. \(NO_2\) 데이터에 집중하고 각 위치의 처음 두 측정값만(즉 각 그룹의 head를) 사용합니다. 이 부분 데이터를 `no2_subset`이라고 부르겠습니다.

```ipython
# filter for no2 data only
In [8]: no2 = air_quality[air_quality["parameter"] == "no2"]
```

```ipython
# use 2 measurements (head) for each location (groupby)
In [9]: no2_subset = no2.sort_index().groupby(["location"]).head(2)

In [10]: no2_subset
Out[10]: 
                                city country  ...  value   unit
date.utc                                      ...              
2019-04-09 01:00:00+00:00  Antwerpen      BE  ...   22.5  µg/m³
2019-04-09 01:00:00+00:00      Paris      FR  ...   24.4  µg/m³
2019-04-09 02:00:00+00:00     London      GB  ...   67.0  µg/m³
2019-04-09 02:00:00+00:00  Antwerpen      BE  ...   53.5  µg/m³
2019-04-09 02:00:00+00:00      Paris      FR  ...   27.4  µg/m³
2019-04-09 03:00:00+00:00     London      GB  ...   67.0  µg/m³

[6 rows x 6 columns]
```

![../../../../../pandas/_images/07_pivot.svg](../../../../pandas/_images/07_pivot.svg)

- 세 측정소의 값을 나란히 놓인 별도의 열로 만들고 싶습니다.

  ```ipython
  In [11]: no2_subset.pivot(columns="location", values="value")
  Out[11]: 
  location                   BETR801  FR04014  London Westminster
  date.utc                                                       
  2019-04-09 01:00:00+00:00     22.5     24.4                 NaN
  2019-04-09 02:00:00+00:00     53.5     27.4                67.0
  2019-04-09 03:00:00+00:00      NaN      NaN                67.0
  ```

  [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)") 함수는 순수하게 데이터를 재구성하기만 합니다. 각 인덱스/열 조합마다 단일 값이 필요합니다.

pandas는 여러 열의 플롯을 기본으로 지원하므로([플롯 튜토리얼](04_plotting.md#min-tut-04-plotting) 참고), *긴* 형식에서 *넓은* 형식으로 테이블을 변환하면 서로 다른 시계열을 동시에 그릴 수 있습니다.

```ipython
In [12]: no2.head()
Out[12]: 
                            city country location parameter  value   unit
date.utc                                                                 
2019-06-21 00:00:00+00:00  Paris      FR  FR04014       no2   20.0  µg/m³
2019-06-20 23:00:00+00:00  Paris      FR  FR04014       no2   21.8  µg/m³
2019-06-20 22:00:00+00:00  Paris      FR  FR04014       no2   26.5  µg/m³
2019-06-20 21:00:00+00:00  Paris      FR  FR04014       no2   24.9  µg/m³
2019-06-20 20:00:00+00:00  Paris      FR  FR04014       no2   21.4  µg/m³
```

```ipython
In [13]: no2.pivot(columns="location", values="value").plot()
Out[13]: <Axes: xlabel='date.utc'>
```

![../../../../../pandas/_images/7_reshape_columns.png.webp](../../../../pandas/_images/7_reshape_columns.png.webp)

참고

`index` 매개변수를 정의하지 않으면 기존 인덱스(행 레이블)가 사용됩니다.

사용자 안내서로 이동

[`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)")에 관한 자세한 정보는 사용자 안내서의 [DataFrame 객체 피벗하기](../../user_guide/reshaping.md#reshaping-reshaping) 절을 참고하세요.

## 피벗 테이블

![../../../../../pandas/_images/07_pivot_table.svg](../../../../pandas/_images/07_pivot_table.svg)

- 각 측정소의 \(NO_2\)와 \(PM_{2.5}\) 평균 농도를 표 형태로 보고 싶습니다.

  ```ipython
  In [14]: air_quality.pivot_table(
     ....:     values="value", index="location", columns="parameter", aggfunc="mean"
     ....: )
     ....: 
  Out[14]: 
  parameter                 no2       pm25
  location                                
  BETR801             26.950920  23.169492
  FR04014             29.374284        NaN
  London Westminster  29.740050  13.443568
  ```

  [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)")의 경우 데이터는 재배열되기만 합니다. 여러 값을 집계해야 할 때(이 경우에는 서로 다른 시간 단계의 값)는 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html#pandas.DataFrame.pivot_table "(pandasref에서)")을 사용해 이 값들을 결합하는 방법에 관한 집계 함수(예: 평균)를 제공할 수 있습니다.

피벗 테이블은 스프레드시트 소프트웨어에서 잘 알려진 개념입니다. 각 변수의 행/열 여백(소계)이 필요하다면 `margins` 매개변수를 `True`로 설정하세요.

```ipython
In [15]: air_quality.pivot_table(
   ....:     values="value",
   ....:     index="location",
   ....:     columns="parameter",
   ....:     aggfunc="mean",
   ....:     margins=True,
   ....: )
   ....: 
Out[15]: 
parameter                 no2       pm25        All
location                                           
BETR801             26.950920  23.169492  24.982353
FR04014             29.374284        NaN  29.374284
London Westminster  29.740050  13.443568  21.491708
All                 29.430316  14.386849  24.222743
```

사용자 안내서로 이동

[`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html#pandas.DataFrame.pivot_table "(pandasref에서)")에 관한 자세한 정보는 사용자 안내서의 [피벗 테이블](../../user_guide/reshaping.md#reshaping-pivot) 절을 참고하세요.

참고

짐작하셨겠지만 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html#pandas.DataFrame.pivot_table "(pandasref에서)")은 실제로 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)")와 직접 연결되어 있습니다. `parameter`와 `location` 모두로 그룹화하면 같은 결과를 얻을 수 있습니다.

```python
air_quality.groupby(["parameter", "location"])[["value"]].mean()
```

사용자 안내서로 이동

## 넓은 형식에서 긴 형식으로

앞 절에서 만든 넓은 형식의 테이블에서 다시 시작해, [`reset_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reset_index.html#pandas.DataFrame.reset_index "(pandasref에서)")로 `DataFrame`에 새 인덱스를 추가합니다.

```ipython
In [16]: no2_pivoted = no2.pivot(columns="location", values="value").reset_index()

In [17]: no2_pivoted.head()
Out[17]: 
location                  date.utc  BETR801  FR04014  London Westminster
0        2019-04-09 01:00:00+00:00     22.5     24.4                 NaN
1        2019-04-09 02:00:00+00:00     53.5     27.4                67.0
2        2019-04-09 03:00:00+00:00     54.5     34.2                67.0
3        2019-04-09 04:00:00+00:00     34.5     48.5                41.0
4        2019-04-09 05:00:00+00:00     46.5     59.5                41.0
```

![../../../../../pandas/_images/07_melt.svg](../../../../pandas/_images/07_melt.svg)

- 모든 대기질 \(NO_2\) 측정값을 하나의 열에 모으고 싶습니다(긴 형식).

  ```ipython
  In [18]: no_2 = no2_pivoted.melt(id_vars="date.utc")

  In [19]: no_2.head()
  Out[19]: 
                     date.utc location  value
  0 2019-04-09 01:00:00+00:00  BETR801   22.5
  1 2019-04-09 02:00:00+00:00  BETR801   53.5
  2 2019-04-09 03:00:00+00:00  BETR801   54.5
  3 2019-04-09 04:00:00+00:00  BETR801   34.5
  4 2019-04-09 05:00:00+00:00  BETR801   46.5
  ```

  `DataFrame`에 대한 [`pandas.melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)") 메서드는 데이터 테이블을 넓은 형식에서 긴 형식으로 변환합니다. 열 머리글은 새로 만들어진 열에서 변수 이름이 됩니다.

이 해법은 [`pandas.melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")를 적용하는 짧은 버전입니다. 이 메서드는 `id_vars`에 언급되지 않은 모든 열을 두 개의 열로 *녹여(melt)* 합칩니다. 하나는 열 머리글 이름이 있는 열이고, 다른 하나는 값 자체가 있는 열입니다. 후자의 열 이름은 기본적으로 `value`가 됩니다.

[`pandas.melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")에 전달하는 매개변수를 더 자세히 정의할 수 있습니다.

```ipython
In [20]: no_2 = no2_pivoted.melt(
   ....:     id_vars="date.utc",
   ....:     value_vars=["BETR801", "FR04014", "London Westminster"],
   ....:     value_name="NO_2",
   ....:     var_name="id_location",
   ....: )
   ....: 

In [21]: no_2.head()
Out[21]: 
                   date.utc id_location  NO_2
0 2019-04-09 01:00:00+00:00     BETR801  22.5
1 2019-04-09 02:00:00+00:00     BETR801  53.5
2 2019-04-09 03:00:00+00:00     BETR801  54.5
3 2019-04-09 04:00:00+00:00     BETR801  34.5
4 2019-04-09 05:00:00+00:00     BETR801  46.5
```

추가 매개변수의 효과는 다음과 같습니다.

- `value_vars`는 함께 *녹일* 열을 정의합니다
- `value_name`은 값 열에 기본 열 이름 `value` 대신 사용자 지정 열 이름을 제공합니다
- `var_name`은 열 머리글 이름을 모으는 열에 사용자 지정 열 이름을 제공합니다. 지정하지 않으면 인덱스 이름이나 기본값 `variable`을 사용합니다

따라서 `value_name`과 `var_name` 인수는 생성되는 두 열에 사용자가 정의하는 이름일 뿐입니다. 녹일 열은 `id_vars`와 `value_vars`로 정의합니다.

사용자 안내서로 이동

[`pandas.melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")로 넓은 형식에서 긴 형식으로 변환하는 방법은 사용자 안내서의 [melt로 재구성하기](../../user_guide/reshaping.md#reshaping-melt) 절에서 설명합니다.

#### 기억하기

- 하나 이상의 열을 기준으로 한 정렬은 `sort_values`가 지원합니다.
- `pivot` 함수는 순수하게 데이터를 재구조화하기만 하고, `pivot_table`은 집계를 지원합니다.
- `pivot`(긴 형식에서 넓은 형식으로)의 반대는 `melt`(넓은 형식에서 긴 형식으로)입니다.

사용자 안내서로 이동

전체 개요는 사용자 안내서의 [재구성과 피벗](../../user_guide/reshaping.md#reshaping) 페이지에서 볼 수 있습니다.
