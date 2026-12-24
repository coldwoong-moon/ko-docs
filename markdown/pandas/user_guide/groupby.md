<!-- 원문: https://pandas.pydata.org/docs/user_guide/groupby.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# Group by: 분할-적용-결합

“group by”는 다음 단계 중 하나 이상을 포함하는 과정을 가리킵니다.

- 어떤 기준에 따라 데이터를 그룹으로 **분할**합니다.
- 각 그룹에 독립적으로 함수를 **적용**합니다.
- 결과를 자료 구조로 **결합**합니다.

이 중 분할 단계가 가장 간단합니다. 적용 단계에서는 다음 중 하나를 하고 싶을 수 있습니다.

- **집계**: 각 그룹에 대해 요약 통계량을 하나 이상 계산합니다. 예를 들면 다음과 같습니다.

  > - 그룹의 합이나 평균을 계산합니다.
  > - 그룹의 크기/개수를 계산합니다.
- **변환**: 그룹별 계산을 수행하고 인덱스가 같은 객체를 반환합니다. 예를 들면 다음과 같습니다.

  > - 그룹 안에서 데이터를 표준화합니다(z 점수).
  > - 각 그룹에서 도출한 값으로 그룹 안의 NA를 채웁니다.
- **필터링**: True나 False로 평가되는 그룹별 계산에 따라 일부 그룹을 버립니다. 예를 들면 다음과 같습니다.

  > - 구성원이 몇 개뿐인 그룹에 속한 데이터를 버립니다.
  > - 그룹의 합이나 평균에 따라 데이터를 걸러 냅니다.

이러한 연산 중 많은 것이 GroupBy 객체에 정의되어 있습니다. 이 연산들은 [집계 API](basics.md#basics-aggregate), [윈도우 API](window.md#window-overview), [리샘플링 API](timeseries.md#timeseries-aggregate)의 연산과 비슷합니다.

주어진 연산이 이 범주들 중 하나에 속하지 않거나 이들의 조합일 수 있습니다. 이런 경우 GroupBy의 `apply` 메서드를 사용해 연산을 계산할 수 있습니다. 이 메서드는 적용 단계의 결과를 검사하고, 위의 세 범주 중 어느 것에도 맞지 않으면 이를 합리적으로 단일 결과로 결합하려고 합니다.

참고

내장 GroupBy 연산을 사용해 여러 단계로 나눈 연산은 사용자 정의 Python 함수와 함께 `apply` 메서드를 사용하는 것보다 효율적입니다.

GroupBy라는 이름은 다음과 같은 코드를 작성할 수 있는 SQL 기반 도구(또는 `itertools`)를 사용해 본 사람들에게 꽤 익숙할 것입니다.

```sql
SELECT Column1, Column2, mean(Column3), sum(Column4)
FROM SomeTable
GROUP BY Column1, Column2
```

우리는 pandas를 사용해 이러한 연산을 자연스럽고 쉽게 표현할 수 있도록 하는 것을 목표로 합니다. GroupBy 기능의 각 영역을 다룬 다음, 간단하지 않은 예제/사용 사례를 몇 가지 제공합니다.

몇 가지 고급 전략은 [쿡북](cookbook.md#cookbook-grouping)을 참고하세요.

## 객체를 그룹으로 분할하기

그룹화의 추상적인 정의는 레이블을 그룹 이름에 대응시키는 매핑을 제공하는 것입니다. GroupBy 객체를 만들려면(GroupBy 객체가 무엇인지는 나중에 자세히 설명합니다) 다음과 같이 할 수 있습니다.

```ipython
In [1]: speeds = pd.DataFrame(
   ...:     [
   ...:         ("bird", "Falconiformes", 389.0),
   ...:         ("bird", "Psittaciformes", 24.0),
   ...:         ("mammal", "Carnivora", 80.2),
   ...:         ("mammal", "Primates", np.nan),
   ...:         ("mammal", "Carnivora", 58),
   ...:     ],
   ...:     index=["falcon", "parrot", "lion", "monkey", "leopard"],
   ...:     columns=("class", "order", "max_speed"),
   ...: )
   ...: 

In [2]: speeds
Out[2]: 
          class           order  max_speed
falcon     bird   Falconiformes      389.0
parrot     bird  Psittaciformes       24.0
lion     mammal       Carnivora       80.2
monkey   mammal        Primates        NaN
leopard  mammal       Carnivora       58.0

In [3]: grouped = speeds.groupby("class")

In [4]: grouped = speeds.groupby(["class", "order"])
```

매핑은 여러 가지 방법으로 지정할 수 있습니다.

- 각 인덱스 레이블에 대해 호출될 Python 함수.
- 인덱스와 길이가 같은 리스트나 NumPy 배열.
- `label -> group name` 매핑을 제공하는 딕셔너리나 `Series`.
- `DataFrame` 객체의 경우, 그룹화에 사용할 열 이름이나 인덱스 레벨 이름을 나타내는 문자열.
- 위에 나온 것들의 리스트.

그룹화 객체를 통틀어 **키**라고 부릅니다. 예를 들어 다음 `DataFrame`을 생각해 봅시다.

참고

`groupby`에 전달한 문자열은 열이나 인덱스 레벨을 가리킬 수 있습니다. 문자열이 열 이름과 인덱스 레벨 이름 모두와 일치하면 `ValueError`가 발생합니다.

```ipython
In [5]: df = pd.DataFrame(
   ...:     {
   ...:         "A": ["foo", "bar", "foo", "bar", "foo", "bar", "foo", "foo"],
   ...:         "B": ["one", "one", "two", "three", "two", "two", "one", "three"],
   ...:         "C": np.random.randn(8),
   ...:         "D": np.random.randn(8),
   ...:     }
   ...: )
   ...: 

In [6]: df
Out[6]: 
     A      B         C         D
0  foo    one  0.469112 -0.861849
1  bar    one -0.282863 -2.104569
2  foo    two -1.509059 -0.494929
3  bar  three -1.135632  1.071804
4  foo    two  1.212112  0.721555
5  bar    two -0.173215 -0.706771
6  foo    one  0.119209 -1.039575
7  foo  three -1.044236  0.271860
```

DataFrame에서는 [`groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)")를 호출해 GroupBy 객체를 얻습니다. 이 메서드는 `pandas.api.typing.DataFrameGroupBy` 인스턴스를 반환합니다. 자연스럽게 `A` 열이나 `B` 열, 또는 둘 다로 그룹화할 수 있습니다.

```ipython
In [7]: grouped = df.groupby("A")

In [8]: grouped = df.groupby("B")

In [9]: grouped = df.groupby(["A", "B"])
```

참고

`df.groupby('A')`는 `df.groupby(df['A'])`의 문법적 설탕일 뿐입니다.

DataFrame의 groupby는 항상 축 0(행)을 따라 동작합니다. 열로 분할하려면 먼저 전치하세요.

```ipython
In [10]: def get_letter_type(letter):
   ....:     if letter.lower() in 'aeiou':
   ....:         return 'vowel'
   ....:     else:
   ....:         return 'consonant'
   ....: 

In [11]: grouped = df.T.groupby(get_letter_type)
```

pandas [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)") 객체는 중복 값을 지원합니다. groupby 연산에서 고유하지 않은 인덱스를 그룹 키로 사용하면 같은 인덱스 값의 모든 값이 하나의 그룹에 있는 것으로 간주되므로, 집계 함수의 출력에는 고유한 인덱스 값만 있게 됩니다.

```ipython
In [12]: index = [1, 2, 3, 1, 2, 3]

In [13]: s = pd.Series([1, 2, 3, 10, 20, 30], index=index)

In [14]: s
Out[14]: 
1     1
2     2
3     3
1    10
2    20
3    30
dtype: int64

In [15]: grouped = s.groupby(level=0)

In [16]: grouped.first()
Out[16]: 
1    1
2    2
3    3
dtype: int64

In [17]: grouped.last()
Out[17]: 
1    10
2    20
3    30
dtype: int64

In [18]: grouped.sum()
Out[18]: 
1    11
2    22
3    33
dtype: int64
```

필요할 때까지 **분할이 일어나지 않는다는** 점에 유의하세요. GroupBy 객체를 만드는 것은 유효한 매핑을 전달했는지만 검증합니다.

참고

많은 종류의 복잡한 데이터 조작을 GroupBy 연산으로 표현할 수 있습니다(가장 효율적인 구현이라고 보장할 수는 없습니다). 레이블 매핑 함수는 꽤 창의적으로 사용할 수 있습니다.

### GroupBy 정렬

기본적으로 그룹 키는 `groupby` 연산 중에 정렬됩니다. 그러나 속도를 높이기 위해 `sort=False`를 전달할 수 있습니다. `sort=False`이면 그룹 키의 순서는 원래 데이터프레임에 키가 나타난 순서를 따릅니다.

```ipython
In [19]: df2 = pd.DataFrame({"X": ["B", "B", "A", "A"], "Y": [1, 2, 3, 4]})

In [20]: df2.groupby(["X"]).sum()
Out[20]: 
   Y
X   
A  7
B  3

In [21]: df2.groupby(["X"], sort=False).sum()
Out[21]: 
   Y
X   
B  3
A  7
```

`groupby`는 각 그룹 *안에서* *관측값*이 정렬된 순서를 보존한다는 점에 유의하세요. 예를 들어 아래에서 `groupby()`가 만든 그룹의 순서는 원래 `DataFrame`에 나타난 순서입니다.

```ipython
In [22]: df3 = pd.DataFrame({"X": ["A", "B", "A", "B"], "Y": [1, 4, 3, 2]})

In [23]: df3.groupby("X").get_group("A")
Out[23]: 
   X  Y
0  A  1
2  A  3

In [24]: df3.groupby(["X"]).get_group(("B",))
Out[24]: 
   X  Y
1  B  4
3  B  2
```

#### GroupBy의 dropna

기본적으로 `groupby` 연산 중에 `NA` 값은 그룹 키에서 제외됩니다. 그러나 그룹 키에 `NA` 값을 포함하고 싶다면 `dropna=False`를 전달하면 됩니다.

```ipython
In [25]: df_list = [[1, 2, 3], [1, None, 4], [2, 1, 3], [1, 2, 2]]

In [26]: df_dropna = pd.DataFrame(df_list, columns=["a", "b", "c"])

In [27]: df_dropna
Out[27]: 
   a    b  c
0  1  2.0  3
1  1  NaN  4
2  2  1.0  3
3  1  2.0  2
```

```ipython
# Default ``dropna`` is set to True, which will exclude NaNs in keys
In [28]: df_dropna.groupby(by=["b"], dropna=True).sum()
Out[28]: 
     a  c
b        
1.0  2  3
2.0  2  5

# In order to allow NaN in keys, set ``dropna`` to False
In [29]: df_dropna.groupby(by=["b"], dropna=False).sum()
Out[29]: 
     a  c
b        
1.0  2  3
2.0  2  5
NaN  1  4
```

`dropna` 인수의 기본 설정은 `True`이며, 이는 `NA`가 그룹 키에 포함되지 않는다는 뜻입니다.

### GroupBy 객체의 어트리뷰트

GroupBy 객체의 `groups` 어트리뷰트는 각 고유한 그룹 키를 그 그룹에 속한 인덱스 레이블에 대응시키는 딕셔너리입니다. 위 예제에서는 다음과 같습니다.

```ipython
In [30]: df.groupby("A").groups
Out[30]: {'bar': [1, 3, 5], 'foo': [0, 2, 4, 6, 7]}

In [31]: df.T.groupby(get_letter_type).groups
Out[31]: {'consonant': ['B', 'C', 'D'], 'vowel': ['A']}
```

GroupBy 객체에 표준 Python `len` 함수를 호출하면 그룹의 수를 반환하며, 이는 `groups` 딕셔너리의 길이와 같습니다.

```ipython
In [32]: grouped = df.groupby(["A", "B"])

In [33]: grouped.groups
Out[33]: 
{('bar', 'one'): RangeIndex(start=1, stop=2, step=1),
 ('bar', 'three'): RangeIndex(start=3, stop=4, step=1),
 ('bar', 'two'): RangeIndex(start=5, stop=6, step=1),
 ('foo', 'one'): RangeIndex(start=0, stop=12, step=6),
 ('foo', 'three'): RangeIndex(start=7, stop=8, step=1),
 ('foo', 'two'): RangeIndex(start=2, stop=6, step=2)}

In [34]: len(grouped)
Out[34]: 6
```

`GroupBy`는 열 이름, GroupBy 연산, 다른 어트리뷰트를 탭으로 완성합니다.

```ipython
In [35]: n = 10

In [36]: weight = np.random.normal(166, 20, size=n)

In [37]: height = np.random.normal(60, 10, size=n)

In [38]: time = pd.date_range("1/1/2000", periods=n)

In [39]: gender = np.random.choice(["male", "female"], size=n)

In [40]: df = pd.DataFrame(
   ....:     {"height": height, "weight": weight, "gender": gender}, index=time
   ....: )
   ....: 

In [41]: df
Out[41]: 
               height      weight  gender
2000-01-01  42.849980  157.500553    male
2000-01-02  49.607315  177.340407    male
2000-01-03  56.293531  171.524640    male
2000-01-04  48.421077  144.251986  female
2000-01-05  46.556882  152.526206    male
2000-01-06  68.448851  168.272968  female
2000-01-07  70.757698  136.431469    male
2000-01-08  58.909500  176.499753  female
2000-01-09  76.435631  174.094104  female
2000-01-10  45.306120  177.540920    male

In [42]: gb = df.groupby("gender")
```

```ipython
In [43]: gb.<TAB>  # noqa: E225, E999
gb.agg        gb.boxplot    gb.cummin     gb.describe   gb.filter     gb.get_group  gb.height     gb.last       gb.median     gb.ngroups    gb.plot       gb.rank       gb.std        gb.transform
gb.aggregate  gb.count      gb.cumprod    gb.dtype      gb.first      gb.groups     gb.hist       gb.max        gb.min        gb.nth        gb.prod       gb.resample   gb.sum        gb.var
gb.apply      gb.cummax     gb.cumsum     gb.gender     gb.head       gb.indices    gb.mean       gb.name       gb.ohlc       gb.quantile   gb.size       gb.tail       gb.weight
```

### MultiIndex가 있는 GroupBy

[계층적으로 인덱싱된 데이터](advanced.md#advanced-hierarchical)에서는 계층의 레벨 중 하나로 그룹화하는 것이 꽤 자연스럽습니다.

두 레벨의 `MultiIndex`가 있는 Series를 만들어 봅시다.

```ipython
In [44]: arrays = [
   ....:     ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ....:     ["one", "two", "one", "two", "one", "two", "one", "two"],
   ....: ]
   ....: 

In [45]: index = pd.MultiIndex.from_arrays(arrays, names=["first", "second"])

In [46]: s = pd.Series(np.random.randn(8), index=index)

In [47]: s
Out[47]: 
first  second
bar    one      -0.919854
       two      -0.042379
baz    one       1.247642
       two      -0.009920
foo    one       0.290213
       two       0.495767
qux    one       0.362949
       two       1.548106
dtype: float64
```

그런 다음 `s`의 레벨 중 하나로 그룹화할 수 있습니다.

```ipython
In [48]: grouped = s.groupby(level=0)

In [49]: grouped.sum()
Out[49]: 
first
bar   -0.962232
baz    1.237723
foo    0.785980
qux    1.911055
dtype: float64
```

MultiIndex에 이름이 지정되어 있으면 레벨 번호 대신 이름을 전달할 수 있습니다.

```ipython
In [50]: s.groupby(level="second").sum()
Out[50]: 
second
one    0.980950
two    1.991575
dtype: float64
```

여러 레벨로 그룹화하는 것이 지원됩니다.

```ipython
In [51]: arrays = [
   ....:     ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ....:     ["doo", "doo", "bee", "bee", "bop", "bop", "bop", "bop"],
   ....:     ["one", "two", "one", "two", "one", "two", "one", "two"],
   ....: ]
   ....: 

In [52]: index = pd.MultiIndex.from_arrays(arrays, names=["first", "second", "third"])

In [53]: s = pd.Series(np.random.randn(8), index=index)

In [54]: s
Out[54]: 
first  second  third
bar    doo     one     -1.131345
               two     -0.089329
baz    bee     one      0.337863
               two     -0.945867
foo    bop     one     -0.932132
               two      1.956030
qux    bop     one      0.017587
               two     -0.016692
dtype: float64

In [55]: s.groupby(level=["first", "second"]).sum()
Out[55]: 
first  second
bar    doo      -1.220674
baz    bee      -0.608004
foo    bop       1.023898
qux    bop       0.000895
dtype: float64
```

인덱스 레벨 이름을 키로 제공할 수 있습니다.

```ipython
In [56]: s.groupby(["first", "second"]).sum()
Out[56]: 
first  second
bar    doo      -1.220674
baz    bee      -0.608004
foo    bop       1.023898
qux    bop       0.000895
dtype: float64
```

`sum` 함수와 집계에 관한 자세한 내용은 나중에 나옵니다.

### 인덱스 레벨과 열로 DataFrame 그룹화하기

DataFrame은 열과 인덱스 레벨의 조합으로 그룹화할 수 있습니다. 열 이름과 인덱스 이름을 모두 지정하거나 [`Grouper`](https://pandas.pydata.org/docs/reference/api/pandas.Grouper.html#pandas.Grouper "(pandasref에서)")를 사용할 수 있습니다.

먼저 MultiIndex가 있는 DataFrame을 만들어 봅시다.

```ipython
In [57]: arrays = [
   ....:     ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ....:     ["one", "two", "one", "two", "one", "two", "one", "two"],
   ....: ]
   ....: 

In [58]: index = pd.MultiIndex.from_arrays(arrays, names=["first", "second"])

In [59]: df = pd.DataFrame({"A": [1, 1, 1, 1, 2, 2, 3, 3], "B": np.arange(8)}, index=index)

In [60]: df
Out[60]: 
              A  B
first second      
bar   one     1  0
      two     1  1
baz   one     1  2
      two     1  3
foo   one     2  4
      two     2  5
qux   one     3  6
      two     3  7
```

그런 다음 `second` 인덱스 레벨과 `A` 열로 `df`를 그룹화합니다.

```ipython
In [61]: df.groupby([pd.Grouper(level=1), "A"]).sum()
Out[61]: 
          B
second A   
one    1  2
       2  4
       3  6
two    1  4
       2  5
       3  7
```

인덱스 레벨은 이름으로도 지정할 수 있습니다.

```ipython
In [62]: df.groupby([pd.Grouper(level="second"), "A"]).sum()
Out[62]: 
          B
second A   
one    1  2
       2  4
       3  6
two    1  4
       2  5
       3  7
```

인덱스 레벨 이름은 `groupby`에 직접 키로 지정할 수 있습니다.

```ipython
In [63]: df.groupby(["second", "A"]).sum()
Out[63]: 
          B
second A   
one    1  2
       2  4
       3  6
two    1  4
       2  5
       3  7
```

### GroupBy의 DataFrame 열 선택

DataFrame에서 GroupBy 객체를 만든 뒤에는 각 열에 대해 다른 일을 하고 싶을 수 있습니다. DataFrame에서 열을 가져올 때와 비슷하게 GroupBy 객체에 `[]`를 사용해 다음과 같이 할 수 있습니다.

```ipython
In [64]: df = pd.DataFrame(
   ....:     {
   ....:         "A": ["foo", "bar", "foo", "bar", "foo", "bar", "foo", "foo"],
   ....:         "B": ["one", "one", "two", "three", "two", "two", "one", "three"],
   ....:         "C": np.random.randn(8),
   ....:         "D": np.random.randn(8),
   ....:     }
   ....: )
   ....: 

In [65]: df
Out[65]: 
     A      B         C         D
0  foo    one -0.575247  1.346061
1  bar    one  0.254161  1.511763
2  foo    two -1.143704  1.627081
3  bar  three  0.215897 -0.990582
4  foo    two  1.193555 -0.441652
5  bar    two -0.077118  1.211526
6  foo    one -0.408530  0.268520
7  foo  three -0.862495  0.024580

In [66]: grouped = df.groupby(["A"])

In [67]: grouped_C = grouped["C"]

In [68]: grouped_D = grouped["D"]
```

이는 주로 훨씬 더 장황한 다음 대안의 문법적 설탕입니다.

```ipython
In [69]: df["C"].groupby(df["A"])
Out[69]: <pandas.api.typing.SeriesGroupBy object at 0x7fd89bf25910>
```

또한 이 방법은 전달한 키에서 파생된 내부 그룹화 정보를 다시 계산하지 않습니다.

그룹화 열에 대해서도 연산하려면 그룹화 열을 포함할 수 있습니다.

```ipython
In [70]: grouped[["A", "B"]].sum()
Out[70]: 
                   A                  B
A                                      
bar        barbarbar        onethreetwo
foo  foofoofoofoofoo  onetwotwoonethree
```

참고

pandas의 `groupby` 연산은 연산 후 열 Index 객체의 `name` 필드를 삭제합니다. 이 변경은 groupby 연산 안의 여러 열 선택 방법 사이에서 구문의 일관성을 보장합니다.

## 그룹 순회하기

GroupBy 객체가 있으면 그룹화된 데이터를 순회하는 것은 매우 자연스러우며 [`itertools.groupby()`](../../python/library/itertools.md#itertools.groupby "(in Python v3.15)")와 비슷하게 동작합니다.

```ipython
In [71]: grouped = df.groupby('A')

In [72]: for name, group in grouped:
   ....:     print(name)
   ....:     print(group)
   ....: 
bar
     A      B         C         D
1  bar    one  0.254161  1.511763
3  bar  three  0.215897 -0.990582
5  bar    two -0.077118  1.211526
foo
     A      B         C         D
0  foo    one -0.575247  1.346061
2  foo    two -1.143704  1.627081
4  foo    two  1.193555 -0.441652
6  foo    one -0.408530  0.268520
7  foo  three -0.862495  0.024580
```

여러 키로 그룹화하는 경우 그룹 이름은 튜플입니다.

```ipython
In [73]: for name, group in df.groupby(['A', 'B']):
   ....:     print(name)
   ....:     print(group)
   ....: 
('bar', 'one')
     A    B         C         D
1  bar  one  0.254161  1.511763
('bar', 'three')
     A      B         C         D
3  bar  three  0.215897 -0.990582
('bar', 'two')
     A    B         C         D
5  bar  two -0.077118  1.211526
('foo', 'one')
     A    B         C         D
0  foo  one -0.575247  1.346061
6  foo  one -0.408530  0.268520
('foo', 'three')
     A      B         C        D
7  foo  three -0.862495  0.02458
('foo', 'two')
     A    B         C         D
2  foo  two -1.143704  1.627081
4  foo  two  1.193555 -0.441652
```

[그룹 순회하기](timeseries.md#timeseries-iterating-label)을 참고하세요.

## 그룹 선택하기

단일 그룹은 [`DataFrameGroupBy.get_group()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.get_group.html#pandas.api.typing.DataFrameGroupBy.get_group "(pandasref에서)")으로 선택할 수 있습니다.

```ipython
In [74]: grouped.get_group("bar")
Out[74]: 
     A      B         C         D
1  bar    one  0.254161  1.511763
3  bar  three  0.215897 -0.990582
5  bar    two -0.077118  1.211526
```

여러 열로 그룹화된 객체의 경우는 다음과 같습니다.

```ipython
In [75]: df.groupby(["A", "B"]).get_group(("bar", "one"))
Out[75]: 
     A    B         C         D
1  bar  one  0.254161  1.511763
```

## 집계

집계는 그룹화 객체의 차원을 줄이는 GroupBy 연산입니다. 집계의 결과는 그룹의 각 열에 대한 스칼라 값이거나 적어도 스칼라 값으로 취급됩니다. 예를 들어 값의 그룹에서 각 열의 합을 구하는 것이 집계입니다.

```ipython
In [76]: animals = pd.DataFrame(
   ....:     {
   ....:         "kind": ["cat", "dog", "cat", "dog"],
   ....:         "height": [9.1, 6.0, 9.5, 34.0],
   ....:         "weight": [7.9, 7.5, 9.9, 198.0],
   ....:     }
   ....: )
   ....: 

In [77]: animals
Out[77]: 
  kind  height  weight
0  cat     9.1     7.9
1  dog     6.0     7.5
2  cat     9.5     9.9
3  dog    34.0   198.0

In [78]: animals.groupby("kind").sum()
Out[78]: 
      height  weight
kind                
cat     18.6    17.8
dog     40.0   205.5
```

결과에서 그룹의 키는 기본적으로 인덱스에 나타납니다. `as_index=False`를 전달하면 대신 열에 포함할 수 있습니다.

```ipython
In [79]: animals.groupby("kind", as_index=False).sum()
Out[79]: 
  kind  height  weight
0  cat    18.6    17.8
1  dog    40.0   205.5
```

### 내장 집계 메서드

많은 일반적인 집계가 GroupBy 객체에 메서드로 내장되어 있습니다. 아래에 나열된 메서드 중 `*`가 있는 것은 GroupBy에 특화된 효율적인 구현이 *없습니다*.

| 메서드 | 설명 |
| --- | --- |
| [`any()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.any.html#pandas.api.typing.DataFrameGroupBy.any "(pandasref에서)") | 그룹의 값 중 참으로 평가되는 것이 있는지 계산합니다 |
| [`all()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.all.html#pandas.api.typing.DataFrameGroupBy.all "(pandasref에서)") | 그룹의 모든 값이 참으로 평가되는지 계산합니다 |
| [`count()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.count.html#pandas.api.typing.DataFrameGroupBy.count "(pandasref에서)") | 그룹에서 NA가 아닌 값의 수를 계산합니다 |
| [`cov()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cov.html#pandas.api.typing.DataFrameGroupBy.cov "(pandasref에서)") * | 그룹의 공분산을 계산합니다 |
| [`first()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.first.html#pandas.api.typing.DataFrameGroupBy.first "(pandasref에서)") | 각 그룹에서 처음 나타나는 값을 계산합니다 |
| [`idxmax()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.idxmax.html#pandas.api.typing.DataFrameGroupBy.idxmax "(pandasref에서)") | 각 그룹에서 최댓값의 인덱스를 계산합니다 |
| [`idxmin()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.idxmin.html#pandas.api.typing.DataFrameGroupBy.idxmin "(pandasref에서)") | 각 그룹에서 최솟값의 인덱스를 계산합니다 |
| [`last()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.last.html#pandas.api.typing.DataFrameGroupBy.last "(pandasref에서)") | 각 그룹에서 마지막으로 나타나는 값을 계산합니다 |
| [`max()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.max.html#pandas.api.typing.DataFrameGroupBy.max "(pandasref에서)") | 각 그룹의 최댓값을 계산합니다 |
| [`mean()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.mean.html#pandas.api.typing.DataFrameGroupBy.mean "(pandasref에서)") | 각 그룹의 평균을 계산합니다 |
| [`median()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.median.html#pandas.api.typing.DataFrameGroupBy.median "(pandasref에서)") | 각 그룹의 중앙값을 계산합니다 |
| [`min()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.min.html#pandas.api.typing.DataFrameGroupBy.min "(pandasref에서)") | 각 그룹의 최솟값을 계산합니다 |
| [`nunique()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nunique.html#pandas.api.typing.DataFrameGroupBy.nunique "(pandasref에서)") | 각 그룹에서 고유한 값의 수를 계산합니다 |
| [`prod()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.prod.html#pandas.api.typing.DataFrameGroupBy.prod "(pandasref에서)") | 각 그룹에 있는 값의 곱을 계산합니다 |
| [`quantile()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.quantile.html#pandas.api.typing.DataFrameGroupBy.quantile "(pandasref에서)") | 각 그룹에 있는 값의 주어진 분위수를 계산합니다 |
| [`sem()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sem.html#pandas.api.typing.DataFrameGroupBy.sem "(pandasref에서)") | 각 그룹에 있는 값의 평균의 표준 오차를 계산합니다 |
| [`size()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.size.html#pandas.api.typing.DataFrameGroupBy.size "(pandasref에서)") | 각 그룹에 있는 값의 수를 계산합니다 |
| [`skew()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.skew.html#pandas.api.typing.DataFrameGroupBy.skew "(pandasref에서)") * | 각 그룹에 있는 값의 왜도를 계산합니다 |
| [`std()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.std.html#pandas.api.typing.DataFrameGroupBy.std "(pandasref에서)") | 각 그룹에 있는 값의 표준 편차를 계산합니다 |
| [`sum()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sum.html#pandas.api.typing.DataFrameGroupBy.sum "(pandasref에서)") | 각 그룹에 있는 값의 합을 계산합니다 |
| [`var()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.var.html#pandas.api.typing.DataFrameGroupBy.var "(pandasref에서)") | 각 그룹에 있는 값의 분산을 계산합니다 |

몇 가지 예는 다음과 같습니다.

```ipython
In [80]: df.groupby("A")[["C", "D"]].max()
Out[80]: 
            C         D
A                      
bar  0.254161  1.511763
foo  1.193555  1.627081

In [81]: df.groupby(["A", "B"]).mean()
Out[81]: 
                  C         D
A   B                        
bar one    0.254161  1.511763
    three  0.215897 -0.990582
    two   -0.077118  1.211526
foo one   -0.491888  0.807291
    three -0.862495  0.024580
    two    0.024925  0.592714
```

또 다른 집계 예제는 각 그룹의 크기를 계산하는 것입니다. 이는 GroupBy에 `size` 메서드로 포함되어 있습니다. 인덱스가 그룹 이름이고 값이 각 그룹의 크기인 Series를 반환합니다.

```ipython
In [82]: grouped = df.groupby(["A", "B"])

In [83]: grouped.size()
Out[83]: 
A    B    
bar  one      1
     three    1
     two      1
foo  one      2
     three    1
     two      2
dtype: int64
```

[`DataFrameGroupBy.describe()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.describe.html#pandas.api.typing.DataFrameGroupBy.describe "(pandasref에서)") 메서드 자체는 축소 연산이 아니지만, 각 그룹에 관한 요약 통계량 모음을 편리하게 만드는 데 사용할 수 있습니다.

```ipython
In [84]: grouped.describe()
Out[84]: 
              C                      ...                              
          count      mean       std  ...       50%       75%       max
A   B                                ...                              
bar one     1.0  0.254161       NaN  ...  1.511763  1.511763  1.511763
    three   1.0  0.215897       NaN  ... -0.990582 -0.990582 -0.990582
    two     1.0 -0.077118       NaN  ...  1.211526  1.211526  1.211526
foo one     2.0 -0.491888  0.117887  ...  0.807291  1.076676  1.346061
    three   1.0 -0.862495       NaN  ...  0.024580  0.024580  0.024580
    two     2.0  0.024925  1.652692  ...  0.592714  1.109898  1.627081

[6 rows x 16 columns]
```

또 다른 집계 예제는 각 그룹의 고유한 값의 수를 계산하는 것입니다. 이는 고유한 값의 수만 센다는 점을 제외하면 [`DataFrameGroupBy.value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.value_counts.html#pandas.api.typing.DataFrameGroupBy.value_counts "(pandasref에서)") 함수와 비슷합니다.

```ipython
In [85]: ll = [['foo', 1], ['foo', 2], ['foo', 2], ['bar', 1], ['bar', 1]]

In [86]: df4 = pd.DataFrame(ll, columns=["A", "B"])

In [87]: df4
Out[87]: 
     A  B
0  foo  1
1  foo  2
2  foo  2
3  bar  1
4  bar  1

In [88]: df4.groupby("A")["B"].nunique()
Out[88]: 
A
bar    1
foo    2
Name: B, dtype: int64
```

참고

기본값인 `as_index=True`이면 집계 함수는 집계 기준이 되는 그룹을 이름 있는 *열*로 반환하지 **않습니다**. 그룹화된 열은 반환된 객체의 **인덱스**가 됩니다.

`as_index=False`를 전달하면 입력에서 이름 있는 **인덱스**였는지 *열*이었는지와 관계없이, 집계 기준이 되는 그룹을 이름 있는 열로 **반환합니다**.

### [`aggregate()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.aggregate.html#pandas.api.typing.DataFrameGroupBy.aggregate "(pandasref에서)") 메서드

참고

[`aggregate()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.aggregate.html#pandas.api.typing.DataFrameGroupBy.aggregate "(pandasref에서)") 메서드는 여러 가지 타입의 입력을 받을 수 있습니다. 이 섹션에서는 여러 GroupBy 메서드의 문자열 별칭을 사용하는 방법을 자세히 설명합니다. 다른 입력은 아래 섹션에서 자세히 설명합니다.

pandas가 구현하는 모든 축소 메서드는 [`aggregate()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.aggregate.html#pandas.api.typing.DataFrameGroupBy.aggregate "(pandasref에서)")에 문자열로 전달할 수 있습니다. 축약형인 `agg`를 사용하는 것이 좋습니다. 해당 메서드를 호출한 것처럼 동작합니다.

```ipython
In [89]: grouped = df.groupby("A")

In [90]: grouped[["C", "D"]].aggregate("sum")
Out[90]: 
            C         D
A                      
bar  0.392940  1.732707
foo -1.796421  2.824590

In [91]: grouped = df.groupby(["A", "B"])

In [92]: grouped.agg("sum")
Out[92]: 
                  C         D
A   B                        
bar one    0.254161  1.511763
    three  0.215897 -0.990582
    two   -0.077118  1.211526
foo one   -0.983776  1.614581
    three -0.862495  0.024580
    two    0.049851  1.185429
```

집계의 결과는 그룹 이름을 새 인덱스로 갖습니다. 키가 여러 개이면 결과는 기본적으로 [MultiIndex](advanced.md#advanced-hierarchical)입니다. 위에서 언급했듯이 이는 `as_index` 옵션으로 바꿀 수 있습니다.

```ipython
In [93]: grouped = df.groupby(["A", "B"], as_index=False)

In [94]: grouped.agg("sum")
Out[94]: 
     A      B         C         D
0  bar    one  0.254161  1.511763
1  bar  three  0.215897 -0.990582
2  bar    two -0.077118  1.211526
3  foo    one -0.983776  1.614581
4  foo  three -0.862495  0.024580
5  foo    two  0.049851  1.185429

In [95]: df.groupby("A", as_index=False)[["C", "D"]].agg("sum")
Out[95]: 
     A         C         D
0  bar  0.392940  1.732707
1  foo -1.796421  2.824590
```

열 이름이 결과 `MultiIndex`에 저장되므로 DataFrame 함수 [`DataFrame.reset_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reset_index.html#pandas.DataFrame.reset_index "(pandasref에서)")를 사용해 같은 결과를 얻을 수도 있다는 점에 유의하세요. 다만 이렇게 하면 추가 사본이 만들어집니다.

```ipython
In [96]: df.groupby(["A", "B"]).agg("sum").reset_index()
Out[96]: 
     A      B         C         D
0  bar    one  0.254161  1.511763
1  bar  three  0.215897 -0.990582
2  bar    two -0.077118  1.211526
3  foo    one -0.983776  1.614581
4  foo  three -0.862495  0.024580
5  foo    two  0.049851  1.185429
```

### 사용자 정의 함수로 집계하기

사용자 지정 집계를 위해 자체 사용자 정의 함수(UDF)를 제공할 수도 있습니다.

경고

UDF로 집계할 때 UDF는 제공된 `Series`를 변경해서는 안 됩니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](gotchas.md#gotchas-udf-mutation)을 참고하세요.

참고

UDF로 집계하는 것은 GroupBy의 pandas 내장 메서드를 사용하는 것보다 성능이 떨어지는 경우가 많습니다. 복잡한 연산을 내장 메서드를 활용하는 연산의 체인으로 나누는 것을 고려하세요.

```ipython
In [97]: animals
Out[97]: 
  kind  height  weight
0  cat     9.1     7.9
1  dog     6.0     7.5
2  cat     9.5     9.9
3  dog    34.0   198.0

In [98]: animals.groupby("kind")[["height"]].agg(lambda x: set(x))
Out[98]: 
           height
kind             
cat    {9.1, 9.5}
dog   {34.0, 6.0}
```

결과 dtype은 집계 함수의 dtype을 반영합니다. 그룹마다 결과의 dtype이 다르면 `DataFrame`을 구성할 때와 같은 방식으로 공통 dtype이 결정됩니다.

```ipython
In [99]: animals.groupby("kind")[["height"]].agg(lambda x: x.astype(int).sum())
Out[99]: 
      height
kind        
cat       18
dog       40
```

### 한 번에 여러 함수 적용하기

그룹화된 `Series`에서는 [`SeriesGroupBy.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.agg.html#pandas.api.typing.SeriesGroupBy.agg "(pandasref에서)")에 함수의 리스트나 딕셔너리를 전달해 DataFrame을 출력할 수 있습니다.

```ipython
In [100]: grouped = df.groupby("A")

In [101]: grouped["C"].agg(["sum", "mean", "std"])
Out[101]: 
          sum      mean       std
A                                
bar  0.392940  0.130980  0.181231
foo -1.796421 -0.359284  0.912265
```

그룹화된 `DataFrame`에서는 [`DataFrameGroupBy.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.agg.html#pandas.api.typing.DataFrameGroupBy.agg "(pandasref에서)")에 함수의 리스트를 전달해 각 열을 집계할 수 있으며, 계층적 열 인덱스가 있는 집계 결과가 만들어집니다.

```ipython
In [102]: grouped[["C", "D"]].agg(["sum", "mean", "std"])
Out[102]: 
            C                             D                    
          sum      mean       std       sum      mean       std
A                                                              
bar  0.392940  0.130980  0.181231  1.732707  0.577569  1.366330
foo -1.796421 -0.359284  0.912265  2.824590  0.564918  0.884785
```

결과 집계의 이름은 함수 자체의 이름을 따릅니다.

`Series`의 경우 이름을 바꿔야 하면 다음과 같이 연결된 연산을 추가할 수 있습니다.

```ipython
In [103]: (
   .....:     grouped["C"]
   .....:     .agg(["sum", "mean", "std"])
   .....:     .rename(columns={"sum": "foo", "mean": "bar", "std": "baz"})
   .....: )
   .....: 
Out[103]: 
          foo       bar       baz
A                                
bar  0.392940  0.130980  0.181231
foo -1.796421 -0.359284  0.912265
```

또는 각각 새 열의 이름과 집계 함수를 담은 튜플의 리스트를 전달하면 됩니다.

```ipython
In [104]: (
   .....:    grouped["C"]
   .....:    .agg([("foo", "sum"), ("bar", "mean"), ("baz", "std")])
   .....: )
   .....: 
Out[104]: 
          foo       bar       baz
A                                
bar  0.392940  0.130980  0.181231
foo -1.796421 -0.359284  0.912265
```

그룹화된 `DataFrame`의 경우 비슷한 방식으로 이름을 바꿀 수 있습니다.

`rename` 연산을 연결하는 방법,

```ipython
In [105]: (
   .....:     grouped[["C", "D"]].agg(["sum", "mean", "std"]).rename(
   .....:         columns={"sum": "foo", "mean": "bar", "std": "baz"}
   .....:     )
   .....: )
   .....: 
Out[105]: 
            C                             D                    
          foo       bar       baz       foo       bar       baz
A                                                              
bar  0.392940  0.130980  0.181231  1.732707  0.577569  1.366330
foo -1.796421 -0.359284  0.912265  2.824590  0.564918  0.884785
```

또는 튜플의 리스트를 전달하는 방법입니다,

```ipython
In [106]: (
   .....:    grouped[["C", "D"]].agg(
   .....:       [("foo", "sum"), ("bar", "mean"), ("baz", "std")]
   .....:    )
   .....: )
   .....: 
Out[106]: 
            C                             D                    
          foo       bar       baz       foo       bar       baz
A                                                              
bar  0.392940  0.130980  0.181231  1.732707  0.577569  1.366330
foo -1.796421 -0.359284  0.912265  2.824590  0.564918  0.884785
```

참고

일반적으로 출력 열 이름은 고유해야 하지만, pandas는 같은 열에 같은 함수(또는 이름이 같은 두 함수)를 적용하는 것을 허용합니다.

```ipython
In [107]: grouped["C"].agg(["sum", "sum"])
Out[107]: 
          sum       sum
A                      
bar  0.392940  0.392940
foo -1.796421 -1.796421
```

pandas에서는 여러 개의 람다를 제공할 수도 있습니다. 이 경우 pandas는 (이름 없는) 람다 함수의 이름을 변형하여 뒤에 나오는 각 람다에 `_<i>`를 덧붙입니다.

```ipython
In [108]: grouped["C"].agg([lambda x: x.max() - x.min(), lambda x: x.median() - x.mean()])
Out[108]: 
     <lambda_0>  <lambda_1>
A                          
bar    0.331279    0.084917
foo    2.337259   -0.215962
```

### 이름 있는 집계

*출력 열 이름을 제어하면서* 열별 집계를 지원하기 위해, pandas는 [`DataFrameGroupBy.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.agg.html#pandas.api.typing.DataFrameGroupBy.agg "(pandasref에서)")와 [`SeriesGroupBy.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.agg.html#pandas.api.typing.SeriesGroupBy.agg "(pandasref에서)")에서 “이름 있는 집계”라고 하는 특수한 구문을 받습니다. 여기서

- 키워드는 *출력* 열 이름입니다
- 값은 첫 번째 요소가 선택할 열이고 두 번째 요소가 그 열에 적용할 집계인 튜플입니다. pandas는 인수가 무엇인지 더 명확하게 하기 위해 `['column', 'aggfunc']` 필드가 있는 [`NamedAgg`](https://pandas.pydata.org/docs/reference/api/pandas.NamedAgg.html#pandas.NamedAgg "(pandasref에서)") namedtuple을 제공합니다. 평소와 같이 집계는 콜러블이나 문자열 별칭일 수 있습니다.

```ipython
In [109]: animals
Out[109]: 
  kind  height  weight
0  cat     9.1     7.9
1  dog     6.0     7.5
2  cat     9.5     9.9
3  dog    34.0   198.0

In [110]: animals.groupby("kind").agg(
   .....:     min_height=pd.NamedAgg(column="height", aggfunc="min"),
   .....:     max_height=pd.NamedAgg(column="height", aggfunc="max"),
   .....:     average_weight=pd.NamedAgg(column="weight", aggfunc="mean"),
   .....: )
   .....: 
Out[110]: 
      min_height  max_height  average_weight
kind                                        
cat          9.1         9.5            8.90
dog          6.0        34.0          102.75
```

[`NamedAgg`](https://pandas.pydata.org/docs/reference/api/pandas.NamedAgg.html#pandas.NamedAgg "(pandasref에서)")는 `namedtuple`일 뿐입니다. 일반 튜플도 허용됩니다.

```ipython
In [111]: animals.groupby("kind").agg(
   .....:     min_height=("height", "min"),
   .....:     max_height=("height", "max"),
   .....:     average_weight=("weight", "mean"),
   .....: )
   .....: 
Out[111]: 
      min_height  max_height  average_weight
kind                                        
cat          9.1         9.5            8.90
dog          6.0        34.0          102.75
```

원하는 열 이름이 유효한 Python 키워드가 아니면 딕셔너리를 구성하고 키워드 인수를 언패킹하세요

```ipython
In [112]: animals.groupby("kind").agg(
   .....:     **{
   .....:         "total weight": pd.NamedAgg(column="weight", aggfunc="sum")
   .....:     }
   .....: )
   .....: 
Out[112]: 
      total weight
kind              
cat           17.8
dog          205.5
```

이름 있는 집계를 사용할 때 추가 키워드 인수는 집계 함수에 전달되지 않습니다. `**kwargs`로는 `(column, aggfunc)` 쌍만 전달해야 합니다. 집계 함수에 추가 인수가 필요하면 `functools.partial()`로 부분 적용하세요.

이름 있는 집계는 Series groupby 집계에서도 유효합니다. 이 경우에는 열 선택이 없으므로 값은 함수뿐입니다.

```ipython
In [113]: animals.groupby("kind").height.agg(
   .....:     min_height="min",
   .....:     max_height="max",
   .....: )
   .....: 
Out[113]: 
      min_height  max_height
kind                        
cat          9.1         9.5
dog          6.0        34.0
```

### DataFrame 열에 서로 다른 함수 적용하기

`aggregate`에 딕셔너리를 전달하면 DataFrame의 열에 서로 다른 집계를 적용할 수 있습니다.

```ipython
In [114]: grouped.agg({"C": "sum", "D": lambda x: np.std(x, ddof=1)})
Out[114]: 
            C         D
A                      
bar  0.392940  1.366330
foo -1.796421  0.884785
```

함수 이름은 문자열일 수도 있습니다. 문자열이 유효하려면 GroupBy에 구현되어 있어야 합니다.

```ipython
In [115]: grouped.agg({"C": "sum", "D": "std"})
Out[115]: 
            C         D
A                      
bar  0.392940  1.366330
foo -1.796421  0.884785
```

## 변환

변환은 결과가 그룹화되는 것과 똑같이 인덱싱되는 GroupBy 연산입니다. 일반적인 예로 [`cumsum()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumsum.html#pandas.api.typing.DataFrameGroupBy.cumsum "(pandasref에서)")과 [`diff()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.diff.html#pandas.api.typing.DataFrameGroupBy.diff "(pandasref에서)")가 있습니다.

```ipython
In [116]: speeds
Out[116]: 
          class           order  max_speed
falcon     bird   Falconiformes      389.0
parrot     bird  Psittaciformes       24.0
lion     mammal       Carnivora       80.2
monkey   mammal        Primates        NaN
leopard  mammal       Carnivora       58.0

In [117]: grouped = speeds.groupby("class")["max_speed"]

In [118]: grouped.cumsum()
Out[118]: 
falcon     389.0
parrot     413.0
lion        80.2
monkey       NaN
leopard    138.2
Name: max_speed, dtype: float64

In [119]: grouped.diff()
Out[119]: 
falcon       NaN
parrot    -365.0
lion         NaN
monkey       NaN
leopard      NaN
Name: max_speed, dtype: float64
```

집계와 달리 원래 객체를 분할하는 데 사용된 그룹화는 결과에 포함되지 않습니다.

참고

변환은 결과를 분할하는 데 사용된 그룹화를 포함하지 않으므로, [`DataFrame.groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.groupby.html#pandas.DataFrame.groupby "(pandasref에서)")와 [`Series.groupby()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.groupby.html#pandas.Series.groupby "(pandasref에서)")의 `as_index`와 `sort` 인수는 효과가 없습니다.

변환의 일반적인 용도는 결과를 원래 DataFrame에 다시 추가하는 것입니다.

```ipython
In [120]: result = speeds.copy()

In [121]: result["cumsum"] = grouped.cumsum()

In [122]: result["diff"] = grouped.diff()

In [123]: result
Out[123]: 
          class           order  max_speed  cumsum   diff
falcon     bird   Falconiformes      389.0   389.0    NaN
parrot     bird  Psittaciformes       24.0   413.0 -365.0
lion     mammal       Carnivora       80.2    80.2    NaN
monkey   mammal        Primates        NaN     NaN    NaN
leopard  mammal       Carnivora       58.0   138.2    NaN
```

### 내장 변환 메서드

GroupBy의 다음 메서드들은 변환으로 동작합니다.

| 메서드 | 설명 |
| --- | --- |
| [`bfill()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.bfill.html#pandas.api.typing.DataFrameGroupBy.bfill "(pandasref에서)") | 각 그룹 안에서 NA 값을 뒤쪽 값으로 채웁니다 |
| [`cumcount()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumcount.html#pandas.api.typing.DataFrameGroupBy.cumcount "(pandasref에서)") | 각 그룹 안에서 누적 개수를 계산합니다 |
| [`cummax()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cummax.html#pandas.api.typing.DataFrameGroupBy.cummax "(pandasref에서)") | 각 그룹 안에서 누적 최댓값을 계산합니다 |
| [`cummin()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cummin.html#pandas.api.typing.DataFrameGroupBy.cummin "(pandasref에서)") | 각 그룹 안에서 누적 최솟값을 계산합니다 |
| [`cumprod()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumprod.html#pandas.api.typing.DataFrameGroupBy.cumprod "(pandasref에서)") | 각 그룹 안에서 누적 곱을 계산합니다 |
| [`cumsum()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.cumsum.html#pandas.api.typing.DataFrameGroupBy.cumsum "(pandasref에서)") | 각 그룹 안에서 누적 합을 계산합니다 |
| [`diff()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.diff.html#pandas.api.typing.DataFrameGroupBy.diff "(pandasref에서)") | 각 그룹 안에서 인접한 값의 차이를 계산합니다 |
| [`ffill()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ffill.html#pandas.api.typing.DataFrameGroupBy.ffill "(pandasref에서)") | 각 그룹 안에서 NA 값을 앞쪽 값으로 채웁니다 |
| [`pct_change()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.pct_change.html#pandas.api.typing.DataFrameGroupBy.pct_change "(pandasref에서)") | 각 그룹 안에서 인접한 값 사이의 변화율을 계산합니다 |
| [`rank()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.rank.html#pandas.api.typing.DataFrameGroupBy.rank "(pandasref에서)") | 각 그룹 안에서 각 값의 순위를 계산합니다 |
| [`shift()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.shift.html#pandas.api.typing.DataFrameGroupBy.shift "(pandasref에서)") | 각 그룹 안에서 값을 위나 아래로 이동합니다 |

또한 내장 집계 메서드를 [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)")에 문자열로 전달하면(다음 섹션 참고) 결과를 그룹 전체로 브로드캐스팅하여 변환된 결과를 만듭니다. 집계 메서드에 효율적인 구현이 있으면 이것도 성능이 좋습니다.

### [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)") 메서드

[집계 메서드](#groupby-aggregate-agg)와 비슷하게, [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)") 메서드는 앞 섹션의 내장 변환 메서드에 대한 문자열 별칭을 받을 수 있습니다. 내장 집계 메서드에 대한 문자열 별칭*도* 받을 수 있습니다. 집계 메서드를 제공하면 결과가 그룹 전체로 브로드캐스팅됩니다.

```ipython
In [124]: speeds
Out[124]: 
          class           order  max_speed
falcon     bird   Falconiformes      389.0
parrot     bird  Psittaciformes       24.0
lion     mammal       Carnivora       80.2
monkey   mammal        Primates        NaN
leopard  mammal       Carnivora       58.0

In [125]: grouped = speeds.groupby("class")[["max_speed"]]

In [126]: grouped.transform("cumsum")
Out[126]: 
         max_speed
falcon       389.0
parrot       413.0
lion          80.2
monkey         NaN
leopard      138.2

In [127]: grouped.transform("sum")
Out[127]: 
         max_speed
falcon       413.0
parrot       413.0
lion         138.2
monkey       138.2
leopard      138.2
```

문자열 별칭 외에 [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.transform.html#pandas.api.typing.DataFrameGroupBy.transform "(pandasref에서)") 메서드는 사용자 정의 함수(UDF)도 받을 수 있습니다. UDF는 다음을 만족해야 합니다.

- 그룹 청크와 크기가 같거나 그룹 청크의 크기로 브로드캐스팅할 수 있는 결과를 반환합니다(예: 스칼라, `grouped.transform(lambda x: x.iloc[-1])`).
- 그룹 청크에 대해 열별로 동작합니다. 변환은 chunk.apply를 사용해 첫 번째 그룹 청크에 적용됩니다.
- 그룹 청크에 제자리 연산을 수행하지 않습니다. 그룹 청크는 불변으로 취급해야 하며, 그룹 청크를 변경하면 예상치 못한 결과가 나올 수 있습니다. 자세한 내용은 [사용자 정의 함수(UDF) 메서드에서의 변경](gotchas.md#gotchas-udf-mutation)을 참고하세요.
- (선택 사항) 전체 그룹 청크의 모든 열에 대해 한 번에 동작합니다. 이것이 지원되면 *두 번째* 청크부터 빠른 경로가 사용됩니다.

참고

`transform`에 UDF를 제공해 변환하는 것은 GroupBy의 내장 메서드를 사용하는 것보다 성능이 떨어지는 경우가 많습니다. 복잡한 연산을 내장 메서드를 활용하는 연산의 체인으로 나누는 것을 고려하세요.

이 섹션의 모든 예제는 UDF를 사용하는 대신 내장 메서드를 호출하면 성능이 더 좋아집니다. [아래의 예제](#groupby-efficient-transforms)를 참고하세요.

버전 2.0.0에서 변경: 그룹화된 DataFrame에 `.transform`을 사용하고 변환 함수가 DataFrame을 반환하면, pandas는 이제 결과의 인덱스를 입력의 인덱스와 정렬합니다. 정렬을 피하려면 변환 함수 안에서 `.to_numpy()`를 호출하면 됩니다.

[aggregate() 메서드](#groupby-aggregate-agg)와 비슷하게 결과 dtype은 변환 함수의 dtype을 반영합니다. 그룹마다 결과의 dtype이 다르면 `DataFrame`을 구성할 때와 같은 방식으로 공통 dtype이 결정됩니다.

각 그룹 안에서 데이터를 표준화하고 싶다고 합시다.

```ipython
In [128]: index = pd.date_range("10/1/1999", periods=1100)

In [129]: ts = pd.Series(np.random.normal(0.5, 2, 1100), index)

In [130]: ts = ts.rolling(window=100, min_periods=100).mean().dropna()

In [131]: ts.head()
Out[131]: 
2000-01-08    0.779333
2000-01-09    0.778852
2000-01-10    0.786476
2000-01-11    0.782797
2000-01-12    0.798110
Freq: D, dtype: float64

In [132]: ts.tail()
Out[132]: 
2002-09-30    0.660294
2002-10-01    0.631095
2002-10-02    0.673601
2002-10-03    0.709213
2002-10-04    0.719369
Freq: D, dtype: float64

In [133]: transformed = ts.groupby(lambda x: x.year).transform(
   .....:     lambda x: (x - x.mean()) / x.std()
   .....: )
   .....:
```

이제 결과는 각 그룹 안에서 (부동소수점 오차 범위 내에서) 평균이 0이고 표준 편차가 1일 것으로 예상되며, 이는 쉽게 확인할 수 있습니다.

```ipython
# Original Data
In [134]: grouped = ts.groupby(lambda x: x.year)

In [135]: grouped.mean()
Out[135]: 
2000    0.442441
2001    0.526246
2002    0.459365
dtype: float64

In [136]: grouped.std()
Out[136]: 
2000    0.131752
2001    0.210945
2002    0.128753
dtype: float64

# Transformed Data
In [137]: grouped_trans = transformed.groupby(lambda x: x.year)

In [138]: grouped_trans.mean()
Out[138]: 
2000   -4.960439e-16
2001   -1.730731e-16
2002    3.635279e-16
dtype: float64

In [139]: grouped_trans.std()
Out[139]: 
2000    1.0
2001    1.0
2002    1.0
dtype: float64
```

원래 데이터셋과 변환된 데이터셋을 시각적으로 비교할 수도 있습니다.

```ipython
In [140]: compare = pd.DataFrame({"Original": ts, "Transformed": transformed})

In [141]: compare.plot()
Out[141]: <Axes: >
```

![../../../../pandas/_images/groupby_transform_plot.png.webp](../../../pandas/_images/groupby_transform_plot.png.webp)

출력의 차원이 더 낮은 변환 함수는 입력 배열의 형상에 맞게 브로드캐스팅됩니다.

```ipython
In [142]: ts.groupby(lambda x: x.year).transform(lambda x: x.max() - x.min())
Out[142]: 
2000-01-08    0.623893
2000-01-09    0.623893
2000-01-10    0.623893
2000-01-11    0.623893
2000-01-12    0.623893
                ...   
2002-09-30    0.558275
2002-10-01    0.558275
2002-10-02    0.558275
2002-10-03    0.558275
2002-10-04    0.558275
Freq: D, Length: 1001, dtype: float64
```

또 다른 일반적인 데이터 변환은 결측 데이터를 그룹 평균으로 대체하는 것입니다.

```ipython
In [143]: cols = ["A", "B", "C"]

In [144]: values = np.random.randn(1000, 3)

In [145]: values[np.random.randint(0, 1000, 100), 0] = np.nan

In [146]: values[np.random.randint(0, 1000, 50), 1] = np.nan

In [147]: values[np.random.randint(0, 1000, 200), 2] = np.nan

In [148]: data_df = pd.DataFrame(values, columns=cols)

In [149]: data_df
Out[149]: 
            A         B         C
0    1.539708 -1.166480  0.533026
1    1.302092 -0.505754       NaN
2   -0.371983  1.104803 -0.651520
3   -1.309622  1.118697 -1.161657
4   -1.924296  0.396437  0.812436
..        ...       ...       ...
995 -0.093110  0.683847 -0.774753
996 -0.185043  1.438572       NaN
997 -0.394469 -0.642343  0.011374
998 -1.174126  1.857148       NaN
999  0.234564  0.517098  0.393534

[1000 rows x 3 columns]

In [150]: countries = np.array(["US", "UK", "GR", "JP"])

In [151]: key = countries[np.random.randint(0, 4, 1000)]

In [152]: grouped = data_df.groupby(key)

# Non-NA count in each group
In [153]: grouped.count()
Out[153]: 
      A    B    C
GR  209  217  189
JP  240  255  217
UK  216  231  193
US  239  250  217

In [154]: transformed = grouped.transform(lambda x: x.fillna(x.mean()))
```

변환된 데이터에서 그룹 평균이 바뀌지 않았고 변환된 데이터에 NA가 없음을 검증할 수 있습니다.

```ipython
In [155]: grouped_trans = transformed.groupby(key)

In [156]: grouped.mean()  # original group means
Out[156]: 
           A         B         C
GR -0.098371 -0.015420  0.068053
JP  0.069025  0.023100 -0.077324
UK  0.034069 -0.052580 -0.116525
US  0.058664 -0.020399  0.028603

In [157]: grouped_trans.mean()  # transformation did not change group means
Out[157]: 
           A         B         C
GR -0.098371 -0.015420  0.068053
JP  0.069025  0.023100 -0.077324
UK  0.034069 -0.052580 -0.116525
US  0.058664 -0.020399  0.028603

In [158]: grouped.count()  # original has some missing data points
Out[158]: 
      A    B    C
GR  209  217  189
JP  240  255  217
UK  216  231  193
US  239  250  217

In [159]: grouped_trans.count()  # counts after transformation
Out[159]: 
      A    B    C
GR  228  228  228
JP  267  267  267
UK  247  247  247
US  258  258  258

In [160]: grouped_trans.size()  # Verify non-NA count equals group size
Out[160]: 
GR    228
JP    267
UK    247
US    258
dtype: int64
```

위의 참고에서 언급했듯이 이 섹션의 각 예제는 내장 메서드를 사용해 더 효율적으로 계산할 수 있습니다. 아래 코드에서 UDF를 사용하는 비효율적인 방법은 주석 처리되어 있고 더 빠른 대안이 그 아래에 나옵니다.

```ipython
# result = ts.groupby(lambda x: x.year).transform(
#     lambda x: (x - x.mean()) / x.std()
# )
In [161]: grouped = ts.groupby(lambda x: x.year)

In [162]: result = (ts - grouped.transform("mean")) / grouped.transform("std")

# result = ts.groupby(lambda x: x.year).transform(lambda x: x.max() - x.min())
In [163]: grouped = ts.groupby(lambda x: x.year)

In [164]: result = grouped.transform("max") - grouped.transform("min")

# grouped = data_df.groupby(key)
# result = grouped.transform(lambda x: x.fillna(x.mean()))
In [165]: grouped = data_df.groupby(key)

In [166]: result = data_df.fillna(grouped.transform("mean"))
```

### 윈도우 및 리샘플링 연산

groupby에서 `resample()`, `expanding()`, `rolling()`을 메서드로 사용할 수 있습니다.

아래 예제는 열 A의 그룹에 기반해 열 B의 표본에 `rolling()` 메서드를 적용합니다.

```ipython
In [167]: df_re = pd.DataFrame({"A": [1] * 10 + [5] * 10, "B": np.arange(20)})

In [168]: df_re
Out[168]: 
    A   B
0   1   0
1   1   1
2   1   2
3   1   3
4   1   4
.. ..  ..
15  5  15
16  5  16
17  5  17
18  5  18
19  5  19

[20 rows x 2 columns]

In [169]: df_re.groupby("A").rolling(4).B.mean()
Out[169]: 
A    
1  0      NaN
   1      NaN
   2      NaN
   3      1.5
   4      2.5
         ... 
5  15    13.5
   16    14.5
   17    15.5
   18    16.5
   19    17.5
Name: B, Length: 20, dtype: float64
```

`expanding()` 메서드는 각 그룹의 모든 구성원에 대해 주어진 연산(예제에서는 `sum()`)을 누적합니다.

```ipython
In [170]: df_re.groupby("A").expanding().sum()
Out[170]: 
          B
A          
1 0     0.0
  1     1.0
  2     3.0
  3     6.0
  4    10.0
...     ...
5 15   75.0
  16   91.0
  17  108.0
  18  126.0
  19  145.0

[20 rows x 1 columns]
```

데이터프레임의 각 그룹에서 일별 빈도를 얻기 위해 `resample()` 메서드를 사용하고, `ffill()` 메서드로 결측값을 채우고 싶다고 합시다.

```ipython
In [171]: df_re = pd.DataFrame(
   .....:     {
   .....:         "date": pd.date_range(start="2016-01-01", periods=4, freq="W"),
   .....:         "group": [1, 1, 2, 2],
   .....:         "val": [5, 6, 7, 8],
   .....:     }
   .....: ).set_index("date")
   .....: 

In [172]: df_re
Out[172]: 
            group  val
date                  
2016-01-03      1    5
2016-01-10      1    6
2016-01-17      2    7
2016-01-24      2    8

In [173]: df_re.groupby("group").resample("1D").ffill()
Out[173]: 
                  val
group date           
1     2016-01-03    5
      2016-01-04    5
      2016-01-05    5
      2016-01-06    5
      2016-01-07    5
...               ...
2     2016-01-20    7
      2016-01-21    7
      2016-01-22    7
      2016-01-23    7
      2016-01-24    8

[16 rows x 1 columns]
```

## 필터링

필터링은 원래 그룹화 객체의 일부를 선택하는 GroupBy 연산입니다. 전체 그룹, 그룹의 일부, 또는 둘 다를 걸러 낼 수 있습니다. 필터링은 호출하는 객체를 필터링한 버전을 반환하며, 그룹화 열이 제공된 경우 이를 포함합니다. 다음 예제에서 `class`는 결과에 포함됩니다.

```ipython
In [174]: speeds
Out[174]: 
          class           order  max_speed
falcon     bird   Falconiformes      389.0
parrot     bird  Psittaciformes       24.0
lion     mammal       Carnivora       80.2
monkey   mammal        Primates        NaN
leopard  mammal       Carnivora       58.0

In [175]: speeds.groupby("class").nth(1)
Out[175]: 
         class           order  max_speed
parrot    bird  Psittaciformes       24.0
monkey  mammal        Primates        NaN
```

참고

집계와 달리 필터링은 결과의 인덱스에 그룹 키를 추가하지 않습니다. 이 때문에 `as_index=False`나 `sort=True`를 전달해도 이 메서드들에는 영향이 없습니다.

필터링은 GroupBy 객체에서 열의 일부를 선택한 것을 따릅니다.

```ipython
In [176]: speeds.groupby("class")[["order", "max_speed"]].nth(1)
Out[176]: 
                 order  max_speed
parrot  Psittaciformes       24.0
monkey        Primates        NaN
```

### 내장 필터링

GroupBy의 다음 메서드들은 필터링으로 동작합니다. 이 메서드들은 모두 GroupBy에 특화된 효율적인 구현이 있습니다.

| 메서드 | 설명 |
| --- | --- |
| [`head()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.head.html#pandas.api.typing.DataFrameGroupBy.head "(pandasref에서)") | 각 그룹의 맨 위 행을 선택합니다 |
| [`nth()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nth.html#pandas.api.typing.DataFrameGroupBy.nth "(pandasref에서)") | 각 그룹의 n번째 행을 선택합니다 |
| [`tail()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.tail.html#pandas.api.typing.DataFrameGroupBy.tail "(pandasref에서)") | 각 그룹의 맨 아래 행을 선택합니다 |

불리언 인덱싱과 함께 변환을 사용해 그룹 안에서 복잡한 필터링을 구성할 수도 있습니다. 예를 들어 제품 그룹과 그 수량이 주어졌고, 각 그룹 안에서 전체 수량의 90% 이하를 차지하는 가장 큰 제품들만 데이터에서 선택하고 싶다고 합시다.

```ipython
In [177]: product_volumes = pd.DataFrame(
   .....:     {
   .....:         "group": list("xxxxyyy"),
   .....:         "product": list("abcdefg"),
   .....:         "volume": [10, 30, 20, 15, 40, 10, 20],
   .....:     }
   .....: )
   .....: 

In [178]: product_volumes
Out[178]: 
  group product  volume
0     x       a      10
1     x       b      30
2     x       c      20
3     x       d      15
4     y       e      40
5     y       f      10
6     y       g      20

# Sort by volume to select the largest products first
In [179]: product_volumes = product_volumes.sort_values("volume", ascending=False)

In [180]: grouped = product_volumes.groupby("group")["volume"]

In [181]: cumpct = grouped.cumsum() / grouped.transform("sum")

In [182]: cumpct
Out[182]: 
4    0.571429
1    0.400000
2    0.666667
6    0.857143
3    0.866667
0    1.000000
5    1.000000
Name: volume, dtype: float64

In [183]: significant_products = product_volumes[cumpct <= 0.9]

In [184]: significant_products.sort_values(["group", "product"])
Out[184]: 
  group product  volume
1     x       b      30
2     x       c      20
3     x       d      15
4     y       e      40
6     y       g      20
```

### [`filter`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.filter.html#pandas.api.typing.DataFrameGroupBy.filter "(pandasref에서)") 메서드

참고

`filter`에 사용자 정의 함수(UDF)를 제공해 필터링하는 것은 GroupBy의 내장 메서드를 사용하는 것보다 성능이 떨어지는 경우가 많습니다. 복잡한 연산을 내장 메서드를 활용하는 연산의 체인으로 나누는 것을 고려하세요.

`filter` 메서드는 전체 그룹에 적용했을 때 `True`나 `False`를 반환하는 사용자 정의 함수(UDF)를 받습니다. `filter` 메서드의 결과는 UDF가 `True`를 반환한 그룹들입니다.

그룹의 합이 2보다 큰 그룹에 속한 요소만 가져오고 싶다고 합시다.

```ipython
In [185]: sf = pd.Series([1, 1, 2, 3, 3, 3])

In [186]: sf.groupby(sf).filter(lambda x: x.sum() > 2)
Out[186]: 
3    3
4    3
5    3
dtype: int64
```

또 다른 유용한 연산은 구성원이 두어 개뿐인 그룹에 속한 요소를 걸러 내는 것입니다.

```ipython
In [187]: dff = pd.DataFrame({"A": np.arange(8), "B": list("aabbbbcc")})

In [188]: dff.groupby("B").filter(lambda x: len(x) > 2)
Out[188]: 
   A  B
2  2  b
3  3  b
4  4  b
5  5  b
```

또는 조건에 맞지 않는 그룹을 삭제하는 대신, 필터를 통과하지 못한 그룹이 NaN으로 채워진 같은 인덱스의 객체를 반환할 수 있습니다.

```ipython
In [189]: dff.groupby("B").filter(lambda x: len(x) > 2, dropna=False)
Out[189]: 
     A    B
0  NaN  NaN
1  NaN  NaN
2  2.0    b
3  3.0    b
4  4.0    b
5  5.0    b
6  NaN  NaN
7  NaN  NaN
```

열이 여러 개인 DataFrame의 경우 필터는 필터 기준이 되는 열을 명시적으로 지정해야 합니다.

```ipython
In [190]: dff["C"] = np.arange(8)

In [191]: dff.groupby("B").filter(lambda x: len(x["C"]) > 2)
Out[191]: 
   A  B  C
2  2  b  2
3  3  b  3
4  4  b  4
5  5  b  5
```

## 유연한 `apply`

그룹화된 데이터에 대한 일부 연산은 집계, 변환, 필터링 범주에 맞지 않을 수 있습니다. 이런 경우 `apply` 함수를 사용할 수 있습니다.

경고

`apply`는 정확히 무엇이 전달되었는지에 따라 축소, 변환, *또는* 필터 중 무엇으로 동작해야 하는지를 결과에서 추론해야 합니다. 따라서 그룹화된 열은 출력에 포함될 수도 있고 아닐 수도 있습니다. 동작 방식을 지능적으로 추측하려고 하지만 때로는 잘못 추측할 수 있습니다.

참고

이 섹션의 모든 예제는 다른 pandas 기능을 사용해 더 안정적이고 더 효율적으로 계산할 수 있습니다.

```ipython
In [192]: df
Out[192]: 
     A      B         C         D
0  foo    one -0.575247  1.346061
1  bar    one  0.254161  1.511763
2  foo    two -1.143704  1.627081
3  bar  three  0.215897 -0.990582
4  foo    two  1.193555 -0.441652
5  bar    two -0.077118  1.211526
6  foo    one -0.408530  0.268520
7  foo  three -0.862495  0.024580

In [193]: grouped = df.groupby("A")

# could also just call .describe()
In [194]: grouped["C"].apply(lambda x: x.describe())
Out[194]: 
A         
bar  count    3.000000
     mean     0.130980
     std      0.181231
     min     -0.077118
     25%      0.069390
                ...   
foo  min     -1.143704
     25%     -0.862495
     50%     -0.575247
     75%     -0.408530
     max      1.193555
Name: C, Length: 16, dtype: float64
```

반환된 결과의 차원도 바뀔 수 있습니다.

```ipython
In [195]: grouped = df.groupby('A')['C']

In [196]: def f(group):
   .....:     return pd.DataFrame({'original': group,
   .....:                          'demeaned': group - group.mean()})
   .....: 

In [197]: grouped.apply(f)
Out[197]: 
       original  demeaned
A                        
bar 1  0.254161  0.123181
    3  0.215897  0.084917
    5 -0.077118 -0.208098
foo 0 -0.575247 -0.215962
    2 -1.143704 -0.784420
    4  1.193555  1.552839
    6 -0.408530 -0.049245
    7 -0.862495 -0.503211
```

Series의 `apply`는 적용한 함수의 반환값 자체가 series인 경우에도 동작할 수 있으며, 결과를 DataFrame으로 업캐스팅할 수 있습니다.

```ipython
In [198]: def f(x):
   .....:     return pd.Series([x, x ** 2], index=["x", "x^2"])
   .....: 

In [199]: s = pd.Series(np.random.rand(5))

In [200]: s
Out[200]: 
0    0.582898
1    0.098352
2    0.001438
3    0.009420
4    0.815826
dtype: float64

In [201]: s.apply(f)
Out[201]: 
          x       x^2
0  0.582898  0.339770
1  0.098352  0.009673
2  0.001438  0.000002
3  0.009420  0.000089
4  0.815826  0.665572
```

[aggregate() 메서드](#groupby-aggregate-agg)와 비슷하게 결과 dtype은 apply 함수의 dtype을 반영합니다. 그룹마다 결과의 dtype이 다르면 `DataFrame`을 구성할 때와 같은 방식으로 공통 dtype이 결정됩니다.

### `group_keys`로 그룹화된 열의 배치 제어하기

그룹화된 열이 인덱스에 포함되는지를 제어하려면 기본값이 `True`인 `group_keys` 인수를 사용할 수 있습니다. 다음 코드를

```ipython
In [202]: df.groupby("A", group_keys=True).apply(lambda x: x)
Out[202]: 
           B         C         D
A                               
bar 1    one  0.254161  1.511763
    3  three  0.215897 -0.990582
    5    two -0.077118  1.211526
foo 0    one -0.575247  1.346061
    2    two -1.143704  1.627081
    4    two  1.193555 -0.441652
    6    one -0.408530  0.268520
    7  three -0.862495  0.024580
```

다음 코드와 비교해 보세요

```ipython
In [203]: df.groupby("A", group_keys=False).apply(lambda x: x)
Out[203]: 
       B         C         D
0    one -0.575247  1.346061
1    one  0.254161  1.511763
2    two -1.143704  1.627081
3  three  0.215897 -0.990582
4    two  1.193555 -0.441652
5    two -0.077118  1.211526
6    one -0.408530  0.268520
7  three -0.862495  0.024580
```

## Numba로 가속되는 루틴

[Numba](https://numba.pydata.org/)가 선택적 의존성으로 설치되어 있으면 `transform`과 `aggregate` 메서드는 `engine='numba'`와 `engine_kwargs` 인수를 지원합니다. 이 인수들의 일반적인 사용법과 성능 고려 사항은 [Numba로 성능 향상하기](enhancingperf.md#enhancingperf-numba)를 참고하세요.

각 그룹에 속한 데이터가 `values`로 전달되고 그룹 인덱스가 `index`로 전달되므로, 함수 시그니처는 **정확히** `values, index`로 시작해야 합니다.

경고

`engine='numba'`를 사용할 때는 내부적으로 “대체” 동작이 없습니다. 그룹 데이터와 그룹 인덱스는 JIT된 사용자 정의 함수에 NumPy 배열로 전달되며, 다른 실행 방법은 시도하지 않습니다.

## 기타 유용한 기능

### 숫자가 아닌 열 제외하기

지금까지 살펴본 예제 DataFrame을 다시 생각해 봅시다.

```ipython
In [204]: df
Out[204]: 
     A      B         C         D
0  foo    one -0.575247  1.346061
1  bar    one  0.254161  1.511763
2  foo    two -1.143704  1.627081
3  bar  three  0.215897 -0.990582
4  foo    two  1.193555 -0.441652
5  bar    two -0.077118  1.211526
6  foo    one -0.408530  0.268520
7  foo  three -0.862495  0.024580
```

`A` 열로 그룹화한 표준 편차를 계산하고 싶다고 합시다. 작은 문제가 하나 있는데, 열 `B`의 데이터는 숫자가 아니므로 관심이 없다는 것입니다. `numeric_only=True`를 지정하면 숫자가 아닌 열을 피할 수 있습니다.

```ipython
In [205]: df.groupby("A").std(numeric_only=True)
Out[205]: 
            C         D
A                      
bar  0.181231  1.366330
foo  0.912265  0.884785
```

`df.groupby('A').colname.std().`이 `df.groupby('A').std().colname`보다 효율적이라는 점에 유의하세요. 따라서 집계 함수의 결과가 한 열(여기서는 `colname`)에 대해서만 필요하면 집계 함수를 적용하기 *전에* 필터링할 수 있습니다.

```ipython
In [206]: from decimal import Decimal

In [207]: df_dec = pd.DataFrame(
   .....:     {
   .....:         "id": [1, 2, 1, 2],
   .....:         "int_column": [1, 2, 3, 4],
   .....:         "dec_column": [
   .....:             Decimal("0.50"),
   .....:             Decimal("0.15"),
   .....:             Decimal("0.25"),
   .....:             Decimal("0.40"),
   .....:         ],
   .....:     }
   .....: )
   .....: 

In [208]: df_dec.groupby(["id"])[["dec_column"]].sum()
Out[208]: 
   dec_column
id           
1        0.75
2        0.55
```

### 관측된(관측되지 않은) Categorical 값 처리하기

`Categorical` 그룹화 객체를 (단독으로 또는 여러 그룹화 객체의 일부로) 사용할 때, `observed` 키워드는 가능한 모든 그룹화 값의 데카르트 곱을 반환할지(`observed=False`) 관측된 그룹화 값만 반환할지(`observed=True`) 제어합니다.

모든 값 보여 주기:

```ipython
In [209]: pd.Series([1, 1, 1]).groupby(
   .....:     pd.Categorical(["a", "a", "a"], categories=["a", "b"]), observed=False
   .....: ).count()
   .....: 
Out[209]: 
a    3
b    0
dtype: int64
```

관측된 값만 보여 주기:

```ipython
In [210]: pd.Series([1, 1, 1]).groupby(
   .....:     pd.Categorical(["a", "a", "a"], categories=["a", "b"]), observed=True
   .....: ).count()
   .....: 
Out[210]: 
a    3
dtype: int64
```

그룹화 결과로 반환된 dtype에는 그룹화된 *모든* 범주가 *항상* 포함됩니다.

```ipython
In [211]: s = (
   .....:     pd.Series([1, 1, 1])
   .....:     .groupby(pd.Categorical(["a", "a", "a"], categories=["a", "b"]), observed=True)
   .....:     .count()
   .....: )
   .....: 

In [212]: s.index.dtype
Out[212]: CategoricalDtype(categories=['a', 'b'], ordered=False, categories_dtype=str)
```

### NA 그룹 처리

`NA`는 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)"), `NaN`, `NaT`, `None`을 포함한 모든 `NA` 값을 가리킵니다. 그룹화 키에 `NA` 값이 있으면 기본적으로 제외됩니다. 다시 말해 “`NA` 그룹”은 삭제됩니다. `dropna=False`를 지정하면 NA 그룹을 포함할 수 있습니다.

```ipython
In [213]: df = pd.DataFrame({"key": [1.0, 1.0, np.nan, 2.0, np.nan], "A": [1, 2, 3, 4, 5]})

In [214]: df
Out[214]: 
   key  A
0  1.0  1
1  1.0  2
2  NaN  3
3  2.0  4
4  NaN  5

In [215]: df.groupby("key", dropna=True).sum()
Out[215]: 
     A
key   
1.0  3
2.0  4

In [216]: df.groupby("key", dropna=False).sum()
Out[216]: 
     A
key   
1.0  3
2.0  4
NaN  8
```

### 순서 있는 요인으로 그룹화하기

pandas의 `Categorical` 클래스 인스턴스로 표현된 범주형 변수를 그룹 키로 사용할 수 있습니다. 이 경우 수준의 순서가 보존됩니다. `observed=False`이고 `sort=False`이면 관측되지 않은 범주는 결과의 끝에 순서대로 놓입니다.

```ipython
In [217]: days = pd.Categorical(
   .....:     values=["Wed", "Mon", "Thu", "Mon", "Wed", "Sat"],
   .....:     categories=["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
   .....: )
   .....: 

In [218]: data = pd.DataFrame(
   .....:    {
   .....:        "day": days,
   .....:        "workers": [3, 4, 1, 4, 2, 2],
   .....:    }
   .....: )
   .....: 

In [219]: data
Out[219]: 
   day  workers
0  Wed        3
1  Mon        4
2  Thu        1
3  Mon        4
4  Wed        2
5  Sat        2

In [220]: data.groupby("day", observed=False, sort=True).sum()
Out[220]: 
     workers
day         
Mon        8
Tue        0
Wed        5
Thu        1
Fri        0
Sat        2
Sun        0

In [221]: data.groupby("day", observed=False, sort=False).sum()
Out[221]: 
     workers
day         
Wed        5
Mon        8
Thu        1
Sat        2
Tue        0
Fri        0
Sun        0
```

### 그룹화 지정 객체로 그룹화하기

제대로 그룹화하려면 데이터를 조금 더 지정해야 할 수 있습니다. `pd.Grouper`를 사용하면 이러한 국소적인 제어를 할 수 있습니다.

```ipython
In [222]: import datetime

In [223]: df = pd.DataFrame(
   .....:     {
   .....:         "Branch": "A A A A A A A B".split(),
   .....:         "Buyer": "Carl Mark Carl Carl Joe Joe Joe Carl".split(),
   .....:         "Quantity": [1, 3, 5, 1, 8, 1, 9, 3],
   .....:         "Date": [
   .....:             datetime.datetime(2013, 1, 1, 13, 0),
   .....:             datetime.datetime(2013, 1, 1, 13, 5),
   .....:             datetime.datetime(2013, 10, 1, 20, 0),
   .....:             datetime.datetime(2013, 10, 2, 10, 0),
   .....:             datetime.datetime(2013, 10, 1, 20, 0),
   .....:             datetime.datetime(2013, 10, 2, 10, 0),
   .....:             datetime.datetime(2013, 12, 2, 12, 0),
   .....:             datetime.datetime(2013, 12, 2, 14, 0),
   .....:         ],
   .....:     }
   .....: )
   .....: 

In [224]: df
Out[224]: 
  Branch Buyer  Quantity                Date
0      A  Carl         1 2013-01-01 13:00:00
1      A  Mark         3 2013-01-01 13:05:00
2      A  Carl         5 2013-10-01 20:00:00
3      A  Carl         1 2013-10-02 10:00:00
4      A   Joe         8 2013-10-01 20:00:00
5      A   Joe         1 2013-10-02 10:00:00
6      A   Joe         9 2013-12-02 12:00:00
7      B  Carl         3 2013-12-02 14:00:00
```

특정 열을 원하는 빈도로 그룹화합니다. 이는 리샘플링과 같습니다.

```ipython
In [225]: df.groupby([pd.Grouper(freq="1ME", key="Date"), "Buyer"])[["Quantity"]].sum()
Out[225]: 
                  Quantity
Date       Buyer          
2013-01-31 Carl          1
           Mark          3
2013-10-31 Carl          6
           Joe           9
2013-12-31 Carl          3
           Joe           9
```

`freq`를 지정하면 `pd.Grouper`가 반환하는 객체는 `pandas.api.typing.TimeGrouper`의 인스턴스입니다. 이름이 같은 열과 인덱스가 있으면, 열로 그룹화하는 데는 `key`를, 인덱스로 그룹화하는 데는 `level`을 사용할 수 있습니다.

```ipython
In [226]: df = df.set_index("Date")

In [227]: df["Date"] = df.index + pd.offsets.MonthEnd(2)

In [228]: df.groupby([pd.Grouper(freq="6ME", key="Date"), "Buyer"])[["Quantity"]].sum()
Out[228]: 
                  Quantity
Date       Buyer          
2013-02-28 Carl          1
           Mark          3
2014-02-28 Carl          9
           Joe          18

In [229]: df.groupby([pd.Grouper(freq="6ME", level="Date"), "Buyer"])[["Quantity"]].sum()
Out[229]: 
                  Quantity
Date       Buyer          
2013-01-31 Carl          1
           Mark          3
2014-01-31 Carl          9
           Joe          18
```

### 각 그룹의 첫 번째 행들 가져오기

DataFrame이나 Series와 마찬가지로 groupby에 head와 tail을 호출할 수 있습니다.

```ipython
In [230]: df = pd.DataFrame([[1, 2], [1, 4], [5, 6]], columns=["A", "B"])

In [231]: df
Out[231]: 
   A  B
0  1  2
1  1  4
2  5  6

In [232]: g = df.groupby("A")

In [233]: g.head(1)
Out[233]: 
   A  B
0  1  2
2  5  6

In [234]: g.tail(1)
Out[234]: 
   A  B
1  1  4
2  5  6
```

이는 각 그룹의 처음 또는 마지막 n개 행을 보여 줍니다.

### 각 그룹의 n번째 행 가져오기

각 그룹에서 n번째 항목을 선택하려면 [`DataFrameGroupBy.nth()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.nth.html#pandas.api.typing.DataFrameGroupBy.nth "(pandasref에서)")나 [`SeriesGroupBy.nth()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.SeriesGroupBy.nth.html#pandas.api.typing.SeriesGroupBy.nth "(pandasref에서)")를 사용하세요. 인수로는 정수, 정수의 리스트, 슬라이스, 슬라이스의 리스트를 제공할 수 있습니다. 예제는 아래를 참고하세요. 그룹의 n번째 요소가 존재하지 않아도 오류가 발생하지 *않으며*, 대신 해당하는 행이 반환되지 않습니다.

일반적으로 이 연산은 필터링으로 동작합니다. 특정한 경우에는 그룹마다 행을 하나씩 반환하므로 축소이기도 합니다. 그러나 일반적으로 그룹마다 0개 또는 여러 개의 행을 반환할 수 있으므로 pandas는 모든 경우에 이를 필터링으로 취급합니다.

```ipython
In [235]: df = pd.DataFrame([[1, np.nan], [1, 4], [5, 6]], columns=["A", "B"])

In [236]: g = df.groupby("A")

In [237]: g.nth(0)
Out[237]: 
   A    B
0  1  NaN
2  5  6.0

In [238]: g.nth(-1)
Out[238]: 
   A    B
1  1  4.0
2  5  6.0

In [239]: g.nth(1)
Out[239]: 
   A    B
1  1  4.0
```

그룹의 n번째 요소가 존재하지 않으면 결과에 해당하는 행이 포함되지 않습니다. 특히 지정한 `n`이 모든 그룹보다 크면 결과는 빈 DataFrame입니다.

```ipython
In [240]: g.nth(5)
Out[240]: 
Empty DataFrame
Columns: [A, B]
Index: []
```

널이 아닌 n번째 항목을 선택하려면 `dropna` 키워드 인수를 사용하세요. DataFrame의 경우 dropna에 전달하는 것처럼 `'any'`나 `'all'`이어야 합니다.

```ipython
# nth(0) is the same as g.first()
In [241]: g.nth(0, dropna="any")
Out[241]: 
   A    B
1  1  4.0
2  5  6.0

In [242]: g.first()
Out[242]: 
     B
A     
1  4.0
5  6.0

# nth(-1) is the same as g.last()
In [243]: g.nth(-1, dropna="any")
Out[243]: 
   A    B
1  1  4.0
2  5  6.0

In [244]: g.last()
Out[244]: 
     B
A     
1  4.0
5  6.0

In [245]: g.B.nth(0, dropna="all")
Out[245]: 
1    4.0
2    6.0
Name: B, dtype: float64
```

여러 n번째 값을 정수의 리스트로 지정해 각 그룹에서 여러 행을 선택할 수도 있습니다.

```ipython
In [246]: business_dates = pd.date_range(start="4/1/2014", end="6/30/2014", freq="B")

In [247]: df = pd.DataFrame(1, index=business_dates, columns=["a", "b"])

# get the first, 4th, and last date index for each month
In [248]: df.groupby([df.index.year, df.index.month]).nth([0, 3, -1])
Out[248]: 
            a  b
2014-04-01  1  1
2014-04-04  1  1
2014-04-30  1  1
2014-05-01  1  1
2014-05-06  1  1
2014-05-30  1  1
2014-06-02  1  1
2014-06-05  1  1
2014-06-30  1  1
```

슬라이스나 슬라이스의 리스트를 사용할 수도 있습니다.

```ipython
In [249]: df.groupby([df.index.year, df.index.month]).nth(slice(1, None))
Out[249]: 
            a  b
2014-04-02  1  1
2014-04-03  1  1
2014-04-04  1  1
2014-04-07  1  1
2014-04-08  1  1
...        .. ..
2014-06-24  1  1
2014-06-25  1  1
2014-06-26  1  1
2014-06-27  1  1
2014-06-30  1  1

[62 rows x 2 columns]

In [250]: df.groupby([df.index.year, df.index.month]).nth([slice(1, None), slice(None, -1)])
Out[250]: 
            a  b
2014-04-01  1  1
2014-04-02  1  1
2014-04-03  1  1
2014-04-04  1  1
2014-04-07  1  1
...        .. ..
2014-06-24  1  1
2014-06-25  1  1
2014-06-26  1  1
2014-06-27  1  1
2014-06-30  1  1

[65 rows x 2 columns]
```

### 그룹 항목에 번호 매기기

그룹 안에서 각 행이 나타나는 순서를 보려면 `cumcount` 메서드를 사용하세요.

```ipython
In [251]: dfg = pd.DataFrame(list("aaabba"), columns=["A"])

In [252]: dfg
Out[252]: 
   A
0  a
1  a
2  a
3  b
4  b
5  a

In [253]: dfg.groupby("A").cumcount()
Out[253]: 
0    0
1    1
2    2
3    0
4    1
5    3
dtype: int64

In [254]: dfg.groupby("A").cumcount(ascending=False)
Out[254]: 
0    3
1    2
2    1
3    1
4    0
5    0
dtype: int64
```

### 그룹에 번호 매기기

(`cumcount`가 제공하는 그룹 안의 행 순서가 아니라) 그룹의 순서를 보려면 [`DataFrameGroupBy.ngroup()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ngroup.html#pandas.api.typing.DataFrameGroupBy.ngroup "(pandasref에서)")을 사용할 수 있습니다.

그룹에 부여된 번호는 그룹이 처음 관측된 순서가 아니라 groupby 객체를 순회할 때 그룹을 만나는 순서와 일치한다는 점에 유의하세요.

```ipython
In [255]: dfg = pd.DataFrame(list("aaabba"), columns=["A"])

In [256]: dfg
Out[256]: 
   A
0  a
1  a
2  a
3  b
4  b
5  a

In [257]: dfg.groupby("A").ngroup()
Out[257]: 
0    0
1    0
2    0
3    1
4    1
5    0
dtype: int64

In [258]: dfg.groupby("A").ngroup(ascending=False)
Out[258]: 
0    1
1    1
2    1
3    0
4    0
5    1
dtype: int64
```

### 플롯

groupby는 일부 플롯 메서드와도 동작합니다. 여기서는 그룹 “B”에서 열 1의 값이 평균적으로 3배 높다고 의심한다고 합시다.

```ipython
In [259]: np.random.seed(1234)

In [260]: df = pd.DataFrame(np.random.randn(50, 2))

In [261]: df["g"] = np.random.choice(["A", "B"], size=50)

In [262]: df.loc[df["g"] == "B", 1] += 3
```

상자 그림으로 이를 쉽게 시각화할 수 있습니다.

```ipython
In [263]: df.groupby("g").boxplot()
Out[263]: 
A         Axes(0.1,0.15;0.363636x0.75)
B    Axes(0.536364,0.15;0.363636x0.75)
dtype: object
```

![../../../../pandas/_images/groupby_boxplot.png.webp](../../../pandas/_images/groupby_boxplot.png.webp)

`boxplot`을 호출한 결과는 키가 그룹화 열 `g`의 값(“A”와 “B”)인 딕셔너리입니다. 결과 딕셔너리의 값은 `boxplot`의 `return_type` 키워드로 제어할 수 있습니다. 자세한 내용은 [시각화 문서](visualization.md#visualization-box)를 참고하세요.

경고

역사적인 이유로 `df.groupby("g").boxplot()`은 `df.boxplot(by="g")`와 같지 않습니다. 설명은 [여기](visualization.md#visualization-box-return)를 참고하세요.

### 함수 호출 파이프하기

`DataFrame`과 `Series`가 제공하는 기능과 비슷하게, `GroupBy` 객체를 받는 함수는 `pipe` 메서드를 사용해 서로 연결하여 더 깔끔하고 읽기 쉬운 구문으로 작성할 수 있습니다. `.pipe`에 관한 일반적인 내용은 [여기](basics.md#basics-pipe)를 참고하세요.

`.groupby`와 `.pipe`를 결합하는 것은 GroupBy 객체를 재사용해야 할 때 유용한 경우가 많습니다.

예를 들어 매장, 제품, 매출, 판매 수량 열이 있는 DataFrame이 있다고 합시다. 매장별, 제품별로 *가격*(즉 매출/수량)의 그룹별 계산을 하고 싶습니다. 여러 단계의 연산으로 할 수도 있지만, 파이프로 표현하면 코드가 더 읽기 쉬워집니다. 먼저 데이터를 설정합니다.

```ipython
In [264]: n = 1000

In [265]: df = pd.DataFrame(
   .....:     {
   .....:         "Store": np.random.choice(["Store_1", "Store_2"], n),
   .....:         "Product": np.random.choice(["Product_1", "Product_2"], n),
   .....:         "Revenue": (np.random.random(n) * 50 + 10).round(2),
   .....:         "Quantity": np.random.randint(1, 10, size=n),
   .....:     }
   .....: )
   .....: 

In [266]: df.head(2)
Out[266]: 
     Store    Product  Revenue  Quantity
0  Store_2  Product_1    26.12         1
1  Store_2  Product_1    28.86         1
```

이제 매장/제품별 가격을 구합니다.

```ipython
In [267]: (
   .....:     df.groupby(["Store", "Product"])
   .....:     .pipe(lambda grp: grp.Revenue.sum() / grp.Quantity.sum())
   .....:     .unstack()
   .....:     .round(2)
   .....: )
   .....: 
Out[267]: 
Product  Product_1  Product_2
Store                        
Store_1       6.82       7.05
Store_2       6.30       6.64
```

파이프는 그룹화된 객체를 임의의 함수에 전달하고 싶을 때도 표현력이 좋습니다. 예를 들면 다음과 같습니다.

```ipython
In [268]: def mean(groupby):
   .....:     return groupby.mean()
   .....: 

In [269]: df.groupby(["Store", "Product"]).pipe(mean)
Out[269]: 
                     Revenue  Quantity
Store   Product                       
Store_1 Product_1  34.622727  5.075758
        Product_2  35.482815  5.029630
Store_2 Product_1  32.972837  5.237589
        Product_2  34.684360  5.224000
```

여기서 `mean`은 GroupBy 객체를 받아 각 Store-Product 조합에 대해 Revenue 열과 Quantity 열의 평균을 각각 구합니다. `mean` 함수는 GroupBy 객체를 받는 어떤 함수든 될 수 있으며, `.pipe`는 지정한 함수에 GroupBy 객체를 매개변수로 전달합니다.

## 예제

### 여러 열의 인수분해

[`DataFrameGroupBy.ngroup()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.ngroup.html#pandas.api.typing.DataFrameGroupBy.ngroup "(pandasref에서)")을 사용하면 ([재구성 API](reshaping.md#reshaping-factorize)에서 더 자세히 설명한) [`factorize()`](https://pandas.pydata.org/docs/reference/api/pandas.factorize.html#pandas.factorize "(pandasref에서)")와 비슷한 방식으로 그룹에 관한 정보를 추출할 수 있으며, 이는 타입이 섞여 있고 출처가 다른 여러 열에 자연스럽게 적용됩니다. 그룹 행 사이의 관계가 내용보다 중요할 때 처리 과정에서 범주형과 비슷한 중간 단계로, 또는 정수 인코딩만 받는 알고리즘의 입력으로 유용할 수 있습니다. (완전한 범주형 데이터에 대한 pandas의 지원에 관한 자세한 내용은 [범주형 소개](categorical.md#categorical)와 [API 문서](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-categorical "(pandasref에서)")를 참고하세요.)

```ipython
In [270]: dfg = pd.DataFrame({"A": [1, 1, 2, 3, 2], "B": list("aaaba")})

In [271]: dfg
Out[271]: 
   A  B
0  1  a
1  1  a
2  2  a
3  3  b
4  2  a

In [272]: dfg.groupby(["A", "B"]).ngroup()
Out[272]: 
0    0
1    0
2    1
3    2
4    1
dtype: int64

In [273]: dfg.groupby(["A", [0, 0, 0, 1, 1]]).ngroup()
Out[273]: 
0    0
1    0
2    1
3    3
4    2
dtype: int64
```

### 데이터를 ‘리샘플링’하기 위해 인덱서로 GroupBy하기

리샘플링은 이미 존재하는 관측 데이터나 데이터를 생성하는 모델에서 새로운 가상의 표본(재표본)을 만듭니다. 이 새 표본은 기존 표본과 비슷합니다.

datetime과 비슷하지 않은 인덱스에서 리샘플링이 동작하게 하려면 다음 절차를 활용할 수 있습니다.

다음 예제에서 **df.index // 5**는 groupby 연산에서 무엇이 선택될지 결정하는 데 사용되는 정수 배열을 반환합니다.

참고

아래 예제는 표본을 더 적은 수로 통합해 다운샘플링하는 방법을 보여 줍니다. 여기서는 **df.index // 5**를 사용해 표본을 구간으로 집계합니다. **std()** 함수를 적용하면 많은 표본에 담긴 정보를 표준 편차라는 작은 값의 집합으로 집계하여 표본의 수를 줄입니다.

```ipython
In [274]: df = pd.DataFrame(np.random.randn(10, 2))

In [275]: df
Out[275]: 
          0         1
0 -0.793893  0.321153
1  0.342250  1.618906
2 -0.975807  1.918201
3 -0.810847 -1.405919
4 -1.977759  0.461659
5  0.730057 -1.316938
6 -0.751328  0.528290
7 -0.257759 -1.081009
8  0.505895 -1.701948
9 -1.006349  0.020208

In [276]: df.index // 5
Out[276]: Index([0, 0, 0, 0, 0, 1, 1, 1, 1, 1], dtype='int64')

In [277]: df.groupby(df.index // 5).std()
Out[277]: 
          0         1
0  0.823647  1.312912
1  0.760109  0.942941
```

### 이름을 전파하기 위해 Series 반환하기

DataFrame 열을 그룹화하고, 지표의 집합을 계산하고, 이름 있는 Series를 반환합니다. Series의 이름은 열 인덱스의 이름으로 사용됩니다. 이는 삽입된 열의 이름으로 열 인덱스 이름이 사용되는 스택 같은 재구성 연산과 함께 쓸 때 특히 유용합니다.

```ipython
In [278]: df = pd.DataFrame(
   .....:     {
   .....:         "a": [0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2],
   .....:         "b": [0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1],
   .....:         "c": [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
   .....:         "d": [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1],
   .....:     }
   .....: )
   .....: 

In [279]: def compute_metrics(x):
   .....:     result = {"b_sum": x["b"].sum(), "c_mean": x["c"].mean()}
   .....:     return pd.Series(result, name="metrics")
   .....: 

In [280]: result = df.groupby("a").apply(compute_metrics)

In [281]: result
Out[281]: 
metrics  b_sum  c_mean
a                     
0          2.0     0.5
1          2.0     0.5
2          2.0     0.5

In [282]: result.stack()
Out[282]: 
a  metrics
0  b_sum      2.0
   c_mean     0.5
1  b_sum      2.0
   c_mean     0.5
2  b_sum      2.0
   c_mean     0.5
dtype: float64
```
