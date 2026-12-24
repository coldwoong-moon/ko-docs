<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/01_table_oriented.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# pandas는 어떤 종류의 데이터를 다루나요?

- pandas를 사용해 보고 싶습니다

  ```ipython
  In [1]: import pandas as pd
  ```

  pandas 패키지를 불러와 사용하려면 패키지를 임포트합니다. 커뮤니티가 합의한 pandas의 별칭은 `pd`이므로, 모든 pandas 문서에서는 pandas를 `pd`로 불러오는 것을 표준 관행으로 가정합니다.

## pandas의 데이터 테이블 표현

![../../../../../pandas/_images/01_table_dataframe.svg](../../../../pandas/_images/01_table_dataframe.svg)

- 타이타닉호의 승객 데이터를 저장하고 싶습니다. 여러 승객의 이름(문자), 나이(정수), 성별(남성/여성) 데이터를 알고 있습니다.

  ```ipython
  In [2]: df = pd.DataFrame(
     ...:     {
     ...:         "Name": [
     ...:             "Braund, Mr. Owen Harris",
     ...:             "Allen, Mr. William Henry",
     ...:             "Bonnell, Miss Elizabeth",
     ...:         ],
     ...:         "Age": [22, 35, 58],
     ...:         "Sex": ["male", "male", "female"],
     ...:     }
     ...: )
     ...: 

  In [3]: df
  Out[3]: 
                         Name  Age     Sex
  0   Braund, Mr. Owen Harris   22    male
  1  Allen, Mr. William Henry   35    male
  2   Bonnell, Miss Elizabeth   58  female
  ```

  데이터를 직접 테이블에 저장하려면 `DataFrame`을 만듭니다. 리스트를 담은 Python 딕셔너리를 사용하면 딕셔너리의 키는 열 머리글로, 각 리스트의 값은 `DataFrame`의 열로 사용됩니다.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 문자, 정수, 부동소수점 값, 범주형 데이터 등 여러 타입의 데이터를 열에 저장할 수 있는 2차원 자료 구조입니다. 스프레드시트, SQL 테이블, [R](https://www.r-project.org/)의 `data.frame`과 비슷합니다.

- 이 테이블에는 열이 3개 있고 각 열에는 열 레이블이 있습니다. 열 레이블은 각각 `Name`, `Age`, `Sex`입니다.
- `Name` 열은 각 값이 문자열인 텍스트 데이터이고, `Age` 열은 숫자이며, `Sex` 열은 텍스트 데이터입니다.
- 인덱스는 각 행에 레이블을 붙입니다. 기본적으로 0에서 시작하는 정수의 연속입니다.

스프레드시트 소프트웨어에서 이 데이터를 테이블로 나타내면 매우 비슷한 모습이 됩니다.

![../../../../../pandas/_images/01_table_spreadsheet.png.webp](../../../../pandas/_images/01_table_spreadsheet.png.webp)

## `DataFrame`의 각 열은 `Series`입니다

![../../../../../pandas/_images/01_table_series.svg](../../../../pandas/_images/01_table_series.svg)

- `Age` 열의 데이터만 다루고 싶습니다

  ```ipython
  In [4]: df["Age"]
  Out[4]: 
  0    22
  1    35
  2    58
  Name: Age, dtype: int64
  ```

  pandas [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 열 하나를 선택하면 결과는 pandas [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")입니다. 열을 선택하려면 대괄호 `[]` 사이에 열 레이블을 넣습니다.

참고

Python [딕셔너리](../../../python/tutorial/datastructures.md#tut-dictionaries "(in Python v3.15)")에 익숙하다면, 열 하나를 선택하는 것은 키로 딕셔너리 값을 선택하는 것과 매우 비슷합니다.

`Series`를 처음부터 직접 만들 수도 있습니다.

```ipython
In [5]: ages = pd.Series([22, 35, 58], name="Age")

In [6]: ages
Out[6]: 
0    22
1    35
2    58
Name: Age, dtype: int64
```

pandas `Series`는 `DataFrame`의 열 하나일 뿐이므로 열 레이블이 없습니다. 하지만 행 레이블은 있습니다.

## DataFrame이나 Series로 무언가 하기

- 승객의 최고 나이를 알고 싶습니다

  `DataFrame`에서 `Age` 열을 선택하고 `max()`를 적용하면 됩니다.

  ```ipython
  In [7]: df["Age"].max()
  Out[7]: 58
  ```

  또는 `Series`에 적용할 수도 있습니다.

  ```ipython
  In [8]: ages.max()
  Out[8]: 58
  ```

`max()` 메서드에서 보듯이 `DataFrame`이나 `Series`로 무언가를 *할* 수 있습니다. pandas는 많은 기능을 제공하며, 각각은 `DataFrame`이나 `Series`에 적용할 수 있는 *메서드*입니다. 메서드는 함수이므로 괄호 `()`를 사용하는 것을 잊지 마세요.

- 데이터 테이블에 있는 숫자 데이터의 기본 통계가 궁금합니다

  ```ipython
  In [9]: df.describe()
  Out[9]: 
               Age
  count   3.000000
  mean   38.333333
  std    18.230012
  min    22.000000
  25%    28.500000
  50%    35.000000
  75%    46.500000
  max    58.000000
  ```

  [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)") 메서드는 `DataFrame`의 숫자 데이터를 빠르게 요약해 줍니다. `Name`과 `Sex` 열은 텍스트 데이터이므로 [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)") 메서드는 기본적으로 이를 고려하지 않습니다.

많은 pandas 연산은 `DataFrame`이나 `Series`를 반환합니다. [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)") 메서드는 pandas `Series`나 pandas `DataFrame`을 반환하는 pandas 연산의 한 예입니다.

사용자 안내서로 이동

`describe`의 더 많은 옵션은 사용자 안내서의 [describe를 사용한 집계](../../user_guide/basics.md#basics-describe) 절에서 확인하세요

참고

이것은 출발점일 뿐입니다. 스프레드시트 소프트웨어와 비슷하게 pandas는 데이터를 열과 행이 있는 테이블로 나타냅니다. 표현 방식뿐 아니라, 스프레드시트 소프트웨어에서 하는 데이터 조작과 계산도 pandas에서 지원합니다. 다음 튜토리얼을 계속 읽으며 시작해 보세요!

#### 기억하기

- 패키지 임포트, 즉 `import pandas as pd`
- 데이터 테이블은 pandas `DataFrame`으로 저장됩니다
- `DataFrame`의 각 열은 `Series`입니다
- `DataFrame`이나 `Series`에 메서드를 적용해 여러 가지 일을 할 수 있습니다

사용자 안내서로 이동

`DataFrame`과 `Series`에 대한 더 자세한 설명은 [자료 구조 소개](../../user_guide/dsintro.md#dsintro) 페이지에 있습니다.
