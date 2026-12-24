<!-- 원문: https://numpy.org/doc/stable/glossary.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 용어집

**(*n*,)**
  괄호로 묶은 숫자 뒤에 쉼표가 있으면 요소가 하나인 튜플을 나타냅니다. 뒤에 붙은 쉼표로 요소가 하나인 튜플과 괄호로 묶은 `n`을 구별합니다.

**-1**
  - **차원 항목에서는** 배열 요소의 총 개수가 그대로 유지되도록 하는 길이를 NumPy가 선택하게 합니다.

    ```python
    >>> np.arange(12).reshape(4, -1).shape
    (4, 3)
    ```
  - **인덱스에서는** 모든 음수 값이 오른쪽부터의 인덱싱을 [나타냅니다](https://docs.python.org/dev/faq/programming.html#what-s-a-negative-index).

**…**
  [`Ellipsis`](../python/builtins/constants.md#Ellipsis "(in Python v3.15)")입니다.

  - **배열을 인덱싱할 때**는 누락된 축이 있으면 그 축들이 전체 슬라이스임을 나타내는 단축 표기입니다.

    ```python
    >>> a = np.arange(24).reshape(2,3,4)
    ```

    ```python
    >>> a[...].shape
    (2, 3, 4)
    ```

    ```python
    >>> a[...,0].shape
    (2, 3)
    ```

    ```python
    >>> a[0,...].shape
    (3, 4)
    ```

    ```python
    >>> a[0,...,0].shape
    (3,)
    ```

    최대 한 번만 사용할 수 있습니다. `a[...,0,...]`은 [`IndexError`](../python/builtins/exceptions.md#IndexError "(in Python v3.15)")를 발생시킵니다.
  - **출력 표시에서는** NumPy가 큰 배열의 중간 요소를 `...`으로 대체합니다. 배열 전체를 보려면 [`numpy.printoptions`](https://numpy.org/doc/2.5/reference/generated/numpy.printoptions.html#numpy.printoptions "(numpyref에서)")를 사용하세요

**:**
  Python의 [슬라이스](../python/glossary.md#term-slice "(in Python v3.15)") 연산자입니다. ndarray에서는 모든 축에 슬라이싱을 적용할 수 있습니다.

  ```python
  >>> a = np.arange(24).reshape(2,3,4)
  >>> a
  array([[[ 0,  1,  2,  3],
          [ 4,  5,  6,  7],
          [ 8,  9, 10, 11]],

         [[12, 13, 14, 15],
          [16, 17, 18, 19],
          [20, 21, 22, 23]]])

  >>> a[1:,-2:,:-1]
  array([[[16, 17, 18],
          [20, 21, 22]]])
  ```

  뒤쪽의 슬라이스는 생략할 수 있습니다.

  ```python
  >>> a[1] == a[1,:,:]
  array([[ True,  True,  True,  True],
         [ True,  True,  True,  True],
         [ True,  True,  True,  True]])
  ```

  슬라이싱이 사본을 만드는 Python과 달리, NumPy에서 슬라이싱은 [뷰](#term-view)를 만듭니다.

  자세한 내용은 [고급 인덱싱과 기본 인덱싱 결합하기](user/basics.indexing.md#combining-advanced-and-basic-indexing)을 참고하세요.

**<**
  dtype 선언에서 데이터가 [리틀 엔디언](#term-little-endian)임을 나타냅니다(괄호의 큰 쪽이 오른쪽에 있습니다).

  ```python
  >>> dt = np.dtype('<f')  # little-endian single-precision float
  ```

**>**
  dtype 선언에서 데이터가 [빅 엔디언](#term-big-endian)임을 나타냅니다(괄호의 큰 쪽이 왼쪽에 있습니다).

  ```python
  >>> dt = np.dtype('>H')  # big-endian unsigned short
  ```

**advanced indexing**
  축은 [스칼라](https://numpy.org/doc/2.5/reference/arrays.scalars.html)나 슬라이스를 인덱스로 사용하는 대신 배열로 인덱싱할 수 있으며, 이를 통해 세밀하게 선택할 수 있습니다. 이를 [고급 인덱싱](user/basics.indexing.md#advanced-indexing) 또는 “팬시 인덱싱(fancy indexing)”이라고 합니다.

**along an axis**
  배열 `a`의 축 n을 따르는(*along axis n*) 연산은, 그 인수가 `a`의 슬라이스로 이루어진 배열이고 각 슬라이스가 축 *n*의 연속하는 인덱스를 가지는 것처럼 동작합니다.

  예를 들어 `a`가 3 x *N* 배열이면, 축 0을 따르는 연산은 그 인수가 각 행의 슬라이스를 담은 배열인 것처럼 동작합니다.

  ```python
  >>> np.array((a[0,:], a[1,:], a[2,:]))
  ```

  구체적으로 살펴보기 위해, `axis` 인수를 받는 배열 뒤집기 함수 [`numpy.flip`](https://numpy.org/doc/2.5/reference/generated/numpy.flip.html#numpy.flip "(numpyref에서)")을 연산으로 선택할 수 있습니다. 3 x 4 배열 `a`를 구성합니다.

  ```python
  >>> a = np.arange(12).reshape(3,4)
  >>> a
  array([[ 0,  1,  2,  3],
         [ 4,  5,  6,  7],
         [ 8,  9, 10, 11]])
  ```

  축 0(행 축)을 따라 뒤집으면 다음과 같습니다

  ```python
  >>> np.flip(a,axis=0)
  array([[ 8,  9, 10, 11],
         [ 4,  5,  6,  7],
         [ 0,  1,  2,  3]])
  ```

  축을 따른다(*along an axis*)는 것의 정의를 떠올려 보면, 축 0을 따르는 `flip`은 인수를 다음과 같은 것처럼 취급합니다

  ```python
  >>> np.array((a[0,:], a[1,:], a[2,:]))
  array([[ 0,  1,  2,  3],
         [ 4,  5,  6,  7],
         [ 8,  9, 10, 11]])
  ```

  그리고 `np.flip(a,axis=0)`의 결과는 슬라이스들을 뒤집는 것입니다.

  ```python
  >>> np.array((a[2,:],a[1,:],a[0,:]))
  array([[ 8,  9, 10, 11],
         [ 4,  5,  6,  7],
         [ 0,  1,  2,  3]])
  ```

**배열**
  NumPy 문서에서 [ndarray](#term-ndarray)와 같은 뜻으로 사용합니다.

**array_like**
  ndarray로 해석할 수 있는 모든 [스칼라](https://numpy.org/doc/2.5/reference/arrays.scalars.html) 또는 [시퀀스](../python/glossary.md#term-sequence "(in Python v3.15)")입니다. ndarray와 스칼라 외에도 이 범주에는 (중첩될 수 있고 서로 다른 요소 타입을 가질 수 있는) 리스트와 튜플이 포함됩니다. [numpy.array](https://numpy.org/doc/2.5/reference/generated/numpy.array.html)가 받는 모든 인수는 array_like입니다.

  ```python
  >>> a = np.array([[1, 2.0], [0, 0], (1+1j, 3.)])

  >>> a
  array([[1.+0.j, 2.+0.j],
         [0.+0.j, 0.+0.j],
         [1.+1.j, 3.+0.j]])
  ```

**array scalar**
  [배열 스칼라](https://numpy.org/doc/2.5/reference/arrays.scalars.html)는 float32, float64 등의 타입/클래스의 인스턴스입니다. 피연산자를 일관되게 처리하기 위해 NumPy는 스칼라를 0차원 배열로 취급합니다. 반면에 0차원 배열은 정확히 하나의 값을 담은 [ndarray](https://numpy.org/doc/2.5/reference/arrays.ndarray.html) 인스턴스입니다.

**axis**
  배열 차원을 가리키는 다른 용어입니다. 축은 왼쪽에서 오른쪽으로 번호를 매기며, 축 0은 형상 튜플의 첫 번째 요소입니다.

  2차원 벡터에서 축 0의 요소는 행이고 축 1의 요소는 열입니다.

  더 높은 차원에서는 모습이 달라집니다. NumPy는 다음 3차원 벡터에서 보듯이 고차원 벡터를 행과 열로 된 구성 블록의 반복으로 출력합니다.

  ```python
  >>> a = np.arange(12).reshape(2,2,3)
  >>> a
  array([[[ 0,  1,  2],
          [ 3,  4,  5]],
         [[ 6,  7,  8],
          [ 9, 10, 11]]])
  ```

  `a`는 요소가 2x3 벡터인, 요소가 두 개인 배열로 표현됩니다. 이 관점에서 보면 어떤 형상에서든 행과 열은 각각 마지막 두 축입니다.

  이 규칙은 벡터가 어떻게 출력될지 예상하고, 반대로 출력된 요소의 인덱스를 찾는 데 도움이 됩니다. 예를 들어 이 예제에서 8의 인덱스의 마지막 두 값은 0과 2여야 합니다. 8은 두 개의 2x3 중 두 번째에 나타나므로 첫 번째 인덱스는 1이어야 합니다.

  ```python
  >>> a[1,0,2]
  8
  ```

  출력된 벡터의 차원 수를 세는 편리한 방법은 여는 소괄호 뒤의 `[` 기호를 세는 것입니다. 이는 예를 들어 (1,2,3) 형상과 (2,3) 형상을 구별할 때 유용합니다.

  ```python
  >>> a = np.arange(6).reshape(2,3)
  >>> a.ndim
  2
  >>> a
  array([[0, 1, 2],
         [3, 4, 5]])
  ```

  ```python
  >>> a = np.arange(6).reshape(1,2,3)
  >>> a.ndim
  3
  >>> a
  array([[[0, 1, 2],
          [3, 4, 5]]])
  ```

**.base**
  배열이 자체 메모리를 소유하지 않으면, 그 배열의 [base](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html) 어트리뷰트는 배열이 참조하는 메모리를 가진 객체를 반환합니다. 그 객체는 또 다른 객체의 메모리를 참조하고 있을 수 있으므로, 메모리를 소유한 객체는 `a.base.base.base...`일 수 있습니다. 일부 글에서는 `base`를 검사하면 배열이 [뷰](#term-view)인지 판단할 수 있다고 잘못 주장합니다. 올바른 방법은 [`numpy.shares_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.shares_memory.html#numpy.shares_memory "(numpyref에서)")를 참고하세요.

**big-endian**
  [엔디언](https://en.wikipedia.org/wiki/Endianness)을 참고하세요.

**BLAS**
  [Basic Linear Algebra Subprograms](https://en.wikipedia.org/wiki/Basic_Linear_Algebra_Subprograms)

**broadcast**
  *브로드캐스팅*은 크기가 서로 다른 ndarray를 모두 같은 크기인 것처럼 처리하는 NumPy의 기능입니다.

  이는 의도한 대로 동작하는 우아한 방식을 가능하게 합니다. 예를 들어 벡터에 스칼라를 더하면 스칼라 값이 모든 요소에 더해집니다.

  ```python
  >>> a = np.arange(3)
  >>> a
  array([0, 1, 2])
  ```

  ```python
  >>> a + [3, 3, 3]
  array([3, 4, 5])
  ```

  ```python
  >>> a + 3
  array([3, 4, 5])
  ```

  NumPy는 요소별로 동작하므로 일반적으로 벡터 피연산자는 모두 같은 크기여야 합니다. 예를 들어 `c = a * b`는 다음과 같습니다.

  ```python
   c[0,0,0] = a[0,0,0] * b[0,0,0]
   c[0,0,1] = a[0,0,1] * b[0,0,1]
  ...
  ```

  그러나 유용한 특정 경우에 NumPy는 형상이 일치하도록 “누락된” 축이나 “너무 짧은” 차원을 따라 데이터를 복제할 수 있습니다. 이 복제에는 메모리나 시간이 들지 않습니다. 자세한 내용은 [브로드캐스팅](user/basics.broadcasting.md)을 참고하세요.

**C order**
  [행 우선](#term-row-major)과 같습니다.

**casting**
  배열 데이터를 한 dtype에서 다른 dtype으로 변환하는 과정입니다. 다음 캐스팅 규칙으로 정의되는 여러 캐스팅 모드가 있습니다.

  - `no`: 데이터 타입을 전혀 캐스팅하지 않아야 합니다. 배열 간에 데이터 타입이 일치하지 않으면 *TypeError*가 발생합니다.
  - `equiv`: 바이트 순서 변경만 허용됩니다.
  - `safe`: 값을 보존할 수 있는 캐스팅만 허용됩니다. 업캐스팅(예: int에서 float로)은 허용되지만 다운캐스팅은 허용되지 않습니다.
  - `same_kind`: ‘same_kind’ 캐스팅 옵션은 안전한 캐스팅과, float64에서 float32로의 변환처럼 같은 종류 안에서의 캐스팅을 허용합니다.
  - `unsafe`: 모든 데이터 변환을 할 수 있습니다.

**column-major**
  [행 우선 순서와 열 우선 순서](https://en.wikipedia.org/wiki/Row-_and_column-major_order)를 참고하세요.

**contiguous**
  다음 조건을 만족하면 배열은 연속적입니다.

  - 끊어지지 않은 하나의 메모리 블록을 차지하고,
  - 인덱스가 더 높은 배열 요소가 더 높은 주소를 차지합니다(즉 음수인 [스트라이드](#term-stride)가 없습니다).

  진정한 의미의 연속적인 NumPy 배열에는 두 가지 유형이 있습니다.

  - Fortran 연속 배열은 열 방향으로 저장된 데이터를 가리킵니다. 즉 메모리에 저장된 데이터의 인덱싱이 가장 낮은 차원에서 시작합니다.
  - C 연속 배열, 또는 단순히 연속 배열은 행 방향으로 저장된 데이터를 가리킵니다. 즉 메모리에 저장된 데이터의 인덱싱이 가장 높은 차원에서 시작합니다.

  1차원 배열에서는 이 두 개념이 일치합니다.

  예를 들어 2x2 배열 `A`는 요소가 다음 순서로 메모리에 저장되면 Fortran 연속입니다:

  ```python
  A[0,0] A[1,0] A[0,1] A[1,1]
  ```

  그리고 순서가 다음과 같으면 C 연속입니다:

  ```python
  A[0,0] A[0,1] A[1,0] A[1,1]
  ```

  배열이 C 연속인지 검사하려면 NumPy 배열의 `.flags.c_contiguous` 어트리뷰트를 사용하세요. Fortran 연속인지 검사하려면 `.flags.f_contiguous` 어트리뷰트를 사용하세요.

**copy**
  [뷰](#term-view)를 참고하세요.

**dimension**
  [축](#term-axis)을 참고하세요.

**dtype**
  ndarray의 (모두 같은 타입인) 요소를 설명하는 데이터 타입입니다. 배열 내용을 다시 해석하도록 변경할 수 있습니다. 자세한 내용은 [데이터 타입 객체(dtype)](https://numpy.org/doc/2.5/reference/arrays.dtypes.html)를 참고하세요.

**fancy indexing**
  [고급 인덱싱](#term-advanced-indexing)을 가리키는 다른 용어입니다.

**field**
  [구조화된 데이터 타입](#term-structured-data-type)에서 각 하위 타입을 필드(*field*)라고 합니다. 필드(*field*)에는 이름(문자열), 타입(유효한 임의의 dtype), 그리고 선택적인 *title*이 있습니다. [Data type objects (dtype)](https://numpy.org/doc/2.5/reference/arrays.dtypes.html#arrays-dtypes "(numpyref에서)")를 참고하세요.

**Fortran order**
  [열 우선](#term-column-major)과 같습니다.

**flattened**
  [ravel](#term-ravel)을 참고하세요.

**homogeneous**
  동종(homogeneous) 배열의 모든 요소는 타입이 같습니다. Python 리스트와 달리 ndarray는 동종입니다. [구조화된 배열](#term-structured-array)에서처럼 타입이 복잡할 수 있지만, 모든 요소가 그 타입을 가집니다.

  Python 객체에 대한 참조를 담는 NumPy의 [객체 배열](#term-object-array)이 이종(heterogeneous) 배열의 역할을 합니다.

**itemsize**
  dtype 요소의 크기(바이트 단위)입니다.

**little-endian**
  [엔디언](https://en.wikipedia.org/wiki/Endianness)을 참고하세요.

**mask**
  연산에 사용할 특정 요소만 선택하는 데 사용하는 불리언 배열입니다.

  ```python
  >>> x = np.arange(5)
  >>> x
  array([0, 1, 2, 3, 4])
  ```

  ```python
  >>> mask = (x > 2)
  >>> mask
  array([False, False, False, True,  True])
  ```

  ```python
  >>> x[mask] = -1
  >>> x
  array([ 0,  1,  2,  -1, -1])
  ```

**masked array**
  잘못되었거나 누락된 데이터는 유효하지 않은 항목을 나타내는 내부 불리언 배열을 가진 마스크드 배열에 넣어 깔끔하게 무시할 수 있습니다. 마스크드 배열을 사용한 연산은 이러한 항목을 무시합니다.

  ```python
  >>> a = np.ma.masked_array([np.nan, 2, np.nan], [True, False, True])
  >>> a
  masked_array(data=[--, 2.0, --],
               mask=[ True, False,  True],
         fill_value=1e+20)

  >>> a + [1, 2, 3]
  masked_array(data=[--, 4.0, --],
               mask=[ True, False,  True],
         fill_value=1e+20)
  ```

  자세한 내용은 [마스크드 배열](https://numpy.org/doc/2.5/reference/maskedarray.html)을 참고하세요.

**matrix**
  NumPy의 2차원 [matrix 클래스](https://numpy.org/doc/2.5/reference/generated/numpy.matrix.html)는 더 이상 사용하지 않아야 합니다. 일반 ndarray를 사용하세요.

**ndarray**
  [NumPy의 기본 구조](https://numpy.org/doc/2.5/reference/arrays.html).

**object array**
  dtype이 `object`인 배열, 즉 Python 객체에 대한 참조를 담은 배열입니다. 배열을 인덱싱하면 Python 객체를 역참조하므로, 다른 ndarray와 달리 객체 배열은 서로 다른 종류의 객체를 담을 수 있습니다.

**ravel**
  [numpy.ravel](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html)과 [numpy.flatten](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flatten.html)은 모두 ndarray를 평탄화합니다. `ravel`은 가능하면 뷰를 반환하고, `flatten`은 항상 사본을 반환합니다.

  평탄화는 다차원 배열을 단일 차원으로 축소합니다. 이를 어떻게 수행하는지에 대한 세부 사항(예를 들어 `a[n+1]`이 다음 행이어야 하는지 다음 열이어야 하는지)은 매개변수로 지정합니다.

**record array**
  `a['field']` 외에 어트리뷰트 방식(`a.field`)으로도 접근할 수 있는 [구조화된 배열](#term-structured-array)입니다. 자세한 내용은 [numpy.recarray](https://numpy.org/doc/2.5/reference/generated/numpy.recarray.html)를 참고하세요.

**row-major**
  [행 우선 순서와 열 우선 순서](https://en.wikipedia.org/wiki/Row-_and_column-major_order)를 참고하세요. NumPy는 기본적으로 행 우선 순서로 배열을 생성합니다.

**scalar**
  NumPy에서는 보통 [배열 스칼라](#term-array-scalar)와 같은 뜻입니다.

**shape**
  ndarray의 각 차원의 길이를 나타내는 튜플입니다. 튜플 자체의 길이는 차원 수([numpy.ndim](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.ndim.html))입니다. 튜플 요소의 곱은 배열의 요소 개수입니다. 자세한 내용은 [numpy.ndarray.shape](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.shape.html)를 참고하세요.

**stride**
  물리적 메모리는 1차원이며, 스트라이드는 주어진 인덱스를 메모리의 주소로 매핑하는 메커니즘을 제공합니다. N차원 배열의 `strides` 어트리뷰트는 N개의 요소로 이루어진 튜플입니다. 축 `n`에서 인덱스가 `i`에서 `i+1`로 이동하는 것은 주소에 `a.strides[n]` 바이트를 더하는 것을 의미합니다.

  스트라이드는 배열의 dtype과 형상에서 자동으로 계산되지만, [as_strided](https://numpy.org/doc/2.5/reference/generated/numpy.lib.stride_tricks.as_strided.html)를 사용해 직접 지정할 수 있습니다. `check_bounds` 매개변수로 경계 검증을 활성화할 수 있습니다.

  자세한 내용은 [numpy.ndarray.strides](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.strides.html)를 참고하세요.

  스트라이딩이 NumPy 뷰의 강력함을 어떻게 뒷받침하는지 알아보려면 [The NumPy array: a structure for efficient numerical computation.](https://arxiv.org/pdf/1102.1523.pdf)을 참고하세요

**structured array**
  [dtype](#term-dtype)이 [구조화된 데이터 타입](#term-structured-data-type)인 배열입니다.

**structured data type**
  사용자는 다른 배열과 dtype을 포함할 수 있는 임의로 복잡한 [dtype](#term-dtype)을 만들 수 있습니다. 이러한 복합 dtype을 [구조화된 데이터 타입](user/basics.rec.md)이라고 합니다.

**subarray**
  다음의 `b`처럼 [구조화된 데이터 타입](#term-structured-data-type) 안에 중첩된 배열입니다.

  ```python
  >>> dt = np.dtype([('a', np.int32), ('b', np.float32, (3,))])
  >>> np.zeros(3, dtype=dt)
  array([(0, [0., 0., 0.]), (0, [0., 0., 0.]), (0, [0., 0., 0.])],
        dtype=[('a', '<i4'), ('b', '<f4', (3,))])
  ```

**subarray data type**
  ndarray처럼 동작하는, 구조화된 데이터 타입의 요소입니다.

**title**
  구조화된 데이터 타입의 필드 이름에 대한 별칭입니다.

**type**
  NumPy에서는 보통 [dtype](#term-dtype)과 같은 뜻입니다. 더 일반적인 Python에서의 의미는 [여기를 참고하세요](../python/glossary.md#term-type "(in Python v3.15)").

**ufunc**
  NumPy의 빠른 요소별 계산([벡터화](#term-vectorization))에서는 어떤 함수를 적용할지 선택할 수 있습니다. 이 함수를 가리키는 일반적인 용어가 `universal function`의 줄임말인 `ufunc`입니다. NumPy 루틴에는 내장 ufunc이 있지만, 사용자가 [직접 작성할](https://numpy.org/doc/2.5/reference/ufuncs.html) 수도 있습니다.

**vectorization**
  NumPy는 배열 처리를 C에 넘기며, C에서는 루프와 계산이 Python보다 훨씬 빠릅니다. 이를 활용하기 위해 NumPy를 사용하는 프로그래머는 Python 루프를 없애고 배열 간 연산을 사용합니다. [벡터화](#term-vectorization)는 C로 작업을 넘기는 것과 이를 활용하도록 NumPy 코드를 구성하는 것을 모두 가리킬 수 있습니다.

**view**
  NumPy는 기반 데이터를 건드리지 않고 한 배열의 데이터 타입과 형상이 바뀐 것처럼 보이게 할 수 있습니다.

  이렇게 만든 배열이 뷰(*view*)이며, NumPy는 새 배열을 만드는 대신 뷰를 사용해 얻는 성능 이점을 자주 활용합니다.

  잠재적인 단점은 뷰에 쓰면 원본도 변경될 수 있다는 것입니다. 이것이 문제가 된다면 NumPy는 대신 물리적으로 구별되는 배열인 사본([`copy`](../python/library/copy.md#module-copy "(in Python v3.15)"))을 만들어야 합니다.

  일부 NumPy 루틴은 항상 뷰를 반환하고, 일부는 항상 사본을 반환하며, 일부는 둘 중 하나를 반환할 수 있고, 일부는 선택을 지정할 수 있습니다. 뷰와 사본을 관리하는 책임은 프로그래머에게 있습니다. [`numpy.shares_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.shares_memory.html#numpy.shares_memory "(numpyref에서)")는 `b`가 `a`의 뷰인지 확인하지만, 문서 페이지에서 설명하듯이 정확한 답을 항상 구할 수 있는 것은 아닙니다.

  ```python
  >>> x = np.arange(5)
  >>> x
  array([0, 1, 2, 3, 4])
  ```

  ```python
  >>> y = x[::2]
  >>> y
  array([0, 2, 4])
  ```

  ```python
  >>> x[0] = 3 # changing x changes y as well, since y is a view on x
  >>> y
  array([3, 2, 4])
  ```
