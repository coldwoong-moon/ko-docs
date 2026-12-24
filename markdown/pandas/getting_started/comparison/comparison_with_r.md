<!-- 원문: https://pandas.pydata.org/docs/getting_started/comparison/comparison_with_r.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# R / R 라이브러리와의 비교

pandas는 사람들이 [R](https://www.r-project.org/)을 사용하는 목적인 데이터 조작과 분석 기능을 많이 제공하는 것을 목표로 하므로, 이 페이지는 pandas와 관련지어 [R 언어](https://en.wikipedia.org/wiki/R_(programming_language))와 그 많은 서드 파티 라이브러리를 더 자세히 살펴보기 위해 시작되었습니다. R 및 CRAN 라이브러리와 비교할 때 우리는 다음 사항에 관심을 둡니다.

- **기능 / 유연성**: 각 도구로 할 수 있는 것과 할 수 없는 것
- **성능**: 연산이 얼마나 빠른가. 구체적인 수치나 벤치마크가 바람직합니다
- **사용 편의성**: 어느 도구가 사용하기 더 쉽거나 어려운가(코드를 나란히 비교해 직접 판단해야 할 수도 있습니다)

이 페이지는 이러한 R 패키지 사용자를 위한 일종의 번역 안내서 역할도 합니다.

## 빠른 참조

먼저 [dplyr](https://cran.r-project.org/web/packages/dplyr/index.html)를 사용한 일반적인 R 연산과 그에 대응하는 pandas 연산을 짝지은 빠른 참조 안내로 시작하겠습니다.

### 쿼리, 필터링, 표본 추출

| R | pandas |
| --- | --- |
| `dim(df)` | `df.shape` |
| `head(df)` | `df.head()` |
| `slice(df, 1:10)` | `df.iloc[:9]` |
| `filter(df, col1 == 1, col2 == 1)` | `df.query('col1 == 1 & col2 == 1')` |
| `df[df$col1 == 1 & df$col2 == 1,]` | `df[(df.col1 == 1) & (df.col2 == 1)]` |
| `select(df, col1, col2)` | `df[['col1', 'col2']]` |
| `select(df, col1:col3)` | `df.loc[:, 'col1':'col3']` |
| `select(df, -(col1:col3))` | `df.drop(cols_to_drop, axis=1)`. 단, [[1]](#select-range) 참고 |
| `distinct(select(df, col1))` | `df[['col1']].drop_duplicates()` |
| `distinct(select(df, col1, col2))` | `df[['col1', 'col2']].drop_duplicates()` |
| `sample_n(df, 10)` | `df.sample(n=10)` |
| `sample_frac(df, 0.01)` | `df.sample(frac=0.01)` |

[[1](#id1)]

열의 하위 범위를 나타내는 R의 단축 표기(`select(df, col1:col3)`)는 열의 리스트가 있다면 pandas에서도 `df[cols[1:3]]`나 `df.drop(cols[1:3])`처럼 깔끔하게 할 수 있지만, 열 이름으로 하기에는 조금 지저분합니다.

### 정렬

| R | pandas |
| --- | --- |
| `arrange(df, col1, col2)` | `df.sort_values(['col1', 'col2'])` |
| `arrange(df, desc(col1))` | `df.sort_values('col1', ascending=False)` |

### 변환

| R | pandas |
| --- | --- |
| `select(df, col_one = col1)` | `df.rename(columns={'col1': 'col_one'})['col_one']` |
| `rename(df, col_one = col1)` | `df.rename(columns={'col1': 'col_one'})` |
| `mutate(df, c=a-b)` | `df.assign(c=df['a']-df['b'])` |

### 그룹화와 요약

| R | pandas |
| --- | --- |
| `summary(df)` | `df.describe()` |
| `gdf <- group_by(df, col1)` | `gdf = df.groupby('col1')` |
| `summarise(gdf, avg=mean(col1, na.rm=TRUE))` | `df.groupby('col1').agg({'col1': 'mean'})` |
| `summarise(gdf, total=sum(col1))` | `df.groupby('col1').sum()` |

## 기본 R

### R의 [c](https://stat.ethz.ch/R-manual/R-patched/library/base/html/c.html)로 슬라이싱하기

R에서는 `data.frame`의 열에 이름으로 쉽게 접근할 수 있습니다

```r
df <- data.frame(a=rnorm(5), b=rnorm(5), c=rnorm(5), d=rnorm(5), e=rnorm(5))
df[, c("a", "c", "e")]
```

또는 정수 위치로 접근할 수도 있습니다

```r
df <- data.frame(matrix(rnorm(1000), ncol=100))
df[, c(1:10, 25:30, 40, 50:100)]
```

pandas에서 이름으로 여러 열을 선택하는 일은 간단합니다

```ipython
In [1]: df = pd.DataFrame(np.random.randn(10, 3), columns=list("abc"))

In [2]: df[["a", "c"]]
Out[2]: 
          a         c
0  0.469112 -1.509059
1 -1.135632 -0.173215
2  0.119209 -0.861849
3 -2.104569  1.071804
4  0.721555 -1.039575
5  0.271860  0.567020
6  0.276232 -0.673690
7  0.113648  0.524988
8  0.404705 -1.715002
9 -1.039268 -1.157892

In [3]: df.loc[:, ["a", "c"]]
Out[3]: 
          a         c
0  0.469112 -1.509059
1 -1.135632 -0.173215
2  0.119209 -0.861849
3 -2.104569  1.071804
4  0.721555 -1.039575
5  0.271860  0.567020
6  0.276232 -0.673690
7  0.113648  0.524988
8  0.404705 -1.715002
9 -1.039268 -1.157892
```

정수 위치로 연속하지 않은 여러 열을 선택하려면 `iloc` 인덱서 어트리뷰트와 `numpy.r_`을 조합하면 됩니다.

```ipython
In [4]: named = list("abcdefg")

In [5]: n = 30

In [6]: columns = named + np.arange(len(named), n).tolist()

In [7]: df = pd.DataFrame(np.random.randn(n, n), columns=columns)

In [8]: df.iloc[:, np.r_[:10, 24:30]]
Out[8]: 
           a         b         c  ...        27        28        29
0  -1.344312  0.844885  1.075770  ...  0.813850  0.132003 -0.827317
1  -0.076467 -1.187678  1.130127  ...  0.149748 -0.732339  0.687738
2   0.176444  0.403310 -0.154951  ... -0.493662  0.600178  0.274230
3   0.132885 -0.023688  2.410179  ...  0.109121  1.126203 -0.977349
4   1.474071 -0.064034 -1.282782  ... -0.858447  0.306996 -0.028665
..       ...       ...       ...  ...       ...       ...       ...
25  1.492125 -0.068190  0.681456  ...  0.428572  0.880609  0.487645
26  0.725238  0.624607 -0.141185  ...  1.008500  1.424017  0.717110
27  1.262419  1.950057  0.301038  ...  1.007824  2.826008  1.458383
28 -1.585746 -0.899734  0.921494  ...  0.577223 -1.088417  0.326687
29 -0.986248  0.169729 -1.158091  ... -2.013086 -1.602549  0.333109

[30 rows x 16 columns]
```

### [`aggregate`](https://stat.ethz.ch/R-manual/R-patched/library/stats/html/aggregate.html)

R에서는 데이터를 부분집합으로 나누고 각각의 평균을 계산하고 싶을 수 있습니다. `df`라는 data.frame을 사용해 `by1`과 `by2` 그룹으로 나누는 예는 다음과 같습니다.

```r
df <- data.frame(
  v1 = c(1,3,5,7,8,3,5,NA,4,5,7,9),
  v2 = c(11,33,55,77,88,33,55,NA,44,55,77,99),
  by1 = c("red", "blue", 1, 2, NA, "big", 1, 2, "red", 1, NA, 12),
  by2 = c("wet", "dry", 99, 95, NA, "damp", 95, 99, "red", 99, NA, NA))
aggregate(x=df[, c("v1", "v2")], by=list(mydf2$by1, mydf2$by2), FUN = mean)
```

[`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드는 기본 R의 `aggregate` 함수와 비슷합니다.

```ipython
In [9]: df = pd.DataFrame(
   ...:     {
   ...:         "v1": [1, 3, 5, 7, 8, 3, 5, np.nan, 4, 5, 7, 9],
   ...:         "v2": [11, 33, 55, 77, 88, 33, 55, np.nan, 44, 55, 77, 99],
   ...:         "by1": ["red", "blue", 1, 2, np.nan, "big", 1, 2, "red", 1, np.nan, 12],
   ...:         "by2": [
   ...:             "wet",
   ...:             "dry",
   ...:             99,
   ...:             95,
   ...:             np.nan,
   ...:             "damp",
   ...:             95,
   ...:             99,
   ...:             "red",
   ...:             99,
   ...:             np.nan,
   ...:             np.nan,
   ...:         ],
   ...:     }
   ...: )
   ...: 

In [10]: g = df.groupby(["by1", "by2"])

In [11]: g[["v1", "v2"]].mean()
Out[11]: 
            v1    v2
by1  by2            
1    95    5.0  55.0
     99    5.0  55.0
2    95    7.0  77.0
     99    NaN   NaN
big  damp  3.0  33.0
blue dry   3.0  33.0
red  red   4.0  44.0
     wet   1.0  11.0
```

자세한 내용과 예제는 [groupby 문서](../../user_guide/groupby.md#groupby-split)를 참고하세요.

### [`match` / `%in%`](https://stat.ethz.ch/R-manual/R-patched/library/base/html/match.html)

R에서 데이터를 선택하는 흔한 방법은 `match` 함수로 정의된 `%in%`를 사용하는 것입니다. `%in%` 연산자는 일치하는 항목이 있는지를 나타내는 논리 벡터를 반환하는 데 사용됩니다.

```r
s <- 0:4
s %in% c(2,4)
```

[`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.isin.html#pandas.DataFrame.isin "(pandasref에서)") 메서드는 R의 `%in%` 연산자와 비슷합니다.

```ipython
In [12]: s = pd.Series(np.arange(5), dtype=np.float32)

In [13]: s.isin([2, 4])
Out[13]: 
0    False
1    False
2     True
3    False
4     True
dtype: bool
```

`match` 함수는 두 번째 인수에서 첫 번째 인수와 일치하는 항목의 위치 벡터를 반환합니다.

```r
s <- 0:4
match(s, c(2,4))
```

자세한 내용과 예제는 [재구성 문서](../../user_guide/indexing.md#indexing-basics-indexing-isin)를 참고하세요.

### [`tapply`](https://stat.ethz.ch/R-manual/R-patched/library/base/html/tapply.html)

`tapply`는 `aggregate`와 비슷하지만, 하위 클래스의 크기가 불규칙할 수 있으므로 데이터가 길이가 들쭉날쭉한 배열에 있어도 됩니다. `baseball`이라는 data.frame을 사용해 배열 `team`을 기준으로 정보를 가져오는 예는 다음과 같습니다.

```r
baseball <-
  data.frame(team = gl(5, 5,
             labels = paste("Team", LETTERS[1:5])),
             player = sample(letters, 25),
             batting.average = runif(25, .200, .400))

tapply(baseball$batting.average, baseball.example$team,
       max)
```

pandas에서는 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)") 메서드로 이를 처리할 수 있습니다.

```ipython
In [14]: import random

In [15]: import string

In [16]: baseball = pd.DataFrame(
   ....:     {
   ....:         "team": ["team %d" % (x + 1) for x in range(5)] * 5,
   ....:         "player": random.sample(list(string.ascii_lowercase), 25),
   ....:         "batting avg": np.random.uniform(0.200, 0.400, 25),
   ....:     }
   ....: )
   ....: 

In [17]: baseball.pivot_table(values="batting avg", columns="team", aggfunc="max")
Out[17]: 
team           team 1    team 2    team 3    team 4    team 5
batting avg  0.352134  0.295327  0.397191  0.394457  0.396194
```

자세한 내용과 예제는 [재구성 문서](../../user_guide/reshaping.md#reshaping-pivot)를 참고하세요.

### [`subset`](https://stat.ethz.ch/R-manual/R-patched/library/base/html/subset.html)

[`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)") 메서드는 기본 R의 `subset` 함수와 비슷합니다. R에서는 한 열의 값이 다른 열의 값보다 작은 `data.frame`의 행을 가져오고 싶을 수 있습니다.

```r
df <- data.frame(a=rnorm(10), b=rnorm(10))
subset(df, a <= b)
df[df$a <= df$b,]  # note the comma
```

pandas에서 부분 선택을 하는 방법은 몇 가지가 있습니다. [`query()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.query.html#pandas.DataFrame.query "(pandasref에서)")를 사용하거나, 표준 불리언 인덱싱처럼 인덱스/슬라이스인 것처럼 표현식을 전달할 수 있습니다.

```ipython
In [18]: df = pd.DataFrame({"a": np.random.randn(10), "b": np.random.randn(10)})

In [19]: df.query("a <= b")
Out[19]: 
          a         b
1  0.174950  0.552887
2 -0.023167  0.148084
3 -0.495291 -0.300218
4 -0.860736  0.197378
5 -1.134146  1.720780
7 -0.290098  0.083515
8  0.238636  0.946550

In [20]: df[df["a"] <= df["b"]]
Out[20]: 
          a         b
1  0.174950  0.552887
2 -0.023167  0.148084
3 -0.495291 -0.300218
4 -0.860736  0.197378
5 -1.134146  1.720780
7 -0.290098  0.083515
8  0.238636  0.946550

In [21]: df.loc[df["a"] <= df["b"]]
Out[21]: 
          a         b
1  0.174950  0.552887
2 -0.023167  0.148084
3 -0.495291 -0.300218
4 -0.860736  0.197378
5 -1.134146  1.720780
7 -0.290098  0.083515
8  0.238636  0.946550
```

자세한 내용과 예제는 [query 문서](../../user_guide/indexing.md#indexing-query)를 참고하세요.

### [`with`](https://stat.ethz.ch/R-manual/R-patched/library/base/html/with.html)

R에서 `a`와 `b` 열이 있는 `df`라는 data.frame을 사용하는 표현식은 `with`로 다음과 같이 평가합니다.

```r
df <- data.frame(a=rnorm(10), b=rnorm(10))
with(df, a + b)
df$a + df$b  # same as the previous expression
```

pandas에서 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)") 메서드를 사용한 동등한 표현식은 다음과 같습니다.

```ipython
In [22]: df = pd.DataFrame({"a": np.random.randn(10), "b": np.random.randn(10)})

In [23]: df.eval("a + b")
Out[23]: 
0   -0.091430
1   -2.483890
2   -0.252728
3   -0.626444
4   -0.261740
5    2.149503
6   -0.332214
7    0.799331
8   -2.377245
9    2.104677
dtype: float64

In [24]: df["a"] + df["b"]  # same as the previous expression
Out[24]: 
0   -0.091430
1   -2.483890
2   -0.252728
3   -0.626444
4   -0.261740
5    2.149503
6   -0.332214
7    0.799331
8   -2.377245
9    2.104677
dtype: float64
```

경우에 따라 [`eval()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.eval.html#pandas.DataFrame.eval "(pandasref에서)")은 순수 Python으로 평가하는 것보다 훨씬 빠릅니다. 자세한 내용과 예제는 [eval 문서](../../user_guide/enhancingperf.md#enhancingperf-eval)를 참고하세요.

## plyr

`plyr`는 데이터 분석을 위한 분할-적용-결합 전략용 R 라이브러리입니다. 함수들은 R의 세 가지 자료 구조, 즉 `arrays`를 뜻하는 `a`, `lists`를 뜻하는 `l`, `data.frame`을 뜻하는 `d`를 중심으로 구성됩니다. 아래 표는 이러한 자료 구조를 Python에서 어떻게 대응시킬 수 있는지 보여 줍니다.

| R | Python |
| --- | --- |
| array | list |
| lists | 객체의 딕셔너리 또는 리스트 |
| data.frame | dataframe |

### ddply

R에서 `df`라는 data.frame을 사용해 `x`를 `month`별로 요약하는 표현식은 다음과 같습니다.

```r
require(plyr)
df <- data.frame(
  x = runif(120, 1, 168),
  y = runif(120, 7, 334),
  z = runif(120, 1.7, 20.7),
  month = rep(c(5,6,7,8),30),
  week = sample(1:4, 120, TRUE)
)

ddply(df, .(month, week), summarize,
      mean = round(mean(x), 2),
      sd = round(sd(x), 2))
```

pandas에서 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드를 사용한 동등한 표현식은 다음과 같습니다.

```ipython
In [25]: df = pd.DataFrame(
   ....:     {
   ....:         "x": np.random.uniform(1.0, 168.0, 120),
   ....:         "y": np.random.uniform(7.0, 334.0, 120),
   ....:         "z": np.random.uniform(1.7, 20.7, 120),
   ....:         "month": [5, 6, 7, 8] * 30,
   ....:         "week": np.random.randint(1, 4, 120),
   ....:     }
   ....: )
   ....: 

In [26]: grouped = df.groupby(["month", "week"])

In [27]: grouped["x"].agg(["mean", "std"])
Out[27]: 
                  mean        std
month week                       
5     1      63.653367  40.601965
      2      78.126605  53.342400
      3      92.091886  57.630110
6     1      81.747070  54.339218
      2      70.971205  54.687287
      3     100.968344  54.010081
7     1      61.576332  38.844274
      2      61.733510  48.209013
      3      71.688795  37.595638
8     1      62.741922  34.618153
      2      91.774627  49.790202
      3      73.936856  60.773900
```

자세한 내용과 예제는 [groupby 문서](../../user_guide/groupby.md#groupby-aggregate)를 참고하세요.

## reshape / reshape2

### meltarray

R에서 `a`라는 3차원 배열을 data.frame으로 녹이는(melt) 표현식은 다음과 같습니다.

```r
a <- array(c(1:23, NA), c(2,3,4))
data.frame(melt(a))
```

Python에서는 `a`가 리스트이므로 간단히 리스트 컴프리헨션을 사용할 수 있습니다.

```ipython
In [28]: a = np.array(list(range(1, 24)) + [np.nan]).reshape(2, 3, 4)

In [29]: pd.DataFrame([tuple(list(x) + [val]) for x, val in np.ndenumerate(a)])
Out[29]: 
    0  1  2     3
0   0  0  0   1.0
1   0  0  1   2.0
2   0  0  2   3.0
3   0  0  3   4.0
4   0  1  0   5.0
.. .. .. ..   ...
19  1  1  3  20.0
20  1  2  0  21.0
21  1  2  1  22.0
22  1  2  2  23.0
23  1  2  3   NaN

[24 rows x 4 columns]
```

### meltlist

R에서 `a`라는 리스트를 data.frame으로 녹이는 표현식은 다음과 같습니다.

```r
a <- as.list(c(1:4, NA))
data.frame(melt(a))
```

Python에서 이 리스트는 튜플의 리스트이므로, [`DataFrame()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 메서드가 이를 필요한 대로 데이터프레임으로 변환합니다.

```ipython
In [30]: a = list(enumerate(list(range(1, 5)) + [np.nan]))

In [31]: pd.DataFrame(a)
Out[31]: 
   0    1
0  0  1.0
1  1  2.0
2  2  3.0
3  3  4.0
4  4  NaN
```

자세한 내용과 예제는 [자료 구조 소개 문서](../../user_guide/dsintro.md#dsintro)를 참고하세요.

### meltdf

R에서 `cheese`라는 data.frame을 재구성하는 표현식은 다음과 같습니다.

```r
cheese <- data.frame(
  first = c('John', 'Mary'),
  last = c('Doe', 'Bo'),
  height = c(5.5, 6.0),
  weight = c(130, 150)
)
melt(cheese, id=c("first", "last"))
```

Python에서는 [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)") 메서드가 R의 해당 기능에 대응합니다.

```ipython
In [32]: cheese = pd.DataFrame(
   ....:     {
   ....:         "first": ["John", "Mary"],
   ....:         "last": ["Doe", "Bo"],
   ....:         "height": [5.5, 6.0],
   ....:         "weight": [130, 150],
   ....:     }
   ....: )
   ....: 

In [33]: pd.melt(cheese, id_vars=["first", "last"])
Out[33]: 
  first last variable  value
0  John  Doe   height    5.5
1  Mary   Bo   height    6.0
2  John  Doe   weight  130.0
3  Mary   Bo   weight  150.0

In [34]: cheese.set_index(["first", "last"]).stack()  # alternative way
Out[34]: 
first  last        
John   Doe   height      5.5
             weight    130.0
Mary   Bo    height      6.0
             weight    150.0
dtype: float64
```

자세한 내용과 예제는 [재구성 문서](../../user_guide/reshaping.md#reshaping-melt)를 참고하세요.

### cast

R에서 `acast`는 `df`라는 data.frame을 더 높은 차원의 배열로 바꾸는 표현식입니다.

```r
df <- data.frame(
  x = runif(12, 1, 168),
  y = runif(12, 7, 334),
  z = runif(12, 1.7, 20.7),
  month = rep(c(5,6,7),4),
  week = rep(c(1,2), 6)
)

mdf <- melt(df, id=c("month", "week"))
acast(mdf, week ~ month ~ variable, mean)
```

Python에서 가장 좋은 방법은 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")을 사용하는 것입니다.

```ipython
In [35]: df = pd.DataFrame(
   ....:     {
   ....:         "x": np.random.uniform(1.0, 168.0, 12),
   ....:         "y": np.random.uniform(7.0, 334.0, 12),
   ....:         "z": np.random.uniform(1.7, 20.7, 12),
   ....:         "month": [5, 6, 7] * 4,
   ....:         "week": [1, 2] * 6,
   ....:     }
   ....: )
   ....: 

In [36]: mdf = pd.melt(df, id_vars=["month", "week"])

In [37]: pd.pivot_table(
   ....:     mdf,
   ....:     values="value",
   ....:     index=["variable", "week"],
   ....:     columns=["month"],
   ....:     aggfunc="mean",
   ....: )
   ....: 
Out[37]: 
month                  5           6           7
variable week                                   
x        1     93.888747   98.762034   55.219673
         2     94.391427   38.112932   83.942781
y        1     94.306912  279.454811  227.840449
         2     87.392662  193.028166  173.899260
z        1     11.016009   10.079307   16.170549
         2      8.476111   17.638509   19.003494
```

R에서 `df`라는 data.frame을 사용해 `Animal`과 `FeedType`을 기준으로 정보를 집계하는 `dcast`도 마찬가지입니다.

```r
df <- data.frame(
  Animal = c('Animal1', 'Animal2', 'Animal3', 'Animal2', 'Animal1',
             'Animal2', 'Animal3'),
  FeedType = c('A', 'B', 'A', 'A', 'B', 'B', 'A'),
  Amount = c(10, 7, 4, 2, 5, 6, 2)
)

dcast(df, Animal ~ FeedType, sum, fill=NaN)
# Alternative method using base R
with(df, tapply(Amount, list(Animal, FeedType), sum))
```

Python에서는 두 가지 방법으로 접근할 수 있습니다. 첫째, 위와 비슷하게 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")을 사용합니다.

```ipython
In [38]: df = pd.DataFrame(
   ....:     {
   ....:         "Animal": [
   ....:             "Animal1",
   ....:             "Animal2",
   ....:             "Animal3",
   ....:             "Animal2",
   ....:             "Animal1",
   ....:             "Animal2",
   ....:             "Animal3",
   ....:         ],
   ....:         "FeedType": ["A", "B", "A", "A", "B", "B", "A"],
   ....:         "Amount": [10, 7, 4, 2, 5, 6, 2],
   ....:     }
   ....: )
   ....: 

In [39]: df.pivot_table(values="Amount", index="Animal", columns="FeedType", aggfunc="sum")
Out[39]: 
FeedType     A     B
Animal              
Animal1   10.0   5.0
Animal2    2.0  13.0
Animal3    6.0   NaN
```

두 번째 방법은 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)") 메서드를 사용하는 것입니다.

```ipython
In [40]: df.groupby(["Animal", "FeedType"])["Amount"].sum()
Out[40]: 
Animal   FeedType
Animal1  A           10
         B            5
Animal2  A            2
         B           13
Animal3  A            6
Name: Amount, dtype: int64
```

자세한 내용과 예제는 [재구성 문서](../../user_guide/reshaping.md#reshaping-pivot)나 [groupby 문서](../../user_guide/groupby.md#groupby-split)를 참고하세요.

### [`factor`](https://stat.ethz.ch/R-manual/R-devel/library/base/html/factor.html)

pandas에는 범주형 데이터를 위한 데이터 타입이 있습니다.

```r
cut(c(1,2,3,4,5,6), 3)
factor(c(1,2,3,2,2,3))
```

pandas에서는 `pd.cut`과 `astype("category")`로 이를 수행합니다.

```ipython
In [41]: pd.cut(pd.Series([1, 2, 3, 4, 5, 6]), 3)
Out[41]: 
0    (0.995, 2.667]
1    (0.995, 2.667]
2    (2.667, 4.333]
3    (2.667, 4.333]
4      (4.333, 6.0]
5      (4.333, 6.0]
dtype: category
Categories (3, interval[float64, right]): [(0.995, 2.667] < (2.667, 4.333] <
                                           (4.333, 6.0]]

In [42]: pd.Series([1, 2, 3, 2, 2, 3]).astype("category")
Out[42]: 
0    1
1    2
2    3
3    2
4    2
5    3
dtype: category
Categories (3, int64): [1, 2, 3]
```

자세한 내용과 예제는 [범주형 소개](../../user_guide/categorical.md#categorical)와 [API 문서](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-categorical "(pandasref에서)")를 참고하세요. [R의 factor와의 차이점](../../user_guide/categorical.md#categorical-rfactor)에 관한 문서도 있습니다.
