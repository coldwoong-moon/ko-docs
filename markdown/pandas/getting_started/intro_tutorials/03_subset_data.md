<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/03_subset_data.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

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

# `DataFrame`의 일부를 어떻게 선택하나요?

## `DataFrame`에서 특정 열을 어떻게 선택하나요?

![../../../../../pandas/_images/03_subset_columns.svg](../../../../pandas/_images/03_subset_columns.svg)

- 타이타닉 승객의 나이가 궁금합니다.

  ```ipython
  In [4]: ages = titanic["Age"]

  In [5]: ages.head()
  Out[5]: 
  0    22.0
  1    38.0
  2    26.0
  3    35.0
  4    35.0
  Name: Age, dtype: float64
  ```

  열 하나를 선택하려면 대괄호 `[]` 안에 원하는 열의 이름을 넣습니다.

  자세한 설명은 [Python과 pandas의 대괄호](https://python-public-policy.afeld.me/en/columbia/brackets.html)를 참고하세요.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 각 열은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")입니다. 열 하나를 선택했으므로 반환된 객체는 pandas [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")입니다. 출력의 타입을 확인해 이를 검증할 수 있습니다.

```ipython
In [6]: type(titanic["Age"])
Out[6]: pandas.Series
```

출력의 `shape`도 살펴봅시다.

```ipython
In [7]: titanic["Age"].shape
Out[7]: (891,)
```

[`DataFrame.shape`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.shape.html#pandas.DataFrame.shape "(pandasref에서)")는 pandas `Series`와 `DataFrame`의 어트리뷰트로([읽기와 쓰기 튜토리얼](02_read_write.md#min-tut-02-read-write)에서 보았듯이 어트리뷰트에는 괄호를 사용하지 않습니다), 행과 열의 수를 *(nrows, ncolumns)* 형태로 담고 있습니다. pandas Series는 1차원이므로 행의 수만 반환됩니다.

- 타이타닉 승객의 나이와 성별이 궁금합니다.

  ```ipython
  In [8]: age_sex = titanic[["Age", "Sex"]]

  In [9]: age_sex.head()
  Out[9]: 
      Age     Sex
  0  22.0    male
  1  38.0  female
  2  26.0  female
  3  35.0  female
  4  35.0    male
  ```

  여러 열을 선택하려면 선택 대괄호 `[]` 안에 열 이름의 리스트를 사용합니다.

참고

안쪽 대괄호는 열 이름을 담은 [Python 리스트](../../../python/tutorial/datastructures.md#tut-morelists "(in Python v3.15)")를 정의하고, 바깥쪽 대괄호는 이전 예제에서 보았듯이 pandas `DataFrame`에서 데이터를 선택하는 데 사용됩니다.

반환된 데이터 타입은 pandas DataFrame입니다.

```ipython
In [10]: type(titanic[["Age", "Sex"]])
Out[10]: pandas.DataFrame
```

```ipython
In [11]: titanic[["Age", "Sex"]].shape
Out[11]: (891, 2)
```

이 선택은 891개 행과 2개 열이 있는 `DataFrame`을 반환했습니다. `DataFrame`은 행 차원과 열 차원이 모두 있는 2차원임을 기억하세요.

사용자 안내서로 이동

인덱싱에 관한 기본 정보는 사용자 안내서의 [데이터 인덱싱과 선택](../../user_guide/indexing.md#indexing-basics) 절을 참고하세요.

## `DataFrame`에서 특정 행을 어떻게 필터링하나요?

![../../../../../pandas/_images/03_subset_rows.svg](../../../../pandas/_images/03_subset_rows.svg)

- 35세보다 나이가 많은 승객이 궁금합니다.

  ```ipython
  In [12]: above_35 = titanic[titanic["Age"] > 35]

  In [13]: above_35.head()
  Out[13]: 
      PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  1             2         1       1  ...  71.2833   C85        C
  6             7         0       1  ...  51.8625   E46        S
  11           12         1       1  ...  26.5500  C103        S
  13           14         0       3  ...  31.2750   NaN        S
  15           16         1       2  ...  16.0000   NaN        S

  [5 rows x 12 columns]
  ```

  조건 표현식을 바탕으로 행을 선택하려면 선택 대괄호 `[]` 안에 조건을 사용합니다.

선택 대괄호 안의 조건 `titanic["Age"] > 35`는 `Age` 열의 값이 35보다 큰 행이 어느 것인지 확인합니다.

```ipython
In [14]: titanic["Age"] > 35
Out[14]: 
0      False
1       True
2      False
3      False
4      False
       ...  
886    False
887    False
888    False
889    False
890    False
Name: Age, Length: 891, dtype: bool
```

조건 표현식(`>`뿐 아니라 `==`, `!=`, `<`, `<=` 등도 됩니다)의 출력은 사실 원래 `DataFrame`과 행 수가 같은 불리언 값(`True` 또는 `False`)의 pandas `Series`입니다. 이러한 불리언 값의 `Series`를 선택 대괄호 `[]` 사이에 넣으면 `DataFrame`을 필터링할 수 있습니다. 값이 `True`인 행만 선택됩니다.

앞에서 보았듯이 원래 타이타닉 `DataFrame`은 891개 행으로 이루어져 있습니다. 결과 `DataFrame`인 `above_35`의 `shape` 어트리뷰트를 확인해 조건을 만족하는 행의 수를 살펴봅시다.

```ipython
In [15]: above_35.shape
Out[15]: (217, 12)
```

- 타이타닉의 2등급과 3등급 객실 승객이 궁금합니다.

  ```ipython
  In [16]: class_23 = titanic[titanic["Pclass"].isin([2, 3])]

  In [17]: class_23.head()
  Out[17]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  0            1         0       3  ...   7.2500   NaN        S
  2            3         1       3  ...   7.9250   NaN        S
  4            5         0       3  ...   8.0500   NaN        S
  5            6         0       3  ...   8.4583   NaN        Q
  7            8         0       3  ...  21.0750   NaN        S

  [5 rows x 12 columns]
  ```

  조건 표현식과 비슷하게, 조건 함수 [`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html#pandas.Series.isin "(pandasref에서)")은 값이 제공된 리스트에 들어 있는 각 행에 대해 `True`를 반환합니다. 이러한 함수를 바탕으로 행을 필터링하려면 선택 대괄호 `[]` 안에 조건 함수를 사용합니다. 이 경우 선택 대괄호 안의 조건 `titanic["Pclass"].isin([2, 3])`은 `Pclass` 열이 2 또는 3인 행이 어느 것인지 확인합니다.

위 코드는 등급이 2 또는 3인 행을 각각 필터링하고 두 문장을 `|`(또는) 연산자로 결합하는 것과 같습니다.

```ipython
In [18]: class_23 = titanic[(titanic["Pclass"] == 2) | (titanic["Pclass"] == 3)]

In [19]: class_23.head()
Out[19]: 
   PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
0            1         0       3  ...   7.2500   NaN        S
2            3         1       3  ...   7.9250   NaN        S
4            5         0       3  ...   8.0500   NaN        S
5            6         0       3  ...   8.4583   NaN        Q
7            8         0       3  ...  21.0750   NaN        S

[5 rows x 12 columns]
```

참고

여러 조건문을 결합할 때는 각 조건을 괄호 `()`로 감싸야 합니다. 또한 `or`/`and`는 사용할 수 없고, `or` 연산자 `|`와 `and` 연산자 `&`를 사용해야 합니다.

사용자 안내서로 이동

사용자 안내서에서 [불리언 인덱싱](../../user_guide/indexing.md#indexing-boolean)이나 [isin 함수](../../user_guide/indexing.md#indexing-basics-indexing-isin)를 다루는 절을 참고하세요.

- 나이가 알려진 승객 데이터만 다루고 싶습니다.

  ```ipython
  In [20]: age_no_na = titanic[titanic["Age"].notna()]

  In [21]: age_no_na.head()
  Out[21]: 
     PassengerId  Survived  Pclass  ...     Fare Cabin Embarked
  0            1         0       3  ...   7.2500   NaN        S
  1            2         1       1  ...  71.2833   C85        C
  2            3         1       3  ...   7.9250   NaN        S
  3            4         1       1  ...  53.1000  C123        S
  4            5         0       3  ...   8.0500   NaN        S

  [5 rows x 12 columns]
  ```

  조건 함수 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")는 값이 `Null` 값이 아닌 각 행에 대해 `True`를 반환합니다. 따라서 이를 선택 대괄호 `[]`와 결합해 데이터 테이블을 필터링할 수 있습니다.

처음 5줄의 값이 여전히 같으므로 실제로 무엇이 바뀌었는지 궁금할 수 있습니다. 확인하는 한 가지 방법은 형상이 바뀌었는지 검사하는 것입니다.

```ipython
In [22]: age_no_na.shape
Out[22]: (714, 12)
```

사용자 안내서로 이동

결측값 전용 함수를 더 보려면 사용자 안내서의 [결측 데이터 처리](../../user_guide/missing_data.md#missing-data) 절을 참고하세요.

## `DataFrame`에서 특정 행과 열을 어떻게 선택하나요?

![../../../../../pandas/_images/03_subset_columns_rows.svg](../../../../pandas/_images/03_subset_columns_rows.svg)

- 35세보다 나이가 많은 승객의 이름이 궁금합니다.

  ```ipython
  In [23]: adult_names = titanic.loc[titanic["Age"] > 35, "Name"]

  In [24]: adult_names.head()
  Out[24]: 
  1     Cumings, Mrs. John Bradley (Florence Briggs Th...
  6                               McCarthy, Mr. Timothy J
  11                              Bonnell, Miss Elizabeth
  13                          Andersson, Mr. Anders Johan
  15                     Hewlett, Mrs. (Mary D Kingcome) 
  Name: Name, dtype: str
  ```

  이 경우에는 행과 열의 부분 선택을 한 번에 하므로 선택 대괄호 `[]`만으로는 충분하지 않습니다. 선택 대괄호 `[]` 앞에 `loc`/`iloc` 연산자가 필요합니다. `loc`/`iloc`를 사용할 때 쉼표 앞부분은 원하는 행이고, 쉼표 뒷부분은 선택하려는 열입니다.

열 이름, 행 레이블, 조건 표현식을 사용할 때는 선택 대괄호 `[]` 앞에 `loc` 연산자를 사용합니다. 쉼표 앞부분과 뒷부분 모두에 단일 레이블, 레이블 리스트, 레이블 슬라이스, 조건 표현식, 콜론을 사용할 수 있습니다. 콜론은 모든 행이나 열을 선택하겠다는 뜻입니다.

- 10행부터 25행까지, 3열부터 5열까지가 궁금합니다.

  ```ipython
  In [25]: titanic.iloc[9:25, 2:5]
  Out[25]: 
      Pclass                                 Name     Sex
  9        2  Nasser, Mrs. Nicholas (Adele Achem)  female
  10       3       Sandstrom, Miss Marguerite Rut  female
  11       1              Bonnell, Miss Elizabeth  female
  12       3       Saundercock, Mr. William Henry    male
  13       3          Andersson, Mr. Anders Johan    male
  ..     ...                                  ...     ...
  20       2                 Fynney, Mr. Joseph J    male
  21       2                Beesley, Mr. Lawrence    male
  22       3           McGowan, Miss Anna "Annie"  female
  23       1         Sloper, Mr. William Thompson    male
  24       3         Palsson, Miss Torborg Danira  female

  [16 rows x 3 columns]
  ```

  이번에도 행과 열의 부분 선택을 한 번에 하므로 선택 대괄호 `[]`만으로는 충분하지 않습니다. 테이블에서의 위치를 바탕으로 특정 행이나 열을 선택하려면 선택 대괄호 `[]` 앞에 `iloc` 연산자를 사용합니다.

`loc`나 `iloc`로 특정 행이나 열을 선택할 때, 선택한 데이터에 새 값을 할당할 수 있습니다. 예를 들어 네 번째 열의 처음 3개 요소에 `anonymous`라는 이름을 할당하려면 다음과 같이 합니다.

```ipython
In [26]: titanic.iloc[0:3, 3] = "anonymous"

In [27]: titanic.iloc[:5, 3]
Out[27]: 
0                                       anonymous
1                                       anonymous
2                                       anonymous
3    Futrelle, Mrs. Jacques Heath (Lily May Peel)
4                        Allen, Mr. William Henry
Name: Name, dtype: str
```

사용자 안내서로 이동

`loc`와 `iloc`의 사용법을 더 깊이 이해하려면 사용자 안내서의 [인덱싱의 여러 선택지](../../user_guide/indexing.md#indexing-choice) 절을 참고하세요.

#### 기억하기

- 데이터의 일부를 선택할 때는 대괄호 `[]`를 사용합니다.
- 이 대괄호 안에는 단일 열/행 레이블, 열/행 레이블의 리스트, 레이블 슬라이스, 조건 표현식, 콜론을 사용할 수 있습니다.
- 레이블 기반 선택(행/열 이름 사용)에는 `loc`를 사용합니다.
- 위치 기반 선택(테이블에서의 위치 사용)에는 `iloc`를 사용합니다.
- `loc`/`iloc`에 기반한 선택에 새 값을 할당할 수 있습니다.

사용자 안내서로 이동

인덱싱에 관한 전체 개요는 사용자 안내서의 [데이터 인덱싱과 선택](../../user_guide/indexing.md#indexing) 페이지에 있습니다.
