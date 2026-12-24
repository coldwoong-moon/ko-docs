<!-- 원문: https://numpy.org/doc/stable/user/quickstart.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy 빠른 시작

## 사전 준비

Python을 조금 알고 있어야 합니다. 복습이 필요하다면 [Python 튜토리얼](https://docs.python.org/tutorial/)을 참고하세요.

예제를 실행하려면 NumPy 외에 `matplotlib`도 설치되어 있어야 합니다.

**학습 대상**

이 문서는 NumPy의 배열을 빠르게 살펴보는 개요입니다. n차원(\(n>=2\)) 배열이 어떻게 표현되고 어떻게 조작할 수 있는지 보여 줍니다. 특히 (for 루프를 사용하지 않고) n차원 배열에 일반적인 함수를 적용하는 방법을 모르거나, n차원 배열의 축과 형상 속성을 이해하고 싶다면 이 글이 도움이 될 것입니다.

**학습 목표**

이 글을 읽고 나면 다음을 할 수 있습니다.

- NumPy에서 1차원, 2차원, n차원 배열의 차이를 이해합니다.
- for 루프를 사용하지 않고 n차원 배열에 몇 가지 선형대수 연산을 적용하는 방법을 이해합니다.
- n차원 배열의 축과 형상 속성을 이해합니다.

## 기초

NumPy의 주요 객체는 동질적인 다차원 배열입니다. 이는 모두 같은 타입인 요소(보통 숫자)로 이루어진 표이며, 음이 아닌 정수의 튜플로 인덱싱됩니다. NumPy에서는 차원을 *축(axis)*이라고 합니다.

예를 들어 3차원 공간에 있는 한 점의 좌표를 나타내는 배열 `[1, 2, 1]`은 축이 하나입니다. 그 축에는 요소가 3개 있으므로 길이가 3이라고 말합니다. 아래에 나온 예에서 배열은 축이 2개입니다. 첫 번째 축의 길이는 2이고, 두 번째 축의 길이는 3입니다.

```python
[[1., 0., 0.],
 [0., 1., 2.]]
```

NumPy의 배열 클래스는 `ndarray`라고 합니다. `array`라는 별칭으로도 알려져 있습니다. `numpy.array`는 1차원 배열만 다루고 기능이 더 적은 표준 Python 라이브러리 클래스 `array.array`와 같지 않다는 점에 유의하세요. `ndarray` 객체의 중요한 어트리뷰트는 다음과 같습니다.

**ndarray.ndim**
  배열의 축(차원) 수.

**ndarray.shape**
  배열의 차원. 각 차원에서 배열의 크기를 나타내는 정수의 튜플입니다. *n*개의 행과 *m*개의 열을 가진 행렬의 `shape`는 `(n,m)`입니다. 따라서 `shape` 튜플의 길이는 축의 수인 `ndim`입니다.

**ndarray.size**
  배열의 전체 요소 수. `shape`의 요소를 모두 곱한 값과 같습니다.

**ndarray.dtype**
  배열 요소의 타입을 설명하는 객체. 표준 Python 타입을 사용해 dtype을 만들거나 지정할 수 있습니다. 또한 NumPy는 자체 타입도 제공합니다. numpy.int32, numpy.int16, numpy.float64가 그 예입니다.

**ndarray.itemsize**
  배열의 각 요소의 크기(바이트). 예를 들어 `float64` 타입 요소의 배열은 `itemsize`가 8(=64/8)이고, `complex32` 타입의 배열은 `itemsize`가 4(=32/8)입니다. 이는 `ndarray.dtype.itemsize`와 같습니다.

**ndarray.data**
  배열의 실제 요소가 들어 있는 버퍼. 배열의 요소에는 인덱싱 기능으로 접근하므로 보통은 이 어트리뷰트를 사용할 필요가 없습니다.

### 예제

```python
>>> import numpy as np
>>> a = np.arange(15).reshape(3, 5)
>>> a
array([[ 0,  1,  2,  3,  4],
       [ 5,  6,  7,  8,  9],
       [10, 11, 12, 13, 14]])
>>> a.shape
(3, 5)
>>> a.ndim
2
>>> a.dtype.name
'int64'
>>> a.itemsize
8
>>> a.size
15
>>> type(a)
<class 'numpy.ndarray'>
>>> b = np.array([6, 7, 8])
>>> b
array([6, 7, 8])
>>> type(b)
<class 'numpy.ndarray'>
```

### 배열 생성

배열을 만드는 방법은 여러 가지입니다.

예를 들어 `array` 함수를 사용해 일반 Python 리스트나 튜플에서 배열을 만들 수 있습니다. 결과 배열의 타입은 시퀀스 요소의 타입으로부터 추론됩니다.

```python
>>> import numpy as np
>>> a = np.array([2, 3, 4])
>>> a
array([2, 3, 4])
>>> a.dtype
dtype('int64')
>>> b = np.array([1.2, 3.5, 5.1])
>>> b.dtype
dtype('float64')
```

흔한 실수 중 하나는 하나의 시퀀스를 인수로 제공하는 대신 여러 개의 인수로 `array`를 호출하는 것입니다.

```python
>>> a = np.array(1, 2, 3, 4)    # WRONG
Traceback (most recent call last):
  ...
TypeError: array() takes from 1 to 2 positional arguments but 4 were given
>>> a = np.array([1, 2, 3, 4])  # RIGHT
```

`array`는 시퀀스의 시퀀스를 2차원 배열로, 시퀀스의 시퀀스의 시퀀스를 3차원 배열로 변환하며, 그 이상도 마찬가지입니다.

```python
>>> b = np.array([(1.5, 2, 3), (4, 5, 6)])
>>> b
array([[1.5, 2. , 3. ],
       [4. , 5. , 6. ]])
```

배열의 타입을 생성 시점에 명시적으로 지정할 수도 있습니다.

```python
>>> c = np.array([[1, 2], [3, 4]], dtype=np.complex128)
>>> c
array([[1.+0.j, 2.+0.j],
       [3.+0.j, 4.+0.j]])
```

배열의 요소는 처음에 알 수 없지만 크기는 알고 있는 경우가 많습니다. 그래서 NumPy는 초기 자리 표시자 내용으로 배열을 만드는 여러 함수를 제공합니다. 이를 사용하면 비용이 많이 드는 연산인 배열 늘리기의 필요성을 최소화할 수 있습니다.

`zeros` 함수는 0으로 가득 찬 배열을, `ones` 함수는 1로 가득 찬 배열을, `empty` 함수는 초기 내용이 무작위이며 메모리 상태에 따라 달라지는 배열을 만듭니다. 기본적으로 생성되는 배열의 dtype은 `float64`이지만, 키워드 인수 `dtype`으로 지정할 수 있습니다.

```python
>>> np.zeros((3, 4))
array([[0., 0., 0., 0.],
       [0., 0., 0., 0.],
       [0., 0., 0., 0.]])
>>> np.ones((2, 3, 4), dtype=np.int16)
array([[[1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1]],

       [[1, 1, 1, 1],
        [1, 1, 1, 1],
        [1, 1, 1, 1]]], dtype=int16)
>>> np.empty((2, 3))
array([[3.73603959e-262, 6.02658058e-154, 6.55490914e-260],  # may vary
       [5.30498948e-313, 3.14673309e-307, 1.00000000e+000]])
```

숫자의 시퀀스를 만들기 위해 NumPy는 Python 내장 `range`와 비슷하지만 배열을 반환하는 `arange` 함수를 제공합니다.

```python
>>> np.arange(10, 30, 5)
array([10, 15, 20, 25])
>>> np.arange(0, 2, 0.3)  # it accepts float arguments
array([0. , 0.3, 0.6, 0.9, 1.2, 1.5, 1.8])
```

`arange`를 부동소수점 인수와 함께 사용하면, 부동소수점의 유한한 정밀도 때문에 얻게 될 요소의 수를 예측할 수 없는 것이 일반적입니다. 이런 이유로 보통은 간격 대신 원하는 요소의 수를 인수로 받는 `linspace` 함수를 사용하는 편이 낫습니다:

```python
>>> from numpy import pi
>>> np.linspace(0, 2, 9)                   # 9 numbers from 0 to 2
array([0.  , 0.25, 0.5 , 0.75, 1.  , 1.25, 1.5 , 1.75, 2.  ])
>>> x = np.linspace(0, 2 * pi, 100)        # useful to evaluate function at lots of points
>>> f = np.sin(x)
```

더 보기

[`array`](../../python/library/array.md#module-array "(in Python v3.15)"),
[`zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)"),
[`zeros_like`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros_like.html#numpy.zeros_like "(numpyref에서)"),
[`ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ones.html#numpy.ones "(numpyref에서)"),
[`ones_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ones_like.html#numpy.ones_like "(numpyref에서)"),
[`empty`](https://numpy.org/doc/2.5/reference/generated/numpy.empty.html#numpy.empty "(numpyref에서)"),
[`empty_like`](https://numpy.org/doc/2.5/reference/generated/numpy.empty_like.html#numpy.empty_like "(numpyref에서)"),
[`arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)"),
[`linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)"),
[`random.Generator.random`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.random.html#numpy.random.Generator.random "(numpyref에서)"),
[`random.Generator.normal`](https://numpy.org/doc/2.5/reference/generated/numpy.random.Generator.normal.html#numpy.random.Generator.normal "(numpyref에서)"),
[`fromfunction`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfunction.html#numpy.fromfunction "(numpyref에서)"),
[`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)")

### 배열 출력

배열을 출력하면 NumPy는 중첩 리스트와 비슷한 방식으로, 다만 다음과 같은 배치로 표시합니다.

- 마지막 축은 왼쪽에서 오른쪽으로 출력됩니다.
- 끝에서 두 번째 축은 위에서 아래로 출력됩니다.
- 나머지도 위에서 아래로 출력되며, 각 조각은 빈 줄로 다음 조각과 구분됩니다.

따라서 1차원 배열은 행으로, 2차원 배열은 행렬로, 3차원 배열은 행렬의 리스트로 출력됩니다.

```python
>>> a = np.arange(6)                    # 1d array
>>> print(a)
[0 1 2 3 4 5]
>>>
>>> b = np.arange(12).reshape(4, 3)     # 2d array
>>> print(b)
[[ 0  1  2]
 [ 3  4  5]
 [ 6  7  8]
 [ 9 10 11]]
>>>
>>> c = np.arange(24).reshape(2, 3, 4)  # 3d array
>>> print(c)
[[[ 0  1  2  3]
  [ 4  5  6  7]
  [ 8  9 10 11]]

 [[12 13 14 15]
  [16 17 18 19]
  [20 21 22 23]]]
```

`reshape`에 대한 자세한 내용은 [아래](#quickstart-shape-manipulation)를 참고하세요.

배열이 너무 커서 출력할 수 없으면 NumPy는 자동으로 배열의 가운데 부분을 건너뛰고 모서리만 출력합니다:

```python
>>> print(np.arange(10000))
[   0    1    2 ... 9997 9998 9999]
>>>
>>> print(np.arange(10000).reshape(100, 100))
[[   0    1    2 ...   97   98   99]
 [ 100  101  102 ...  197  198  199]
 [ 200  201  202 ...  297  298  299]
 ...
 [9700 9701 9702 ... 9797 9798 9799]
 [9800 9801 9802 ... 9897 9898 9899]
 [9900 9901 9902 ... 9997 9998 9999]]
```

이 동작을 비활성화하고 NumPy가 배열 전체를 출력하도록 강제하려면 `set_printoptions`로 출력 옵션을 변경하면 됩니다.

```python
>>> np.set_printoptions(threshold=sys.maxsize)  # sys module should be imported
```

### 기본 연산

배열에 대한 산술 연산자는 *요소별로* 적용됩니다. 새 배열이 생성되고 결과로 채워집니다.

```python
>>> a = np.array([20, 30, 40, 50])
>>> b = np.arange(4)
>>> b
array([0, 1, 2, 3])
>>> c = a - b
>>> c
array([20, 29, 38, 47])
>>> b**2
array([0, 1, 4, 9])
>>> 10 * np.sin(a)
array([ 9.12945251, -9.88031624,  7.4511316 , -2.62374854])
>>> a < 35
array([ True,  True, False, False])
```

많은 행렬 언어와 달리 NumPy 배열에서 곱셈 연산자 `*`는 요소별로 동작합니다. 행렬 곱은 (python 3.5 이상에서) `@` 연산자나 `dot` 함수 또는 메서드로 수행할 수 있습니다:

```python
>>> A = np.array([[1, 1],
...               [0, 1]])
>>> B = np.array([[2, 0],
...               [3, 4]])
>>> A * B     # elementwise product
array([[2, 0],
       [0, 4]])
>>> A @ B     # matrix product
array([[5, 4],
       [3, 4]])
>>> A.dot(B)  # another matrix product
array([[5, 4],
       [3, 4]])
```

`+=`와 `*=` 같은 일부 연산은 새 배열을 만드는 대신 기존 배열을 제자리에서 수정합니다.

```python
>>> rg = np.random.default_rng(1)  # create instance of default random number generator
>>> a = np.ones((2, 3), dtype=np.int_)
>>> b = rg.random((2, 3))
>>> a *= 3
>>> a
array([[3, 3, 3],
       [3, 3, 3]])
>>> b += a
>>> b
array([[3.51182162, 3.9504637 , 3.14415961],
       [3.94864945, 3.31183145, 3.42332645]])
>>> a += b  # b is not automatically converted to integer type
Traceback (most recent call last):
    ...
numpy._core._exceptions._UFuncOutputCastingError: Cannot cast ufunc 'add' output from dtype('float64') to dtype('int64') with casting rule 'same_kind'
```

타입이 서로 다른 배열로 연산하면 결과 배열의 타입은 더 일반적이거나 더 정밀한 쪽에 대응합니다(업캐스팅이라고 하는 동작입니다).

```python
>>> a = np.ones(3, dtype=np.int32)
>>> b = np.linspace(0, pi, 3)
>>> b.dtype.name
'float64'
>>> c = a + b
>>> c
array([1.        , 2.57079633, 4.14159265])
>>> c.dtype.name
'float64'
>>> d = np.exp(c * 1j)
>>> d
array([ 0.54030231+0.84147098j, -0.84147098+0.54030231j,
       -0.54030231-0.84147098j])
>>> d.dtype.name
'complex128'
```

배열에 있는 모든 요소의 합을 계산하는 것과 같은 많은 단항 연산은 `ndarray` 클래스의 메서드로 구현되어 있습니다.

```python
>>> a = rg.random((2, 3))
>>> a
array([[0.82770259, 0.40919914, 0.54959369],
       [0.02755911, 0.75351311, 0.53814331]])
>>> a.sum()
3.1057109529998157
>>> a.min()
0.027559113243068367
>>> a.max()
0.8277025938204418
```

기본적으로 이러한 연산은 형상과 관계없이 배열이 숫자의 리스트인 것처럼 적용됩니다. 그러나 `axis` 매개변수를 지정하면 배열의 지정한 축을 따라 연산을 적용할 수 있습니다:

```python
>>> b = np.arange(12).reshape(3, 4)
>>> b
array([[ 0,  1,  2,  3],
       [ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])
>>>
>>> b.sum(axis=0)     # sum of each column
array([12, 15, 18, 21])
>>>
>>> b.min(axis=1)     # min of each row
array([0, 4, 8])
>>>
>>> b.cumsum(axis=1)  # cumulative sum along each row
array([[ 0,  1,  3,  6],
       [ 4,  9, 15, 22],
       [ 8, 17, 27, 38]])
```

### 유니버설 함수

NumPy는 sin, cos, exp와 같은 익숙한 수학 함수를 제공합니다. NumPy에서는 이를 “유니버설 함수”(`ufunc`)라고 합니다. NumPy 안에서 이 함수들은 배열에 요소별로 동작하여 배열을 출력으로 만들어 냅니다.

```python
>>> B = np.arange(3)
>>> B
array([0, 1, 2])
>>> np.exp(B)
array([1.        , 2.71828183, 7.3890561 ])
>>> np.sqrt(B)
array([0.        , 1.        , 1.41421356])
>>> C = np.array([2., -1., 4.])
>>> np.add(B, C)
array([2., 0., 6.])
```

더 보기

[`all`](../../python/builtins/functions.md#all "(in Python v3.15)"),
[`any`](../../python/builtins/functions.md#any "(in Python v3.15)"),
[`apply_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.apply_along_axis.html#numpy.apply_along_axis "(numpyref에서)"),
[`argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.argmax.html#numpy.argmax "(numpyref에서)"),
[`argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.argmin.html#numpy.argmin "(numpyref에서)"),
[`argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.argsort.html#numpy.argsort "(numpyref에서)"),
[`average`](https://numpy.org/doc/2.5/reference/generated/numpy.average.html#numpy.average "(numpyref에서)"),
[`bincount`](https://numpy.org/doc/2.5/reference/generated/numpy.bincount.html#numpy.bincount "(numpyref에서)"),
[`ceil`](https://numpy.org/doc/2.5/reference/generated/numpy.ceil.html#numpy.ceil "(numpyref에서)"),
[`clip`](https://numpy.org/doc/2.5/reference/generated/numpy.clip.html#numpy.clip "(numpyref에서)"),
[`conj`](https://numpy.org/doc/2.5/reference/generated/numpy.conj.html#numpy.conj "(numpyref에서)"),
[`corrcoef`](https://numpy.org/doc/2.5/reference/generated/numpy.corrcoef.html#numpy.corrcoef "(numpyref에서)"),
[`cov`](https://numpy.org/doc/2.5/reference/generated/numpy.cov.html#numpy.cov "(numpyref에서)"),
[`cross`](https://numpy.org/doc/2.5/reference/generated/numpy.cross.html#numpy.cross "(numpyref에서)"),
[`cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumprod.html#numpy.cumprod "(numpyref에서)"),
[`cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumsum.html#numpy.cumsum "(numpyref에서)"),
[`diff`](https://numpy.org/doc/2.5/reference/generated/numpy.diff.html#numpy.diff "(numpyref에서)"),
[`dot`](https://numpy.org/doc/2.5/reference/generated/numpy.dot.html#numpy.dot "(numpyref에서)"),
[`floor`](https://numpy.org/doc/2.5/reference/generated/numpy.floor.html#numpy.floor "(numpyref에서)"),
[`inner`](https://numpy.org/doc/2.5/reference/generated/numpy.inner.html#numpy.inner "(numpyref에서)"),
[`invert`](https://numpy.org/doc/2.5/reference/generated/numpy.invert.html#numpy.invert "(numpyref에서)"),
[`lexsort`](https://numpy.org/doc/2.5/reference/generated/numpy.lexsort.html#numpy.lexsort "(numpyref에서)"),
[`max`](../../python/builtins/functions.md#max "(in Python v3.15)"),
[`maximum`](https://numpy.org/doc/2.5/reference/generated/numpy.maximum.html#numpy.maximum "(numpyref에서)"),
[`mean`](https://numpy.org/doc/2.5/reference/generated/numpy.mean.html#numpy.mean "(numpyref에서)"),
[`median`](https://numpy.org/doc/2.5/reference/generated/numpy.median.html#numpy.median "(numpyref에서)"),
[`min`](../../python/builtins/functions.md#min "(in Python v3.15)"),
[`minimum`](https://numpy.org/doc/2.5/reference/generated/numpy.minimum.html#numpy.minimum "(numpyref에서)"),
[`nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)"),
[`outer`](https://numpy.org/doc/2.5/reference/generated/numpy.outer.html#numpy.outer "(numpyref에서)"),
[`prod`](https://numpy.org/doc/2.5/reference/generated/numpy.prod.html#numpy.prod "(numpyref에서)"),
[`re`](../../python/library/re.md#module-re "(in Python v3.15)"),
[`round`](../../python/builtins/functions.md#round "(in Python v3.15)"),
[`sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)"),
[`std`](https://numpy.org/doc/2.5/reference/generated/numpy.std.html#numpy.std "(numpyref에서)"),
[`sum`](../../python/builtins/functions.md#sum "(in Python v3.15)"),
[`trace`](../../python/library/trace.md#module-trace "(in Python v3.15)"),
[`transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.transpose.html#numpy.transpose "(numpyref에서)"),
[`var`](https://numpy.org/doc/2.5/reference/generated/numpy.var.html#numpy.var "(numpyref에서)"),
[`vdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vdot.html#numpy.vdot "(numpyref에서)"),
[`vectorize`](https://numpy.org/doc/2.5/reference/generated/numpy.vectorize.html#numpy.vectorize "(numpyref에서)"),
[`where`](https://numpy.org/doc/2.5/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")

### 인덱싱, 슬라이싱, 순회

**1차원** 배열은 [리스트](https://docs.python.org/tutorial/introduction.html#lists)나 다른 Python 시퀀스와 마찬가지로 인덱싱하고 슬라이싱하고 순회할 수 있습니다.

```python
>>> a = np.arange(10)**3
>>> a
array([  0,   1,   8,  27,  64, 125, 216, 343, 512, 729])
>>> a[2]
8
>>> a[2:5]
array([ 8, 27, 64])
>>> # equivalent to a[0:6:2] = 1000;
>>> # from start to position 6, exclusive, set every 2nd element to 1000
>>> a[:6:2] = 1000
>>> a
array([1000,    1, 1000,   27, 1000,  125,  216,  343,  512,  729])
>>> a[::-1]  # reversed a
array([ 729,  512,  343,  216,  125, 1000,   27, 1000,    1, 1000])
>>> for i in a:
...     print(i**(1 / 3.))
...
9.999999999999998  # may vary
1.0
9.999999999999998
3.0
9.999999999999998
4.999999999999999
5.999999999999999
6.999999999999999
7.999999999999999
8.999999999999998
```

**다차원** 배열은 축마다 하나의 인덱스를 가질 수 있습니다. 이 인덱스들은 쉼표로 구분한 튜플로 지정합니다:

```python
>>> def f(x, y):
...     return 10 * x + y
...
>>> b = np.fromfunction(f, (5, 4), dtype=np.int_)
>>> b
array([[ 0,  1,  2,  3],
       [10, 11, 12, 13],
       [20, 21, 22, 23],
       [30, 31, 32, 33],
       [40, 41, 42, 43]])
>>> b[2, 3]
23
>>> b[0:5, 1]  # each row in the second column of b
array([ 1, 11, 21, 31, 41])
>>> b[:, 1]    # equivalent to the previous example
array([ 1, 11, 21, 31, 41])
>>> b[1:3, :]  # each column in the second and third row of b
array([[10, 11, 12, 13],
       [20, 21, 22, 23]])
```

축의 수보다 적은 인덱스를 제공하면, 빠진 인덱스는 완전한 슬라이스`:`로 간주됩니다

```python
>>> b[-1]   # the last row. Equivalent to b[-1, :]
array([40, 41, 42, 43])
```

`b[i]`에서 대괄호 안의 표현식은 `i` 뒤에 나머지 축을 나타내는 데 필요한 만큼 `:`이 이어지는 것으로 취급됩니다. NumPy에서는 이를 점을 사용해 `b[i, ...]`로 쓸 수도 있습니다.

**점**(`...`)은 완전한 인덱싱 튜플을 만드는 데 필요한 만큼의 콜론을 나타냅니다. 예를 들어 `x`가 축이 5개인 배열이면 다음과 같습니다.

- `x[1, 2, ...]`은 `x[1, 2, :, :, :]`과 같고,
- `x[..., 3]`은 `x[:, :, :, :, 3]`과 같으며,
- `x[4, ..., 5, :]`은 `x[4, :, :, 5, :]`과 같습니다.

```python
>>> c = np.array([[[  0,  1,  2],  # a 3D array (two stacked 2D arrays)
...                [ 10, 12, 13]],
...               [[100, 101, 102],
...                [110, 112, 113]]])
>>> c.shape
(2, 2, 3)
>>> c[1, ...]  # same as c[1, :, :] or c[1]
array([[100, 101, 102],
       [110, 112, 113]])
>>> c[..., 2]  # same as c[:, :, 2]
array([[  2,  13],
       [102, 113]])
```

다차원 배열의 **순회**는 첫 번째 축을 기준으로 이루어집니다:

```python
>>> for row in b:
...     print(row)
...
[0 1 2 3]
[10 11 12 13]
[20 21 22 23]
[30 31 32 33]
[40 41 42 43]
```

그러나 배열의 각 요소에 연산을 수행하고 싶다면 배열의 모든 요소에 대한 [이터레이터](https://docs.python.org/tutorial/classes.html#iterators)인 `flat` 어트리뷰트를 사용할 수 있습니다:

```python
>>> for element in b.flat:
...     print(element)
...
0
1
2
3
10
11
12
13
20
21
22
23
30
31
32
33
40
41
42
43
```

더 보기

[ndarray 인덱싱](basics.indexing.md#basics-indexing), [Indexing routines](https://numpy.org/doc/2.5/reference/routines.indexing.html#arrays-indexing "(numpyref에서)")(레퍼런스), [`newaxis`](https://numpy.org/doc/2.5/reference/constants.html#numpy.newaxis "(numpyref에서)"), [`ndenumerate`](https://numpy.org/doc/2.5/reference/generated/numpy.ndenumerate.html#numpy.ndenumerate "(numpyref에서)"), [`indices`](https://numpy.org/doc/2.5/reference/generated/numpy.indices.html#numpy.indices "(numpyref에서)")

## 형상 조작

### 배열의 형상 변경

배열은 각 축에 있는 요소의 수로 정해지는 형상을 갖습니다:

```python
>>> a = np.floor(10 * rg.random((3, 4)))
>>> a
array([[3., 7., 3., 4.],
       [1., 4., 2., 2.],
       [7., 2., 4., 9.]])
>>> a.shape
(3, 4)
```

배열의 형상은 여러 명령으로 변경할 수 있습니다. 다음 세 명령은 모두 수정된 배열을 반환하지만 원래 배열은 변경하지 않는다는 점에 유의하세요:

```python
>>> a.ravel()  # returns the array, flattened
array([3., 7., 3., 4., 1., 4., 2., 2., 7., 2., 4., 9.])
>>> a.reshape(6, 2)  # returns the array with a modified shape
array([[3., 7.],
       [3., 4.],
       [1., 4.],
       [2., 2.],
       [7., 2.],
       [4., 9.]])
>>> a.T  # returns the array, transposed
array([[3., 1., 7.],
       [7., 4., 2.],
       [3., 2., 4.],
       [4., 2., 9.]])
>>> a.T.shape
(4, 3)
>>> a.shape
(3, 4)
```

`ravel`로 얻은 배열에서 요소의 순서는 보통 “C 스타일”입니다. 즉 가장 오른쪽 인덱스가 “가장 빨리 변하므로” `a[0, 0]` 다음 요소는 `a[0, 1]`입니다. 배열을 다른 형상으로 바꾸는 경우에도 배열은 “C 스타일”로 취급됩니다. NumPy는 보통 이 순서로 저장된 배열을 만들기 때문에 `ravel`은 대개 인수를 복사할 필요가 없지만, 배열이 다른 배열의 슬라이스로 만들어졌거나 특이한 옵션으로 생성되었다면 복사해야 할 수도 있습니다. 선택적 인수를 사용하면 `ravel`과 `reshape` 함수가 가장 왼쪽 인덱스가 가장 빨리 변하는 FORTRAN 스타일 배열을 사용하도록 지시할 수도 있습니다.

[`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)") 함수는 형상이 수정된 인수를 반환하는 반면, [`ndarray.resize`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.resize.html#numpy.ndarray.resize "(numpyref에서)") 메서드는 배열 자체를 수정합니다:

```python
>>> a
array([[3., 7., 3., 4.],
       [1., 4., 2., 2.],
       [7., 2., 4., 9.]])
>>> a.resize((2, 6))
>>> a
array([[3., 7., 3., 4., 1., 4.],
       [2., 2., 7., 2., 4., 9.]])
```

형상을 바꾸는 연산에서 어떤 차원을 `-1`로 지정하면 나머지 차원이 자동으로 계산됩니다:

```python
>>> a.reshape(3, -1)
array([[3., 7., 3., 4.],
       [1., 4., 2., 2.],
       [7., 2., 4., 9.]])
```

더 보기

[`ndarray.shape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html#numpy.ndarray.shape "(numpyref에서)"),
[`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)"),
[`resize`](https://numpy.org/doc/2.5/reference/generated/numpy.resize.html#numpy.resize "(numpyref에서)"),
[`ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html#numpy.ravel "(numpyref에서)")

### 서로 다른 배열 쌓기

여러 배열을 서로 다른 축을 따라 쌓을 수 있습니다:

```python
>>> a = np.floor(10 * rg.random((2, 2)))
>>> a
array([[9., 7.],
       [5., 2.]])
>>> b = np.floor(10 * rg.random((2, 2)))
>>> b
array([[1., 9.],
       [5., 1.]])
>>> np.vstack((a, b))
array([[9., 7.],
       [5., 2.],
       [1., 9.],
       [5., 1.]])
>>> np.hstack((a, b))
array([[9., 7., 1., 9.],
       [5., 2., 5., 1.]])
```

[`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)") 함수는 1차원 배열을 열로 쌓아 2차원 배열을 만듭니다. 이 함수는 2차원 배열에 대해서만 [`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)")과 동등합니다:

```python
>>> from numpy import newaxis
>>> np.column_stack((a, b))  # with 2D arrays
array([[9., 7., 1., 9.],
       [5., 2., 5., 1.]])
>>> a = np.array([4., 2.])
>>> b = np.array([3., 8.])
>>> np.column_stack((a, b))  # returns a 2D array
array([[4., 3.],
       [2., 8.]])
>>> np.hstack((a, b))        # the result is different
array([4., 2., 3., 8.])
>>> a[:, newaxis]  # view `a` as a 2D column vector
array([[4.],
       [2.]])
>>> np.column_stack((a[:, newaxis], b[:, newaxis]))
array([[4., 3.],
       [2., 8.]])
>>> np.hstack((a[:, newaxis], b[:, newaxis]))  # the result is the same
array([[4., 3.],
       [2., 8.]])
```

일반적으로 차원이 2보다 큰 배열의 경우 [`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)")은 두 번째 축을 따라 쌓고, [`vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)")은 첫 번째 축을 따라 쌓으며, [`concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)")는 연결이 이루어질 축의 번호를 지정하는 선택적 인수를 받습니다.

**참고**

복잡한 경우에는 [`r_`](https://numpy.org/doc/2.5/reference/generated/numpy.r_.html#numpy.r_ "(numpyref에서)")와 [`c_`](https://numpy.org/doc/2.5/reference/generated/numpy.c_.html#numpy.c_ "(numpyref에서)")가 하나의 축을 따라 숫자를 쌓아 배열을 만드는 데 유용합니다. 이들을 사용하면 범위 리터럴 `:`을 쓸 수 있습니다.

```python
>>> np.r_[1:4, 0, 4]
array([1, 2, 3, 0, 4])
```

배열을 인수로 사용하면 [`r_`](https://numpy.org/doc/2.5/reference/generated/numpy.r_.html#numpy.r_ "(numpyref에서)")와 [`c_`](https://numpy.org/doc/2.5/reference/generated/numpy.c_.html#numpy.c_ "(numpyref에서)")의 기본 동작은 [`vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)")및 [`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)")과 비슷하지만, 연결할 축의 번호를 지정하는 선택적 인수를 사용할 수 있습니다.

더 보기

[`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)"),
[`vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)"),
[`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)"),
[`concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)"),
[`c_`](https://numpy.org/doc/2.5/reference/generated/numpy.c_.html#numpy.c_ "(numpyref에서)"),
[`r_`](https://numpy.org/doc/2.5/reference/generated/numpy.r_.html#numpy.r_ "(numpyref에서)")

### 하나의 배열을 여러 개의 작은 배열로 나누기

[`hsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.hsplit.html#numpy.hsplit "(numpyref에서)")을 사용하면 배열을 가로 축을 따라 나눌 수 있습니다. 반환할 같은 형상의 배열 수를 지정하거나, 그 뒤에서 나눌 열을 지정하면 됩니다:

```python
>>> a = np.floor(10 * rg.random((2, 12)))
>>> a
array([[6., 7., 6., 9., 0., 5., 4., 0., 6., 8., 5., 2.],
       [8., 5., 5., 7., 1., 8., 6., 7., 1., 8., 1., 0.]])
>>> # Split `a` into 3
>>> np.hsplit(a, 3)
[array([[6., 7., 6., 9.],
       [8., 5., 5., 7.]]), array([[0., 5., 4., 0.],
       [1., 8., 6., 7.]]), array([[6., 8., 5., 2.],
       [1., 8., 1., 0.]])]
>>> # Split `a` after the third and the fourth column
>>> np.hsplit(a, (3, 4))
[array([[6., 7., 6.],
       [8., 5., 5.]]), array([[9.],
       [7.]]), array([[0., 5., 4., 0., 6., 8., 5., 2.],
       [1., 8., 6., 7., 1., 8., 1., 0.]])]
```

[`vsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.vsplit.html#numpy.vsplit "(numpyref에서)")은 세로 축을 따라 나누고, [`array_split`](https://numpy.org/doc/2.5/reference/generated/numpy.array_split.html#numpy.array_split "(numpyref에서)")은 어느 축을 따라 나눌지 지정할 수 있습니다.

## 사본과 뷰

배열을 연산하고 조작할 때 데이터가 새 배열로 복사되기도 하고 그렇지 않기도 합니다. 이는 초보자가 자주 혼란을 겪는 부분입니다. 세 가지 경우가 있습니다.

### 전혀 복사하지 않음

단순 대입은 객체나 그 데이터의 사본을 만들지 않습니다.

```python
>>> a = np.array([[ 0,  1,  2,  3],
...               [ 4,  5,  6,  7],
...               [ 8,  9, 10, 11]])
>>> b = a            # no new object is created
>>> b is a           # a and b are two names for the same ndarray object
True
```

Python은 가변 객체를 참조로 전달하므로 함수 호출도 사본을 만들지 않습니다.

```python
>>> def f(x):
...     print(id(x))
...
>>> id(a)  # id is a unique identifier of an object
148293216  # may vary
>>> f(a)
148293216  # may vary
```

### 뷰 또는 얕은 복사

서로 다른 배열 객체가 같은 데이터를 공유할 수 있습니다. `view` 메서드는 같은 데이터를 바라보는 새 배열 객체를 만듭니다.

```python
>>> c = a.view()
>>> c is a
False
>>> c.base is a            # c is a view of the data owned by a
True
>>> c.flags.owndata
False
>>>
>>> c = c.reshape((2, 6))  # a's shape doesn't change, reassigned c is still a view of a
>>> a.shape
(3, 4)
>>> c[0, 4] = 1234         # a's data changes
>>> a
array([[   0,    1,    2,    3],
       [1234,    5,    6,    7],
       [   8,    9,   10,   11]])
```

배열을 슬라이싱하면 그 배열의 뷰가 반환됩니다:

```python
>>> s = a[:, 1:3]
>>> s[:] = 10  # s[:] is a view of s. Note the difference between s = 10 and s[:] = 10
>>> a
array([[   0,   10,   10,    3],
       [1234,   10,   10,    7],
       [   8,   10,   10,   11]])
```

### 깊은 복사

`copy` 메서드는 배열과 그 데이터의 완전한 사본을 만듭니다.

```python
>>> d = a.copy()  # a new array object with new data is created
>>> d is a
False
>>> d.base is a  # d doesn't share anything with a
False
>>> d[0, 0] = 9999
>>> a
array([[   0,   10,   10,    3],
       [1234,   10,   10,    7],
       [   8,   10,   10,   11]])
```

원래 배열이 더 이상 필요하지 않다면 슬라이싱한 뒤에 `copy`를 호출해야 할 때가 있습니다. 예를 들어 `a`가 거대한 중간 결과이고 최종 결과 `b`에는 `a`의 작은 일부만 들어 있다면, 슬라이싱으로 `b`를 만들 때 깊은 복사를 해야 합니다:

```python
>>> a = np.arange(int(1e8))
>>> b = a[:100].copy()
>>> del a  # the memory of ``a`` can be released.
```

대신 `b = a[:100]`을 사용하면 `b`가 `a`를 참조하므로, `del a`를 실행하더라도 `a`는 메모리에 계속 남아 있습니다.

[사본과 뷰](basics.copies.md#basics-copies-and-views)도 참고하세요.

### 함수와 메서드 개요

다음은 유용한 NumPy 함수와 메서드 이름을 범주별로 정리한 목록입니다. 전체 목록은 [Routines and objects by topic](https://numpy.org/doc/2.5/reference/routines.html#routines "(numpyref에서)")를 참고하세요.

**배열 생성**
  [`arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)"),
  [`array`](../../python/library/array.md#module-array "(in Python v3.15)"),
  [`copy`](../../python/library/copy.md#module-copy "(in Python v3.15)"),
  [`empty`](https://numpy.org/doc/2.5/reference/generated/numpy.empty.html#numpy.empty "(numpyref에서)"),
  [`empty_like`](https://numpy.org/doc/2.5/reference/generated/numpy.empty_like.html#numpy.empty_like "(numpyref에서)"),
  [`eye`](https://numpy.org/doc/2.5/reference/generated/numpy.eye.html#numpy.eye "(numpyref에서)"),
  [`fromfile`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfile.html#numpy.fromfile "(numpyref에서)"),
  [`fromfunction`](https://numpy.org/doc/2.5/reference/generated/numpy.fromfunction.html#numpy.fromfunction "(numpyref에서)"),
  [`identity`](https://numpy.org/doc/2.5/reference/generated/numpy.identity.html#numpy.identity "(numpyref에서)"),
  [`linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)"),
  [`logspace`](https://numpy.org/doc/2.5/reference/generated/numpy.logspace.html#numpy.logspace "(numpyref에서)"),
  [`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)"),
  [`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)"),
  [`ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ones.html#numpy.ones "(numpyref에서)"),
  [`ones_like`](https://numpy.org/doc/2.5/reference/generated/numpy.ones_like.html#numpy.ones_like "(numpyref에서)"),
  [`r_`](https://numpy.org/doc/2.5/reference/generated/numpy.r_.html#numpy.r_ "(numpyref에서)"),
  [`zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)"),
  [`zeros_like`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros_like.html#numpy.zeros_like "(numpyref에서)")

**변환**
  [`ndarray.astype`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.astype.html#numpy.ndarray.astype "(numpyref에서)"),
  [`atleast_1d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_1d.html#numpy.atleast_1d "(numpyref에서)"),
  [`atleast_2d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_2d.html#numpy.atleast_2d "(numpyref에서)"),
  [`atleast_3d`](https://numpy.org/doc/2.5/reference/generated/numpy.atleast_3d.html#numpy.atleast_3d "(numpyref에서)"),
  *mat*

**조작**
  [`array_split`](https://numpy.org/doc/2.5/reference/generated/numpy.array_split.html#numpy.array_split "(numpyref에서)"),
  [`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)"),
  [`concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)"),
  [`diagonal`](https://numpy.org/doc/2.5/reference/generated/numpy.diagonal.html#numpy.diagonal "(numpyref에서)"),
  [`dsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.dsplit.html#numpy.dsplit "(numpyref에서)"),
  [`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)"),
  [`hsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.hsplit.html#numpy.hsplit "(numpyref에서)"),
  [`hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)"),
  [`ndarray.item`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.item.html#numpy.ndarray.item "(numpyref에서)"),
  [`newaxis`](https://numpy.org/doc/2.5/reference/constants.html#numpy.newaxis "(numpyref에서)"),
  [`ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html#numpy.ravel "(numpyref에서)"),
  [`repeat`](https://numpy.org/doc/2.5/reference/generated/numpy.repeat.html#numpy.repeat "(numpyref에서)"),
  [`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)"),
  [`resize`](https://numpy.org/doc/2.5/reference/generated/numpy.resize.html#numpy.resize "(numpyref에서)"),
  [`squeeze`](https://numpy.org/doc/2.5/reference/generated/numpy.squeeze.html#numpy.squeeze "(numpyref에서)"),
  [`swapaxes`](https://numpy.org/doc/2.5/reference/generated/numpy.swapaxes.html#numpy.swapaxes "(numpyref에서)"),
  [`take`](https://numpy.org/doc/2.5/reference/generated/numpy.take.html#numpy.take "(numpyref에서)"),
  [`transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.transpose.html#numpy.transpose "(numpyref에서)"),
  [`vsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.vsplit.html#numpy.vsplit "(numpyref에서)"),
  [`vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)")

**질문**
  [`all`](../../python/builtins/functions.md#all "(in Python v3.15)"),
  [`any`](../../python/builtins/functions.md#any "(in Python v3.15)"),
  [`nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)"),
  [`where`](https://numpy.org/doc/2.5/reference/generated/numpy.where.html#numpy.where "(numpyref에서)")

**순서**
  [`argmax`](https://numpy.org/doc/2.5/reference/generated/numpy.argmax.html#numpy.argmax "(numpyref에서)"),
  [`argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.argmin.html#numpy.argmin "(numpyref에서)"),
  [`argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.argsort.html#numpy.argsort "(numpyref에서)"),
  [`max`](../../python/builtins/functions.md#max "(in Python v3.15)"),
  [`min`](../../python/builtins/functions.md#min "(in Python v3.15)"),
  [`ptp`](https://numpy.org/doc/2.5/reference/generated/numpy.ptp.html#numpy.ptp "(numpyref에서)"),
  [`searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.searchsorted.html#numpy.searchsorted "(numpyref에서)"),
  [`sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")

**연산**
  [`choose`](https://numpy.org/doc/2.5/reference/generated/numpy.choose.html#numpy.choose "(numpyref에서)"),
  [`compress`](https://numpy.org/doc/2.5/reference/generated/numpy.compress.html#numpy.compress "(numpyref에서)"),
  [`cumprod`](https://numpy.org/doc/2.5/reference/generated/numpy.cumprod.html#numpy.cumprod "(numpyref에서)"),
  [`cumsum`](https://numpy.org/doc/2.5/reference/generated/numpy.cumsum.html#numpy.cumsum "(numpyref에서)"),
  [`inner`](https://numpy.org/doc/2.5/reference/generated/numpy.inner.html#numpy.inner "(numpyref에서)"),
  [`ndarray.fill`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.fill.html#numpy.ndarray.fill "(numpyref에서)"),
  [`imag`](https://numpy.org/doc/2.5/reference/generated/numpy.imag.html#numpy.imag "(numpyref에서)"),
  [`prod`](https://numpy.org/doc/2.5/reference/generated/numpy.prod.html#numpy.prod "(numpyref에서)"),
  [`put`](https://numpy.org/doc/2.5/reference/generated/numpy.put.html#numpy.put "(numpyref에서)"),
  [`putmask`](https://numpy.org/doc/2.5/reference/generated/numpy.putmask.html#numpy.putmask "(numpyref에서)"),
  [`real`](https://numpy.org/doc/2.5/reference/generated/numpy.real.html#numpy.real "(numpyref에서)"),
  [`sum`](../../python/builtins/functions.md#sum "(in Python v3.15)")

**기본 통계**
  [`cov`](https://numpy.org/doc/2.5/reference/generated/numpy.cov.html#numpy.cov "(numpyref에서)"),
  [`mean`](https://numpy.org/doc/2.5/reference/generated/numpy.mean.html#numpy.mean "(numpyref에서)"),
  [`std`](https://numpy.org/doc/2.5/reference/generated/numpy.std.html#numpy.std "(numpyref에서)"),
  [`var`](https://numpy.org/doc/2.5/reference/generated/numpy.var.html#numpy.var "(numpyref에서)")

**기본 선형대수**
  [`cross`](https://numpy.org/doc/2.5/reference/generated/numpy.cross.html#numpy.cross "(numpyref에서)"),
  [`dot`](https://numpy.org/doc/2.5/reference/generated/numpy.dot.html#numpy.dot "(numpyref에서)"),
  [`outer`](https://numpy.org/doc/2.5/reference/generated/numpy.outer.html#numpy.outer "(numpyref에서)"),
  [`linalg.svd`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.svd.html#numpy.linalg.svd "(numpyref에서)"),
  [`vdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vdot.html#numpy.vdot "(numpyref에서)")

## 조금 더 고급 주제

### 브로드캐스팅 규칙

브로드캐스팅을 사용하면 유니버설 함수가 형상이 정확히 같지 않은 입력도 의미 있는 방식으로 다룰 수 있습니다.

브로드캐스팅의 첫 번째 규칙은 모든 입력 배열의 차원 수가 같지 않으면, 모든 배열의 차원 수가 같아질 때까지 작은 배열의 형상 앞에 “1”을 반복해서 붙인다는 것입니다.

브로드캐스팅의 두 번째 규칙은 특정 차원의 크기가 1인 배열이, 그 차원에서 가장 큰 형상을 가진 배열의 크기인 것처럼 동작하도록 보장합니다. “브로드캐스트” 배열에서는 그 차원을 따라 배열 요소의 값이 같다고 가정합니다.

브로드캐스팅 규칙을 적용한 뒤에는 모든 배열의 크기가 일치해야 합니다. 자세한 내용은 [브로드캐스팅](basics.broadcasting.md#basics-broadcasting)에서 확인할 수 있습니다.

## 고급 인덱싱과 인덱스 요령

NumPy는 일반 Python 시퀀스보다 더 많은 인덱싱 기능을 제공합니다. 앞에서 본 정수와 슬라이스 인덱싱에 더해, 배열을 정수 배열과 불리언 배열로 인덱싱할 수 있습니다.

### 인덱스 배열로 인덱싱

```python
>>> a = np.arange(12)**2  # the first 12 square numbers
>>> i = np.array([1, 1, 3, 8, 5])  # an array of indices
>>> a[i]  # the elements of `a` at the positions `i`
array([ 1,  1,  9, 64, 25])
>>>
>>> j = np.array([[3, 4], [9, 7]])  # a bidimensional array of indices
>>> a[j]  # the same shape as `j`
array([[ 9, 16],
       [81, 49]])
```

인덱싱되는 배열 `a`가 다차원이면 하나의 인덱스 배열은 `a`의 첫 번째 차원을 가리킵니다. 다음 예제는 팔레트를 사용해 레이블 이미지를 컬러 이미지로 변환하면서 이 동작을 보여 줍니다.

```python
>>> palette = np.array([[0, 0, 0],         # black
...                     [255, 0, 0],       # red
...                     [0, 255, 0],       # green
...                     [0, 0, 255],       # blue
...                     [255, 255, 255]])  # white
>>> image = np.array([[0, 1, 2, 0],  # each value corresponds to a color in the palette
...                   [0, 3, 4, 0]])
>>> palette[image]  # the (2, 4, 3) color image
array([[[  0,   0,   0],
        [255,   0,   0],
        [  0, 255,   0],
        [  0,   0,   0]],

       [[  0,   0,   0],
        [  0,   0, 255],
        [255, 255, 255],
        [  0,   0,   0]]])
```

둘 이상의 차원에 대한 인덱스를 지정할 수도 있습니다. 각 차원의 인덱스 배열은 형상이 같아야 합니다.

```python
>>> a = np.arange(12).reshape(3, 4)
>>> a
array([[ 0,  1,  2,  3],
       [ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])
>>> i = np.array([[0, 1],  # indices for the first dim of `a`
...               [1, 2]])
>>> j = np.array([[2, 1],  # indices for the second dim
...               [3, 3]])
>>>
>>> a[i, j]  # i and j must have equal shape
array([[ 2,  5],
       [ 7, 11]])
>>>
>>> a[i, 2]
array([[ 2,  6],
       [ 6, 10]])
>>>
>>> a[:, j]
array([[[ 2,  1],
        [ 3,  3]],

       [[ 6,  5],
        [ 7,  7]],

       [[10,  9],
        [11, 11]]])
```

Python에서 `arr[i, j]`는 `arr[(i, j)]`와 정확히 같으므로, `i`와 `j`를 `tuple`에 넣은 다음 그것으로 인덱싱할 수 있습니다.

```python
>>> l = (i, j)
>>> # equivalent to a[i, j]
>>> a[l]
array([[ 2,  5],
       [ 7, 11]])
```

그러나 `i`와 `j`를 배열에 넣어서는 이렇게 할 수 없습니다. 이 배열은 `a`의 첫 번째 차원을 인덱싱하는 것으로 해석되기 때문입니다.

```python
>>> s = np.array([i, j])
>>> # not what we want
>>> a[s]
Traceback (most recent call last):
  File "<stdin>", line 1, in <module>
IndexError: index 3 is out of bounds for axis 0 with size 3
>>> # same as `a[i, j]`
>>> a[tuple(s)]
array([[ 2,  5],
       [ 7, 11]])
```

배열을 사용한 인덱싱의 또 다른 흔한 용도는 시간에 따라 변하는 시리즈의 최댓값을 찾는 것입니다:

```python
>>> time = np.linspace(20, 145, 5)  # time scale
>>> data = np.sin(np.arange(20)).reshape(5, 4)  # 4 time-dependent series
>>> time
array([ 20.  ,  51.25,  82.5 , 113.75, 145.  ])
>>> data
array([[ 0.        ,  0.84147098,  0.90929743,  0.14112001],
       [-0.7568025 , -0.95892427, -0.2794155 ,  0.6569866 ],
       [ 0.98935825,  0.41211849, -0.54402111, -0.99999021],
       [-0.53657292,  0.42016704,  0.99060736,  0.65028784],
       [-0.28790332, -0.96139749, -0.75098725,  0.14987721]])
>>> # index of the maxima for each series
>>> ind = data.argmax(axis=0)
>>> ind
array([2, 0, 3, 1])
>>> # times corresponding to the maxima
>>> time_max = time[ind]
>>>
>>> data_max = data[ind, range(data.shape[1])]  # => data[ind[0], 0], data[ind[1], 1]...
>>> time_max
array([ 82.5 ,  20.  , 113.75,  51.25])
>>> data_max
array([0.98935825, 0.84147098, 0.99060736, 0.6569866 ])
>>> np.all(data_max == data.max(axis=0))
True
```

배열을 사용한 인덱싱을 대입의 대상으로 사용할 수도 있습니다:

```python
>>> a = np.arange(5)
>>> a
array([0, 1, 2, 3, 4])
>>> a[[1, 3, 4]] = 0
>>> a
array([0, 0, 2, 0, 0])
```

그러나 인덱스 리스트에 중복이 있으면 대입이 여러 번 수행되고 마지막 값이 남습니다:

```python
>>> a = np.arange(5)
>>> a[[0, 0, 2]] = [1, 2, 3]
>>> a
array([2, 1, 3, 3, 4])
```

이는 충분히 합리적이지만, Python의 `+=` 구문을 사용할 때는 기대한 대로 동작하지 않을 수 있으니 주의하세요:

```python
>>> a = np.arange(5)
>>> a[[0, 0, 2]] += 1
>>> a
array([1, 1, 3, 3, 4])
```

인덱스 리스트에 0이 두 번 나오지만 0번째 요소는 한 번만 증가합니다. 이는 Python이 `a += 1`을 `a = a + 1`과 동등하게 취급하도록 요구하기 때문입니다.

### 불리언 배열로 인덱싱

(정수) 인덱스 배열로 배열을 인덱싱할 때는 선택할 인덱스의 목록을 제공합니다. 불리언 인덱스에서는 접근 방식이 다릅니다. 배열에서 어떤 항목을 원하고 어떤 항목을 원하지 않는지 명시적으로 선택합니다.

불리언 인덱싱을 하는 가장 자연스러운 방법은 원래 배열과 *같은 형상*의 불리언 배열을 사용하는 것입니다:

```python
>>> a = np.arange(12).reshape(3, 4)
>>> b = a > 4
>>> b  # `b` is a boolean with `a`'s shape
array([[False, False, False, False],
       [False,  True,  True,  True],
       [ True,  True,  True,  True]])
>>> a[b]  # 1d array with the selected elements
array([ 5,  6,  7,  8,  9, 10, 11])
```

이 속성은 대입에서 매우 유용할 수 있습니다:

```python
>>> a[b] = 0  # All elements of `a` higher than 4 become 0
>>> a
array([[0, 1, 2, 3],
       [4, 0, 0, 0],
       [0, 0, 0, 0]])
```

불리언 인덱싱을 사용해 [망델브로 집합](https://en.wikipedia.org/wiki/Mandelbrot_set)의 이미지를 생성하는 방법은 다음 예제에서 볼 수 있습니다.

```python
>>> import numpy as np
>>> import matplotlib.pyplot as plt
>>> def mandelbrot(h, w, maxit=20, r=2):
...     """Returns an image of the Mandelbrot fractal of size (h,w)."""
...     x = np.linspace(-2.5, 1.5, 4*h+1)
...     y = np.linspace(-1.5, 1.5, 3*w+1)
...     A, B = np.meshgrid(x, y)
...     C = A + B*1j
...     z = np.zeros_like(C)
...     divtime = maxit + np.zeros(z.shape, dtype=np.int_)
...
...     for i in range(maxit):
...         z = z**2 + C
...         diverge = abs(z) > r                    # who is diverging
...         div_now = diverge & (divtime == maxit)  # who is diverging now
...         divtime[div_now] = i                    # note when
...         z[diverge] = r                          # avoid diverging too much
...
...     return divtime
>>> plt.clf()
>>> plt.imshow(mandelbrot(400, 400))
```

![../../../../numpy/_images/quickstart-1.png.webp](../../../numpy/_images/quickstart-1.png.webp)

불리언으로 인덱싱하는 두 번째 방법은 정수 인덱싱과 더 비슷합니다. 배열의 각 차원에 대해 원하는 조각을 선택하는 1차원 불리언 배열을 제공합니다:

```python
>>> a = np.arange(12).reshape(3, 4)
>>> b1 = np.array([False, True, True])         # first dim selection
>>> b2 = np.array([True, False, True, False])  # second dim selection
>>>
>>> a[b1, :]                                   # selecting rows
array([[ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])
>>>
>>> a[b1]                                      # same thing
array([[ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])
>>>
>>> a[:, b2]                                   # selecting columns
array([[ 0,  2],
       [ 4,  6],
       [ 8, 10]])
>>>
>>> a[b1, b2]                                  # a weird thing to do
array([ 4, 10])
```

1차원 불리언 배열의 길이는 슬라이싱하려는 차원(또는 축)의 길이와 일치해야 한다는 점에 유의하세요. 앞의 예에서 `b1`의 길이는 3(`a`의 *행* 수)이고, 길이가 4인 `b2`는 `a`의 두 번째 축(열)을 인덱싱하는 데 적합합니다.

### ix_() 함수

[`ix_`](https://numpy.org/doc/2.5/reference/generated/numpy.ix_.html#numpy.ix_ "(numpyref에서)") 함수는 서로 다른 벡터를 결합하여 각 n-튜플에 대한 결과를 얻는 데 사용할 수 있습니다. 예를 들어 벡터 a, b, c에서 각각 가져온 모든 세쌍에 대해 a+b*c를 모두 계산하려면 다음과 같이 합니다:

```python
>>> a = np.array([2, 3, 4, 5])
>>> b = np.array([8, 5, 4])
>>> c = np.array([5, 4, 6, 8, 3])
>>> ax, bx, cx = np.ix_(a, b, c)
>>> ax
array([[[2]],

       [[3]],

       [[4]],

       [[5]]])
>>> bx
array([[[8],
        [5],
        [4]]])
>>> cx
array([[[5, 4, 6, 8, 3]]])
>>> ax.shape, bx.shape, cx.shape
((4, 1, 1), (1, 3, 1), (1, 1, 5))
>>> result = ax + bx * cx
>>> result
array([[[42, 34, 50, 66, 26],
        [27, 22, 32, 42, 17],
        [22, 18, 26, 34, 14]],

       [[43, 35, 51, 67, 27],
        [28, 23, 33, 43, 18],
        [23, 19, 27, 35, 15]],

       [[44, 36, 52, 68, 28],
        [29, 24, 34, 44, 19],
        [24, 20, 28, 36, 16]],

       [[45, 37, 53, 69, 29],
        [30, 25, 35, 45, 20],
        [25, 21, 29, 37, 17]]])
>>> result[3, 2, 4]
17
>>> a[3] + b[2] * c[4]
17
```

reduce를 다음과 같이 구현할 수도 있습니다:

```python
>>> def ufunc_reduce(ufct, *vectors):
...    vs = np.ix_(*vectors)
...    r = ufct.identity
...    for v in vs:
...        r = ufct(r, v)
...    return r
```

그런 다음 이렇게 사용합니다:

```python
>>> ufunc_reduce(np.add, a, b, c)
array([[[15, 14, 16, 18, 13],
        [12, 11, 13, 15, 10],
        [11, 10, 12, 14,  9]],

       [[16, 15, 17, 19, 14],
        [13, 12, 14, 16, 11],
        [12, 11, 13, 15, 10]],

       [[17, 16, 18, 20, 15],
        [14, 13, 15, 17, 12],
        [13, 12, 14, 16, 11]],

       [[18, 17, 19, 21, 16],
        [15, 14, 16, 18, 13],
        [14, 13, 15, 17, 12]]])
```

일반 ufunc.reduce와 비교한 이 버전의 reduce의 장점은, 출력 배열의 크기에 벡터 수를 곱한 만큼의 메모리가 필요한 임시 배열을 만들지 않기 위해 [브로드캐스팅 규칙](#broadcasting-rules)을 활용한다는 것입니다.

### 문자열로 인덱싱

[구조화된 배열](basics.rec.md#structured-arrays)를 참고하세요.

## 요령과 팁

여기서는 짧고 유용한 팁의 목록을 제시합니다.

### “자동” 형상 변경

배열의 차원을 변경할 때 크기 중 하나를 생략할 수 있으며, 그러면 그 크기는 자동으로 추론됩니다:

```python
>>> a = np.arange(30)
>>> b = a.reshape((2, -1, 3))  # -1 means "whatever is needed"
>>> b.shape
(2, 5, 3)
>>> b
array([[[ 0,  1,  2],
        [ 3,  4,  5],
        [ 6,  7,  8],
        [ 9, 10, 11],
        [12, 13, 14]],

       [[15, 16, 17],
        [18, 19, 20],
        [21, 22, 23],
        [24, 25, 26],
        [27, 28, 29]]])
```

### 벡터 쌓기

크기가 같은 행 벡터의 리스트에서 2차원 배열을 어떻게 만들까요? MATLAB에서는 아주 쉽습니다. `x`와 `y`가 길이가 같은 두 벡터라면 `m=[x;y]`만 하면 됩니다. NumPy에서는 쌓으려는 차원에 따라 `column_stack`, `dstack`, `hstack`, `vstack` 함수를 사용합니다. 예를 들면 다음과 같습니다:

```python
>>> x = np.arange(0, 10, 2)
>>> y = np.arange(5)
>>> m = np.vstack([x, y])
>>> m
array([[0, 2, 4, 6, 8],
       [0, 1, 2, 3, 4]])
>>> xy = np.hstack([x, y])
>>> xy
array([0, 2, 4, 6, 8, 0, 1, 2, 3, 4])
```

2차원보다 큰 경우 이 함수들의 논리는 이상해 보일 수 있습니다.

더 보기

[MATLAB 사용자를 위한 NumPy](numpy-for-matlab-users.md)

### 히스토그램

배열에 적용한 NumPy `histogram` 함수는 배열의 히스토그램과 구간 경계의 벡터라는 한 쌍의 벡터를 반환합니다. 주의하세요. `matplotlib`에도 (Matlab에서처럼 `hist`라고 하는) 히스토그램을 만드는 함수가 있으며, 이는 NumPy의 함수와 다릅니다. 주요 차이점은 `pylab.hist`는 히스토그램을 자동으로 그리는 반면, `numpy.histogram`은 데이터만 생성한다는 것입니다.

```python
>>> import numpy as np
>>> rg = np.random.default_rng(1)
>>> import matplotlib.pyplot as plt
>>> # Build a vector of 10000 normal deviates with variance 0.5^2 and mean 2
>>> mu, sigma = 2, 0.5
>>> v = rg.normal(mu, sigma, 10000)
>>> # Plot a normalized histogram with 50 bins
>>> plt.hist(v, bins=50, density=True)       # matplotlib version (plot)
(array...)
>>> # Compute the histogram with numpy and then plot it
>>> (n, bins) = np.histogram(v, bins=50, density=True)  # NumPy version (no plot)
>>> plt.plot(.5 * (bins[1:] + bins[:-1]), n)
```

![../../../../numpy/_images/quickstart-2.png.webp](../../../numpy/_images/quickstart-2.png.webp)

Matplotlib 3.4 이상에서는 `plt.stairs(n, bins)`도 사용할 수 있습니다.

## 더 읽을거리

- [Python 튜토리얼](https://docs.python.org/tutorial/)
- [NumPy reference](https://numpy.org/doc/2.5/reference/index.html#reference "(numpyref에서)")
- [SciPy 튜토리얼](https://docs.scipy.org/doc/scipy/tutorial/index.html)
- [SciPy 강의 노트](https://scipy-lectures.org)
- A [matlab, R, IDL, NumPy/SciPy dictionary](https://mathesaurus.sourceforge.net/)
- [tutorial-svd](https://numpy.org/doc/2.5/user/numpy-tutorials:tutorial-svd.html)
