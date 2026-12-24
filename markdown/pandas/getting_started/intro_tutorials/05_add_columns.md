<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/05_add_columns.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

```ipython
In [1]: import pandas as pd
```

이 튜토리얼에서 사용하는 데이터:

- 대기질 데이터

  이 튜토리얼에서는 [OpenAQ](https://openaq.org)가 제공하고 [py-openaq](http://dhhagan.github.io/py-openaq/index.html) 패키지를 사용해 얻은 \(NO_2\) 관련 대기질 데이터를 사용합니다. `air_quality_no2.csv` 데이터셋은 각각 파리, 안트베르펜, 런던에 있는 측정소 *FR04014*, *BETR801*, *London Westminster*의 \(NO_2\) 값을 제공합니다.

  [원시 데이터로 이동](https://github.com/pandas-dev/pandas/tree/main/doc/data/air_quality_no2.csv)

  ```ipython
  In [2]: air_quality = pd.read_csv("data/air_quality_no2.csv", index_col=0, parse_dates=True)

  In [3]: air_quality.head()
  Out[3]: 
                       station_antwerp  station_paris  station_london
  datetime                                                           
  2019-05-07 02:00:00              NaN            NaN            23.0
  2019-05-07 03:00:00             50.5           25.0            19.0
  2019-05-07 04:00:00             45.0           27.7            19.0
  2019-05-07 05:00:00              NaN           50.4            16.0
  2019-05-07 06:00:00              NaN           61.9             NaN
  ```

# 기존 열에서 파생된 새 열을 어떻게 만드나요?

![../../../../../pandas/_images/05_newcolumn_1.svg](../../../../pandas/_images/05_newcolumn_1.svg)

- 런던 측정소의 \(NO_2\) 농도를 mg/m\(^3\)로 나타내고 싶습니다.

  (*온도가 섭씨 25도이고 압력이 1013hPa라고 가정하면 변환 계수는 1.882입니다*)

  ```ipython
  In [4]: air_quality["london_mg_per_cubic"] = air_quality["station_london"] * 1.882

  In [5]: air_quality.head()
  Out[5]: 
                       station_antwerp  ...  london_mg_per_cubic
  datetime                              ...                     
  2019-05-07 02:00:00              NaN  ...               43.286
  2019-05-07 03:00:00             50.5  ...               35.758
  2019-05-07 04:00:00             45.0  ...               35.758
  2019-05-07 05:00:00              NaN  ...               30.112
  2019-05-07 06:00:00              NaN  ...                  NaN

  [5 rows x 4 columns]
  ```

  새 열을 만들려면 할당문의 왼쪽에 새 열 이름을 넣은 대괄호 `[]`를 사용합니다.

참고

값의 계산은 **요소별로** 이루어집니다. 즉 주어진 열의 모든 값에 한 번에 1.882를 곱합니다. 각 행을 반복하려고 루프를 사용할 필요가 없습니다!

![../../../../../pandas/_images/05_newcolumn_2.svg](../../../../pandas/_images/05_newcolumn_2.svg)

- 파리와 안트베르펜의 값의 비율을 확인하고 결과를 새 열에 저장하고 싶습니다.

  ```ipython
  In [6]: air_quality["ratio_paris_antwerp"] = (
     ...:     air_quality["station_paris"] / air_quality["station_antwerp"]
     ...: )
     ...: 

  In [7]: air_quality.head()
  Out[7]: 
                       station_antwerp  ...  ratio_paris_antwerp
  datetime                              ...                     
  2019-05-07 02:00:00              NaN  ...                  NaN
  2019-05-07 03:00:00             50.5  ...             0.495050
  2019-05-07 04:00:00             45.0  ...             0.615556
  2019-05-07 05:00:00              NaN  ...                  NaN
  2019-05-07 06:00:00              NaN  ...                  NaN

  [5 rows x 5 columns]
  ```

  이번에도 계산은 요소별로 이루어지므로 `/`는 *각 행의 값에* 적용됩니다.

다른 수학 연산자(`+`, `-`, `*`, `/` 등)와 논리 연산자(`<`, `>`, `==` 등)도 요소별로 동작합니다. 후자는 이미 [데이터 부분 선택 튜토리얼](03_subset_data.md#min-tut-03-subset)에서 조건 표현식으로 테이블의 행을 필터링하는 데 사용했습니다.

더 고급 로직이 필요하면 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")로 임의의 Python 코드를 사용할 수 있습니다.

- 데이터 열의 이름을 [OpenAQ](https://openaq.org/)에서 사용하는 해당 측정소 식별자로 바꾸고 싶습니다.

  ```ipython
  In [8]: air_quality_renamed = air_quality.rename(
     ...:     columns={
     ...:         "station_antwerp": "BETR801",
     ...:         "station_paris": "FR04014",
     ...:         "station_london": "London Westminster",
     ...:     }
     ...: )
     ...:
  ```

  ```ipython
  In [9]: air_quality_renamed.head()
  Out[9]: 
                       BETR801  ...  ratio_paris_antwerp
  datetime                      ...                     
  2019-05-07 02:00:00      NaN  ...                  NaN
  2019-05-07 03:00:00     50.5  ...             0.495050
  2019-05-07 04:00:00     45.0  ...             0.615556
  2019-05-07 05:00:00      NaN  ...                  NaN
  2019-05-07 06:00:00      NaN  ...                  NaN

  [5 rows x 5 columns]
  ```

  [`rename()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html#pandas.DataFrame.rename "(pandasref에서)") 함수는 행 레이블과 열 레이블 모두에 사용할 수 있습니다. 현재 이름을 키로, 새 이름을 값으로 하는 딕셔너리를 제공하면 해당 이름이 바뀝니다.

매핑은 고정된 이름에만 한정되지 않으며 매핑 함수일 수도 있습니다. 예를 들어 열 이름을 소문자로 변환하는 일도 함수로 할 수 있습니다.

```ipython
In [10]: air_quality_renamed = air_quality_renamed.rename(columns=str.lower)

In [11]: air_quality_renamed.head()
Out[11]: 
                     betr801  ...  ratio_paris_antwerp
datetime                      ...                     
2019-05-07 02:00:00      NaN  ...                  NaN
2019-05-07 03:00:00     50.5  ...             0.495050
2019-05-07 04:00:00     45.0  ...             0.615556
2019-05-07 05:00:00      NaN  ...                  NaN
2019-05-07 06:00:00      NaN  ...                  NaN

[5 rows x 5 columns]
```

사용자 안내서로 이동

열이나 행의 레이블 이름 바꾸기에 관한 자세한 내용은 사용자 안내서의 [레이블 이름 바꾸기](../../user_guide/basics.md#basics-rename) 절에 있습니다.

#### 기억하기

- `[]` 사이에 새 열 이름을 넣고 DataFrame에 출력을 할당해 새 열을 만듭니다.
- 연산은 요소별로 이루어지므로 행을 반복할 필요가 없습니다.
- 행 레이블이나 열 이름을 바꾸려면 `rename`에 딕셔너리나 함수를 사용합니다.

사용자 안내서로 이동

사용자 안내서에는 [열 추가와 삭제](../../user_guide/dsintro.md#basics-dataframe-sel-add-del)를 다루는 별도의 절이 있습니다.
