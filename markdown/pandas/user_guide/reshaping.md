<!-- 원문: https://pandas.pydata.org/docs/user_guide/reshaping.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 재구성과 피벗 테이블

pandas는 추가 데이터 처리나 데이터 요약을 위해 데이터의 표현을 바꾸도록 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 조작하는 메서드를 제공합니다.

- [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")과 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)"): 하나 이상의 이산 범주 안에서 고유한 값을 그룹화합니다.
- [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")과 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)"): 각각 열 레벨이나 행 레벨을 반대 축으로 피벗합니다.
- [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")와 [`wide_to_long()`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html#pandas.wide_to_long "(pandasref에서)"): 넓은 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 긴 형식으로 언피벗합니다.
- [`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")와 [`from_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.from_dummies.html#pandas.from_dummies "(pandasref에서)"): 지시 변수와의 상호 변환입니다.
- [`explode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)"): 리스트 유사 값의 열을 개별 행으로 변환합니다.
- [`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)"): 여러 1차원 요인 배열의 교차표를 계산합니다.
- [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)"): 연속 변수를 이산적인 범주형 값으로 변환합니다
- [`factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.factorize.html#pandas.factorize "(pandasref에서)"): 1차원 변수를 정수 레이블로 인코딩합니다.

## [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")과 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")

![../../../../pandas/_images/reshaping_pivot.png.webp](../../../pandas/_images/reshaping_pivot.png.webp)

### [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")

데이터는 이른바 “스택” 또는 “레코드” 형식으로 저장되는 경우가 많습니다. “레코드” 또는 “넓은” 형식에서는 보통 대상마다 행이 하나 있습니다. “스택” 또는 “긴” 형식에서는 해당하는 경우 대상마다 행이 여러 개 있습니다.

```ipython
In [1]: data = {
   ...:    "value": range(12),
   ...:    "variable": ["A"] * 3 + ["B"] * 3 + ["C"] * 3 + ["D"] * 3,
   ...:    "date": pd.to_datetime(["2020-01-03", "2020-01-04", "2020-01-05"] * 4)
   ...: }
   ...: 

In [2]: df = pd.DataFrame(data)
```

각 고유 변수로 시계열 연산을 수행하려면 `columns`가 고유 변수이고 날짜로 이루어진 `index`가 개별 관측값을 식별하는 표현이 더 좋습니다. 데이터를 이 형태로 재구성하려면 [`DataFrame.pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)") 메서드(최상위 함수 [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")으로도 구현되어 있음)를 사용합니다.

```ipython
In [3]: pivoted = df.pivot(index="date", columns="variable", values="value")

In [4]: pivoted
Out[4]: 
variable    A  B  C   D
date                   
2020-01-03  0  3  6   9
2020-01-04  1  4  7  10
2020-01-05  2  5  8  11
```

`values` 인수를 생략하고 입력 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 [`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)")의 열이나 인덱스 입력으로 사용되지 않는 값 열이 둘 이상 있으면, 결과로 나온 “피벗된” [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 최상위 레벨이 해당 값 열을 나타내는 [계층적 열](advanced.md#advanced-hierarchical)을 갖습니다.

```ipython
In [5]: df["value2"] = df["value"] * 2

In [6]: pivoted = df.pivot(index="date", columns="variable")

In [7]: pivoted
Out[7]: 
           value           value2            
variable       A  B  C   D      A   B   C   D
date                                         
2020-01-03     0  3  6   9      0   6  12  18
2020-01-04     1  4  7  10      2   8  14  20
2020-01-05     2  5  8  11      4  10  16  22
```

그런 다음 피벗된 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 일부를 선택할 수 있습니다.

```ipython
In [8]: pivoted["value2"]
Out[8]: 
variable    A   B   C   D
date                     
2020-01-03  0   6  12  18
2020-01-04  2   8  14  20
2020-01-05  4  10  16  22
```

데이터가 동종 타입인 경우 이는 기반 데이터에 대한 뷰를 반환한다는 점에 유의하세요.

참고

[`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot.html#pandas.pivot "(pandasref에서)")은 `index`와 `columns`로 지정한 행이 고유한 경우만 처리할 수 있습니다. 데이터에 중복이 있으면 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")을 사용하세요.

### [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")

[`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)")이 여러 데이터 타입에 대한 범용 피벗을 제공하는 한편, pandas는 숫자 데이터를 집계하며 피벗하기 위한 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")이나 [`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html#pandas.DataFrame.pivot_table "(pandasref에서)")도 제공합니다.

[`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)") 함수를 사용하면 스프레드시트 방식의 피벗 테이블을 만들 수 있습니다. 몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-pivot)을 참고하세요.

```ipython
In [9]: import datetime

In [10]: df = pd.DataFrame(
   ....:     {
   ....:         "A": ["one", "one", "two", "three"] * 6,
   ....:         "B": ["A", "B", "C"] * 8,
   ....:         "C": ["foo", "foo", "foo", "bar", "bar", "bar"] * 4,
   ....:         "D": np.random.randn(24),
   ....:         "E": np.random.randn(24),
   ....:         "F": [datetime.datetime(2013, i, 1) for i in range(1, 13)]
   ....:         + [datetime.datetime(2013, i, 15) for i in range(1, 13)],
   ....:     }
   ....: )
   ....: 

In [11]: df
Out[11]: 
        A  B    C         D         E          F
0     one  A  foo  0.469112  0.404705 2013-01-01
1     one  B  foo -0.282863  0.577046 2013-02-01
2     two  C  foo -1.509059 -1.715002 2013-03-01
3   three  A  bar -1.135632 -1.039268 2013-04-01
4     one  B  bar  1.212112 -0.370647 2013-05-01
..    ... ..  ...       ...       ...        ...
19  three  B  foo -1.087401 -0.472035 2013-08-15
20    one  C  foo -0.673690 -0.013960 2013-09-15
21    one  A  bar  0.113648 -0.362543 2013-10-15
22    two  B  bar -1.478427 -0.006154 2013-11-15
23  three  C  bar  0.524988 -0.923061 2013-12-15

[24 rows x 6 columns]

In [12]: pd.pivot_table(df, values="D", index=["A", "B"], columns=["C"])
Out[12]: 
C             bar       foo
A     B                    
one   A -0.995460  0.595334
      B  0.393570 -0.494817
      C  0.196903 -0.767769
three A -0.431886       NaN
      B       NaN -1.065818
      C  0.798396       NaN
two   A       NaN  0.197720
      B -0.986678       NaN
      C       NaN -1.274317

In [13]: pd.pivot_table(
   ....:     df, values=["D", "E"],
   ....:     index=["B"],
   ....:     columns=["A", "C"],
   ....:     aggfunc="sum",
   ....: )
   ....: 
Out[13]: 
          D                      ...                             
A       one               three  ...                two          
C       bar       foo       bar  ...       foo      bar       foo
B                                ...                             
A -1.990921  1.190667 -0.863772  ...       NaN      NaN -1.067650
B  0.787140 -0.989634       NaN  ...  0.372851  1.63741       NaN
C  0.393806 -1.535539  1.596791  ...       NaN      NaN -3.491906

[3 rows x 12 columns]

In [14]: pd.pivot_table(
   ....:     df, values="E",
   ....:     index=["B", "C"],
   ....:     columns=["A"],
   ....:     aggfunc=["sum", "mean"],
   ....: )
   ....: 
Out[14]: 
            sum                          mean                    
A           one     three       two       one     three       two
B C                                                              
A bar -0.471593 -2.008182       NaN -0.235796 -1.004091       NaN
  foo  0.761726       NaN -1.067650  0.380863       NaN -0.533825
B bar -1.665170       NaN  1.637410 -0.832585       NaN  0.818705
  foo -0.097554  0.372851       NaN -0.048777  0.186425       NaN
C bar -0.744154 -2.392449       NaN -0.372077 -1.196224       NaN
  foo  1.061810       NaN -3.491906  0.530905       NaN -1.745953
```

결과는 인덱스나 열에 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있을 수 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")입니다. `values` 열 이름을 지정하지 않으면 피벗 테이블은 열의 추가 계층 레벨에 모든 데이터를 포함합니다.

```ipython
In [15]: pd.pivot_table(df[["A", "B", "C", "D", "E"]], index=["A", "B"], columns=["C"])
Out[15]: 
                D                   E          
C             bar       foo       bar       foo
A     B                                        
one   A -0.995460  0.595334 -0.235796  0.380863
      B  0.393570 -0.494817 -0.832585 -0.048777
      C  0.196903 -0.767769 -0.372077  0.530905
three A -0.431886       NaN -1.004091       NaN
      B       NaN -1.065818       NaN  0.186425
      C  0.798396       NaN -1.196224       NaN
two   A       NaN  0.197720       NaN -0.533825
      B -0.986678       NaN  0.818705       NaN
      C       NaN -1.274317       NaN -1.745953
```

또한 `index`와 `columns` 키워드에 [`Grouper`](https://pandas.pydata.org/docs/reference/api/pandas.Grouper.html#pandas.Grouper "(pandasref에서)")를 사용할 수 있습니다. [`Grouper`](https://pandas.pydata.org/docs/reference/api/pandas.Grouper.html#pandas.Grouper "(pandasref에서)")에 관한 자세한 내용은 [Grouper 지정으로 그룹화하기](groupby.md#groupby-specify)를 참고하세요.

```ipython
In [16]: pd.pivot_table(df, values="D", index=pd.Grouper(freq="ME", key="F"), columns="C")
Out[16]: 
C                bar       foo
F                             
2013-01-31       NaN  0.595334
2013-02-28       NaN -0.494817
2013-03-31       NaN -1.274317
2013-04-30 -0.431886       NaN
2013-05-31  0.393570       NaN
2013-06-30  0.196903       NaN
2013-07-31       NaN  0.197720
2013-08-31       NaN -1.065818
2013-09-30       NaN -0.767769
2013-10-31 -0.995460       NaN
2013-11-30 -0.986678       NaN
2013-12-31  0.798396       NaN
```

#### 여백 합계 추가하기

[`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot_table.html#pandas.DataFrame.pivot_table "(pandasref에서)")에 `margins=True`를 전달하면, 행과 열의 범주에 걸친 부분 그룹 집계가 있는 `All` 레이블의 행과 열이 추가됩니다.

```ipython
In [17]: table = df.pivot_table(
   ....:     index=["A", "B"],
   ....:     columns="C",
   ....:     values=["D", "E"],
   ....:     margins=True,
   ....:     aggfunc="std"
   ....: )
   ....: 

In [18]: table
Out[18]: 
                D                             E                    
C             bar       foo       All       bar       foo       All
A     B                                                            
one   A  1.568517  0.178504  1.293926  0.179247  0.033718  0.371275
      B  1.157593  0.299748  0.860059  0.653280  0.885047  0.779837
      C  0.523425  0.133049  0.638297  1.111310  0.770555  0.938819
three A  0.995247       NaN  0.995247  0.049748       NaN  0.049748
      B       NaN  0.030522  0.030522       NaN  0.931203  0.931203
      C  0.386657       NaN  0.386657  0.386312       NaN  0.386312
two   A       NaN  0.111032  0.111032       NaN  1.146201  1.146201
      B  0.695438       NaN  0.695438  1.166526       NaN  1.166526
      C       NaN  0.331975  0.331975       NaN  0.043771  0.043771
All      1.014073  0.713941  0.871016  0.881376  0.984017  0.923568
```

또한 [`DataFrame.stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")을 호출해 피벗된 DataFrame을 다중 레벨 인덱스가 있는 것으로 표시할 수 있습니다.

```ipython
In [19]: table.stack()
Out[19]: 
                  D         E
A   B C                      
one A bar  1.568517  0.179247
      foo  0.178504  0.033718
      All  1.293926  0.371275
    B bar  1.157593  0.653280
      foo  0.299748  0.885047
...             ...       ...
two C foo  0.331975  0.043771
      All  0.331975  0.043771
All   bar  1.014073  0.881376
      foo  0.713941  0.984017
      All  0.871016  0.923568

[30 rows x 2 columns]
```

## [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")과 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)")

![../../../../pandas/_images/reshaping_stack.png.webp](../../../pandas/_images/reshaping_stack.png.webp)

[`pivot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pivot.html#pandas.DataFrame.pivot "(pandasref에서)") 메서드와 밀접한 관련이 있는 것으로 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 사용할 수 있는 [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")과 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)") 메서드가 있습니다. 이 메서드들은 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)") 객체와 함께 동작하도록 설계되었습니다([계층적 인덱싱](advanced.md#advanced-hierarchical) 섹션을 참고하세요).

- [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)"): (계층적일 수 있는) 열 레이블의 한 레벨을 “피벗”하여, 행 레이블의 새로운 가장 안쪽 레벨이 있는 인덱스를 가진 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 반환합니다.
- [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)"): ([`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")의 역연산) (계층적일 수 있는) 행 인덱스의 한 레벨을 열 축으로 “피벗”하여, 열 레이블의 새로운 가장 안쪽 레벨이 있는 재구성된 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만듭니다.

![../../../../pandas/_images/reshaping_unstack.png.webp](../../../pandas/_images/reshaping_unstack.png.webp)

```ipython
In [20]: tuples = [
   ....:    ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ....:    ["one", "two", "one", "two", "one", "two", "one", "two"],
   ....: ]
   ....: 

In [21]: index = pd.MultiIndex.from_arrays(tuples, names=["first", "second"])

In [22]: df = pd.DataFrame(np.random.randn(8, 2), index=index, columns=["A", "B"])

In [23]: df2 = df[:4]

In [24]: df2
Out[24]: 
                     A         B
first second                    
bar   one     0.895717  0.805244
      two    -1.206412  2.565646
baz   one     1.431256  1.340309
      two    -1.170299 -0.226169
```

[`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)") 함수는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 열의 한 레벨을 “압축”해 다음 중 하나를 만듭니다.

- 열이 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")인 경우 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)").
- 열이 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")인 경우 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)").

열에 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 있으면 스택할 레벨을 선택할 수 있습니다. 스택된 레벨은 열의 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")에서 새로운 가장 낮은 레벨이 됩니다.

```ipython
In [25]: stacked = df2.stack()

In [26]: stacked
Out[26]: 
first  second   
bar    one     A    0.895717
               B    0.805244
       two     A   -1.206412
               B    2.565646
baz    one     A    1.431256
               B    1.340309
       two     A   -1.170299
               B   -0.226169
dtype: float64
```

(`index`가 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")인) “스택된” [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 대해 [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")의 역연산은 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)")이며, 기본적으로 **마지막 레벨**을 언스택합니다.

```ipython
In [27]: stacked.unstack()
Out[27]: 
                     A         B
first second                    
bar   one     0.895717  0.805244
      two    -1.206412  2.565646
baz   one     1.431256  1.340309
      two    -1.170299 -0.226169

In [28]: stacked.unstack(1)
Out[28]: 
second        one       two
first                      
bar   A  0.895717 -1.206412
      B  0.805244  2.565646
baz   A  1.431256 -1.170299
      B  1.340309 -0.226169

In [29]: stacked.unstack(0)
Out[29]: 
first          bar       baz
second                      
one    A  0.895717  1.431256
       B  0.805244  1.340309
two    A -1.206412 -1.170299
       B  2.565646 -0.226169
```

![../../../../pandas/_images/reshaping_unstack_1.png.webp](../../../pandas/_images/reshaping_unstack_1.png.webp)

인덱스에 이름이 있으면 레벨 번호를 지정하는 대신 레벨 이름을 사용할 수 있습니다.

```ipython
In [30]: stacked.unstack("second")
Out[30]: 
second        one       two
first                      
bar   A  0.895717 -1.206412
      B  0.805244  2.565646
baz   A  1.431256 -1.170299
      B  1.340309 -0.226169
```

![../../../../pandas/_images/reshaping_unstack_0.png.webp](../../../pandas/_images/reshaping_unstack_0.png.webp)

[`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)") 메서드는 관련된 인덱스 레벨을 암시적으로 정렬하는 반면 [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")은 스택된 열 레벨의 순서를 보존한다는 점에 주목하세요. [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)")이 정렬을 하므로, [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")을 호출한 다음 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)")을 호출하거나 그 반대로 하면 원래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 **정렬된** 사본이 만들어집니다. 여기서 “정렬됨”은 [`MultiIndex.levels`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.levels.html#pandas.MultiIndex.levels "(pandasref에서)")의 순서를 기준으로 하며, 일반적인 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")에서는 값으로 정렬한 것과 일치합니다.

```ipython
In [31]: index = pd.MultiIndex.from_product([[2, 1], ["a", "b"]])

In [32]: df = pd.DataFrame(np.random.randn(4), index=index, columns=["A"])

In [33]: df
Out[33]: 
            A
2 a -1.413681
  b  1.607920
1 a  1.024180
  b  0.569605

In [34]: all(df.unstack().stack() == df.sort_index())
Out[34]: True
```

### 여러 레벨

레벨의 리스트를 전달해 한 번에 둘 이상의 레벨을 스택하거나 언스택할 수도 있으며, 이 경우 최종 결과는 리스트의 각 레벨을 개별적으로 처리한 것과 같습니다.

```ipython
In [35]: columns = pd.MultiIndex.from_tuples(
   ....:     [
   ....:         ("A", "cat", "long"),
   ....:         ("B", "cat", "long"),
   ....:         ("A", "dog", "short"),
   ....:         ("B", "dog", "short"),
   ....:     ],
   ....:     names=["exp", "animal", "hair_length"],
   ....: )
   ....: 

In [36]: df = pd.DataFrame(np.random.randn(4, 4), columns=columns)

In [37]: df
Out[37]: 
exp                 A         B         A         B
animal            cat       cat       dog       dog
hair_length      long      long     short     short
0            0.875906 -2.211372  0.974466 -2.006747
1           -0.410001 -0.078638  0.545952 -1.219217
2           -1.226825  0.769804 -1.281247 -0.727707
3           -0.121306 -0.097883  0.695775  0.341734

In [38]: df.stack(level=["animal", "hair_length"])
Out[38]: 
exp                          A         B
  animal hair_length                    
0 cat    long         0.875906 -2.211372
  dog    short        0.974466 -2.006747
1 cat    long        -0.410001 -0.078638
  dog    short        0.545952 -1.219217
2 cat    long        -1.226825  0.769804
  dog    short       -1.281247 -0.727707
3 cat    long        -0.121306 -0.097883
  dog    short        0.695775  0.341734
```

레벨의 리스트에는 레벨 이름이나 레벨 번호를 담을 수 있지만 둘을 섞을 수는 없습니다.

```ipython
# df.stack(level=['animal', 'hair_length'])
# from above is equivalent to:
In [39]: df.stack(level=[1, 2])
Out[39]: 
exp                          A         B
  animal hair_length                    
0 cat    long         0.875906 -2.211372
  dog    short        0.974466 -2.006747
1 cat    long        -0.410001 -0.078638
  dog    short        0.545952 -1.219217
2 cat    long        -1.226825  0.769804
  dog    short       -1.281247 -0.727707
3 cat    long        -0.121306 -0.097883
  dog    short        0.695775  0.341734
```

### 결측 데이터

하위 그룹들의 레이블 집합이 같지 않으면 언스택할 때 결측값이 생길 수 있습니다. 기본적으로 결측값은 해당 데이터 타입의 기본 채움 값으로 대체됩니다.

```ipython
In [40]: columns = pd.MultiIndex.from_tuples(
   ....:     [
   ....:         ("A", "cat"),
   ....:         ("B", "dog"),
   ....:         ("B", "cat"),
   ....:         ("A", "dog"),
   ....:     ],
   ....:     names=["exp", "animal"],
   ....: )
   ....: 

In [41]: index = pd.MultiIndex.from_product(
   ....:     [("bar", "baz", "foo", "qux"), ("one", "two")], names=["first", "second"]
   ....: )
   ....: 

In [42]: df = pd.DataFrame(np.random.randn(8, 4), index=index, columns=columns)

In [43]: df3 = df.iloc[[0, 1, 4, 7], [1, 2]]

In [44]: df3
Out[44]: 
exp                  B          
animal             dog       cat
first second                    
bar   one    -1.110336 -0.619976
      two     0.687738  0.176444
foo   one     1.314232  0.690579
qux   two     0.380396  0.084844

In [45]: df3.unstack()
Out[45]: 
exp            B                              
animal       dog                 cat          
second       one       two       one       two
first                                         
bar    -1.110336  0.687738 -0.619976  0.176444
foo     1.314232       NaN  0.690579       NaN
qux          NaN  0.380396       NaN  0.084844
```

`fill_value` 인수를 사용하면 결측값을 특정 값으로 채울 수 있습니다.

```ipython
In [46]: df3.unstack(fill_value=-1e9)
Out[46]: 
exp                B                                          
animal           dog                         cat              
second           one           two           one           two
first                                                         
bar    -1.110336e+00  6.877384e-01 -6.199759e-01  1.764443e-01
foo     1.314232e+00 -1.000000e+09  6.905793e-01 -1.000000e+09
qux    -1.000000e+09  3.803956e-01 -1.000000e+09  8.484421e-02
```

## [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")와 [`wide_to_long()`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html#pandas.wide_to_long "(pandasref에서)")

![../../../../pandas/_images/reshaping_melt.png.webp](../../../pandas/_images/reshaping_melt.png.webp)

최상위 [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)") 함수와 이에 해당하는 [`DataFrame.melt()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.melt.html#pandas.DataFrame.melt "(pandasref에서)")는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을, 하나 이상의 열이 *식별 변수*이고 나머지 모든 열은 *측정 변수*로 간주되어 행 축으로 “언피벗”되는 형식으로 재구성하는 데 유용합니다. 그러면 식별자가 아닌 열은 “variable”과 “value” 두 개만 남습니다. 이 열들의 이름은 `var_name`과 `value_name` 매개변수로 지정할 수 있습니다.

```ipython
In [47]: cheese = pd.DataFrame(
   ....:     {
   ....:         "first": ["John", "Mary"],
   ....:         "last": ["Doe", "Bo"],
   ....:         "height": [5.5, 6.0],
   ....:         "weight": [130, 150],
   ....:     }
   ....: )
   ....: 

In [48]: cheese
Out[48]: 
  first last  height  weight
0  John  Doe     5.5     130
1  Mary   Bo     6.0     150

In [49]: cheese.melt(id_vars=["first", "last"])
Out[49]: 
  first last variable  value
0  John  Doe   height    5.5
1  Mary   Bo   height    6.0
2  John  Doe   weight  130.0
3  Mary   Bo   weight  150.0

In [50]: cheese.melt(id_vars=["first", "last"], var_name="quantity")
Out[50]: 
  first last quantity  value
0  John  Doe   height    5.5
1  Mary   Bo   height    6.0
2  John  Doe   weight  130.0
3  Mary   Bo   weight  150.0
```

[`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")를 사용해 DataFrame을 변환하면 인덱스가 무시됩니다. `ignore_index` 매개변수를 `False`로 설정하면(기본값은 `True`) 원래 인덱스 값을 유지할 수 있습니다. 다만 `ignore_index=False`는 인덱스 값을 중복시킵니다.

```ipython
In [51]: index = pd.MultiIndex.from_tuples([("person", "A"), ("person", "B")])

In [52]: cheese = pd.DataFrame(
   ....:     {
   ....:         "first": ["John", "Mary"],
   ....:         "last": ["Doe", "Bo"],
   ....:         "height": [5.5, 6.0],
   ....:         "weight": [130, 150],
   ....:     },
   ....:     index=index,
   ....: )
   ....: 

In [53]: cheese
Out[53]: 
         first last  height  weight
person A  John  Doe     5.5     130
       B  Mary   Bo     6.0     150

In [54]: cheese.melt(id_vars=["first", "last"])
Out[54]: 
  first last variable  value
0  John  Doe   height    5.5
1  Mary   Bo   height    6.0
2  John  Doe   weight  130.0
3  Mary   Bo   weight  150.0

In [55]: cheese.melt(id_vars=["first", "last"], ignore_index=False)
Out[55]: 
         first last variable  value
person A  John  Doe   height    5.5
       B  Mary   Bo   height    6.0
       A  John  Doe   weight  130.0
       B  Mary   Bo   weight  150.0
```

[`wide_to_long()`](https://pandas.pydata.org/docs/reference/api/pandas.wide_to_long.html#pandas.wide_to_long "(pandasref에서)")은 [`melt()`](https://pandas.pydata.org/docs/reference/api/pandas.melt.html#pandas.melt "(pandasref에서)")와 비슷하지만 열을 맞추는 방식을 더 세밀하게 지정할 수 있습니다.

```ipython
In [56]: dft = pd.DataFrame(
   ....:     {
   ....:         "A1970": {0: "a", 1: "b", 2: "c"},
   ....:         "A1980": {0: "d", 1: "e", 2: "f"},
   ....:         "B1970": {0: 2.5, 1: 1.2, 2: 0.7},
   ....:         "B1980": {0: 3.2, 1: 1.3, 2: 0.1},
   ....:         "X": dict(zip(range(3), np.random.randn(3))),
   ....:     }
   ....: )
   ....: 

In [57]: dft["id"] = dft.index

In [58]: dft
Out[58]: 
  A1970 A1980  B1970  B1980         X  id
0     a     d    2.5    3.2  1.519970   0
1     b     e    1.2    1.3 -0.493662   1
2     c     f    0.7    0.1  0.600178   2

In [59]: pd.wide_to_long(dft, ["A", "B"], i="id", j="year")
Out[59]: 
                X  A    B
id year                  
0  1970  1.519970  a  2.5
1  1970 -0.493662  b  1.2
2  1970  0.600178  c  0.7
0  1980  1.519970  d  3.2
1  1980 -0.493662  e  1.3
2  1980  0.600178  f  0.1
```

## [`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")와 [`from_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.from_dummies.html#pandas.from_dummies "(pandasref에서)")

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 범주형 변수를 “더미” 또는 “지시 변수”로 변환하기 위해 [`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")는 고유 변수의 열과 행마다 그 변수가 있는지를 나타내는 값이 있는 새 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만듭니다.

```ipython
In [60]: df = pd.DataFrame({"key": list("bbacab"), "data1": range(6)})

In [61]: pd.get_dummies(df["key"])
Out[61]: 
       a      b      c
0  False   True  False
1  False   True  False
2   True  False  False
3  False  False   True
4   True  False  False
5  False   True  False

In [62]: df["key"].str.get_dummies()
Out[62]: 
   a  b  c
0  0  1  0
1  0  1  0
2  1  0  0
3  0  0  1
4  1  0  0
5  0  1  0
```

`prefix`는 열 이름에 접두사를 추가하며, 이는 결과를 원래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 병합할 때 유용합니다.

```ipython
In [63]: dummies = pd.get_dummies(df["key"], prefix="key")

In [64]: dummies
Out[64]: 
   key_a  key_b  key_c
0  False   True  False
1  False   True  False
2   True  False  False
3  False  False   True
4   True  False  False
5  False   True  False

In [65]: df[["data1"]].join(dummies)
Out[65]: 
   data1  key_a  key_b  key_c
0      0  False   True  False
1      1  False   True  False
2      2   True  False  False
3      3  False  False   True
4      4   True  False  False
5      5  False   True  False
```

이 함수는 [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)") 같은 이산화 함수와 함께 사용하는 경우가 많습니다.

```ipython
In [66]: values = np.random.randn(10)

In [67]: values
Out[67]: 
array([ 0.2742,  0.1329, -0.0237,  2.4102,  1.4505,  0.2061, -0.2519,
       -2.2136,  1.0633,  1.2661])

In [68]: bins = [0, 0.2, 0.4, 0.6, 0.8, 1]

In [69]: pd.get_dummies(pd.cut(values, bins))
Out[69]: 
   (0.0, 0.2]  (0.2, 0.4]  (0.4, 0.6]  (0.6, 0.8]  (0.8, 1.0]
0       False        True       False       False       False
1        True       False       False       False       False
2       False       False       False       False       False
3       False       False       False       False       False
4       False       False       False       False       False
5       False        True       False       False       False
6       False       False       False       False       False
7       False       False       False       False       False
8       False       False       False       False       False
9       False       False       False       False       False
```

[`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")도 받습니다. 기본적으로 `object`, `string`, `categorical` 타입의 열은 더미 변수로 인코딩되고 다른 열은 바뀌지 않습니다.

```ipython
In [70]: df = pd.DataFrame({"A": ["a", "b", "a"], "B": ["c", "c", "b"], "C": [1, 2, 3]})

In [71]: pd.get_dummies(df)
Out[71]: 
   C    A_a    A_b    B_b    B_c
0  1   True  False  False   True
1  2  False   True  False   True
2  3   True  False   True  False
```

`columns` 키워드를 지정하면 어떤 타입의 열이든 인코딩합니다.

```ipython
In [72]: pd.get_dummies(df, columns=["A"])
Out[72]: 
   B  C    A_a    A_b
0  c  1   True  False
1  c  2  False   True
2  b  3   True  False
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 버전과 마찬가지로 `prefix`와 `prefix_sep`에 값을 전달할 수 있습니다. 기본적으로 열 이름을 접두사로, `_`를 접두사 구분자로 사용합니다. `prefix`와 `prefix_sep`은 3가지 방법으로 지정할 수 있습니다.

- 문자열: 인코딩할 각 열에 `prefix`나 `prefix_sep`으로 같은 값을 사용합니다.
- 리스트: 인코딩할 열의 수와 길이가 같아야 합니다.
- 딕셔너리: 열 이름을 접두사에 대응시킵니다.

```ipython
In [73]: simple = pd.get_dummies(df, prefix="new_prefix")

In [74]: simple
Out[74]: 
   C  new_prefix_a  new_prefix_b  new_prefix_b  new_prefix_c
0  1          True         False         False          True
1  2         False          True         False          True
2  3          True         False          True         False

In [75]: from_list = pd.get_dummies(df, prefix=["from_A", "from_B"])

In [76]: from_list
Out[76]: 
   C  from_A_a  from_A_b  from_B_b  from_B_c
0  1      True     False     False      True
1  2     False      True     False      True
2  3      True     False      True     False

In [77]: from_dict = pd.get_dummies(df, prefix={"B": "from_B", "A": "from_A"})

In [78]: from_dict
Out[78]: 
   C  from_A_a  from_A_b  from_B_b  from_B_c
0  1      True     False     False      True
1  2     False      True     False      True
2  3      True     False      True     False
```

결과를 통계 모델에 입력할 때 공선성을 피하려면 `drop_first=True`를 지정하세요.

```ipython
In [79]: s = pd.Series(list("abcaa"))

In [80]: pd.get_dummies(s)
Out[80]: 
       a      b      c
0   True  False  False
1  False   True  False
2  False  False   True
3   True  False  False
4   True  False  False

In [81]: pd.get_dummies(s, drop_first=True)
Out[81]: 
       b      c
0  False  False
1   True  False
2  False   True
3  False  False
4  False  False
```

열에 수준이 하나만 있으면 결과에서 생략됩니다.

```ipython
In [82]: df = pd.DataFrame({"A": list("aaaaa"), "B": list("ababc")})

In [83]: pd.get_dummies(df)
Out[83]: 
    A_a    B_a    B_b    B_c
0  True   True  False  False
1  True  False   True  False
2  True   True  False  False
3  True  False   True  False
4  True  False  False   True

In [84]: pd.get_dummies(df, drop_first=True)
Out[84]: 
     B_b    B_c
0  False  False
1   True  False
2  False  False
3   True  False
4  False   True
```

`dtype` 인수를 사용해 값을 다른 타입으로 변환할 수 있습니다.

```ipython
In [85]: df = pd.DataFrame({"A": list("abc"), "B": [1.1, 2.2, 3.3]})

In [86]: pd.get_dummies(df, dtype=np.float32).dtypes
Out[86]: 
B      float64
A_a    float32
A_b    float32
A_c    float32
dtype: object
```

[`from_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.from_dummies.html#pandas.from_dummies "(pandasref에서)")는 [`get_dummies()`](https://pandas.pydata.org/docs/reference/api/pandas.get_dummies.html#pandas.get_dummies "(pandasref에서)")의 출력을 지시값에서 범주형 값의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")로 다시 변환합니다.

```ipython
In [87]: df = pd.DataFrame({"prefix_a": [0, 1, 0], "prefix_b": [1, 0, 1]})

In [88]: df
Out[88]: 
   prefix_a  prefix_b
0         0         1
1         1         0
2         0         1

In [89]: pd.from_dummies(df, sep="_")
Out[89]: 
  prefix
0      b
1      a
2      b
```

더미 코딩된 데이터에는 `k - 1`개 범주만 포함되면 되며, 이 경우 마지막 범주가 기본 범주입니다. 기본 범주는 `default_category`로 바꿀 수 있습니다.

```ipython
In [90]: df = pd.DataFrame({"prefix_a": [0, 1, 0]})

In [91]: df
Out[91]: 
   prefix_a
0         0
1         1
2         0

In [92]: pd.from_dummies(df, sep="_", default_category="b")
Out[92]: 
  prefix
0      b
1      a
2      b
```

## [`explode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)")

중첩된 리스트 유사 값이 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 열의 경우 [`explode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)")는 각 리스트 유사 값을 별도의 행으로 변환합니다. 결과 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")는 원래 행의 인덱스 레이블에 해당하도록 중복됩니다.

```ipython
In [93]: keys = ["panda1", "panda2", "panda3"]

In [94]: values = [["eats", "shoots"], ["shoots", "leaves"], ["eats", "leaves"]]

In [95]: df = pd.DataFrame({"keys": keys, "values": values})

In [96]: df
Out[96]: 
     keys            values
0  panda1    [eats, shoots]
1  panda2  [shoots, leaves]
2  panda3    [eats, leaves]

In [97]: df["values"].explode()
Out[97]: 
0      eats
0    shoots
1    shoots
1    leaves
2      eats
2    leaves
Name: values, dtype: str
```

[`DataFrame.explode`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.explode.html#pandas.DataFrame.explode "(pandasref에서)")로 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열을 펼칠 수도 있습니다.

```ipython
In [98]: df.explode("values")
Out[98]: 
     keys  values
0  panda1    eats
0  panda1  shoots
1  panda2  shoots
1  panda2  leaves
2  panda3    eats
2  panda3  leaves
```

[`Series.explode()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.explode.html#pandas.Series.explode "(pandasref에서)")는 빈 리스트를 결측값 표시로 대체하고 스칼라 항목은 보존합니다.

```ipython
In [99]: s = pd.Series([[1, 2, 3], "foo", [], ["a", "b"]])

In [100]: s
Out[100]: 
0    [1, 2, 3]
1          foo
2           []
3       [a, b]
dtype: object

In [101]: s.explode()
Out[101]: 
0      1
0      2
0      3
1    foo
2    NaN
3      a
3      b
dtype: object
```

쉼표로 구분된 문자열 값을 리스트의 개별 값으로 나눈 다음 새 행으로 펼칠 수 있습니다.

```ipython
In [102]: df = pd.DataFrame([{"var1": "a,b,c", "var2": 1}, {"var1": "d,e,f", "var2": 2}])

In [103]: df.assign(var1=df.var1.str.split(",")).explode("var1")
Out[103]: 
  var1  var2
0    a     1
0    b     1
0    c     1
1    d     2
1    e     2
1    f     2
```

## [`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")

[`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")을 사용해 둘 이상의 요인에 대한 교차표를 계산하세요. 기본적으로 [`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")은 값 배열과 집계 함수를 전달하지 않는 한 요인의 빈도표를 계산합니다.

교차표의 행 이름이나 열 이름을 지정하지 않으면 전달한 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 name 어트리뷰트를 사용합니다

```ipython
In [104]: a = np.array(["foo", "foo", "bar", "bar", "foo", "foo"], dtype=object)

In [105]: b = np.array(["one", "one", "two", "one", "two", "one"], dtype=object)

In [106]: c = np.array(["dull", "dull", "shiny", "dull", "dull", "shiny"], dtype=object)

In [107]: pd.crosstab(a, [b, c], rownames=["a"], colnames=["b", "c"])
Out[107]: 
b    one        two      
c   dull shiny dull shiny
a                        
bar    1     0    0     1
foo    2     1    1     0
```

[`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")에 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 두 개만 전달하면 빈도표를 제공합니다.

```ipython
In [108]: df = pd.DataFrame(
   .....:     {"A": [1, 2, 2, 2, 2], "B": [3, 3, 4, 4, 4], "C": [1, 1, np.nan, 1, 1]}
   .....: )
   .....: 

In [109]: df
Out[109]: 
   A  B    C
0  1  3  1.0
1  2  3  1.0
2  2  4  NaN
3  2  4  1.0
4  2  4  1.0

In [110]: pd.crosstab(df["A"], df["B"])
Out[110]: 
B  3  4
A      
1  1  0
2  1  3
```

[`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")은 [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)") 데이터도 요약할 수 있습니다.

```ipython
In [111]: foo = pd.Categorical(["a", "b"], categories=["a", "b", "c"])

In [112]: bar = pd.Categorical(["d", "e"], categories=["d", "e", "f"])

In [113]: pd.crosstab(foo, bar)
Out[113]: 
col_0  d  e
row_0      
a      1  0
b      0  1
```

[`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)") 데이터의 경우, 실제 데이터에 특정 범주의 사례가 없더라도 데이터 범주를 **모두** 포함하려면 `dropna=False`를 사용하세요.

```ipython
In [114]: pd.crosstab(foo, bar, dropna=False)
Out[114]: 
col_0  d  e  f
row_0         
a      1  0  0
b      0  1  0
c      0  0  0
```

### 정규화

`normalize` 인수를 사용하면 빈도표를 정규화해 개수 대신 백분율을 표시할 수도 있습니다.

```ipython
In [115]: pd.crosstab(df["A"], df["B"], normalize=True)
Out[115]: 
B    3    4
A          
1  0.2  0.0
2  0.2  0.6
```

`normalize`는 각 행이나 각 열 안에서 값을 정규화할 수도 있습니다.

```ipython
In [116]: pd.crosstab(df["A"], df["B"], normalize="columns")
Out[116]: 
B    3    4
A          
1  0.5  0.0
2  0.5  1.0
```

[`crosstab()`](https://pandas.pydata.org/docs/reference/api/pandas.crosstab.html#pandas.crosstab "(pandasref에서)")은 세 번째 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 집계 함수(`aggfunc`)도 받을 수 있으며, 이 함수는 처음 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")로 정의된 각 그룹 안에서 세 번째 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 값에 적용됩니다.

```ipython
In [117]: pd.crosstab(df["A"], df["B"], values=df["C"], aggfunc="sum")
Out[117]: 
B    3    4
A          
1  1.0  NaN
2  1.0  2.0
```

### 여백 합계 추가하기

`margins=True`는 행과 열의 범주에 걸친 부분 그룹 집계가 있는 `All` 레이블의 행과 열을 추가합니다.

```ipython
In [118]: pd.crosstab(
   .....:     df["A"], df["B"], values=df["C"], aggfunc="sum", normalize=True, margins=True
   .....: )
   .....: 
Out[118]: 
B       3    4   All
A                   
1    0.25  0.0  0.25
2    0.25  0.5  0.75
All  0.50  0.5  1.00
```

## [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")

[`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)") 함수는 입력 배열의 값에 대한 그룹을 계산하며, 연속 변수를 이산 변수나 범주형 변수로 변환하는 데 자주 사용됩니다.

정수 `bins`는 너비가 같은 구간을 만듭니다.

```ipython
In [119]: ages = np.array([10, 15, 13, 12, 23, 25, 28, 59, 60])

In [120]: pd.cut(ages, bins=3)
Out[120]: 
[(9.95, 26.667], (9.95, 26.667], (9.95, 26.667], (9.95, 26.667], (9.95, 26.667],
 (9.95, 26.667], (26.667, 43.333], (43.333, 60.0], (43.333, 60.0]]
Categories (3, interval[float64, right]): [(9.95, 26.667] < (26.667, 43.333] <
                                           (43.333, 60.0]]
```

순서 있는 구간 경계의 리스트는 각 변수에 구간을 할당합니다.

```ipython
In [121]: pd.cut(ages, bins=[0, 18, 35, 70])
Out[121]: 
[(0, 18], (0, 18], (0, 18], (0, 18], (18, 35], (18, 35], (18, 35], (35, 70],
 (35, 70]]
Categories (3, interval[int64, right]): [(0, 18] < (18, 35] < (35, 70]]
```

`bins` 키워드가 [`IntervalIndex`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalIndex.html#pandas.IntervalIndex "(pandasref에서)")이면 이를 사용해 전달한 데이터를 구간으로 나눕니다.

```ipython
In [122]: pd.cut(ages, bins=pd.IntervalIndex.from_breaks([0, 40, 70]))
Out[122]: 
[(0, 40], (0, 40], (0, 40], (0, 40], (0, 40], (0, 40], (0, 40], (40, 70],
 (40, 70]]
Categories (2, interval[int64, right]): [(0, 40] < (40, 70]]
```

## [`factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.factorize.html#pandas.factorize "(pandasref에서)")

[`factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.factorize.html#pandas.factorize "(pandasref에서)")는 1차원 값을 정수 레이블로 인코딩합니다. 결측값은 `-1`로 인코딩됩니다.

```ipython
In [123]: x = pd.Series(["A", "A", np.nan, "B", 3.14, np.inf])

In [124]: x
Out[124]: 
0       A
1       A
2     NaN
3       B
4    3.14
5     inf
dtype: object

In [125]: labels, uniques = pd.factorize(x)

In [126]: labels
Out[126]: array([ 0,  0, -1,  1,  2,  3])

In [127]: uniques
Out[127]: Index(['A', 'B', 3.14, inf], dtype='object')
```

[`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)")도 추가적인 범주형 연산을 위해 1차원 값을 비슷하게 인코딩합니다

```ipython
In [128]: pd.Categorical(x)
Out[128]: 
['A', 'A', NaN, 'B', 3.14, inf]
Categories (4, object): [3.14, inf, 'A', 'B']
```
