<!-- 원문: https://pandas.pydata.org/docs/user_guide/integer_na.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 널 허용 정수 데이터 타입

[`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)")는 결측값으로 [`pandas.NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 사용합니다.

[결측 데이터 다루기](missing_data.md#missing-data)에서 pandas가 결측 데이터를 나타내는 데 주로 `NaN`을 사용한다는 것을 보았습니다. `NaN`은 부동소수점이므로 결측값이 있는 정수 배열은 강제로 부동소수점이 됩니다. 어떤 경우에는 이것이 크게 문제되지 않을 수 있습니다. 그러나 예컨대 정수 열이 식별자라면 부동소수점으로의 변환은 문제가 될 수 있습니다. 어떤 정수는 부동소수점 수로 나타낼 수조차 없습니다.

## 구성

pandas는 [`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)")를 사용해 결측값이 있을 수 있는 정수 데이터를 나타낼 수 있습니다. 이는 pandas 안에 구현된 [확장 타입](https://pandas.pydata.org/docs/development/extending.html#extending-extension-types "(pandasref에서)")입니다.

```ipython
In [1]: arr = pd.array([1, 2, None], dtype=pd.Int64Dtype())

In [2]: arr
Out[2]: 
<IntegerArray>
[1, 2, <NA>]
Length: 3, dtype: Int64
```

또는 NumPy의 `'int64'` dtype과 구별하기 위해 문자열 별칭 `"Int64"`(대문자 `"I"`에 유의)를 사용합니다.

```ipython
In [3]: pd.array([1, 2, np.nan], dtype="Int64")
Out[3]: 
<IntegerArray>
[1, 2, <NA>]
Length: 3, dtype: Int64
```

NA와 비슷한 모든 값은 [`pandas.NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")로 대체됩니다.

```ipython
In [4]: pd.array([1, 2, np.nan, None, pd.NA], dtype="Int64")
Out[4]: 
<IntegerArray>
[1, 2, <NA>, <NA>, <NA>]
Length: 5, dtype: Int64
```

이 배열은 다른 NumPy 배열처럼 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이나 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 저장할 수 있습니다.

```ipython
In [5]: pd.Series(arr)
Out[5]: 
0       1
1       2
2    <NA>
dtype: Int64
```

리스트 유사 객체를 dtype과 함께 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 생성자에 전달할 수도 있습니다.

경고

현재 [`pandas.array()`](https://pandas.pydata.org/docs/reference/api/pandas.array.html#pandas.array "(pandasref에서)")와 [`pandas.Series()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 dtype 추론에 서로 다른 규칙을 사용합니다. [`pandas.array()`](https://pandas.pydata.org/docs/reference/api/pandas.array.html#pandas.array "(pandasref에서)")는 널 허용 정수 dtype을 추론합니다

```ipython
In [6]: pd.array([1, None])
Out[6]: 
<IntegerArray>
[1, <NA>]
Length: 2, dtype: Int64

In [7]: pd.array([1, 2])
Out[7]: 
<IntegerArray>
[1, 2]
Length: 2, dtype: Int64
```

하위 호환성을 위해 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 이를 정수나 부동소수점 dtype으로 추론합니다.

```ipython
In [8]: pd.Series([1, None])
Out[8]: 
0    1.0
1    NaN
dtype: float64

In [9]: pd.Series([1, 2])
Out[9]: 
0    1
1    2
dtype: int64
```

혼란을 피하려면 dtype을 명시적으로 제공하는 것이 좋습니다.

```ipython
In [10]: pd.array([1, None], dtype="Int64")
Out[10]: 
<IntegerArray>
[1, <NA>]
Length: 2, dtype: Int64

In [11]: pd.Series([1, None], dtype="Int64")
Out[11]: 
0       1
1    <NA>
dtype: Int64
```

앞으로 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 널 허용 정수 dtype을 추론하도록 하는 옵션을 제공할 수도 있습니다.

(예컨대 나중에 채우려고) `df['new_col'] = pd.NA`로 `NA` 값의 열을 만들면 새 열의 `dtype`은 `object`로 설정됩니다. 이 열의 성능은 적절한 타입을 사용할 때보다 나쁩니다. `df['new_col'] = pd.Series(pd.NA, dtype="Int64")`(또는 `NA`를 지원하는 다른 `dtype`)를 사용하는 것이 더 좋습니다.

```ipython
In [12]: df = pd.DataFrame()

In [13]: df['objects'] = pd.NA

In [14]: df.dtypes
Out[14]: 
objects    object
dtype: object
```

## 연산

정수 배열이 관련된 연산은 NumPy 배열과 비슷하게 동작합니다. 결측값은 전파되며, 필요하면 데이터가 다른 dtype으로 강제 변환됩니다.

```ipython
In [15]: s = pd.Series([1, 2, None], dtype="Int64")

# arithmetic
In [16]: s + 1
Out[16]: 
0       2
1       3
2    <NA>
dtype: Int64

# comparison
In [17]: s == 1
Out[17]: 
0     True
1    False
2     <NA>
dtype: boolean

# slicing operation
In [18]: s.iloc[1:3]
Out[18]: 
1       2
2    <NA>
dtype: Int64

# operate with other dtypes
In [19]: s + s.iloc[1:3].astype("Int8")
Out[19]: 
0    <NA>
1       4
2    <NA>
dtype: Int64

# coerce when needed
In [20]: s + 0.01
Out[20]: 
0    1.01
1    2.01
2    <NA>
dtype: Float64
```

이 dtype들은 `DataFrame`의 일부로 동작할 수 있습니다.

```ipython
In [21]: df = pd.DataFrame({"A": s, "B": [1, 1, 3], "C": list("aab")})

In [22]: df
Out[22]: 
      A  B  C
0     1  1  a
1     2  1  a
2  <NA>  3  b

In [23]: df.dtypes
Out[23]: 
A    Int64
B    int64
C      str
dtype: object
```

이 dtype들은 병합, 재구성, 타입 변환할 수 있습니다.

```ipython
In [24]: pd.concat([df[["A"]], df[["B", "C"]]], axis=1).dtypes
Out[24]: 
A    Int64
B    int64
C      str
dtype: object

In [25]: df["A"].astype(float)
Out[25]: 
0    1.0
1    2.0
2    NaN
Name: A, dtype: float64
```

[`sum()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sum.html#pandas.DataFrame.sum "(pandasref에서)") 같은 축소 및 groupby 연산도 동작합니다.

```ipython
In [26]: df.sum(numeric_only=True)
Out[26]: 
A    3
B    5
dtype: Int64

In [27]: df.sum()
Out[27]: 
A      3
B      5
C    aab
dtype: object

In [28]: df.groupby("B").A.sum()
Out[28]: 
B
1    3
3    0
Name: A, dtype: Int64
```

## 스칼라 NA 값

[`arrays.IntegerArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.IntegerArray.html#pandas.arrays.IntegerArray "(pandasref에서)")는 스칼라 결측값으로 [`pandas.NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 사용합니다. 결측인 단일 요소를 슬라이싱하면 [`pandas.NA`](https://pandas.pydata.org/docs/reference/api/pandas.NA.html#pandas.NA "(pandasref에서)")를 반환합니다

```ipython
In [29]: a = pd.array([1, None], dtype="Int64")

In [30]: a[1]
Out[30]: <NA>
```
