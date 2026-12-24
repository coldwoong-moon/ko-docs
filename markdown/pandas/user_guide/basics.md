<!-- 원문: https://pandas.pydata.org/docs/user_guide/basics.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 핵심 기본 기능

여기서는 pandas 자료 구조에 공통된 많은 핵심 기능을 설명합니다. 먼저 [10분 만에 배우는 pandas](10min.md#min) 절에서 했던 것처럼 예제 객체를 몇 개 만들어 봅시다.

```ipython
In [1]: index = pd.date_range("1/1/2000", periods=8)

In [2]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [3]: df = pd.DataFrame(np.random.randn(8, 3), index=index, columns=["A", "B", "C"])
```

## Head와 tail

Series나 DataFrame 객체의 작은 표본을 보려면 [`head()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html#pandas.DataFrame.head "(pandasref에서)")와 [`tail()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html#pandas.DataFrame.tail "(pandasref에서)") 메서드를 사용합니다. 표시할 요소의 기본 개수는 다섯 개이지만 원하는 수를 전달할 수 있습니다.

```ipython
In [4]: long_series = pd.Series(np.random.randn(1000))

In [5]: long_series.head()
Out[5]: 
0   -1.157892
1   -1.344312
2    0.844885
3    1.075770
4   -0.109050
dtype: float64

In [6]: long_series.tail(3)
Out[6]: 
997   -0.289388
998   -1.020544
999    0.589993
dtype: float64
```

## 어트리뷰트와 내부 데이터

pandas 객체에는 메타데이터에 접근할 수 있는 여러 어트리뷰트가 있습니다.

- **shape**: ndarray와 일관되게 객체의 축 크기를 제공합니다
- **축 레이블**
    - **Series**: *index*(유일한 축)
    - **DataFrame**: *index*(행)와 *columns*

**이 어트리뷰트들에는 안전하게 할당할 수 있다는 점**에 유의하세요!

```ipython
In [7]: df[:2]
Out[7]: 
                   A         B         C
2000-01-01 -0.173215  0.119209 -1.044236
2000-01-02 -0.861849 -2.104569 -0.494929

In [8]: df.columns = [x.lower() for x in df.columns]

In [9]: df
Out[9]: 
                   a         b         c
2000-01-01 -0.173215  0.119209 -1.044236
2000-01-02 -0.861849 -2.104569 -0.494929
2000-01-03  1.071804  0.721555 -0.706771
2000-01-04 -1.039575  0.271860 -0.424972
2000-01-05  0.567020  0.276232 -1.087401
2000-01-06 -0.673690  0.113648 -1.478427
2000-01-07  0.524988  0.404705  0.577046
2000-01-08 -1.715002 -1.039268 -0.370647
```

pandas 객체([`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"), [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"))는 실제 데이터를 담고 실제 계산을 하는 배열의 컨테이너로 생각할 수 있습니다. 많은 타입에서 내부 배열은 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")입니다. 그러나 pandas와 서드 파티 라이브러리는 NumPy의 타입 시스템을 *확장*해 사용자 정의 배열 지원을 추가할 수 있습니다([dtypes](#basics-dtypes) 참고).

[`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 안의 실제 데이터를 얻으려면 `.array` 프로퍼티를 사용합니다.

```ipython
In [10]: s.array
Out[10]: 
<NumpyExtensionArray>
[ 0.4691122999071863, -0.2828633443286633, -1.5090585031735124,
 -1.1356323710171934,  1.2121120250208506]
Length: 5, dtype: float64

In [11]: s.index.array
Out[11]: 
<ArrowStringArray>
['a', 'b', 'c', 'd', 'e']
Length: 5, dtype: str
```

[`array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)")는 항상 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")입니다. [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")가 정확히 무엇이고 pandas가 왜 이를 사용하는지는 이 소개의 범위를 약간 벗어납니다. 자세한 내용은 [dtypes](#basics-dtypes)를 참고하세요.

NumPy 배열이 필요하다면 [`to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")나 `numpy.asarray()`를 사용하세요.

```ipython
In [12]: s.to_numpy()
Out[12]: array([ 0.4691, -0.2829, -1.5091, -1.1356,  1.2121])

In [13]: np.asarray(s)
Out[13]: array([ 0.4691, -0.2829, -1.5091, -1.1356,  1.2121])
```

Series나 Index가 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")로 뒷받침되면 [`to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")는 데이터를 복사하고 값을 강제 변환할 수 있습니다. 자세한 내용은 [dtypes](#basics-dtypes)를 참고하세요.

[`to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 사용하면 결과 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")의 `dtype`을 어느 정도 제어할 수 있습니다. 예를 들어 시간대가 있는 datetime을 생각해 봅시다. NumPy에는 시간대 정보가 있는 datetime을 나타내는 dtype이 없으므로, 유용할 수 있는 표현이 두 가지 있습니다.

1. 각각 올바른 `tz`를 가진 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") 객체를 담은 object dtype의 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)").
2. 값을 UTC로 변환하고 시간대를 버린 `datetime64[ns]` dtype의 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)").

`dtype=object`를 사용하면 시간대를 유지할 수 있습니다.

```ipython
In [14]: ser = pd.Series(pd.date_range("2000", periods=2, tz="CET"))

In [15]: ser.to_numpy(dtype=object)
Out[15]: 
array([Timestamp('2000-01-01 00:00:00+0100', tz='CET'),
       Timestamp('2000-01-02 00:00:00+0100', tz='CET')], dtype=object)
```

또는 `dtype='datetime64[ns]'`를 사용해 버릴 수도 있습니다.

```ipython
In [16]: ser.to_numpy(dtype="datetime64[ns]")
Out[16]: 
array(['1999-12-31T23:00:00.000000000', '2000-01-01T23:00:00.000000000'],
      dtype='datetime64[ns]')
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 안의 “원시 데이터”를 얻는 것은 조금 더 복잡할 수 있습니다. `DataFrame`의 모든 열이 하나의 데이터 타입이면 [`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")는 내부 데이터를 반환합니다.

```ipython
In [17]: df.to_numpy()
Out[17]: 
array([[-0.1732,  0.1192, -1.0442],
       [-0.8618, -2.1046, -0.4949],
       [ 1.0718,  0.7216, -0.7068],
       [-1.0396,  0.2719, -0.425 ],
       [ 0.567 ,  0.2762, -1.0874],
       [-0.6737,  0.1136, -1.4784],
       [ 0.525 ,  0.4047,  0.577 ],
       [-1.715 , -1.0393, -0.3706]])
```

DataFrame에 동종 타입의 데이터가 들어 있으면 ndarray를 실제로 제자리에서 수정할 수 있고, 변경 사항이 자료 구조에 반영됩니다. 이종 데이터(예: DataFrame의 일부 열의 dtype이 서로 다른 경우)에서는 그렇지 않습니다. values 어트리뷰트 자체에는 축 레이블과 달리 할당할 수 없습니다.

참고

이종 데이터를 다룰 때 결과 ndarray의 dtype은 관련된 모든 데이터를 수용할 수 있도록 선택됩니다. 예를 들어 문자열이 있으면 결과는 object dtype이 됩니다. 부동소수점과 정수만 있으면 결과 배열은 float dtype이 됩니다.

과거에 pandas는 Series나 DataFrame에서 데이터를 추출하는 데 [`Series.values`](https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html#pandas.Series.values "(pandasref에서)")나 [`DataFrame.values`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.values.html#pandas.DataFrame.values "(pandasref에서)")를 권장했습니다. 오래된 코드베이스와 온라인에서 여전히 이에 대한 언급을 볼 수 있습니다. 앞으로는 `.values`를 피하고 `.array`나 `.to_numpy()`를 사용하는 것을 권장합니다. `.values`에는 다음과 같은 단점이 있습니다.

1. Series가 [확장 타입](https://pandas.pydata.org/docs/development/extending.html#extending-extension-types "(pandasref에서)")을 담고 있을 때 [`Series.values`](https://pandas.pydata.org/docs/reference/api/pandas.Series.values.html#pandas.Series.values "(pandasref에서)")가 NumPy 배열을 반환하는지 확장 배열을 반환하는지 불분명합니다. [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)")는 항상 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")를 반환하며 데이터를 절대 복사하지 않습니다. [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")는 항상 NumPy 배열을 반환하며, 값의 복사/강제 변환 비용이 들 수 있습니다.
2. DataFrame에 여러 데이터 타입이 섞여 있을 때 [`DataFrame.values`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.values.html#pandas.DataFrame.values "(pandasref에서)")는 데이터를 복사하고 값을 공통 dtype으로 강제 변환할 수 있으며, 이는 비교적 비용이 큰 연산입니다. [`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")는 메서드이므로, 반환된 NumPy 배열이 DataFrame의 같은 데이터에 대한 뷰가 아닐 수 있다는 점을 더 분명히 합니다.

## 가속 연산

pandas는 `numexpr` 라이브러리와 `bottleneck` 라이브러리를 사용해 특정 종류의 이항 숫자 연산과 불리언 연산을 가속하는 기능을 지원합니다.

이 라이브러리들은 큰 데이터셋을 다룰 때 특히 유용하며 속도를 크게 높여 줍니다. `numexpr`은 스마트 청킹, 캐싱, 여러 코어를 사용합니다. `bottleneck`은 `nans`가 있는 배열을 다룰 때 특히 빠른 특수화된 cython 루틴의 모음입니다.

두 라이브러리를 모두 설치하는 것을 적극 권장합니다. 자세한 설치 정보는 [권장 의존성](../getting_started/install.md#install-recommended-dependencies) 절을 참고하세요.

둘 다 기본적으로 사용하도록 활성화되어 있으며, 다음 옵션을 설정해 제어할 수 있습니다.

```python
pd.set_option("compute.use_bottleneck", False)
pd.set_option("compute.use_numexpr", False)
```

## 유연한 이항 연산

pandas 자료 구조 사이의 이항 연산에는 두 가지 핵심 관심사가 있습니다.

- 고차원(예: DataFrame) 객체와 저차원(예: Series) 객체 사이의 브로드캐스팅 동작.
- 계산에서의 결측 데이터.

이 문제들은 동시에 처리할 수도 있지만, 각각 독립적으로 다루는 방법을 보여 드리겠습니다.

### 일치 / 브로드캐스팅 동작

DataFrame에는 이항 연산을 수행하는 [`add()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.add.html#pandas.DataFrame.add "(pandasref에서)"), [`sub()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sub.html#pandas.DataFrame.sub "(pandasref에서)"), [`mul()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mul.html#pandas.DataFrame.mul "(pandasref에서)"), [`div()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.div.html#pandas.DataFrame.div "(pandasref에서)") 메서드와 관련 함수 [`radd()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.radd.html#pandas.DataFrame.radd "(pandasref에서)"), [`rsub()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rsub.html#pandas.DataFrame.rsub "(pandasref에서)") 등이 있습니다. 브로드캐스팅 동작에서는 Series 입력이 주된 관심사입니다. 이 함수들에서는 **axis** 키워드로 *인덱스*나 *열* 중 어느 쪽에 맞출지 정할 수 있습니다.

```ipython
In [18]: df = pd.DataFrame(
   ....:     {
   ....:         "one": pd.Series(np.random.randn(3), index=["a", "b", "c"]),
   ....:         "two": pd.Series(np.random.randn(4), index=["a", "b", "c", "d"]),
   ....:         "three": pd.Series(np.random.randn(3), index=["b", "c", "d"]),
   ....:     }
   ....: )
   ....: 

In [19]: df
Out[19]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [20]: row = df.iloc[1]

In [21]: column = df["two"]

In [22]: df.sub(row, axis="columns")
Out[22]: 
        one       two     three
a  1.051928 -0.139606       NaN
b  0.000000  0.000000  0.000000
c  0.352192 -0.433754  1.277825
d       NaN -1.632779 -0.562782

In [23]: df.sub(row, axis=1)
Out[23]: 
        one       two     three
a  1.051928 -0.139606       NaN
b  0.000000  0.000000  0.000000
c  0.352192 -0.433754  1.277825
d       NaN -1.632779 -0.562782

In [24]: df.sub(column, axis="index")
Out[24]: 
        one  two     three
a -0.377535  0.0       NaN
b -1.569069  0.0 -1.962513
c -0.783123  0.0 -0.250933
d       NaN  0.0 -0.892516

In [25]: df.sub(column, axis=0)
Out[25]: 
        one  two     three
a -0.377535  0.0       NaN
b -1.569069  0.0 -1.962513
c -0.783123  0.0 -0.250933
d       NaN  0.0 -0.892516
```

또한 MultiIndex가 있는 DataFrame의 한 레벨을 Series와 정렬할 수도 있습니다.

```ipython
In [26]: dfmi = df.copy()

In [27]: dfmi.index = pd.MultiIndex.from_tuples(
   ....:     [(1, "a"), (1, "b"), (1, "c"), (2, "a")], names=["first", "second"]
   ....: )
   ....: 

In [28]: dfmi.sub(column, axis=0, level="second")
Out[28]: 
                   one       two     three
first second                              
1     a      -0.377535  0.000000       NaN
      b      -1.569069  0.000000 -1.962513
      c      -0.783123  0.000000 -0.250933
2     a            NaN -1.493173 -2.385688
```

일반 Python 리스트와 연산할 때 pandas는 이를 (행이 아니라) DataFrame의 **열**에 맞춰 정렬합니다. 행 방향으로 브로드캐스팅하려면 `df.add([1, 2, 3], axis=0)`처럼 명시적인 메서드에 `axis=0`을 전달하세요.

Series와 Index는 [`divmod()`](../../python/builtins/functions.md#divmod "(in Python v3.15)") 내장 함수도 지원합니다. 이 함수는 내림 나눗셈과 나머지 연산을 동시에 수행해 왼쪽 피연산자와 같은 타입의 2-튜플을 반환합니다. 예를 들면 다음과 같습니다.

```ipython
In [29]: s = pd.Series(np.arange(10))

In [30]: s
Out[30]: 
0    0
1    1
2    2
3    3
4    4
5    5
6    6
7    7
8    8
9    9
dtype: int64

In [31]: div, rem = divmod(s, 3)

In [32]: div
Out[32]: 
0    0
1    0
2    0
3    1
4    1
5    1
6    2
7    2
8    2
9    3
dtype: int64

In [33]: rem
Out[33]: 
0    0
1    1
2    2
3    0
4    1
5    2
6    0
7    1
8    2
9    0
dtype: int64

In [34]: idx = pd.Index(np.arange(10))

In [35]: idx
Out[35]: Index([0, 1, 2, 3, 4, 5, 6, 7, 8, 9], dtype='int64')

In [36]: div, rem = divmod(idx, 3)

In [37]: div
Out[37]: Index([0, 0, 0, 1, 1, 1, 2, 2, 2, 3], dtype='int64')

In [38]: rem
Out[38]: Index([0, 1, 2, 0, 1, 2, 0, 1, 2, 0], dtype='int64')
```

요소별 [`divmod()`](../../python/builtins/functions.md#divmod "(in Python v3.15)")도 할 수 있습니다.

```ipython
In [39]: div, rem = divmod(s, [2, 2, 3, 3, 4, 4, 5, 5, 6, 6])

In [40]: div
Out[40]: 
0    0
1    0
2    0
3    1
4    1
5    1
6    1
7    1
8    1
9    1
dtype: int64

In [41]: rem
Out[41]: 
0    0
1    1
2    2
3    0
4    0
5    1
6    1
7    2
8    2
9    3
dtype: int64
```

### 결측 데이터 / 채움 값을 사용한 연산

Series와 DataFrame에서 산술 함수에는 *fill_value*, 즉 한 위치의 값 중 최대 하나가 결측일 때 대신 사용할 값을 입력하는 옵션이 있습니다. 예를 들어 두 DataFrame 객체를 더할 때, 두 DataFrame 모두에 값이 없어서 결과가 NaN이 되는 경우를 제외하고 NaN을 0으로 취급하고 싶을 수 있습니다(원한다면 나중에 `fillna`로 NaN을 다른 값으로 바꿀 수 있습니다).

```ipython
In [42]: df2 = df.copy()

In [43]: df2.loc["a", "three"] = 1.0

In [44]: df
Out[44]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [45]: df2
Out[45]: 
        one       two     three
a  1.394981  1.772517  1.000000
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [46]: df + df2
Out[46]: 
        one       two     three
a  2.789963  3.545034       NaN
b  0.686107  3.824246 -0.100780
c  1.390491  2.956737  2.454870
d       NaN  0.558688 -1.226343

In [47]: df.add(df2, fill_value=0)
Out[47]: 
        one       two     three
a  2.789963  3.545034  1.000000
b  0.686107  3.824246 -0.100780
c  1.390491  2.956737  2.454870
d       NaN  0.558688 -1.226343
```

### 유연한 비교

Series와 DataFrame에는 위에서 설명한 이항 산술 연산과 비슷하게 동작하는 이항 비교 메서드 `eq`, `ne`, `lt`, `gt`, `le`, `ge`가 있습니다.

```ipython
In [48]: df.gt(df2)
Out[48]: 
     one    two  three
a  False  False  False
b  False  False  False
c  False  False  False
d  False  False  False

In [49]: df2.ne(df)
Out[49]: 
     one    two  three
a  False  False   True
b  False  False  False
c  False  False  False
d   True  False  False
```

이 연산들은 왼쪽 입력과 같은 타입이면서 dtype이 `bool`인 pandas 객체를 만듭니다. 이러한 `boolean` 객체는 인덱싱 연산에 사용할 수 있습니다. [불리언 인덱싱](indexing.md#indexing-boolean) 절을 참고하세요.

### 불리언 축소

[`empty`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.empty.html#pandas.DataFrame.empty "(pandasref에서)"), [`any()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.any.html#pandas.DataFrame.any "(pandasref에서)"), [`all()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.all.html#pandas.DataFrame.all "(pandasref에서)") 축소 연산을 적용할 수 있습니다.

```ipython
In [50]: (df > 0).all()
Out[50]: 
one      False
two       True
three    False
dtype: bool

In [51]: (df > 0).any()
Out[51]: 
one      True
two      True
three    True
dtype: bool
```

최종적으로 하나의 불리언 값으로 축소할 수 있습니다.

```ipython
In [52]: (df > 0).any().any()
Out[52]: np.True_
```

[`empty`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.empty.html#pandas.DataFrame.empty "(pandasref에서)") 프로퍼티로 pandas 객체가 비어 있는지 검사할 수 있습니다.

```ipython
In [53]: df.empty
Out[53]: False

In [54]: pd.DataFrame(columns=list("ABC")).empty
Out[54]: True
```

경고

pandas 객체의 참/거짓을 단정하면 오류가 발생합니다. 비어 있는지를 검사하는 것인지 값을 검사하는 것인지 모호하기 때문입니다.

```ipython
In [55]: if df:
   ....:     print(True)
   ....: 
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[55], line 1
----> 1 if df:
      2     print(True)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1445, in NDFrame.__bool__(self)
   1443     @final
   1444     def __bool__(self) -> NoReturn:
-> 1445         raise ValueError(
   1446             f"The truth value of a {type(self).__name__} is ambiguous. "
   1447             "Use a.empty, a.item(), a.any() or a.all()."
   1448         )

ValueError: The truth value of a DataFrame is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

```ipython
In [56]: df and df2
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[56], line 1
----> 1 df and df2

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1445, in NDFrame.__bool__(self)
   1443     @final
   1444     def __bool__(self) -> NoReturn:
-> 1445         raise ValueError(
   1446             f"The truth value of a {type(self).__name__} is ambiguous. "
   1447             "Use a.empty, a.item(), a.any() or a.all()."
   1448         )

ValueError: The truth value of a DataFrame is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

더 자세한 논의는 [주의할 점](gotchas.md#gotchas-truth)을 참고하세요.

### 객체가 동등한지 비교하기

같은 결과를 계산하는 방법이 둘 이상인 경우가 자주 있습니다. 간단한 예로 `df + df`와 `df * 2`를 생각해 봅시다. 위에서 본 도구로 이 두 계산이 같은 결과를 내는지 검사하려면 `(df + df == df * 2).all()`을 사용하면 된다고 생각할 수 있습니다. 하지만 실제로 이 표현식은 False입니다.

```ipython
In [57]: df + df == df * 2
Out[57]: 
     one   two  three
a   True  True  False
b   True  True   True
c   True  True   True
d  False  True   True

In [58]: (df + df == df * 2).all()
Out[58]: 
one      False
two       True
three    False
dtype: bool
```

불리언 DataFrame `df + df == df * 2`에 False 값이 일부 들어 있음에 주목하세요! NaN은 서로 같다고 비교되지 않기 때문입니다.

```ipython
In [59]: np.nan == np.nan
Out[59]: False
```

그래서 (Series와 DataFrame 같은) NDFrame에는 동등성을 검사하는 [`equals()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.equals.html#pandas.DataFrame.equals "(pandasref에서)") 메서드가 있으며, 대응하는 위치의 NaN은 같은 것으로 취급합니다.

```ipython
In [60]: (df + df).equals(df * 2)
Out[60]: True
```

동등성이 True가 되려면 Series나 DataFrame의 인덱스가 같은 순서여야 한다는 점에 유의하세요.

```ipython
In [61]: df1 = pd.DataFrame({"col": ["foo", 0, np.nan]})

In [62]: df2 = pd.DataFrame({"col": [np.nan, 0, "foo"]}, index=[2, 1, 0])

In [63]: df1.equals(df2)
Out[63]: False

In [64]: df1.equals(df2.sort_index())
Out[64]: True
```

### 배열과 비슷한 객체 비교하기

pandas 자료 구조를 스칼라 값과 비교할 때 요소별 비교를 편리하게 수행할 수 있습니다.

```ipython
In [65]: pd.Series(["foo", "bar", "baz"]) == "foo"
Out[65]: 
0     True
1    False
2    False
dtype: bool

In [66]: pd.Index(["foo", "bar", "baz"]) == "foo"
Out[66]: array([ True, False, False])
```

pandas는 길이가 같은 여러 배열 유사 객체 사이의 요소별 비교도 처리합니다.

```ipython
In [67]: pd.Series(["foo", "bar", "baz"]) == pd.Index(["foo", "bar", "qux"])
Out[67]: 
0     True
1     True
2    False
dtype: bool

In [68]: pd.Series(["foo", "bar", "baz"]) == np.array(["foo", "bar", "qux"])
Out[68]: 
0     True
1     True
2    False
dtype: bool
```

길이가 다른 `Index`나 `Series` 객체를 비교하려고 하면 ValueError가 발생합니다.

```ipython
In [69]: pd.Series(['foo', 'bar', 'baz']) == pd.Series(['foo', 'bar'])
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[69], line 1
----> 1 pd.Series(['foo', 'bar', 'baz']) == pd.Series(['foo', 'bar'])

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/ops/common.py:140, in _unpack_zerodim_and_defer.<locals>.new_method(self, other)
    137     other = sanitize_array(other, None)
    138     other = ensure_wrapped_if_datetimelike(other)
--> 140 return method(self, other)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arraylike.py:45, in OpsMixin.__eq__(self, other)
     43 @unpack_zerodim_and_defer("__eq__")
     44 def __eq__(self, other) -> Self:  # type: ignore[override]
---> 45     return self._cmp_method(other, operator.eq)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:7365, in Series._cmp_method(self, other, op)
   7361     def _cmp_method(self, other, op) -> Series:
   7362         res_name = ops.get_op_result_name(self, other)
   7363 
   7364         if isinstance(other, Series) and not self._indexed_same(other):
-> 7365             raise ValueError("Can only compare identically-labeled Series objects")
   7366 
   7367         lvalues = self._values
   7368         if not isinstance(lvalues, ExtensionArray) and lvalues.dtype != object:

ValueError: Can only compare identically-labeled Series objects

In [70]: pd.Series(['foo', 'bar', 'baz']) == pd.Series(['foo'])
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[70], line 1
----> 1 pd.Series(['foo', 'bar', 'baz']) == pd.Series(['foo'])

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/ops/common.py:140, in _unpack_zerodim_and_defer.<locals>.new_method(self, other)
    137     other = sanitize_array(other, None)
    138     other = ensure_wrapped_if_datetimelike(other)
--> 140 return method(self, other)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/arraylike.py:45, in OpsMixin.__eq__(self, other)
     43 @unpack_zerodim_and_defer("__eq__")
     44 def __eq__(self, other) -> Self:  # type: ignore[override]
---> 45     return self._cmp_method(other, operator.eq)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:7365, in Series._cmp_method(self, other, op)
   7361     def _cmp_method(self, other, op) -> Series:
   7362         res_name = ops.get_op_result_name(self, other)
   7363 
   7364         if isinstance(other, Series) and not self._indexed_same(other):
-> 7365             raise ValueError("Can only compare identically-labeled Series objects")
   7366 
   7367         lvalues = self._values
   7368         if not isinstance(lvalues, ExtensionArray) and lvalues.dtype != object:

ValueError: Can only compare identically-labeled Series objects
```

### 겹치는 데이터셋 결합하기

가끔 생기는 문제는 한쪽의 값이 다른 쪽보다 선호되는 비슷한 두 데이터셋을 결합하는 것입니다. 예를 들어 특정 경제 지표를 나타내는 두 데이터 시리즈 중 하나가 “품질이 더 높다”고 여겨지는 경우입니다. 그러나 품질이 낮은 시리즈가 더 먼 과거까지 이어지거나 데이터가 더 완전할 수 있습니다. 따라서 한 DataFrame의 결측값을 다른 DataFrame의 레이블이 같은 값으로 조건부로 채우는 방식으로 두 DataFrame 객체를 결합하고 싶을 수 있습니다. 이 연산을 구현하는 함수가 [`combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)")이며, 다음과 같이 사용합니다.

```ipython
In [71]: df1 = pd.DataFrame(
   ....:     {"A": [1.0, np.nan, 3.0, 5.0, np.nan], "B": [np.nan, 2.0, 3.0, np.nan, 6.0]}
   ....: )
   ....: 

In [72]: df2 = pd.DataFrame(
   ....:     {
   ....:         "A": [5.0, 2.0, 4.0, np.nan, 3.0, 7.0],
   ....:         "B": [np.nan, np.nan, 3.0, 4.0, 6.0, 8.0],
   ....:     }
   ....: )
   ....: 

In [73]: df1
Out[73]: 
     A    B
0  1.0  NaN
1  NaN  2.0
2  3.0  3.0
3  5.0  NaN
4  NaN  6.0

In [74]: df2
Out[74]: 
     A    B
0  5.0  NaN
1  2.0  NaN
2  4.0  3.0
3  NaN  4.0
4  3.0  6.0
5  7.0  8.0

In [75]: df1.combine_first(df2)
Out[75]: 
     A    B
0  1.0  NaN
1  2.0  2.0
2  3.0  3.0
3  5.0  4.0
4  3.0  6.0
5  7.0  8.0
```

### 일반적인 DataFrame 결합

위의 [`combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)") 메서드는 더 일반적인 [`DataFrame.combine()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine.html#pandas.DataFrame.combine "(pandasref에서)")을 호출합니다. 이 메서드는 다른 DataFrame과 결합 함수를 받아 입력 DataFrame을 정렬한 다음, 결합 함수에 Series 쌍(즉 이름이 같은 열)을 전달합니다.

예를 들어 위와 같이 [`combine_first()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.combine_first.html#pandas.DataFrame.combine_first "(pandasref에서)")를 재현하려면 다음과 같이 합니다.

```ipython
In [76]: def combiner(x, y):
   ....:     return np.where(pd.isna(x), y, x)
   ....: 

In [77]: df1.combine(df2, combiner)
Out[77]: 
     A    B
0  1.0  NaN
1  2.0  2.0
2  3.0  3.0
3  5.0  4.0
4  3.0  6.0
5  7.0  8.0
```

## 기술 통계

[Series](https://pandas.pydata.org/docs/reference/series.html#api-series-stats "(pandasref에서)")와 [DataFrame](https://pandas.pydata.org/docs/reference/frame.html#api-dataframe-stats "(pandasref에서)")에는 기술 통계와 기타 관련 연산을 계산하는 메서드가 많이 있습니다. 대부분은 [`sum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sum.html#pandas.DataFrame.sum "(pandasref에서)"), [`mean()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.mean.html#pandas.DataFrame.mean "(pandasref에서)"), [`quantile()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.quantile.html#pandas.DataFrame.quantile "(pandasref에서)") 같은 집계(따라서 더 낮은 차원의 결과를 만듦)이지만, [`cumsum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumsum.html#pandas.DataFrame.cumsum "(pandasref에서)")과 [`cumprod()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumprod.html#pandas.DataFrame.cumprod "(pandasref에서)") 같은 일부는 크기가 같은 객체를 만듭니다. 일반적으로 이 메서드들은 *ndarray.{sum, std, …}*처럼 **axis** 인수를 받지만, 축을 이름이나 정수로 지정할 수 있습니다.

- **Series**: axis 인수가 필요 없음
- **DataFrame**: “index”(axis=0, 기본값), “columns”(axis=1)

예를 들면 다음과 같습니다.

```ipython
In [78]: df
Out[78]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [79]: df.mean(axis=0)
Out[79]: 
one      0.811094
two      1.360588
three    0.187958
dtype: float64

In [80]: df.mean(axis=1)
Out[80]: 
a    1.583749
b    0.734929
c    1.133683
d   -0.166914
dtype: float64
```

이러한 모든 메서드에는 결측 데이터를 제외할지 나타내는 `skipna` 옵션이 있습니다(기본값은 `True`).

```ipython
In [81]: df.sum(axis=0, skipna=False)
Out[81]: 
one           NaN
two      5.442353
three         NaN
dtype: float64

In [82]: df.sum(axis=1, skipna=True)
Out[82]: 
a    3.167498
b    2.204786
c    3.401050
d   -0.333828
dtype: float64
```

브로드캐스팅 / 산술 동작과 결합하면 표준화(데이터를 평균 0, 표준편차 1로 만들기) 같은 다양한 통계 절차를 매우 간결하게 나타낼 수 있습니다.

```ipython
In [83]: ts_stand = (df - df.mean()) / df.std()

In [84]: ts_stand.std()
Out[84]: 
one      1.0
two      1.0
three    1.0
dtype: float64

In [85]: xs_stand = df.sub(df.mean(axis=1), axis=0).div(df.std(axis=1), axis=0)

In [86]: xs_stand.std(axis=1)
Out[86]: 
a    1.0
b    1.0
c    1.0
d    1.0
dtype: float64
```

[`cumsum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumsum.html#pandas.DataFrame.cumsum "(pandasref에서)")과 [`cumprod()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumprod.html#pandas.DataFrame.cumprod "(pandasref에서)") 같은 메서드는 `NaN` 값의 위치를 유지한다는 점에 유의하세요. 이는 `NaN` 동작이 `min_periods` 매개변수에 의해서도 결정되는 [`expanding()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.expanding.html#pandas.DataFrame.expanding "(pandasref에서)")이나 [`rolling()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rolling.html#pandas.DataFrame.rolling "(pandasref에서)")과는 다소 다릅니다.

```ipython
In [87]: df.cumsum()
Out[87]: 
        one       two     three
a  1.394981  1.772517       NaN
b  1.738035  3.684640 -0.050390
c  2.433281  5.163008  1.177045
d       NaN  5.442353  0.563873
```

일반적인 함수를 빠르게 참조할 수 있도록 요약한 표입니다. 각 함수는 선택적으로 `level` 매개변수도 받으며, 이는 객체에 [계층적 인덱스](advanced.md#advanced-hierarchical)가 있을 때만 적용됩니다.

| 함수 | 설명 |
| --- | --- |
| `count` | NA가 아닌 관측의 수 |
| `sum` | 값의 합 |
| `mean` | 값의 평균 |
| `median` | 값의 산술 중앙값 |
| `min` | 최솟값 |
| `max` | 최댓값 |
| `mode` | 최빈값 |
| `abs` | 절댓값 |
| `prod` | 값의 곱 |
| `std` | 베셀 보정 표본 표준편차 |
| `var` | 불편 분산 |
| `sem` | 평균의 표준 오차 |
| `skew` | 표본 왜도(3차 모멘트) |
| `kurt` | 표본 첨도(4차 모멘트) |
| `quantile` | 표본 분위수(% 위치의 값) |
| `cumsum` | 누적 합 |
| `cumprod` | 누적 곱 |
| `cummax` | 누적 최댓값 |
| `cummin` | 누적 최솟값 |

우연히도 `mean`, `std`, `sum` 같은 일부 NumPy 메서드는 Series 입력에 대해 기본적으로 NA를 제외합니다.

```ipython
In [88]: np.mean(df["one"])
Out[88]: np.float64(0.8110935116651192)

In [89]: np.mean(df["one"].to_numpy())
Out[89]: np.float64(nan)
```

[`Series.nunique()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nunique.html#pandas.Series.nunique "(pandasref에서)")는 Series에서 NA가 아닌 고유 값의 수를 반환합니다.

```ipython
In [90]: series = pd.Series(np.random.randn(500))

In [91]: series[20:500] = np.nan

In [92]: series[10:20] = 5

In [93]: series.nunique()
Out[93]: 11
```

### 데이터 요약: describe

Series나 DataFrame의 열에 대해 다양한 요약 통계를 (물론 NA를 제외하고) 계산하는 편리한 [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)") 함수가 있습니다.

```ipython
In [94]: series = pd.Series(np.random.randn(1000))

In [95]: series[::2] = np.nan

In [96]: series.describe()
Out[96]: 
count    500.000000
mean      -0.021292
std        1.015906
min       -2.683763
25%       -0.699070
50%       -0.069718
75%        0.714483
max        3.160915
dtype: float64

In [97]: frame = pd.DataFrame(np.random.randn(1000, 5), columns=["a", "b", "c", "d", "e"])

In [98]: frame.iloc[::2] = np.nan

In [99]: frame.describe()
Out[99]: 
                a           b           c           d           e
count  500.000000  500.000000  500.000000  500.000000  500.000000
mean     0.033387    0.030045   -0.043719   -0.051686    0.005979
std      1.017152    0.978743    1.025270    1.015988    1.006695
min     -3.000951   -2.637901   -3.303099   -3.159200   -3.188821
25%     -0.647623   -0.576449   -0.712369   -0.691338   -0.691115
50%      0.047578   -0.021499   -0.023888   -0.032652   -0.025363
75%      0.729907    0.775880    0.618896    0.670047    0.649748
max      2.740139    2.752332    3.004229    2.728702    3.240991
```

출력에 포함할 특정 백분위수를 선택할 수 있습니다.

```ipython
In [100]: series.describe(percentiles=[0.05, 0.25, 0.75, 0.95])
Out[100]: 
count    500.000000
mean      -0.021292
std        1.015906
min       -2.683763
5%        -1.645423
25%       -0.699070
75%        0.714483
95%        1.711409
max        3.160915
dtype: float64
```

기본적으로 중앙값은 항상 포함됩니다.

숫자가 아닌 Series 객체에 대해 [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.describe.html#pandas.Series.describe "(pandasref에서)")는 고유 값의 수와 가장 자주 나타나는 값의 간단한 요약을 제공합니다.

```ipython
In [101]: s = pd.Series(["a", "a", "b", "b", "a", "a", np.nan, "c", "d", "a"])

In [102]: s.describe()
Out[102]: 
count     9
unique    4
top       a
freq      5
dtype: object
```

타입이 섞인 DataFrame 객체에서 [`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)")는 숫자 열만 요약에 포함하고, 숫자 열이 없으면 범주형 열만 포함한다는 점에 유의하세요.

```ipython
In [103]: frame = pd.DataFrame({"a": ["Yes", "Yes", "No", "No"], "b": range(4)})

In [104]: frame.describe()
Out[104]: 
              b
count  4.000000
mean   1.500000
std    1.290994
min    0.000000
25%    0.750000
50%    1.500000
75%    2.250000
max    3.000000
```

이 동작은 `include`/`exclude` 인수로 타입 리스트를 제공해 제어할 수 있습니다. 특수 값 `all`도 사용할 수 있습니다.

```ipython
In [105]: frame.describe(include=["str"])
Out[105]: 
          a
count     4
unique    2
top     Yes
freq      2

In [106]: frame.describe(include=["number"])
Out[106]: 
              b
count  4.000000
mean   1.500000
std    1.290994
min    0.000000
25%    0.750000
50%    1.500000
75%    2.250000
max    3.000000

In [107]: frame.describe(include="all")
Out[107]: 
          a         b
count     4  4.000000
unique    2       NaN
top     Yes       NaN
freq      2       NaN
mean    NaN  1.500000
std     NaN  1.290994
min     NaN  0.000000
25%     NaN  0.750000
50%     NaN  1.500000
75%     NaN  2.250000
max     NaN  3.000000
```

이 기능은 [select_dtypes](#basics-selectdtypes)에 의존합니다. 허용되는 입력에 관한 자세한 내용은 그곳을 참고하세요.

### 최솟값/최댓값의 인덱스

Series와 DataFrame의 [`idxmin()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.idxmin.html#pandas.DataFrame.idxmin "(pandasref에서)")과 [`idxmax()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.idxmax.html#pandas.DataFrame.idxmax "(pandasref에서)") 함수는 최솟값과 최댓값에 해당하는 인덱스 레이블을 계산합니다.

```ipython
In [108]: s1 = pd.Series(np.random.randn(5))

In [109]: s1
Out[109]: 
0    1.118076
1   -0.352051
2   -1.242883
3   -1.277155
4   -0.641184
dtype: float64

In [110]: s1.idxmin(), s1.idxmax()
Out[110]: (3, 0)

In [111]: df1 = pd.DataFrame(np.random.randn(5, 3), columns=["A", "B", "C"])

In [112]: df1
Out[112]: 
          A         B         C
0 -0.327863 -0.946180 -0.137570
1 -0.186235 -0.257213 -0.486567
2 -0.507027 -0.871259 -0.111110
3  2.000339 -2.430505  0.089759
4 -0.321434 -0.033695  0.096271

In [113]: df1.idxmin(axis=0)
Out[113]: 
A    2
B    3
C    1
dtype: int64

In [114]: df1.idxmax(axis=1)
Out[114]: 
0    C
1    A
2    C
3    A
4    C
dtype: str
```

최솟값이나 최댓값과 일치하는 행(또는 열)이 여러 개이면 [`idxmin()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.idxmin.html#pandas.DataFrame.idxmin "(pandasref에서)")과 [`idxmax()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.idxmax.html#pandas.DataFrame.idxmax "(pandasref에서)")는 처음 일치하는 인덱스를 반환합니다.

```ipython
In [115]: df3 = pd.DataFrame([2, 1, 1, 3, np.nan], columns=["A"], index=list("edcba"))

In [116]: df3
Out[116]: 
     A
e  2.0
d  1.0
c  1.0
b  3.0
a  NaN

In [117]: df3["A"].idxmin()
Out[117]: 'd'
```

참고

`idxmin`과 `idxmax`는 NumPy에서 `argmin`과 `argmax`라고 합니다.

### 값의 개수(히스토그램) / 최빈값

Series의 [`value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.value_counts.html#pandas.Series.value_counts "(pandasref에서)") 메서드는 1차원 값 배열의 히스토그램을 계산합니다. 일반 배열에 대한 함수로도 사용할 수 있습니다.

```ipython
In [118]: data = np.random.randint(0, 7, size=50)

In [119]: data
Out[119]: 
array([6, 6, 2, 3, 5, 3, 2, 5, 4, 5, 4, 3, 4, 5, 0, 2, 0, 4, 2, 0, 3, 2,
       2, 5, 6, 5, 3, 4, 6, 4, 3, 5, 6, 4, 3, 6, 2, 6, 6, 2, 3, 4, 2, 1,
       6, 2, 6, 1, 5, 4])

In [120]: s = pd.Series(data)

In [121]: s.value_counts()
Out[121]: 
6    10
2    10
4     9
3     8
5     8
0     3
1     2
Name: count, dtype: int64
```

[`value_counts()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.value_counts.html#pandas.DataFrame.value_counts "(pandasref에서)") 메서드는 여러 열에 걸친 조합의 개수를 세는 데 사용할 수 있습니다. 기본적으로 모든 열을 사용하지만 `subset` 인수로 일부를 선택할 수 있습니다.

```ipython
In [122]: data = {"a": [1, 2, 3, 4], "b": ["x", "x", "y", "y"]}

In [123]: frame = pd.DataFrame(data)

In [124]: frame.value_counts()
Out[124]: 
a  b
1  x    1
2  x    1
3  y    1
4  y    1
Name: count, dtype: int64
```

마찬가지로 Series나 DataFrame의 값 중 가장 자주 나타나는 값, 즉 최빈값을 구할 수 있습니다.

```ipython
In [125]: s5 = pd.Series([1, 1, 3, 3, 3, 5, 5, 7, 7, 7])

In [126]: s5.mode()
Out[126]: 
0    3
1    7
dtype: int64

In [127]: df5 = pd.DataFrame(
   .....:     {
   .....:         "A": np.random.randint(0, 7, size=50),
   .....:         "B": np.random.randint(-10, 15, size=50),
   .....:     }
   .....: )
   .....: 

In [128]: df5.mode()
Out[128]: 
     A   B
0  1.0  -9
1  NaN  10
2  NaN  13
```

### 이산화와 분위수 나누기

연속 값은 [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")(값을 기준으로 한 구간)과 [`qcut()`](https://pandas.pydata.org/docs/reference/api/pandas.qcut.html#pandas.qcut "(pandasref에서)")(표본 분위수를 기준으로 한 구간) 함수로 이산화할 수 있습니다.

```ipython
In [129]: arr = np.random.randn(20)

In [130]: factor = pd.cut(arr, 4)

In [131]: factor
Out[131]: 
[(-0.251, 0.464], (-0.968, -0.251], (0.464, 1.179], (-0.251, 0.464],
 (-0.968, -0.251], ..., (-0.251, 0.464], (-0.968, -0.251], (-0.968, -0.251],
 (-0.968, -0.251], (-0.968, -0.251]]
Length: 20
Categories (4, interval[float64, right]): [(-0.968, -0.251] < (-0.251, 0.464] <
                                           (0.464, 1.179] < (1.179, 1.893]]

In [132]: factor = pd.cut(arr, [-5, -1, 0, 1, 5])

In [133]: factor
Out[133]: 
[(0, 1], (-1, 0], (0, 1], (0, 1], (-1, 0], ..., (-1, 0], (-1, 0], (-1, 0],
 (-1, 0], (-1, 0]]
Length: 20
Categories (4, interval[int64, right]): [(-5, -1] < (-1, 0] < (0, 1] < (1, 5]]
```

[`qcut()`](https://pandas.pydata.org/docs/reference/api/pandas.qcut.html#pandas.qcut "(pandasref에서)")은 표본 분위수를 계산합니다. 예를 들어 정규 분포 데이터를 다음과 같이 크기가 같은 사분위로 나눌 수 있습니다.

```ipython
In [134]: arr = np.random.randn(30)

In [135]: factor = pd.qcut(arr, [0, 0.25, 0.5, 0.75, 1])

In [136]: factor
Out[136]: 
[(0.569, 1.184], (-2.278, -0.301], (-2.278, -0.301], (0.569, 1.184],
 (0.569, 1.184], ..., (-0.301, 0.569], (1.184, 2.346], (1.184, 2.346],
 (-0.301, 0.569], (-2.278, -0.301]]
Length: 30
Categories (4, interval[float64, right]): [(-2.278, -0.301] < (-0.301, 0.569] <
                                           (0.569, 1.184] < (1.184, 2.346]]
```

구간을 정의하는 데 무한대 값을 전달할 수도 있습니다.

```ipython
In [137]: arr = np.random.randn(20)

In [138]: factor = pd.cut(arr, [-np.inf, 0, np.inf])

In [139]: factor
Out[139]: 
[(-inf, 0.0], (0.0, inf], (0.0, inf], (-inf, 0.0], (-inf, 0.0], ..., (-inf, 0.0],
 (-inf, 0.0], (-inf, 0.0], (0.0, inf], (0.0, inf]]
Length: 20
Categories (2, interval[float64, right]): [(-inf, 0.0] < (0.0, inf]]
```

### 부동소수점 정밀도

pandas는 기본적으로 64비트 부동소수점을 사용해 실수 값 데이터를 저장합니다. 부동소수점 수는 유한한 값의 집합만 나타낼 수 있습니다. `0.03` 같은 십진수는 표현할 수 있는 가장 가까운 이진 분수로 저장되고, 모든 산술 연산의 결과는 표현할 수 있는 가장 가까운 값으로 반올림됩니다. 그 결과 정확한 산술에서는 같은 결과가 나올 계산이라도 수행 방식에 따라 보통 16번째 유효 숫자 부근에서 달라질 수 있습니다.

```ipython
In [140]: ser = pd.Series(0.03, index=range(60))

In [141]: ser.head(20).mean() == ser.mean()
Out[141]: np.False_
```

두 평균 모두 기본적으로 `0.03`으로 표시되지만 똑같지는 않습니다.

```ipython
In [142]: means = pd.Series([ser.head(20).mean(), ser.mean()])

In [143]: with pd.option_context("display.precision", 20):
   .....:     print(means)
   .....: 
0    0.03000000000000000583
1    0.03000000000000000236
dtype: float64
```

이는 pandas만의 현상이 아니라, 사실상 모든 현대 하드웨어와 소프트웨어가 사용하는 [IEEE 754](https://en.wikipedia.org/wiki/IEEE_754) 부동소수점 산술에 내재된 것입니다. 이해하기 쉬운 소개는 [Python 자습서](https://docs.python.org/3/tutorial/floatingpoint.html)를 참고하세요.

이런 이유로 *계산된* 부동소수점 값이 정확히 같다는 데 의존하지 마세요. 특히 계산된 부동소수점 수를 레이블로 사용하면(예: `mean`으로 만든 열을 기준으로 그룹화) 하나의 값으로 표시되는 것이 여러 그룹으로 나뉠 수 있습니다.

```ipython
In [144]: means.nunique()
Out[144]: 2
```

계산된 부동소수점 수를 비교하거나 그룹화해야 한다면 먼저 [`round()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.round.html#pandas.Series.round "(pandasref에서)")로 반올림하거나, [`numpy.isclose()`](https://numpy.org/doc/stable/reference/generated/numpy.isclose.html#numpy.isclose "(numpyref에서)")로 비교하거나, [`cut()`](https://pandas.pydata.org/docs/reference/api/pandas.cut.html#pandas.cut "(pandasref에서)")으로 값을 구간으로 나누세요.

```ipython
In [145]: means.round(10).nunique()
Out[145]: 1
```

## 함수 적용

자신이나 다른 라이브러리의 함수를 pandas 객체에 적용하려면 아래 세 가지 메서드를 알아 두어야 합니다. 어떤 메서드가 적절한지는 함수가 `DataFrame`이나 `Series` 전체에 대해 동작하는지, 행 또는 열 단위로 동작하는지, 요소별로 동작하는지에 따라 다릅니다.

1. [테이블 단위 함수 적용](#tablewise-function-application): [`pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")
2. [행 또는 열 단위 함수 적용](#row-or-column-wise-function-application): [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")
3. [Aggregation API](#aggregation-api): [`agg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.agg.html#pandas.DataFrame.agg "(pandasref에서)")와 [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)")
4. [요소별 함수 적용하기](#applying-elementwise-functions): [`map()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.map.html#pandas.DataFrame.map "(pandasref에서)")

### 테이블 단위 함수 적용

`DataFrames`와 `Series`를 함수에 전달할 수 있습니다. 그러나 함수를 체인에서 호출해야 한다면 [`pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)") 메서드 사용을 고려하세요.

먼저 준비를 합니다.

```ipython
In [146]: def extract_city_name(df):
   .....:     """
   .....:     Chicago, IL -> Chicago for city_name column
   .....:     """
   .....:     df["city_name"] = df["city_and_code"].str.split(",").str.get(0)
   .....:     return df
   .....: 

In [147]: def add_country_name(df, country_name=None):
   .....:     """
   .....:     Chicago -> Chicago-US for city_name column
   .....:     """
   .....:     col = "city_name"
   .....:     df["city_and_country"] = df[col] + country_name
   .....:     return df
   .....: 

In [148]: df_p = pd.DataFrame({"city_and_code": ["Chicago, IL"]})
```

`extract_city_name`과 `add_country_name`은 `DataFrames`를 받아 반환하는 함수입니다.

이제 다음을 비교해 보세요.

```ipython
In [149]: add_country_name(extract_city_name(df_p), country_name="US")
Out[149]: 
  city_and_code city_name city_and_country
0   Chicago, IL   Chicago        ChicagoUS
```

이는 다음과 동등합니다.

```ipython
In [150]: df_p.pipe(extract_city_name).pipe(add_country_name, country_name="US")
Out[150]: 
  city_and_code city_name city_and_country
0   Chicago, IL   Chicago        ChicagoUS
```

pandas는 메서드 체이닝이라고 하는 두 번째 스타일을 권장합니다. `pipe`를 사용하면 메서드 체인에서 pandas의 메서드와 함께 자신이나 다른 라이브러리의 함수를 쉽게 사용할 수 있습니다.

위 예제에서 `extract_city_name`과 `add_country_name` 함수는 각각 `DataFrame`을 첫 번째 위치 인수로 기대합니다. 적용하려는 함수가 데이터를 예컨대 두 번째 인수로 받는다면 어떻게 할까요? 이 경우 `pipe`에 `(callable, data_keyword)` 튜플을 제공하세요. `.pipe`가 튜플에 지정된 인수로 `DataFrame`을 전달합니다.

예를 들어 statsmodels로 회귀를 적합할 수 있습니다. 이 라이브러리의 API는 첫 번째로 수식을, 두 번째 인수 `data`로 `DataFrame`을 기대합니다. 함수와 키워드의 쌍 `(sm.ols, 'data')`를 `pipe`에 전달합니다.

```ipython
In [147]: import statsmodels.formula.api as sm

In [148]: bb = pd.read_csv("data/baseball.csv", index_col="id")

In [149]: (
   .....:     bb.query("h > 0")
   .....:     .assign(ln_h=lambda df: np.log(df.h))
   .....:     .pipe((sm.ols, "data"), "hr ~ ln_h + year + g + C(lg)")
   .....:     .fit()
   .....:     .summary()
   .....: )
   .....:
Out[149]:
<class 'statsmodels.iolib.summary.Summary'>
"""
                           OLS Regression Results
==============================================================================
Dep. Variable:                     hr   R-squared:                       0.685
Model:                            OLS   Adj. R-squared:                  0.665
Method:                 Least Squares   F-statistic:                     34.28
Date:                Tue, 22 Nov 2022   Prob (F-statistic):           3.48e-15
Time:                        05:34:17   Log-Likelihood:                -205.92
No. Observations:                  68   AIC:                             421.8
Df Residuals:                      63   BIC:                             432.9
Df Model:                           4
Covariance Type:            nonrobust
===============================================================================
                  coef    std err          t      P>|t|      [0.025      0.975]
-------------------------------------------------------------------------------
Intercept   -8484.7720   4664.146     -1.819      0.074   -1.78e+04     835.780
C(lg)[T.NL]    -2.2736      1.325     -1.716      0.091      -4.922       0.375
ln_h           -1.3542      0.875     -1.547      0.127      -3.103       0.395
year            4.2277      2.324      1.819      0.074      -0.417       8.872
g               0.1841      0.029      6.258      0.000       0.125       0.243
==============================================================================
Omnibus:                       10.875   Durbin-Watson:                   1.999
Prob(Omnibus):                  0.004   Jarque-Bera (JB):               17.298
Skew:                           0.537   Prob(JB):                     0.000175
Kurtosis:                       5.225   Cond. No.                     1.49e+07
==============================================================================

Notes:
[1] Standard Errors assume that the covariance matrix of the errors is correctly specified.
[2] The condition number is large, 1.49e+07. This might indicate that there are
strong multicollinearity or other numerical problems.
"""
```

pipe 메서드는 유닉스 파이프, 그리고 더 최근에는 [R](https://www.r-project.org)에 널리 쓰이는 `(%>%)`(파이프라고 읽음) 연산자를 도입한 [dplyr](https://github.com/tidyverse/dplyr)과 [magrittr](https://github.com/tidyverse/magrittr)에서 영감을 받았습니다. 여기서 `pipe`의 구현은 매우 깔끔하며 Python에 잘 어울립니다. [`pipe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.pipe.html#pandas.DataFrame.pipe "(pandasref에서)")의 소스 코드를 살펴보기를 권합니다.

### 행 또는 열 단위 함수 적용

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)") 메서드를 사용하면 DataFrame의 축을 따라 임의의 함수를 적용할 수 있습니다. 이 메서드는 기술 통계 메서드처럼 선택적으로 `axis` 인수를 받습니다.

```ipython
In [151]: df.apply(lambda x: np.mean(x))
Out[151]: 
one      0.811094
two      1.360588
three    0.187958
dtype: float64

In [152]: df.apply(lambda x: np.mean(x), axis=1)
Out[152]: 
a    1.583749
b    0.734929
c    1.133683
d   -0.166914
dtype: float64

In [153]: df.apply(lambda x: x.max() - x.min())
Out[153]: 
one      1.051928
two      1.632779
three    1.840607
dtype: float64

In [154]: df.apply(np.cumsum)
Out[154]: 
        one       two     three
a  1.394981  1.772517       NaN
b  1.738035  3.684640 -0.050390
c  2.433281  5.163008  1.177045
d       NaN  5.442353  0.563873

In [155]: df.apply(np.exp)
Out[155]: 
        one       two     three
a  4.034899  5.885648       NaN
b  1.409244  6.767440  0.950858
c  2.004201  4.385785  3.412466
d       NaN  1.322262  0.541630
```

경고

일반 Python 콜러블에 대해 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")는 Python 수준의 루프에서 열마다 한 번씩(`axis=1`이면 행마다 한 번씩) 이를 호출합니다. 이는 속도가 아니라 유연성을 위한 도구입니다. 벡터화된 대안이 있으면 그쪽이 일반적으로 훨씬 빠릅니다. 위의 모든 예제는 `apply` 없이 더 직접적으로 작성할 수 있습니다.

```ipython
In [156]: df.mean()            # df.apply(lambda x: np.mean(x))
Out[156]: 
one      0.811094
two      1.360588
three    0.187958
dtype: float64

In [157]: df.mean(axis=1)      # df.apply(lambda x: np.mean(x), axis=1)
Out[157]: 
a    1.583749
b    0.734929
c    1.133683
d   -0.166914
dtype: float64

In [158]: df.max() - df.min()  # df.apply(lambda x: x.max() - x.min())
Out[158]: 
one      1.051928
two      1.632779
three    1.840607
dtype: float64

In [159]: df.cumsum()          # df.apply(np.cumsum)
Out[159]: 
        one       two     three
a  1.394981  1.772517       NaN
b  1.738035  3.684640 -0.050390
c  2.433281  5.163008  1.177045
d       NaN  5.442353  0.563873

In [160]: np.exp(df)           # df.apply(np.exp)
Out[160]: 
        one       two     three
a  4.034899  5.885648       NaN
b  1.409244  6.767440  0.950858
c  2.004201  4.385785  3.412466
d       NaN  1.322262  0.541630
```

처음 네 가지는 열별 루프를 피하므로 열이 많은 프레임에서 몇 배 더 빠릅니다. 마지막은 NumPy ufunc인데, `apply`가 이를 인식해 전체 프레임에 한 번에 적용하므로 둘의 속도는 같습니다. 직접 쓰는 방식이 단지 더 명확할 뿐입니다.

`apply`를 쓰기 전에 벡터화된 대안을 찾아보세요. DataFrame이나 Series 메서드, 산술 또는 비교 연산([유연한 이항 연산](#basics-binop) 참고), 또는 `.str` 아래의 [벡터화된 문자열 메서드](text.md#text-string-methods)나 `.dt` 아래의 [datetime 프로퍼티](#basics-dt-accessors) 같은 접근자 메서드가 있습니다. `apply`는 한 번에 한 행이나 열에 대해 동작하는 서드 파티 라이브러리의 함수처럼 벡터화된 대안이 없는 로직에만 사용하세요.

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)") 메서드는 문자열 메서드 이름으로도 디스패치합니다.

```ipython
In [161]: df.apply("mean")
Out[161]: 
one      0.811094
two      1.360588
three    0.187958
dtype: float64

In [162]: df.apply("mean", axis=1)
Out[162]: 
a    1.583749
b    0.734929
c    1.133683
d   -0.166914
dtype: float64
```

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")에 전달한 함수의 반환 타입은 기본 동작에서 `DataFrame.apply`의 최종 출력 타입에 영향을 줍니다.

- 적용한 함수가 `Series`를 반환하면 최종 출력은 `DataFrame`입니다. 열은 적용한 함수가 반환한 `Series`의 인덱스와 일치합니다.
- 적용한 함수가 다른 타입을 반환하면 최종 출력은 `Series`입니다.

이 기본 동작은 `reduce`, `broadcast`, `expand` 세 가지 옵션을 받는 `result_type`으로 재정의할 수 있습니다. 이 옵션은 리스트와 비슷한 반환값을 `DataFrame`으로 확장할지(또는 하지 않을지) 결정합니다.

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")를 재치 있게 사용하면 데이터셋에 관한 많은 질문에 답할 수 있습니다. 예를 들어 각 열의 최댓값이 나타난 날짜를 추출하고 싶다고 합시다.

```ipython
In [163]: tsdf = pd.DataFrame(
   .....:     np.random.randn(1000, 3),
   .....:     columns=["A", "B", "C"],
   .....:     index=pd.date_range("1/1/2000", periods=1000),
   .....: )
   .....: 

In [164]: tsdf.apply(lambda x: x.idxmax())
Out[164]: 
A   2000-08-06
B   2001-01-18
C   2001-07-18
dtype: datetime64[us]
```

(이 경우 내장된 `tsdf.idxmax()`가 더 간단하게 같은 결과를 냅니다. `apply`는 설명을 위해 보여 준 것입니다.)

[`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)") 메서드에 추가 인수와 키워드 인수를 전달할 수도 있습니다.

```ipython
In [165]: def subtract_and_divide(x, sub, divide=1):
   .....:     return (x - sub) / divide
   .....: 

In [166]: df_udf = pd.DataFrame(np.ones((2, 2)))

In [167]: df_udf.apply(subtract_and_divide, args=(5,), divide=3)
Out[167]: 
          0         1
0 -1.333333 -1.333333
1 -1.333333 -1.333333
```

또 다른 유용한 기능은 Series 메서드를 전달해 각 열이나 행에 어떤 Series 연산을 수행하는 것입니다.

```ipython
In [168]: tsdf = pd.DataFrame(
   .....:     np.random.randn(10, 3),
   .....:     columns=["A", "B", "C"],
   .....:     index=pd.date_range("1/1/2000", periods=10),
   .....: )
   .....: 

In [169]: tsdf.iloc[3:7] = np.nan

In [170]: tsdf
Out[170]: 
                   A         B         C
2000-01-01 -0.158131 -0.232466  0.321604
2000-01-02 -1.810340 -3.105758  0.433834
2000-01-03 -1.209847 -1.156793 -0.136794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08 -0.653602  0.178875  1.008298
2000-01-09  1.007996  0.462824  0.254472
2000-01-10  0.307473  0.600337  1.643950

In [171]: tsdf.apply(pd.Series.interpolate)
Out[171]: 
                   A         B         C
2000-01-01 -0.158131 -0.232466  0.321604
2000-01-02 -1.810340 -3.105758  0.433834
2000-01-03 -1.209847 -1.156793 -0.136794
2000-01-04 -1.098598 -0.889659  0.092225
2000-01-05 -0.987349 -0.622526  0.321243
2000-01-06 -0.876100 -0.355392  0.550262
2000-01-07 -0.764851 -0.088259  0.779280
2000-01-08 -0.653602  0.178875  1.008298
2000-01-09  1.007996  0.462824  0.254472
2000-01-10  0.307473  0.600337  1.643950
```

(여기서도 `tsdf.interpolate()`가 관용적인 표현입니다.)

마지막으로 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")는 기본값이 False인 `raw` 인수를 받습니다. 기본 상태에서는 함수를 적용하기 전에 각 행이나 열을 Series로 변환합니다. True로 설정하면 전달한 함수가 대신 ndarray 객체를 받으며, 인덱싱 기능이 필요 없다면 성능에 도움이 됩니다.

### 집계 API

집계 API를 사용하면 여러 개일 수도 있는 집계 연산을 하나의 간결한 방식으로 표현할 수 있습니다. 이 API는 pandas 객체 전반에서 비슷합니다. [groupby API](groupby.md#groupby-aggregate), [윈도우 API](window.md#window-overview), [resample API](timeseries.md#timeseries-aggregate)를 참고하세요. 집계의 진입점은 [`DataFrame.aggregate()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.aggregate.html#pandas.DataFrame.aggregate "(pandasref에서)") 또는 그 별칭인 [`DataFrame.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.agg.html#pandas.DataFrame.agg "(pandasref에서)")입니다.

위와 비슷한 프레임으로 시작하겠습니다.

```ipython
In [172]: tsdf = pd.DataFrame(
   .....:     np.random.randn(10, 3),
   .....:     columns=["A", "B", "C"],
   .....:     index=pd.date_range("1/1/2000", periods=10),
   .....: )
   .....: 

In [173]: tsdf.iloc[3:7] = np.nan

In [174]: tsdf
Out[174]: 
                   A         B         C
2000-01-01  1.257606  1.004194  0.167574
2000-01-02 -0.749892  0.288112 -0.757304
2000-01-03 -0.207550 -0.298599  0.116018
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.814347 -0.257623  0.869226
2000-01-09 -0.250663 -1.206601  0.896839
2000-01-10  2.169758 -1.333363  0.283157
```

단일 함수를 사용하는 것은 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")와 동등합니다. 메서드 이름을 문자열로 전달할 수도 있습니다. 이는 집계된 출력의 `Series`를 반환합니다.

```ipython
In [175]: tsdf.agg(lambda x: np.sum(x))
Out[175]: 
A    3.033606
B   -1.803879
C    1.575510
dtype: float64

In [176]: tsdf.agg("sum")
Out[176]: 
A    3.033606
B   -1.803879
C    1.575510
dtype: float64

# these are equivalent to a ``.sum()`` because we are aggregating
# on a single function
In [177]: tsdf.sum()
Out[177]: 
A    3.033606
B   -1.803879
C    1.575510
dtype: float64
```

`Series`에 대한 단일 집계는 스칼라 값을 반환합니다.

```ipython
In [178]: tsdf["A"].agg("sum")
Out[178]: np.float64(3.033606102414146)
```

#### 여러 함수로 집계하기

여러 집계 인수를 리스트로 전달할 수 있습니다. 전달한 각 함수의 결과는 결과 `DataFrame`의 한 행이 됩니다. 행의 이름은 자연스럽게 집계 함수에서 따옵니다.

```ipython
In [179]: tsdf.agg(["sum"])
Out[179]: 
            A         B        C
sum  3.033606 -1.803879  1.57551
```

여러 함수는 여러 행을 만듭니다.

```ipython
In [180]: tsdf.agg(["sum", "mean"])
Out[180]: 
             A         B         C
sum   3.033606 -1.803879  1.575510
mean  0.505601 -0.300647  0.262585
```

`Series`에서 여러 함수를 사용하면 함수 이름으로 인덱싱된 `Series`를 반환합니다.

```ipython
In [181]: tsdf["A"].agg(["sum", "mean"])
Out[181]: 
sum     3.033606
mean    0.505601
Name: A, dtype: float64
```

`lambda` 함수를 전달하면 이름이 `<lambda>`인 행이 만들어집니다.

```ipython
In [182]: tsdf["A"].agg(["sum", lambda x: x.mean()])
Out[182]: 
sum         3.033606
<lambda>    0.505601
Name: A, dtype: float64
```

이름이 있는 함수를 전달하면 그 이름이 행의 이름이 됩니다.

```ipython
In [183]: def mymean(x):
   .....:     return x.mean()
   .....: 

In [184]: tsdf["A"].agg(["sum", mymean])
Out[184]: 
sum       3.033606
mymean    0.505601
Name: A, dtype: float64
```

#### 딕셔너리로 집계하기

열 이름을 스칼라나 스칼라 리스트에 대응시킨 딕셔너리를 `DataFrame.agg`에 전달하면 어떤 함수를 어떤 열에 적용할지 지정할 수 있습니다. 결과에는 특별한 순서가 없으며, 순서를 보장하려면 대신 `OrderedDict`를 사용할 수 있습니다.

```ipython
In [185]: tsdf.agg({"A": "mean", "B": "sum"})
Out[185]: 
A    0.505601
B   -1.803879
dtype: float64
```

리스트와 비슷한 객체를 전달하면 `DataFrame` 출력이 만들어집니다. 모든 집계 함수의 행렬 형태 출력을 얻게 됩니다. 출력은 모든 고유 함수로 이루어집니다. 특정 열에 지정되지 않은 것은 `NaN`이 됩니다.

```ipython
In [186]: tsdf.agg({"A": ["mean", "min"], "B": "sum"})
Out[186]: 
             A         B
mean  0.505601       NaN
min  -0.749892       NaN
sum        NaN -1.803879
```

#### 사용자 정의 describe

`.agg()`를 사용하면 내장 [describe 함수](#basics-describe)와 비슷한 사용자 정의 describe 함수를 쉽게 만들 수 있습니다.

```ipython
In [187]: from functools import partial

In [188]: q_25 = partial(pd.Series.quantile, q=0.25)

In [189]: q_25.__name__ = "25%"

In [190]: q_75 = partial(pd.Series.quantile, q=0.75)

In [191]: q_75.__name__ = "75%"

In [192]: tsdf.agg(["count", "mean", "std", "min", q_25, "median", q_75, "max"])
Out[192]: 
               A         B         C
count   6.000000  6.000000  6.000000
mean    0.505601 -0.300647  0.262585
std     1.103362  0.887508  0.606860
min    -0.749892 -1.333363 -0.757304
25%    -0.239885 -0.979600  0.128907
median  0.303398 -0.278111  0.225365
75%     1.146791  0.151678  0.722709
max     2.169758  1.004194  0.896839
```

### 변환 API

[`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)") 메서드는 원래 객체와 인덱스가 같은(크기가 같은) 객체를 반환합니다. 이 API를 사용하면 연산을 하나씩이 아니라 *여러 개* 동시에 제공할 수 있습니다. API는 `.agg` API와 매우 비슷합니다.

위 절에서 사용한 것과 비슷한 프레임을 만듭니다.

```ipython
In [193]: tsdf = pd.DataFrame(
   .....:     np.random.randn(10, 3),
   .....:     columns=["A", "B", "C"],
   .....:     index=pd.date_range("1/1/2000", periods=10),
   .....: )
   .....: 

In [194]: tsdf.iloc[3:7] = np.nan

In [195]: tsdf
Out[195]: 
                   A         B         C
2000-01-01 -0.428759 -0.864890 -0.675341
2000-01-02 -0.168731  1.338144 -1.279321
2000-01-03 -1.621034  0.438107  0.903794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374 -1.240447 -0.201052
2000-01-09 -0.157795  0.791197 -1.144209
2000-01-10 -0.030876  0.371900  0.061932
```

프레임 전체를 변환합니다. `.transform()`은 입력 함수로 NumPy 함수, 문자열 함수 이름, 사용자 정의 함수를 허용합니다.

```ipython
In [196]: tsdf.transform(np.abs)
Out[196]: 
                   A         B         C
2000-01-01  0.428759  0.864890  0.675341
2000-01-02  0.168731  1.338144  1.279321
2000-01-03  1.621034  0.438107  0.903794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374  1.240447  0.201052
2000-01-09  0.157795  0.791197  1.144209
2000-01-10  0.030876  0.371900  0.061932

In [197]: tsdf.transform("abs")
Out[197]: 
                   A         B         C
2000-01-01  0.428759  0.864890  0.675341
2000-01-02  0.168731  1.338144  1.279321
2000-01-03  1.621034  0.438107  0.903794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374  1.240447  0.201052
2000-01-09  0.157795  0.791197  1.144209
2000-01-10  0.030876  0.371900  0.061932

In [198]: tsdf.transform(lambda x: x.abs())
Out[198]: 
                   A         B         C
2000-01-01  0.428759  0.864890  0.675341
2000-01-02  0.168731  1.338144  1.279321
2000-01-03  1.621034  0.438107  0.903794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374  1.240447  0.201052
2000-01-09  0.157795  0.791197  1.144209
2000-01-10  0.030876  0.371900  0.061932
```

여기서 [`transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)")은 함수 하나를 받았습니다. 이는 [ufunc](https://numpy.org/doc/stable/reference/ufuncs.html) 적용과 동등합니다.

```ipython
In [199]: np.abs(tsdf)
Out[199]: 
                   A         B         C
2000-01-01  0.428759  0.864890  0.675341
2000-01-02  0.168731  1.338144  1.279321
2000-01-03  1.621034  0.438107  0.903794
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374  1.240447  0.201052
2000-01-09  0.157795  0.791197  1.144209
2000-01-10  0.030876  0.371900  0.061932
```

`Series`의 `.transform()`에 함수 하나를 전달하면 `Series` 하나를 반환합니다.

```ipython
In [200]: tsdf["A"].transform(np.abs)
Out[200]: 
2000-01-01    0.428759
2000-01-02    0.168731
2000-01-03    1.621034
2000-01-04         NaN
2000-01-05         NaN
2000-01-06         NaN
2000-01-07         NaN
2000-01-08    0.254374
2000-01-09    0.157795
2000-01-10    0.030876
Freq: D, Name: A, dtype: float64
```

#### 여러 함수로 변환하기

여러 함수를 전달하면 열이 MultiIndex인 DataFrame이 만들어집니다. 첫 번째 레벨은 원래 프레임의 열 이름이고, 두 번째 레벨은 변환 함수의 이름입니다.

```ipython
In [201]: tsdf.transform([np.abs, lambda x: x + 1])
Out[201]: 
                   A                   B                   C          
            absolute  <lambda>  absolute  <lambda>  absolute  <lambda>
2000-01-01  0.428759  0.571241  0.864890  0.135110  0.675341  0.324659
2000-01-02  0.168731  0.831269  1.338144  2.338144  1.279321 -0.279321
2000-01-03  1.621034 -0.621034  0.438107  1.438107  0.903794  1.903794
2000-01-04       NaN       NaN       NaN       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN       NaN       NaN       NaN
2000-01-08  0.254374  1.254374  1.240447 -0.240447  0.201052  0.798948
2000-01-09  0.157795  0.842205  0.791197  1.791197  1.144209 -0.144209
2000-01-10  0.030876  0.969124  0.371900  1.371900  0.061932  1.061932
```

Series에 여러 함수를 전달하면 DataFrame이 만들어집니다. 결과 열 이름은 변환 함수가 됩니다.

```ipython
In [202]: tsdf["A"].transform([np.abs, lambda x: x + 1])
Out[202]: 
            absolute  <lambda>
2000-01-01  0.428759  0.571241
2000-01-02  0.168731  0.831269
2000-01-03  1.621034 -0.621034
2000-01-04       NaN       NaN
2000-01-05       NaN       NaN
2000-01-06       NaN       NaN
2000-01-07       NaN       NaN
2000-01-08  0.254374  1.254374
2000-01-09  0.157795  0.842205
2000-01-10  0.030876  0.969124
```

#### 딕셔너리로 변환하기

함수의 딕셔너리를 전달하면 열마다 선택적으로 변환할 수 있습니다.

```ipython
In [203]: tsdf.transform({"A": np.abs, "B": lambda x: x + 1})
Out[203]: 
                   A         B
2000-01-01  0.428759  0.135110
2000-01-02  0.168731  2.338144
2000-01-03  1.621034  1.438107
2000-01-04       NaN       NaN
2000-01-05       NaN       NaN
2000-01-06       NaN       NaN
2000-01-07       NaN       NaN
2000-01-08  0.254374 -0.240447
2000-01-09  0.157795  1.791197
2000-01-10  0.030876  1.371900
```

리스트의 딕셔너리를 전달하면 이러한 선택적 변환이 적용된 MultiIndex DataFrame이 만들어집니다.

```ipython
In [204]: tsdf.transform({"A": np.abs, "B": [lambda x: x + 1, "sqrt"]})
Out[204]: 
                   A         B          
            absolute  <lambda>      sqrt
2000-01-01  0.428759  0.135110       NaN
2000-01-02  0.168731  2.338144  1.156782
2000-01-03  1.621034  1.438107  0.661897
2000-01-04       NaN       NaN       NaN
2000-01-05       NaN       NaN       NaN
2000-01-06       NaN       NaN       NaN
2000-01-07       NaN       NaN       NaN
2000-01-08  0.254374 -0.240447       NaN
2000-01-09  0.157795  1.791197  0.889493
2000-01-10  0.030876  1.371900  0.609836
```

### 요소별 함수 적용하기

모든 함수를 벡터화(NumPy 배열을 받아 다른 배열이나 값을 반환)할 수 있는 것은 아니므로, DataFrame의 [`map()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.map.html#pandas.DataFrame.map "(pandasref에서)") 메서드와 그에 대응하는 Series의 [`map()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html#pandas.Series.map "(pandasref에서)") 메서드는 단일 값을 받아 단일 값을 반환하는 모든 Python 함수를 받습니다. 예를 들면 다음과 같습니다.

```ipython
In [205]: df4 = df.copy()

In [206]: df4
Out[206]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [207]: def f(x):
   .....:     return len(str(x))
   .....: 

In [208]: df4["one"].map(f)
Out[208]: 
a    18
b    19
c    18
d     3
Name: one, dtype: int64

In [209]: df4.map(f)
Out[209]: 
   one  two  three
a   18   17      3
b   19   18     20
c   18   18     16
d    3   19     19
```

[`Series.map()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.map.html#pandas.Series.map "(pandasref에서)")에는 추가 기능이 있습니다. 보조 series로 정의된 값을 쉽게 “연결”하거나 “매핑”하는 데 사용할 수 있습니다. 이는 [병합/조인 기능](merging.md#merging)과 밀접한 관련이 있습니다.

```ipython
In [210]: s = pd.Series(
   .....:     ["six", "seven", "six", "seven", "six"], index=["a", "b", "c", "d", "e"]
   .....: )
   .....: 

In [211]: t = pd.Series({"six": 6.0, "seven": 7.0})

In [212]: s
Out[212]: 
a      six
b    seven
c      six
d    seven
e      six
dtype: str

In [213]: s.map(t)
Out[213]: 
a    6.0
b    7.0
c    6.0
d    7.0
e    6.0
dtype: float64
```

## 재인덱싱과 레이블 변경

[`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")는 pandas의 기본 데이터 정렬 메서드입니다. 레이블 정렬 기능에 의존하는 거의 모든 다른 기능을 구현하는 데 사용됩니다. *재인덱싱*은 특정 축을 따라 주어진 레이블 집합에 맞도록 데이터를 맞추는 것을 뜻합니다. 이를 통해 다음과 같은 일을 합니다.

- 기존 데이터를 새 레이블 집합에 맞게 재정렬합니다
- 해당 레이블의 데이터가 없던 위치에 결측값(NA) 표시를 삽입합니다
- 지정한 경우 논리에 따라 누락된 레이블의 데이터를 **채웁니다**(시계열 데이터를 다룰 때 매우 유용함)

간단한 예는 다음과 같습니다.

```ipython
In [214]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [215]: s
Out[215]: 
a    1.695148
b    1.328614
c    1.234686
d   -0.385845
e   -1.326508
dtype: float64

In [216]: s.reindex(["e", "b", "f", "d"])
Out[216]: 
e   -1.326508
b    1.328614
f         NaN
d   -0.385845
dtype: float64
```

여기서 `f` 레이블은 Series에 없었으므로 결과에서 `NaN`으로 나타납니다.

DataFrame에서는 인덱스와 열을 동시에 재인덱싱할 수 있습니다.

```ipython
In [217]: df
Out[217]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [218]: df.reindex(index=["c", "f", "b"], columns=["three", "two", "one"])
Out[218]: 
      three       two       one
c  1.227435  1.478369  0.695246
f       NaN       NaN       NaN
b -0.050390  1.912123  0.343054
```

실제 축 레이블을 담은 `Index` 객체는 객체 사이에 **공유**될 수 있습니다. 따라서 Series와 DataFrame이 있다면 다음과 같이 할 수 있습니다.

```ipython
In [219]: rs = s.reindex(df.index)

In [220]: rs
Out[220]: 
a    1.695148
b    1.328614
c    1.234686
d   -0.385845
dtype: float64

In [221]: rs.index is df.index
Out[221]: True
```

이는 재인덱싱된 Series의 인덱스가 DataFrame의 인덱스와 같은 Python 객체임을 뜻합니다.

[`DataFrame.reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex.html#pandas.DataFrame.reindex "(pandasref에서)")는 `labels` 인수 하나와 그것을 적용할 `axis`를 지정하는 “축 방식” 호출 규칙도 지원합니다.

```ipython
In [222]: df.reindex(["c", "f", "b"], axis="index")
Out[222]: 
        one       two     three
c  0.695246  1.478369  1.227435
f       NaN       NaN       NaN
b  0.343054  1.912123 -0.050390

In [223]: df.reindex(["three", "two", "one"], axis="columns")
Out[223]: 
      three       two       one
a       NaN  1.772517  1.394981
b -0.050390  1.912123  0.343054
c  1.227435  1.478369  0.695246
d -0.613172  0.279344       NaN
```

더 보기

[MultiIndex / 고급 인덱싱](advanced.md#advanced)은 재인덱싱을 하는 더욱 간결한 방법입니다.

참고

성능에 민감한 코드를 작성할 때는 재인덱싱의 달인이 되기 위해 시간을 들일 만한 좋은 이유가 있습니다. **많은 연산이 미리 정렬된 데이터에서 더 빠르기** 때문입니다. 정렬되지 않은 두 DataFrame을 더하면 내부적으로 재인덱싱 단계가 일어납니다. 탐색적 분석에서는 (`reindex`가 매우 최적화되어 있으므로) 차이를 거의 느끼지 못하겠지만, CPU 사이클이 중요할 때는 여기저기에 명시적인 `reindex` 호출을 몇 개 넣는 것이 효과가 있을 수 있습니다.

### 다른 객체에 맞춰 재인덱싱하기

한 객체의 축을 다른 객체와 같은 레이블을 갖도록 재인덱싱하고 싶을 수 있습니다. 이를 위한 문법은 다소 장황하지만 간단합니다. 하지만 충분히 흔한 연산이므로 이를 더 간단하게 해 주는 [`reindex_like()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.reindex_like.html#pandas.DataFrame.reindex_like "(pandasref에서)") 메서드가 있습니다.

```ipython
In [224]: df2 = df.reindex(["a", "b", "c"], columns=["one", "two"])

In [225]: df3 = df2 - df2.mean()

In [226]: df2
Out[226]: 
        one       two
a  1.394981  1.772517
b  0.343054  1.912123
c  0.695246  1.478369

In [227]: df3
Out[227]: 
        one       two
a  0.583888  0.051514
b -0.468040  0.191120
c -0.115848 -0.242634

In [228]: df.reindex_like(df2)
Out[228]: 
        one       two
a  1.394981  1.772517
b  0.343054  1.912123
c  0.695246  1.478369
```

### `align`으로 객체를 서로 정렬하기

[`align()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.align.html#pandas.Series.align "(pandasref에서)") 메서드는 두 객체를 동시에 정렬하는 가장 빠른 방법입니다. ([조인과 병합](merging.md#merging)과 관련된) `join` 인수를 지원합니다.

> - `join='outer'`: 인덱스의 합집합을 취합니다(기본값)
> - `join='left'`: 호출한 객체의 인덱스를 사용합니다
> - `join='right'`: 전달한 객체의 인덱스를 사용합니다
> - `join='inner'`: 인덱스의 교집합을 취합니다

재인덱싱된 두 Series를 담은 튜플을 반환합니다.

```ipython
In [229]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [230]: s1 = s[:4]

In [231]: s2 = s[1:]

In [232]: s1.align(s2)
Out[232]: 
(a   -0.186646
 b   -1.692424
 c   -0.303893
 d   -1.425662
 e         NaN
 dtype: float64,
 a         NaN
 b   -1.692424
 c   -0.303893
 d   -1.425662
 e    1.114285
 dtype: float64)

In [233]: s1.align(s2, join="inner")
Out[233]: 
(b   -1.692424
 c   -0.303893
 d   -1.425662
 dtype: float64,
 b   -1.692424
 c   -0.303893
 d   -1.425662
 dtype: float64)

In [234]: s1.align(s2, join="left")
Out[234]: 
(a   -0.186646
 b   -1.692424
 c   -0.303893
 d   -1.425662
 dtype: float64,
 a         NaN
 b   -1.692424
 c   -0.303893
 d   -1.425662
 dtype: float64)
```

DataFrame에서는 조인 방식이 기본적으로 인덱스와 열 모두에 적용됩니다.

```ipython
In [235]: df.align(df2, join="inner")
Out[235]: 
(        one       two
 a  1.394981  1.772517
 b  0.343054  1.912123
 c  0.695246  1.478369,
         one       two
 a  1.394981  1.772517
 b  0.343054  1.912123
 c  0.695246  1.478369)
```

`axis` 옵션을 전달해 지정한 축만 정렬할 수도 있습니다.

```ipython
In [236]: df.align(df2, join="inner", axis=0)
Out[236]: 
(        one       two     three
 a  1.394981  1.772517       NaN
 b  0.343054  1.912123 -0.050390
 c  0.695246  1.478369  1.227435,
         one       two
 a  1.394981  1.772517
 b  0.343054  1.912123
 c  0.695246  1.478369)
```

[`DataFrame.align()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.align.html#pandas.DataFrame.align "(pandasref에서)")에 Series를 전달하면 `axis` 인수를 사용해 두 객체를 DataFrame의 인덱스에 맞춰 정렬할지 열에 맞춰 정렬할지 선택할 수 있습니다.

```ipython
In [237]: df.align(df2.iloc[0], axis=1)
Out[237]: 
(        one     three       two
 a  1.394981       NaN  1.772517
 b  0.343054 -0.050390  1.912123
 c  0.695246  1.227435  1.478369
 d       NaN -0.613172  0.279344,
 one      1.394981
 three         NaN
 two      1.772517
 Name: a, dtype: float64)
```

### 재인덱싱하면서 채우기

[`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")는 다음 표에서 선택하는 채우기 방법인 `method` 매개변수를 선택적으로 받습니다.

| 메서드 | 동작 |
| --- | --- |
| ffill | 값을 앞으로 채움 |
| bfill | 값을 뒤로 채움 |
| nearest | 가장 가까운 인덱스 값으로 채움 |

간단한 Series로 이러한 채우기 방법을 보여 드리겠습니다.

```ipython
In [238]: rng = pd.date_range("1/3/2000", periods=8)

In [239]: ts = pd.Series(np.random.randn(8), index=rng)

In [240]: ts2 = ts.iloc[[0, 3, 6]]

In [241]: ts
Out[241]: 
2000-01-03    0.183051
2000-01-04    0.400528
2000-01-05   -0.015083
2000-01-06    2.395489
2000-01-07    1.414806
2000-01-08    0.118428
2000-01-09    0.733639
2000-01-10   -0.936077
Freq: D, dtype: float64

In [242]: ts2
Out[242]: 
2000-01-03    0.183051
2000-01-06    2.395489
2000-01-09    0.733639
Freq: 3D, dtype: float64

In [243]: ts2.reindex(ts.index)
Out[243]: 
2000-01-03    0.183051
2000-01-04         NaN
2000-01-05         NaN
2000-01-06    2.395489
2000-01-07         NaN
2000-01-08         NaN
2000-01-09    0.733639
2000-01-10         NaN
Freq: D, dtype: float64

In [244]: ts2.reindex(ts.index, method="ffill")
Out[244]: 
2000-01-03    0.183051
2000-01-04    0.183051
2000-01-05    0.183051
2000-01-06    2.395489
2000-01-07    2.395489
2000-01-08    2.395489
2000-01-09    0.733639
2000-01-10    0.733639
Freq: D, dtype: float64

In [245]: ts2.reindex(ts.index, method="bfill")
Out[245]: 
2000-01-03    0.183051
2000-01-04    2.395489
2000-01-05    2.395489
2000-01-06    2.395489
2000-01-07    0.733639
2000-01-08    0.733639
2000-01-09    0.733639
2000-01-10         NaN
Freq: D, dtype: float64

In [246]: ts2.reindex(ts.index, method="nearest")
Out[246]: 
2000-01-03    0.183051
2000-01-04    0.183051
2000-01-05    2.395489
2000-01-06    2.395489
2000-01-07    2.395489
2000-01-08    0.733639
2000-01-09    0.733639
2000-01-10    0.733639
Freq: D, dtype: float64
```

이 방법들을 사용하려면 인덱스가 오름차순이나 내림차순으로 **정렬되어** 있어야 합니다.

[ffill](missing_data.md#missing-data-fillna)(`method='nearest'` 제외)이나 [interpolate](missing_data.md#missing-data-interpolate)로도 같은 결과를 얻을 수 있었다는 점에 주목하세요.

```ipython
In [247]: ts2.reindex(ts.index).ffill()
Out[247]: 
2000-01-03    0.183051
2000-01-04    0.183051
2000-01-05    0.183051
2000-01-06    2.395489
2000-01-07    2.395489
2000-01-08    2.395489
2000-01-09    0.733639
2000-01-10    0.733639
Freq: D, dtype: float64
```

인덱스가 단조 증가하거나 감소하지 않으면 [`reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")는 ValueError를 발생시킵니다. [`fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.fillna.html#pandas.Series.fillna "(pandasref에서)")와 [`interpolate()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.interpolate.html#pandas.Series.interpolate "(pandasref에서)")는 인덱스의 순서를 전혀 검사하지 않습니다.

### 재인덱싱하면서 채울 때의 제한

`limit`과 `tolerance` 인수를 사용하면 재인덱싱하면서 채우는 동작을 추가로 제어할 수 있습니다. limit은 연속으로 일치하는 항목의 최대 개수를 지정합니다.

```ipython
In [248]: ts2.reindex(ts.index, method="ffill", limit=1)
Out[248]: 
2000-01-03    0.183051
2000-01-04    0.183051
2000-01-05         NaN
2000-01-06    2.395489
2000-01-07    2.395489
2000-01-08         NaN
2000-01-09    0.733639
2000-01-10    0.733639
Freq: D, dtype: float64
```

반면 tolerance는 인덱스 값과 인덱서 값 사이의 최대 거리를 지정합니다.

```ipython
In [249]: ts2.reindex(ts.index, method="ffill", tolerance="1 day")
Out[249]: 
2000-01-03    0.183051
2000-01-04    0.183051
2000-01-05         NaN
2000-01-06    2.395489
2000-01-07    2.395489
2000-01-08         NaN
2000-01-09    0.733639
2000-01-10    0.733639
Freq: D, dtype: float64
```

`DatetimeIndex`, `TimedeltaIndex`, `PeriodIndex`에 사용하면 `tolerance`는 가능한 경우 `Timedelta`로 강제 변환됩니다. 따라서 적절한 문자열로 허용 오차를 지정할 수 있습니다.

### 축에서 레이블 삭제하기

`reindex`와 밀접하게 관련된 메서드는 [`drop()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.drop.html#pandas.DataFrame.drop "(pandasref에서)") 함수입니다. 이 함수는 축에서 레이블 집합을 제거합니다.

```ipython
In [250]: df
Out[250]: 
        one       two     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [251]: df.drop(["a", "d"], axis=0)
Out[251]: 
        one       two     three
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435

In [252]: df.drop(["one"], axis=1)
Out[252]: 
        two     three
a  1.772517       NaN
b  1.912123 -0.050390
c  1.478369  1.227435
d  0.279344 -0.613172
```

다음도 동작하지만 조금 덜 분명하고 덜 깔끔합니다.

```ipython
In [253]: df.reindex(df.index.difference(["a", "d"]))
Out[253]: 
        one       two     three
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
```

### 레이블 이름 바꾸기 / 매핑하기

[`rename()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html#pandas.DataFrame.rename "(pandasref에서)") 메서드를 사용하면 어떤 매핑(딕셔너리나 Series)이나 임의의 함수를 바탕으로 축의 레이블을 다시 지정할 수 있습니다.

```ipython
In [254]: s
Out[254]: 
a   -0.186646
b   -1.692424
c   -0.303893
d   -1.425662
e    1.114285
dtype: float64

In [255]: s.rename(str.upper)
Out[255]: 
A   -0.186646
B   -1.692424
C   -0.303893
D   -1.425662
E    1.114285
dtype: float64
```

함수를 전달하면 어떤 레이블로 호출하더라도 값을 반환해야 합니다(또한 고유한 값의 집합을 만들어야 합니다). 딕셔너리나 Series도 사용할 수 있습니다.

```ipython
In [256]: df.rename(
   .....:     columns={"one": "foo", "two": "bar"},
   .....:     index={"a": "apple", "b": "banana", "d": "durian"},
   .....: )
   .....: 
Out[256]: 
             foo       bar     three
apple   1.394981  1.772517       NaN
banana  0.343054  1.912123 -0.050390
c       0.695246  1.478369  1.227435
durian       NaN  0.279344 -0.613172
```

매핑에 열/인덱스 레이블이 없으면 이름이 바뀌지 않습니다. 매핑에 여분의 레이블이 있어도 오류가 발생하지 않습니다.

[`DataFrame.rename()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename.html#pandas.DataFrame.rename "(pandasref에서)")은 `mapper` 하나와 그 매핑을 적용할 `axis`를 지정하는 “축 방식” 호출 규칙도 지원합니다.

```ipython
In [257]: df.rename({"one": "foo", "two": "bar"}, axis="columns")
Out[257]: 
        foo       bar     three
a  1.394981  1.772517       NaN
b  0.343054  1.912123 -0.050390
c  0.695246  1.478369  1.227435
d       NaN  0.279344 -0.613172

In [258]: df.rename({"a": "apple", "b": "banana", "d": "durian"}, axis="index")
Out[258]: 
             one       two     three
apple   1.394981  1.772517       NaN
banana  0.343054  1.912123 -0.050390
c       0.695246  1.478369  1.227435
durian       NaN  0.279344 -0.613172
```

마지막으로 [`rename()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename.html#pandas.Series.rename "(pandasref에서)")은 `Series.name` 어트리뷰트를 변경하기 위해 스칼라나 리스트와 비슷한 객체도 받습니다.

```ipython
In [259]: s.rename("scalar-name")
Out[259]: 
a   -0.186646
b   -1.692424
c   -0.303893
d   -1.425662
e    1.114285
Name: scalar-name, dtype: float64
```

[`DataFrame.rename_axis()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.rename_axis.html#pandas.DataFrame.rename_axis "(pandasref에서)")와 [`Series.rename_axis()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename_axis.html#pandas.Series.rename_axis "(pandasref에서)") 메서드를 사용하면 (레이블이 아니라) `MultiIndex`의 특정 이름을 변경할 수 있습니다.

```ipython
In [260]: df = pd.DataFrame(
   .....:     {"x": [1, 2, 3, 4, 5, 6], "y": [10, 20, 30, 40, 50, 60]},
   .....:     index=pd.MultiIndex.from_product(
   .....:         [["a", "b", "c"], [1, 2]], names=["let", "num"]
   .....:     ),
   .....: )
   .....: 

In [261]: df
Out[261]: 
         x   y
let num       
a   1    1  10
    2    2  20
b   1    3  30
    2    4  40
c   1    5  50
    2    6  60

In [262]: df.rename_axis(index={"let": "abc"})
Out[262]: 
         x   y
abc num       
a   1    1  10
    2    2  20
b   1    3  30
    2    4  40
c   1    5  50
    2    6  60

In [263]: df.rename_axis(index=str.upper)
Out[263]: 
         x   y
LET NUM       
a   1    1  10
    2    2  20
b   1    3  30
    2    4  40
c   1    5  50
    2    6  60
```

## 반복

pandas 객체에 대한 기본 반복의 동작은 타입에 따라 다릅니다. Series를 반복할 때는 배열처럼 취급되어 기본 반복이 값을 만듭니다. DataFrame은 객체의 “키”를 반복하는 딕셔너리와 비슷한 규칙을 따릅니다.

요약하면 기본 반복(`for i in object`)은 다음을 만듭니다.

- **Series**: 값
- **DataFrame**: 열 레이블

따라서 예를 들어 DataFrame을 반복하면 열 이름을 얻습니다.

```ipython
In [264]: df = pd.DataFrame(
   .....:     {"col1": np.random.randn(3), "col2": np.random.randn(3)}, index=["a", "b", "c"]
   .....: )
   .....: 

In [265]: for col in df:
   .....:     print(col)
   .....: 
col1
col2
```

pandas 객체에는 (키, 값) 쌍을 반복하는 딕셔너리와 비슷한 [`items()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.items.html#pandas.DataFrame.items "(pandasref에서)") 메서드도 있습니다.

DataFrame의 행을 반복하려면 다음 메서드를 사용할 수 있습니다.

- [`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)"): DataFrame의 행을 (인덱스, Series) 쌍으로 반복합니다. 행을 Series 객체로 변환하므로 dtype이 바뀔 수 있고 성능에도 영향이 있습니다.
- [`itertuples()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.itertuples.html#pandas.DataFrame.itertuples "(pandasref에서)"): DataFrame의 행을 값의 네임드 튜플로 반복합니다. [`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)")보다 훨씬 빠르며, 대부분의 경우 DataFrame의 값을 반복할 때 이쪽을 사용하는 것이 좋습니다.

경고

pandas 객체를 반복하는 것은 일반적으로 **느립니다**. 많은 경우 행을 직접 반복할 필요가 없으며 다음 접근법 중 하나로 피할 수 있습니다.

- *벡터화된* 해법을 찾아보세요. 많은 연산을 내장 메서드나 NumPy 함수, (불리언) 인덱싱 등으로 수행할 수 있습니다.
- DataFrame/Series 전체에 한 번에 동작할 수 없는 함수가 있다면 값을 반복하는 대신 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")를 사용하는 것이 좋습니다. [함수 적용](#basics-apply) 문서를 참고하세요.
- 값을 반복적으로 조작해야 하지만 성능이 중요하다면 안쪽 루프를 cython이나 numba로 작성하는 것을 고려하세요. 이 접근법의 예제는 [성능 향상](enhancingperf.md#enhancingperf) 절을 참고하세요.

경고

반복 중인 대상을 **절대 수정하면 안 됩니다**. 모든 경우에 동작한다고 보장되지 않습니다. 데이터 타입에 따라 이터레이터는 뷰가 아니라 사본을 반환하며, 거기에 쓰는 것은 아무 효과가 없습니다!

예를 들어 다음 경우에 값을 설정하는 것은 아무 효과가 없습니다.

```ipython
In [266]: df = pd.DataFrame({"a": [1, 2, 3], "b": ["a", "b", "c"]})

In [267]: for index, row in df.iterrows():
   .....:     row["a"] = 10
   .....: 

In [268]: df
Out[268]: 
   a  b
0  1  a
1  2  b
2  3  c
```

### items

딕셔너리와 비슷한 인터페이스와 일관되게 [`items()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.items.html#pandas.DataFrame.items "(pandasref에서)")는 키-값 쌍을 반복합니다.

- **Series**: (인덱스, 스칼라 값) 쌍
- **DataFrame**: (열, Series) 쌍

예를 들면 다음과 같습니다.

```ipython
In [269]: for label, ser in df.items():
   .....:     print(label)
   .....:     print(ser)
   .....: 
a
0    1
1    2
2    3
Name: a, dtype: int64
b
0    a
1    b
2    c
Name: b, dtype: str
```

### iterrows

[`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)")를 사용하면 DataFrame의 행을 Series 객체로 반복할 수 있습니다. 각 인덱스 값과 함께 각 행의 데이터를 담은 Series를 내놓는 이터레이터를 반환합니다.

```ipython
In [270]: for row_index, row in df.iterrows():
   .....:     print(row_index, row, sep="\n")
   .....: 
0
a    1
b    a
Name: 0, dtype: object
1
a    2
b    b
Name: 1, dtype: object
2
a    3
b    c
Name: 2, dtype: object
```

참고

[`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)")는 각 행에 대해 Series를 반환하므로 행 전체에 걸쳐 dtype을 유지하지 **않습니다**(DataFrame에서 dtype은 열별로 유지됩니다). 예를 들면 다음과 같습니다.

```ipython
In [271]: df_orig = pd.DataFrame([[1, 1.5]], columns=["int", "float"])

In [272]: df_orig.dtypes
Out[272]: 
int        int64
float    float64
dtype: object

In [273]: row = next(df_orig.iterrows())[1]

In [274]: row
Out[274]: 
int      1.0
float    1.5
Name: 0, dtype: float64
```

Series로 반환된 `row`의 모든 값은 이제 float으로 업캐스팅되었으며, 열 `x`의 원래 정수 값도 마찬가지입니다.

```ipython
In [275]: row["int"].dtype
Out[275]: dtype('float64')

In [276]: df_orig["int"].dtype
Out[276]: dtype('int64')
```

행을 반복하면서 dtype을 유지하려면 값의 네임드 튜플을 반환하며 일반적으로 [`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)")보다 훨씬 빠른 [`itertuples()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.itertuples.html#pandas.DataFrame.itertuples "(pandasref에서)")를 사용하는 것이 좋습니다.

예를 들어 DataFrame을 전치하는 억지스러운 방법은 다음과 같습니다.

```ipython
In [277]: df2 = pd.DataFrame({"x": [1, 2, 3], "y": [4, 5, 6]})

In [278]: print(df2)
   x  y
0  1  4
1  2  5
2  3  6

In [279]: print(df2.T)
   0  1  2
x  1  2  3
y  4  5  6

In [280]: df2_t = pd.DataFrame({idx: values for idx, values in df2.iterrows()})

In [281]: print(df2_t)
   0  1  2
x  1  2  3
y  4  5  6
```

### itertuples

[`itertuples()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.itertuples.html#pandas.DataFrame.itertuples "(pandasref에서)") 메서드는 DataFrame의 각 행에 대해 네임드 튜플을 내놓는 이터레이터를 반환합니다. 튜플의 첫 번째 요소는 행에 해당하는 인덱스 값이고, 나머지 값은 행의 값입니다.

예를 들면 다음과 같습니다.

```ipython
In [282]: for row in df.itertuples():
   .....:     print(row)
   .....: 
Pandas(Index=0, a=1, b='a')
Pandas(Index=1, a=2, b='b')
Pandas(Index=2, a=3, b='c')
```

이 메서드는 행을 Series 객체로 변환하지 않고 값을 네임드 튜플 안에 넣어 반환할 뿐입니다. 따라서 [`itertuples()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.itertuples.html#pandas.DataFrame.itertuples "(pandasref에서)")는 값의 데이터 타입을 유지하며 일반적으로 [`iterrows()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iterrows.html#pandas.DataFrame.iterrows "(pandasref에서)")보다 빠릅니다.

참고

열 이름이 유효하지 않은 Python 식별자이거나, 중복되거나, 밑줄로 시작하면 위치 이름으로 바뀝니다. 열의 수가 많으면(>255) 일반 튜플이 반환됩니다.

## .dt 접근자

`Series`가 datetime/period와 비슷한 Series라면, Series의 *값*에 대해 datetime과 비슷한 프로퍼티를 간결하게 반환하는 접근자가 있습니다. 이는 기존 Series와 인덱스가 같은 Series를 반환합니다.

```ipython
# datetime
In [283]: s = pd.Series(pd.date_range("20130101 09:10:12", periods=4))

In [284]: s
Out[284]: 
0   2013-01-01 09:10:12
1   2013-01-02 09:10:12
2   2013-01-03 09:10:12
3   2013-01-04 09:10:12
dtype: datetime64[us]

In [285]: s.dt.hour
Out[285]: 
0    9
1    9
2    9
3    9
dtype: int32

In [286]: s.dt.second
Out[286]: 
0    12
1    12
2    12
3    12
dtype: int32

In [287]: s.dt.day
Out[287]: 
0    1
1    2
2    3
3    4
dtype: int32
```

따라서 다음과 같은 멋진 표현식을 쓸 수 있습니다.

```ipython
In [288]: s[s.dt.day == 2]
Out[288]: 
1   2013-01-02 09:10:12
dtype: datetime64[us]
```

시간대 정보가 있는 변환을 쉽게 할 수 있습니다.

```ipython
In [289]: stz = s.dt.tz_localize("US/Eastern")

In [290]: stz
Out[290]: 
0   2013-01-01 09:10:12-05:00
1   2013-01-02 09:10:12-05:00
2   2013-01-03 09:10:12-05:00
3   2013-01-04 09:10:12-05:00
dtype: datetime64[us, US/Eastern]

In [291]: stz.dt.tz
Out[291]: zoneinfo.ZoneInfo(key='US/Eastern')
```

이러한 종류의 연산을 연결할 수도 있습니다.

```ipython
In [292]: s.dt.tz_localize("UTC").dt.tz_convert("US/Eastern")
Out[292]: 
0   2013-01-01 04:10:12-05:00
1   2013-01-02 04:10:12-05:00
2   2013-01-03 04:10:12-05:00
3   2013-01-04 04:10:12-05:00
dtype: datetime64[us, US/Eastern]
```

표준 [`strftime()`](../../python/library/datetime.md#datetime.datetime.strftime "(in Python v3.15)")과 같은 형식을 지원하는 [`Series.dt.strftime()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dt.strftime.html#pandas.Series.dt.strftime "(pandasref에서)")으로 datetime 값을 문자열로 형식화할 수도 있습니다.

```ipython
# DatetimeIndex
In [293]: s = pd.Series(pd.date_range("20130101", periods=4))

In [294]: s
Out[294]: 
0   2013-01-01
1   2013-01-02
2   2013-01-03
3   2013-01-04
dtype: datetime64[us]

In [295]: s.dt.strftime("%Y/%m/%d")
Out[295]: 
0    2013/01/01
1    2013/01/02
2    2013/01/03
3    2013/01/04
dtype: str
```

```ipython
# PeriodIndex
In [296]: s = pd.Series(pd.period_range("20130101", periods=4))

In [297]: s
Out[297]: 
0    2013-01-01
1    2013-01-02
2    2013-01-03
3    2013-01-04
dtype: period[D]

In [298]: s.dt.strftime("%Y/%m/%d")
Out[298]: 
0    2013/01/01
1    2013/01/02
2    2013/01/03
3    2013/01/04
dtype: str
```

`.dt` 접근자는 period와 timedelta dtype에서도 동작합니다.

```ipython
# period
In [299]: s = pd.Series(pd.period_range("20130101", periods=4, freq="D"))

In [300]: s
Out[300]: 
0    2013-01-01
1    2013-01-02
2    2013-01-03
3    2013-01-04
dtype: period[D]

In [301]: s.dt.year
Out[301]: 
0    2013
1    2013
2    2013
3    2013
dtype: int64

In [302]: s.dt.day
Out[302]: 
0    1
1    2
2    3
3    4
dtype: int64
```

```ipython
# timedelta
In [303]: s = pd.Series(pd.timedelta_range("1 day 00:00:05", periods=4, freq="s"))

In [304]: s
Out[304]: 
0   1 days 00:00:05
1   1 days 00:00:06
2   1 days 00:00:07
3   1 days 00:00:08
dtype: timedelta64[us]

In [305]: s.dt.days
Out[305]: 
0    1
1    1
2    1
3    1
dtype: int64

In [306]: s.dt.seconds
Out[306]: 
0    5
1    6
2    7
3    8
dtype: int32

In [307]: s.dt.components
Out[307]: 
   days  hours  minutes  seconds  milliseconds  microseconds  nanoseconds
0     1      0        0        5             0             0            0
1     1      0        0        6             0             0            0
2     1      0        0        7             0             0            0
3     1      0        0        8             0             0            0
```

참고

datetime과 비슷하지 않은 값으로 접근하면 `Series.dt`는 `TypeError`를 발생시킵니다.

## 벡터화된 문자열 메서드

Series에는 배열의 각 요소를 쉽게 처리할 수 있는 문자열 처리 메서드가 갖춰져 있습니다. 가장 중요한 점은 아마도 이 메서드들이 결측/NA 값을 자동으로 제외한다는 것입니다. Series의 `str` 어트리뷰트로 접근하며, 일반적으로 이름이 대응하는 (스칼라) 내장 문자열 메서드와 같습니다. 예를 들면 다음과 같습니다.

> ```ipython
> In [308]: s = pd.Series(
>    .....:     ["A", "B", "C", "Aaba", "Baca", np.nan, "CABA", "dog", "cat"], dtype="string"
>    .....: )
>    .....: 
>
> In [309]: s.str.lower()
> Out[309]: 
> 0       a
> 1       b
> 2       c
> 3    aaba
> 4    baca
> 5    <NA>
> 6    caba
> 7     dog
> 8     cat
> dtype: string
> ```

강력한 패턴 일치 메서드도 제공되지만, 패턴 일치는 일반적으로 기본값으로 [정규 표현식](https://docs.python.org/3/library/re.html)을 사용한다는(일부 경우에는 항상 사용한다는) 점에 유의하세요.

참고

pandas 1.0 이전에는 문자열 메서드를 `object` dtype의 `Series`에서만 사용할 수 있었습니다. pandas 1.0에서 문자열 전용인 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")이 추가되었습니다. 자세한 내용은 [텍스트 데이터 타입](text.md#text-types)를 참고하세요.

전체 설명은 [벡터화된 문자열 메서드](text.md#text-string-methods)를 참고하세요.

## 정렬

pandas는 세 가지 정렬을 지원합니다. 인덱스 레이블로 정렬, 열 값으로 정렬, 둘을 조합한 정렬입니다.

### 인덱스로 정렬

[`Series.sort_index()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_index.html#pandas.Series.sort_index "(pandasref에서)")와 [`DataFrame.sort_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_index.html#pandas.DataFrame.sort_index "(pandasref에서)") 메서드는 pandas 객체를 인덱스 레벨로 정렬하는 데 사용합니다.

```ipython
In [310]: df = pd.DataFrame(
   .....:     {
   .....:         "one": pd.Series(np.random.randn(3), index=["a", "b", "c"]),
   .....:         "two": pd.Series(np.random.randn(4), index=["a", "b", "c", "d"]),
   .....:         "three": pd.Series(np.random.randn(3), index=["b", "c", "d"]),
   .....:     }
   .....: )
   .....: 

In [311]: unsorted_df = df.reindex(
   .....:     index=["a", "d", "c", "b"], columns=["three", "two", "one"]
   .....: )
   .....: 

In [312]: unsorted_df
Out[312]: 
      three       two       one
a       NaN -1.152244  0.562973
d -0.252916 -0.109597       NaN
c  1.273388 -0.167123  0.640382
b -0.098217  0.009797 -1.299504

# DataFrame
In [313]: unsorted_df.sort_index()
Out[313]: 
      three       two       one
a       NaN -1.152244  0.562973
b -0.098217  0.009797 -1.299504
c  1.273388 -0.167123  0.640382
d -0.252916 -0.109597       NaN

In [314]: unsorted_df.sort_index(ascending=False)
Out[314]: 
      three       two       one
d -0.252916 -0.109597       NaN
c  1.273388 -0.167123  0.640382
b -0.098217  0.009797 -1.299504
a       NaN -1.152244  0.562973

In [315]: unsorted_df.sort_index(axis=1)
Out[315]: 
        one     three       two
a  0.562973       NaN -1.152244
d       NaN -0.252916 -0.109597
c  0.640382  1.273388 -0.167123
b -1.299504 -0.098217  0.009797

# Series
In [316]: unsorted_df["three"].sort_index()
Out[316]: 
a         NaN
b   -0.098217
c    1.273388
d   -0.252916
Name: three, dtype: float64
```

인덱스로 정렬할 때는 정렬할 인덱스에 적용할 콜러블 함수를 받는 `key` 매개변수도 지원합니다. `MultiIndex` 객체에서 key는 `level`로 지정한 레벨에 레벨별로 적용됩니다.

```ipython
In [317]: s1 = pd.DataFrame({"a": ["B", "a", "C"], "b": [1, 2, 3], "c": [2, 3, 4]}).set_index(
   .....:     list("ab")
   .....: )
   .....: 

In [318]: s1
Out[318]: 
     c
a b   
B 1  2
a 2  3
C 3  4
```

```ipython
In [319]: s1.sort_index(level="a")
Out[319]: 
     c
a b   
B 1  2
C 3  4
a 2  3

In [320]: s1.sort_index(level="a", key=lambda idx: idx.str.lower())
Out[320]: 
     c
a b   
a 2  3
B 1  2
C 3  4
```

값에 대한 key 정렬에 관한 정보는 [값 정렬](#basics-sort-value-key)을 참고하세요.

### 값으로 정렬

[`Series.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sort_values.html#pandas.Series.sort_values "(pandasref에서)") 메서드는 `Series`를 값으로 정렬하는 데 사용합니다. [`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)") 메서드는 `DataFrame`을 열 값이나 행 값으로 정렬하는 데 사용합니다. [`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)")의 선택적 매개변수 `by`로 정렬 순서를 결정하는 데 사용할 하나 이상의 열을 지정할 수 있습니다.

```ipython
In [321]: df1 = pd.DataFrame(
   .....:     {"one": [2, 1, 1, 1], "two": [1, 3, 2, 4], "three": [5, 4, 3, 2]}
   .....: )
   .....: 

In [322]: df1.sort_values(by="two")
Out[322]: 
   one  two  three
0    2    1      5
2    1    2      3
1    1    3      4
3    1    4      2
```

`by` 매개변수는 열 이름의 리스트를 받을 수 있습니다. 예를 들면 다음과 같습니다.

```ipython
In [323]: df1[["one", "two", "three"]].sort_values(by=["one", "two"])
Out[323]: 
   one  two  three
2    1    2      3
1    1    3      4
3    1    4      2
0    2    1      5
```

이 메서드들은 `na_position` 인수로 NA 값을 특별하게 처리합니다.

```ipython
In [324]: s[2] = np.nan

In [325]: s.sort_values()
Out[325]: 
0       A
3    Aaba
1       B
4    Baca
6    CABA
8     cat
7     dog
2    <NA>
5    <NA>
dtype: string

In [326]: s.sort_values(na_position="first")
Out[326]: 
2    <NA>
5    <NA>
0       A
3    Aaba
1       B
4    Baca
6    CABA
8     cat
7     dog
dtype: string
```

정렬은 정렬할 값에 적용할 콜러블 함수를 받는 `key` 매개변수도 지원합니다.

```ipython
In [327]: s1 = pd.Series(["B", "a", "C"])
```

```ipython
In [328]: s1.sort_values()
Out[328]: 
0    B
2    C
1    a
dtype: str

In [329]: s1.sort_values(key=lambda x: x.str.lower())
Out[329]: 
1    a
0    B
2    C
dtype: str
```

`key`에는 값의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 전달되며, 변환된 값을 담은 같은 형상의 `Series`나 배열을 반환해야 합니다. `DataFrame` 객체에서는 key가 열별로 적용되므로 key는 여전히 Series를 받아 Series를 반환해야 합니다. 예를 들면 다음과 같습니다.

```ipython
In [330]: df = pd.DataFrame({"a": ["B", "a", "C"], "b": [1, 2, 3]})
```

```ipython
In [331]: df.sort_values(by="a")
Out[331]: 
   a  b
0  B  1
2  C  3
1  a  2

In [332]: df.sort_values(by="a", key=lambda col: col.str.lower())
Out[332]: 
   a  b
1  a  2
0  B  1
2  C  3
```

각 열의 이름이나 타입을 사용해 열마다 다른 함수를 적용할 수 있습니다.

### 인덱스와 값으로 정렬

[`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)")의 `by` 매개변수로 전달한 문자열은 열이나 인덱스 레벨 이름을 가리킬 수 있습니다.

```ipython
# Build MultiIndex
In [333]: idx = pd.MultiIndex.from_tuples(
   .....:     [("a", 1), ("a", 2), ("a", 2), ("b", 2), ("b", 1), ("b", 1)]
   .....: )
   .....: 

In [334]: idx.names = ["first", "second"]

# Build DataFrame
In [335]: df_multi = pd.DataFrame({"A": np.arange(6, 0, -1)}, index=idx)

In [336]: df_multi
Out[336]: 
              A
first second   
a     1       6
      2       5
      2       4
b     2       3
      1       2
      1       1
```

‘second’(인덱스)와 ‘A’(열)로 정렬합니다

```ipython
In [337]: df_multi.sort_values(by=["second", "A"])
Out[337]: 
              A
first second   
b     1       1
      1       2
a     1       6
b     2       3
a     2       4
      2       5
```

참고

문자열이 열 이름과 인덱스 레벨 이름 모두와 일치하면 경고가 발생하고 열이 우선합니다. 향후 버전에서는 모호성 오류가 발생할 것입니다.

### searchsorted

Series에는 [`numpy.ndarray.searchsorted()`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.searchsorted.html#numpy.ndarray.searchsorted "(numpyref에서)")와 비슷하게 동작하는 [`searchsorted()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.searchsorted.html#pandas.Series.searchsorted "(pandasref에서)") 메서드가 있습니다.

```ipython
In [338]: ser = pd.Series([1, 2, 3])

In [339]: ser.searchsorted([0, 3])
Out[339]: array([0, 2])

In [340]: ser.searchsorted([0, 4])
Out[340]: array([0, 3])

In [341]: ser.searchsorted([1, 3], side="right")
Out[341]: array([1, 3])

In [342]: ser.searchsorted([1, 3], side="left")
Out[342]: array([0, 2])

In [343]: ser = pd.Series([3, 1, 2])

In [344]: ser.searchsorted([0, 3], sorter=np.argsort(ser))
Out[344]: array([0, 2])
```

### 가장 작은 값 / 가장 큰 값

`Series`에는 가장 작거나 가장 큰 \(n\)개의 값을 반환하는 [`nsmallest()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nsmallest.html#pandas.Series.nsmallest "(pandasref에서)")와 [`nlargest()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.nlargest.html#pandas.Series.nlargest "(pandasref에서)") 메서드가 있습니다. 큰 `Series`에서는 전체 Series를 정렬하고 결과에 `head(n)`을 호출하는 것보다 훨씬 빠를 수 있습니다.

```ipython
In [345]: s = pd.Series(np.random.permutation(10))

In [346]: s
Out[346]: 
0    2
1    0
2    3
3    7
4    1
5    5
6    9
7    6
8    8
9    4
dtype: int64

In [347]: s.sort_values()
Out[347]: 
1    0
4    1
0    2
2    3
9    4
5    5
7    6
3    7
8    8
6    9
dtype: int64

In [348]: s.nsmallest(3)
Out[348]: 
1    0
4    1
0    2
dtype: int64

In [349]: s.nlargest(3)
Out[349]: 
6    9
8    8
3    7
dtype: int64
```

`DataFrame`에도 `nlargest`와 `nsmallest` 메서드가 있습니다.

```ipython
In [350]: df = pd.DataFrame(
   .....:     {
   .....:         "a": [-2, -1, 1, 10, 8, 11, -1],
   .....:         "b": list("abdceff"),
   .....:         "c": [1.0, 2.0, 4.0, 3.2, np.nan, 3.0, 4.0],
   .....:     }
   .....: )
   .....: 

In [351]: df.nlargest(3, "a")
Out[351]: 
    a  b    c
5  11  f  3.0
3  10  c  3.2
4   8  e  NaN

In [352]: df.nlargest(5, ["a", "c"])
Out[352]: 
    a  b    c
5  11  f  3.0
3  10  c  3.2
4   8  e  NaN
2   1  d  4.0
6  -1  f  4.0

In [353]: df.nsmallest(3, "a")
Out[353]: 
   a  b    c
0 -2  a  1.0
1 -1  b  2.0
6 -1  f  4.0

In [354]: df.nsmallest(5, ["a", "c"])
Out[354]: 
   a  b    c
0 -2  a  1.0
1 -1  b  2.0
6 -1  f  4.0
2  1  d  4.0
4  8  e  NaN
```

### MultiIndex 열로 정렬하기

열이 MultiIndex이면 정렬을 명시적으로 지정하고 `by`에 모든 레벨을 완전히 지정해야 합니다.

```ipython
In [355]: df1.columns = pd.MultiIndex.from_tuples(
   .....:     [("a", "one"), ("a", "two"), ("b", "three")]
   .....: )
   .....: 

In [356]: df1.sort_values(by=("a", "two"))
Out[356]: 
    a         b
  one two three
0   2   1     5
2   1   2     3
1   1   3     4
3   1   4     2
```

## 복사

pandas 객체의 [`copy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.copy.html#pandas.DataFrame.copy "(pandasref에서)") 메서드는 내부 데이터를 복사해(단, 축 인덱스는 불변이므로 복사하지 않음) 새 객체를 반환합니다. **객체를 복사해야 하는 경우는 드물다는 점**에 유의하세요. 예를 들어 DataFrame을 *제자리에서* 변경하는 방법은 몇 가지뿐입니다.

- 열을 삽입, 삭제, 수정하기.
- `index`나 `columns` 어트리뷰트에 할당하기.
- 동종 데이터의 경우 `values` 어트리뷰트나 고급 인덱싱으로 값을 직접 수정하기.

분명히 말하자면, 데이터를 수정하는 부수 효과가 있는 pandas 메서드는 없습니다. 거의 모든 메서드가 새 객체를 반환하고 원래 객체는 건드리지 않습니다. 데이터가 수정되었다면 여러분이 명시적으로 그렇게 했기 때문입니다.

## dtypes

대부분의 경우 pandas는 Series나 DataFrame의 개별 열에 NumPy 배열과 dtype을 사용합니다. NumPy는 `float`, `int`, `bool`, `timedelta64[ns]`, `datetime64[ns]`를 지원합니다(NumPy는 시간대 정보가 있는 datetime을 지원하지 않습니다).

pandas와 서드 파티 라이브러리는 몇몇 부분에서 NumPy의 타입 시스템을 *확장*합니다. 이 절에서는 pandas가 내부적으로 만든 확장을 설명합니다. pandas와 함께 동작하는 자신만의 확장을 작성하는 방법은 [Extension types](https://pandas.pydata.org/docs/development/extending.html#extending-extension-types "(pandasref에서)")를 참고하세요. 확장을 구현한 서드 파티 라이브러리 목록은 [생태계 페이지](https://pandas.pydata.org/community/ecosystem.html)를 참고하세요.

다음 표는 모든 pandas 확장 타입을 나열합니다. `dtype` 인수가 필요한 메서드에서는 표시된 대로 문자열을 지정할 수 있습니다. 각 타입에 관한 자세한 내용은 해당 문서 절을 참고하세요.

| 데이터 종류 | 데이터 타입 | | 스칼라 | | 배열 | 문자열 별칭 |
| --- | --- | --- | --- | --- | --- | --- |
| [시간대 정보가 있는 datetime](timeseries.md#timeseries-timezone) | [`DatetimeTZDtype`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeTZDtype.html#pandas.DatetimeTZDtype "(pandasref에서)") | | [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)") | | [`arrays.DatetimeArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.DatetimeArray.html#pandas.arrays.DatetimeArray "(pandasref에서)") | `'datetime64[ns, <tz>]'` |
| [범주형](categorical.md#categorical) | [`CategoricalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.CategoricalDtype.html#pandas.CategoricalDtype "(pandasref에서)") | | (없음) | | [`Categorical`](https://pandas.pydata.org/docs/reference/api/pandas.Categorical.html#pandas.Categorical "(pandasref에서)") | `'category'` |
| [기간(시간 범위)](timeseries.md#timeseries-periods) | [`PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html#pandas.PeriodDtype "(pandasref에서)") | | [`Period`](https://pandas.pydata.org/docs/reference/api/pandas.Period.html#pandas.Period "(pandasref에서)") | | [`arrays.PeriodArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.PeriodArray.html#pandas.arrays.PeriodArray "(pandasref에서)") `'Period[<freq>]'` | `'period[<freq>]'`, |
| [희소](sparse.md#sparse) | [`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)") | | (없음) | | [`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)") | `'Sparse'`, `'Sparse[int]'`, `'Sparse[float]'` |
| [구간](advanced.md#advanced-intervalindex) | [`IntervalDtype`](https://pandas.pydata.org/docs/reference/api/pandas.IntervalDtype.html#pandas.IntervalDtype "(pandasref에서)") | | [`Interval`](https://pandas.pydata.org/docs/reference/api/pandas.Interval.html#pandas.Interval "(pandasref에서)") | | [`arrays.IntervalArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntervalArray.html#pandas.arrays.IntervalArray "(pandasref에서)") | `'interval'`, `'Interval'`, `'Interval[<numpy_dtype>]'`, `'Interval[datetime64[ns, <tz>]]'`, `'Interval[timedelta64[<freq>]]'` |
| [널 허용 정수](integer_na.md#integer-na) | [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)"), … | | (없음) | | [`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)") | `'Int8'`, `'Int16'`, `'Int32'`, `'Int64'`, `'UInt8'`, `'UInt16'`, `'UInt32'`, `'UInt64'` |
| [널 허용 부동소수점](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-float-na "(pandasref에서)") | [`Float64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float64Dtype.html#pandas.Float64Dtype "(pandasref에서)"), … | | (없음) | | [`arrays.FloatingArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.FloatingArray.html#pandas.arrays.FloatingArray "(pandasref에서)") | `'Float32'`, `'Float64'` |
| [문자열](text.md#text) | [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)") | | [`str`](../../python/builtins/stdtypes.md#str "(in Python v3.15)") | | [`arrays.StringArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.StringArray.html#pandas.arrays.StringArray "(pandasref에서)") | `'string'` |
| [불리언(NA 포함)](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-bool "(pandasref에서)") | [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)") | | [`bool`](../../python/builtins/functions.md#bool "(in Python v3.15)") | | [`arrays.BooleanArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.BooleanArray.html#pandas.arrays.BooleanArray "(pandasref에서)") | `'boolean'` |

pandas에는 문자열을 저장하는 두 가지 방법이 있습니다.

1. 문자열을 포함한 모든 Python 객체를 담을 수 있는 `object` dtype.
2. 문자열 전용인 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)").

일반적으로 [`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)")을 사용하는 것을 권장합니다. 자세한 내용은 [텍스트 데이터 타입](text.md#text-types)를 참고하세요.

마지막으로 임의의 객체는 `object` dtype으로 저장할 수 있지만, (성능과 다른 라이브러리 및 메서드와의 상호 운용을 위해) 가능한 한 피해야 합니다. [object 변환](#basics-object-conversion)을 참고하세요.

DataFrame의 편리한 [`dtypes`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dtypes.html#pandas.DataFrame.dtypes "(pandasref에서)") 어트리뷰트는 각 열의 데이터 타입을 담은 Series를 반환합니다.

```ipython
In [357]: dft = pd.DataFrame(
   .....:     {
   .....:         "A": np.random.rand(3),
   .....:         "B": 1,
   .....:         "C": "foo",
   .....:         "D": pd.Timestamp("20010102"),
   .....:         "E": pd.Series([1.0] * 3).astype("float32"),
   .....:         "F": False,
   .....:         "G": pd.Series([1] * 3, dtype="int8"),
   .....:     }
   .....: )
   .....: 

In [358]: dft
Out[358]: 
          A  B    C          D    E      F  G
0  0.035962  1  foo 2001-01-02  1.0  False  1
1  0.701379  1  foo 2001-01-02  1.0  False  1
2  0.281885  1  foo 2001-01-02  1.0  False  1

In [359]: dft.dtypes
Out[359]: 
A           float64
B             int64
C               str
D    datetime64[us]
E           float32
F              bool
G              int8
dtype: object
```

`Series` 객체에서는 [`dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dtype.html#pandas.Series.dtype "(pandasref에서)") 어트리뷰트를 사용합니다.

```ipython
In [360]: dft["A"].dtype
Out[360]: dtype('float64')
```

pandas 객체가 *단일 열*에 여러 dtype의 데이터를 담고 있으면, 열의 dtype은 모든 데이터 타입을 수용할 수 있도록 선택됩니다(`object`가 가장 일반적입니다).

```ipython
# these ints are coerced to floats
In [361]: pd.Series([1, 2, 3, 4, 5, 6.0])
Out[361]: 
0    1.0
1    2.0
2    3.0
3    4.0
4    5.0
5    6.0
dtype: float64

# string data forces an ``object`` dtype
In [362]: pd.Series([1, 2, 3, 6.0, "foo"])
Out[362]: 
0      1
1      2
2      3
3    6.0
4    foo
dtype: object
```

`DataFrame`에서 각 타입의 열 개수는 `DataFrame.dtypes.value_counts()`를 호출해 구할 수 있습니다.

```ipython
In [363]: dft.dtypes.value_counts()
Out[363]: 
float64           1
int64             1
str               1
datetime64[us]    1
float32           1
bool              1
int8              1
Name: count, dtype: int64
```

숫자 dtype은 전파되며 DataFrame에서 공존할 수 있습니다. dtype을 전달하면(`dtype` 키워드로 직접 전달하든, 전달한 `ndarray`나 전달한 `Series`를 통해서든) DataFrame 연산에서 유지됩니다. 또한 서로 다른 숫자 dtype은 합쳐지지 **않습니다**. 다음 예제가 감을 잡게 해 줄 것입니다.

```ipython
In [364]: df1 = pd.DataFrame(np.random.randn(8, 1), columns=["A"], dtype="float64")

In [365]: df1
Out[365]: 
          A
0  0.224364
1  1.890546
2  0.182879
3  0.787847
4 -0.188449
5  0.667715
6 -0.011736
7 -0.399073

In [366]: df1.dtypes
Out[366]: 
A    float64
dtype: object

In [367]: df2 = pd.DataFrame(
   .....:     {
   .....:         "A": pd.Series(np.random.randn(8), dtype="float32"),
   .....:         "B": pd.Series(np.random.randn(8)),
   .....:         "C": pd.Series(np.random.randint(0, 255, size=8), dtype="uint8"),  # [0,255] (range of uint8)
   .....:     }
   .....: )
   .....: 

In [368]: df2
Out[368]: 
          A         B    C
0  0.823270  0.256090   26
1  1.607861  1.426469   86
2 -0.333669 -0.416203   46
3 -0.063467  1.139976  212
4 -1.014637 -1.193477   26
5  0.678758  0.096706    7
6 -0.040865 -1.956850  184
7 -0.357346 -0.714337  206

In [369]: df2.dtypes
Out[369]: 
A    float32
B    float64
C      uint8
dtype: object
```

### 기본값

플랫폼(32비트 또는 64비트)에 *관계없이* 기본적으로 정수 타입은 `int64`이고 부동소수점 타입은 `float64`입니다. 다음은 모두 `int64` dtype이 됩니다.

```ipython
In [370]: pd.DataFrame([1, 2], columns=["a"]).dtypes
Out[370]: 
a    int64
dtype: object

In [371]: pd.DataFrame({"a": [1, 2]}).dtypes
Out[371]: 
a    int64
dtype: object

In [372]: pd.DataFrame({"a": 1}, index=list(range(2))).dtypes
Out[372]: 
a    int64
dtype: object
```

Numpy는 배열을 만들 때 *플랫폼에 따라 달라지는* 타입을 선택한다는 점에 유의하세요. 다음은 32비트 플랫폼에서 `int32`가 **됩니다**.

```ipython
In [373]: frame = pd.DataFrame(np.array([1, 2]))
```

### 업캐스팅

타입은 다른 타입과 결합될 때 *업캐스팅*될 수 있습니다. 즉 현재 타입에서 승격됩니다(예: `int`에서 `float`으로).

```ipython
In [374]: df3 = df1.reindex_like(df2).fillna(value=0.0) + df2

In [375]: df3
Out[375]: 
          A         B      C
0  1.047634  0.256090   26.0
1  3.498407  1.426469   86.0
2 -0.150790 -0.416203   46.0
3  0.724380  1.139976  212.0
4 -1.203087 -1.193477   26.0
5  1.346474  0.096706    7.0
6 -0.052601 -1.956850  184.0
7 -0.756419 -0.714337  206.0

In [376]: df3.dtypes
Out[376]: 
A    float64
B    float64
C    float64
dtype: object
```

[`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")는 dtype들의 *최소 공통분모*, 즉 결과로 나오는 동종 dtype NumPy 배열에서 **모든** 타입을 수용할 수 있는 dtype을 반환합니다. 이로 인해 *업캐스팅*이 일어날 수 있습니다.

```ipython
In [377]: df3.to_numpy().dtype
Out[377]: dtype('float64')
```

### astype

[`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)") 메서드로 dtype을 다른 dtype으로 명시적으로 변환할 수 있습니다. dtype이 바뀌지 않더라도 기본적으로 사본을 반환합니다(이 동작을 바꾸려면 `copy=False`를 전달하세요). 또한 astype 연산이 유효하지 않으면 예외가 발생합니다.

업캐스팅은 항상 **NumPy** 규칙을 따릅니다. 연산에 서로 다른 두 dtype이 관련되면 더 *일반적인* 쪽이 연산의 결과로 사용됩니다.

```ipython
In [378]: df3
Out[378]: 
          A         B      C
0  1.047634  0.256090   26.0
1  3.498407  1.426469   86.0
2 -0.150790 -0.416203   46.0
3  0.724380  1.139976  212.0
4 -1.203087 -1.193477   26.0
5  1.346474  0.096706    7.0
6 -0.052601 -1.956850  184.0
7 -0.756419 -0.714337  206.0

In [379]: df3.dtypes
Out[379]: 
A    float64
B    float64
C    float64
dtype: object

# conversion of dtypes
In [380]: df3.astype("float32").dtypes
Out[380]: 
A    float32
B    float32
C    float32
dtype: object
```

[`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)")으로 일부 열을 지정한 타입으로 변환합니다.

```ipython
In [381]: dft = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6], "c": [7, 8, 9]})

In [382]: dft[["a", "b"]] = dft[["a", "b"]].astype(np.uint8)

In [383]: dft
Out[383]: 
   a  b  c
0  1  4  7
1  2  5  8
2  3  6  9

In [384]: dft.dtypes
Out[384]: 
a    uint8
b    uint8
c    int64
dtype: object
```

[`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)")에 딕셔너리를 전달해 특정 열을 특정 dtype으로 변환합니다.

```ipython
In [385]: dft1 = pd.DataFrame({"a": [1, 0, 1], "b": [4, 5, 6], "c": [7, 8, 9]})

In [386]: dft1 = dft1.astype({"a": np.bool_, "c": np.float64})

In [387]: dft1
Out[387]: 
       a  b    c
0   True  4  7.0
1  False  5  8.0
2   True  6  9.0

In [388]: dft1.dtypes
Out[388]: 
a       bool
b      int64
c    float64
dtype: object
```

참고

[`astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)")과 [`loc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html#pandas.DataFrame.loc "(pandasref에서)")를 사용해 일부 열을 지정한 타입으로 변환하려고 하면 업캐스팅이 일어납니다.

[`loc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html#pandas.DataFrame.loc "(pandasref에서)")는 할당하는 값을 현재 dtype에 맞추려고 하는 반면, `[]`는 오른쪽의 dtype을 취해 덮어씁니다. 따라서 다음 코드는 의도하지 않은 결과를 냅니다.

```ipython
In [389]: dft = pd.DataFrame({"a": [1, 2, 3], "b": [4, 5, 6], "c": [7, 8, 9]})

In [390]: dft.loc[:, ["a", "b"]].astype(np.uint8).dtypes
Out[390]: 
a    uint8
b    uint8
dtype: object

In [391]: dft.loc[:, ["a", "b"]] = dft.loc[:, ["a", "b"]].astype(np.uint8)

In [392]: dft.dtypes
Out[392]: 
a    int64
b    int64
c    int64
dtype: object
```

### object 변환

pandas는 `object` dtype에서 다른 타입으로의 변환을 강제하는 여러 함수를 제공합니다. 데이터가 이미 올바른 타입이지만 `object` 배열에 저장되어 있는 경우, [`DataFrame.infer_objects()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.infer_objects.html#pandas.DataFrame.infer_objects "(pandasref에서)")와 [`Series.infer_objects()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.infer_objects.html#pandas.Series.infer_objects "(pandasref에서)") 메서드를 사용해 올바른 타입으로 부드럽게 변환할 수 있습니다.

> ```ipython
> In [393]: import datetime
>
> In [394]: df = pd.DataFrame(
>    .....:     [
>    .....:         [1, 2],
>    .....:         ["a", "b"],
>    .....:         [datetime.datetime(2016, 3, 2), datetime.datetime(2016, 3, 2)],
>    .....:     ]
>    .....: )
>    .....: 
>
> In [395]: df = df.T
>
> In [396]: df
> Out[396]: 
>    0  1                    2
> 0  1  a  2016-03-02 00:00:00
> 1  2  b  2016-03-02 00:00:00
>
> In [397]: df.dtypes
> Out[397]: 
> 0    object
> 1    object
> 2    object
> dtype: object
> ```

데이터를 전치했기 때문에 원래 추론에서는 모든 열이 object로 저장되었으며, `infer_objects`가 이를 바로잡습니다.

> ```ipython
> In [398]: df.infer_objects().dtypes
> Out[398]: 
> 0             int64
> 1               str
> 2    datetime64[us]
> dtype: object
> ```

1차원 object 배열이나 스칼라에 대해 객체를 지정한 타입으로 강제 변환하는 다음 함수를 사용할 수 있습니다.

- [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")(숫자 dtype으로 변환)

  ```ipython
  In [399]: m = ["1.1", 2, 3]

  In [400]: pd.to_numeric(m)
  Out[400]: array([1.1, 2. , 3. ])
  ```
- [`to_datetime()`](https://pandas.pydata.org/docs/reference/api/pandas.to_datetime.html#pandas.to_datetime "(pandasref에서)")(datetime 객체로 변환)

  ```ipython
  In [401]: import datetime

  In [402]: m = ["2016-07-09", datetime.datetime(2016, 3, 2)]

  In [403]: pd.to_datetime(m)
  Out[403]: DatetimeIndex(['2016-07-09', '2016-03-02'], dtype='datetime64[us]', freq=None)
  ```
- [`to_timedelta()`](https://pandas.pydata.org/docs/reference/api/pandas.to_timedelta.html#pandas.to_timedelta "(pandasref에서)")(timedelta 객체로 변환)

  ```ipython
  In [404]: m = ["5us", pd.Timedelta("1day")]

  In [405]: pd.to_timedelta(m)
  Out[405]: 
  TimedeltaIndex(['0 days 00:00:00.000005', '1 days 00:00:00.000000'],
                 dtype='timedelta64[us]', freq=None)
  ```

변환을 강제하려면 원하는 dtype이나 객체로 변환할 수 없는 요소를 pandas가 어떻게 처리할지 지정하는 `errors` 인수를 전달할 수 있습니다. 기본값은 `errors='raise'`로, 변환 과정에서 마주친 모든 오류가 발생합니다. 그러나 `errors='coerce'`이면 이러한 오류를 무시하고 문제가 있는 요소를 `pd.NaT`(datetime과 timedelta의 경우)나 `np.nan`(숫자의 경우)으로 변환합니다. 이는 읽어 들이는 데이터가 대부분 원하는 dtype(예: 숫자, datetime)이지만 가끔 맞지 않는 요소가 섞여 있고 이를 결측으로 나타내고 싶을 때 유용할 수 있습니다.

```ipython
In [406]: import datetime

In [407]: m = ["apple", datetime.datetime(2016, 3, 2)]

In [408]: pd.to_datetime(m, errors="coerce")
Out[408]: DatetimeIndex(['NaT', '2016-03-02'], dtype='datetime64[us]', freq=None)

In [409]: m = ["apple", 2, 3]

In [410]: pd.to_numeric(m, errors="coerce")
Out[410]: array([nan,  2.,  3.])

In [411]: m = ["apple", pd.Timedelta("1day")]

In [412]: pd.to_timedelta(m, errors="coerce")
Out[412]: TimedeltaIndex([NaT, '1 days'], dtype='timedelta64[us]', freq=None)
```

객체 변환 외에도 [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")은 또 다른 인수 `downcast`를 제공합니다. 이는 새로(또는 이미) 숫자가 된 데이터를 더 작은 dtype으로 다운캐스팅하는 옵션으로, 메모리를 절약할 수 있습니다.

```ipython
In [413]: m = ["1", 2, 3]

In [414]: pd.to_numeric(m, downcast="integer")  # smallest signed int dtype
Out[414]: array([1, 2, 3], dtype=int8)

In [415]: pd.to_numeric(m, downcast="signed")  # same as 'integer'
Out[415]: array([1, 2, 3], dtype=int8)

In [416]: pd.to_numeric(m, downcast="unsigned")  # smallest unsigned int dtype
Out[416]: array([1, 2, 3], dtype=uint8)

In [417]: pd.to_numeric(m, downcast="float")  # smallest float dtype
Out[417]: array([1., 2., 3.], dtype=float32)
```

이 메서드들은 1차원 배열, 리스트, 스칼라에만 적용되므로 DataFrame 같은 다차원 객체에 직접 사용할 수 없습니다. 그러나 [`apply()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.apply.html#pandas.DataFrame.apply "(pandasref에서)")를 사용하면 각 열에 함수를 효율적으로 “적용”할 수 있습니다.

```ipython
In [418]: import datetime

In [419]: df = pd.DataFrame([["2016-07-09", datetime.datetime(2016, 3, 2)]] * 2, dtype="O")

In [420]: df
Out[420]: 
            0                    1
0  2016-07-09  2016-03-02 00:00:00
1  2016-07-09  2016-03-02 00:00:00

In [421]: df.apply(pd.to_datetime)
Out[421]: 
           0          1
0 2016-07-09 2016-03-02
1 2016-07-09 2016-03-02

In [422]: df = pd.DataFrame([["1.1", 2, 3]] * 2, dtype="O")

In [423]: df
Out[423]: 
     0  1  2
0  1.1  2  3
1  1.1  2  3

In [424]: df.apply(pd.to_numeric)
Out[424]: 
     0  1  2
0  1.1  2  3
1  1.1  2  3

In [425]: df = pd.DataFrame([["5us", pd.Timedelta("1day")]] * 2, dtype="O")

In [426]: df
Out[426]: 
     0                1
0  5us  1 days 00:00:00
1  5us  1 days 00:00:00

In [427]: df.apply(pd.to_timedelta)
Out[427]: 
                       0      1
0 0 days 00:00:00.000005 1 days
1 0 days 00:00:00.000005 1 days
```

### 주의할 점

`integer` 타입 데이터에 선택 연산을 수행하면 데이터가 쉽게 `floating`으로 업캐스팅될 수 있습니다. `nans`가 생기지 않는 경우에는 입력 데이터의 dtype이 유지됩니다. [정수 NA 지원](gotchas.md#gotchas-intna)도 참고하세요.

```ipython
In [428]: dfi = df3.astype("int32")

In [429]: dfi["E"] = 1

In [430]: dfi
Out[430]: 
   A  B    C  E
0  1  0   26  1
1  3  1   86  1
2  0  0   46  1
3  0  1  212  1
4 -1 -1   26  1
5  1  0    7  1
6  0 -1  184  1
7  0  0  206  1

In [431]: dfi.dtypes
Out[431]: 
A    int32
B    int32
C    int32
E    int64
dtype: object

In [432]: casted = dfi[dfi > 0]

In [433]: casted
Out[433]: 
     A    B    C  E
0  1.0  NaN   26  1
1  3.0  1.0   86  1
2  NaN  NaN   46  1
3  NaN  1.0  212  1
4  NaN  NaN   26  1
5  1.0  NaN    7  1
6  NaN  NaN  184  1
7  NaN  NaN  206  1

In [434]: casted.dtypes
Out[434]: 
A    float64
B    float64
C      int32
E      int64
dtype: object
```

반면 float dtype은 바뀌지 않습니다.

```ipython
In [435]: dfa = df3.copy()

In [436]: dfa["A"] = dfa["A"].astype("float32")

In [437]: dfa.dtypes
Out[437]: 
A    float32
B    float64
C    float64
dtype: object

In [438]: casted = dfa[df2 > 0]

In [439]: casted
Out[439]: 
          A         B      C
0  1.047634  0.256090   26.0
1  3.498407  1.426469   86.0
2       NaN       NaN   46.0
3       NaN  1.139976  212.0
4       NaN       NaN   26.0
5  1.346474  0.096706    7.0
6       NaN       NaN  184.0
7       NaN       NaN  206.0

In [440]: casted.dtypes
Out[440]: 
A    float32
B    float64
C    float64
dtype: object
```

## `dtype`에 따라 열 선택하기

[`select_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html#pandas.DataFrame.select_dtypes "(pandasref에서)") 메서드는 `dtype`을 기준으로 한 열의 부분 선택을 구현합니다.

먼저 여러 가지 dtype이 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만들어 봅시다.

```ipython
In [441]: df = pd.DataFrame(
   .....:     {
   .....:         "string": list("abc"),
   .....:         "int64": list(range(1, 4)),
   .....:         "uint8": np.arange(3, 6).astype("u1"),
   .....:         "float64": np.arange(4.0, 7.0),
   .....:         "bool1": [True, False, True],
   .....:         "bool2": [False, True, False],
   .....:         "dates": pd.date_range("now", periods=3),
   .....:         "category": pd.Series(list("ABC")).astype("category"),
   .....:     }
   .....: )
   .....: 

In [442]: df["tdeltas"] = df.dates.diff()

In [443]: df["uint64"] = np.arange(3, 6).astype("u8")

In [444]: df["other_dates"] = pd.date_range("20130101", periods=3)

In [445]: df["tz_aware_dates"] = pd.date_range("20130101", periods=3, tz="US/Eastern")

In [446]: df
Out[446]: 
  string  int64  uint8  ...  uint64 other_dates            tz_aware_dates
0      a      1      3  ...       3  2013-01-01 2013-01-01 00:00:00-05:00
1      b      2      4  ...       4  2013-01-02 2013-01-02 00:00:00-05:00
2      c      3      5  ...       5  2013-01-03 2013-01-03 00:00:00-05:00

[3 rows x 12 columns]
```

dtype은 다음과 같습니다.

```ipython
In [447]: df.dtypes
Out[447]: 
string                                   str
int64                                  int64
uint8                                  uint8
float64                              float64
bool1                                   bool
bool2                                   bool
dates                         datetime64[us]
category                            category
tdeltas                      timedelta64[us]
uint64                                uint64
other_dates                   datetime64[us]
tz_aware_dates    datetime64[us, US/Eastern]
dtype: object
```

[`select_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html#pandas.DataFrame.select_dtypes "(pandasref에서)")에는 “이 dtype이 *있는* 열을 달라”(`include`)거나 “이 dtype이 *없는* 열을 달라”(`exclude`)고 말할 수 있는 두 매개변수 `include`와 `exclude`가 있습니다.

예를 들어 `bool` 열을 선택하려면 다음과 같이 합니다.

```ipython
In [448]: df.select_dtypes(include=[bool])
Out[448]: 
   bool1  bool2
0   True  False
1  False   True
2   True  False
```

[NumPy dtype 계층 구조](https://numpy.org/doc/stable/reference/arrays.scalars.html)에 있는 dtype의 이름을 전달할 수도 있습니다.

```ipython
In [449]: df.select_dtypes(include=["bool"])
Out[449]: 
   bool1  bool2
0   True  False
1  False   True
2   True  False
```

[`select_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select_dtypes.html#pandas.DataFrame.select_dtypes "(pandasref에서)")는 일반(generic) dtype에서도 동작합니다.

예를 들어 부호 없는 정수를 제외하고 모든 숫자 열과 불리언 열을 선택하려면 다음과 같이 합니다.

```ipython
In [450]: df.select_dtypes(include=["number", "bool"], exclude=["unsignedinteger"])
Out[450]: 
   int64  float64  bool1  bool2 tdeltas
0      1      4.0   True  False     NaT
1      2      5.0  False   True  1 days
2      3      6.0   True  False  1 days
```

문자열 열을 선택하려면 `str`을 포함하세요.

```ipython
In [451]: df.select_dtypes(include=[str])
Out[451]: 
  string
0      a
1      b
2      c
```

참고

이는 pandas 3.0에서 바뀐 것입니다. 이전에는 문자열이 `object` dtype 열에 저장되었으므로 `include=[object]`로 선택되었습니다. 두 버전 모두에서 동작하는 코드를 작성하는 방법에 관한 자세한 내용은 [마이그레이션 안내서](migration.md#string-migration-select-dtypes)를 참고하세요.

`numpy.number` 같은 일반 `dtype`의 모든 하위 dtype을 보려면 하위 dtype의 트리를 반환하는 함수를 정의할 수 있습니다.

```ipython
In [452]: def subdtypes(dtype):
   .....:     subs = dtype.__subclasses__()
   .....:     if not subs:
   .....:         return dtype
   .....:     return [dtype, [subdtypes(dt) for dt in subs]]
   .....:
```

모든 NumPy dtype은 `numpy.generic`의 서브클래스입니다.

```ipython
In [453]: subdtypes(np.generic)
Out[453]: 
[numpy.generic,
 [[numpy.number,
   [[numpy.integer,
     [[numpy.signedinteger,
       [numpy.int8,
        numpy.int16,
        numpy.int32,
        numpy.int64,
        numpy.longlong,
        numpy.timedelta64]],
      [numpy.unsignedinteger,
       [numpy.uint8,
        numpy.uint16,
        numpy.uint32,
        numpy.uint64,
        numpy.ulonglong]]]],
    [numpy.inexact,
     [[numpy.floating,
       [numpy.float16, numpy.float32, numpy.float64, numpy.longdouble]],
      [numpy.complexfloating,
       [numpy.complex64, numpy.complex128, numpy.clongdouble]]]]]],
  [numpy.flexible,
   [[numpy.character, [numpy.bytes_, numpy.str_]],
    [numpy.void, [numpy.record]]]],
  numpy.bool,
  numpy.datetime64,
  numpy.object_]]
```

참고

pandas는 `category`와 `datetime64[ns, tz]` 타입도 정의하며, 이들은 일반 NumPy 계층 구조에 통합되어 있지 않으므로 위 함수에 나타나지 않습니다.
