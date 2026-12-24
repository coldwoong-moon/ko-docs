<!-- 원문: https://pandas.pydata.org/docs/user_guide/pyarrow.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# PyArrow 기능

pandas는 [PyArrow](https://arrow.apache.org/docs/python/index.html)를 활용해 여러 API의 기능을 확장하고 성능을 개선할 수 있습니다. 여기에는 다음이 포함됩니다.

- NumPy에 비해 더 폭넓은 [데이터 타입](https://arrow.apache.org/docs/python/api/datatypes.html)
- 모든 데이터 타입에 대한 결측 데이터 지원(NA)
- 성능이 좋은 입출력 리더 통합
- Apache Arrow 사양에 기반한 다른 데이터프레임 라이브러리(예: polars, cuDF)와의 상호 운용성 촉진

이 기능을 사용하려면 [지원되는 최소 버전의 PyArrow를 설치](../getting_started/install.md#install-optional-dependencies)했는지 확인하세요.

## 자료 구조 통합

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"), 또는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")의 열은 NumPy 배열과 비슷한 로 직접 뒷받침될 수 있습니다. 주요 pandas 자료 구조에서 이를 구성하려면 타입 문자열 뒤에 `[pyarrow]`를 붙인 문자열(예: `"int64[pyarrow]"`)을 `dtype` 매개변수에 전달하면 됩니다

```ipython
In [1]: ser = pd.Series([-1.5, 0.2, None], dtype="float32[pyarrow]")

In [2]: ser
Out[2]: 
0    -1.5
1     0.2
2    <NA>
dtype: float[pyarrow]

In [3]: idx = pd.Index([True, None], dtype="bool[pyarrow]")

In [4]: idx
Out[4]: Index([True, <NA>], dtype='bool[pyarrow]')

In [5]: df = pd.DataFrame([[1, 2], [3, 4]], dtype="uint64[pyarrow]")

In [6]: df
Out[6]: 
   0  1
0  1  2
1  3  4
```

참고

문자열 별칭 `"string[pyarrow]"`는 `pd.StringDtype("pyarrow")`에 대응하며, 이는 `dtype=pd.ArrowDtype(pa.string())`을 지정하는 것과 같지 않습니다. 일반적으로 데이터에 대한 연산은 비슷하게 동작하지만, `pd.StringDtype("pyarrow")`는 NumPy로 뒷받침되는 널 허용 타입을 반환할 수 있는 반면 `pd.ArrowDtype(pa.string())`은 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")을 반환합니다.

```ipython
In [7]: import pyarrow as pa

In [8]: data = list("abc")

In [9]: ser_sd = pd.Series(data, dtype="string[pyarrow]")

In [10]: ser_ad = pd.Series(data, dtype=pd.ArrowDtype(pa.string()))

In [11]: ser_ad.dtype == ser_sd.dtype
Out[11]: False

In [12]: ser_sd.str.contains("a")
Out[12]: 
0     True
1    False
2    False
dtype: boolean

In [13]: ser_ad.str.contains("a")
Out[13]: 
0     True
1    False
2    False
dtype: bool[pyarrow]
```

매개변수를 받는 PyArrow 타입의 경우, 그 매개변수가 있는 PyArrow 타입을 [`ArrowDtype`](https://pandas.pydata.org/docs/reference/api/pandas.ArrowDtype.html#pandas.ArrowDtype "(pandasref에서)")에 전달해 `dtype` 매개변수에 사용할 수 있습니다.

```ipython
In [14]: import pyarrow as pa

In [15]: list_str_type = pa.list_(pa.string())

In [16]: ser = pd.Series([["hello"], ["there"]], dtype=pd.ArrowDtype(list_str_type))

In [17]: ser
Out[17]: 
0    ['hello']
1    ['there']
dtype: list<item: string>[pyarrow]
```

```ipython
In [18]: from datetime import time

In [19]: idx = pd.Index([time(12, 30), None], dtype=pd.ArrowDtype(pa.time64("us")))

In [20]: idx
Out[20]: Index([12:30:00, <NA>], dtype='time64[us][pyarrow]')
```

```ipython
In [21]: from decimal import Decimal

In [22]: decimal_type = pd.ArrowDtype(pa.decimal128(3, scale=2))

In [23]: data = [[Decimal("3.19"), None], [None, Decimal("-1.23")]]

In [24]: df = pd.DataFrame(data, dtype=decimal_type)

In [25]: df
Out[25]: 
      0      1
0  3.19   <NA>
1  <NA>  -1.23
```

이미 나 가 있다면, 이를 [`arrays.ArrowExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.ArrowExtensionArray.html#pandas.arrays.ArrowExtensionArray "(pandasref에서)")에 전달해 연관된 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)"), [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)"), [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)") 객체를 구성할 수 있습니다.

```ipython
In [26]: pa_array = pa.array(
   ....:     [{"1": "2"}, {"10": "20"}, None],
   ....:     type=pa.map_(pa.string(), pa.string()),
   ....: )
   ....: 

In [27]: ser = pd.Series(pd.arrays.ArrowExtensionArray(pa_array))

In [28]: ser
Out[28]: 
0      [('1', '2')]
1    [('10', '20')]
2              <NA>
dtype: map<string, string>[pyarrow]
```

[`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")에서 pyarrow 를 가져오려면, [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")나 [`Index`](https://pandas.pydata.org/docs/reference/api/pandas.Index.html#pandas.Index "(pandasref에서)")에 pyarrow 배열 생성자를 호출하면 됩니다.

```ipython
In [29]: ser = pd.Series([1, 2, None], dtype="uint8[pyarrow]")

In [30]: pa.array(ser)
Out[30]: 
<pyarrow.lib.UInt8Array object at 0x7fd868fe1cc0>
[
  1,
  2,
  null
]

In [31]: idx = pd.Index(ser)

In [32]: pa.array(idx)
Out[32]: 
<pyarrow.lib.UInt8Array object at 0x7fd868fe23e0>
[
  1,
  2,
  null
]
```

을 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")으로 변환하려면 `types_mapper=pd.ArrowDtype`으로 메서드를 호출하면 됩니다.

```ipython
In [33]: table = pa.table([pa.array([1, 2, 3], type=pa.int64())], names=["a"])

In [34]: df = table.to_pandas(types_mapper=pd.ArrowDtype)

In [35]: df
Out[35]: 
   a
0  1
1  2
2  3

In [36]: df.dtypes
Out[36]: 
a    int64[pyarrow]
dtype: object
```

## 연산

PyArrow 자료 구조 통합은 pandas의 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)") [인터페이스](https://pandas.pydata.org/docs/development/extending.html#extending-extension-types "(pandasref에서)")를 통해 구현됩니다. 따라서 이 인터페이스가 pandas API 안에 통합된 곳에서 기능이 지원됩니다. 또한 이 기능은 사용할 수 있는 경우 PyArrow [계산 함수](https://arrow.apache.org/docs/python/api/compute.html)로 가속됩니다. 여기에는 다음이 포함됩니다.

- 숫자 집계
- 숫자 산술
- 숫자 반올림
- 논리 및 비교 함수
- 문자열 기능
- 날짜 시간 기능

다음은 네이티브 PyArrow 계산 함수로 가속되는 연산의 몇 가지 예일 뿐입니다.

```ipython
In [37]: import pyarrow as pa

In [38]: ser = pd.Series([-1.545, 0.211, None], dtype="float32[pyarrow]")

In [39]: ser.mean()
Out[39]: -0.6669999808073044

In [40]: ser + ser
Out[40]: 
0    -3.09
1    0.422
2     <NA>
dtype: float[pyarrow]

In [41]: ser > (ser + 1)
Out[41]: 
0    False
1    False
2     <NA>
dtype: bool[pyarrow]

In [42]: ser.dropna()
Out[42]: 
0   -1.545
1    0.211
dtype: float[pyarrow]

In [43]: ser.isna()
Out[43]: 
0    False
1    False
2     True
dtype: bool

In [44]: ser.fillna(0)
Out[44]: 
0   -1.545
1    0.211
2      0.0
dtype: float[pyarrow]
```

```ipython
In [45]: ser_str = pd.Series(["a", "b", None], dtype=pd.ArrowDtype(pa.string()))

In [46]: ser_str.str.startswith("a")
Out[46]: 
0     True
1    False
2     <NA>
dtype: bool[pyarrow]
```

```ipython
In [47]: from datetime import datetime

In [48]: pa_type = pd.ArrowDtype(pa.timestamp("ns"))

In [49]: ser_dt = pd.Series([datetime(2022, 1, 1), None], dtype=pa_type)

In [50]: ser_dt.dt.strftime("%Y-%m")
Out[50]: 
0    2022-01
1       <NA>
dtype: string[pyarrow]
```

## 입출력 읽기

PyArrow는 여러 pandas 입출력 리더에 통합된 입출력 읽기 기능도 제공합니다. 다음 함수들은 입출력 소스에서 읽는 속도를 높이기 위해 PyArrow로 디스패치할 수 있는 `engine` 키워드를 제공합니다.

- [`read_csv()`](https://pandas.pydata.org/docs/reference/api/pandas.read_csv.html#pandas.read_csv "(pandasref에서)")
- [`read_feather()`](https://pandas.pydata.org/docs/reference/api/pandas.read_feather.html#pandas.read_feather "(pandasref에서)")
- [`read_json()`](https://pandas.pydata.org/docs/reference/api/pandas.read_json.html#pandas.read_json "(pandasref에서)")
- [`read_orc()`](https://pandas.pydata.org/docs/reference/api/pandas.read_orc.html#pandas.read_orc "(pandasref에서)")
- [`read_parquet()`](https://pandas.pydata.org/docs/reference/api/pandas.read_parquet.html#pandas.read_parquet "(pandasref에서)")
- [`read_table()`](https://pandas.pydata.org/docs/reference/api/pandas.read_table.html#pandas.read_table "(pandasref에서)")(실험적)

```ipython
In [51]: import io

In [52]: data = io.StringIO("""a,b,c
   ....:    1,2.5,True
   ....:    3,4.5,False
   ....: """)
   ....: 

In [53]: df = pd.read_csv(data, engine="pyarrow")

In [54]: df
Out[54]: 
   a    b      c
0  1  2.5   True
1  3  4.5  False
```

기본적으로 이 함수들과 다른 모든 입출력 리더 함수는 NumPy로 뒷받침되는 데이터를 반환합니다. `dtype_backend="pyarrow"` 매개변수를 지정하면 이 리더들은 PyArrow로 뒷받침되는 데이터를 반환할 수 있습니다. 리더가 PyArrow로 뒷받침되는 데이터를 반환하기 위해 반드시 `engine="pyarrow"`를 설정할 필요는 없습니다.

```ipython
In [55]: import io

In [56]: data = io.StringIO("""a,b,c,d,e,f,g,h,i
   ....:     1,2.5,True,a,,,,,
   ....:     3,4.5,False,b,6,7.5,True,a,
   ....: """)
   ....: 

In [57]: df_pyarrow = pd.read_csv(data, dtype_backend="pyarrow")

In [58]: df_pyarrow.dtypes
Out[58]: 
a     int64[pyarrow]
b    double[pyarrow]
c      bool[pyarrow]
d    string[pyarrow]
e     int64[pyarrow]
f    double[pyarrow]
g      bool[pyarrow]
h    string[pyarrow]
i      null[pyarrow]
dtype: object
```

입출력 리더가 아닌 여러 함수도 `dtype_backend` 인수를 사용해 PyArrow로 뒷받침되는 데이터를 반환할 수 있습니다.

- [`to_numeric()`](https://pandas.pydata.org/docs/reference/api/pandas.to_numeric.html#pandas.to_numeric "(pandasref에서)")
- [`DataFrame.convert_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.convert_dtypes.html#pandas.DataFrame.convert_dtypes "(pandasref에서)")
- [`Series.convert_dtypes()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.convert_dtypes.html#pandas.Series.convert_dtypes "(pandasref에서)")
