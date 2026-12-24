<!-- 원문: https://pandas.pydata.org/docs/user_guide/cookbook.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 쿡북

이 문서는 유용한 pandas 레시피를 위한 *짧고 간결한* 예제와 링크의 저장소입니다.

Stack Overflow와 GitHub 링크를 보강하기 위해, 가능한 곳에는 새 사용자에게 친화적인 단순하고 압축된 인라인 예제를 넣었습니다. 많은 링크에는 인라인 예제가 제공하는 것 이상의 확장된 정보가 있습니다.

축약해서 임포트하는 모듈은 pandas(pd)와 NumPy(np) 둘뿐입니다. 나머지는 새 사용자를 위해 명시적으로 임포트합니다.

## 관용구

다음은 pandas의 깔끔한 `idioms`입니다

[한 열에 대한 if-then/if-then-else와 다른 하나 이상의 열에 대한 할당:](https://stackoverflow.com/questions/17128302/python-pandas-idiom-for-if-then-else)

```ipython
In [1]: df = pd.DataFrame(
   ...:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ...: )
   ...: 

In [2]: df
Out[2]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50
```

### if-then…

한 열에 대한 if-then

```ipython
In [3]: df.loc[df.AAA >= 5, "BBB"] = -1

In [4]: df
Out[4]: 
   AAA  BBB  CCC
0    4   10  100
1    5   -1   50
2    6   -1  -30
3    7   -1  -50
```

if-then과 2개 열에 대한 할당:

```ipython
In [5]: df.loc[df.AAA >= 5, ["BBB", "CCC"]] = 555

In [6]: df
Out[6]: 
   AAA  BBB  CCC
0    4   10  100
1    5  555  555
2    6  555  555
3    7  555  555
```

-else를 처리하기 위해 다른 논리의 줄을 하나 더 추가합니다

```ipython
In [7]: df.loc[df.AAA < 5, ["BBB", "CCC"]] = 2000

In [8]: df
Out[8]: 
   AAA   BBB   CCC
0    4  2000  2000
1    5   555   555
2    6   555   555
3    7   555   555
```

또는 마스크를 설정한 뒤 pandas의 where를 사용합니다

```ipython
In [9]: df_mask = pd.DataFrame(
   ...:     {"AAA": [True] * 4, "BBB": [False] * 4, "CCC": [True, False] * 2}
   ...: )
   ...: 

In [10]: df.where(df_mask, -1000)
Out[10]: 
   AAA   BBB   CCC
0    4 -1000  2000
1    5 -1000 -1000
2    6 -1000   555
3    7 -1000 -1000
```

[NumPy의 where()를 사용한 if-then-else](https://stackoverflow.com/questions/19913659/pandas-conditional-creation-of-a-series-dataframe-column)

```ipython
In [11]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [12]: df
Out[12]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [13]: df["logic"] = np.where(df["AAA"] > 5, "high", "low")

In [14]: df
Out[14]: 
   AAA  BBB  CCC logic
0    4   10  100   low
1    5   20   50   low
2    6   30  -30  high
3    7   40  -50  high
```

### 나누기

[불리언 조건으로 프레임 나누기](https://stackoverflow.com/questions/14957116/how-to-split-a-dataframe-according-to-a-boolean-criterion)

```ipython
In [15]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [16]: df
Out[16]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [17]: df[df.AAA <= 5]
Out[17]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50

In [18]: df[df.AAA > 5]
Out[18]: 
   AAA  BBB  CCC
2    6   30  -30
3    7   40  -50
```

### 조건 만들기

[여러 열의 조건으로 선택하기](https://stackoverflow.com/questions/15315452/selecting-with-complex-criteria-from-pandas-dataframe)

```ipython
In [19]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [20]: df
Out[20]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50
```

…그리고(할당이 없으면 Series를 반환합니다)

```ipython
In [21]: df.loc[(df["BBB"] < 25) & (df["CCC"] >= -40), "AAA"]
Out[21]: 
0    4
1    5
Name: AAA, dtype: int64
```

…또는(할당이 없으면 Series를 반환합니다)

```ipython
In [22]: df.loc[(df["BBB"] > 25) | (df["CCC"] >= -40), "AAA"]
Out[22]: 
0    4
1    5
2    6
3    7
Name: AAA, dtype: int64
```

…또는(할당이 있으면 DataFrame을 수정합니다.)

```ipython
In [23]: df.loc[(df["BBB"] > 25) | (df["CCC"] >= 75), "AAA"] = 999

In [24]: df
Out[24]: 
   AAA  BBB  CCC
0  999   10  100
1    5   20   50
2  999   30  -30
3  999   40  -50
```

[argsort를 사용해 특정 값에 가장 가까운 데이터가 있는 행 선택하기](https://stackoverflow.com/questions/17758023/return-rows-in-a-dataframe-closest-to-a-user-defined-number)

```ipython
In [25]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [26]: df
Out[26]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [27]: aValue = 43.0

In [28]: df.loc[(df.CCC - aValue).abs().argsort()]
Out[28]: 
   AAA  BBB  CCC
1    5   20   50
0    4   10  100
2    6   30  -30
3    7   40  -50
```

[이항 연산자를 사용해 조건 리스트를 동적으로 축소하기](https://stackoverflow.com/questions/21058254/pandas-boolean-operation-in-a-python-list/21058331)

```ipython
In [29]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [30]: df
Out[30]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [31]: Crit1 = df.AAA <= 5.5

In [32]: Crit2 = df.BBB == 10.0

In [33]: Crit3 = df.CCC > -40.0
```

다음과 같이 하드코딩할 수 있습니다.

```ipython
In [34]: AllCrit = Crit1 & Crit2 & Crit3
```

…또는 동적으로 만든 조건의 리스트로 할 수 있습니다

```ipython
In [35]: import functools

In [36]: CritList = [Crit1, Crit2, Crit3]

In [37]: AllCrit = functools.reduce(lambda x, y: x & y, CritList)

In [38]: df[AllCrit]
Out[38]: 
   AAA  BBB  CCC
0    4   10  100
```

### 행이나 열 반복하기

[`Series.repeat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.repeat.html#pandas.Series.repeat "(pandasref에서)")과 달리 `DataFrame`에는 `repeat` 메서드가 없습니다. 행(또는 열) 레이블을 반복하고 이를 [`DataFrame.reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html#pandas.DataFrame.reindex "(pandasref에서)")에 전달하면 같은 결과를 얻을 수 있습니다. 이렇게 하려면 반복되는 축의 레이블이 고유해야 합니다 [GH 42943](https://github.com/pandas-dev/pandas/issues/42943)

```ipython
In [39]: df = pd.DataFrame({"AAA": [1, 2], "BBB": [3, 4]})

In [40]: df.reindex(df.index.repeat(2))
Out[40]: 
   AAA  BBB
0    1    3
0    1    3
1    2    4
1    2    4

In [41]: df.reindex(df.index.repeat(2)).reset_index(drop=True)
Out[41]: 
   AAA  BBB
0    1    3
1    1    3
2    2    4
3    2    4

In [42]: df.reindex(columns=df.columns.repeat([1, 2]))
Out[42]: 
   AAA  BBB  BBB
0    1    3    3
1    2    4    4
```

대신 [`DataFrame.iloc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iloc.html#pandas.DataFrame.iloc "(pandasref에서)")으로 위치를 반복하면 레이블이 고유한지 여부와 관계없이 동작합니다.

```ipython
In [43]: df.iloc[np.repeat(np.arange(len(df)), 2)]
Out[43]: 
   AAA  BBB
0    1    3
0    1    3
1    2    4
1    2    4
```

### 범위를 행으로 확장하기

`start`와 `stop` 값의 열이 주어졌을 때, 각 행을 `range(start, stop)`의 값마다 한 행씩으로 확장합니다. `range`를 행별로 적용하고 [`Series.explode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)")를 호출하는 것은 간단하지만 큰 입력에서는 느립니다. [`numpy.repeat()`](https://numpy.org/doc/stable/reference/generated/numpy.repeat.html#numpy.repeat "(numpyref에서)")을 사용한 벡터화된 구성은 훨씬 빠르며, 확장할 행이 많을 때 특히 그렇습니다 [GH 39630](https://github.com/pandas-dev/pandas/issues/39630)

```ipython
In [44]: df = pd.DataFrame({"start": [10, 27, 30], "stop": [15, 31, 31]})

In [45]: start = df["start"].to_numpy()

In [46]: stop = df["stop"].to_numpy()

In [47]: counts = stop - start

In [48]: offsets = np.arange(counts.sum()) - np.repeat(counts.cumsum() - counts, counts)

In [49]: pd.Series(np.repeat(start, counts) + offsets, index=df.index.repeat(counts))
Out[49]: 
0    10
0    11
0    12
0    13
0    14
1    27
1    28
1    29
1    30
2    30
dtype: int64
```

## 선택

### DataFrames

[인덱싱](indexing.md#indexing) 문서.

[행 레이블과 값 조건을 함께 사용하기](https://stackoverflow.com/questions/14725068/pandas-using-row-labels-in-boolean-indexing)

```ipython
In [50]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [51]: df
Out[51]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [52]: df[(df.AAA <= 6) & (df.index.isin([0, 2, 4]))]
Out[52]: 
   AAA  BBB  CCC
0    4   10  100
2    6   30  -30
```

레이블 기준 슬라이싱에는 loc을, 위치 기준 슬라이싱에는 iloc을 사용합니다 [GH 2904](https://github.com/pandas-dev/pandas/issues/2904)

```ipython
In [53]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]},
   ....:     index=["foo", "bar", "boo", "kar"],
   ....: )
   ....:
```

명시적인 슬라이싱 메서드 2개와 세 번째 일반적인 경우가 있습니다

1. 위치 기준(Python 슬라이싱 방식: 끝을 제외)
2. 레이블 기준(Python과 다른 슬라이싱 방식: 끝을 포함)
3. 일반(둘 중 하나의 슬라이싱 방식: 슬라이스에 레이블이 있는지 위치가 있는지에 따라 다름)

```ipython
In [54]: df.loc["bar":"kar"]  # Label
Out[54]: 
     AAA  BBB  CCC
bar    5   20   50
boo    6   30  -30
kar    7   40  -50

# Generic
In [55]: df[0:3]
Out[55]: 
     AAA  BBB  CCC
foo    4   10  100
bar    5   20   50
boo    6   30  -30

In [56]: df["bar":"kar"]
Out[56]: 
     AAA  BBB  CCC
bar    5   20   50
boo    6   30  -30
kar    7   40  -50
```

인덱스가 0이 아닌 시작이나 단위가 아닌 증분을 가진 정수로 이루어져 있으면 모호성이 생깁니다.

```ipython
In [57]: data = {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}

In [58]: df2 = pd.DataFrame(data=data, index=[1, 2, 3, 4])  # Note index starts at 1.

In [59]: df2.iloc[1:3]  # Position-oriented
Out[59]: 
   AAA  BBB  CCC
2    5   20   50
3    6   30  -30

In [60]: df2.loc[1:3]  # Label-oriented
Out[60]: 
   AAA  BBB  CCC
1    4   10  100
2    5   20   50
3    6   30  -30
```

[반전 연산자(~)를 사용해 마스크의 여집합 취하기](https://stackoverflow.com/q/14986510)

```ipython
In [61]: df = pd.DataFrame(
   ....:     {"AAA": [4, 5, 6, 7], "BBB": [10, 20, 30, 40], "CCC": [100, 50, -30, -50]}
   ....: )
   ....: 

In [62]: df
Out[62]: 
   AAA  BBB  CCC
0    4   10  100
1    5   20   50
2    6   30  -30
3    7   40  -50

In [63]: df[~((df.AAA <= 6) & (df.index.isin([0, 2, 4])))]
Out[63]: 
   AAA  BBB  CCC
1    5   20   50
3    7   40  -50
```

[pandas DataFrame에서 연속된 n개 행을 무작위로 추출하는 방법](https://stackoverflow.com/questions/67349588/how-to-randomly-extract-n-contiguous-rows-in-a-pandas-dataframe)

```ipython
In [64]: df = pd.DataFrame({
   ....:     'A': range(10),
   ....:     'B': range(10),
   ....:     'C': range(10)
   ....: })
   ....: 

In [65]: window_size = 5

In [66]: start_idx = np.random.randint(0, len(df) - window_size + 1)

In [67]: df.iloc[start_idx:start_idx+window_size]
Out[67]: 
   A  B  C
1  1  1  1
2  2  2  2
3  3  3  3
4  4  4  4
5  5  5  5
```

### 새 열

[DataFrame.map(이전 이름은 applymap)을 사용해 새 열을 효율적이고 동적으로 만들기](https://stackoverflow.com/questions/16575868/efficiently-creating-additional-columns-in-a-pandas-dataframe-using-map)

```ipython
In [68]: df = pd.DataFrame({"AAA": [1, 2, 1, 3], "BBB": [1, 1, 2, 2], "CCC": [2, 1, 3, 1]})

In [69]: df
Out[69]: 
   AAA  BBB  CCC
0    1    1    2
1    2    1    1
2    1    2    3
3    3    2    1

In [70]: source_cols = df.columns  # Or some subset would work too

In [71]: new_cols = [str(x) + "_cat" for x in source_cols]

In [72]: categories = {1: "Alpha", 2: "Beta", 3: "Charlie"}

In [73]: df[new_cols] = df[source_cols].map(categories.get)

In [74]: df
Out[74]: 
   AAA  BBB  CCC  AAA_cat BBB_cat  CCC_cat
0    1    1    2    Alpha   Alpha     Beta
1    2    1    1     Beta   Alpha    Alpha
2    1    2    3    Alpha    Beta  Charlie
3    3    2    1  Charlie    Beta    Alpha
```

[groupby와 함께 min()을 사용할 때 다른 열 유지하기](https://stackoverflow.com/q/23394476)

```ipython
In [75]: df = pd.DataFrame(
   ....:     {"AAA": [1, 1, 1, 2, 2, 2, 3, 3], "BBB": [2, 1, 3, 4, 5, 1, 2, 3]}
   ....: )
   ....: 

In [76]: df
Out[76]: 
   AAA  BBB
0    1    2
1    1    1
2    1    3
3    2    4
4    2    5
5    2    1
6    3    2
7    3    3
```

방법 1: idxmin()을 사용해 최솟값의 인덱스 얻기

```ipython
In [77]: df.loc[df.groupby("AAA")["BBB"].idxmin()]
Out[77]: 
   AAA  BBB
1    1    1
5    2    1
6    3    2
```

방법 2: 정렬한 다음 각각의 첫 번째 취하기

```ipython
In [78]: df.sort_values(by="BBB").groupby("AAA", as_index=False).first()
Out[78]: 
   AAA  BBB
0    1    1
1    2    1
2    3    2
```

인덱스를 제외하면 결과가 같다는 점에 주목하세요.

## 다중 인덱싱

[다중 인덱싱](advanced.md#advanced-hierarchical) 문서.

[레이블이 있는 프레임에서 MultiIndex 만들기](https://stackoverflow.com/questions/14916358/reshaping-dataframes-in-pandas-based-on-column-labels)

```ipython
In [79]: df = pd.DataFrame(
   ....:     {
   ....:         "row": [0, 1, 2],
   ....:         "One_X": [1.1, 1.1, 1.1],
   ....:         "One_Y": [1.2, 1.2, 1.2],
   ....:         "Two_X": [1.11, 1.11, 1.11],
   ....:         "Two_Y": [1.22, 1.22, 1.22],
   ....:     }
   ....: )
   ....: 

In [80]: df
Out[80]: 
   row  One_X  One_Y  Two_X  Two_Y
0    0    1.1    1.2   1.11   1.22
1    1    1.1    1.2   1.11   1.22
2    2    1.1    1.2   1.11   1.22

# As Labelled Index
In [81]: df = df.set_index("row")

In [82]: df
Out[82]: 
     One_X  One_Y  Two_X  Two_Y
row                            
0      1.1    1.2   1.11   1.22
1      1.1    1.2   1.11   1.22
2      1.1    1.2   1.11   1.22

# With Hierarchical Columns
In [83]: df.columns = pd.MultiIndex.from_tuples([tuple(c.split("_")) for c in df.columns])

In [84]: df
Out[84]: 
     One        Two      
       X    Y     X     Y
row                      
0    1.1  1.2  1.11  1.22
1    1.1  1.2  1.11  1.22
2    1.1  1.2  1.11  1.22

# Now stack & Reset
In [85]: df = df.stack(0).reset_index(1)

In [86]: df
Out[86]: 
    level_1     X     Y
row                    
0       One  1.10  1.20
0       Two  1.11  1.22
1       One  1.10  1.20
1       Two  1.11  1.22
2       One  1.10  1.20
2       Two  1.11  1.22

# And fix the labels (Notice the label 'level_1' got added automatically)
In [87]: df.columns = ["Sample", "All_X", "All_Y"]

In [88]: df
Out[88]: 
    Sample  All_X  All_Y
row                     
0      One   1.10   1.20
0      Two   1.11   1.22
1      One   1.10   1.20
1      Two   1.11   1.22
2      One   1.10   1.20
2      Two   1.11   1.22
```

### 산술

[브로드캐스팅이 필요한 MultiIndex로 산술 수행하기](https://stackoverflow.com/questions/19501510/divide-entire-pandas-multiindex-dataframe-by-dataframe-variable/19502176#19502176)

```ipython
In [89]: cols = pd.MultiIndex.from_tuples(
   ....:     [(x, y) for x in ["A", "B", "C"] for y in ["O", "I"]]
   ....: )
   ....: 

In [90]: df = pd.DataFrame(np.random.randn(2, 6), index=["n", "m"], columns=cols)

In [91]: df
Out[91]: 
          A                   B                   C          
          O         I         O         I         O         I
n  0.952516  0.035680  0.974184  0.719101  0.184765  0.619326
m -1.138680 -0.641576  0.443212 -0.110240 -0.166778  0.501113

In [92]: df = df.div(df["C"], level=1)

In [93]: df
Out[93]: 
          A                   B              C     
          O         I         O         I    O    I
n  5.155278  0.057611  5.272551  1.161103  1.0  1.0
m  6.827507 -1.280302 -2.657489 -0.219990  1.0  1.0
```

### 슬라이싱

[xs로 MultiIndex 슬라이싱하기](https://stackoverflow.com/questions/12590131/how-to-slice-multindex-columns-in-pandas-dataframes)

```ipython
In [94]: coords = [("AA", "one"), ("AA", "six"), ("BB", "one"), ("BB", "two"), ("BB", "six")]

In [95]: index = pd.MultiIndex.from_tuples(coords)

In [96]: df = pd.DataFrame([11, 22, 33, 44, 55], index, ["MyData"])

In [97]: df
Out[97]: 
        MyData
AA one      11
   six      22
BB one      33
   two      44
   six      55
```

인덱스의 첫 번째 레벨과 첫 번째 축의 횡단면을 취하려면 다음과 같이 합니다.

```ipython
# Note : level and axis are optional, and default to zero
In [98]: df.xs("BB", level=0, axis=0)
Out[98]: 
     MyData
one      33
two      44
six      55
```

…그리고 이제 첫 번째 축의 두 번째 레벨입니다.

```ipython
In [99]: df.xs("six", level=1, axis=0)
Out[99]: 
    MyData
AA      22
BB      55
```

[xs로 MultiIndex 슬라이싱하기, 방법 #2](https://stackoverflow.com/questions/14964493/multiindex-based-indexing-in-pandas)

```ipython
In [100]: import itertools

In [101]: index = list(itertools.product(["Ada", "Quinn", "Violet"], ["Comp", "Math", "Sci"]))

In [102]: headr = list(itertools.product(["Exams", "Labs"], ["I", "II"]))

In [103]: indx = pd.MultiIndex.from_tuples(index, names=["Student", "Course"])

In [104]: cols = pd.MultiIndex.from_tuples(headr)  # Notice these are un-named

In [105]: data = [[70 + x + y + (x * y) % 3 for x in range(4)] for y in range(9)]

In [106]: df = pd.DataFrame(data, indx, cols)

In [107]: df
Out[107]: 
               Exams     Labs    
                   I  II    I  II
Student Course                   
Ada     Comp      70  71   72  73
        Math      71  73   75  74
        Sci       72  75   75  75
Quinn   Comp      73  74   75  76
        Math      74  76   78  77
        Sci       75  78   78  78
Violet  Comp      76  77   78  79
        Math      77  79   81  80
        Sci       78  81   81  81

In [108]: All = slice(None)

In [109]: df.loc["Violet"]
Out[109]: 
       Exams     Labs    
           I  II    I  II
Course                   
Comp      76  77   78  79
Math      77  79   81  80
Sci       78  81   81  81

In [110]: df.loc[(All, "Math"), All]
Out[110]: 
               Exams     Labs    
                   I  II    I  II
Student Course                   
Ada     Math      71  73   75  74
Quinn   Math      74  76   78  77
Violet  Math      77  79   81  80

In [111]: df.loc[(slice("Ada", "Quinn"), "Math"), All]
Out[111]: 
               Exams     Labs    
                   I  II    I  II
Student Course                   
Ada     Math      71  73   75  74
Quinn   Math      74  76   78  77

In [112]: df.loc[(All, "Math"), ("Exams")]
Out[112]: 
                 I  II
Student Course        
Ada     Math    71  73
Quinn   Math    74  76
Violet  Math    77  79

In [113]: df.loc[(All, "Math"), (All, "II")]
Out[113]: 
               Exams Labs
                  II   II
Student Course           
Ada     Math      73   74
Quinn   Math      76   77
Violet  Math      79   80
```

[xs로 MultiIndex의 일부 설정하기](https://stackoverflow.com/questions/19319432/pandas-selecting-a-lower-level-in-a-dataframe-to-do-a-ffill)

### 정렬

[MultiIndex에서 특정 열이나 순서가 있는 열 리스트로 정렬하기](https://stackoverflow.com/q/14733871)

```ipython
In [114]: df.sort_values(by=("Labs", "II"), ascending=False)
Out[114]: 
               Exams     Labs    
                   I  II    I  II
Student Course                   
Violet  Sci       78  81   81  81
        Math      77  79   81  80
        Comp      76  77   78  79
Quinn   Sci       75  78   78  78
        Math      74  76   78  77
        Comp      73  74   75  76
Ada     Sci       72  75   75  75
        Math      71  73   75  74
        Comp      70  71   72  73
```

부분 선택, 정렬되어 있어야 하는 필요성 [GH 2995](https://github.com/pandas-dev/pandas/issues/2995)

### 레벨

[다중 인덱스 앞에 레벨 추가하기](https://stackoverflow.com/questions/14744068/prepend-a-level-to-a-pandas-multiindex)

```ipython
In [115]: df = pd.DataFrame(
   .....:     {"A": ["a1", "a1", "a2", "a3"], "B": ["b1", "b2", "b3", "b4"], "Vals": np.random.randn(4)}
   .....: ).groupby(["A", "B"]).sum()
   .....: 

In [116]: df
Out[116]: 
           Vals
A  B           
a1 b1 -0.355322
   b2 -0.337890
a2 b3  0.580967
a3 b4  0.983801
```

`keys` 인수와 함께 `pd.concat`을 사용해 기존 행 MultiIndex 앞에 상수 레이블을 붙입니다.

```ipython
In [117]: df = pd.concat([df], keys=["Foo"], names=["FirstLevel"])

In [118]: df
Out[118]: 
                      Vals
FirstLevel A  B           
Foo        a1 b1 -0.355322
              b2 -0.337890
           a2 b3  0.580967
           a3 b4  0.983801
```

[계층적 열 평탄화하기](https://stackoverflow.com/q/14507794)

```ipython
In [119]: df = pd.DataFrame(
   .....:     {
   .....:         "USAF": ["702730"] * 4,
   .....:         "WBAN": [26451] * 4,
   .....:         "day": [1, 2, 3, 4],
   .....:         "s_PC": [1, 0, 1, 3],
   .....:         "s_CL": [0, 0, 10, 0],
   .....:         "tempf": [30.92, 32.00, 23.00, 10.04],
   .....:     }
   .....: )
   .....: 

In [120]: df = df.groupby(["USAF", "WBAN", "day"]).agg(
   .....:     {"s_PC": "sum", "s_CL": "sum", "tempf": ["max", "min"]}
   .....: ).reset_index()
   .....: 

In [121]: df
Out[121]: 
     USAF   WBAN day s_PC s_CL  tempf       
                      sum  sum    max    min
0  702730  26451   1    1    0  30.92  30.92
1  702730  26451   2    0    0  32.00  32.00
2  702730  26451   3    1   10  23.00  23.00
3  702730  26451   4    3    0  10.04  10.04
```

제너레이터 표현식을 사용해 결합하기 전에 빈 문자열인 두 번째 레벨을 삭제하면 `("USAF", "")`가 `"USAF_"`가 아니라 `"USAF"`가 됩니다. 실제 집계 레이블이 있는 열은 정상적으로 결합되므로 `("tempf", "max")`는 `"tempf_max"`가 되고 `("s_PC", "sum")`은 `"s_PC_sum"`이 됩니다.

```ipython
In [122]: df.columns = ["_".join(c for c in col if c) for col in df.columns]

In [123]: df
Out[123]: 
     USAF   WBAN  day  s_PC_sum  s_CL_sum  tempf_max  tempf_min
0  702730  26451    1         1         0      30.92      30.92
1  702730  26451    2         0         0      32.00      32.00
2  702730  26451    3         1        10      23.00      23.00
3  702730  26451    4         3         0      10.04      10.04
```

## 결측 데이터

[결측 데이터](missing_data.md#missing-data) 문서.

뒤집은 시계열을 앞 방향으로 채우기

```ipython
In [124]: df = pd.DataFrame(
   .....:     np.random.randn(6, 1),
   .....:     index=pd.date_range("2013-08-01", periods=6, freq="B"),
   .....:     columns=list("A"),
   .....: )
   .....: 

In [125]: df.loc[df.index[3], "A"] = np.nan

In [126]: df
Out[126]: 
                   A
2013-08-01  0.057802
2013-08-02  0.761948
2013-08-05 -0.712964
2013-08-06       NaN
2013-08-07 -0.974602
2013-08-08  1.047704

In [127]: df.bfill()
Out[127]: 
                   A
2013-08-01  0.057802
2013-08-02  0.761948
2013-08-05 -0.712964
2013-08-06 -0.974602
2013-08-07 -0.974602
2013-08-08  1.047704
```

[NaN 값에서 재설정되는 cumsum](https://stackoverflow.com/questions/18196811/cumsum-reset-at-nan)

### 대체

[역참조와 함께 replace 사용하기](https://stackoverflow.com/questions/16818871/extracting-value-and-creating-new-column-out-of-it)

## 그룹화

[그룹화](groupby.md#groupby) 문서.

[apply를 사용한 기본 그룹화](https://stackoverflow.com/questions/15322632/python-pandas-df-groupy-agg-column-reference-in-agg)

agg와 달리 apply의 콜러블에는 모든 열에 접근할 수 있는 하위 DataFrame이 전달됩니다

```ipython
In [128]: df = pd.DataFrame(
   .....:     {
   .....:         "animal": "cat dog cat fish dog cat cat".split(),
   .....:         "size": list("SSMMMLL"),
   .....:         "weight": [8, 10, 11, 1, 20, 12, 12],
   .....:         "adult": [False] * 5 + [True] * 2,
   .....:     }
   .....: )
   .....: 

In [129]: df
Out[129]: 
  animal size  weight  adult
0    cat    S       8  False
1    dog    S      10  False
2    cat    M      11  False
3   fish    M       1  False
4    dog    M      20  False
5    cat    L      12   True
6    cat    L      12   True

# List the size of the animals with the highest weight.
In [130]: df.groupby("animal").apply(lambda subf: subf["size"][subf["weight"].idxmax()])
Out[130]: 
animal
cat     L
dog     M
fish    M
dtype: str
```

[get_group 사용하기](https://stackoverflow.com/questions/14734533/how-to-access-pandas-groupby-dataframe-by-key)

```ipython
In [131]: gb = df.groupby("animal")

In [132]: gb.get_group("cat")
Out[132]: 
  animal size  weight  adult
0    cat    S       8  False
2    cat    M      11  False
5    cat    L      12   True
6    cat    L      12   True
```

[그룹의 서로 다른 항목에 적용하기](https://stackoverflow.com/questions/15262134/apply-different-functions-to-different-items-in-group-object-python-pandas)

```ipython
In [133]: def GrowUp(x):
   .....:     avg_weight = sum(x[x["size"] == "S"].weight * 1.5)
   .....:     avg_weight += sum(x[x["size"] == "M"].weight * 1.25)
   .....:     avg_weight += sum(x[x["size"] == "L"].weight)
   .....:     avg_weight /= len(x)
   .....:     return pd.Series(["L", avg_weight, True], index=["size", "weight", "adult"])
   .....: 

In [134]: expected_df = gb.apply(GrowUp)

In [135]: expected_df
Out[135]: 
       size   weight  adult
animal                     
cat       L  12.4375   True
dog       L  20.0000   True
fish      L   1.2500   True
```

[확장 적용](https://stackoverflow.com/questions/14542145/reductions-down-a-column-in-pandas)

```ipython
In [136]: S = pd.Series([i / 100.0 for i in range(1, 11)])

In [137]: def cum_ret(x, y):
   .....:     return x * (1 + y)
   .....: 

In [138]: def red(x):
   .....:     return functools.reduce(cum_ret, x, 1.0)
   .....: 

In [139]: S.expanding().apply(red, raw=True)
Out[139]: 
0    1.010000
1    1.030200
2    1.061106
3    1.103550
4    1.158728
5    1.228251
6    1.314229
7    1.419367
8    1.547110
9    1.701821
dtype: float64
```

[일부 값을 그룹의 나머지 평균으로 대체하기](https://stackoverflow.com/questions/14760757/replacing-values-with-groupby-means)

```ipython
In [140]: df = pd.DataFrame({"A": [1, 1, 2, 2], "B": [1, -1, 1, 2]})

In [141]: gb = df.groupby("A")

In [142]: def replace(g):
   .....:     mask = g < 0
   .....:     return g.where(~mask, g[~mask].mean())
   .....: 

In [143]: gb.transform(replace)
Out[143]: 
   B
0  1
1  1
2  1
3  2
```

[집계된 데이터로 그룹 정렬하기](https://stackoverflow.com/questions/14941366/pandas-sort-by-group-aggregate-and-column)

```ipython
In [144]: df = pd.DataFrame(
   .....:     {
   .....:         "code": ["foo", "bar", "baz"] * 2,
   .....:         "data": [0.16, -0.21, 0.33, 0.45, -0.59, 0.62],
   .....:         "flag": [False, True] * 3,
   .....:     }
   .....: )
   .....: 

In [145]: code_groups = df.groupby("code")

In [146]: agg_n_sort_order = code_groups[["data"]].transform("sum").sort_values(by="data")

In [147]: sorted_df = df.loc[agg_n_sort_order.index]

In [148]: sorted_df
Out[148]: 
  code  data   flag
1  bar -0.21   True
4  bar -0.59  False
3  foo  0.45   True
0  foo  0.16  False
2  baz  0.33  False
5  baz  0.62   True
```

[집계된 열 여러 개 만들기](https://stackoverflow.com/questions/14897100/create-multiple-columns-in-pandas-aggregation-function)

```ipython
In [149]: rng = pd.date_range(start="2014-10-07", periods=10, freq="2min")

In [150]: ts = pd.Series(data=list(range(10)), index=rng)

In [151]: def MyCust(x):
   .....:     if len(x) > 2:
   .....:         return x.iloc[1] * 1.234
   .....:     return pd.NaT
   .....: 

In [152]: mhc = {"Mean": "mean", "Max": "max", "Custom": MyCust}

In [153]: ts.resample("5min").apply(mhc)
Out[153]: 
                     Mean  Max Custom
2014-10-07 00:00:00   1.0    2  1.234
2014-10-07 00:05:00   3.5    4    NaT
2014-10-07 00:10:00   6.0    7  7.404
2014-10-07 00:15:00   8.5    9    NaT

In [154]: ts
Out[154]: 
2014-10-07 00:00:00    0
2014-10-07 00:02:00    1
2014-10-07 00:04:00    2
2014-10-07 00:06:00    3
2014-10-07 00:08:00    4
2014-10-07 00:10:00    5
2014-10-07 00:12:00    6
2014-10-07 00:14:00    7
2014-10-07 00:16:00    8
2014-10-07 00:18:00    9
Freq: 2min, dtype: int64
```

[값 개수 열을 만들어 DataFrame에 다시 할당하기](https://stackoverflow.com/q/17709270)

```ipython
In [155]: df = pd.DataFrame(
   .....:     {"Color": "Red Red Red Blue".split(), "Value": [100, 150, 50, 50]}
   .....: )
   .....: 

In [156]: df
Out[156]: 
  Color  Value
0   Red    100
1   Red    150
2   Red     50
3  Blue     50

In [157]: df["Counts"] = df.groupby(["Color"]).transform(len)

In [158]: df
Out[158]: 
  Color  Value  Counts
0   Red    100       3
1   Red    150       3
2   Red     50       3
3  Blue     50       1
```

[인덱스를 기준으로 열의 값 그룹 이동하기](https://stackoverflow.com/q/23198053/190597)

```ipython
In [159]: df = pd.DataFrame(
   .....:     {"line_race": [10, 10, 8, 10, 10, 8], "beyer": [99, 102, 103, 103, 88, 100]},
   .....:     index=[
   .....:         "Last Gunfighter",
   .....:         "Last Gunfighter",
   .....:         "Last Gunfighter",
   .....:         "Paynter",
   .....:         "Paynter",
   .....:         "Paynter",
   .....:     ],
   .....: )
   .....: 

In [160]: df
Out[160]: 
                 line_race  beyer
Last Gunfighter         10     99
Last Gunfighter         10    102
Last Gunfighter          8    103
Paynter                 10    103
Paynter                 10     88
Paynter                  8    100

In [161]: df["beyer_shifted"] = df.groupby(level=0)["beyer"].shift(1)

In [162]: df
Out[162]: 
                 line_race  beyer  beyer_shifted
Last Gunfighter         10     99            NaN
Last Gunfighter         10    102           99.0
Last Gunfighter          8    103          102.0
Paynter                 10    103            NaN
Paynter                 10     88          103.0
Paynter                  8    100           88.0
```

[각 그룹에서 최댓값이 있는 행 선택하기](https://stackoverflow.com/q/26701849/190597)

```ipython
In [163]: df = pd.DataFrame(
   .....:     {
   .....:         "host": ["other", "other", "that", "this", "this"],
   .....:         "service": ["mail", "web", "mail", "mail", "web"],
   .....:         "no": [1, 2, 1, 2, 1],
   .....:     }
   .....: ).set_index(["host", "service"])
   .....: 

In [164]: mask = df.groupby(level=0).agg("idxmax")

In [165]: df_count = df.loc[mask["no"]].reset_index()

In [166]: df_count
Out[166]: 
    host service  no
0  other     web   2
1   that    mail   1
2   this    mail   2
```

[Python의 itertools.groupby처럼 그룹화하기](https://stackoverflow.com/q/29142487/846892)

```ipython
In [167]: df = pd.DataFrame([0, 1, 0, 1, 1, 1, 0, 1, 1], columns=["A"])

In [168]: df["A"].groupby((df["A"] != df["A"].shift()).cumsum()).groups
Out[168]: {1: [0], 2: [1], 3: [2], 4: [3, 4, 5], 5: [6], 6: [7, 8]}

In [169]: df["A"].groupby((df["A"] != df["A"].shift()).cumsum()).cumsum()
Out[169]: 
0    0
1    1
2    0
3    1
4    2
5    3
6    0
7    1
8    2
Name: A, dtype: int64
```

### 데이터 확장하기

[정렬과 현재까지의 누계](https://stackoverflow.com/questions/15489011/python-time-series-alignment-and-to-date-functions)

[개수 대신 값을 기준으로 하는 롤링 계산 윈도우](https://stackoverflow.com/questions/14300768/pandas-rolling-computation-with-window-based-on-values-instead-of-counts)

[시간 간격별 롤링 평균](https://stackoverflow.com/questions/15771472/pandas-rolling-mean-by-time-interval)

### 나누기

[프레임 나누기](https://stackoverflow.com/questions/13353233/best-way-to-split-a-dataframe-given-an-edge/15449992#15449992)

행에 포함된 논리에 기반한 구분을 사용해 나눈 데이터프레임의 리스트를 만듭니다.

```ipython
In [170]: df = pd.DataFrame(
   .....:     data={
   .....:         "Case": ["A", "A", "A", "B", "A", "A", "B", "A", "A"],
   .....:         "Data": np.random.randn(9),
   .....:     }
   .....: )
   .....: 

In [171]: dfs = list(
   .....:     zip(
   .....:         *df.groupby(
   .....:             (1 * (df["Case"] == "B"))
   .....:             .cumsum()
   .....:             .rolling(window=3, min_periods=1)
   .....:             .median()
   .....:         )
   .....:     )
   .....: )[-1]
   .....: 

In [172]: dfs[0]
Out[172]: 
  Case      Data
0    A -0.717852
1    A -1.053898
2    A -0.019369
3    B  0.758887

In [173]: dfs[1]
Out[173]: 
  Case      Data
4    A  2.340598
5    A  0.219039
6    B -1.235583

In [174]: dfs[2]
Out[174]: 
  Case      Data
7    A  0.031785
8    A  0.701683
```

### 피벗

[피벗](reshaping.md#reshaping-pivot) 문서.

[부분합과 소계](https://stackoverflow.com/a/15574875)

```ipython
In [175]: df = pd.DataFrame(
   .....:     data={
   .....:         "Province": ["ON", "QC", "BC", "AL", "AL", "MN", "ON"],
   .....:         "City": [
   .....:             "Toronto",
   .....:             "Montreal",
   .....:             "Vancouver",
   .....:             "Calgary",
   .....:             "Edmonton",
   .....:             "Winnipeg",
   .....:             "Windsor",
   .....:         ],
   .....:         "Sales": [13, 6, 16, 8, 4, 3, 1],
   .....:     }
   .....: )
   .....: 

In [176]: table = pd.pivot_table(
   .....:     df,
   .....:     values=["Sales"],
   .....:     index=["Province"],
   .....:     columns=["City"],
   .....:     aggfunc="sum",
   .....:     margins=True,
   .....: )
   .....: 

In [177]: table.stack("City")
Out[177]: 
                    Sales
Province City            
AL       Calgary      8.0
         Edmonton     4.0
         Montreal     NaN
         Toronto      NaN
         Vancouver    NaN
...                   ...
All      Toronto     13.0
         Vancouver   16.0
         Windsor      1.0
         Winnipeg     3.0
         All         51.0

[48 rows x 1 columns]
```

[R의 plyr과 같은 빈도표](https://stackoverflow.com/questions/15589354/frequency-tables-in-pandas-like-plyr-in-r)

```ipython
In [178]: grades = [48, 99, 75, 80, 42, 80, 72, 68, 36, 78]

In [179]: df = pd.DataFrame(
   .....:     {
   .....:         "ID": ["x%d" % r for r in range(10)],
   .....:         "Gender": ["F", "M", "F", "M", "F", "M", "F", "M", "M", "M"],
   .....:         "ExamYear": [
   .....:             "2007",
   .....:             "2007",
   .....:             "2007",
   .....:             "2008",
   .....:             "2008",
   .....:             "2008",
   .....:             "2008",
   .....:             "2009",
   .....:             "2009",
   .....:             "2009",
   .....:         ],
   .....:         "Class": [
   .....:             "algebra",
   .....:             "stats",
   .....:             "bio",
   .....:             "algebra",
   .....:             "algebra",
   .....:             "stats",
   .....:             "stats",
   .....:             "algebra",
   .....:             "bio",
   .....:             "bio",
   .....:         ],
   .....:         "Participated": [
   .....:             "yes",
   .....:             "yes",
   .....:             "yes",
   .....:             "yes",
   .....:             "no",
   .....:             "yes",
   .....:             "yes",
   .....:             "yes",
   .....:             "yes",
   .....:             "yes",
   .....:         ],
   .....:         "Passed": ["yes" if x > 50 else "no" for x in grades],
   .....:         "Employed": [
   .....:             True,
   .....:             True,
   .....:             True,
   .....:             False,
   .....:             False,
   .....:             False,
   .....:             False,
   .....:             True,
   .....:             True,
   .....:             False,
   .....:         ],
   .....:         "Grade": grades,
   .....:     }
   .....: )
   .....: 

In [180]: df.groupby("ExamYear").agg(
   .....:     {
   .....:         "Participated": lambda x: x.value_counts()["yes"],
   .....:         "Passed": lambda x: sum(x == "yes"),
   .....:         "Employed": lambda x: sum(x),
   .....:         "Grade": lambda x: sum(x) / len(x),
   .....:     }
   .....: )
   .....: 
Out[180]: 
          Participated  Passed  Employed      Grade
ExamYear                                           
2007                 3       2         3  74.000000
2008                 3       3         0  68.500000
2009                 3       2         2  60.666667
```

[전년 대비 데이터가 있는 pandas DataFrame 플롯하기](https://stackoverflow.com/questions/30379789/plot-pandas-data-frame-with-year-over-year-data)

연도와 월의 교차표를 만들려면 다음과 같이 합니다.

```ipython
In [181]: df = pd.DataFrame(
   .....:     {"value": np.random.randn(36)},
   .....:     index=pd.date_range("2011-01-01", freq="ME", periods=36),
   .....: )
   .....: 

In [182]: pd.pivot_table(
   .....:     df, index=df.index.month, columns=df.index.year, values="value", aggfunc="sum"
   .....: )
   .....: 
Out[182]: 
        2011      2012      2013
1  -1.557016  0.109001  1.171652
2  -0.636986 -0.533294  1.387952
3  -1.238610  0.243981  0.009025
4   0.179286 -1.037831  0.613766
5  -1.002278 -1.150016 -0.031653
6   0.654052 -0.871461  0.543156
7   1.150663 -0.687693 -0.983195
8  -1.269741  1.921056 -1.247823
9   1.053999 -0.121113  1.710348
10  0.651981 -0.258742 -0.466489
11  0.280668 -0.706329 -0.590065
12  0.642481  0.402547 -0.245043
```

### 적용

[정리하기 위한 롤링 적용 - 내장된 리스트를 MultiIndex 프레임으로 바꾸기](https://stackoverflow.com/questions/17349981/converting-pandas-dataframe-with-categorical-values-into-binary-values)

```ipython
In [183]: df = pd.DataFrame(
   .....:     data={
   .....:         "A": [[2, 4, 8, 16], [100, 200], [10, 20, 30]],
   .....:         "B": [["a", "b", "c"], ["jj", "kk"], ["ccc"]],
   .....:     },
   .....:     index=["I", "II", "III"],
   .....: )
   .....: 

In [184]: def SeriesFromSubList(aList):
   .....:     return pd.Series(aList)
   .....: 

In [185]: df_orgz = pd.concat(
   .....:     {ind: row.apply(SeriesFromSubList) for ind, row in df.iterrows()}
   .....: )
   .....: 

In [186]: df_orgz
Out[186]: 
         0     1     2     3
I   A    2     4     8  16.0
    B    a     b     c   NaN
II  A  100   200   NaN   NaN
    B   jj    kk   NaN   NaN
III A   10  20.0  30.0   NaN
    B  ccc   NaN   NaN   NaN
```

[DataFrame이 Series를 반환하는 롤링 적용](https://stackoverflow.com/questions/19121854/using-rolling-apply-on-a-dataframe-object)

함수가 Series를 계산한 다음 그 Series에서 스칼라를 반환하는 경우, 여러 열에 롤링 적용하기

```ipython
In [187]: df = pd.DataFrame(
   .....:     data=np.random.randn(2000, 2) / 10000,
   .....:     index=pd.date_range("2001-01-01", periods=2000),
   .....:     columns=["A", "B"],
   .....: )
   .....: 

In [188]: df
Out[188]: 
                   A         B
2001-01-01 -0.000055  0.000094
2001-01-02 -0.000019 -0.000077
2001-01-03  0.000018  0.000007
2001-01-04 -0.000015 -0.000055
2001-01-05  0.000153 -0.000160
...              ...       ...
2006-06-19  0.000061 -0.000188
2006-06-20 -0.000005 -0.000152
2006-06-21  0.000083 -0.000141
2006-06-22  0.000222  0.000099
2006-06-23 -0.000001 -0.000118

[2000 rows x 2 columns]

In [189]: def gm(df, const):
   .....:     v = ((((df["A"] + df["B"]) + 1).cumprod()) - 1) * const
   .....:     return v.iloc[-1]
   .....: 

In [190]: s = pd.Series(
   .....:     {
   .....:         df.index[i]: gm(df.iloc[i: min(i + 51, len(df) - 1)], 5)
   .....:         for i in range(len(df) - 50)
   .....:     }
   .....: )
   .....: 

In [191]: s
Out[191]: 
2001-01-01    0.002351
2001-01-02    0.000715
2001-01-03    0.000781
2001-01-04    0.000600
2001-01-05    0.000553
                ...   
2006-04-30    0.002038
2006-05-01   -0.000297
2006-05-02   -0.001285
2006-05-03   -0.000136
2006-05-04    0.000555
Length: 1950, dtype: float64
```

[DataFrame이 스칼라를 반환하는 롤링 적용](https://stackoverflow.com/questions/21040766/python-pandas-rolling-apply-two-column-input-into-function/21045831#21045831)

함수가 스칼라를 반환하는 경우(거래량 가중 평균 가격), 여러 열에 롤링 적용하기

```ipython
In [192]: rng = pd.date_range(start="2014-01-01", periods=100)

In [193]: df = pd.DataFrame(
   .....:     {
   .....:         "Open": np.random.randn(len(rng)),
   .....:         "Close": np.random.randn(len(rng)),
   .....:         "Volume": np.random.randint(100, 2000, len(rng)),
   .....:     },
   .....:     index=rng,
   .....: )
   .....: 

In [194]: df
Out[194]: 
                Open     Close  Volume
2014-01-01  0.033486 -0.696814    1584
2014-01-02 -0.814911  0.757498    1646
2014-01-03  0.914505 -0.050488    1834
2014-01-04  1.341414  0.334399     714
2014-01-05 -0.147454  0.267882    1209
...              ...       ...     ...
2014-04-06 -1.003720  1.057274     820
2014-04-07 -1.267996 -0.758783    1720
2014-04-08  0.014528  0.120241     484
2014-04-09  0.705241 -0.277638    1675
2014-04-10 -0.281064  0.371639     835

[100 rows x 3 columns]

In [195]: def vwap(bars):
   .....:     return (bars.Close * bars.Volume).sum() / bars.Volume.sum()
   .....: 

In [196]: window = 5

In [197]: s = pd.concat(
   .....:     [
   .....:         (pd.Series(vwap(df.iloc[i: i + window]), index=[df.index[i + window]]))
   .....:         for i in range(len(df) - window)
   .....:     ]
   .....: )
   .....: 

In [198]: s.round(2)
Out[198]: 
2014-01-06    0.09
2014-01-07    0.37
2014-01-08    0.12
2014-01-09    0.10
2014-01-10    0.14
              ... 
2014-04-06    0.06
2014-04-07    0.05
2014-04-08   -0.55
2014-04-09   -0.49
2014-04-10   -0.21
Length: 95, dtype: float64
```

## 시계열

### 시간 거리 가중 롤링 집계

시간 기반 롤링 윈도우 안에 감쇠 가중 집계를 적용할 수 있습니다. 가중치는 각 관측값이 윈도우에서 가장 최근 타임스탬프와 얼마나 떨어져 있는지에 따라 달라집니다. 이는 최근 값이 오래된 값보다 롤링 통계에 더 많이 기여해야 할 때, 특히 관측값이 시간상 균등한 간격이 아닌 경우에 유용합니다.

이 방식은 `rolling.apply`에 의존하고 각 윈도우마다 가중치를 다시 계산하므로 큰 데이터 집합에서는 느릴 수 있습니다.

```python
df = pd.DataFrame(
    {
        "timestamp": [
            "2024-01-01 01:00",
            "2024-01-01 02:00",
            "2024-01-01 05:00",
            "2024-01-01 05:00",
            "2024-01-01 07:00",
            "2024-01-01 08:00",
        ],
        "value": [12, 13, 20, 26, 24, 27],
    }
)

df["timestamp"] = pd.to_datetime(df["timestamp"])
df = df.set_index("timestamp")

def decay_weighted_mean(values, alpha=0.1):
    timestamps = values.index
    age_hours = (timestamps.max() - timestamps).total_seconds() / 3600
    weights = np.exp(-alpha * age_hours)
    return (weights * values).sum() / weights.sum()

result = (
    df["value"]
    .rolling("7h")
    .apply(decay_weighted_mean)
)
```

[두 시간 사이](https://stackoverflow.com/questions/14539992/pandas-drop-rows-outside-of-time-range)

[두 시간 사이의 인덱서 사용하기](https://stackoverflow.com/questions/17559885/pandas-dataframe-mask-based-on-index)

[주말을 제외하고 특정 시간만 포함하는 datetime 범위 구성하기](https://stackoverflow.com/a/24014440)

[벡터화된 조회](https://stackoverflow.com/questions/13893227/vectorized-look-up-of-values-in-pandas-dataframe)

[시계열의 집계와 플로팅](https://nipunbatra.github.io/blog/posts/2013-05-01-aggregation-timeseries.html)

시간이 열에 있고 날짜가 행에 있는 행렬을 시계열 형태의 연속된 행 시퀀스로 바꿉니다. [Python pandas DataFrame을 재배열하는 방법](https://stackoverflow.com/questions/15432659/how-to-rearrange-a-python-pandas-dataframe)

[시계열을 지정한 빈도로 재인덱싱할 때 중복 처리하기](https://stackoverflow.com/questions/22244383/pandas-df-refill-adding-two-columns-of-different-shape)

DatetimeIndex의 각 항목에 대해 그 달의 첫째 날 계산하기

```ipython
In [199]: dates = pd.date_range("2000-01-01", periods=5)

In [200]: dates.to_period(freq="M").to_timestamp()
Out[200]: 
DatetimeIndex(['2000-01-01', '2000-01-01', '2000-01-01', '2000-01-01',
               '2000-01-01'],
              dtype='datetime64[us]', freq=None)
```

시작 시간과 끝 시간이 있는 이벤트를 설명하는 행을 여러 행으로 나누어, 각 행이 고정 빈도의 단일 구간 안에 들어가게 합니다. 추가 열은 각 조각에 복제되며, 원래 행 레이블은 각 조각이 어느 이벤트에서 왔는지 식별합니다 [GH 34836](https://github.com/pandas-dev/pandas/issues/34836)

```ipython
In [201]: df = pd.DataFrame(
   .....:     {
   .....:         "start": pd.to_datetime(["2020-06-01 08:06", "2020-06-01 21:10"]),
   .....:         "stop": pd.to_datetime(["2020-06-01 09:14", "2020-06-02 01:30"]),
   .....:         "foo": ["bar", "baz"],
   .....:     }
   .....: )
   .....: 

In [202]: freq = "30min"

In [203]: def split_event(start, stop, freq):
   .....:     edges = pd.date_range(start.floor(freq), stop.ceil(freq), freq=freq)
   .....:     cuts = [start, *edges[(edges > start) & (edges < stop)], stop]
   .....:     return list(zip(cuts[:-1], cuts[1:]))
   .....: 

In [204]: result = df.assign(
   .....:     pieces=[split_event(start, stop, freq) for start, stop in zip(df["start"], df["stop"])]
   .....: ).explode("pieces")
   .....: 

In [205]: result[["start", "stop"]] = pd.DataFrame(result["pieces"].tolist(), index=result.index)

In [206]: result.drop(columns="pieces")
Out[206]: 
                start                stop  foo
0 2020-06-01 08:06:00 2020-06-01 08:30:00  bar
0 2020-06-01 08:30:00 2020-06-01 09:00:00  bar
0 2020-06-01 09:00:00 2020-06-01 09:14:00  bar
1 2020-06-01 21:10:00 2020-06-01 21:30:00  baz
1 2020-06-01 21:30:00 2020-06-01 22:00:00  baz
1 2020-06-01 22:00:00 2020-06-01 22:30:00  baz
1 2020-06-01 22:30:00 2020-06-01 23:00:00  baz
1 2020-06-01 23:00:00 2020-06-01 23:30:00  baz
1 2020-06-01 23:30:00 2020-06-02 00:00:00  baz
1 2020-06-02 00:00:00 2020-06-02 00:30:00  baz
1 2020-06-02 00:30:00 2020-06-02 01:00:00  baz
1 2020-06-02 01:00:00 2020-06-02 01:30:00  baz
```

### 리샘플링

[리샘플링](timeseries.md#timeseries-resampling) 문서.

[값의 시간 그룹화에 TimeGrouper 대신 Grouper 사용하기](https://stackoverflow.com/questions/15297053/how-can-i-divide-single-values-of-a-dataframe-by-monthly-averages)

[일부 결측값이 있는 시간 그룹화](https://stackoverflow.com/questions/33637312/pandas-grouper-by-frequency-with-completeness-requirement)

Grouper에 유효한 빈도 인수 [시계열](timeseries.md#timeseries-offset-aliases)

[MultiIndex를 사용한 그룹화](https://stackoverflow.com/questions/41483763/pandas-timegrouper-on-multiindex)

TimeGrouper와 다른 그룹화를 사용해 하위 그룹을 만든 다음 사용자 지정 함수 적용하기 [GH 3791](https://github.com/pandas-dev/pandas/issues/3791)

[사용자 지정 기간으로 리샘플링하기](https://stackoverflow.com/questions/15408156/resampling-with-custom-periods)

[새 날짜를 추가하지 않고 일중 프레임 리샘플링하기](https://stackoverflow.com/questions/14898574/resample-intraday-pandas-dataframe-without-add-new-days)

[분 단위 데이터 리샘플링하기](https://stackoverflow.com/questions/14861023/resampling-minute-data)

[groupby로 리샘플링하기](https://stackoverflow.com/q/18677271/564538)

## 병합

[조인](merging.md#merging-join) 문서.

[인덱스가 겹치는 두 데이터프레임 이어 붙이기(R의 rbind 흉내 내기)](https://stackoverflow.com/questions/14988480/pandas-version-of-rbind)

```ipython
In [207]: rng = pd.date_range("2000-01-01", periods=6)

In [208]: df1 = pd.DataFrame(np.random.randn(6, 3), index=rng, columns=["A", "B", "C"])

In [209]: df2 = df1.copy()
```

df 구성에 따라 `ignore_index`가 필요할 수 있습니다

```ipython
In [210]: df = pd.concat([df1, df2], ignore_index=True)

In [211]: df
Out[211]: 
           A         B         C
0   0.005581 -0.141065  0.328092
1   0.021672 -0.352088 -0.444963
2  -0.057350  0.890862  0.279513
3   0.852785 -0.853224  1.682849
4  -0.889863  0.463793 -1.533246
5   1.406591 -1.175524 -1.905383
6   0.005581 -0.141065  0.328092
7   0.021672 -0.352088 -0.444963
8  -0.057350  0.890862  0.279513
9   0.852785 -0.853224  1.682849
10 -0.889863  0.463793 -1.533246
11  1.406591 -1.175524 -1.905383
```

DataFrame의 셀프 조인 [GH 2996](https://github.com/pandas-dev/pandas/issues/2996)

```ipython
In [212]: df = pd.DataFrame(
   .....:     data={
   .....:         "Area": ["A"] * 5 + ["C"] * 2,
   .....:         "Bins": [110] * 2 + [160] * 3 + [40] * 2,
   .....:         "Test_0": [0, 1, 0, 1, 2, 0, 1],
   .....:         "Data": np.random.randn(7),
   .....:     }
   .....: )
   .....: 

In [213]: df
Out[213]: 
  Area  Bins  Test_0      Data
0    A   110       0 -0.197435
1    A   110       1 -0.831425
2    A   160       0 -0.138160
3    A   160       1  1.663817
4    A   160       2 -0.368981
5    C    40       0  1.058936
6    C    40       1  0.258897

In [214]: df["Test_1"] = df["Test_0"] - 1

In [215]: pd.merge(
   .....:     df,
   .....:     df,
   .....:     left_on=["Bins", "Area", "Test_0"],
   .....:     right_on=["Bins", "Area", "Test_1"],
   .....:     suffixes=("_L", "_R"),
   .....: )
   .....: 
Out[215]: 
  Area  Bins  Test_0_L    Data_L  Test_1_L  Test_0_R    Data_R  Test_1_R
0    A   110         0 -0.197435        -1         1 -0.831425         0
1    A   160         0 -0.138160        -1         1  1.663817         0
2    A   160         1  1.663817         0         2 -0.368981         1
3    C    40         0  1.058936        -1         1  0.258897         0
```

[인덱스를 설정하고 조인하는 방법](https://stackoverflow.com/questions/14341805/pandas-merge-pd-merge-how-to-set-the-index-and-join)

[KDB와 같은 asof 조인](https://stackoverflow.com/questions/12322289/kdb-like-asof-join-for-timeseries-data-in-pandas/12336039#12336039)

[값에 기반한 조건으로 조인하기](https://stackoverflow.com/questions/15581829/how-to-perform-an-inner-or-outer-join-of-dataframes-with-pandas-on-non-simplisti)

[searchsorted를 사용해 범위 안의 값을 기준으로 병합하기](https://stackoverflow.com/questions/25125626/pandas-merge-with-logic/2512764)

## 플롯

[플로팅](visualization.md#visualization) 문서.

[Matplotlib을 R처럼 보이게 만들기](https://stackoverflow.com/questions/14349055/making-matplotlib-graphs-look-like-r-by-default)

[x축의 주 레이블과 보조 레이블 설정하기](https://stackoverflow.com/questions/12945971/pandas-timeseries-plot-setting-x-axis-major-and-minor-ticks-and-labels)

[IPython Jupyter 노트북에 여러 차트 그리기](https://stackoverflow.com/questions/16392921/make-more-than-one-chart-in-same-ipython-notebook-cell)

[여러 선이 있는 그래프 만들기](https://stackoverflow.com/questions/16568964/make-a-multiline-plot-from-csv-file-in-matplotlib)

[히트맵 그리기](https://stackoverflow.com/questions/17050202/plot-timeseries-of-histograms-in-python)

[시계열 그래프에 주석 달기](https://stackoverflow.com/questions/11067368/annotate-time-series-plot-in-matplotlib)

[시계열 그래프에 주석 달기 #2](https://stackoverflow.com/questions/17891493/annotating-points-from-a-pandas-dataframe-in-matplotlib-plot)

[Pandas, Vincent, xlsxwriter를 사용해 excel 파일에 내장된 그래프 생성하기](https://pandas-xlsxwriter-charts.readthedocs.io/)

[층화 변수의 각 사분위수에 대한 상자 그림](https://stackoverflow.com/questions/23232989/boxplot-stratified-by-column-in-python-pandas)

```ipython
In [216]: df = pd.DataFrame(
   .....:     {
   .....:         "stratifying_var": np.random.uniform(0, 100, 20),
   .....:         "price": np.random.normal(100, 5, 20),
   .....:     }
   .....: )
   .....: 

In [217]: df["quartiles"] = pd.qcut(
   .....:     df["stratifying_var"], 4, labels=["0-25%", "25-50%", "50-75%", "75-100%"]
   .....: )
   .....: 

In [218]: df.boxplot(column="price", by="quartiles")
Out[218]: <Axes: title={'center': 'price'}, xlabel='quartiles'>
```

![../../../../pandas/_images/quartile_boxplot.png.webp](../../../pandas/_images/quartile_boxplot.png.webp)

## 데이터 입력/출력

[SQL과 HDF5의 성능 비교](https://stackoverflow.com/q/16628329)

### CSV

[CSV](io.md#io-read-csv-table) 문서

[read_csv 활용 사례](https://www.datacamp.com/tutorial/pandas-read-csv)

[csv에 추가하기](https://stackoverflow.com/questions/17134942/pandas-dataframe-output-end-of-csv)

[csv를 청크별로 읽기](https://stackoverflow.com/questions/11622652/large-persistent-dataframe-in-pandas/12193309#12193309)

조건과 일치하는 행만 청크별로 읽어, 파일 전체가 아니라 한 번에 `chunksize`개 행만 읽기 [GH 32072](https://github.com/pandas-dev/pandas/issues/32072)

```ipython
In [219]: from io import StringIO

In [220]: data = "col_1,col_2\n940,45\n1040,52\n1530,46\n753,43\n890,32\n"

In [221]: pd.concat(
   .....:     (chunk.query("col_1 >= 1000") for chunk in pd.read_csv(StringIO(data), chunksize=2)),
   .....:     ignore_index=True,
   .....: )
   .....: 
Out[221]: 
   col_1  col_2
0   1040     52
1   1530     46
```

[프레임의 처음 몇 줄 읽기](https://stackoverflow.com/questions/15008970/way-to-read-first-few-lines-for-pandas-dataframe)

압축되어 있지만 `gzip/bz2`(`read_csv`가 이해하는 네이티브 압축 형식)로 압축되지 않은 파일 읽기. 이 예제는 `WinZipped` 파일을 보여 주지만, 컨텍스트 매니저 안에서 파일을 열고 그 핸들을 사용해 읽는 일반적인 응용입니다. [여기를 참고하세요](https://stackoverflow.com/questions/17789907/pandas-convert-winzipped-csv-file-to-data-frame)

[파일에서 dtype 추론하기](https://stackoverflow.com/questions/15555005/get-inferred-dataframe-types-iteratively-using-chunksize)

잘못된 줄 처리하기 [GH 2886](https://github.com/pandas-dev/pandas/issues/2886)

`read_csv`의 주석 문자가 들어 있는 필드는 따옴표로 묶이지 않으면 다시 읽을 때 잘립니다. `quoting=csv.QUOTE_NONNUMERIC`으로 써서 모든 문자열을 따옴표로 묶으세요. 읽을 때 기본 C 엔진만 따옴표를 존중한다는 점에 유의하세요. `engine="python"`은 관계없이 주석을 제거합니다 [GH 27637](https://github.com/pandas-dev/pandas/issues/27637)

```ipython
In [222]: import csv

In [223]: from io import StringIO

In [224]: df = pd.DataFrame({"strings": ["a#b", "plain"], "value": [1, 2]})

In [225]: out = df.to_csv(index=False, quoting=csv.QUOTE_NONNUMERIC)

In [226]: print(out)
"strings","value"
"a#b",1
"plain",2

In [227]: pd.read_csv(StringIO(out), comment="#")
Out[227]: 
  strings  value
0     a#b      1
1   plain      2
```

[중복을 쓰지 않고 여러 행 인덱스 CSV 쓰기](https://stackoverflow.com/questions/17349574/pandas-write-multiindex-rows-with-to-csv)

#### 여러 파일을 읽어 하나의 DataFrame 만들기

여러 파일을 단일 DataFrame으로 결합하는 가장 좋은 방법은 개별 프레임을 하나씩 읽고, 모든 개별 프레임을 리스트에 넣은 다음, `pd.concat()`을 사용해 리스트의 프레임들을 결합하는 것입니다.

```ipython
In [228]: for i in range(3):
   .....:     data = pd.DataFrame(np.random.randn(10, 4))
   .....:     data.to_csv("file_{}.csv".format(i))
   .....: 

In [229]: files = ["file_0.csv", "file_1.csv", "file_2.csv"]

In [230]: result = pd.concat([pd.read_csv(f) for f in files], ignore_index=True)
```

같은 방식으로 패턴과 일치하는 모든 파일을 읽을 수 있습니다. 다음은 `glob`을 사용한 예제입니다.

```ipython
In [231]: import glob

In [232]: import os

In [233]: files = glob.glob("file_*.csv")

In [234]: result = pd.concat([pd.read_csv(f) for f in files], ignore_index=True)
```

마지막으로 이 전략은 [입출력 문서](io.md#io)에 설명된 다른 `pd.read_*(...)` 함수에서도 동작합니다.

#### 여러 열에 있는 날짜 구성 요소 파싱하기

여러 열에 있는 날짜 구성 요소는 format을 사용하면 더 빠르게 파싱됩니다

```ipython
In [235]: i = pd.date_range("20000101", periods=10000)

In [236]: df = pd.DataFrame({"year": i.year, "month": i.month, "day": i.day})

In [237]: df.head()
Out[237]: 
   year  month  day
0  2000      1    1
1  2000      1    2
2  2000      1    3
3  2000      1    4
4  2000      1    5

In [238]: %timeit pd.to_datetime((df.year * 10000 + df.month * 100 + df.day).astype(str), format='%Y%m%d')
   .....: ds = df.apply(lambda x: "%04d%02d%02d" % (x["year"], x["month"], x["day"]), axis=1)
   .....: ds.head()
   .....: %timeit pd.to_datetime(ds)
   .....: 
2.08 ms +- 44.7 us per loop (mean +- std. dev. of 7 runs, 1,000 loops each)
1.83 ms +- 10.1 us per loop (mean +- std. dev. of 7 runs, 1,000 loops each)
```

#### 머리글과 데이터 사이의 행 건너뛰기

```ipython
In [239]: data = """;;;;
   .....:  ;;;;
   .....:  ;;;;
   .....:  ;;;;
   .....:  ;;;;
   .....:  ;;;;
   .....: ;;;;
   .....:  ;;;;
   .....:  ;;;;
   .....: ;;;;
   .....: date;Param1;Param2;Param4;Param5
   .....:     ;m²;°C;m²;m
   .....: ;;;;
   .....: 01.01.1990 00:00;1;1;2;3
   .....: 01.01.1990 01:00;5;3;4;5
   .....: 01.01.1990 02:00;9;5;6;7
   .....: 01.01.1990 03:00;13;7;8;9
   .....: 01.01.1990 04:00;17;9;10;11
   .....: 01.01.1990 05:00;21;11;12;13
   .....: """
   .....:
```

##### 방법 1: 건너뛸 행을 명시적으로 전달하기

```ipython
In [240]: from io import StringIO

In [241]: pd.read_csv(
   .....:     StringIO(data),
   .....:     sep=";",
   .....:     skiprows=[11, 12],
   .....:     index_col=0,
   .....:     parse_dates=True,
   .....:     header=10,
   .....: )
   .....: 
Out[241]: 
                     Param1  Param2  Param4  Param5
date                                               
1990-01-01 00:00:00       1       1       2       3
1990-01-01 01:00:00       5       3       4       5
1990-01-01 02:00:00       9       5       6       7
1990-01-01 03:00:00      13       7       8       9
1990-01-01 04:00:00      17       9      10      11
1990-01-01 05:00:00      21      11      12      13
```

##### 방법 2: 열 이름을 읽은 다음 데이터 읽기

```ipython
In [242]: pd.read_csv(StringIO(data), sep=";", header=10, nrows=10).columns
Out[242]: Index(['date', 'Param1', 'Param2', 'Param4', 'Param5'], dtype='str')

In [243]: columns = pd.read_csv(StringIO(data), sep=";", header=10, nrows=10).columns

In [244]: pd.read_csv(
   .....:     StringIO(data), sep=";", index_col=0, header=12, parse_dates=True, names=columns
   .....: )
   .....: 
Out[244]: 
                     Param1  Param2  Param4  Param5
date                                               
1990-01-01 00:00:00       1       1       2       3
1990-01-01 01:00:00       5       3       4       5
1990-01-01 02:00:00       9       5       6       7
1990-01-01 03:00:00      13       7       8       9
1990-01-01 04:00:00      17       9      10      11
1990-01-01 05:00:00      21      11      12      13
```

### SQL

[SQL](io.md#io-sql) 문서

[SQL로 데이터베이스에서 읽기](https://stackoverflow.com/questions/10065051/python-pandas-and-databases-like-mysql)

### Excel

[Excel](io.md#io-excel) 문서

[파일 유사 핸들에서 읽기](https://stackoverflow.com/questions/15588713/sheets-of-excel-workbook-from-a-url-into-a-pandas-dataframe)

[XlsxWriter 출력의 서식 수정하기](https://pbpython.com/improve-pandas-excel-output.html)

보이는 시트만 읽기 [GH 19842#issuecomment-892150745](https://github.com/pandas-dev/pandas/issues/19842#issuecomment-892150745)

### HTML

[기본 요청 헤더를 처리할 수 없는 서버에서 HTML 테이블 읽기](https://stackoverflow.com/a/18939272/564538)

### HDFStore

[HDFStore](io.md#io-hdf5) 문서

[Timestamp 인덱스를 사용한 간단한 쿼리](https://stackoverflow.com/questions/13926089/selecting-columns-from-pandas-hdfstore-table)

연결된 다중 테이블 계층을 사용해 이종 데이터 관리하기 [GH 3032](https://github.com/pandas-dev/pandas/issues/3032)

[행이 수백만 개인 디스크 테이블 병합하기](https://stackoverflow.com/questions/14614512/merging-two-tables-with-millions-of-rows-in-python/14617925#14617925)

[여러 프로세스/스레드에서 저장소에 쓸 때 불일치 피하기](https://stackoverflow.com/a/29014295/2858145)

큰 저장소에서 청크별로 중복 제거하기. 본질적으로 재귀적 축소 연산입니다. csv 파일에서 데이터를 받아 청크별로 저장소를 만드는 함수를 보여 주며, 날짜 파싱도 포함합니다. [여기를 참고하세요](https://stackoverflow.com/questions/16110252/need-to-compare-very-large-files-around-1-5gb-in-python/16110391#16110391)

[csv 파일에서 청크별로 저장소 만들기](https://stackoverflow.com/questions/20428355/appending-column-to-frame-of-hdf-file-in-pandas/20428786#20428786)

[고유한 인덱스를 만들면서 저장소에 추가하기](https://stackoverflow.com/questions/16997048/how-does-one-append-large-amounts-of-data-to-a-pandas-hdfstore-and-get-a-natural/16999397#16999397)

[대용량 데이터 작업 흐름](https://stackoverflow.com/q/14262433)

[일련의 파일을 읽은 다음 추가하면서 저장소에 전역적으로 고유한 인덱스 제공하기](https://stackoverflow.com/questions/16997048/how-does-one-append-large-amounts-of-data-to-a-pandas-hdfstore-and-get-a-natural)

[그룹 밀도가 낮은 HDFStore의 groupby](https://stackoverflow.com/questions/15798209/pandas-group-by-query-on-large-data-in-hdfstore)

[그룹 밀도가 높은 HDFStore의 groupby](https://stackoverflow.com/questions/25459982/trouble-with-grouby-on-millions-of-keys-on-a-chunked-file-in-python-pandas/25471765#25471765)

[HDFStore의 계층적 쿼리](https://stackoverflow.com/questions/22777284/improve-query-performance-from-a-large-hdfstore-table-with-pandas/22820780#22820780)

[HDFStore로 개수 세기](https://stackoverflow.com/questions/20497897/converting-dict-of-dicts-into-pandas-dataframe-memory-issues)

[HDFStore 예외 문제 해결하기](https://stackoverflow.com/questions/15488809/how-to-trouble-shoot-hdfstore-exception-cannot-find-the-correct-atom-type)

[문자열로 min_itemsize 설정하기](https://stackoverflow.com/questions/15988871/hdfstore-appendstring-dataframe-fails-when-string-column-contents-are-longer)

[ptrepack을 사용해 저장소에 완전히 정렬된 인덱스 만들기](https://stackoverflow.com/questions/17893370/ptrepack-sortby-needs-full-index)

그룹 노드에 어트리뷰트 저장하기

```ipython
In [245]: df = pd.DataFrame(np.random.randn(8, 3))

In [246]: store = pd.HDFStore("test.h5")

In [247]: store["df"] = df

# you can store an arbitrary Python object via pickle
In [248]: store.get_storer("df").attrs.my_attribute = {"A": 10}

In [249]: store.get_storer("df").attrs.my_attribute
Out[249]: {'A': 10}
```

PyTables에 `driver` 매개변수를 전달해 HDFStore를 메모리에서 만들거나 읽을 수 있습니다. 변경 사항은 HDFStore를 닫을 때만 디스크에 기록됩니다.

```ipython
In [250]: store = pd.HDFStore("test.h5", "w", driver="H5FD_CORE")

In [251]: df = pd.DataFrame(np.random.randn(8, 3))

In [252]: store["test"] = df

# only after closing the store, data is written to disk:
In [253]: store.close()
```

### 바이너리 파일

C 구조체의 배열로 이루어진 바이너리 파일을 읽어야 한다면, pandas는 NumPy 레코드 배열을 바로 받아들입니다. 예를 들어 64비트 기계에서 `gcc main.c -std=gnu99`로 컴파일한 `main.c`라는 파일의 다음 C 프로그램이 있을 때,

```c
#include <stdio.h>
#include <stdint.h>

typedef struct _Data
{
    int32_t count;
    double avg;
    float scale;
} Data;

int main(int argc, const char *argv[])
{
    size_t n = 10;
    Data d[n];

    for (int i = 0; i < n; ++i)
    {
        d[i].count = i;
        d[i].avg = i + 1.0;
        d[i].scale = (float) i + 2.0f;
    }

    FILE *file = fopen("binary.dat", "wb");
    fwrite(&d, sizeof(Data), n, file);
    fclose(file);

    return 0;
}
```

다음 Python 코드는 바이너리 파일 `'binary.dat'`를 pandas `DataFrame`으로 읽으며, 구조체의 각 요소는 프레임의 열에 대응합니다.

```python
names = "count", "avg", "scale"

# note that the offsets are larger than the size of the type because of
# struct padding
offsets = 0, 8, 16
formats = "i4", "f8", "f4"
dt = np.dtype({"names": names, "offsets": offsets, "formats": formats}, align=True)
df = pd.DataFrame(np.fromfile("binary.dat", dt))
```

참고

구조체 요소의 오프셋은 파일이 만들어진 기계의 아키텍처에 따라 다를 수 있습니다. 이와 같은 원시 바이너리 파일 형식은 플랫폼 간에 호환되지 않으므로 일반적인 데이터 저장에 사용하는 것은 권장하지 않습니다. pandas의 입출력 기능이 모두 지원하는 HDF5나 parquet을 권장합니다.

## 계산

[시계열의 수치 적분(표본 기반)](https://nbviewer.ipython.org/gist/metakermit/5720498)

### 상관관계

[`DataFrame.corr()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.corr.html#pandas.DataFrame.corr "(pandasref에서)")로 계산한 상관 행렬의 하삼각(또는 상삼각) 형태를 얻는 것이 유용한 경우가 많습니다. 이는 다음과 같이 `where`에 불리언 마스크를 전달해 할 수 있습니다.

```ipython
In [254]: df = pd.DataFrame(np.random.random(size=(100, 5)))

In [255]: corr_mat = df.corr()

In [256]: mask = np.tril(np.ones_like(corr_mat, dtype=np.bool_), k=-1)

In [257]: corr_mat.where(mask)
Out[257]: 
          0         1         2         3   4
0       NaN       NaN       NaN       NaN NaN
1 -0.092049       NaN       NaN       NaN NaN
2  0.095091 -0.019222       NaN       NaN NaN
3  0.061613  0.061839  0.010327       NaN NaN
4 -0.065716  0.116280  0.075950 -0.063626 NaN
```

상관 강도로 정렬하여 각 쌍을 한 번만 나열하려면, 마스크된 행렬을 Series로 스택하고 절댓값으로 정렬하세요 [GH 24728](https://github.com/pandas-dev/pandas/issues/24728)

```ipython
In [258]: pairs = corr_mat.where(mask).stack().dropna()

In [259]: pairs.sort_values(key=abs, ascending=False)
Out[259]: 
4  1    0.116280
2  0    0.095091
1  0   -0.092049
4  2    0.075950
   0   -0.065716
   3   -0.063626
3  1    0.061839
   0    0.061613
2  1   -0.019222
3  2    0.010327
dtype: float64
```

`DataFrame.corr`의 `method` 인수는 이름이 있는 상관 유형 외에 콜러블도 받을 수 있습니다. 여기서는 `DataFrame` 객체의 [거리 상관](https://en.wikipedia.org/wiki/Distance_correlation) 행렬을 계산합니다.

```ipython
In [260]: def distcorr(x, y):
   .....:     n = len(x)
   .....:     a = np.zeros(shape=(n, n))
   .....:     b = np.zeros(shape=(n, n))
   .....:     for i in range(n):
   .....:         for j in range(i + 1, n):
   .....:             a[i, j] = abs(x[i] - x[j])
   .....:             b[i, j] = abs(y[i] - y[j])
   .....:     a += a.T
   .....:     b += b.T
   .....:     a_bar = np.vstack([np.nanmean(a, axis=0)] * n)
   .....:     b_bar = np.vstack([np.nanmean(b, axis=0)] * n)
   .....:     A = a - a_bar - a_bar.T + np.full(shape=(n, n), fill_value=a_bar.mean())
   .....:     B = b - b_bar - b_bar.T + np.full(shape=(n, n), fill_value=b_bar.mean())
   .....:     cov_ab = np.sqrt(np.nansum(A * B)) / n
   .....:     std_a = np.sqrt(np.sqrt(np.nansum(A ** 2)) / n)
   .....:     std_b = np.sqrt(np.sqrt(np.nansum(B ** 2)) / n)
   .....:     return cov_ab / std_a / std_b
   .....: 

In [261]: df = pd.DataFrame(np.random.normal(size=(100, 3)))

In [262]: df.corr(method=distcorr)
Out[262]: 
          0         1         2
0  1.000000  0.132965  0.152845
1  0.132965  1.000000  0.217007
2  0.152845  0.217007  1.000000
```

## 시간 차이

[시간 차이](timedeltas.md#timedeltas-timedeltas) 문서.

[시간 차이 사용하기](https://github.com/pandas-dev/pandas/pull/2899)

```ipython
In [263]: import datetime

In [264]: s = pd.Series(pd.date_range("2012-1-1", periods=3, freq="D"))

In [265]: s - s.max()
Out[265]: 
0   -2 days
1   -1 days
2    0 days
dtype: timedelta64[us]

In [266]: s.max() - s
Out[266]: 
0   2 days
1   1 days
2   0 days
dtype: timedelta64[us]

In [267]: s - datetime.datetime(2011, 1, 1, 3, 5)
Out[267]: 
0   364 days 20:55:00
1   365 days 20:55:00
2   366 days 20:55:00
dtype: timedelta64[us]

In [268]: s + datetime.timedelta(minutes=5)
Out[268]: 
0   2012-01-01 00:05:00
1   2012-01-02 00:05:00
2   2012-01-03 00:05:00
dtype: datetime64[us]

In [269]: datetime.datetime(2011, 1, 1, 3, 5) - s
Out[269]: 
0   -365 days +03:05:00
1   -366 days +03:05:00
2   -367 days +03:05:00
dtype: timedelta64[us]

In [270]: datetime.timedelta(minutes=5) + s
Out[270]: 
0   2012-01-01 00:05:00
1   2012-01-02 00:05:00
2   2012-01-03 00:05:00
dtype: datetime64[us]
```

[시간 차이와 날짜 더하고 빼기](https://stackoverflow.com/questions/16385785/add-days-to-dates-in-dataframe)

```ipython
In [271]: deltas = pd.Series([datetime.timedelta(days=i) for i in range(3)])

In [272]: df = pd.DataFrame({"A": s, "B": deltas})

In [273]: df
Out[273]: 
           A      B
0 2012-01-01 0 days
1 2012-01-02 1 days
2 2012-01-03 2 days

In [274]: df["New Dates"] = df["A"] + df["B"]

In [275]: df["Delta"] = df["A"] - df["New Dates"]

In [276]: df
Out[276]: 
           A      B  New Dates   Delta
0 2012-01-01 0 days 2012-01-01  0 days
1 2012-01-02 1 days 2012-01-03 -1 days
2 2012-01-03 2 days 2012-01-05 -2 days

In [277]: df.dtypes
Out[277]: 
A             datetime64[us]
B            timedelta64[us]
New Dates     datetime64[us]
Delta        timedelta64[us]
dtype: object
```

[또 다른 예](https://stackoverflow.com/questions/15683588/iterating-through-a-pandas-dataframe)

datetime과 비슷하게 np.nan을 사용해 값을 NaT로 설정할 수 있습니다

```ipython
In [278]: y = s - s.shift()

In [279]: y
Out[279]: 
0      NaT
1   1 days
2   1 days
dtype: timedelta64[us]

In [280]: y[1] = np.nan

In [281]: y
Out[281]: 
0      NaT
1      NaT
2   1 days
dtype: timedelta64[us]
```

## 예제 데이터 만들기

R의 `expand.grid()` 함수처럼 주어진 값들의 모든 조합으로 데이터프레임을 만들려면, 키가 열 이름이고 값이 데이터 값의 리스트인 딕셔너리를 만들면 됩니다.

```ipython
In [282]: def expand_grid(data_dict):
   .....:     rows = itertools.product(*data_dict.values())
   .....:     return pd.DataFrame.from_records(rows, columns=data_dict.keys())
   .....: 

In [283]: df = expand_grid(
   .....:     {"height": [60, 70], "weight": [100, 140, 180], "sex": ["Male", "Female"]}
   .....: )
   .....: 

In [284]: df
Out[284]: 
    height  weight     sex
0       60     100    Male
1       60     100  Female
2       60     140    Male
3       60     140  Female
4       60     180    Male
5       60     180  Female
6       70     100    Male
7       70     100  Female
8       70     140    Male
9       70     140  Female
10      70     180    Male
11      70     180  Female
```

## 상수 Series

series의 값이 상수인지 평가하려면 `series.nunique() <= 1`인지 확인할 수 있습니다. 그러나 모든 고유한 값을 먼저 세지 않는, 성능이 더 좋은 방법은 다음과 같습니다.

```ipython
In [285]: v = s.to_numpy()

In [286]: is_constant = v.shape[0] == 0 or (s[0] == s).all()
```

이 방법은 series에 결측값이 없다고 가정합니다. NA 값을 삭제하려는 경우에는 먼저 그 값들을 제거하면 됩니다.

```ipython
In [287]: v = s.dropna().to_numpy()

In [288]: is_constant = v.shape[0] == 0 or (s[0] == s).all()
```

결측값을 다른 모든 값과 구별되는 것으로 간주한다면 다음을 사용할 수 있습니다.

```ipython
In [289]: v = s.to_numpy()

In [290]: is_constant = v.shape[0] == 0 or (s[0] == s).all() or not pd.notna(v).any()
```

(이 예제는 `np.nan`, `pd.NA`, `None`을 구별하지 않는다는 점에 유의하세요)
