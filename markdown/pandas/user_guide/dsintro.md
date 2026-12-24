<!-- 원문: https://pandas.pydata.org/docs/user_guide/dsintro.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 자료 구조 소개

시작에 도움이 되도록 pandas의 기본 자료 구조를 빠르게, 포괄적이지는 않게 훑어보겠습니다. 데이터 타입, 인덱싱, 축 레이블링, 정렬에 관한 기본 동작은 모든 객체에 적용됩니다. 시작하려면 NumPy를 임포트하고 pandas를 네임스페이스로 불러옵니다.

```ipython
In [1]: import numpy as np

In [2]: import pandas as pd
```

근본적으로 **데이터 정렬은 본질적인 것입니다**. 레이블과 데이터의 연결은 사용자가 명시적으로 끊지 않는 한 끊어지지 않습니다.

자료 구조를 간단히 소개한 다음, 기능과 메서드의 큰 범주를 각각 별도의 절에서 살펴보겠습니다.

## Series

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 모든 데이터 타입(정수, 문자열, 부동소수점 수, Python 객체 등)을 담을 수 있는 레이블이 있는 1차원 배열입니다. 축 레이블을 통틀어 **인덱스**라고 합니다. [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 만드는 기본 방법은 다음을 호출하는 것입니다.

```python
s = pd.Series(data, index=index)
```

여기서 `data`는 여러 가지가 될 수 있습니다.

- Python 딕셔너리
- ndarray
- 스칼라 값(예: 5)

전달하는 **index**는 축 레이블의 리스트입니다. 생성자의 동작은 **data**의 타입에 따라 달라집니다.

### ndarray에서 만들기

`data`가 ndarray이면 **index**는 **data**와 길이가 같아야 합니다. 인덱스를 전달하지 않으면 값이 `[0, ..., len(data) - 1]`인 인덱스가 만들어집니다.

```ipython
In [3]: s = pd.Series(np.random.randn(5), index=["a", "b", "c", "d", "e"])

In [4]: s
Out[4]: 
a    0.469112
b   -0.282863
c   -1.509059
d   -1.135632
e    1.212112
dtype: float64

In [5]: s.index
Out[5]: Index(['a', 'b', 'c', 'd', 'e'], dtype='str')

In [6]: pd.Series(np.random.randn(5))
Out[6]: 
0   -0.173215
1    0.119209
2   -1.044236
3   -0.861849
4   -2.104569
dtype: float64
```

참고

pandas는 고유하지 않은 인덱스 값을 지원합니다. 중복 인덱스 값을 지원하지 않는 연산을 시도하면 그때 예외가 발생합니다.

### 딕셔너리에서 만들기

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 딕셔너리로 인스턴스를 만들 수 있습니다.

```ipython
In [7]: d = {"b": 1, "a": 0, "c": 2}

In [8]: pd.Series(d)
Out[8]: 
b    1
a    0
c    2
dtype: int64
```

인덱스를 전달하면 인덱스의 레이블에 해당하는 data의 값을 꺼내 옵니다.

```ipython
In [9]: d = {"a": 0.0, "b": 1.0, "c": 2.0}

In [10]: pd.Series(d)
Out[10]: 
a    0.0
b    1.0
c    2.0
dtype: float64

In [11]: pd.Series(d, index=["b", "c", "d", "a"])
Out[11]: 
b    1.0
c    2.0
d    NaN
a    0.0
dtype: float64
```

참고

NaN(숫자가 아님)은 pandas에서 사용하는 표준 결측 데이터 표시입니다.

### 스칼라 값에서 만들기

`data`가 스칼라 값이면 **index**의 길이에 맞춰 값이 반복됩니다. **index**를 제공하지 않으면 기본값은 `RangeIndex(1)`입니다.

```ipython
In [12]: pd.Series(5.0, index=["a", "b", "c", "d", "e"])
Out[12]: 
a    5.0
b    5.0
c    5.0
d    5.0
e    5.0
dtype: float64
```

### Series는 ndarray와 비슷합니다

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)")와 매우 비슷하게 동작하며 대부분의 NumPy 함수에 유효한 인수입니다. 다만 슬라이싱 같은 연산은 인덱스도 함께 슬라이싱합니다.

```ipython
In [13]: s.iloc[0]
Out[13]: np.float64(0.4691122999071863)

In [14]: s.iloc[:3]
Out[14]: 
a    0.469112
b   -0.282863
c   -1.509059
dtype: float64

In [15]: s[s > s.median()]
Out[15]: 
a    0.469112
e    1.212112
dtype: float64

In [16]: s.iloc[[4, 3, 1]]
Out[16]: 
e    1.212112
d   -1.135632
b   -0.282863
dtype: float64

In [17]: np.exp(s)
Out[17]: 
a    1.598575
b    0.753623
c    0.221118
d    0.321219
e    3.360575
dtype: float64
```

참고

`s.iloc[[4, 3, 1]]` 같은 배열 기반 인덱싱은 [인덱싱 절](indexing.md#indexing)에서 다룹니다.

NumPy 배열처럼 pandas [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에는 하나의 [`dtype`](https://pandas.pydata.org/docs/reference/api/pandas.Series.dtype.html#pandas.Series.dtype "(pandasref에서)")이 있습니다.

```ipython
In [18]: s.dtype
Out[18]: dtype('float64')
```

이는 대개 NumPy dtype입니다. 그러나 pandas와 서드 파티 라이브러리는 몇몇 부분에서 NumPy의 타입 시스템을 확장하며, 이 경우 dtype은 [`ExtensionDtype`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionDtype.html#pandas.api.extensions.ExtensionDtype "(pandasref에서)")이 됩니다. pandas 안의 예로는 [범주형 데이터](categorical.md#categorical)과 [널 허용 정수 데이터 타입](integer_na.md#integer-na)가 있습니다. 자세한 내용은 [dtypes](basics.md#basics-dtypes)를 참고하세요.

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 뒷받침하는 실제 배열이 필요하면 [`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)")를 사용하세요.

```ipython
In [19]: s.array
Out[19]: 
<NumpyExtensionArray>
[ 0.4691122999071863, -0.2828633443286633, -1.5090585031735124,
 -1.1356323710171934,  1.2121120250208506]
Length: 5, dtype: float64
```

인덱스 없이 어떤 연산을 해야 할 때(예를 들어 [자동 정렬](#dsintro-alignment)을 끄기 위해) 배열에 접근하면 유용할 수 있습니다.

[`Series.array`](https://pandas.pydata.org/docs/reference/api/pandas.Series.array.html#pandas.Series.array "(pandasref에서)")는 항상 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")입니다. 간단히 말해 ExtensionArray는 [`numpy.ndarray`](https://numpy.org/doc/stable/reference/generated/numpy.ndarray.html#numpy.ndarray "(numpyref에서)") 같은 하나 이상의 *구체적인* 배열을 감싸는 얇은 래퍼입니다. pandas는 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")를 받아 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열에 저장하는 방법을 알고 있습니다. 자세한 내용은 [dtypes](basics.md#basics-dtypes)를 참고하세요.

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 ndarray와 비슷하지만, *실제* ndarray가 필요하면 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")를 사용하세요.

```ipython
In [20]: s.to_numpy()
Out[20]: array([ 0.4691, -0.2829, -1.5091, -1.1356,  1.2121])
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")로 뒷받침되더라도 [`Series.to_numpy()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.to_numpy.html#pandas.Series.to_numpy "(pandasref에서)")는 NumPy ndarray를 반환합니다.

### Series는 딕셔너리와 비슷합니다

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 인덱스 레이블로 값을 가져오고 설정할 수 있다는 점에서 크기가 고정된 딕셔너리와도 비슷합니다.

```ipython
In [21]: s["a"]
Out[21]: np.float64(0.4691122999071863)

In [22]: s["e"] = 12.0

In [23]: s
Out[23]: 
a     0.469112
b    -0.282863
c    -1.509059
d    -1.135632
e    12.000000
dtype: float64

In [24]: "e" in s
Out[24]: True

In [25]: "f" in s
Out[25]: False
```

레이블이 인덱스에 없으면 예외가 발생합니다.

```ipython
In [26]: s["f"]
---------------------------------------------------------------------------
KeyError                                  Traceback (most recent call last)
File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:3816, in Index.get_loc(self, key)
   3815 try:
-> 3816     return self._engine.get_loc(casted_key)
   3817 except KeyError as err:

File pandas/_libs/index.pyx:172, in pandas._libs.index.IndexEngine.get_loc()
--> 172 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/index.pyx:201, in pandas._libs.index.IndexEngine.get_loc()
--> 201 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/hashtable_class_helper.pxi:7726, in pandas._libs.hashtable.PyObjectHashTable.get_item()
-> 7726 'Could not get source, probably due dynamically evaluated source code.'
File pandas/_libs/hashtable_class_helper.pxi:7734, in pandas._libs.hashtable.PyObjectHashTable.get_item()
-> 7734 'Could not get source, probably due dynamically evaluated source code.'
KeyError: 'f'

The above exception was the direct cause of the following exception:

KeyError                                  Traceback (most recent call last)
Cell In[26], line 1
----> 1 s["f"]

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:1102, in Series.__getitem__(self, key)
   1098 
   1099         elif key_is_scalar:
   1100             # Note: GH#50617 in 3.0 we changed int key to always be treated as
   1101             #  a label, matching DataFrame behavior.
-> 1102             return self._get_value(key)
   1103 
   1104         # Convert generator to list before going through hashable part
   1105         # (We will iterate through the generator there to check for slices)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/series.py:1189, in Series._get_value(self, label, takeable)
   1185         if takeable:
   1186             return self._ixs(label)
   1187 
   1188         # Similar to Index.get_value, but we do not fall back to positional
-> 1189         loc = self.index.get_loc(label)
   1190 
   1191         if is_integer(loc):
   1192             return self._ixs(loc)

File /tmp/venvs/pandas/lib/python3.13/site-packages/pandas/core/indexes/base.py:3823, in Index.get_loc(self, key)
   3818     if isinstance(casted_key, slice) or (
   3819         isinstance(casted_key, abc.Iterable)
   3820         and any(isinstance(x, slice) for x in casted_key)
   3821     ):
   3822         raise InvalidIndexError(key) from err
-> 3823     raise KeyError(key) from err
   3824 except TypeError:
   3825     # If we have a listlike key, _check_indexing_error will raise
   3826     #  InvalidIndexError. Otherwise we fall through and re-raise
   3827     #  the TypeError.
   3828     self._check_indexing_error(key)

KeyError: 'f'
```

[`Series.get()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.get.html#pandas.Series.get "(pandasref에서)") 메서드를 사용하면 없는 레이블에 대해 None이나 지정한 기본값을 반환합니다.

```ipython
In [27]: s.get("f")

In [28]: s.get("f", np.nan)
Out[28]: nan
```

이 레이블들은 [어트리뷰트](indexing.md#indexing-attribute-access)로도 접근할 수 있습니다.

### Series의 벡터화 연산과 레이블 정렬

NumPy 배열을 직접 다룰 때는 보통 값을 하나씩 반복할 필요가 없습니다. pandas에서 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 다룰 때도 마찬가지입니다. [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 ndarray를 기대하는 대부분의 NumPy 메서드에도 전달할 수 있습니다.

```ipython
In [29]: s + s
Out[29]: 
a     0.938225
b    -0.565727
c    -3.018117
d    -2.271265
e    24.000000
dtype: float64

In [30]: s * 2
Out[30]: 
a     0.938225
b    -0.565727
c    -3.018117
d    -2.271265
e    24.000000
dtype: float64

In [31]: np.exp(s)
Out[31]: 
a         1.598575
b         0.753623
c         0.221118
d         0.321219
e    162754.791419
dtype: float64
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 ndarray의 핵심 차이는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 사이의 연산이 레이블을 기준으로 데이터를 자동으로 정렬한다는 것입니다. 따라서 관련된 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 레이블이 같은지 신경 쓰지 않고 계산을 작성할 수 있습니다.

```ipython
In [32]: s.iloc[1:] + s.iloc[:-1]
Out[32]: 
a         NaN
b   -0.565727
c   -3.018117
d   -2.271265
e         NaN
dtype: float64
```

정렬되지 않은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 사이의 연산 결과는 관련된 인덱스의 **합집합**을 갖습니다. 한쪽 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 레이블이 없으면 결과는 결측값 `NaN`으로 표시됩니다. 명시적인 데이터 정렬 없이 코드를 작성할 수 있다는 것은 대화형 데이터 분석과 연구에서 엄청난 자유와 유연성을 줍니다. pandas 자료 구조에 통합된 데이터 정렬 기능은 레이블이 있는 데이터를 다루는 대다수의 관련 도구와 pandas를 구별해 줍니다.

참고

일반적으로 우리는 정보 손실을 피하기 위해 인덱스가 다른 객체 사이의 연산에서 기본 결과가 인덱스의 **합집합**이 되도록 했습니다. 데이터가 없더라도 인덱스 레이블이 있다는 것은 보통 계산의 일부로서 중요한 정보입니다. 물론 **dropna** 함수로 결측 데이터가 있는 레이블을 삭제할 수 있습니다.

### name 어트리뷰트

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에는 `name` 어트리뷰트도 있습니다.

```ipython
In [33]: s = pd.Series(np.random.randn(5), name="something")

In [34]: s
Out[34]: 
0   -0.494929
1    1.071804
2    0.721555
3   -0.706771
4   -1.039575
Name: something, dtype: float64

In [35]: s.name
Out[35]: 'something'
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 `name`은 많은 경우 자동으로 할당될 수 있습니다. 특히 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에서 단일 열을 선택하면 `name`에 열 레이블이 할당됩니다.

[`pandas.Series.rename()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.rename.html#pandas.Series.rename "(pandasref에서)") 메서드로 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 이름을 바꿀 수 있습니다.

```ipython
In [36]: s2 = s.rename("different")

In [37]: s2.name
Out[37]: 'different'
```

`s`와 `s2`는 서로 다른 객체를 가리킵니다.

## DataFrame

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 타입이 서로 다를 수 있는 열을 가진, 레이블이 있는 2차원 자료 구조입니다. 스프레드시트나 SQL 테이블, 또는 Series 객체의 딕셔너리로 생각할 수 있습니다. 일반적으로 가장 흔히 사용하는 pandas 객체입니다. Series처럼 DataFrame도 여러 종류의 입력을 받습니다.

- 1차원 ndarray, 리스트, 딕셔너리, [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 딕셔너리
- 2차원 numpy.ndarray
- [구조화 또는 레코드](https://numpy.org/doc/stable/user/basics.rec.html) ndarray
- A [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")
- 다른 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")

데이터와 함께 선택적으로 **index**(행 레이블)와 **columns**(열 레이블) 인수를 전달할 수 있습니다. 인덱스나 열을 전달하면 결과 DataFrame의 인덱스나 열이 보장됩니다. 따라서 Series의 딕셔너리에 특정 인덱스를 함께 전달하면 전달한 인덱스와 일치하지 않는 데이터는 모두 버려집니다.

축 레이블을 전달하지 않으면 상식적인 규칙에 따라 입력 데이터에서 만들어집니다.

### Series나 딕셔너리의 딕셔너리에서 만들기

결과 **index**는 여러 Series의 인덱스의 **합집합**이 됩니다. 중첩된 딕셔너리가 있으면 먼저 Series로 변환됩니다. 열을 전달하지 않으면 열은 딕셔너리 키의 순서 있는 리스트가 됩니다.

```ipython
In [38]: d = {
   ....:     "one": pd.Series([1.0, 2.0, 3.0], index=["a", "b", "c"]),
   ....:     "two": pd.Series([1.0, 2.0, 3.0, 4.0], index=["a", "b", "c", "d"]),
   ....: }
   ....: 

In [39]: df = pd.DataFrame(d)

In [40]: df
Out[40]: 
   one  two
a  1.0  1.0
b  2.0  2.0
c  3.0  3.0
d  NaN  4.0

In [41]: pd.DataFrame(d, index=["d", "b", "a"])
Out[41]: 
   one  two
d  NaN  4.0
b  2.0  2.0
a  1.0  1.0

In [42]: pd.DataFrame(d, index=["d", "b", "a"], columns=["two", "three"])
Out[42]: 
   two three
d  4.0   NaN
b  2.0   NaN
a  1.0   NaN
```

행 레이블과 열 레이블은 각각 **index**와 **columns** 어트리뷰트로 접근할 수 있습니다.

참고

데이터 딕셔너리와 함께 특정 열 집합을 전달하면 전달한 열이 딕셔너리의 키를 대체합니다.

```ipython
In [43]: df.index
Out[43]: Index(['a', 'b', 'c', 'd'], dtype='str')

In [44]: df.columns
Out[44]: Index(['one', 'two'], dtype='str')
```

### ndarray / 리스트의 딕셔너리에서 만들기

모든 ndarray의 길이가 같아야 합니다. 인덱스를 전달하면 그 길이도 배열과 같아야 합니다. 인덱스를 전달하지 않으면 결과는 `range(n)`이 되며, 여기서 `n`은 배열의 길이입니다.

```ipython
In [45]: d = {"one": [1.0, 2.0, 3.0, 4.0], "two": [4.0, 3.0, 2.0, 1.0]}

In [46]: pd.DataFrame(d)
Out[46]: 
   one  two
0  1.0  4.0
1  2.0  3.0
2  3.0  2.0
3  4.0  1.0

In [47]: pd.DataFrame(d, index=["a", "b", "c", "d"])
Out[47]: 
   one  two
a  1.0  4.0
b  2.0  3.0
c  3.0  2.0
d  4.0  1.0
```

### 구조화 또는 레코드 배열에서 만들기

이 경우는 배열의 딕셔너리와 똑같이 처리됩니다.

```ipython
In [48]: data = np.zeros((2,), dtype=[("A", "i4"), ("B", "f4"), ("C", "S10")])

In [49]: data[:] = [(1, 2.0, "Hello"), (2, 3.0, "World")]

In [50]: pd.DataFrame(data)
Out[50]: 
   A    B         C
0  1  2.0  b'Hello'
1  2  3.0  b'World'

In [51]: pd.DataFrame(data, index=["first", "second"])
Out[51]: 
        A    B         C
first   1  2.0  b'Hello'
second  2  3.0  b'World'

In [52]: pd.DataFrame(data, columns=["C", "A", "B"])
Out[52]: 
          C  A    B
0  b'Hello'  1  2.0
1  b'World'  2  3.0
```

참고

DataFrame은 2차원 NumPy ndarray와 완전히 똑같이 동작하도록 만들어진 것이 아닙니다.

### 딕셔너리의 리스트에서 만들기

```ipython
In [53]: data2 = [{"a": 1, "b": 2}, {"a": 5, "b": 10, "c": 20}]

In [54]: pd.DataFrame(data2)
Out[54]: 
   a   b     c
0  1   2   NaN
1  5  10  20.0

In [55]: pd.DataFrame(data2, index=["first", "second"])
Out[55]: 
        a   b     c
first   1   2   NaN
second  5  10  20.0

In [56]: pd.DataFrame(data2, columns=["a", "b"])
Out[56]: 
   a   b
0  1   2
1  5  10
```

### 튜플의 딕셔너리에서 만들기

튜플 딕셔너리를 전달하면 MultiIndex가 있는 프레임을 자동으로 만들 수 있습니다.

```ipython
In [57]: pd.DataFrame(
   ....:     {
   ....:         ("a", "b"): {("A", "B"): 1, ("A", "C"): 2},
   ....:         ("a", "a"): {("A", "C"): 3, ("A", "B"): 4},
   ....:         ("a", "c"): {("A", "B"): 5, ("A", "C"): 6},
   ....:         ("b", "a"): {("A", "C"): 7, ("A", "B"): 8},
   ....:         ("b", "b"): {("A", "D"): 9, ("A", "B"): 10},
   ....:     }
   ....: )
   ....: 
Out[57]: 
       a              b      
       b    a    c    a     b
A B  1.0  4.0  5.0  8.0  10.0
  C  2.0  3.0  6.0  7.0   NaN
  D  NaN  NaN  NaN  NaN   9.0
```

### Series에서 만들기

결과는 입력 Series와 인덱스가 같고, 이름이 Series의 원래 이름인 열 하나를 가진 DataFrame입니다(다른 열 이름을 제공하지 않은 경우에만).

```ipython
In [58]: ser = pd.Series(range(3), index=list("abc"), name="ser")

In [59]: pd.DataFrame(ser)
Out[59]: 
   ser
a    0
b    1
c    2
```

### 네임드 튜플의 리스트에서 만들기

리스트의 첫 번째 `namedtuple`의 필드 이름이 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열을 결정합니다. 나머지 네임드 튜플(또는 튜플)은 단순히 언패킹되어 그 값이 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 행에 들어가며, 모두 첫 번째 `namedtuple`과 길이가 같아야 합니다. 길이가 다른 항목을 전달하는 것은 사용 중단되었습니다.

```ipython
In [60]: from collections import namedtuple

In [61]: Point = namedtuple("Point", "x y")

In [62]: pd.DataFrame([Point(0, 0), Point(0, 3), (2, 3)])
Out[62]: 
   x  y
0  0  0
1  0  3
2  2  3
```

### 데이터클래스의 리스트에서 만들기

[PEP557](https://www.python.org/dev/peps/pep-0557)에서 도입된 데이터클래스를 DataFrame 생성자에 전달할 수 있습니다. 데이터클래스의 리스트를 전달하는 것은 딕셔너리의 리스트를 전달하는 것과 같습니다.

리스트의 모든 값은 데이터클래스여야 하며, 리스트에 타입을 섞으면 `TypeError`가 발생한다는 점에 유의하세요.

```ipython
In [63]: from dataclasses import make_dataclass

In [64]: Point = make_dataclass("Point", [("x", int), ("y", int)])

In [65]: pd.DataFrame([Point(0, 0), Point(0, 3), Point(2, 3)])
Out[65]: 
   x  y
0  0  0
1  0  3
2  2  3
```

**결측 데이터**

결측 데이터가 있는 DataFrame을 만들려면 `np.nan`을 사용해 결측값을 나타냅니다. 또는 DataFrame 생성자의 data 인수로 `numpy.MaskedArray`를 전달할 수 있으며, 마스크된 항목은 결측으로 처리됩니다. 자세한 내용은 [결측 데이터](missing_data.md#missing-data)를 참고하세요. 구조화된 dtype의 마스크 배열은 지원되지 않으며, 이로부터 DataFrame을 만들면 오류가 발생합니다.

### 다른 생성자

**DataFrame.from_dict**

[`DataFrame.from_dict()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_dict.html#pandas.DataFrame.from_dict "(pandasref에서)")는 딕셔너리의 딕셔너리나 배열과 비슷한 시퀀스의 딕셔너리를 받아 DataFrame을 반환합니다. `orient` 매개변수를 제외하면 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 생성자처럼 동작합니다. `orient`의 기본값은 `'columns'`이지만, 딕셔너리의 키를 행 레이블로 사용하려면 `'index'`로 설정할 수 있습니다.

```ipython
In [66]: pd.DataFrame.from_dict(dict([("A", [1, 2, 3]), ("B", [4, 5, 6])]))
Out[66]: 
   A  B
0  1  4
1  2  5
2  3  6
```

`orient='index'`를 전달하면 키가 행 레이블이 됩니다. 이 경우 원하는 열 이름도 전달할 수 있습니다.

```ipython
In [67]: pd.DataFrame.from_dict(
   ....:     dict([("A", [1, 2, 3]), ("B", [4, 5, 6])]),
   ....:     orient="index",
   ....:     columns=["one", "two", "three"],
   ....: )
   ....: 
Out[67]: 
   one  two  three
A    1    2      3
B    4    5      6
```

**DataFrame.from_records**

[`DataFrame.from_records()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.from_records.html#pandas.DataFrame.from_records "(pandasref에서)")는 튜플의 리스트나 구조화된 dtype의 ndarray를 받습니다. 일반 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 생성자와 비슷하게 동작하지만, 결과 DataFrame의 인덱스가 구조화된 dtype의 특정 필드가 될 수 있다는 점이 다릅니다.

```ipython
In [68]: data
Out[68]: 
array([(1, 2., b'Hello'), (2, 3., b'World')],
      dtype=[('A', '<i4'), ('B', '<f4'), ('C', 'S10')])

In [69]: pd.DataFrame.from_records(data, index="C")
Out[69]: 
          A    B
C               
b'Hello'  1  2.0
b'World'  2  3.0
```

### 열 선택, 추가, 삭제

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 의미상 인덱스가 비슷한 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 객체의 딕셔너리처럼 다룰 수 있습니다. 열을 가져오고, 설정하고, 삭제하는 일은 대응하는 딕셔너리 연산과 같은 문법으로 동작합니다.

```ipython
In [70]: df["one"]
Out[70]: 
a    1.0
b    2.0
c    3.0
d    NaN
Name: one, dtype: float64

In [71]: df["three"] = df["one"] * df["two"]

In [72]: df["flag"] = df["one"] > 2

In [73]: df
Out[73]: 
   one  two  three   flag
a  1.0  1.0    1.0  False
b  2.0  2.0    4.0  False
c  3.0  3.0    9.0   True
d  NaN  4.0    NaN  False
```

딕셔너리처럼 열을 삭제하거나 꺼낼(pop) 수 있습니다.

```ipython
In [74]: del df["two"]

In [75]: three = df.pop("three")

In [76]: df
Out[76]: 
   one   flag
a  1.0  False
b  2.0  False
c  3.0   True
d  NaN  False
```

스칼라 값을 삽입하면 자연스럽게 전파되어 열을 채웁니다.

```ipython
In [77]: df["foo"] = "bar"

In [78]: df
Out[78]: 
   one   flag  foo
a  1.0  False  bar
b  2.0  False  bar
c  3.0   True  bar
d  NaN  False  bar
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 인덱스가 같지 않은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 삽입하면 DataFrame의 인덱스에 맞춰집니다.

```ipython
In [79]: df["one_trunc"] = df["one"][:2]

In [80]: df
Out[80]: 
   one   flag  foo  one_trunc
a  1.0  False  bar        1.0
b  2.0  False  bar        2.0
c  3.0   True  bar        NaN
d  NaN  False  bar        NaN
```

ndarray를 직접 삽입할 수도 있지만 길이가 DataFrame 인덱스의 길이와 일치해야 합니다.

기본적으로 열은 끝에 삽입됩니다. [`DataFrame.insert()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.insert.html#pandas.DataFrame.insert "(pandasref에서)")는 열의 특정 위치에 삽입합니다.

```ipython
In [81]: df.insert(1, "bar", df["one"])

In [82]: df
Out[82]: 
   one  bar   flag  foo  one_trunc
a  1.0  1.0  False  bar        1.0
b  2.0  2.0  False  bar        2.0
c  3.0  3.0   True  bar        NaN
d  NaN  NaN  False  bar        NaN
```

### 메서드 체인에서 새 열 할당하기

[dplyr의](https://dplyr.tidyverse.org/reference/mutate.html) `mutate` 동사에서 영감을 받아, DataFrame에는 기존 열에서 파생될 수 있는 새 열을 쉽게 만들 수 있는 [`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)") 메서드가 있습니다.

```ipython
In [83]: iris = pd.read_csv("data/iris.data")

In [84]: iris.head()
Out[84]: 
   SepalLength  SepalWidth  PetalLength  PetalWidth         Name
0          5.1         3.5          1.4         0.2  Iris-setosa
1          4.9         3.0          1.4         0.2  Iris-setosa
2          4.7         3.2          1.3         0.2  Iris-setosa
3          4.6         3.1          1.5         0.2  Iris-setosa
4          5.0         3.6          1.4         0.2  Iris-setosa

In [85]: iris.assign(sepal_ratio=iris["SepalWidth"] / iris["SepalLength"]).head()
Out[85]: 
   SepalLength  SepalWidth  PetalLength  PetalWidth         Name  sepal_ratio
0          5.1         3.5          1.4         0.2  Iris-setosa     0.686275
1          4.9         3.0          1.4         0.2  Iris-setosa     0.612245
2          4.7         3.2          1.3         0.2  Iris-setosa     0.680851
3          4.6         3.1          1.5         0.2  Iris-setosa     0.673913
4          5.0         3.6          1.4         0.2  Iris-setosa     0.720000
```

위 예제에서는 미리 계산한 값을 삽입했습니다. 할당 대상 DataFrame에 대해 평가할, 인수가 하나인 함수를 전달할 수도 있습니다.

```ipython
In [86]: iris.assign(sepal_ratio=lambda x: (x["SepalWidth"] / x["SepalLength"])).head()
Out[86]: 
   SepalLength  SepalWidth  PetalLength  PetalWidth         Name  sepal_ratio
0          5.1         3.5          1.4         0.2  Iris-setosa     0.686275
1          4.9         3.0          1.4         0.2  Iris-setosa     0.612245
2          4.7         3.2          1.3         0.2  Iris-setosa     0.680851
3          4.6         3.1          1.5         0.2  Iris-setosa     0.673913
4          5.0         3.6          1.4         0.2  Iris-setosa     0.720000
```

또는 [`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)")을 사용할 수도 있습니다.

```ipython
In [87]: iris.assign(sepal_ratio=pd.col("SepalWidth") / pd.col("SepalLength")).head()
Out[87]: 
   SepalLength  SepalWidth  PetalLength  PetalWidth         Name  sepal_ratio
0          5.1         3.5          1.4         0.2  Iris-setosa     0.686275
1          4.9         3.0          1.4         0.2  Iris-setosa     0.612245
2          4.7         3.2          1.3         0.2  Iris-setosa     0.680851
3          4.6         3.1          1.5         0.2  Iris-setosa     0.673913
4          5.0         3.6          1.4         0.2  Iris-setosa     0.720000
```

[`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)")은 **항상** 데이터의 사본을 반환하며 원래 DataFrame은 건드리지 않습니다.

삽입할 실제 값 대신 콜러블을 전달하면 DataFrame에 대한 참조가 바로 없을 때 유용합니다. 이는 연산 체인에서 [`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)")을 사용할 때 흔합니다. 예를 들어 DataFrame을 꽃받침 길이(Sepal Length)가 5보다 큰 관측만으로 제한하고, 비율을 계산하고, 플롯을 그릴 수 있습니다.

```ipython
In [88]: (
   ....:     iris.query("SepalLength > 5")
   ....:     .assign(
   ....:         SepalRatio=lambda x: x.SepalWidth / x.SepalLength,
   ....:         PetalRatio=lambda x: x.PetalWidth / x.PetalLength,
   ....:     )
   ....:     .plot(kind="scatter", x="SepalRatio", y="PetalRatio")
   ....: )
   ....: 
Out[88]: <Axes: xlabel='SepalRatio', ylabel='PetalRatio'>
```

![../../../../pandas/_images/basics_assign.png.webp](../../../pandas/_images/basics_assign.png.webp)

함수를 전달했으므로 할당 대상 DataFrame에 대해 함수가 계산됩니다. 중요한 점은 이것이 꽃받침 길이가 5보다 큰 행으로 필터링된 DataFrame이라는 것입니다. 필터링이 먼저 일어나고 그다음에 비율 계산이 이루어집니다. 이는 *필터링된* DataFrame에 대한 참조가 없었던 예입니다.

[`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)")의 함수 시그니처는 단순히 `**kwargs`입니다. 키는 새 필드의 열 이름이고, 값은 삽입할 값(예: [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 NumPy 배열)이거나 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 대해 호출할, 인수가 하나인 함수입니다. 새 값이 삽입된 원래 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 *사본*이 반환됩니다.

`**kwargs`의 순서는 유지됩니다. 따라서 `**kwargs`의 뒤쪽 표현식이 같은 [`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)")에서 앞서 만든 열을 참조하는 *의존적* 할당이 가능합니다.

```ipython
In [89]: dfa = pd.DataFrame({"A": [1, 2, 3], "B": [4, 5, 6]})

In [90]: dfa.assign(C=lambda x: x["A"] + x["B"], D=lambda x: x["A"] + x["C"])
Out[90]: 
   A  B  C   D
0  1  4  5   6
1  2  5  7   9
2  3  6  9  12
```

두 번째 표현식에서 `x['C']`는 새로 만든 열, 즉 `dfa['A'] + dfa['B']`와 같은 열을 가리킵니다.

### 메서드 체인에서 열 선택하기

`[]`를 사용한 선택과 비슷하게 [`DataFrame.select()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.select.html#pandas.DataFrame.select "(pandasref에서)")는 지정한 열이 있는 DataFrame을 반환하지만, 메서드이므로 체인에서 자연스럽게 조합됩니다. 열은 개별 인수로도, 하나의 리스트로도 지정할 수 있습니다.

```ipython
In [91]: dfa.select("B", "A")
Out[91]: 
   B  A
0  4  1
1  5  2
2  6  3

In [92]: dfa.select(["B", "A"])
Out[92]: 
   B  A
0  4  1
1  5  2
2  6  3
```

[`pandas.col()`](https://pandas.pydata.org/docs/reference/api/pandas.col.html#pandas.col "(pandasref에서)") 표현식이나 키워드 인수로 전달한 콜러블로 열을 계산할 수도 있습니다. 위치 인수로 전달한 표현식은 원래 열의 이름을 유지하고, 키워드 인수는 결과 열의 이름을 지정합니다.

```ipython
In [93]: dfa.select("A", pd.col("B") * 2, C=pd.col("A") + pd.col("B"))
Out[93]: 
   A   B   C
0  1   8   9
1  2  10  12
2  3  12  15
```

[`assign()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.assign.html#pandas.DataFrame.assign "(pandasref에서)")처럼 뒤쪽 인수는 같은 호출에서 앞서 계산한 열을 참조할 수 있지만, 결과에는 요청한 열만 들어 있습니다.

```ipython
In [94]: dfa.select("A", C=pd.col("A") + pd.col("B"), D=pd.col("C") * 2)
Out[94]: 
   A  C   D
0  1  5  10
1  2  7  14
2  3  9  18
```

자세한 내용은 [select로 열 선택하기](indexing.md#indexing-select)를 참고하세요.

### 인덱싱 / 선택

인덱싱의 기본은 다음과 같습니다.

| 연산 | 문법 | 결과 |
| --- | --- | --- |
| 열 선택 | `df[col]` | Series |
| 레이블로 행 선택 | `df.loc[label]` | Series |
| 정수 위치로 행 선택 | `df.iloc[loc]` | Series |
| 행 슬라이스 | `df[5:10]` | DataFrame |
| 불리언 벡터로 행 선택 | `df[bool_vec]` | DataFrame |

예를 들어 행 선택은 인덱스가 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열인 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 반환합니다.

```ipython
In [95]: df.loc["b"]
Out[95]: 
one            2.0
bar            2.0
flag         False
foo            bar
one_trunc      2.0
Name: b, dtype: object

In [96]: df.iloc[2]
Out[96]: 
one           3.0
bar           3.0
flag         True
foo           bar
one_trunc     NaN
Name: c, dtype: object
```

정교한 레이블 기반 인덱싱과 슬라이싱에 관한 더 철저한 설명은 [인덱싱 절](indexing.md#indexing)을 참고하세요. 재인덱싱 / 새 레이블 집합에 맞추기의 기본은 [재인덱싱 절](basics.md#basics-reindexing)에서 다룹니다.

### 데이터 정렬과 산술

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체 사이의 데이터 정렬은 **열과 인덱스(행 레이블) 모두**를 기준으로 자동으로 이루어집니다. 이번에도 결과 객체는 열 레이블과 행 레이블의 합집합을 갖습니다.

```ipython
In [97]: df = pd.DataFrame(np.random.randn(10, 4), columns=["A", "B", "C", "D"])

In [98]: df2 = pd.DataFrame(np.random.randn(7, 3), columns=["A", "B", "C"])

In [99]: df + df2
Out[99]: 
          A         B         C   D
0  0.045691 -0.014138  1.380871 NaN
1 -0.955398 -1.501007  0.037181 NaN
2 -0.662690  1.534833 -0.859691 NaN
3 -2.452949  1.237274 -0.133712 NaN
4  1.414490  1.951676 -2.320422 NaN
5 -0.494922 -1.649727 -1.084601 NaN
6 -1.047551 -0.748572 -0.805479 NaN
7       NaN       NaN       NaN NaN
8       NaN       NaN       NaN NaN
9       NaN       NaN       NaN NaN
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")과 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 사이에 연산을 할 때 기본 동작은 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 **인덱스**를 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 **열**에 맞춰 정렬하는 것이며, 따라서 행 방향으로 [브로드캐스팅](https://numpy.org/doc/stable/user/basics.broadcasting.html)합니다. 예를 들면 다음과 같습니다.

```ipython
In [100]: df - df.iloc[0]
Out[100]: 
          A         B         C         D
0  0.000000  0.000000  0.000000  0.000000
1 -1.359261 -0.248717 -0.453372 -1.754659
2  0.253128  0.829678  0.010026 -1.991234
3 -1.311128  0.054325 -1.724913 -1.620544
4  0.573025  1.500742 -0.676070  1.367331
5 -1.741248  0.781993 -1.241620 -2.053136
6 -1.240774 -0.869551 -0.153282  0.000430
7 -0.743894  0.411013 -0.929563 -0.282386
8 -1.194921  1.320690  0.238224 -1.482644
9  2.293786  1.856228  0.773289 -1.446531
```

일치와 브로드캐스팅 동작을 명시적으로 제어하려면 [유연한 이항 연산](basics.md#basics-binop) 절을 참고하세요.

스칼라와의 산술 연산은 요소별로 동작합니다.

```ipython
In [101]: df * 5 + 2
Out[101]: 
           A         B         C          D
0   3.359299 -0.124862  4.835102   3.381160
1  -3.437003 -1.368449  2.568242  -5.392133
2   4.624938  4.023526  4.885230  -6.575010
3  -3.196342  0.146766 -3.789461  -4.721559
4   6.224426  7.378849  1.454750  10.217815
5  -5.346940  3.785103 -1.373001  -6.884519
6  -2.844569 -4.472618  4.068691   3.383309
7  -0.360173  1.930201  0.187285   1.969232
8  -2.615303  6.478587  6.026220  -4.032059
9  14.828230  9.156280  8.701544  -3.851494

In [102]: 1 / df
Out[102]: 
          A          B         C           D
0  3.678365  -2.353094  1.763605    3.620145
1 -0.919624  -1.484363  8.799067   -0.676395
2  1.904807   2.470934  1.732964   -0.583090
3 -0.962215  -2.697986 -0.863638   -0.743875
4  1.183593   0.929567 -9.170108    0.608434
5 -0.680555   2.800959 -1.482360   -0.562777
6 -1.032084  -0.772485  2.416988    3.614523
7 -2.118489 -71.634509 -2.758294 -162.507295
8 -1.083352   1.116424  1.241860   -0.828904
9  0.389765   0.698687  0.746097   -0.854483

In [103]: df ** 4
Out[103]: 
           A             B         C             D
0   0.005462  3.261689e-02  0.103370  5.822320e-03
1   1.398165  2.059869e-01  0.000167  4.777482e+00
2   0.075962  2.682596e-02  0.110877  8.650845e+00
3   1.166571  1.887302e-02  1.797515  3.265879e+00
4   0.509555  1.339298e+00  0.000141  7.297019e+00
5   4.661717  1.624699e-02  0.207103  9.969092e+00
6   0.881334  2.808277e+00  0.029302  5.858632e-03
7   0.049647  3.797614e-08  0.017276  1.433866e-09
8   0.725974  6.437005e-01  0.420446  2.118275e+00
9  43.329821  4.196326e+00  3.227153  1.875802e+00
```

불리언 연산자도 요소별로 동작합니다.

```ipython
In [104]: df1 = pd.DataFrame({"a": [1, 0, 1], "b": [0, 1, 1]}, dtype=bool)

In [105]: df2 = pd.DataFrame({"a": [0, 1, 1], "b": [1, 1, 0]}, dtype=bool)

In [106]: df1 & df2
Out[106]: 
       a      b
0  False  False
1  False   True
2   True  False

In [107]: df1 | df2
Out[107]: 
      a     b
0  True  True
1  True  True
2  True  True

In [108]: df1 ^ df2
Out[108]: 
       a      b
0   True   True
1   True  False
2  False   True

In [109]: -df1
Out[109]: 
       a      b
0  False   True
1   True  False
2  False  False
```

### 전치

전치하려면 ndarray와 비슷하게 `T` 어트리뷰트나 [`DataFrame.transpose()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.transpose.html#pandas.DataFrame.transpose "(pandasref에서)")를 사용합니다.

```ipython
# only show the first 5 rows
In [110]: df[:5].T
Out[110]: 
          0         1         2         3         4
A  0.271860 -1.087401  0.524988 -1.039268  0.844885
B -0.424972 -0.673690  0.404705 -0.370647  1.075770
C  0.567020  0.113648  0.577046 -1.157892 -0.109050
D  0.276232 -1.478427 -1.715002 -1.344312  1.643563
```

### DataFrame과 NumPy 함수의 상호 운용

대부분의 NumPy 함수는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에 직접 호출할 수 있습니다.

```ipython
In [111]: np.exp(df)
Out[111]: 
           A         B         C         D
0   1.312403  0.653788  1.763006  1.318154
1   0.337092  0.509824  1.120358  0.227996
2   1.690438  1.498861  1.780770  0.179963
3   0.353713  0.690288  0.314148  0.260719
4   2.327710  2.932249  0.896686  5.173571
5   0.230066  1.429065  0.509360  0.169161
6   0.379495  0.274028  1.512461  1.318720
7   0.623732  0.986137  0.695904  0.993865
8   0.397301  2.449092  2.237242  0.299269
9  13.009059  4.183951  3.820223  0.310274

In [112]: np.asarray(df)
Out[112]: 
array([[ 0.2719, -0.425 ,  0.567 ,  0.2762],
       [-1.0874, -0.6737,  0.1136, -1.4784],
       [ 0.525 ,  0.4047,  0.577 , -1.715 ],
       [-1.0393, -0.3706, -1.1579, -1.3443],
       [ 0.8449,  1.0758, -0.109 ,  1.6436],
       [-1.4694,  0.357 , -0.6746, -1.7769],
       [-0.9689, -1.2945,  0.4137,  0.2767],
       [-0.472 , -0.014 , -0.3625, -0.0062],
       [-0.9231,  0.8957,  0.8052, -1.2064],
       [ 2.5656,  1.4313,  1.3403, -1.1703]])
```

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 인덱싱 의미와 데이터 모델이 n차원 배열과 군데군데 상당히 다르므로 ndarray를 그대로 대체하도록 만들어진 것이 아닙니다.

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")는 `__array_ufunc__`를 구현하므로 NumPy의 [유니버설 함수](https://numpy.org/doc/stable/reference/ufuncs.html)와 함께 동작할 수 있습니다.

ufunc는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")의 내부 배열에 적용됩니다.

```ipython
In [113]: ser = pd.Series([1, 2, 3, 4])

In [114]: np.exp(ser)
Out[114]: 
0     2.718282
1     7.389056
2    20.085537
3    54.598150
dtype: float64
```

여러 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 ufunc에 전달하면 연산을 수행하기 전에 정렬됩니다.

라이브러리의 다른 부분과 마찬가지로 pandas는 입력이 여러 개인 ufunc의 일부로서 레이블이 있는 입력을 자동으로 정렬합니다. 예를 들어 레이블 순서가 다른 두 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에 `numpy.remainder()`를 사용하면 연산 전에 정렬됩니다.

```ipython
In [115]: ser1 = pd.Series([1, 2, 3], index=["a", "b", "c"])

In [116]: ser2 = pd.Series([1, 3, 5], index=["b", "a", "c"])

In [117]: ser1
Out[117]: 
a    1
b    2
c    3
dtype: int64

In [118]: ser2
Out[118]: 
b    1
a    3
c    5
dtype: int64

In [119]: np.remainder(ser1, ser2)
Out[119]: 
a    1
b    0
c    3
dtype: int64
```

평소처럼 두 인덱스의 합집합을 취하고, 겹치지 않는 값은 결측값으로 채웁니다.

```ipython
In [120]: ser3 = pd.Series([2, 4, 6], index=["b", "c", "d"])

In [121]: ser3
Out[121]: 
b    2
c    4
d    6
dtype: int64

In [122]: np.remainder(ser1, ser3)
Out[122]: 
a    NaN
b    0.0
c    3.0
d    NaN
dtype: float64
```

이항 ufunc를 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")와 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")에 적용하면 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 구현이 우선하며 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")가 반환됩니다.

```ipython
In [123]: ser = pd.Series([1, 2, 3])

In [124]: idx = pd.Index([4, 5, 6])

In [125]: np.maximum(ser, idx)
Out[125]: 
0    4
1    5
2    6
dtype: int64
```

NumPy ufunc는 ndarray가 아닌 배열(예: [`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)"). [희소 계산](sparse.md#sparse-calculation) 참고)로 뒷받침되는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")에도 안전하게 적용할 수 있습니다. 가능하면 내부 데이터를 ndarray로 변환하지 않고 ufunc를 적용합니다.

### 콘솔 표시

매우 큰 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")은 콘솔에 표시할 때 잘립니다. [`info()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.info.html#pandas.DataFrame.info "(pandasref에서)")로 요약을 볼 수도 있습니다. (**baseball** 데이터셋은 **plyr** R 패키지에서 가져왔습니다.)

```ipython
In [126]: baseball = pd.read_csv("data/baseball.csv")

In [127]: print(baseball)
       id     player  year  stint team  lg  ...    so  ibb  hbp   sh   sf  gidp
0   88641  womacto01  2006      2  CHN  NL  ...   4.0  0.0  0.0  3.0  0.0   0.0
1   88643  schilcu01  2006      1  BOS  AL  ...   1.0  0.0  0.0  0.0  0.0   0.0
..    ...        ...   ...    ...  ...  ..  ...   ...  ...  ...  ...  ...   ...
98  89533   aloumo01  2007      1  NYN  NL  ...  30.0  5.0  2.0  0.0  3.0  13.0
99  89534  alomasa02  2007      1  NYN  NL  ...   3.0  0.0  0.0  0.0  0.0   0.0

[100 rows x 23 columns]

In [128]: baseball.info()
<class 'pandas.DataFrame'>
RangeIndex: 100 entries, 0 to 99
Data columns (total 23 columns):
 #   Column  Non-Null Count  Dtype  
---  ------  --------------  -----  
 0   id      100 non-null    int64  
 1   player  100 non-null    str    
 2   year    100 non-null    int64  
 3   stint   100 non-null    int64  
 4   team    100 non-null    str    
 5   lg      100 non-null    str    
 6   g       100 non-null    int64  
 7   ab      100 non-null    int64  
 8   r       100 non-null    int64  
 9   h       100 non-null    int64  
 10  X2b     100 non-null    int64  
 11  X3b     100 non-null    int64  
 12  hr      100 non-null    int64  
 13  rbi     100 non-null    float64
 14  sb      100 non-null    float64
 15  cs      100 non-null    float64
 16  bb      100 non-null    int64  
 17  so      100 non-null    float64
 18  ibb     100 non-null    float64
 19  hbp     100 non-null    float64
 20  sh      100 non-null    float64
 21  sf      100 non-null    float64
 22  gidp    100 non-null    float64
dtypes: float64(9), int64(11), str(3)
memory usage: 19.5 KB
```

그러나 [`DataFrame.to_string()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.to_string.html#pandas.DataFrame.to_string "(pandasref에서)")을 사용하면 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 표 형태로 나타낸 문자열을 반환합니다. 다만 콘솔에 항상 맞지는 않습니다

```ipython
In [129]: print(baseball.iloc[-20:, :12].to_string())
       id     player  year  stint team  lg    g   ab   r    h  X2b  X3b
80  89474  finlest01  2007      1  COL  NL   43   94   9   17    3    0
81  89480  embreal01  2007      1  OAK  AL    4    0   0    0    0    0
82  89481  edmonji01  2007      1  SLN  NL  117  365  39   92   15    2
83  89482  easleda01  2007      1  NYN  NL   76  193  24   54    6    0
84  89489  delgaca01  2007      1  NYN  NL  139  538  71  139   30    0
85  89493  cormirh01  2007      1  CIN  NL    6    0   0    0    0    0
86  89494  coninje01  2007      2  NYN  NL   21   41   2    8    2    0
87  89495  coninje01  2007      1  CIN  NL   80  215  23   57   11    1
88  89497  clemero02  2007      1  NYA  AL    2    2   0    1    0    0
89  89498  claytro01  2007      2  BOS  AL    8    6   1    0    0    0
90  89499  claytro01  2007      1  TOR  AL   69  189  23   48   14    0
91  89501  cirilje01  2007      2  ARI  NL   28   40   6    8    4    0
92  89502  cirilje01  2007      1  MIN  AL   50  153  18   40    9    2
93  89521  bondsba01  2007      1  SFN  NL  126  340  75   94   14    0
94  89523  biggicr01  2007      1  HOU  NL  141  517  68  130   31    3
95  89525  benitar01  2007      2  FLO  NL   34    0   0    0    0    0
96  89526  benitar01  2007      1  SFN  NL   19    0   0    0    0    0
97  89530  ausmubr01  2007      1  HOU  NL  117  349  38   82   16    3
98  89533   aloumo01  2007      1  NYN  NL   87  328  51  112   19    1
99  89534  alomasa02  2007      1  NYN  NL    8   22   1    3    1    0
```

너비가 넓은 DataFrame은 기본적으로 여러 행에 걸쳐 출력됩니다.

```ipython
In [130]: pd.DataFrame(np.random.randn(3, 12))
Out[130]: 
         0         1         2   ...        9         10        11
0 -1.226825  0.769804 -1.281247  ... -1.110336 -0.619976  0.149748
1 -0.732339  0.687738  0.176444  ...  1.462696 -1.743161 -0.826591
2 -0.345352  1.314232  0.690579  ...  0.896171 -0.487602 -0.082240

[3 rows x 12 columns]
```

`display.width` 옵션을 설정해 한 행에 얼마나 출력할지 바꿀 수 있습니다.

```ipython
In [131]: pd.set_option("display.width", 40)  # default is 80

In [132]: pd.DataFrame(np.random.randn(3, 12))
Out[132]: 
         0         1         2   ...        9         10        11
0 -2.182937  0.380396  0.084844  ... -0.023688  2.410179  1.450520
1  0.206053 -0.251905 -2.213588  ... -0.025747 -0.988387  0.094055
2  1.262731  1.289997  0.082423  ... -0.281461  0.030711  0.109121

[3 rows x 12 columns]
```

`display.max_colwidth`를 설정해 개별 열의 최대 너비를 조정할 수 있습니다

```ipython
In [133]: datafile = {
   .....:     "filename": ["filename_01", "filename_02"],
   .....:     "path": [
   .....:         "media/user_name/storage/folder_01/filename_01",
   .....:         "media/user_name/storage/folder_02/filename_02",
   .....:     ],
   .....: }
   .....: 

In [134]: pd.set_option("display.max_colwidth", 30)

In [135]: pd.DataFrame(datafile)
Out[135]: 
      filename                           path
0  filename_01  media/user_name/storage/fo...
1  filename_02  media/user_name/storage/fo...

In [136]: pd.set_option("display.max_colwidth", 100)

In [137]: pd.DataFrame(datafile)
Out[137]: 
      filename                                           path
0  filename_01  media/user_name/storage/folder_01/filename_01
1  filename_02  media/user_name/storage/folder_02/filename_02
```

`expand_frame_repr` 옵션으로 이 기능을 끌 수도 있습니다. 그러면 테이블을 한 덩어리로 출력합니다.

### DataFrame 열의 어트리뷰트 접근과 IPython 완성

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열 레이블이 유효한 Python 변수 이름이면 어트리뷰트처럼 열에 접근할 수 있습니다.

```ipython
In [138]: df = pd.DataFrame({"foo1": np.random.randn(5), "foo2": np.random.randn(5)})

In [139]: df
Out[139]: 
       foo1      foo2
0  1.126203  0.781836
1 -0.977349 -1.071357
2  1.474071  0.441153
3 -0.064034  2.353925
4 -1.282782  0.583787

In [140]: df.foo1
Out[140]: 
0    1.126203
1   -0.977349
2    1.474071
3   -0.064034
4   -1.282782
Name: foo1, dtype: float64
```

열은 [IPython](https://ipython.org) 완성 메커니즘에도 연결되어 있으므로 탭 완성할 수 있습니다.

```ipython
In [5]: df.foo<TAB>  # noqa: E225, E999
df.foo1  df.foo2
```
