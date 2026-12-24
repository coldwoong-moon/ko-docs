<!-- 원문: https://pandas.pydata.org/docs/getting_started/intro_tutorials/06_calculate_statistics.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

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

# 요약 통계를 어떻게 계산하나요?

## 통계 집계하기

![../../../../../pandas/_images/06_aggregate.svg](../../../../pandas/_images/06_aggregate.svg)

- 타이타닉 승객의 평균 나이는 얼마인가요?

  ```ipython
  In [4]: titanic["Age"].mean()
  Out[4]: np.float64(29.69911764705882)
  ```

다양한 통계를 사용할 수 있으며 숫자 데이터가 있는 열에 적용할 수 있습니다. 일반적으로 연산은 결측 데이터를 제외하고 기본적으로 행을 따라 동작합니다.

![../../../../../pandas/_images/06_reduction.svg](../../../../pandas/_images/06_reduction.svg)

- 타이타닉 승객의 나이와 티켓 요금의 중앙값은 얼마인가요?

  ```ipython
  In [5]: titanic[["Age", "Fare"]].median()
  Out[5]: 
  Age     28.0000
  Fare    14.4542
  dtype: float64
  ```

  `DataFrame`의 여러 열에 적용한 통계(두 열을 선택하면 `DataFrame`이 반환됩니다. [데이터 부분 선택 튜토리얼](03_subset_data.md#min-tut-03-subset) 참고)는 각 숫자 열마다 계산됩니다.

집계 통계는 여러 열에 대해 동시에 계산할 수 있습니다. [첫 번째 튜토리얼](01_table_oriented.md#min-tut-01-tableoriented)의 `describe` 함수를 기억하시나요?

```ipython
In [6]: titanic[["Age", "Fare"]].describe()
Out[6]: 
              Age        Fare
count  714.000000  891.000000
mean    29.699118   32.204208
std     14.526497   49.693429
min      0.420000    0.000000
25%     20.125000    7.910400
50%     28.000000   14.454200
75%     38.000000   31.000000
max     80.000000  512.329200
```

미리 정의된 통계 대신 [`DataFrame.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.agg.html#pandas.DataFrame.agg "(pandasref에서)") 메서드를 사용해 주어진 열에 대한 집계 통계의 특정 조합을 정의할 수 있습니다.

```ipython
In [7]: titanic.agg(
   ...:     {
   ...:         "Age": ["min", "max", "median", "skew"],
   ...:         "Fare": ["min", "max", "median", "mean"],
   ...:     }
   ...: )
   ...: 
Out[7]: 
              Age        Fare
min      0.420000    0.000000
max     80.000000  512.329200
median  28.000000   14.454200
skew     0.389108         NaN
mean          NaN   32.204208
```

사용자 안내서로 이동

기술 통계에 관한 자세한 내용은 사용자 안내서의 [기술 통계](../../user_guide/basics.md#basics-stats) 절에 있습니다.

## 범주별로 그룹화한 통계 집계하기

![../../../../../pandas/_images/06_groupby.svg](../../../../pandas/_images/06_groupby.svg)

- 타이타닉 승객의 평균 나이는 남성과 여성이 각각 얼마인가요?

  ```ipython
  In [8]: titanic[["Sex", "Age"]].groupby("Sex").mean()
  Out[8]: 
                Age
  Sex              
  female  27.915709
  male    30.726645
  ```

  성별 평균 나이가 궁금하므로 먼저 이 두 열을 부분 선택합니다(`titanic[["Sex", "Age"]]`). 다음으로 `Sex` 열에 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드를 적용해 범주별로 그룹을 만듭니다. *각 성별의* 평균 나이가 계산되어 반환됩니다.

*열의 각 범주별로*(예: `Sex` 열의 남성/여성) 주어진 통계(예: 나이의 `mean`)를 계산하는 것은 흔한 패턴입니다. `groupby` 메서드는 이러한 종류의 연산을 지원하는 데 사용됩니다. 이는 더 일반적인 `split-apply-combine` 패턴에 해당합니다.

- 데이터를 그룹으로 **분할**합니다(split)
- 각 그룹에 독립적으로 함수를 **적용**합니다(apply)
- 결과를 하나의 자료 구조로 **결합**합니다(combine)

pandas에서는 보통 적용 단계와 결합 단계를 함께 수행합니다.

앞의 예제에서는 먼저 2개 열을 명시적으로 선택했습니다. 그러지 않으면 `numeric_only=True`를 전달해 숫자가 들어 있는 각 열에 `mean` 메서드를 적용합니다.

```ipython
In [9]: titanic.groupby("Sex").mean(numeric_only=True)
Out[9]: 
        PassengerId  Survived    Pclass  ...     SibSp     Parch       Fare
Sex                                      ...                               
female   431.028662  0.742038  2.159236  ...  0.694268  0.649682  44.479818
male     454.147314  0.188908  2.389948  ...  0.429809  0.235702  25.523893

[2 rows x 7 columns]
```

`Pclass`의 평균값을 구하는 것은 별로 의미가 없습니다. 각 성별의 평균 나이만 궁금하다면 그룹화된 데이터에서도 (평소처럼 대괄호 `[]`로) 열을 선택할 수 있습니다.

```ipython
In [10]: titanic.groupby("Sex")["Age"].mean()
Out[10]: 
Sex
female    27.915709
male      30.726645
Name: Age, dtype: float64
```

![../../../../../pandas/_images/06_groupby_select_detail.svg](../../../../pandas/_images/06_groupby_select_detail.svg)

참고

`Pclass` 열은 숫자 데이터를 담고 있지만 실제로는 각각 ‘1’, ‘2’, ‘3’이라는 레이블이 붙은 3개의 범주(또는 요인)를 나타냅니다. 여기에 대해 통계를 계산하는 것은 별로 의미가 없습니다. 따라서 pandas는 이런 종류의 데이터를 다루는 `Categorical` 데이터 타입을 제공합니다. 자세한 정보는 사용자 안내서의 [범주형 데이터](../../user_guide/categorical.md#categorical) 절에 있습니다.

- 성별과 객실 등급의 각 조합별 평균 티켓 요금은 얼마인가요?

  ```ipython
  In [11]: titanic.groupby(["Sex", "Pclass"])["Fare"].mean()
  Out[11]: 
  Sex     Pclass
  female  1         106.125798
          2          21.970121
          3          16.118810
  male    1          67.226127
          2          19.741782
          3          12.661633
  Name: Fare, dtype: float64
  ```

  여러 열로 동시에 그룹화할 수 있습니다. [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드에 열 이름을 리스트로 제공하세요.

사용자 안내서로 이동

분할-적용-결합 접근법에 관한 전체 설명은 사용자 안내서의 [groupby 연산](../../user_guide/groupby.md#groupby) 절에 있습니다.

## 범주별 레코드 수 세기

![../../../../../pandas/_images/06_valuecounts.svg](../../../../pandas/_images/06_valuecounts.svg)

- 각 객실 등급의 승객 수는 몇 명인가요?

  ```ipython
  In [12]: titanic["Pclass"].value_counts()
  Out[12]: 
  Pclass
  3    491
  1    216
  2    184
  Name: count, dtype: int64
  ```

  [`value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html#pandas.Series.value_counts "(pandasref에서)") 메서드는 열의 각 범주에 있는 레코드 수를 셉니다.

이 함수는 단축 기능으로, 실제로는 groupby 연산과 각 그룹 안의 레코드 수 세기를 결합한 것입니다.

```ipython
In [13]: titanic.groupby("Pclass")["Pclass"].count()
Out[13]: 
Pclass
1    216
2    184
3    491
Name: Pclass, dtype: int64
```

참고

`size`와 `count` 모두 `groupby`와 함께 사용할 수 있습니다. `size`는 `NaN` 값을 포함해 단순히 행의 수(테이블의 크기)를 제공하는 반면, `count`는 결측값을 제외합니다. `value_counts` 메서드에서는 `dropna` 인수를 사용해 `NaN` 값을 포함하거나 제외할 수 있습니다.

사용자 안내서로 이동

사용자 안내서에는 `value_counts`를 다루는 절이 따로 있습니다. [이산화](../../user_guide/basics.md#basics-discretization) 페이지를 참고하세요.

#### 기억하기

- 집계 통계는 열이나 행 전체에 대해 계산할 수 있습니다.
- `groupby`는 *분할-적용-결합* 패턴의 강력한 기능을 제공합니다.
- `value_counts`는 변수의 각 범주에 있는 항목 수를 세는 편리한 단축 기능입니다.

사용자 안내서로 이동

분할-적용-결합 접근법에 관한 전체 설명은 사용자 안내서의 [groupby 연산](../../user_guide/groupby.md#groupby) 페이지에 있습니다.
