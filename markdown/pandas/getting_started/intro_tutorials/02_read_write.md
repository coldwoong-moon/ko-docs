<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/02_read_write.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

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

# 표 형식 데이터를 어떻게 읽고 쓰나요?

![../../../../../pandas/_images/02_io_readwrite.svg](../../../../pandas/_images/02_io_readwrite.svg)

- CSV 파일로 제공되는 타이타닉 승객 데이터를 분석하고 싶습니다.

  ```ipython
  In [2]: titanic = pd.read_csv("data/titanic.csv")
  ```

  pandas는 csv 파일로 저장된 데이터를 pandas `DataFrame`으로 읽어 들이는 [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)") 함수를 제공합니다. pandas는 여러 가지 파일 형식과 데이터 소스(csv, excel, sql, json, parquet 등)를 기본으로 지원하며, 각각에는 `read_*` 접두사가 붙습니다.

데이터를 읽어 들인 뒤에는 항상 데이터를 확인하세요. `DataFrame`을 표시하면 기본적으로 처음과 마지막 5개 행이 나타납니다.

```ipython
In [3]: titanic
Out[3]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
0              1         0       3  ...   7.2500   NaN        S
1              2         1       1  ...  71.2833   C85        C
2              3         1       3  ...   7.9250   NaN        S
3              4         1       1  ...  53.1000  C123        S
4              5         0       3  ...   8.0500   NaN        S
..           ...       ...     ...  ...      ...   ...      ...
886          887         0       2  ...  13.0000   NaN        S
887          888         1       1  ...  30.0000   B42        S
888          889         0       3  ...  23.4500   NaN        S
889          890         1       1  ...  30.0000  C148        C
890          891         0       3  ...   7.7500   NaN        Q

[891 rows x 12 columns]
```

- pandas DataFrame의 처음 8개 행을 보고 싶습니다.

  ```ipython
  In [4]: titanic.head(8)
  Out[4]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  0            1         0       3  ...   7.2500   NaN        S
  1            2         1       1  ...  71.2833   C85        C
  2            3         1       3  ...   7.9250   NaN        S
  3            4         1       1  ...  53.1000  C123        S
  4            5         0       3  ...   8.0500   NaN        S
  5            6         0       3  ...   8.4583   NaN        Q
  6            7         0       1  ...  51.8625   E46        S
  7            8         0       3  ...  21.0750   NaN        S

  [8 rows x 12 columns]
  ```

  `DataFrame`의 처음 N개 행을 보려면 [`head()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html#pandas.DataFrame.head "(pandasref에서)") 메서드에 필요한 행 수(여기서는 8)를 인수로 전달합니다.

참고

마지막 N개 행이 궁금하신가요? pandas는 [`tail()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html#pandas.DataFrame.tail "(pandasref에서)") 메서드도 제공합니다. 예를 들어 `titanic.tail(10)`은 DataFrame의 마지막 10개 행을 반환합니다.

pandas가 각 열의 데이터 타입을 어떻게 해석했는지는 pandas `dtypes` 어트리뷰트를 요청해 확인할 수 있습니다.

```ipython
In [5]: titanic.dtypes
Out[5]: 
PassengerId      int64
Survived         int64
Pclass           int64
Name               str
Sex                str
Age            float64
SibSp            int64
Parch            int64
Ticket             str
Fare           float64
Cabin              str
Embarked           str
dtype: object
```

각 열에 사용된 데이터 타입이 나열됩니다. 이 `DataFrame`의 데이터 타입은 정수(`int64`), 부동소수점(`float64`), 문자열(`object`)입니다.

참고

`dtypes`를 요청할 때는 괄호 `()`를 사용하지 않습니다! `dtypes`는 `DataFrame`과 `Series`의 어트리뷰트입니다. `DataFrame`이나 `Series`의 어트리뷰트에는 `()`가 필요 없습니다. 어트리뷰트는 `DataFrame`/`Series`의 특성을 나타내고, 괄호 `()`가 필요한 메서드는 [첫 번째 튜토리얼](01_table_oriented.md#min-tut-01-tableoriented)에서 소개했듯이 `DataFrame`/`Series`로 무언가를 *합니다*.

- 동료가 타이타닉 데이터를 스프레드시트로 달라고 요청했습니다.

  참고

  `to_excel()`과 [`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)")을 사용하려면 설치 문서의 [Excel 파일](../install.md#install-excel-dependencies) 절에 설명된 대로 Excel 리더를 설치해야 합니다.

  ```ipython
  In [6]: titanic.to_excel("titanic.xlsx", sheet_name="passengers", index=False)
  ```

  `read_*` 함수가 pandas로 데이터를 읽어 들이는 데 사용되는 반면, `to_*` 메서드는 데이터를 저장하는 데 사용됩니다. [`to_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html#pandas.DataFrame.to_excel "(pandasref에서)") 메서드는 데이터를 excel 파일로 저장합니다. 이 예제에서는 `sheet_name`을 기본값인 *Sheet1* 대신 *passengers*로 지정합니다. `index=False`로 설정하면 행 인덱스 레이블이 스프레드시트에 저장되지 않습니다.

대응하는 읽기 함수인 `read_excel()`은 데이터를 다시 `DataFrame`으로 불러옵니다.

```ipython
In [7]: titanic = pd.read_excel("titanic.xlsx", sheet_name="passengers", engine="openpyxl")
```

```ipython
In [8]: titanic.head()
Out[8]: 
   PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
0            1         0       3  ...   7.2500   NaN        S
1            2         1       1  ...  71.2833   C85        C
2            3         1       3  ...   7.9250   NaN        S
3            4         1       1  ...  53.1000  C123        S
4            5         0       3  ...   8.0500   NaN        S

[5 rows x 12 columns]
```

- `DataFrame`의 기술적인 요약이 궁금합니다

  ```ipython
  In [9]: titanic.info()
  <class 'pandas.DataFrame'>
  RangeIndex: 891 entries, 0 to 890
  Data columns (total 12 columns):
   #   Column       Non-Null Count  Dtype  
  ---  ------       --------------  -----  
   0   PassengerId  891 non-null    int64  
   1   Survived     891 non-null    int64  
   2   Pclass       891 non-null    int64  
   3   Name         891 non-null    str    
   4   Sex          891 non-null    str    
   5   Age          714 non-null    float64
   6   SibSp        891 non-null    int64  
   7   Parch        891 non-null    int64  
   8   Ticket       891 non-null    str    
   9   Fare         891 non-null    float64
   10  Cabin        204 non-null    str    
   11  Embarked     889 non-null    str    
  dtypes: float64(2), int64(5), str(5)
  memory usage: 118.7 KB
  ```

  [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)") 메서드는 `DataFrame`에 관한 기술적인 정보를 제공합니다. 출력을 좀 더 자세히 설명하겠습니다.

  - 실제로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")입니다.
  - 항목이 891개, 즉 행이 891개 있습니다.
  - 각 행에는 행 레이블(즉 `index`)이 있으며 값의 범위는 0에서 890까지입니다.
  - 테이블에는 열이 12개 있습니다. 대부분의 열은 모든 행에 값이 있습니다(891개 값이 모두 `non-null`). 일부 열에는 결측값이 있어 `non-null` 값이 891개보다 적습니다.
  - `Name`, `Sex`, `Ticket`, `Cabin`, `Embarked` 열은 텍스트 데이터(문자열, 즉 `object`)로 이루어져 있습니다. 나머지 열은 숫자 데이터이며, 일부는 정수(`integer`)이고 나머지는 실수(`float`)입니다.
  - 여러 열에 있는 데이터의 종류(문자, 정수 등)는 `dtypes`를 나열해 요약합니다.
  - DataFrame을 보관하는 데 사용된 대략적인 RAM 용량도 제공합니다.

#### 기억하기

- 여러 파일 형식이나 데이터 소스에서 pandas로 데이터를 가져오는 일은 `read_*` 함수가 지원합니다.
- pandas에서 데이터를 내보내는 일은 여러 `to_*` 메서드가 제공합니다.
- `head`/`tail`/`info` 메서드와 `dtypes` 어트리뷰트는 처음 확인할 때 편리합니다.

사용자 안내서로 이동

pandas의 입출력 기능 전체를 보려면 사용자 안내서의 [읽기 및 쓰기 함수](../../user_guide/io.md#io) 절을 참고하세요.
