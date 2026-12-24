<!-- 원문: https://pandas.pydata.org/docs/user_guide/missing_data.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 결측 데이터 다루기

## “결측”으로 간주되는 값

pandas는 데이터 타입에 따라 결측(NA라고도 함)을 나타내는 데 서로 다른 표식 값을 사용합니다.

NumPy 데이터 타입에는 `numpy.nan`. NumPy 데이터 타입을 사용할 때의 단점은 원래 데이터 타입이 `np.float64`나 `object`로 강제 변환된다는 것입니다.

```ipython
In [1]: pd.Series([1, 2], dtype=np.int64).reindex([0, 1, 2])
Out[1]: 
0    1.0
1    2.0
2    NaN
dtype: float64

In [2]: pd.Series([True, False], dtype=np.bool_).reindex([0, 1, 2])
Out[2]: 
0     True
1    False
2      NaN
dtype: object
```

NumPy `np.datetime64`, `np.timedelta64`, [`PeriodDtype`](https://pandas.pydata.org/docs/reference/api/pandas.PeriodDtype.html#pandas.PeriodDtype "(pandasref에서)")에는 [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html#pandas.NaT "(pandasref에서)"). 타이핑 용도에는 `api.typing.NaTType`을 사용하세요.

```ipython
In [3]: pd.Series([1, 2], dtype=np.dtype("timedelta64[ns]")).reindex([0, 1, 2])
Out[3]: 
0   0 days 00:00:00.000000001
1   0 days 00:00:00.000000002
2                         NaT
dtype: timedelta64[ns]

In [4]: pd.Series([1, 2], dtype=np.dtype("datetime64[ns]")).reindex([0, 1, 2])
Out[4]: 
0   1970-01-01 00:00:00.000000001
1   1970-01-01 00:00:00.000000002
2                             NaT
dtype: datetime64[ns]

In [5]: pd.Series(["2020", "2020"], dtype=pd.PeriodDtype("D")).reindex([0, 1, 2])
Out[5]: 
0    2020-01-01
1    2020-01-01
2           NaT
dtype: period[D]
```

[`StringDtype`](https://pandas.pydata.org/docs/reference/api/pandas.StringDtype.html#pandas.StringDtype "(pandasref에서)"), [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)")(및 다른 비트 너비), [`Float64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Float64Dtype.html#pandas.Float64Dtype "(pandasref에서)")(및 다른 비트 너비), [`BooleanDtype`](https://pandas.pydata.org/docs/reference/api/pandas.BooleanDtype.html#pandas.BooleanDtype "(pandasref에서)"), [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")에는 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)"). 이 타입들은 데이터의 원래 데이터 타입을 유지합니다. 타이핑 용도에는 `api.typing.NAType`을 사용하세요.

```ipython
In [6]: pd.Series([1, 2], dtype="Int64").reindex([0, 1, 2])
Out[6]: 
0       1
1       2
2    <NA>
dtype: Int64

In [7]: pd.Series([True, False], dtype="boolean[pyarrow]").reindex([0, 1, 2])
Out[7]: 
0     True
1    False
2     <NA>
dtype: bool[pyarrow]
```

이러한 결측값을 감지하려면 [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")나 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.notna.html#pandas.notna "(pandasref에서)") 메서드를 사용하세요.

```ipython
In [8]: ser = pd.Series([pd.Timestamp("2020-01-01"), pd.NaT])

In [9]: ser
Out[9]: 
0   2020-01-01
1          NaT
dtype: datetime64[us]

In [10]: pd.isna(ser)
Out[10]: 
0    False
1     True
dtype: bool
```

참고

[`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")나 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.notna.html#pandas.notna "(pandasref에서)")는 `None`도 결측값으로 간주합니다.

```ipython
In [11]: ser = pd.Series([1, None], dtype=object)

In [12]: ser
Out[12]: 
0       1
1    None
dtype: object

In [13]: pd.isna(ser)
Out[13]: 
0    False
1     True
dtype: bool
```

경고

`np.nan`, [`NaT`](https://pandas.pydata.org/docs/reference/api/pandas.NaT.html#pandas.NaT "(pandasref에서)"), [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)") 사이의 동등성 비교는 `None`처럼 동작하지 않습니다

```ipython
In [14]: None == None  # noqa: E711
Out[14]: True

In [15]: np.nan == np.nan
Out[15]: False

In [16]: pd.NaT == pd.NaT
Out[16]: False

In [17]: pd.NA == pd.NA
Out[17]: <NA>
```

따라서 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 이 결측값 중 하나와 동등성 비교하는 것은 [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")나 [`notna()`](https://pandas.pydata.org/docs/reference/api/pandas.notna.html#pandas.notna "(pandasref에서)")와 같은 정보를 제공하지 않습니다.

```ipython
In [18]: ser = pd.Series([True, None], dtype="boolean[pyarrow]")

In [19]: ser == pd.NA
Out[19]: 
0    <NA>
1    <NA>
dtype: bool[pyarrow]

In [20]: pd.isna(ser)
Out[20]: 
0    False
1     True
dtype: bool
```

## [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")의 의미

참고

[`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 널 허용 dtype의 결측값 표식입니다. 일부 특수한 경우의 동작은 향후 릴리스에서 여전히 바뀔 수 있습니다.

[`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 널 허용 dtype의 결측값을 나타내는 데 사용하는 스칼라(싱글턴)입니다. [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")의 목표는 (데이터 타입에 따라 `np.nan`, `None`, `pd.NaT`를 사용하는 대신) 모든 데이터 타입에서 일관되게 사용할 수 있는 “결측” 표시를 제공하는 것입니다.

예를 들어 널 허용 정수 dtype의 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 결측값이 있으면 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 사용합니다.

```ipython
In [21]: s = pd.Series([1, 2, None], dtype="Int64")

In [22]: s
Out[22]: 
0       1
1       2
2    <NA>
dtype: Int64

In [23]: s[2]
Out[23]: <NA>

In [24]: s[2] is pd.NA
Out[24]: True
```

현재 pandas는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에서 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 사용하는 이러한 데이터 타입을 기본으로 사용하지 않으므로 dtype을 명시적으로 지정해야 합니다. 이러한 dtype으로 쉽게 변환하는 방법은 [변환 섹션](#missing-data-na-conversion)에서 설명합니다.

### 산술 및 비교 연산에서의 전파

일반적으로 결측값은 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 관련된 연산에서 *전파됩니다*. 피연산자 중 하나를 알 수 없으면 연산의 결과도 알 수 없습니다.

예를 들어 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 `np.nan`과 비슷하게 산술 연산에서 전파됩니다.

```ipython
In [25]: pd.NA + 1
Out[25]: <NA>

In [26]: "a" * pd.NA
Out[26]: <NA>
```

피연산자 중 하나가 `NA`이더라도 결과를 알 수 있는 몇 가지 특별한 경우가 있습니다.

```ipython
In [27]: pd.NA ** 0
Out[27]: 1

In [28]: 1 ** pd.NA
Out[28]: 1
```

동등성 및 비교 연산에서도 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 전파됩니다. 이는 `np.nan`과의 비교가 항상 `False`를 반환하는 `np.nan`의 동작과 다릅니다.

```ipython
In [29]: pd.NA == 1
Out[29]: <NA>

In [30]: pd.NA == pd.NA
Out[30]: <NA>

In [31]: pd.NA < 2.5
Out[31]: <NA>
```

값이 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")와 같은지 확인하려면 [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")를 사용하세요

```ipython
In [32]: pd.isna(pd.NA)
Out[32]: True
```

참고

이 기본 전파 규칙의 예외는 (평균이나 최솟값 같은) *축소*이며, 여기서 pandas는 기본적으로 결측값을 건너뜁니다. 자세한 내용은 [계산 섹션](#missing-data-calculations)을 참고하세요.

### 논리 연산

논리 연산에서 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 [3값 논리](https://en.wikipedia.org/wiki/Three-valued_logic)(또는 R, SQL, Julia와 비슷하게 *클레이니 논리*)의 규칙을 따릅니다. 이 논리는 논리적으로 필요한 경우에만 결측값을 전파한다는 뜻입니다.

예를 들어 논리 “or” 연산(`|`)에서 피연산자 중 하나가 `True`이면, 다른 값과 관계없이(즉 결측값이 `True`이든 `False`이든) 결과가 `True`임을 이미 압니다. 이 경우 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 전파되지 않습니다.

```ipython
In [33]: True | False
Out[33]: True

In [34]: True | pd.NA
Out[34]: True

In [35]: pd.NA | True
Out[35]: True
```

반면 피연산자 중 하나가 `False`이면 결과는 다른 피연산자의 값에 달려 있습니다. 따라서 이 경우 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 전파됩니다.

```ipython
In [36]: False | True
Out[36]: True

In [37]: False | False
Out[37]: False

In [38]: False | pd.NA
Out[38]: <NA>
```

논리 “and” 연산(`&`)의 동작도 비슷한 논리로 도출할 수 있습니다(이번에는 피연산자 중 하나가 이미 `False`이면 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 전파되지 않습니다).

```ipython
In [39]: False & True
Out[39]: False

In [40]: False & False
Out[40]: False

In [41]: False & pd.NA
Out[41]: False
```

```ipython
In [42]: True & True
Out[42]: True

In [43]: True & False
Out[43]: False

In [44]: True & pd.NA
Out[44]: <NA>
```

### 불리언 컨텍스트에서의 `NA`

NA의 실제 값을 알 수 없으므로 NA를 불리언 값으로 변환하는 것은 모호합니다.

```ipython
In [45]: bool(pd.NA)
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[45], line 1
----> 1 bool(pd.NA)

File pandas/_libs/missing.pyx:462, in pandas._libs.missing.NAType.__bool__()
--> 462 'Could not get source, probably due dynamically evaluated source code.'
TypeError: boolean value of NA is ambiguous
```

이는 `condition`이 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")일 수 있는 `if condition: ...`처럼 불리언으로 평가되는 컨텍스트에서는 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 사용할 수 없다는 뜻이기도 합니다. 이런 경우 [`isna()`](https://pandas.pydata.org/docs/reference/api/pandas.isna.html#pandas.isna "(pandasref에서)")를 사용해 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")인지 확인하거나, 예컨대 결측값을 미리 채워 `condition`이 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 되는 것을 피할 수 있습니다.

같은 이유로 Python 키워드 `and`, `or`, `not`은 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")와 함께 사용할 수 없습니다. 이 키워드들은 항상 피연산자에 `bool()`을 호출하며 재정의할 수 없으므로 같은 `TypeError`가 발생합니다. `and`와 `or`는 왼쪽 피연산자에만 `bool()`을 호출하므로, 이는 피연산자 위치에 따른 비대칭으로 나타납니다.

```ipython
In [46]: True and pd.NA
Out[46]: <NA>

In [47]: pd.NA and True
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[47], line 1
----> 1 pd.NA and True

File pandas/_libs/missing.pyx:462, in pandas._libs.missing.NAType.__bool__()
--> 462 'Could not get source, probably due dynamically evaluated source code.'
TypeError: boolean value of NA is ambiguous
```

대신 비트 연산자 `&`, `|`, `~`를 사용하세요. 이들은 `__and__`, `__or__`, `__invert__`로 디스패치하며 위에서 설명한 클레이니 논리를 따릅니다.

`if` 문에서 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 사용할 때도 비슷한 상황이 생깁니다. [pandas에서 if/진릿값 문 사용하기](gotchas.md#gotchas-truth)를 참고하세요.

널 허용 배열을 NumPy로 변환하면 결과 object dtype 배열에 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")가 유지되므로, 불리언 결과를 내야 하는 NumPy 연산에서 같은 `TypeError`가 발생합니다. 요소별 비교가 흔한 경우입니다. NumPy는 각 요소 쌍을 비교해 결측 항목에 대해 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 돌려받고, 결과를 bool dtype으로 변환할 때 실패합니다.

```ipython
In [48]: arr = pd.array(["a", "b", None], dtype="string")

In [49]: np.asarray(arr)
Out[49]: array(['a', 'b', <NA>], dtype=object)

In [50]: np.asarray(arr) == np.array(["a", "z"])[:, None]
---------------------------------------------------------------------------
TypeError                                 Traceback (most recent call last)
Cell In[50], line 1
----> 1 np.asarray(arr) == np.array(["a", "z"])[:, None]

File pandas/_libs/missing.pyx:462, in pandas._libs.missing.NAType.__bool__()
--> 462 'Could not get source, probably due dynamically evaluated source code.'
TypeError: boolean value of NA is ambiguous
```

`None`이나 `np.nan`처럼 NumPy가 비교할 수 있는 값으로 대체하려면 `to_numpy()`에 명시적인 `na_value`를 전달하세요.

```ipython
In [51]: arr.to_numpy(dtype=object, na_value=None) == np.array(["a", "z"])[:, None]
Out[51]: 
array([[ True, False, False],
       [False, False, False]])
```

### NumPy ufunc

[`pandas.NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")는 NumPy의 `__array_ufunc__` 프로토콜을 구현합니다. 대부분의 ufunc은 `NA`와 동작하며 일반적으로 `NA`를 반환합니다.

```ipython
In [52]: np.log(pd.NA)
Out[52]: <NA>

In [53]: np.add(pd.NA, 1)
Out[53]: <NA>
```

경고

현재 ndarray와 `NA`가 관련된 ufunc은 NA 값으로 채워진 object dtype을 반환합니다.

```ipython
In [54]: a = np.array([1, 2, 3])

In [55]: np.greater(a, pd.NA)
Out[55]: array([<NA>, <NA>, <NA>], dtype=object)
```

여기서의 반환 타입은 앞으로 다른 배열 타입을 반환하도록 바뀔 수 있습니다.

ufunc에 관한 자세한 내용은 [DataFrame과 NumPy 함수의 상호 운용](dsintro.md#dsintro-numpy-interop)를 참고하세요.

#### 변환

`np.nan`을 사용하는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 있다면, 각각 [`DataFrame.convert_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.convert_dtypes.html#pandas.DataFrame.convert_dtypes "(pandasref에서)")와 [`Series.convert_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.convert_dtypes.html#pandas.Series.convert_dtypes "(pandasref에서)")가 데이터를 [`Int64Dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Int64Dtype.html#pandas.Int64Dtype "(pandasref에서)")이나 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")처럼 [`NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 지원하는 널 허용 데이터 타입으로 변환합니다. 이는 데이터 타입이 추론된 입출력 메서드로 데이터셋을 읽어 들인 뒤에 특히 유용합니다.

```ipython
In [56]: import io

In [57]: data = io.StringIO("a,b\n,True\n2,")

In [58]: df = pd.read_csv(data)

In [59]: df.dtypes
Out[59]: 
a    float64
b     object
dtype: object

In [60]: df_conv = df.convert_dtypes()

In [61]: df_conv
Out[61]: 
      a     b
0  <NA>  True
1     2  <NA>

In [62]: df_conv.dtypes
Out[62]: 
a      Int64
b    boolean
dtype: object
```

## 결측 데이터 삽입하기

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 할당하기만 하면 결측값을 삽입할 수 있습니다. 사용되는 결측값 표식은 dtype에 따라 선택됩니다.

```ipython
In [63]: ser = pd.Series([1., 2., 3.])

In [64]: ser.loc[0] = None

In [65]: ser
Out[65]: 
0    NaN
1    2.0
2    3.0
dtype: float64

In [66]: ser = pd.Series([pd.Timestamp("2021"), pd.Timestamp("2021")])

In [67]: ser.iloc[0] = np.nan

In [68]: ser
Out[68]: 
0          NaT
1   2021-01-01
dtype: datetime64[us]

In [69]: ser = pd.Series([True, False], dtype="boolean[pyarrow]")

In [70]: ser.iloc[0] = None

In [71]: ser
Out[71]: 
0     <NA>
1    False
dtype: bool[pyarrow]
```

`object` 타입의 경우 pandas는 주어진 값을 사용합니다.

```ipython
In [72]: s = pd.Series(["a", "b", "c"], dtype=object)

In [73]: s.loc[0] = None

In [74]: s.loc[1] = np.nan

In [75]: s
Out[75]: 
0    None
1     NaN
2       c
dtype: object
```

## 결측 데이터가 있는 계산

결측값은 pandas 객체 사이의 산술 연산을 통해 전파됩니다.

```ipython
In [76]: ser1 = pd.Series([np.nan, np.nan, 2, 3])

In [77]: ser2 = pd.Series([np.nan, 1, np.nan, 4])

In [78]: ser1
Out[78]: 
0    NaN
1    NaN
2    2.0
3    3.0
dtype: float64

In [79]: ser2
Out[79]: 
0    NaN
1    1.0
2    NaN
3    4.0
dtype: float64

In [80]: ser1 + ser2
Out[80]: 
0    NaN
1    NaN
2    NaN
3    7.0
dtype: float64
```

[자료 구조 개요](basics.md#basics-stats)에서 다룬(그리고 [여기](https://pandas.pydata.org/docs/reference/series.html#api-series-stats "(pandasref에서)")와 [여기](https://pandas.pydata.org/docs/reference/frame.html#api-dataframe-stats "(pandasref에서)")에 나열된) 기술 통계와 계산 메서드는 모두 결측 데이터를 고려합니다.

기본 동작은 많은 NumPy 축소 함수와 다릅니다. 예를 들어 [`Series.std()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.std.html#pandas.Series.std "(pandasref에서)")와 [`DataFrame.std()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.std.html#pandas.DataFrame.std "(pandasref에서)") 같은 pandas 축소는 기본적으로 결측값을 건너뛰지만, [`numpy.std()`](https://numpy.org/doc/stable/reference/generated/numpy.std.html#numpy.std "(numpyref에서)")는 입력에 `nan` 값이 있으면 `nan`을 반환합니다. pandas 축소에 결측값을 포함하려면 `skipna=False`를 전달하세요.

```ipython
In [81]: ser = pd.Series([1.0, np.nan, 3.0])

In [82]: ser.std()
Out[82]: 1.4142135623730951

In [83]: ser.std(skipna=False)
Out[83]: np.float64(nan)

In [84]: np.std(ser.to_numpy(), ddof=1)
Out[84]: np.float64(nan)
```

데이터를 합산할 때 NA 값이나 빈 데이터는 0으로 취급됩니다.

```ipython
In [85]: pd.Series([np.nan]).sum()
Out[85]: np.float64(0.0)

In [86]: pd.Series([], dtype="float64").sum()
Out[86]: np.float64(0.0)
```

곱을 구할 때 NA 값이나 빈 데이터는 1로 취급됩니다.

```ipython
In [87]: pd.Series([np.nan]).prod()
Out[87]: np.float64(1.0)

In [88]: pd.Series([], dtype="float64").prod()
Out[88]: np.float64(1.0)
```

[`cumsum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumsum.html#pandas.DataFrame.cumsum "(pandasref에서)")과 [`cumprod()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.cumprod.html#pandas.DataFrame.cumprod "(pandasref에서)") 같은 누적 메서드는 기본적으로 NA 값을 무시하지만 결과 배열에는 보존합니다. 이 동작을 재정의해 계산에 NA 값을 포함하려면 `skipna=False`를 사용하세요.

```ipython
In [89]: ser = pd.Series([1, np.nan, 3, np.nan])

In [90]: ser
Out[90]: 
0    1.0
1    NaN
2    3.0
3    NaN
dtype: float64

In [91]: ser.cumsum()
Out[91]: 
0    1.0
1    NaN
2    4.0
3    NaN
dtype: float64

In [92]: ser.cumsum(skipna=False)
Out[92]: 
0    1.0
1    NaN
2    NaN
3    NaN
dtype: float64
```

## 결측 데이터 삭제하기

[`dropna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.dropna.html#pandas.DataFrame.dropna "(pandasref에서)")는 결측 데이터가 있는 행이나 열을 삭제합니다.

```ipython
In [93]: df = pd.DataFrame([[np.nan, 1, 2], [1, 2, np.nan], [1, 2, 3]])

In [94]: df
Out[94]: 
     0  1    2
0  NaN  1  2.0
1  1.0  2  NaN
2  1.0  2  3.0

In [95]: df.dropna()
Out[95]: 
     0  1    2
2  1.0  2  3.0

In [96]: df.dropna(axis=1)
Out[96]: 
   1
0  1
1  2
2  2

In [97]: ser = pd.Series([1, pd.NA], dtype="int64[pyarrow]")

In [98]: ser.dropna()
Out[98]: 
0    1
dtype: int64[pyarrow]
```

## 결측 데이터 채우기

### 값으로 채우기

[`fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html#pandas.DataFrame.fillna "(pandasref에서)")는 NA 값을 NA가 아닌 데이터로 대체합니다.

NA를 스칼라 값으로 대체합니다

```ipython
In [99]: data = {"np": [1.0, np.nan, np.nan, 2], "arrow": pd.array([1.0, pd.NA, pd.NA, 2], dtype="float64[pyarrow]")}

In [100]: df = pd.DataFrame(data)

In [101]: df
Out[101]: 
    np  arrow
0  1.0    1.0
1  NaN   <NA>
2  NaN   <NA>
3  2.0    2.0

In [102]: df.fillna(0)
Out[102]: 
    np  arrow
0  1.0    1.0
1  0.0    0.0
2  0.0    0.0
3  2.0    2.0
```

딕셔너리를 사용해 NA를 열별 값으로 대체합니다

```ipython
In [103]: df.fillna({"np": 0, "arrow": 1})
Out[103]: 
    np  arrow
0  1.0    1.0
1  0.0    1.0
2  0.0    1.0
3  2.0    2.0
```

데이터가 object dtype이면 어떤 종류의 NA 값이 있을지 제어할 수 있습니다.

```ipython
In [104]: df = pd.DataFrame({"a": [pd.NA, np.nan, None]}, dtype=object)

In [105]: df
Out[105]: 
      a
0  <NA>
1   NaN
2  None

In [106]: df.fillna(None)
Out[106]: 
      a
0  None
1  None
2  None

In [107]: df.fillna(np.nan)
Out[107]: 
     a
0  NaN
1  NaN
2  NaN

In [108]: df.fillna(pd.NA)
Out[108]: 
      a
0  <NA>
1  <NA>
2  <NA>
```

그러나 dtype이 object가 아니면 모두 그 dtype에 맞는 NA 값으로 대체됩니다.

```ipython
In [109]: data = {"np": [1.0, np.nan, np.nan, 2], "arrow": pd.array([1.0, pd.NA, pd.NA, 2], dtype="float64[pyarrow]")}

In [110]: df = pd.DataFrame(data)

In [111]: df
Out[111]: 
    np  arrow
0  1.0    1.0
1  NaN   <NA>
2  NaN   <NA>
3  2.0    2.0

In [112]: df.fillna(None)
Out[112]: 
    np  arrow
0  1.0    1.0
1  NaN   <NA>
2  NaN   <NA>
3  2.0    2.0

In [113]: df.fillna(np.nan)
Out[113]: 
    np  arrow
0  1.0    1.0
1  NaN   <NA>
2  NaN   <NA>
3  2.0    2.0

In [114]: df.fillna(pd.NA)
Out[114]: 
    np  arrow
0  1.0    1.0
1  NaN   <NA>
2  NaN   <NA>
3  2.0    2.0
```

앞이나 뒤 방향으로 빈틈 채우기

```ipython
In [115]: df.ffill()
Out[115]: 
    np  arrow
0  1.0    1.0
1  1.0    1.0
2  1.0    1.0
3  2.0    2.0

In [116]: df.bfill()
Out[116]: 
    np  arrow
0  1.0    1.0
1  2.0    2.0
2  2.0    2.0
3  2.0    2.0
```

채우는 NA 값의 수를 제한합니다

```ipython
In [117]: df.ffill(limit=1)
Out[117]: 
    np  arrow
0  1.0    1.0
1  1.0    1.0
2  NaN   <NA>
3  2.0    2.0
```

원래 객체와 채워진 객체 사이에 인덱스와 열이 정렬되는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 해당 값으로 NA 값을 대체할 수 있습니다.

```ipython
In [118]: dff = pd.DataFrame(np.arange(30, dtype=np.float64).reshape(10, 3), columns=list("ABC"))

In [119]: dff.iloc[3:5, 0] = np.nan

In [120]: dff.iloc[4:6, 1] = np.nan

In [121]: dff.iloc[5:8, 2] = np.nan

In [122]: dff
Out[122]: 
      A     B     C
0   0.0   1.0   2.0
1   3.0   4.0   5.0
2   6.0   7.0   8.0
3   NaN  10.0  11.0
4   NaN   NaN  14.0
5  15.0   NaN   NaN
6  18.0  19.0   NaN
7  21.0  22.0   NaN
8  24.0  25.0  26.0
9  27.0  28.0  29.0

In [123]: dff.fillna(dff.mean())
Out[123]: 
       A     B          C
0   0.00   1.0   2.000000
1   3.00   4.0   5.000000
2   6.00   7.0   8.000000
3  14.25  10.0  11.000000
4  14.25  14.5  14.000000
5  15.00  14.5  13.571429
6  18.00  19.0  13.571429
7  21.00  22.0  13.571429
8  24.00  25.0  26.000000
9  27.00  28.0  29.000000
```

참고

[`DataFrame.where()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.where.html#pandas.DataFrame.where "(pandasref에서)")를 사용해 NA 값을 채울 수도 있습니다. 결과는 위와 같습니다.

```ipython
In [124]: dff.where(pd.notna(dff), dff.mean(), axis="columns")
Out[124]: 
       A     B          C
0   0.00   1.0   2.000000
1   3.00   4.0   5.000000
2   6.00   7.0   8.000000
3  14.25  10.0  11.000000
4  14.25  14.5  14.000000
5  15.00  14.5  13.571429
6  18.00  19.0  13.571429
7  21.00  22.0  13.571429
8  24.00  25.0  26.000000
9  27.00  28.0  29.000000
```

### 보간

[`DataFrame.interpolate()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.interpolate.html#pandas.DataFrame.interpolate "(pandasref에서)")와 [`Series.interpolate()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.interpolate.html#pandas.Series.interpolate "(pandasref에서)")는 여러 보간 방법을 사용해 NA 값을 채웁니다.

```ipython
In [125]: df = pd.DataFrame(
   .....:     {
   .....:         "A": [1, 2.1, np.nan, 4.7, 5.6, 6.8],
   .....:         "B": [0.25, np.nan, np.nan, 4, 12.2, 14.4],
   .....:     }
   .....: )
   .....: 

In [126]: df
Out[126]: 
     A      B
0  1.0   0.25
1  2.1    NaN
2  NaN    NaN
3  4.7   4.00
4  5.6  12.20
5  6.8  14.40

In [127]: df.interpolate()
Out[127]: 
     A      B
0  1.0   0.25
1  2.1   1.50
2  3.4   2.75
3  4.7   4.00
4  5.6  12.20
5  6.8  14.40

In [128]: idx = pd.date_range("2020-01-01", periods=10, freq="D")

In [129]: data = np.random.default_rng(2).integers(0, 10, 10).astype(np.float64)

In [130]: ts = pd.Series(data, index=idx)

In [131]: ts.iloc[[1, 2, 5, 6, 9]] = np.nan

In [132]: ts
Out[132]: 
2020-01-01    8.0
2020-01-02    NaN
2020-01-03    NaN
2020-01-04    2.0
2020-01-05    4.0
2020-01-06    NaN
2020-01-07    NaN
2020-01-08    0.0
2020-01-09    3.0
2020-01-10    NaN
Freq: D, dtype: float64

In [133]: ts.plot()
Out[133]: <Axes: >
```

![../../../../pandas/_images/series_before_interpolate.png.webp](../../../pandas/_images/series_before_interpolate.png.webp)

```ipython
In [134]: ts.interpolate()
Out[134]: 
2020-01-01    8.000000
2020-01-02    6.000000
2020-01-03    4.000000
2020-01-04    2.000000
2020-01-05    4.000000
2020-01-06    2.666667
2020-01-07    1.333333
2020-01-08    0.000000
2020-01-09    3.000000
2020-01-10    3.000000
Freq: D, dtype: float64

In [135]: ts.interpolate().plot()
Out[135]: <Axes: >
```

![../../../../pandas/_images/series_interpolate.png.webp](../../../pandas/_images/series_interpolate.png.webp)

`method="time"`으로 설정하면 [`DatetimeIndex`](https://pandas.pydata.org/docs/reference/api/pandas.DatetimeIndex.html#pandas.DatetimeIndex "(pandasref에서)")의 [`Timestamp`](https://pandas.pydata.org/docs/reference/api/pandas.Timestamp.html#pandas.Timestamp "(pandasref에서)")를 기준으로 보간할 수 있습니다

```ipython
In [136]: ts2 = ts.iloc[[0, 1, 3, 7, 9]]

In [137]: ts2
Out[137]: 
2020-01-01    8.0
2020-01-02    NaN
2020-01-04    2.0
2020-01-08    0.0
2020-01-10    NaN
dtype: float64

In [138]: ts2.interpolate()
Out[138]: 
2020-01-01    8.0
2020-01-02    5.0
2020-01-04    2.0
2020-01-08    0.0
2020-01-10    0.0
dtype: float64

In [139]: ts2.interpolate(method="time")
Out[139]: 
2020-01-01    8.0
2020-01-02    6.0
2020-01-04    2.0
2020-01-08    0.0
2020-01-10    0.0
dtype: float64
```

부동소수점 인덱스에는 `method='values'`를 사용하세요.

```ipython
In [140]: idx = [0.0, 1.0, 10.0]

In [141]: ser = pd.Series([0.0, np.nan, 10.0], idx)

In [142]: ser
Out[142]: 
0.0      0.0
1.0      NaN
10.0    10.0
dtype: float64

In [143]: ser.interpolate()
Out[143]: 
0.0      0.0
1.0      5.0
10.0    10.0
dtype: float64

In [144]: ser.interpolate(method="values")
Out[144]: 
0.0      0.0
1.0      1.0
10.0    10.0
dtype: float64
```

[scipy](https://scipy.org/)가 설치되어 있으면 scipy 보간 문서([documentation](https://docs.scipy.org/doc/scipy/reference/interpolate.html#univariate-interpolation))와 참조 안내서([guide](https://docs.scipy.org/doc/scipy/tutorial/interpolate.html))에 명시된 1차원 보간 루틴의 이름을 `method`에 전달할 수 있습니다. 적절한 보간 방법은 데이터 타입에 따라 다릅니다.

팁

증가하는 속도로 커지는 시계열을 다룬다면 `method='barycentric'`을 사용하세요.

누적 분포 함수를 근사하는 값이 있다면 `method='pchip'`을 사용하세요.

매끄러운 그림을 목표로 결측값을 채우려면 `method='akima'`를 사용하세요.

```ipython
In [145]: df = pd.DataFrame(
   .....:    {
   .....:       "A": [1, 2.1, np.nan, 4.7, 5.6, 6.8],
   .....:       "B": [0.25, np.nan, np.nan, 4, 12.2, 14.4],
   .....:    }
   .....: )
   .....: 

In [146]: df
Out[146]: 
     A      B
0  1.0   0.25
1  2.1    NaN
2  NaN    NaN
3  4.7   4.00
4  5.6  12.20
5  6.8  14.40

In [147]: df.interpolate(method="barycentric")
Out[147]: 
      A       B
0  1.00   0.250
1  2.10  -7.660
2  3.53  -4.515
3  4.70   4.000
4  5.60  12.200
5  6.80  14.400

In [148]: df.interpolate(method="pchip")
Out[148]: 
         A          B
0  1.00000   0.250000
1  2.10000   0.672808
2  3.43454   1.928950
3  4.70000   4.000000
4  5.60000  12.200000
5  6.80000  14.400000

In [149]: df.interpolate(method="akima")
Out[149]: 
          A          B
0  1.000000   0.250000
1  2.100000  -0.873316
2  3.406667   0.320034
3  4.700000   4.000000
4  5.600000  12.200000
5  6.800000  14.400000
```

다항식이나 스플라인 근사로 보간할 때는 근사의 차수도 지정해야 합니다.

```ipython
In [150]: df.interpolate(method="spline", order=2)
Out[150]: 
          A          B
0  1.000000   0.250000
1  2.100000  -0.428598
2  3.404545   1.206900
3  4.700000   4.000000
4  5.600000  12.200000
5  6.800000  14.400000

In [151]: df.interpolate(method="polynomial", order=2)
Out[151]: 
          A          B
0  1.000000   0.250000
1  2.100000  -2.703846
2  3.451351  -1.453846
3  4.700000   4.000000
4  5.600000  12.200000
5  6.800000  14.400000
```

여러 방법을 비교합니다.

```ipython
In [152]: np.random.seed(2)

In [153]: ser = pd.Series(np.arange(1, 10.1, 0.25) ** 2 + np.random.randn(37))

In [154]: missing = np.array([4, 13, 14, 15, 16, 17, 18, 20, 29])

In [155]: ser.iloc[missing] = np.nan

In [156]: methods = ["linear", "quadratic", "cubic"]

In [157]: df = pd.DataFrame({m: ser.interpolate(method=m) for m in methods})

In [158]: df.plot()
Out[158]: <Axes: >
```

![../../../../pandas/_images/compare_interpolations.png.webp](../../../pandas/_images/compare_interpolations.png.webp)

[`Series.reindex()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.reindex.html#pandas.Series.reindex "(pandasref에서)")로 데이터를 확장해 새 관측값을 보간합니다.

```ipython
In [159]: ser = pd.Series(np.sort(np.random.uniform(size=100)))

# interpolate at new_index
In [160]: new_index = ser.index.union(pd.Index([49.25, 49.5, 49.75, 50.25, 50.5, 50.75]))

In [161]: interp_s = ser.reindex(new_index).interpolate(method="pchip")

In [162]: interp_s.loc[49:51]
Out[162]: 
49.00    0.471410
49.25    0.476841
49.50    0.481780
49.75    0.485998
50.00    0.489266
50.25    0.491814
50.50    0.493995
50.75    0.495763
51.00    0.497074
dtype: float64
```

#### 보간 제한

[`interpolate()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.interpolate.html#pandas.DataFrame.interpolate "(pandasref에서)")는 마지막 유효한 관측값 이후 채우는 연속된 `NaN` 값의 수를 제한하는 `limit` 키워드 인수를 받습니다

```ipython
In [163]: ser = pd.Series([np.nan, np.nan, 5, np.nan, np.nan, np.nan, 13, np.nan, np.nan])

In [164]: ser
Out[164]: 
0     NaN
1     NaN
2     5.0
3     NaN
4     NaN
5     NaN
6    13.0
7     NaN
8     NaN
dtype: float64

In [165]: ser.interpolate()
Out[165]: 
0     NaN
1     NaN
2     5.0
3     7.0
4     9.0
5    11.0
6    13.0
7    13.0
8    13.0
dtype: float64

In [166]: ser.interpolate(limit=1)
Out[166]: 
0     NaN
1     NaN
2     5.0
3     7.0
4     NaN
5     NaN
6    13.0
7    13.0
8     NaN
dtype: float64
```

`limit`은 각 빈틈 안에서 채워지는 연속된 `NaN` 값의 수에 상한을 둘 뿐, 제한보다 긴 빈틈을 건너뛰지는 않는다는 점에 유의하세요. 위에서 `5`와 `13` 사이의 `NaN` 값 세 개처럼, 연속된 `NaN` 값이 `limit`보다 많은 빈틈은 *부분적으로* 채워집니다. 이러한 빈틈을 전혀 건드리지 않으려면 나중에 마스크하세요.

기본적으로 `NaN` 값은 `forward` 방향으로 채워집니다. `backward` 방향이나 `both` 방향으로 채우려면 `limit_direction` 매개변수를 사용하세요.

```ipython
In [167]: ser.interpolate(limit=1, limit_direction="backward")
Out[167]: 
0     NaN
1     5.0
2     5.0
3     NaN
4     NaN
5    11.0
6    13.0
7     NaN
8     NaN
dtype: float64

In [168]: ser.interpolate(limit=1, limit_direction="both")
Out[168]: 
0     NaN
1     5.0
2     5.0
3     7.0
4     NaN
5    11.0
6    13.0
7    13.0
8     NaN
dtype: float64

In [169]: ser.interpolate(limit_direction="both")
Out[169]: 
0     5.0
1     5.0
2     5.0
3     7.0
4     9.0
5    11.0
6    13.0
7    13.0
8    13.0
dtype: float64
```

기본적으로 `NaN` 값은 기존의 유효한 값으로 둘러싸여 있든 기존의 유효한 값 바깥에 있든 채워집니다. `limit_area` 매개변수는 안쪽이나 바깥쪽 값만 채우도록 제한합니다.

```ipython
# fill one consecutive inside value in both directions
In [170]: ser.interpolate(limit_direction="both", limit_area="inside", limit=1)
Out[170]: 
0     NaN
1     NaN
2     5.0
3     7.0
4     NaN
5    11.0
6    13.0
7     NaN
8     NaN
dtype: float64

# fill all consecutive outside values backward
In [171]: ser.interpolate(limit_direction="backward", limit_area="outside")
Out[171]: 
0     5.0
1     5.0
2     5.0
3     NaN
4     NaN
5     NaN
6    13.0
7     NaN
8     NaN
dtype: float64

# fill all consecutive outside values in both directions
In [172]: ser.interpolate(limit_direction="both", limit_area="outside")
Out[172]: 
0     5.0
1     5.0
2     5.0
3     NaN
4     NaN
5     NaN
6    13.0
7    13.0
8    13.0
dtype: float64
```

### 값 대체하기

[`Series.replace()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.replace.html#pandas.Series.replace "(pandasref에서)")와 [`DataFrame.replace()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.replace.html#pandas.DataFrame.replace "(pandasref에서)")는 [`Series.fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.fillna.html#pandas.Series.fillna "(pandasref에서)") 및 [`DataFrame.fillna()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.fillna.html#pandas.DataFrame.fillna "(pandasref에서)")와 비슷하게 결측값을 대체하거나 삽입하는 데 사용할 수 있습니다.

```ipython
In [173]: df = pd.DataFrame(np.eye(3))

In [174]: df
Out[174]: 
     0    1    2
0  1.0  0.0  0.0
1  0.0  1.0  0.0
2  0.0  0.0  1.0

In [175]: df_missing = df.replace(0, np.nan)

In [176]: df_missing
Out[176]: 
     0    1    2
0  1.0  NaN  NaN
1  NaN  1.0  NaN
2  NaN  NaN  1.0

In [177]: df_filled = df_missing.replace(np.nan, 2)

In [178]: df_filled
Out[178]: 
     0    1    2
0  1.0  2.0  2.0
1  2.0  1.0  2.0
2  2.0  2.0  1.0
```

리스트를 전달하면 둘 이상의 값을 대체할 수 있습니다.

```ipython
In [179]: df_filled.replace([1, 44], [2, 28])
Out[179]: 
     0    1    2
0  2.0  2.0  2.0
1  2.0  2.0  2.0
2  2.0  2.0  2.0
```

매핑 딕셔너리를 사용해 대체합니다.

```ipython
In [180]: df_filled.replace({1: 44, 2: 28})
Out[180]: 
      0     1     2
0  44.0  28.0  28.0
1  28.0  44.0  28.0
2  28.0  28.0  44.0
```

#### 정규식 대체

참고

`r'hello world'`처럼 `r` 문자가 앞에 붙은 Python 문자열은 [“원시” 문자열](https://docs.python.org/3/reference/lexical_analysis.html#string-and-bytes-literals)입니다. 백슬래시에 관한 의미가 이 접두사가 없는 문자열과 다릅니다. 원시 문자열의 백슬래시는 이스케이프된 백슬래시로 해석됩니다. 예: `r'\' == '\\'`.

‘.’를 `NaN`으로 대체합니다

```ipython
In [181]: d = {"a": list(range(4)), "b": list("ab.."), "c": ["a", "b", np.nan, "d"]}

In [182]: df = pd.DataFrame(d)

In [183]: df.replace(".", np.nan)
Out[183]: 
   a    b    c
0  0    a    a
1  1    b    b
2  2  NaN  NaN
3  3  NaN    d
```

주위의 공백을 제거하는 정규식으로 ‘.’를 `NaN`으로 대체합니다

```ipython
In [184]: df.replace(r"\s*\.\s*", np.nan, regex=True)
Out[184]: 
   a    b    c
0  0    a    a
1  1    b    b
2  2  NaN  NaN
3  3  NaN    d
```

정규식의 리스트로 대체합니다.

```ipython
In [185]: df.replace([r"\.", r"(a)"], ["dot", r"\1stuff"], regex=True)
Out[185]: 
   a       b       c
0  0  astuff  astuff
1  1       b       b
2  2     dot     NaN
3  3     dot       d
```

매핑 딕셔너리의 정규식으로 대체합니다.

```ipython
In [186]: df.replace({"b": r"\s*\.\s*"}, {"b": np.nan}, regex=True)
Out[186]: 
   a    b    c
0  0    a    a
1  1    b    b
2  2  NaN  NaN
3  3  NaN    d
```

`regex` 키워드를 사용하는 정규식의 중첩된 딕셔너리를 전달합니다.

```ipython
In [187]: df.replace({"b": {"b": r""}}, regex=True)
Out[187]: 
   a  b    c
0  0  a    a
1  1       b
2  2  .  NaN
3  3  .    d

In [188]: df.replace(regex={"b": {r"\s*\.\s*": np.nan}})
Out[188]: 
   a    b    c
0  0    a    a
1  1    b    b
2  2  NaN  NaN
3  3  NaN    d

In [189]: df.replace({"b": r"\s*(\.)\s*"}, {"b": r"\1ty"}, regex=True)
Out[189]: 
   a    b    c
0  0    a    a
1  1    b    b
2  2  .ty  NaN
3  3  .ty    d
```

일치하는 것을 스칼라로 대체할 정규식의 리스트를 전달합니다.

```ipython
In [190]: df.replace([r"\s*\.\s*", r"a|b"], "placeholder", regex=True)
Out[190]: 
   a            b            c
0  0  placeholder  placeholder
1  1  placeholder  placeholder
2  2  placeholder          NaN
3  3  placeholder            d
```

모든 정규식 예제는 `to_replace` 인수를 `regex` 인수로 전달해 사용할 수도 있습니다. 이 경우 `value` 인수를 이름으로 명시적으로 전달하거나 `regex`가 중첩된 딕셔너리여야 합니다.

```ipython
In [191]: df.replace(regex=[r"\s*\.\s*", r"a|b"], value="placeholder")
Out[191]: 
   a            b            c
0  0  placeholder  placeholder
1  1  placeholder  placeholder
2  2  placeholder          NaN
3  3  placeholder            d
```

참고

`re.compile`로 만든 정규식 객체도 유효한 입력입니다.
