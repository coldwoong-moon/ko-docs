<!-- 원문: https://pandas.pydata.org/docs/user_guide/10min.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 10분 만에 배우는 pandas

이 문서는 주로 새 사용자를 위한 pandas의 짧은 소개입니다. 더 복잡한 활용법은 [쿡북](cookbook.md#cookbook)에서 볼 수 있습니다.

관례적으로 다음과 같이 임포트합니다.

```ipython
In [1]: import numpy as np

In [2]: import pandas as pd
```

## pandas의 기본 자료 구조

pandas는 데이터를 다루는 두 종류의 클래스를 제공합니다.

1. **[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"): 모든 타입의 데이터를 담는 레이블이 있는 1차원 배열**
     예를 들어 정수, 문자열, Python 객체 등을 담습니다.
2. [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)"): 2차원 배열이나 행과 열이 있는 테이블처럼 데이터를 담는 2차원 자료 구조입니다.

## 객체 생성

[자료 구조 소개 절](dsintro.md#dsintro)을 참고하세요.

값의 리스트를 전달해 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 만들고, pandas가 기본 [`RangeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.RangeIndex.html#pandas.RangeIndex "(pandasref에서)")를 만들게 합니다.

```ipython
In [3]: s = pd.Series([1, 3, 5, np.nan, 6, 8])

In [4]: s
Out[4]: 
0    1.0
1    3.0
2    5.0
3    NaN
4    6.0
5    8.0
dtype: float64
```

[`date_range()`](https://pandas.pydata.org/docs/reference/api/pandas.date_range.html#pandas.date_range "(pandasref에서)")로 만든 datetime 인덱스와 레이블이 있는 열과 함께 NumPy 배열을 전달해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만듭니다.

```ipython
In [5]: dates = pd.date_range("20130101", periods=6)

In [6]: dates
Out[6]: 
DatetimeIndex(['2013-01-01', '2013-01-02', '2013-01-03', '2013-01-04',
               '2013-01-05', '2013-01-06'],
              dtype='datetime64[us]', freq='D')

In [7]: df = pd.DataFrame(np.random.randn(6, 4), index=dates, columns=list("ABCD"))

In [8]: df
Out[8]: 
                   A         B         C         D
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
2013-01-05 -0.424972  0.567020  0.276232 -1.087401
2013-01-06 -0.673690  0.113648 -1.478427  0.524988
```

키가 열 레이블이고 값이 열의 값인 객체 딕셔너리를 전달해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만듭니다.

```ipython
In [9]: df2 = pd.DataFrame(
   ...:     {
   ...:         "A": 1.0,
   ...:         "B": pd.Timestamp("20130102"),
   ...:         "C": pd.Series(1, index=list(range(4)), dtype="float32"),
   ...:         "D": np.array([3] * 4, dtype="int32"),
   ...:         "E": pd.Categorical(["test", "train", "test", "train"]),
   ...:         "F": "foo",
   ...:     }
   ...: )
   ...: 

In [10]: df2
Out[10]: 
     A          B    C  D      E    F
0  1.0 2013-01-02  1.0  3   test  foo
1  1.0 2013-01-02  1.0  3  train  foo
2  1.0 2013-01-02  1.0  3   test  foo
3  1.0 2013-01-02  1.0  3  train  foo
```

결과 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열은 서로 다른 [dtype](basics.md#basics-dtypes)을 갖습니다.

```ipython
In [11]: df2.dtypes
Out[11]: 
A           float64
B    datetime64[us]
C           float32
D             int32
E          category
F               str
dtype: object
```

IPython을 사용하면 열 이름(과 공개 어트리뷰트)의 탭 완성이 자동으로 활성화됩니다. 완성되는 어트리뷰트의 일부는 다음과 같습니다.

```ipython
In [12]: df2.<TAB>  # noqa: E225, E999
df2.A                  df2.bool
df2.abs                df2.boxplot
df2.add                df2.C
df2.add_prefix         df2.clip
df2.add_suffix         df2.columns
df2.align              df2.copy
df2.all                df2.count
df2.any                df2.combine
df2.apply              df2.D
df2.B                  df2.describe
df2.diff               df2.duplicated
```

보다시피 `A`, `B`, `C`, `D` 열이 자동으로 탭 완성됩니다. `E`와 `F`도 있으며, 나머지 어트리뷰트는 간결함을 위해 잘라 냈습니다.

## 데이터 보기

[핵심 기본 기능 절](basics.md#basics)을 참고하세요.

[`DataFrame.head()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.head.html#pandas.DataFrame.head "(pandasref에서)")와 [`DataFrame.tail()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.tail.html#pandas.DataFrame.tail "(pandasref에서)")을 사용해 각각 프레임의 위쪽 행과 아래쪽 행을 봅니다.

```ipython
In [13]: df.head()
Out[13]: 
                   A         B         C         D
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
2013-01-05 -0.424972  0.567020  0.276232 -1.087401

In [14]: df.tail(3)
Out[14]: 
                   A         B         C         D
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
2013-01-05 -0.424972  0.567020  0.276232 -1.087401
2013-01-06 -0.673690  0.113648 -1.478427  0.524988
```

[`DataFrame.index`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.index.html#pandas.DataFrame.index "(pandasref에서)")나 [`DataFrame.columns`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.columns.html#pandas.DataFrame.columns "(pandasref에서)")를 표시합니다.

```ipython
In [15]: df.index
Out[15]: 
DatetimeIndex(['2013-01-01', '2013-01-02', '2013-01-03', '2013-01-04',
               '2013-01-05', '2013-01-06'],
              dtype='datetime64[us]', freq='D')

In [16]: df.columns
Out[16]: Index(['A', 'B', 'C', 'D'], dtype='str')
```

[`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")로 인덱스나 열 레이블 없이 내부 데이터의 NumPy 표현을 반환합니다.

```ipython
In [17]: df.to_numpy()
Out[17]: 
array([[ 0.4691, -0.2829, -1.5091, -1.1356],
       [ 1.2121, -0.1732,  0.1192, -1.0442],
       [-0.8618, -2.1046, -0.4949,  1.0718],
       [ 0.7216, -0.7068, -1.0396,  0.2719],
       [-0.425 ,  0.567 ,  0.2762, -1.0874],
       [-0.6737,  0.1136, -1.4784,  0.525 ]])
```

참고

**NumPy 배열은 배열 전체에 dtype이 하나인 반면, pandas DataFrame은 열마다 dtype이 하나씩 있습니다**. [`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")를 호출하면 pandas는 DataFrame에 있는 *모든* dtype을 담을 수 있는 NumPy dtype을 찾습니다. 공통 데이터 타입이 `object`이면 [`DataFrame.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_numpy.html#pandas.DataFrame.to_numpy "(pandasref에서)")에 데이터 복사가 필요합니다.

```ipython
In [18]: df2.dtypes
Out[18]: 
A           float64
B    datetime64[us]
C           float32
D             int32
E          category
F               str
dtype: object

In [19]: df2.to_numpy()
Out[19]: 
array([[1.0, Timestamp('2013-01-02 00:00:00'), 1.0, 3, 'test', 'foo'],
       [1.0, Timestamp('2013-01-02 00:00:00'), 1.0, 3, 'train', 'foo'],
       [1.0, Timestamp('2013-01-02 00:00:00'), 1.0, 3, 'test', 'foo'],
       [1.0, Timestamp('2013-01-02 00:00:00'), 1.0, 3, 'train', 'foo']],
      dtype=object)
```

[`describe()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.describe.html#pandas.DataFrame.describe "(pandasref에서)")는 데이터의 간단한 통계 요약을 보여 줍니다.

```ipython
In [20]: df.describe()
Out[20]: 
              A         B         C         D
count  6.000000  6.000000  6.000000  6.000000
mean   0.073711 -0.431125 -0.687758 -0.233103
std    0.843157  0.922818  0.779887  0.973118
min   -0.861849 -2.104569 -1.509059 -1.135632
25%   -0.611510 -0.600794 -1.368714 -1.076610
50%    0.022070 -0.228039 -0.767252 -0.386188
75%    0.658444  0.041933 -0.034326  0.461706
max    1.212112  0.567020  0.276232  1.071804
```

데이터를 전치합니다.

```ipython
In [21]: df.T
Out[21]: 
   2013-01-01  2013-01-02  2013-01-03  2013-01-04  2013-01-05  2013-01-06
A    0.469112    1.212112   -0.861849    0.721555   -0.424972   -0.673690
B   -0.282863   -0.173215   -2.104569   -0.706771    0.567020    0.113648
C   -1.509059    0.119209   -0.494929   -1.039575    0.276232   -1.478427
D   -1.135632   -1.044236    1.071804    0.271860   -1.087401    0.524988
```

[`DataFrame.sort_index()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_index.html#pandas.DataFrame.sort_index "(pandasref에서)")는 축을 기준으로 정렬합니다.

```ipython
In [22]: df.sort_index(axis=1, ascending=False)
Out[22]: 
                   D         C         B         A
2013-01-01 -1.135632 -1.509059 -0.282863  0.469112
2013-01-02 -1.044236  0.119209 -0.173215  1.212112
2013-01-03  1.071804 -0.494929 -2.104569 -0.861849
2013-01-04  0.271860 -1.039575 -0.706771  0.721555
2013-01-05 -1.087401  0.276232  0.567020 -0.424972
2013-01-06  0.524988 -1.478427  0.113648 -0.673690
```

[`DataFrame.sort_values()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sort_values.html#pandas.DataFrame.sort_values "(pandasref에서)")는 값을 기준으로 정렬합니다.

```ipython
In [23]: df.sort_values(by="B")
Out[23]: 
                   A         B         C         D
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-06 -0.673690  0.113648 -1.478427  0.524988
2013-01-05 -0.424972  0.567020  0.276232 -1.087401
```

## 선택

참고

선택과 설정을 위한 표준 Python / NumPy 표현식은 직관적이고 대화형 작업에 유용하지만, 프로덕션 코드에는 최적화된 pandas 데이터 접근 메서드인 [`DataFrame.at`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at.html#pandas.DataFrame.at "(pandasref에서)"), [`DataFrame.iat`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iat.html#pandas.DataFrame.iat "(pandasref에서)"), [`DataFrame.loc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html#pandas.DataFrame.loc "(pandasref에서)"), [`DataFrame.iloc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iloc.html#pandas.DataFrame.iloc "(pandasref에서)")를 권장합니다.

인덱싱 문서인 [데이터 인덱싱과 선택](indexing.md#indexing)과 [MultiIndex / 고급 인덱싱](advanced.md#advanced)을 참고하세요.

### Getitem(`[]`)

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 단일 레이블을 전달하면 열을 선택해 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 만듭니다.

```ipython
In [24]: df["A"]
Out[24]: 
2013-01-01    0.469112
2013-01-02    1.212112
2013-01-03   -0.861849
2013-01-04    0.721555
2013-01-05   -0.424972
2013-01-06   -0.673690
Freq: D, Name: A, dtype: float64
```

레이블에 문자, 숫자, 밑줄만 있다면 대신 열 이름 어트리뷰트를 사용할 수 있습니다.

```ipython
In [25]: df.A
Out[25]: 
2013-01-01    0.469112
2013-01-02    1.212112
2013-01-03   -0.861849
2013-01-04    0.721555
2013-01-05   -0.424972
2013-01-06   -0.673690
Freq: D, Name: A, dtype: float64
```

열 레이블의 리스트를 전달하면 여러 열을 선택하며, 부분 선택이나 재배열에 유용합니다.

```ipython
In [26]: df[["B", "A"]]
Out[26]: 
                   B         A
2013-01-01 -0.282863  0.469112
2013-01-02 -0.173215  1.212112
2013-01-03 -2.104569 -0.861849
2013-01-04 -0.706771  0.721555
2013-01-05  0.567020 -0.424972
2013-01-06  0.113648 -0.673690
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 슬라이스 `:`를 전달하면 일치하는 행을 선택합니다.

```ipython
In [27]: df[0:3]
Out[27]: 
                   A         B         C         D
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804

In [28]: df["20130102":"20130104"]
Out[28]: 
                   A         B         C         D
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
```

### 레이블로 선택하기

[`DataFrame.loc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.loc.html#pandas.DataFrame.loc "(pandasref에서)")나 [`DataFrame.at`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.at.html#pandas.DataFrame.at "(pandasref에서)")을 사용하는 [레이블로 선택하기](indexing.md#indexing-label)에서 자세히 볼 수 있습니다.

레이블과 일치하는 행을 선택합니다.

```ipython
In [29]: df.loc[dates[0]]
Out[29]: 
A    0.469112
B   -0.282863
C   -1.509059
D   -1.135632
Name: 2013-01-01 00:00:00, dtype: float64
```

모든 행(`:`)과 일부 열 레이블을 선택합니다.

```ipython
In [30]: df.loc[:, ["A", "B"]]
Out[30]: 
                   A         B
2013-01-01  0.469112 -0.282863
2013-01-02  1.212112 -0.173215
2013-01-03 -0.861849 -2.104569
2013-01-04  0.721555 -0.706771
2013-01-05 -0.424972  0.567020
2013-01-06 -0.673690  0.113648
```

레이블 슬라이싱에서는 양쪽 끝점이 모두 *포함됩니다*.

```ipython
In [31]: df.loc["20130102":"20130104", ["A", "B"]]
Out[31]: 
                   A         B
2013-01-02  1.212112 -0.173215
2013-01-03 -0.861849 -2.104569
2013-01-04  0.721555 -0.706771
```

단일 행 레이블과 단일 열 레이블을 선택하면 스칼라를 반환합니다.

```ipython
In [32]: df.loc[dates[0], "A"]
Out[32]: np.float64(0.4691122999071863)
```

스칼라에 빠르게 접근하려면 다음과 같이 합니다(앞의 방법과 동등함).

```ipython
In [33]: df.at[dates[0], "A"]
Out[33]: np.float64(0.4691122999071863)
```

### 위치로 선택하기

[`DataFrame.iloc()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iloc.html#pandas.DataFrame.iloc "(pandasref에서)")나 [`DataFrame.iat`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.iat.html#pandas.DataFrame.iat "(pandasref에서)")을 사용하는 [위치로 선택하기](indexing.md#indexing-integer)에서 자세히 볼 수 있습니다.

전달한 정수의 위치로 선택합니다.

```ipython
In [34]: df.iloc[3]
Out[34]: 
A    0.721555
B   -0.706771
C   -1.039575
D    0.271860
Name: 2013-01-04 00:00:00, dtype: float64
```

정수 슬라이스는 NumPy/Python과 비슷하게 동작합니다.

```ipython
In [35]: df.iloc[3:5, 0:2]
Out[35]: 
                   A         B
2013-01-04  0.721555 -0.706771
2013-01-05 -0.424972  0.567020
```

정수 위치의 리스트:

```ipython
In [36]: df.iloc[[1, 2, 4], [0, 2]]
Out[36]: 
                   A         C
2013-01-02  1.212112  0.119209
2013-01-03 -0.861849 -0.494929
2013-01-05 -0.424972  0.276232
```

명시적으로 행을 슬라이싱하려면 다음과 같이 합니다.

```ipython
In [37]: df.iloc[1:3, :]
Out[37]: 
                   A         B         C         D
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804
```

명시적으로 열을 슬라이싱하려면 다음과 같이 합니다.

```ipython
In [38]: df.iloc[:, 1:3]
Out[38]: 
                   B         C
2013-01-01 -0.282863 -1.509059
2013-01-02 -0.173215  0.119209
2013-01-03 -2.104569 -0.494929
2013-01-04 -0.706771 -1.039575
2013-01-05  0.567020  0.276232
2013-01-06  0.113648 -1.478427
```

명시적으로 값을 가져오려면 다음과 같이 합니다.

```ipython
In [39]: df.iloc[1, 1]
Out[39]: np.float64(-0.17321464905330858)
```

스칼라에 빠르게 접근하려면 다음과 같이 합니다(앞의 방법과 동등함).

```ipython
In [40]: df.iat[1, 1]
Out[40]: np.float64(-0.17321464905330858)
```

### 불리언 인덱싱

`df.A`가 `0`보다 큰 행을 선택합니다.

```ipython
In [41]: df[df["A"] > 0]
Out[41]: 
                   A         B         C         D
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632
2013-01-02  1.212112 -0.173215  0.119209 -1.044236
2013-01-04  0.721555 -0.706771 -1.039575  0.271860
```

불리언 조건을 만족하는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 값을 선택합니다.

```ipython
In [42]: df[df > 0]
Out[42]: 
                   A         B         C         D
2013-01-01  0.469112       NaN       NaN       NaN
2013-01-02  1.212112       NaN  0.119209       NaN
2013-01-03       NaN       NaN       NaN  1.071804
2013-01-04  0.721555       NaN       NaN  0.271860
2013-01-05       NaN  0.567020  0.276232       NaN
2013-01-06       NaN  0.113648       NaN  0.524988
```

필터링에 [`isin()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.isin.html#pandas.Series.isin "(pandasref에서)") 메서드를 사용합니다.

```ipython
In [43]: df2 = df.copy()

In [44]: df2["E"] = ["one", "one", "two", "three", "four", "three"]

In [45]: df2
Out[45]: 
                   A         B         C         D      E
2013-01-01  0.469112 -0.282863 -1.509059 -1.135632    one
2013-01-02  1.212112 -0.173215  0.119209 -1.044236    one
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804    two
2013-01-04  0.721555 -0.706771 -1.039575  0.271860  three
2013-01-05 -0.424972  0.567020  0.276232 -1.087401   four
2013-01-06 -0.673690  0.113648 -1.478427  0.524988  three

In [46]: df2[df2["E"].isin(["two", "four"])]
Out[46]: 
                   A         B         C         D     E
2013-01-03 -0.861849 -2.104569 -0.494929  1.071804   two
2013-01-05 -0.424972  0.567020  0.276232 -1.087401  four
```

### 설정

새 열을 설정하면 인덱스를 기준으로 데이터가 자동으로 정렬됩니다.

```ipython
In [47]: s1 = pd.Series(
   ....:    [1, 2, 3, 4, 5, 6],
   ....:    index=pd.date_range("20130102", periods=6))
   ....: 

In [48]: s1
Out[48]: 
2013-01-02    1
2013-01-03    2
2013-01-04    3
2013-01-05    4
2013-01-06    5
2013-01-07    6
Freq: D, dtype: int64

In [49]: df["F"] = s1
```

레이블로 값을 설정합니다.

```ipython
In [50]: df.at[dates[0], "A"] = 0
```

위치로 값을 설정합니다.

```ipython
In [51]: df.iat[0, 1] = 0
```

NumPy 배열을 할당해 설정합니다.

```ipython
In [52]: df.loc[:, "D"] = np.array([5] * len(df))
```

앞의 설정 연산의 결과는 다음과 같습니다.

```ipython
In [53]: df
Out[53]: 
                   A         B         C    D    F
2013-01-01  0.000000  0.000000 -1.509059  5.0  NaN
2013-01-02  1.212112 -0.173215  0.119209  5.0  1.0
2013-01-03 -0.861849 -2.104569 -0.494929  5.0  2.0
2013-01-04  0.721555 -0.706771 -1.039575  5.0  3.0
2013-01-05 -0.424972  0.567020  0.276232  5.0  4.0
2013-01-06 -0.673690  0.113648 -1.478427  5.0  5.0
```

설정을 사용한 `where` 연산:

```ipython
In [54]: df2 = df.copy()

In [55]: df2[df2 > 0] = -df2

In [56]: df2
Out[56]: 
                   A         B         C    D    F
2013-01-01  0.000000  0.000000 -1.509059 -5.0  NaN
2013-01-02 -1.212112 -0.173215 -0.119209 -5.0 -1.0
2013-01-03 -0.861849 -2.104569 -0.494929 -5.0 -2.0
2013-01-04 -0.721555 -0.706771 -1.039575 -5.0 -3.0
2013-01-05 -0.424972 -0.567020 -0.276232 -5.0 -4.0
2013-01-06 -0.673690 -0.113648 -1.478427 -5.0 -5.0
```

## 결측 데이터

NumPy 데이터 타입에서 `np.nan`은 결측 데이터를 나타냅니다. 기본적으로 계산에 포함되지 않습니다. [결측 데이터 절](missing_data.md#missing-data)을 참고하세요.

재인덱싱을 사용하면 지정한 축의 인덱스를 변경/추가/삭제할 수 있습니다. 이는 데이터의 사본을 반환합니다.

```ipython
In [57]: df1 = df.reindex(index=dates[0:4], columns=list(df.columns) + ["E"])

In [58]: df1.loc[dates[0] : dates[1], "E"] = 1

In [59]: df1
Out[59]: 
                   A         B         C    D    F    E
2013-01-01  0.000000  0.000000 -1.509059  5.0  NaN  1.0
2013-01-02  1.212112 -0.173215  0.119209  5.0  1.0  1.0
2013-01-03 -0.861849 -2.104569 -0.494929  5.0  2.0  NaN
2013-01-04  0.721555 -0.706771 -1.039575  5.0  3.0  NaN
```

[`DataFrame.dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html#pandas.DataFrame.dropna "(pandasref에서)")는 결측 데이터가 있는 모든 행을 삭제합니다.

```ipython
In [60]: df1.dropna(how="any")
Out[60]: 
                   A         B         C    D    F    E
2013-01-02  1.212112 -0.173215  0.119209  5.0  1.0  1.0
```

[`DataFrame.fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html#pandas.DataFrame.fillna "(pandasref에서)")는 결측 데이터를 채웁니다.

```ipython
In [61]: df1.fillna(value=5)
Out[61]: 
                   A         B         C    D    F    E
2013-01-01  0.000000  0.000000 -1.509059  5.0  5.0  1.0
2013-01-02  1.212112 -0.173215  0.119209  5.0  1.0  1.0
2013-01-03 -0.861849 -2.104569 -0.494929  5.0  2.0  5.0
2013-01-04  0.721555 -0.706771 -1.039575  5.0  3.0  5.0
```

[`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")는 값이 `nan`인 위치의 불리언 마스크를 구합니다.

```ipython
In [62]: pd.isna(df1)
Out[62]: 
                A      B      C      D      F      E
2013-01-01  False  False  False  False   True  False
2013-01-02  False  False  False  False  False  False
2013-01-03  False  False  False  False  False   True
2013-01-04  False  False  False  False  False   True
```

## 연산

[이항 연산에 관한 기본 절](basics.md#basics-binop)을 참고하세요.

### 통계

일반적으로 연산은 결측 데이터를 *제외합니다*.

각 열의 평균값을 계산합니다.

```ipython
In [63]: df.mean()
Out[63]: 
A   -0.004474
B   -0.383981
C   -0.687758
D    5.000000
F    3.000000
dtype: float64
```

각 행의 평균값을 계산합니다.

```ipython
In [64]: df.mean(axis=1)
Out[64]: 
2013-01-01    0.872735
2013-01-02    1.431621
2013-01-03    0.707731
2013-01-04    1.395042
2013-01-05    1.883656
2013-01-06    1.592306
Freq: D, dtype: float64
```

인덱스나 열이 다른 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 연산하면 인덱스나 열 레이블의 합집합으로 결과가 정렬됩니다. 또한 pandas는 지정한 차원을 따라 자동으로 브로드캐스팅하고 정렬되지 않은 레이블을 `np.nan`으로 채웁니다.

```ipython
In [65]: s = pd.Series([1, 3, 5, np.nan, 6, 8], index=dates).shift(2)

In [66]: s
Out[66]: 
2013-01-01    NaN
2013-01-02    NaN
2013-01-03    1.0
2013-01-04    3.0
2013-01-05    5.0
2013-01-06    NaN
Freq: D, dtype: float64

In [67]: df.sub(s, axis="index")
Out[67]: 
                   A         B         C    D    F
2013-01-01       NaN       NaN       NaN  NaN  NaN
2013-01-02       NaN       NaN       NaN  NaN  NaN
2013-01-03 -1.861849 -3.104569 -1.494929  4.0  1.0
2013-01-04 -2.278445 -3.706771 -4.039575  2.0  0.0
2013-01-05 -5.424972 -4.432980 -4.723768  0.0 -1.0
2013-01-06       NaN       NaN       NaN  NaN  NaN
```

### 사용자 정의 함수

[`DataFrame.agg()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.agg.html#pandas.DataFrame.agg "(pandasref에서)")와 [`DataFrame.transform()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transform.html#pandas.DataFrame.transform "(pandasref에서)")은 각각 결과를 축소하거나 브로드캐스팅하는 사용자 정의 함수를 적용합니다.

```ipython
In [68]: df.agg(lambda x: np.mean(x) * 5.6)
Out[68]: 
A    -0.025054
B    -2.150294
C    -3.851445
D    28.000000
F    16.800000
dtype: float64

In [69]: df.transform(lambda x: x * 101.2)
Out[69]: 
                     A           B           C      D      F
2013-01-01    0.000000    0.000000 -152.716721  506.0    NaN
2013-01-02  122.665737  -17.529322   12.063922  506.0  101.2
2013-01-03  -87.219115 -212.982405  -50.086843  506.0  202.4
2013-01-04   73.021382  -71.525239 -105.204988  506.0  303.6
2013-01-05  -43.007200   57.382459   27.954680  506.0  404.8
2013-01-06  -68.177398   11.501219 -149.616767  506.0  506.0
```

### 값의 개수

[히스토그램과 이산화](basics.md#basics-discretization)에서 자세히 볼 수 있습니다.

```ipython
In [70]: s = pd.Series(np.random.randint(0, 7, size=10))

In [71]: s
Out[71]: 
0    4
1    2
2    1
3    2
4    6
5    4
6    4
7    6
8    4
9    4
dtype: int64

In [72]: s.value_counts()
Out[72]: 
4    5
2    2
6    2
1    1
Name: count, dtype: int64
```

### 문자열 메서드

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 `str` 어트리뷰트에는 아래 코드처럼 배열의 각 요소를 쉽게 처리할 수 있는 문자열 처리 메서드가 갖춰져 있습니다. [벡터화된 문자열 메서드](text.md#text-string-methods)에서 자세히 볼 수 있습니다.

```ipython
In [73]: s = pd.Series(["A", "B", "C", "Aaba", "Baca", np.nan, "CABA", "dog", "cat"])

In [74]: s.str.lower()
Out[74]: 
0       a
1       b
2       c
3    aaba
4    baca
5     NaN
6    caba
7     dog
8     cat
dtype: str
```

## 병합

### 이어 붙이기

pandas는 조인/병합 유형의 연산에서 인덱스에 대한 여러 종류의 집합 논리와 관계 대수 기능을 사용해 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 쉽게 결합하는 다양한 기능을 제공합니다.

[병합 절](merging.md#merging)을 참고하세요.

[`concat()`](https://pandas.pydata.org/docs/reference/api/pandas.concat.html#pandas.concat "(pandasref에서)")으로 pandas 객체를 행 방향으로 이어 붙입니다.

```ipython
In [75]: df = pd.DataFrame(np.random.randn(10, 4))

In [76]: df
Out[76]: 
          0         1         2         3
0 -0.548702  1.467327 -1.015962 -0.483075
1  1.637550 -1.217659 -0.291519 -1.745505
2 -0.263952  0.991460 -0.919069  0.266046
3 -0.709661  1.669052  1.037882 -1.705775
4 -0.919854 -0.042379  1.247642 -0.009920
5  0.290213  0.495767  0.362949  1.548106
6 -1.131345 -0.089329  0.337863 -0.945867
7 -0.932132  1.956030  0.017587 -0.016692
8 -0.575247  0.254161 -1.143704  0.215897
9  1.193555 -0.077118 -0.408530 -0.862495

# break it into pieces
In [77]: pieces = [df[:3], df[3:7], df[7:]]

In [78]: pd.concat(pieces)
Out[78]: 
          0         1         2         3
0 -0.548702  1.467327 -1.015962 -0.483075
1  1.637550 -1.217659 -0.291519 -1.745505
2 -0.263952  0.991460 -0.919069  0.266046
3 -0.709661  1.669052  1.037882 -1.705775
4 -0.919854 -0.042379  1.247642 -0.009920
5  0.290213  0.495767  0.362949  1.548106
6 -1.131345 -0.089329  0.337863 -0.945867
7 -0.932132  1.956030  0.017587 -0.016692
8 -0.575247  0.254161 -1.143704  0.215897
9  1.193555 -0.077118 -0.408530 -0.862495
```

참고

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 열을 추가하는 것은 비교적 빠릅니다. 그러나 행을 추가하려면 복사가 필요하며 비용이 클 수 있습니다. 레코드를 반복해 덧붙여 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만드는 대신, 미리 만든 레코드 리스트를 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 생성자에 전달하는 것을 권장합니다.

### 조인

[`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)")는 특정 열을 따라 SQL 방식의 조인을 할 수 있게 합니다. [데이터베이스 방식의 조인](merging.md#merging-join) 절을 참고하세요.

```ipython
In [79]: left = pd.DataFrame({"key": ["foo", "foo"], "lval": [1, 2]})

In [80]: right = pd.DataFrame({"key": ["foo", "foo"], "rval": [4, 5]})

In [81]: left
Out[81]: 
   key  lval
0  foo     1
1  foo     2

In [82]: right
Out[82]: 
   key  rval
0  foo     4
1  foo     5

In [83]: pd.merge(left, right, on="key")
Out[83]: 
   key  lval  rval
0  foo     1     4
1  foo     1     5
2  foo     2     4
3  foo     2     5
```

고유한 키에 대한 [`merge()`](https://pandas.pydata.org/docs/reference/api/pandas.merge.html#pandas.merge "(pandasref에서)"):

```ipython
In [84]: left = pd.DataFrame({"key": ["foo", "bar"], "lval": [1, 2]})

In [85]: right = pd.DataFrame({"key": ["foo", "bar"], "rval": [4, 5]})

In [86]: left
Out[86]: 
   key  lval
0  foo     1
1  bar     2

In [87]: right
Out[87]: 
   key  rval
0  foo     4
1  bar     5

In [88]: pd.merge(left, right, on="key")
Out[88]: 
   key  lval  rval
0  foo     1     4
1  bar     2     5
```

## 그룹화

“group by”는 다음 단계 중 하나 이상을 포함하는 과정을 가리킵니다.

- 어떤 기준에 따라 데이터를 그룹으로 **분할**
- 각 그룹에 독립적으로 함수를 **적용**
- 결과를 하나의 자료 구조로 **결합**

[그룹화 절](groupby.md#groupby)을 참고하세요.

```ipython
In [89]: df = pd.DataFrame(
   ....:     {
   ....:         "A": ["foo", "bar", "foo", "bar", "foo", "bar", "foo", "foo"],
   ....:         "B": ["one", "one", "two", "three", "two", "two", "one", "three"],
   ....:         "C": np.random.randn(8),
   ....:         "D": np.random.randn(8),
   ....:     }
   ....: )
   ....: 

In [90]: df
Out[90]: 
     A      B         C         D
0  foo    one  1.346061 -1.577585
1  bar    one  1.511763  0.396823
2  foo    two  1.627081 -0.105381
3  bar  three -0.990582 -0.532532
4  foo    two -0.441652  1.453749
5  bar    two  1.211526  1.208843
6  foo    one  0.268520 -0.080952
7  foo  three  0.024580 -0.264610
```

열 레이블로 그룹화하고, 열 레이블을 선택한 다음, 결과 그룹에 [`DataFrameGroupBy.sum()`](https://pandas.pydata.org/docs/reference/api/pandas.api.typing.DataFrameGroupBy.sum.html#pandas.api.typing.DataFrameGroupBy.sum "(pandasref에서)") 함수를 적용합니다.

```ipython
In [91]: df.groupby("A")[["C", "D"]].sum()
Out[91]: 
            C         D
A                      
bar  1.732707  1.073134
foo  2.824590 -0.574779
```

이제 그룹화된 열의 고유 값이 결과의 인덱스가 됩니다.

여러 열 레이블로 그룹화하면 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 만들어집니다.

```ipython
In [92]: df.groupby(["A", "B"]).sum()
Out[92]: 
                  C         D
A   B                        
bar one    1.511763  0.396823
    three -0.990582 -0.532532
    two    1.211526  1.208843
foo one    1.614581 -1.658537
    three  0.024580 -0.264610
    two    1.185429  1.348368
```

## 재구성

[계층적 인덱싱](advanced.md#advanced-hierarchical)과 [재구성](reshaping.md#reshaping-stacking) 절을 참고하세요.

### 스택

```ipython
In [93]: arrays = [
   ....:    ["bar", "bar", "baz", "baz", "foo", "foo", "qux", "qux"],
   ....:    ["one", "two", "one", "two", "one", "two", "one", "two"],
   ....: ]
   ....: 

In [94]: index = pd.MultiIndex.from_arrays(arrays, names=["first", "second"])

In [95]: df = pd.DataFrame(np.random.randn(8, 2), index=index, columns=["A", "B"])

In [96]: df2 = df[:4]

In [97]: df2
Out[97]: 
                     A         B
first second                    
bar   one    -0.727965 -0.589346
      two     0.339969 -0.693205
baz   one    -0.339355  0.593616
      two     0.884345  1.591431
```

[`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)") 메서드는 DataFrame 열의 한 레벨을 “압축”합니다.

```ipython
In [98]: stacked = df2.stack()

In [99]: stacked
Out[99]: 
first  second   
bar    one     A   -0.727965
               B   -0.589346
       two     A    0.339969
               B   -0.693205
baz    one     A   -0.339355
               B    0.593616
       two     A    0.884345
               B    1.591431
dtype: float64
```

“스택된” DataFrame이나 Series(`index`가 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)"))에 대해 [`stack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.stack.html#pandas.DataFrame.stack "(pandasref에서)")의 역연산은 [`unstack()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.unstack.html#pandas.DataFrame.unstack "(pandasref에서)")이며, 기본적으로 **마지막 레벨**을 언스택합니다.

```ipython
In [100]: stacked.unstack()
Out[100]: 
                     A         B
first second                    
bar   one    -0.727965 -0.589346
      two     0.339969 -0.693205
baz   one    -0.339355  0.593616
      two     0.884345  1.591431

In [101]: stacked.unstack(1)
Out[101]: 
second        one       two
first                      
bar   A -0.727965  0.339969
      B -0.589346 -0.693205
baz   A -0.339355  0.884345
      B  0.593616  1.591431

In [102]: stacked.unstack(0)
Out[102]: 
first          bar       baz
second                      
one    A -0.727965 -0.339355
       B -0.589346  0.593616
two    A  0.339969  0.884345
       B -0.693205  1.591431
```

### 피벗 테이블

[피벗 테이블](reshaping.md#reshaping-pivot) 절을 참고하세요.

```ipython
In [103]: df = pd.DataFrame(
   .....:     {
   .....:         "A": ["one", "one", "two", "three"] * 3,
   .....:         "B": ["A", "B", "C"] * 4,
   .....:         "C": ["foo", "foo", "foo", "bar", "bar", "bar"] * 2,
   .....:         "D": np.random.randn(12),
   .....:         "E": np.random.randn(12),
   .....:     }
   .....: )
   .....: 

In [104]: df
Out[104]: 
        A  B    C         D         E
0     one  A  foo -1.202872  0.047609
1     one  B  foo -1.814470 -0.136473
2     two  C  foo  1.018601 -0.561757
3   three  A  bar -0.595447 -1.623033
4     one  B  bar  1.395433  0.029399
5     one  C  bar -0.392670 -0.542108
6     two  A  foo  0.007207  0.282696
7   three  B  foo  1.928123 -0.087302
8     one  C  foo -0.055224 -1.575170
9     one  A  bar  2.395985  1.771208
10    two  B  bar  1.552825  0.816482
11  three  C  bar  0.166599  1.100230
```

[`pivot_table()`](https://pandas.pydata.org/docs/reference/api/pandas.pivot_table.html#pandas.pivot_table "(pandasref에서)")은 `values`, `index`, `columns`를 지정해 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 피벗합니다

```ipython
In [105]: pd.pivot_table(df, values="D", index=["A", "B"], columns=["C"])
Out[105]: 
C             bar       foo
A     B                    
one   A  2.395985 -1.202872
      B  1.395433 -1.814470
      C -0.392670 -0.055224
three A -0.595447       NaN
      B       NaN  1.928123
      C  0.166599       NaN
two   A       NaN  0.007207
      B  1.552825       NaN
      C       NaN  1.018601
```

## 시계열

pandas는 빈도 변환 중에 리샘플링 연산을 수행하는(예: 초 단위 데이터를 5분 단위 데이터로 변환) 단순하고 강력하며 효율적인 기능을 갖추고 있습니다. 이는 금융 애플리케이션에서 매우 흔하지만 거기에 한정되지는 않습니다. [시계열 절](timeseries.md#timeseries)을 참고하세요.

```ipython
In [106]: rng = pd.date_range("1/1/2012", periods=100, freq="s")

In [107]: ts = pd.Series(np.random.randint(0, 500, len(rng)), index=rng)

In [108]: ts.resample("5Min").sum()
Out[108]: 
2012-01-01    24182
Freq: 5min, dtype: int64
```

[`Series.tz_localize()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.tz_localize.html#pandas.Series.tz_localize "(pandasref에서)")는 시계열을 시간대에 지역화합니다.

```ipython
In [109]: rng = pd.date_range("3/6/2012 00:00", periods=5, freq="D")

In [110]: ts = pd.Series(np.random.randn(len(rng)), rng)

In [111]: ts
Out[111]: 
2012-03-06    1.857704
2012-03-07   -1.193545
2012-03-08    0.677510
2012-03-09   -0.153931
2012-03-10    0.520091
Freq: D, dtype: float64

In [112]: ts_utc = ts.tz_localize("UTC")

In [113]: ts_utc
Out[113]: 
2012-03-06 00:00:00+00:00    1.857704
2012-03-07 00:00:00+00:00   -1.193545
2012-03-08 00:00:00+00:00    0.677510
2012-03-09 00:00:00+00:00   -0.153931
2012-03-10 00:00:00+00:00    0.520091
Freq: D, dtype: float64
```

[`Series.tz_convert()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.tz_convert.html#pandas.Series.tz_convert "(pandasref에서)")는 시간대 정보가 있는 시계열을 다른 시간대로 변환합니다.

```ipython
In [114]: ts_utc.tz_convert("US/Eastern")
Out[114]: 
2012-03-05 19:00:00-05:00    1.857704
2012-03-06 19:00:00-05:00   -1.193545
2012-03-07 19:00:00-05:00    0.677510
2012-03-08 19:00:00-05:00   -0.153931
2012-03-09 19:00:00-05:00    0.520091
dtype: float64
```

고정되지 않은 기간([`BusinessDay`](https://pandas.pydata.org/docs/reference/api/pandas.tseries.offsets.BusinessDay.html#pandas.tseries.offsets.BusinessDay "(pandasref에서)"))을 시계열에 더합니다.

```ipython
In [115]: rng
Out[115]: 
DatetimeIndex(['2012-03-06', '2012-03-07', '2012-03-08', '2012-03-09',
               '2012-03-10'],
              dtype='datetime64[us]', freq='D')

In [116]: rng + pd.offsets.BusinessDay(5)
Out[116]: 
DatetimeIndex(['2012-03-13', '2012-03-14', '2012-03-15', '2012-03-16',
               '2012-03-16'],
              dtype='datetime64[us]', freq=None)
```

## 범주형

pandas는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 범주형 데이터를 포함할 수 있습니다. 전체 문서는 [범주형 소개](categorical.md#categorical)와 [API 문서](https://pandas.pydata.org/docs/reference/arrays.html#api-arrays-categorical "(pandasref에서)")를 참고하세요.

```ipython
In [117]: df = pd.DataFrame(
   .....:     {"id": [1, 2, 3, 4, 5, 6], "raw_grade": ["a", "b", "b", "a", "a", "e"]}
   .....: )
   .....:
```

원시 등급을 범주형 데이터 타입으로 변환합니다.

```ipython
In [118]: df["grade"] = df["raw_grade"].astype("category")

In [119]: df["grade"]
Out[119]: 
0    a
1    b
2    b
3    a
4    a
5    e
Name: grade, dtype: category
Categories (3, str): ['a', 'b', 'e']
```

범주의 이름을 더 의미 있는 이름으로 바꿉니다.

```ipython
In [120]: new_categories = ["very good", "good", "very bad"]

In [121]: df["grade"] = df["grade"].cat.rename_categories(new_categories)
```

범주의 순서를 바꾸면서 동시에 누락된 범주를 추가합니다([`Series.cat()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.cat.html#pandas.Series.cat "(pandasref에서)") 아래의 메서드는 기본적으로 새 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 반환합니다).

```ipython
In [122]: df["grade"] = df["grade"].cat.set_categories(
   .....:     ["very bad", "bad", "medium", "good", "very good"]
   .....: )
   .....: 

In [123]: df["grade"]
Out[123]: 
0    very good
1         good
2         good
3    very good
4    very good
5     very bad
Name: grade, dtype: category
Categories (5, str): ['very bad', 'bad', 'medium', 'good', 'very good']
```

정렬은 사전순이 아니라 범주의 순서를 따릅니다.

```ipython
In [124]: df.sort_values(by="grade")
Out[124]: 
   id raw_grade      grade
5   6         e   very bad
1   2         b       good
2   3         b       good
0   1         a  very good
3   4         a  very good
4   5         a  very good
```

`observed=False`로 범주형 열을 기준으로 그룹화하면 빈 범주도 표시됩니다.

```ipython
In [125]: df.groupby("grade", observed=False).size()
Out[125]: 
grade
very bad     1
bad          0
medium       0
good         2
very good    3
dtype: int64
```

## 플롯

[플롯](visualization.md#visualization) 문서를 참고하세요.

matplotlib API를 참조하는 표준 관례를 사용합니다.

```ipython
In [126]: import matplotlib.pyplot as plt

In [127]: plt.close("all")
```

`plt.close` 메서드는 그림 창을 [닫는 데](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.close.html) 사용합니다.

```ipython
In [128]: ts = pd.Series(np.random.randn(1000), index=pd.date_range("1/1/2000", periods=1000))

In [129]: ts = ts.cumsum()

In [130]: ts.plot();
```

![../../../../pandas/_images/series_plot.png.webp](../../../pandas/_images/series_plot.png.webp)

참고

Jupyter를 사용하면 [`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.plot.html#pandas.Series.plot "(pandasref에서)")을 사용할 때 플롯이 나타납니다. 그렇지 않으면 [matplotlib.pyplot.show](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.show.html)로 표시하거나 [matplotlib.pyplot.savefig](https://matplotlib.org/stable/api/_as_gen/matplotlib.pyplot.savefig.html)로 파일에 저장합니다.

[`plot()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.plot.html#pandas.DataFrame.plot "(pandasref에서)")은 모든 열을 그립니다.

```ipython
In [131]: df = pd.DataFrame(
   .....:     np.random.randn(1000, 4), index=ts.index, columns=["A", "B", "C", "D"]
   .....: )
   .....: 

In [132]: df = df.cumsum()

In [133]: plt.figure();

In [134]: df.plot();

In [135]: plt.legend(loc='best');
```

![../../../../pandas/_images/frame_plot.png.webp](../../../pandas/_images/frame_plot.png.webp)

## 데이터 가져오기와 내보내기

[입출력 도구](io.md#io) 절을 참고하세요.

### CSV

[csv 파일에 쓰기](io.md#io-store-in-csv). [`DataFrame.to_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_csv.html#pandas.DataFrame.to_csv "(pandasref에서)") 사용

```ipython
In [136]: df = pd.DataFrame(np.random.randint(0, 5, (10, 5)))

In [137]: df.to_csv("foo.csv")
```

[csv 파일에서 읽기](io.md#io-read-csv-table). [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)") 사용

```ipython
In [138]: pd.read_csv("foo.csv")
Out[138]: 
   Unnamed: 0  0  1  2  3  4
0           0  4  3  1  1  2
1           1  1  0  2  3  2
2           2  1  4  2  1  2
3           3  0  4  0  2  2
4           4  4  2  2  3  4
5           5  4  0  4  3  1
6           6  2  1  2  0  3
7           7  4  0  4  4  4
8           8  4  4  1  0  1
9           9  0  4  3  0  3
```

### Parquet

Parquet 파일에 쓰기:

```ipython
In [139]: df.to_parquet("foo.parquet")
```

[`read_parquet()`](https://pandas.pydata.org/docs/reference/api/pandas.read_parquet.html#pandas.read_parquet "(pandasref에서)")으로 Parquet 파일 저장소에서 읽기:

```ipython
In [140]: pd.read_parquet("foo.parquet")
Out[140]: 
   0  1  2  3  4
0  4  3  1  1  2
1  1  0  2  3  2
2  1  4  2  1  2
3  0  4  0  2  2
4  4  2  2  3  4
5  4  0  4  3  1
6  2  1  2  0  3
7  4  0  4  4  4
8  4  4  1  0  1
9  0  4  3  0  3
```

### Excel

[Excel](io.md#io-excel) 읽기와 쓰기.

[`DataFrame.to_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_excel.html#pandas.DataFrame.to_excel "(pandasref에서)")로 excel 파일에 쓰기:

```ipython
In [141]: df.to_excel("foo.xlsx", sheet_name="Sheet1")
```

[`read_excel()`](https://pandas.pydata.org/docs/reference/api/pandas.read_excel.html#pandas.read_excel "(pandasref에서)")로 excel 파일에서 읽기:

```ipython
In [142]: pd.read_excel("foo.xlsx", "Sheet1", index_col=None, na_values=["NA"], engine="openpyxl")
Out[142]: 
   Unnamed: 0  0  1  2  3  4
0           0  4  3  1  1  2
1           1  1  0  2  3  2
2           2  1  4  2  1  2
3           3  0  4  0  2  2
4           4  4  2  2  3  4
5           5  4  0  4  3  1
6           6  2  1  2  0  3
7           7  4  0  4  4  4
8           8  4  4  1  0  1
9           9  0  4  3  0  3
```

## 주의할 점

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 불리언 연산을 하려고 하면 다음과 같은 예외를 볼 수 있습니다.

```ipython
In [143]: if pd.Series([False, True, False]):
   .....:      print("I was true")
   .....: 
---------------------------------------------------------------------------
ValueError                                Traceback (most recent call last)
Cell In[143], line 1
----> 1 if pd.Series([False, True, False]):
      2      print("I was true")

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/generic.py:1445, in NDFrame.__bool__(self)
   1443     @final
   1444     def __bool__(self) -> NoReturn:
-> 1445         raise ValueError(
   1446             f"The truth value of a {type(self).__name__} is ambiguous. "
   1447             "Use a.empty, a.item(), a.any() or a.all()."
   1448         )

ValueError: The truth value of a Series is ambiguous. Use a.empty, a.item(), a.any() or a.all().
```

설명과 해결 방법은 [비교](basics.md#basics-compare)와 [주의할 점](gotchas.md#gotchas)을 참고하세요.
