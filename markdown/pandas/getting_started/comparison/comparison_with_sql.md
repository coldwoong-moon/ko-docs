<!-- 원문: https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_sql.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# SQL과의 비교

많은 잠재적 pandas 사용자가 [SQL](https://en.wikipedia.org/wiki/SQL)에 어느 정도 익숙하므로, 이 페이지는 여러 SQL 연산을 pandas로 수행하는 예제를 제공합니다.

pandas가 처음이라면 먼저 [10분 만에 배우는 pandas](../../user_guide/10min.md#min)를 읽어 라이브러리에 익숙해지는 것이 좋습니다.

관례에 따라 pandas와 NumPy를 다음과 같이 임포트합니다.

```ipython
In [1]: import pandas as pd

In [2]: import numpy as np
```

대부분의 예제는 pandas 테스트에 있는 `tips` 데이터셋을 사용합니다. 데이터를 `tips`라는 DataFrame으로 읽어 들이고, 이름과 구조가 같은 데이터베이스 테이블이 있다고 가정하겠습니다.

```ipython
In [3]: url = (
   ...:     "https://raw.githubusercontent.com/pandas-dev"
   ...:     "/pandas/main/pandas/tests/io/data/csv/tips.csv"
   ...: )
   ...: 

In [4]: tips = pd.read_csv(url)

In [5]: tips
Out[5]: 
     total_bill   tip     sex smoker   day    time  size
0         16.99  1.01  Female     No   Sun  Dinner     2
1         10.34  1.66    Male     No   Sun  Dinner     3
2         21.01  3.50    Male     No   Sun  Dinner     3
3         23.68  3.31    Male     No   Sun  Dinner     2
4         24.59  3.61  Female     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       29.03  5.92    Male     No   Sat  Dinner     3
240       27.18  2.00  Female    Yes   Sat  Dinner     2
241       22.67  2.00    Male    Yes   Sat  Dinner     2
242       17.82  1.75    Male     No   Sat  Dinner     2
243       18.78  3.00  Female     No  Thur  Dinner     2

[244 rows x 7 columns]
```

## 사본과 제자리 연산

대부분의 pandas 연산은 `Series`/`DataFrame`의 사본을 반환합니다. 변경 사항을 “유지”하려면 새 변수에 할당하거나

> ```python
> sorted_df = df.sort_values("col1")
> ```

원래 변수를 덮어써야 합니다.

> ```python
> df = df.sort_values("col1")
> ```

참고

일부 메서드에는 `inplace=True`나 `copy=False` 키워드 인수가 있습니다.

```python
df.replace(5, inplace=True)
```

(`replace`를 포함한) 매우 적은 일부 메서드를 제외한 대부분의 메서드(예: `dropna`)에서 `inplace`와 `copy`를 사용 중단하고 제거하는 것에 관한 논의가 활발히 진행 중입니다. Copy-on-Write 맥락에서는 두 키워드 모두 더 이상 필요하지 않게 됩니다. 제안은 [여기](https://github.com/pandas-dev/pandas/pull/51466)에서 볼 수 있습니다.

## SELECT

SQL에서 선택은 선택하려는 열을 쉼표로 구분한 목록으로 합니다(모든 열을 선택하려면 `*` 사용).

```sql
SELECT total_bill, tip, smoker, time
FROM tips;
```

pandas에서 열 선택은 DataFrame에 열 이름의 리스트를 전달해 합니다.

```ipython
In [6]: tips[["total_bill", "tip", "smoker", "time"]]
Out[6]: 
     total_bill   tip smoker    time
0         16.99  1.01     No  Dinner
1         10.34  1.66     No  Dinner
2         21.01  3.50     No  Dinner
3         23.68  3.31     No  Dinner
4         24.59  3.61     No  Dinner
..          ...   ...    ...     ...
239       29.03  5.92     No  Dinner
240       27.18  2.00    Yes  Dinner
241       22.67  2.00    Yes  Dinner
242       17.82  1.75     No  Dinner
243       18.78  3.00     No  Dinner

[244 rows x 4 columns]
```

열 이름의 리스트 없이 DataFrame을 호출하면 모든 열이 표시됩니다(SQL의 `*`와 비슷함).

SQL에서는 계산된 열을 추가할 수 있습니다.

```sql
SELECT *, tip/total_bill as tip_rate
FROM tips;
```

pandas에서는 DataFrame의 [`DataFrame.assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)") 메서드로 새 열을 덧붙일 수 있습니다.

```ipython
In [7]: tips.assign(tip_rate=tips["tip"] / tips["total_bill"])
Out[7]: 
     total_bill   tip     sex smoker   day    time  size  tip_rate
0         16.99  1.01  Female     No   Sun  Dinner     2  0.059447
1         10.34  1.66    Male     No   Sun  Dinner     3  0.160542
2         21.01  3.50    Male     No   Sun  Dinner     3  0.166587
3         23.68  3.31    Male     No   Sun  Dinner     2  0.139780
4         24.59  3.61  Female     No   Sun  Dinner     4  0.146808
..          ...   ...     ...    ...   ...     ...   ...       ...
239       29.03  5.92    Male     No   Sat  Dinner     3  0.203927
240       27.18  2.00  Female    Yes   Sat  Dinner     2  0.073584
241       22.67  2.00    Male    Yes   Sat  Dinner     2  0.088222
242       17.82  1.75    Male     No   Sat  Dinner     2  0.098204
243       18.78  3.00  Female     No  Thur  Dinner     2  0.159744

[244 rows x 8 columns]
```

## WHERE

SQL에서 필터링은 WHERE 절로 합니다.

```sql
SELECT *
FROM tips
WHERE time = 'Dinner';
```

DataFrame은 여러 방법으로 필터링할 수 있으며, 그중 가장 직관적인 방법은 [불리언 인덱싱](../../user_guide/indexing.md#indexing-boolean)을 사용하는 것입니다.

```ipython
In [8]: tips[tips["total_bill"] > 10]
Out[8]: 
     total_bill   tip     sex smoker   day    time  size
0         16.99  1.01  Female     No   Sun  Dinner     2
1         10.34  1.66    Male     No   Sun  Dinner     3
2         21.01  3.50    Male     No   Sun  Dinner     3
3         23.68  3.31    Male     No   Sun  Dinner     2
4         24.59  3.61  Female     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       29.03  5.92    Male     No   Sat  Dinner     3
240       27.18  2.00  Female    Yes   Sat  Dinner     2
241       22.67  2.00    Male    Yes   Sat  Dinner     2
242       17.82  1.75    Male     No   Sat  Dinner     2
243       18.78  3.00  Female     No  Thur  Dinner     2

[227 rows x 7 columns]
```

위 문장은 단순히 `True`/`False` 객체의 `Series`를 DataFrame에 전달해 `True`인 모든 행을 반환합니다.

```ipython
In [9]: is_dinner = tips["time"] == "Dinner"

In [10]: is_dinner
Out[10]: 
0      True
1      True
2      True
3      True
4      True
       ... 
239    True
240    True
241    True
242    True
243    True
Name: time, Length: 244, dtype: bool

In [11]: is_dinner.value_counts()
Out[11]: 
time
True     176
False     68
Name: count, dtype: int64

In [12]: tips[is_dinner]
Out[12]: 
     total_bill   tip     sex smoker   day    time  size
0         16.99  1.01  Female     No   Sun  Dinner     2
1         10.34  1.66    Male     No   Sun  Dinner     3
2         21.01  3.50    Male     No   Sun  Dinner     3
3         23.68  3.31    Male     No   Sun  Dinner     2
4         24.59  3.61  Female     No   Sun  Dinner     4
..          ...   ...     ...    ...   ...     ...   ...
239       29.03  5.92    Male     No   Sat  Dinner     3
240       27.18  2.00  Female    Yes   Sat  Dinner     2
241       22.67  2.00    Male    Yes   Sat  Dinner     2
242       17.82  1.75    Male     No   Sat  Dinner     2
243       18.78  3.00  Female     No  Thur  Dinner     2

[176 rows x 7 columns]
```

SQL의 `OR`와 `AND`처럼 `|`(`OR`)와 `&`(`AND`)를 사용해 DataFrame에 여러 조건을 전달할 수 있습니다.

저녁 식사에서 $5가 넘는 팁:

```sql
SELECT *
FROM tips
WHERE time = 'Dinner' AND tip > 5.00;
```

```ipython
In [13]: tips[(tips["time"] == "Dinner") & (tips["tip"] > 5.00)]
Out[13]: 
     total_bill    tip     sex smoker  day    time  size
23        39.42   7.58    Male     No  Sat  Dinner     4
44        30.40   5.60    Male     No  Sun  Dinner     4
47        32.40   6.00    Male     No  Sun  Dinner     4
52        34.81   5.20  Female     No  Sun  Dinner     4
59        48.27   6.73    Male     No  Sat  Dinner     4
116       29.93   5.07    Male     No  Sun  Dinner     4
155       29.85   5.14  Female     No  Sun  Dinner     5
170       50.81  10.00    Male    Yes  Sat  Dinner     3
172        7.25   5.15    Male    Yes  Sun  Dinner     2
181       23.33   5.65    Male    Yes  Sun  Dinner     2
183       23.17   6.50    Male    Yes  Sun  Dinner     4
211       25.89   5.16    Male    Yes  Sat  Dinner     4
212       48.33   9.00    Male     No  Sat  Dinner     4
214       28.17   6.50  Female    Yes  Sat  Dinner     3
239       29.03   5.92    Male     No  Sat  Dinner     3
```

일행이 5명 이상이거나 계산서 총액이 $45를 넘는 경우의 팁:

```sql
SELECT *
FROM tips
WHERE size >= 5 OR total_bill > 45;
```

```ipython
In [14]: tips[(tips["size"] >= 5) | (tips["total_bill"] > 45)]
Out[14]: 
     total_bill    tip     sex smoker   day    time  size
59        48.27   6.73    Male     No   Sat  Dinner     4
125       29.80   4.20  Female     No  Thur   Lunch     6
141       34.30   6.70    Male     No  Thur   Lunch     6
142       41.19   5.00    Male     No  Thur   Lunch     5
143       27.05   5.00  Female     No  Thur   Lunch     6
155       29.85   5.14  Female     No   Sun  Dinner     5
156       48.17   5.00    Male     No   Sun  Dinner     6
170       50.81  10.00    Male    Yes   Sat  Dinner     3
182       45.35   3.50    Male    Yes   Sun  Dinner     3
185       20.69   5.00    Male     No   Sun  Dinner     5
187       30.46   2.00    Male    Yes   Sun  Dinner     5
212       48.33   9.00    Male     No   Sat  Dinner     4
216       28.15   3.00    Male    Yes   Sat  Dinner     5
```

NULL 검사는 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")와 [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isna.html#pandas.Series.isna "(pandasref에서)") 메서드로 합니다.

```ipython
In [15]: frame = pd.DataFrame(
   ....:     {"col1": ["A", "B", np.nan, "C", "D"], "col2": ["F", np.nan, "G", "H", "I"]}
   ....: )
   ....: 

In [16]: frame
Out[16]: 
  col1 col2
0    A    F
1    B  NaN
2  NaN    G
3    C    H
4    D    I
```

위 DataFrame과 구조가 같은 테이블이 있다고 가정합시다. 다음 쿼리로 `col2`가 IS NULL인 레코드만 볼 수 있습니다.

```sql
SELECT *
FROM frame
WHERE col2 IS NULL;
```

```ipython
In [17]: frame[frame["col2"].isna()]
Out[17]: 
  col1 col2
1    B  NaN
```

`col1`이 IS NOT NULL인 항목은 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.notna.html#pandas.Series.notna "(pandasref에서)")로 가져올 수 있습니다.

```sql
SELECT *
FROM frame
WHERE col1 IS NOT NULL;
```

```ipython
In [18]: frame[frame["col1"].notna()]
Out[18]: 
  col1 col2
0    A    F
1    B  NaN
3    C    H
4    D    I
```

## GROUP BY

pandas에서 SQL의 `GROUP BY` 연산은 이름이 비슷한 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드로 수행합니다. [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)")는 일반적으로 데이터셋을 그룹으로 나누고, 어떤 함수(보통 집계)를 적용한 다음, 그룹을 다시 결합하는 과정을 가리킵니다.

흔한 SQL 연산은 데이터셋 전체에서 각 그룹의 레코드 수를 구하는 것입니다. 예를 들어 성별로 남긴 팁의 수를 구하는 쿼리는 다음과 같습니다.

```sql
SELECT sex, count(*)
FROM tips
GROUP BY sex;
/*
Female     87
Male      157
*/
```

대응하는 pandas 코드는 다음과 같습니다.

```ipython
In [19]: tips.groupby("sex").size()
Out[19]: 
sex
Female     87
Male      157
dtype: int64
```

pandas 코드에서 [`DataFrameGroupBy.count()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html#pandas.api.typing.DataFrameGroupBy.count "(pandasref에서)")가 아니라 [`DataFrameGroupBy.size()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.size.html#pandas.api.typing.DataFrameGroupBy.size "(pandasref에서)")를 사용했음에 주목하세요. [`DataFrameGroupBy.count()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html#pandas.api.typing.DataFrameGroupBy.count "(pandasref에서)")는 각 열에 함수를 적용해 각 열에서 `NOT NULL`인 레코드의 수를 반환하기 때문입니다.

```ipython
In [20]: tips.groupby("sex").count()
Out[20]: 
        total_bill  tip  smoker  day  time  size
sex                                             
Female          87   87      87   87    87    87
Male           157  157     157  157   157   157
```

또는 개별 열에 [`DataFrameGroupBy.count()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html#pandas.api.typing.DataFrameGroupBy.count "(pandasref에서)") 메서드를 적용할 수도 있습니다.

```ipython
In [21]: tips.groupby("sex")["total_bill"].count()
Out[21]: 
sex
Female     87
Male      157
Name: total_bill, dtype: int64
```

여러 함수를 한 번에 적용할 수도 있습니다. 예를 들어 요일별로 팁 금액이 어떻게 다른지 보고 싶다고 합시다. [`DataFrameGroupBy.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.agg.html#pandas.api.typing.DataFrameGroupBy.agg "(pandasref에서)")를 사용하면 특정 열에 어떤 함수를 적용할지 나타내는 딕셔너리를 그룹화된 DataFrame에 전달할 수 있습니다.

```sql
SELECT day, AVG(tip), COUNT(*)
FROM tips
GROUP BY day;
/*
Fri   2.734737   19
Sat   2.993103   87
Sun   3.255132   76
Thu  2.771452   62
*/
```

```ipython
In [22]: tips.groupby("day").agg({"tip": "mean", "day": "size"})
Out[22]: 
           tip  day
day                
Fri   2.734737   19
Sat   2.993103   87
Sun   3.255132   76
Thur  2.771452   62
```

둘 이상의 열로 그룹화하려면 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드에 열의 리스트를 전달합니다.

```sql
SELECT smoker, day, COUNT(*), AVG(tip)
FROM tips
GROUP BY smoker, day;
/*
smoker day
No     Fri      4  2.812500
       Sat     45  3.102889
       Sun     57  3.167895
       Thu    45  2.673778
Yes    Fri     15  2.714000
       Sat     42  2.875476
       Sun     19  3.516842
       Thu    17  3.030000
*/
```

```ipython
In [23]: tips.groupby(["smoker", "day"]).agg({"tip": ["size", "mean"]})
Out[23]: 
             tip          
            size      mean
smoker day                
No     Fri     4  2.812500
       Sat    45  3.102889
       Sun    57  3.167895
       Thur   45  2.673778
Yes    Fri    15  2.714000
       Sat    42  2.875476
       Sun    19  3.516842
       Thur   17  3.030000
```

## JOIN

`JOIN`은 [`join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")이나 [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")로 수행할 수 있습니다. 기본적으로 [`join()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.join.html#pandas.DataFrame.join "(pandasref에서)")은 인덱스를 기준으로 DataFrame을 조인합니다. 각 메서드에는 수행할 조인의 종류(`LEFT`, `RIGHT`, `INNER`, `FULL`)나 조인할 열(열 이름 또는 인덱스)을 지정하는 매개변수가 있습니다.

경고

두 키 열 모두에 키가 null 값인 행이 있으면 그 행들은 서로 일치하는 것으로 처리됩니다. 이는 일반적인 SQL 조인 동작과 다르며 예상치 못한 결과로 이어질 수 있습니다.

```ipython
In [24]: df1 = pd.DataFrame({"key": ["A", "B", "C", "D"], "value": np.random.randn(4)})

In [25]: df2 = pd.DataFrame({"key": ["B", "D", "D", "E"], "value": np.random.randn(4)})
```

우리 DataFrame과 이름과 구조가 같은 데이터베이스 테이블 두 개가 있다고 가정합시다.

이제 여러 종류의 `JOIN`을 살펴봅시다.

### INNER JOIN

```sql
SELECT *
FROM df1
INNER JOIN df2
  ON df1.key = df2.key;
```

```ipython
# merge performs an INNER JOIN by default
In [26]: pd.merge(df1, df2, on="key")
Out[26]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209
```

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 한 DataFrame의 열을 다른 DataFrame의 인덱스와 조인하려는 경우를 위한 매개변수도 제공합니다.

```ipython
In [27]: indexed_df2 = df2.set_index("key")

In [28]: pd.merge(df1, indexed_df2, left_on="key", right_index=True)
Out[28]: 
  key   value_x   value_y
1   B -0.282863  1.212112
3   D -1.135632 -0.173215
3   D -1.135632  0.119209
```

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 열 이름의 리스트를 전달해 여러 열로 조인하는 것도 지원합니다.

```sql
SELECT *
FROM df1_multi
INNER JOIN df2_multi
  ON df1_multi.key1 = df2_multi.key1
    AND df1_multi.key2 = df2_multi.key2;
```

```ipython
In [29]: df1_multi = pd.DataFrame({
   ....:     "key1": ["A", "B", "C", "D"],
   ....:     "key2": [1, 2, 3, 4],
   ....:     "value": np.random.randn(4)
   ....: })
   ....: 

In [30]: df2_multi = pd.DataFrame({
   ....:     "key1": ["B", "D", "D", "E"],
   ....:     "key2": [2, 4, 4, 5],
   ....:     "value": np.random.randn(4)
   ....: })
   ....: 

In [31]: pd.merge(df1_multi, df2_multi, on=["key1", "key2"])
Out[31]: 
  key1  key2   value_x   value_y
0    B     2 -2.104569  0.721555
1    D     4  1.071804 -0.706771
2    D     4  1.071804 -1.039575
```

DataFrame마다 열 이름이 다르면 on 대신 left_on과 right_on을 사용할 수 있습니다.

```ipython
In [32]: df2_multi = pd.DataFrame({
   ....:     "key_1": ["B", "D", "D", "E"],
   ....:     "key_2": [2, 4, 4, 5],
   ....:     "value": np.random.randn(4)
   ....: })
   ....: 

In [33]: pd.merge(df1_multi, df2_multi, left_on=["key1", "key2"], right_on=["key_1", "key_2"])
Out[33]: 
  key1  key2   value_x key_1  key_2   value_y
0    B     2 -2.104569     B      2 -0.424972
1    D     4  1.071804     D      4  0.567020
2    D     4  1.071804     D      4  0.276232
```

### LEFT OUTER JOIN

`df1`의 모든 레코드를 표시합니다.

```sql
SELECT *
FROM df1
LEFT OUTER JOIN df2
  ON df1.key = df2.key;
```

```ipython
In [34]: pd.merge(df1, df2, on="key", how="left")
Out[34]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
```

### RIGHT JOIN

`df2`의 모든 레코드를 표시합니다.

```sql
SELECT *
FROM df1
RIGHT OUTER JOIN df2
  ON df1.key = df2.key;
```

```ipython
In [35]: pd.merge(df1, df2, on="key", how="right")
Out[35]: 
  key   value_x   value_y
0   B -0.282863  1.212112
1   D -1.135632 -0.173215
2   D -1.135632  0.119209
3   E       NaN -1.044236
```

### FULL JOIN

pandas는 조인한 열에 일치하는 항목이 있든 없든 데이터셋의 양쪽을 모두 표시하는 `FULL JOIN`도 허용합니다. 이 글을 쓰는 시점에 `FULL JOIN`은 모든 RDBMS에서 지원되지는 않습니다(MySQL).

두 테이블의 모든 레코드를 표시합니다.

```sql
SELECT *
FROM df1
FULL OUTER JOIN df2
  ON df1.key = df2.key;
```

```ipython
In [36]: pd.merge(df1, df2, on="key", how="outer")
Out[36]: 
  key   value_x   value_y
0   A  0.469112       NaN
1   B -0.282863  1.212112
2   C -1.509059       NaN
3   D -1.135632 -0.173215
4   D -1.135632  0.119209
5   E       NaN -1.044236
```

## UNION

`UNION ALL`은 [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")으로 수행할 수 있습니다.

```ipython
In [37]: df1 = pd.DataFrame(
   ....:     {"city": ["Chicago", "San Francisco", "New York City"], "rank": range(1, 4)}
   ....: )
   ....: 

In [38]: df2 = pd.DataFrame(
   ....:     {"city": ["Chicago", "Boston", "Los Angeles"], "rank": [1, 4, 5]}
   ....: )
   ....:
```

```sql
SELECT city, rank
FROM df1
UNION ALL
SELECT city, rank
FROM df2;
/*
         city  rank
      Chicago     1
San Francisco     2
New York City     3
      Chicago     1
       Boston     4
  Los Angeles     5
*/
```

```ipython
In [39]: pd.concat([df1, df2])
Out[39]: 
            city  rank
0        Chicago     1
1  San Francisco     2
2  New York City     3
0        Chicago     1
1         Boston     4
2    Los Angeles     5
```

SQL의 `UNION`은 `UNION ALL`과 비슷하지만 중복 행을 제거합니다.

```sql
SELECT city, rank
FROM df1
UNION
SELECT city, rank
FROM df2;
-- notice that there is only one Chicago record this time
/*
         city  rank
      Chicago     1
San Francisco     2
New York City     3
       Boston     4
  Los Angeles     5
*/
```

pandas에서는 [`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")을 [`drop_duplicates()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop_duplicates.html#pandas.DataFrame.drop_duplicates "(pandasref에서)")와 함께 사용할 수 있습니다.

```ipython
In [40]: pd.concat([df1, df2]).drop_duplicates()
Out[40]: 
            city  rank
0        Chicago     1
1  San Francisco     2
2  New York City     3
1         Boston     4
2    Los Angeles     5
```

## LIMIT

```sql
SELECT * FROM tips
LIMIT 10;
```

```ipython
In [41]: tips.head(10)
Out[41]: 
   total_bill   tip     sex smoker  day    time  size
0       16.99  1.01  Female     No  Sun  Dinner     2
1       10.34  1.66    Male     No  Sun  Dinner     3
2       21.01  3.50    Male     No  Sun  Dinner     3
3       23.68  3.31    Male     No  Sun  Dinner     2
4       24.59  3.61  Female     No  Sun  Dinner     4
5       25.29  4.71    Male     No  Sun  Dinner     4
6        8.77  2.00    Male     No  Sun  Dinner     2
7       26.88  3.12    Male     No  Sun  Dinner     4
8       15.04  1.96    Male     No  Sun  Dinner     2
9       14.78  3.23    Male     No  Sun  Dinner     2
```

## 일부 SQL 분석 함수와 집계 함수에 대응하는 pandas 기능

### 오프셋이 있는 상위 n개 행

```sql
-- MySQL
SELECT * FROM tips
ORDER BY tip DESC
LIMIT 10 OFFSET 5;
```

```ipython
In [42]: tips.nlargest(10 + 5, columns="tip").tail(10)
Out[42]: 
     total_bill   tip     sex smoker   day    time  size
183       23.17  6.50    Male    Yes   Sun  Dinner     4
214       28.17  6.50  Female    Yes   Sat  Dinner     3
47        32.40  6.00    Male     No   Sun  Dinner     4
239       29.03  5.92    Male     No   Sat  Dinner     3
88        24.71  5.85    Male     No  Thur   Lunch     2
181       23.33  5.65    Male    Yes   Sun  Dinner     2
44        30.40  5.60    Male     No   Sun  Dinner     4
52        34.81  5.20  Female     No   Sun  Dinner     4
85        34.83  5.17  Female     No  Thur   Lunch     4
211       25.89  5.16    Male    Yes   Sat  Dinner     4
```

### 그룹별 상위 n개 행

```sql
-- Oracle's ROW_NUMBER() analytic function
SELECT * FROM (
  SELECT
    t.*,
    ROW_NUMBER() OVER(PARTITION BY day ORDER BY total_bill DESC) AS rn
  FROM tips t
)
WHERE rn < 3
ORDER BY day, rn;
```

```ipython
In [43]: (
   ....:     tips.assign(
   ....:         rn=tips.sort_values(["total_bill"], ascending=False)
   ....:         .groupby(["day"])
   ....:         .cumcount()
   ....:         + 1
   ....:     )
   ....:     .query("rn < 3")
   ....:     .sort_values(["day", "rn"])
   ....: )
   ....: 
Out[43]: 
     total_bill    tip     sex smoker   day    time  size  rn
95        40.17   4.73    Male    Yes   Fri  Dinner     4   1
90        28.97   3.00    Male    Yes   Fri  Dinner     2   2
170       50.81  10.00    Male    Yes   Sat  Dinner     3   1
212       48.33   9.00    Male     No   Sat  Dinner     4   2
156       48.17   5.00    Male     No   Sun  Dinner     6   1
182       45.35   3.50    Male    Yes   Sun  Dinner     3   2
197       43.11   5.00  Female    Yes  Thur   Lunch     4   1
142       41.19   5.00    Male     No  Thur   Lunch     5   2
```

`rank(method='first')` 함수를 사용한 같은 작업

```ipython
In [44]: (
   ....:     tips.assign(
   ....:         rnk=tips.groupby(["day"])["total_bill"].rank(
   ....:             method="first", ascending=False
   ....:         )
   ....:     )
   ....:     .query("rnk < 3")
   ....:     .sort_values(["day", "rnk"])
   ....: )
   ....: 
Out[44]: 
     total_bill    tip     sex smoker   day    time  size  rnk
95        40.17   4.73    Male    Yes   Fri  Dinner     4  1.0
90        28.97   3.00    Male    Yes   Fri  Dinner     2  2.0
170       50.81  10.00    Male    Yes   Sat  Dinner     3  1.0
212       48.33   9.00    Male     No   Sat  Dinner     4  2.0
156       48.17   5.00    Male     No   Sun  Dinner     6  1.0
182       45.35   3.50    Male    Yes   Sun  Dinner     3  2.0
197       43.11   5.00  Female    Yes  Thur   Lunch     4  1.0
142       41.19   5.00    Male     No  Thur   Lunch     5  2.0
```

```sql
-- Oracle's RANK() analytic function
SELECT * FROM (
  SELECT
    t.*,
    RANK() OVER(PARTITION BY sex ORDER BY tip) AS rnk
  FROM tips t
  WHERE tip < 2
)
WHERE rnk < 3
ORDER BY sex, rnk;
```

(tips < 2)인 팁에 대해 성별 그룹마다 (rank < 3)인 팁을 찾아봅시다. `rank(method='min')` 함수를 사용하면 같은 `tip`에 대해 `rnk_min`이 같게 유지된다는 점에 주목하세요(Oracle의 `RANK()` 함수처럼)

```ipython
In [45]: (
   ....:     tips[tips["tip"] < 2]
   ....:     .assign(rnk_min=tips.groupby(["sex"])["tip"].rank(method="min"))
   ....:     .query("rnk_min < 3")
   ....:     .sort_values(["sex", "rnk_min"])
   ....: )
   ....: 
Out[45]: 
     total_bill   tip     sex smoker  day    time  size  rnk_min
67         3.07  1.00  Female    Yes  Sat  Dinner     1      1.0
92         5.75  1.00  Female    Yes  Fri  Dinner     2      1.0
111        7.25  1.00  Female     No  Sat  Dinner     1      1.0
236       12.60  1.00    Male    Yes  Sat  Dinner     2      1.0
237       32.83  1.17    Male    Yes  Sat  Dinner     2      2.0
```

## UPDATE

```sql
UPDATE tips
SET tip = tip*2
WHERE tip < 2;
```

```ipython
In [46]: tips.loc[tips["tip"] < 2, "tip"] *= 2
```

## DELETE

```sql
DELETE FROM tips
WHERE tip > 9;
```

pandas에서는 제거할 행을 삭제하는 대신 남길 행을 선택합니다.

```ipython
In [47]: tips = tips.loc[tips["tip"] <= 9]
```
