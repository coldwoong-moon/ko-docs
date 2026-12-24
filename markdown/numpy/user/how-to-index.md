<!-- 원문: https://numpy.org/doc/stable/user/how-to-index.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 인덱싱 방법

더 보기

[ndarray 인덱싱](basics.indexing.md#basics-indexing)

이 페이지에서는 흔한 예제를 다룹니다. 인덱싱을 깊이 있게 살펴보려면 [ndarray 인덱싱](basics.indexing.md#basics-indexing)을 참고하세요.

## 특정/임의의 행과 열에 접근하기

[슬라이싱과 스트라이딩](basics.indexing.md#slicing-and-striding) 같은 [기본 인덱싱](basics.indexing.md#basic-indexing) 기능과 [차원 인덱싱 도구](basics.indexing.md#dimensional-indexing-tools)를 사용하세요.

```python
>>> a = np.arange(30).reshape(2, 3, 5)
>>> a
array([[[ 0,  1,  2,  3,  4],
        [ 5,  6,  7,  8,  9],
        [10, 11, 12, 13, 14]],

        [[15, 16, 17, 18, 19],
        [20, 21, 22, 23, 24],
        [25, 26, 27, 28, 29]]])
>>> a[0, 2, :]
array([10, 11, 12, 13, 14])
>>> a[0, :, 3]
array([ 3,  8, 13])
```

인덱싱 연산의 출력은 원래 객체와 형상이 다를 수 있다는 점에 유의하세요. 인덱싱 후에도 원래 차원을 유지하려면 [`newaxis`](../reference/constants.md#numpy.newaxis "numpy.newaxis")를 사용할 수 있습니다. 이와 비슷한 다른 도구를 사용하려면 [차원 인덱싱 도구](basics.indexing.md#dimensional-indexing-tools)를 참고하세요.

```python
>>> a[0, :, 3].shape
(3,)
>>> a[0, :, 3, np.newaxis].shape
(3, 1)
>>> a[0, :, 3, np.newaxis, np.newaxis].shape
(3, 1, 1)
```

변수를 사용해 인덱싱할 수도 있습니다:

```python
>>> y = 0
>>> a[y, :, y+3]
array([ 3,  8, 13])
```

인덱스 변수에 [slice](../../python/glossary.md#term-slice "(in Python v3.15)")와 [`Ellipsis`](../../python/builtins/constants.md#Ellipsis "(in Python v3.15)")를 사용하는 방법은 [프로그램 안에서 가변 개수의 인덱스 다루기](basics.indexing.md#dealing-with-variable-indices)를 참고하세요.

### 열 인덱싱하기

열을 인덱싱하려면 마지막 축을 인덱싱해야 합니다. 원하는 차원 수를 얻으려면 [차원 인덱싱 도구](basics.indexing.md#dimensional-indexing-tools)를 사용하세요:

```python
>>> a = np.arange(24).reshape(2, 3, 4)
>>> a
array([[[ 0,  1,  2,  3],
        [ 4,  5,  6,  7],
        [ 8,  9, 10, 11]],

       [[12, 13, 14, 15],
        [16, 17, 18, 19],
        [20, 21, 22, 23]]])
>>> a[..., 3]
array([[ 3,  7, 11],
       [15, 19, 23]])
```

각 열의 특정 요소를 인덱싱하려면 아래와 같이 [고급 인덱싱](basics.indexing.md#advanced-indexing)을 활용하세요:

```python
>>> arr = np.arange(3*4).reshape(3, 4)
>>> arr
array([[ 0,  1,  2,  3],
       [ 4,  5,  6,  7],
       [ 8,  9, 10, 11]])
>>> column_indices = [[1, 3], [0, 2], [2, 2]]
>>> np.arange(arr.shape[0])
array([0, 1, 2])
>>> row_indices = np.arange(arr.shape[0])[:, np.newaxis]
>>> row_indices
array([[0],
       [1],
       [2]])
```

고급 인덱싱에 `row_indices`와 `column_indices`를 사용합니다:

```python
>>> arr[row_indices, column_indices]
array([[ 1,  3],
       [ 4,  6],
       [10, 10]])
```

### 특정 축을 따라 인덱싱하기

[`take`](../reference/generated/numpy.take.md#numpy.take "numpy.take")를 사용하세요. [`take_along_axis`](../reference/generated/numpy.take_along_axis.md#numpy.take_along_axis "numpy.take_along_axis")와 [`put_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.put_along_axis.html)도 참고하세요.

```python
>>> a = np.arange(30).reshape(2, 3, 5)
>>> a
array([[[ 0,  1,  2,  3,  4],
        [ 5,  6,  7,  8,  9],
        [10, 11, 12, 13, 14]],

        [[15, 16, 17, 18, 19],
        [20, 21, 22, 23, 24],
        [25, 26, 27, 28, 29]]])
>>> np.take(a, [2, 3], axis=2)
array([[[ 2,  3],
        [ 7,  8],
        [12, 13]],

        [[17, 18],
        [22, 23],
        [27, 28]]])
>>> np.take(a, [2], axis=1)
array([[[10, 11, 12, 13, 14]],

        [[25, 26, 27, 28, 29]]])
```

## 더 큰 행렬의 부분 집합 만들기

큰 배열의 덩어리에 접근하려면 [슬라이싱과 스트라이딩](basics.indexing.md#slicing-and-striding)을 사용하세요:

```python
>>> a = np.arange(100).reshape(10, 10)
>>> a
array([[ 0,  1,  2,  3,  4,  5,  6,  7,  8,  9],
        [10, 11, 12, 13, 14, 15, 16, 17, 18, 19],
        [20, 21, 22, 23, 24, 25, 26, 27, 28, 29],
        [30, 31, 32, 33, 34, 35, 36, 37, 38, 39],
        [40, 41, 42, 43, 44, 45, 46, 47, 48, 49],
        [50, 51, 52, 53, 54, 55, 56, 57, 58, 59],
        [60, 61, 62, 63, 64, 65, 66, 67, 68, 69],
        [70, 71, 72, 73, 74, 75, 76, 77, 78, 79],
        [80, 81, 82, 83, 84, 85, 86, 87, 88, 89],
        [90, 91, 92, 93, 94, 95, 96, 97, 98, 99]])
>>> a[2:5, 2:5]
array([[22, 23, 24],
       [32, 33, 34],
       [42, 43, 44]])
>>> a[2:5, 1:3]
array([[21, 22],
       [31, 32],
       [41, 42]])
>>> a[:5, :5]
array([[ 0,  1,  2,  3,  4],
       [10, 11, 12, 13, 14],
       [20, 21, 22, 23, 24],
       [30, 31, 32, 33, 34],
       [40, 41, 42, 43, 44]])
```

조금 더 복잡한 방식이지만 고급 인덱싱으로도 같은 작업을 할 수 있습니다. [고급 인덱싱은 사본을 만든다](basics.copies.md#indexing-operations)는 점을 기억하세요:

```python
>>> a[np.arange(5)[:, None], np.arange(5)[None, :]]
array([[ 0,  1,  2,  3,  4],
       [10, 11, 12, 13, 14],
       [20, 21, 22, 23, 24],
       [30, 31, 32, 33, 34],
       [40, 41, 42, 43, 44]])
```

[`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html)를 사용해 인덱스를 생성할 수도 있습니다:

```python
>>> indices = np.mgrid[0:6:2]
>>> indices
array([0, 2, 4])
>>> a[:, indices]
array([[ 0,  2,  4],
       [10, 12, 14],
       [20, 22, 24],
       [30, 32, 34],
       [40, 42, 44],
       [50, 52, 54],
       [60, 62, 64],
       [70, 72, 74],
       [80, 82, 84],
       [90, 92, 94]])
```

## 값 필터링하기

### 0이 아닌 요소

[`nonzero`](../reference/generated/numpy.nonzero.md#numpy.nonzero "numpy.nonzero")를 사용하면 모든 차원에 대응하는 0이 아닌 요소의 배열 인덱스 튜플을 얻을 수 있습니다:

```python
>>> z = np.array([[1, 2, 3, 0], [0, 0, 5, 3], [4, 6, 0, 0]])
>>> z
array([[1, 2, 3, 0],
       [0, 0, 5, 3],
       [4, 6, 0, 0]])
>>> np.nonzero(z)
(array([0, 0, 0, 1, 1, 2, 2]), array([0, 1, 2, 2, 3, 0, 1]))
```

[`flatnonzero`](../reference/generated/numpy.flatnonzero.md#numpy.flatnonzero "numpy.flatnonzero")를 사용하면 ndarray를 평탄화한 버전에서 0이 아닌 요소의 인덱스를 가져올 수 있습니다:

```python
>>> np.flatnonzero(z)
array([0, 1, 2, 6, 7, 8, 9])
```

### 임의의 조건

[`where`](../reference/generated/numpy.where.md#numpy.where "numpy.where")를 사용해 조건에 따라 인덱스를 생성한 다음 [고급 인덱싱](basics.indexing.md#advanced-indexing)을 사용하세요.

```python
>>> a = np.arange(30).reshape(2, 3, 5)
>>> indices = np.where(a % 2 == 0)
>>> indices
(array([0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 1, 1, 1]),
array([0, 0, 0, 1, 1, 2, 2, 2, 0, 0, 1, 1, 1, 2, 2]),
array([0, 2, 4, 1, 3, 0, 2, 4, 1, 3, 0, 2, 4, 1, 3]))
>>> a[indices]
array([ 0,  2,  4,  6,  8, 10, 12, 14, 16, 18, 20, 22, 24, 26, 28])
```

또는 [불리언 배열 인덱싱](basics.indexing.md#boolean-indexing)을 사용하세요:

```python
>>> a > 14
array([[[False, False, False, False, False],
        [False, False, False, False, False],
        [False, False, False, False, False]],

       [[ True,  True,  True,  True,  True],
        [ True,  True,  True,  True,  True],
        [ True,  True,  True,  True,  True]]])
>>> a[a > 14]
array([15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29])
```

### 필터링 후 값 바꾸기

필터링과 함께 대입을 사용해 원하는 값을 바꿉니다:

```python
>>> p = np.arange(-10, 10).reshape(2, 2, 5)
>>> p
array([[[-10,  -9,  -8,  -7,  -6],
        [ -5,  -4,  -3,  -2,  -1]],

       [[  0,   1,   2,   3,   4],
        [  5,   6,   7,   8,   9]]])
>>> q = p < 0
>>> q
array([[[ True,  True,  True,  True,  True],
        [ True,  True,  True,  True,  True]],

       [[False, False, False, False, False],
        [False, False, False, False, False]]])
>>> p[q] = 0
>>> p
array([[[0, 0, 0, 0, 0],
        [0, 0, 0, 0, 0]],

       [[0, 1, 2, 3, 4],
        [5, 6, 7, 8, 9]]])
```

## 최댓값/최솟값의 인덱스 가져오기

[`argmax`](../reference/generated/numpy.argmax.md#numpy.argmax "numpy.argmax")와 [`argmin`](../reference/generated/numpy.argmin.md#numpy.argmin "numpy.argmin")을 사용하세요:

```python
>>> a = np.arange(30).reshape(2, 3, 5)
>>> np.argmax(a)
29
>>> np.argmin(a)
0
```

특정 축을 따라 최댓값과 최솟값의 인덱스를 얻으려면 `axis` 키워드를 사용하세요:

```python
>>> np.argmax(a, axis=0)
array([[1, 1, 1, 1, 1],
       [1, 1, 1, 1, 1],
       [1, 1, 1, 1, 1]])
>>> np.argmax(a, axis=1)
array([[2, 2, 2, 2, 2],
       [2, 2, 2, 2, 2]])
>>> np.argmax(a, axis=2)
array([[4, 4, 4],
       [4, 4, 4]])

>>> np.argmin(a, axis=1)
array([[0, 0, 0, 0, 0],
       [0, 0, 0, 0, 0]])
>>> np.argmin(a, axis=2)
array([[0, 0, 0],
       [0, 0, 0]])
```

축소되는 축을 크기가 1인 차원으로 결과에 유지하려면 `keepdims`를 `True`로 설정하세요:

```python
>>> np.argmin(a, axis=2, keepdims=True)
array([[[0],
        [0],
        [0]],

       [[0],
        [0],
        [0]]])
>>> np.argmax(a, axis=1, keepdims=True)
array([[[2, 2, 2, 2, 2]],

       [[2, 2, 2, 2, 2]]])
```

N차원 배열에서 각 (N-1)차원 배열의 최댓값 또는 최솟값의 인덱스를 얻으려면, [`reshape`](../reference/generated/numpy.reshape.md#numpy.reshape "numpy.reshape")로 배열을 2차원 배열로 바꾸고, `axis=1`을 따라 [`argmax`](../reference/generated/numpy.argmax.md#numpy.argmax "numpy.argmax")나 [`argmin`](../reference/generated/numpy.argmin.md#numpy.argmin "numpy.argmin")을 적용한 다음, [`unravel_index`](../reference/generated/numpy.unravel_index.md#numpy.unravel_index "numpy.unravel_index")를 사용해 슬라이스별 값의 인덱스를 복원하세요:

```python
>>> x = np.arange(2*2*3).reshape(2, 2, 3) % 7  # 3D example array
>>> x
array([[[0, 1, 2],
        [3, 4, 5]],

       [[6, 0, 1],
        [2, 3, 4]]])
>>> x_2d = np.reshape(x, (x.shape[0], -1))
>>> indices_2d = np.argmax(x_2d, axis=1)
>>> indices_2d
array([5, 0])
>>> np.unravel_index(indices_2d, x.shape[1:])
(array([1, 0]), array([2, 0]))
```

반환된 첫 번째 배열에는 원래 배열의 축 1을 따른 인덱스가, 두 번째 배열에는 축 2를 따른 인덱스가 들어 있습니다. 따라서 `x[0]`에서 가장 큰 값은 `x[0, 1, 2]`입니다.

## 같은 ndarray를 여러 번 효율적으로 인덱싱하기

기본 인덱싱은 [뷰](../glossary.md#term-view)를 만들고 고급 인덱싱은 계산 효율이 더 낮은 [사본](../glossary.md#term-copy)을 만든다는 점을 기억해야 합니다. 따라서 가능한 한 고급 인덱싱 대신 기본 인덱싱을 사용하도록 주의해야 합니다.

## 더 읽을거리

Nicolas Rougier의 [NumPy 연습 문제 100선](https://github.com/rougier/numpy-100)은 인덱싱이 다른 연산과 어떻게 결합되는지에 대한 좋은 통찰을 제공합니다. 연습 문제 [6](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#6-create-a-null-vector-of-size-10-but-the-fifth-value-which-is-1-), [8](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#8-reverse-a-vector-first-element-becomes-last-), [10](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#10-find-indices-of-non-zero-elements-from-120040-), [15](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#15-create-a-2d-array-with-1-on-the-border-and-0-inside-), [16](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#16-how-to-add-a-border-filled-with-0s-around-an-existing-array-), [19](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#19-create-a-8x8-matrix-and-fill-it-with-a-checkerboard-pattern-), [20](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#20-consider-a-678-shape-array-what-is-the-index-xyz-of-the-100th-element-), [45](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#45-create-random-vector-of-size-10-and-replace-the-maximum-value-by-0-), [59](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#59-how-to-sort-an-array-by-the-nth-column-), [64](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#64-consider-a-given-vector-how-to-add-1-to-each-element-indexed-by-a-second-vector-be-careful-with-repeated-indices-), [65](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#65-how-to-accumulate-elements-of-a-vector-x-to-an-array-f-based-on-an-index-list-i-), [70](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#70-consider-the-vector-1-2-3-4-5-how-to-build-a-new-vector-with-3-consecutive-zeros-interleaved-between-each-value-), [71](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#71-consider-an-array-of-dimension-553-how-to-mulitply-it-by-an-array-with-dimensions-55-), [72](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#72-how-to-swap-two-rows-of-an-array-), [76](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#76-consider-a-one-dimensional-array-z-build-a-two-dimensional-array-whose-first-row-is-z0z1z2-and-each-subsequent-row-is--shifted-by-1-last-row-should-be-z-3z-2z-1-), [80](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#80-consider-an-arbitrary-array-write-a-function-that-extract-a-subpart-with-a-fixed-shape-and-centered-on-a-given-element-pad-with-a-fill-value-when-necessary-), [81](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#81-consider-an-array-z--1234567891011121314-how-to-generate-an-array-r--1234-2345-3456--11121314-), [84](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#84-extract-all-the-contiguous-3x3-blocks-from-a-random-10x10-matrix-), [87](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#87-consider-a-16x16-array-how-to-get-the-block-sum-block-size-is-4x4-), [90](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#90-given-an-arbitrary-number-of-vectors-build-the-cartesian-product-every-combinations-of-every-item-), [93](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#93-consider-two-arrays-a-and-b-of-shape-83-and-22-how-to-find-rows-of-a-that-contain-elements-of-each-row-of-b-regardless-of-the-order-of-the-elements-in-b-), [94](https://github.com/rougier/numpy-100/blob/master/100_Numpy_exercises_with_solutions.md#94-considering-a-10x3-matrix-extract-rows-with-unequal-values-eg-223-)는 특히 인덱싱에 초점을 맞추고 있습니다.
