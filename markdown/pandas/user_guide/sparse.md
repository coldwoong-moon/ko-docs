<!-- 원문: https://pandas.pydata.org/docs/user_guide/sparse.html | pandas 3.1.2 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 희소 자료 구조

pandas는 희소 데이터를 효율적으로 저장하는 자료 구조를 제공합니다. 이는 반드시 “대부분 0”이라는 일반적인 의미에서 희소한 것은 아닙니다. 그보다는 특정 값(`NaN` / 결측값. 다만 0을 포함한 어떤 값이든 선택할 수 있음)과 일치하는 데이터가 생략되어 “압축된” 객체로 볼 수 있습니다. 압축된 값은 실제로 배열에 저장되지 않습니다.

```ipython
In [1]: arr = np.random.randn(10)

In [2]: arr[2:-2] = np.nan

In [3]: ts = pd.Series(pd.arrays.SparseArray(arr))

In [4]: ts
Out[4]: 
0    0.469112
1   -0.282863
2         NaN
3         NaN
4         NaN
5         NaN
6         NaN
7         NaN
8   -0.861849
9   -2.104569
dtype: Sparse[float64, nan]
```

dtype이 `Sparse[float64, nan]`인 것에 주목하세요. `nan`은 배열에서 `nan`인 요소가 실제로 저장되지 않고 `nan`이 아닌 요소만 저장된다는 뜻입니다. `nan`이 아닌 요소들의 dtype은 `float64`입니다.

희소 객체는 메모리 효율성을 위해 존재합니다. 대부분 NA인 큰 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")이 있다고 가정해 봅시다.

```ipython
In [5]: df = pd.DataFrame(np.random.randn(10000, 4))

In [6]: df.iloc[:9998] = np.nan

In [7]: sdf = df.astype(pd.SparseDtype("float", np.nan))

In [8]: sdf.head()
Out[8]: 
     0    1    2    3
0  NaN  NaN  NaN  NaN
1  NaN  NaN  NaN  NaN
2  NaN  NaN  NaN  NaN
3  NaN  NaN  NaN  NaN
4  NaN  NaN  NaN  NaN

In [9]: sdf.dtypes
Out[9]: 
0    Sparse[float64, nan]
1    Sparse[float64, nan]
2    Sparse[float64, nan]
3    Sparse[float64, nan]
dtype: object

In [10]: sdf.sparse.density
Out[10]: np.float64(0.0002)
```

보다시피 밀도(“압축”되지 않은 값의 %)가 매우 낮습니다. 이 희소 객체는 디스크(피클된 경우)와 Python 인터프리터에서 훨씬 적은 메모리를 차지합니다.

```ipython
In [11]: f'dense: {df.memory_usage().sum()} bytes'
Out[11]: 'dense: 320132 bytes'

In [12]: f'sparse: {sdf.memory_usage().sum()} bytes'
Out[12]: 'sparse: 228 bytes'
```

기능적으로 이들의 동작은 밀집된 대응 객체와 거의 똑같아야 합니다.

## SparseArray

[`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)")는 희소 값의 배열을 저장하기 위한 [`ExtensionArray`](https://pandas.pydata.org/docs/reference/api/pandas.api.extensions.ExtensionArray.html#pandas.api.extensions.ExtensionArray "(pandasref에서)")입니다(확장 배열에 관한 자세한 내용은 [dtypes](basics.md#basics-dtypes) 참고). 이는 `fill_value`와 다른 값만 저장하는 1차원 ndarray 유사 객체입니다.

```ipython
In [13]: arr = np.random.randn(10)

In [14]: arr[2:5] = np.nan

In [15]: arr[7:8] = np.nan

In [16]: sparr = pd.arrays.SparseArray(arr)

In [17]: sparr
Out[17]: 
<SparseArray>
[-1.9556635297215477, -1.6588664275960427,                 nan,
                 nan,                 nan,  1.1589328886422277,
 0.14529711373305043,                 nan,  0.6060271905134522,
  1.3342113401317768]
Length: 10, dtype: Sparse[float64, nan]
```

희소 배열은 `numpy.asarray()`로 일반(밀집) ndarray로 변환할 수 있습니다

```ipython
In [18]: np.asarray(sparr)
Out[18]: 
array([-1.9557, -1.6589,     nan,     nan,     nan,  1.1589,  0.1453,
           nan,  0.606 ,  1.3342])
```

## SparseDtype

`SparseArray.dtype` 프로퍼티는 두 가지 정보를 저장합니다

1. 희소하지 않은 값의 dtype
2. 스칼라 채우기 값

```ipython
In [19]: sparr.dtype
Out[19]: Sparse[float64, nan]
```

[`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)")은 dtype만 전달해 구성할 수 있습니다

```ipython
In [20]: pd.SparseDtype(np.dtype('datetime64[ns]'))
Out[20]: Sparse[datetime64[ns], np.datetime64('NaT','ns')]
```

이 경우 기본 채우기 값이 사용됩니다(NumPy dtype의 경우 이는 흔히 그 dtype의 “결측” 값입니다). 이 기본값을 재정의하려면 대신 명시적인 채우기 값을 전달할 수 있습니다

```ipython
In [21]: pd.SparseDtype(np.dtype('datetime64[ns]'),
   ....:                fill_value=pd.Timestamp('2017-01-01'))
   ....: 
Out[21]: Sparse[datetime64[ns], np.datetime64('2017-01-01T00:00:00.000000000')]
```

마지막으로 여러 곳에서 문자열 별칭 `'Sparse[dtype]'`을 사용해 희소 dtype을 지정할 수 있습니다

```ipython
In [22]: pd.array([1, 0, 0, 2], dtype='Sparse[int]')
Out[22]: 
<SparseArray>
[1, 0, 0, 2]
Length: 4, dtype: Sparse[int64, 0]
```

## 희소 접근자

pandas는 문자열 데이터의 `.str`, 범주형 데이터의 `.cat`, datetime 유사 데이터의 `.dt`와 비슷한 `.sparse` 접근자를 제공합니다. 이 네임스페이스는 희소 데이터에 특화된 어트리뷰트와 메서드를 제공합니다.

```ipython
In [23]: s = pd.Series([0, 0, 1, 2], dtype="Sparse[int]")

In [24]: s.sparse.density
Out[24]: 0.5

In [25]: s.sparse.fill_value
Out[25]: 0
```

이 접근자는 dtype이 `SparseDtype`인 데이터와, scipy COO 행렬에서 희소 데이터가 있는 Series를 만들기 위한 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)") 클래스 자체에서만 사용할 수 있습니다.

[`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")에도 `.sparse` 접근자가 추가되었습니다. 자세한 내용은 [Sparse accessor](https://pandas.pydata.org/docs/reference/frame.html#api-frame-sparse "(pandasref에서)")를 참고하세요.

## 희소 계산

[`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)")에 NumPy [ufunc](https://numpy.org/doc/stable/reference/ufuncs.html)을 적용하고 결과로 [`arrays.SparseArray`](https://pandas.pydata.org/docs/reference/api/pandas.arrays.SparseArray.html#pandas.arrays.SparseArray "(pandasref에서)")를 얻을 수 있습니다.

```ipython
In [26]: arr = pd.arrays.SparseArray([1., np.nan, np.nan, -2., np.nan])

In [27]: np.abs(arr)
Out[27]: 
<SparseArray>
[1.0, nan, nan, 2.0, nan]
Length: 5, dtype: Sparse[float64, nan]
```

*ufunc*은 `fill_value`에도 적용됩니다. 이는 올바른 밀집 결과를 얻는 데 필요합니다.

```ipython
In [28]: arr = pd.arrays.SparseArray([1., -1, -1, -2., -1], fill_value=-1)

In [29]: np.abs(arr)
Out[29]: 
<SparseArray>
[1, 1, 1, 2.0, 1]
Length: 5, dtype: Sparse[float64, 1]

In [30]: np.abs(arr).to_dense()
Out[30]: array([1., 1., 1., 2., 1.])
```

**변환**

희소에서 밀집으로 데이터를 변환하려면 `.sparse` 접근자를 사용하세요

```ipython
In [31]: sdf.sparse.to_dense()
Out[31]: 
             0         1         2         3
0          NaN       NaN       NaN       NaN
1          NaN       NaN       NaN       NaN
2          NaN       NaN       NaN       NaN
3          NaN       NaN       NaN       NaN
4          NaN       NaN       NaN       NaN
...        ...       ...       ...       ...
9995       NaN       NaN       NaN       NaN
9996       NaN       NaN       NaN       NaN
9997       NaN       NaN       NaN       NaN
9998  0.509184 -0.774928 -1.369894 -0.382141
9999  0.280249 -1.648493  1.490865 -0.890819

[10000 rows x 4 columns]
```

밀집에서 희소로 변환하려면 [`SparseDtype`](https://pandas.pydata.org/docs/reference/api/pandas.SparseDtype.html#pandas.SparseDtype "(pandasref에서)")과 함께 [`DataFrame.astype()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.astype.html#pandas.DataFrame.astype "(pandasref에서)")을 사용하세요.

```ipython
In [32]: dense = pd.DataFrame({"A": [1, 0, 0, 1]})

In [33]: dtype = pd.SparseDtype(int, fill_value=0)

In [34]: dense.astype(dtype)
Out[34]: 
   A
0  1
1  0
2  0
3  1
```

## *scipy.sparse*와의 상호 작용

희소 행렬에서 희소 값이 있는 [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 만들려면 [`DataFrame.sparse.from_spmatrix()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.from_spmatrix.html#pandas.DataFrame.sparse.from_spmatrix "(pandasref에서)")를 사용하세요.

```ipython
In [35]: from scipy.sparse import csr_matrix

In [36]: arr = np.random.random(size=(1000, 5))

In [37]: arr[arr < .9] = 0

In [38]: sp_arr = csr_matrix(arr)

In [39]: sp_arr
Out[39]: 
<Compressed Sparse Row sparse matrix of dtype 'float64'
	with 517 stored elements and shape (1000, 5)>

In [40]: sdf = pd.DataFrame.sparse.from_spmatrix(sp_arr)

In [41]: sdf.head()
Out[41]: 
          0    1    2         3    4
0   0.95638  0.0  0.0       0.0  0.0
1       0.0  0.0  0.0       0.0  0.0
2       0.0  0.0  0.0       0.0  0.0
3       0.0  0.0  0.0       0.0  0.0
4  0.999552  0.0  0.0  0.956153  0.0

In [42]: sdf.dtypes
Out[42]: 
0    Sparse[float64, 0.0]
1    Sparse[float64, 0.0]
2    Sparse[float64, 0.0]
3    Sparse[float64, 0.0]
4    Sparse[float64, 0.0]
dtype: object
```

모든 희소 형식이 지원되지만, 압축 희소 열(CSC) 행렬 형식이 아닌 행렬은 필요에 따라 데이터를 복사하며 변환됩니다. [`DataFrame`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.html#pandas.DataFrame "(pandasref에서)")을 다시 COO 형식의 희소 SciPy 행렬로 변환하려면 [`DataFrame.sparse.to_coo()`](https://pandas.pydata.org/docs/reference/api/pandas.DataFrame.sparse.to_coo.html#pandas.DataFrame.sparse.to_coo "(pandasref에서)") 메서드를 사용할 수 있습니다.

```ipython
In [43]: sdf.sparse.to_coo()
Out[43]: 
<COOrdinate sparse matrix of dtype 'float64'
	with 517 stored elements and shape (1000, 5)>
```

[`Series.sparse.to_coo()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.to_coo.html#pandas.Series.sparse.to_coo "(pandasref에서)")는 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")로 인덱싱된 희소 값이 있는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 `scipy.sparse.coo_matrix`로 변환하기 위해 구현되어 있습니다.

이 메서드에는 레벨이 둘 이상인 [`MultiIndex`](https://pandas.pydata.org/docs/reference/api/pandas.MultiIndex.html#pandas.MultiIndex "(pandasref에서)")가 필요합니다.

```ipython
In [44]: s = pd.Series([3.0, np.nan, 1.0, 3.0, np.nan, np.nan])

In [45]: s.index = pd.MultiIndex.from_tuples(
   ....:     [
   ....:         (1, 2, "a", 0),
   ....:         (1, 2, "a", 1),
   ....:         (1, 1, "b", 0),
   ....:         (1, 1, "b", 1),
   ....:         (2, 1, "b", 0),
   ....:         (2, 1, "b", 1),
   ....:     ],
   ....:     names=["A", "B", "C", "D"],
   ....: )
   ....: 

In [46]: ss = s.astype('Sparse')

In [47]: ss
Out[47]: 
A  B  C  D
1  2  a  0    3.0
         1    NaN
   1  b  0    1.0
         1    3.0
2  1  b  0    NaN
         1    NaN
dtype: Sparse[float64, nan]
```

아래 예제에서는 첫 번째와 두 번째 `MultiIndex` 레벨이 행의 레이블을 정의하고 세 번째와 네 번째 레벨이 열의 레이블을 정의하도록 지정하여 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 2차원 배열의 희소 표현으로 변환합니다. 최종 희소 표현에서 열과 행 레이블을 정렬하도록 지정하기도 합니다.

```ipython
In [48]: A, rows, columns = ss.sparse.to_coo(
   ....:     row_levels=["A", "B"], column_levels=["C", "D"], sort_labels=True
   ....: )
   ....: 

In [49]: A
Out[49]: 
<COOrdinate sparse matrix of dtype 'float64'
	with 3 stored elements and shape (3, 4)>

In [50]: A.todense()
Out[50]: 
matrix([[0., 0., 1., 3.],
        [3., 0., 0., 0.],
        [0., 0., 0., 0.]])

In [51]: rows
Out[51]: [(1, 1), (1, 2), (2, 1)]

In [52]: columns
Out[52]: [('a', 0), ('a', 1), ('b', 0), ('b', 1)]
```

다른 행과 열 레이블을 지정하면(그리고 정렬하지 않으면) 다른 희소 행렬이 만들어집니다.

```ipython
In [53]: A, rows, columns = ss.sparse.to_coo(
   ....:     row_levels=["A", "B", "C"], column_levels=["D"], sort_labels=False
   ....: )
   ....: 

In [54]: A
Out[54]: 
<COOrdinate sparse matrix of dtype 'float64'
	with 3 stored elements and shape (3, 2)>

In [55]: A.todense()
Out[55]: 
matrix([[3., 0.],
        [1., 3.],
        [0., 0.]])

In [56]: rows
Out[56]: [(1, 2, 'a'), (1, 1, 'b'), (2, 1, 'b')]

In [57]: columns
Out[57]: [(0,), (1,)]
```

편의 메서드 [`Series.sparse.from_coo()`](https://pandas.pydata.org/docs/reference/api/pandas.Series.sparse.from_coo.html#pandas.Series.sparse.from_coo "(pandasref에서)")는 `scipy.sparse.coo_matrix`에서 희소 값이 있는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 만들기 위해 구현되어 있습니다.

```ipython
In [58]: from scipy import sparse

In [59]: A = sparse.coo_matrix(([3.0, 1.0, 2.0], ([1, 0, 0], [0, 2, 3])), shape=(3, 4))

In [60]: A
Out[60]: 
<COOrdinate sparse matrix of dtype 'float64'
	with 3 stored elements and shape (3, 4)>

In [61]: A.todense()
Out[61]: 
matrix([[0., 0., 1., 2.],
        [3., 0., 0., 0.],
        [0., 0., 0., 0.]])
```

기본 동작(`dense_index=False`)은 단순히 널이 아닌 항목만 있는 [`Series`](https://pandas.pydata.org/docs/reference/api/pandas.Series.html#pandas.Series "(pandasref에서)")를 반환합니다.

```ipython
In [62]: ss = pd.Series.sparse.from_coo(A)

In [63]: ss
Out[63]: 
0  2    1.0
   3    2.0
1  0    3.0
dtype: Sparse[float64, nan]
```

`dense_index=True`를 지정하면 행렬의 행과 열 좌표의 데카르트 곱인 인덱스가 만들어집니다. 희소 행렬이 충분히 크면(그리고 희소하면) (`dense_index=False`에 비해) 상당한 양의 메모리를 소비한다는 점에 유의하세요.

```ipython
In [64]: ss_dense = pd.Series.sparse.from_coo(A, dense_index=True)

In [65]: ss_dense
Out[65]: 
1  0    3.0
   2    NaN
   3    NaN
0  0    NaN
   2    1.0
   3    2.0
   0    NaN
   2    1.0
   3    2.0
dtype: Sparse[float64, nan]
```
