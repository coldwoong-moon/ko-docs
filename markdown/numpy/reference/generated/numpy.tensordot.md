<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.tensordot.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.tensordot

**numpy.tensordot(*a*, *b*, *axes=2*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L997-L1219)**
  지정한 축을 따라 텐서 점곱을 계산합니다.

  두 텐서 *a*와 *b*, 그리고 두 개의 array_like 객체 `(a_axes, b_axes)`를 담은 array_like 객체가 주어지면, `a_axes`와 `b_axes`로 지정한 축에 대해 *a*와 *b*의 요소(성분)의 곱을 합산합니다. 세 번째 인수는 음이 아닌 단일 integer_like 스칼라 `N`일 수 있습니다. 그런 경우 *a*의 마지막 `N`개 차원과 *b*의 처음 `N`개 차원에 대해 합산합니다.

  **매개변수:**
    **a, b : array_like**
      “내적”할 텐서입니다.

    **axes : int or (2,) array_like**
      - integer_like 정수 N이면 *a*의 마지막 N개 축과 *b*의 처음 N개 축에 대해 순서대로 합산합니다. 대응하는 축의 크기는 일치해야 합니다.
      - (2,) array_like 또는 합산할 축의 리스트이며, 첫 번째 시퀀스는 *a*에, 두 번째는 *b*에 적용됩니다. array_like인 두 요소는 길이가 같아야 합니다. 각 축은 최대 한 번만 나타날 수 있으며, 축을 반복할 수 없습니다. 예를 들어 `axes=([1, 1], [0, 0])`은 유효하지 않습니다.

    **Returns**

    **——-**

    **output : ndarray**
      입력의 텐서 내적입니다.

  더 보기

  **[`dot`](numpy.dot.md#numpy.dot "numpy.dot"), [`einsum`](numpy.einsum.md#numpy.einsum "numpy.einsum")**

  참고 사항

  **흔한 사용 사례는 다음 세 가지입니다.**
    - `axes = 0` : 텐서곱 \(a\otimes b\)
    - `axes = 1` : 텐서 내적 \(a\cdot b\)
    - `axes = 2` : (기본값) 텐서 이중 축약 \(a:b\)

  *axes*가 integer_like이면 계산할 축의 순서는 *a*에서는 -N번째 축부터 -1번째 축까지, *b*에서는 0번째 축부터 (N-1)번째 축까지입니다. 예를 들어 `axes = 2`는 `axes = [[-2, -1], [0, 1]]`과 같습니다. N-1이 0보다 작거나 -N이 -1보다 크면 *a*와 *b*의 요소를 *axes*로 정의합니다.

  합산할 축이 둘 이상이고 그 축들이 *a*(*b*)의 마지막(처음) 축이 아니라면, 인수 *axes*는 길이가 같은 두 시퀀스로 구성해야 합니다. 두 시퀀스 모두 합산할 첫 번째 축을 맨 앞에, 두 번째 축을 그다음에 두는 식으로 나열합니다. 이 계산은 `numpy.einsum`을 참고할 수 있습니다.

  예를 들어 `a.shape == (2, 3, 4)`이고 `b.shape == (3, 4, 5)`이면, `axes=([1, 2], [0, 1])`은 두 배열의 `(3, 4)` 차원에 대해 합산하여 형상이 `(2, 5)`인 출력을 만듭니다.

  각 합산 축은 서로 다른 축약 인덱스에 대응합니다. 축을 반복하는 것(예를 들어 `axes=([1, 1], [0, 0])`)은 유효하지 않습니다.

  결과의 형상은 첫 번째 텐서의 축약되지 않은 축들 다음에 두 번째 텐서의 축약되지 않은 축들이 이어진 것입니다.

  예제

  integer_like의 예:

  ```python
  >>> a_0 = np.array([[1, 2], [3, 4]])
  >>> b_0 = np.array([[5, 6], [7, 8]])
  >>> c_0 = np.tensordot(a_0, b_0, axes=0)
  >>> c_0.shape
  (2, 2, 2, 2)
  >>> c_0
  array([[[[ 5,  6],
           [ 7,  8]],
          [[10, 12],
           [14, 16]]],
         [[[15, 18],
           [21, 24]],
          [[20, 24],
           [28, 32]]]])
  ```

  array_like의 예:

  ```python
  >>> a = np.arange(60.).reshape(3,4,5)
  >>> b = np.arange(24.).reshape(4,3,2)
  >>> c = np.tensordot(a,b, axes=([1,0],[0,1]))
  >>> c.shape
  (5, 2)
  >>> c
  array([[4400., 4730.],
         [4532., 4874.],
         [4664., 5018.],
         [4796., 5162.],
         [4928., 5306.]])
  ```

  같은 것을 계산하는 더 느리지만 동등한 방법…

  ```python
  >>> d = np.zeros((5,2))
  >>> for i in range(5):
  ...   for j in range(2):
  ...     for k in range(3):
  ...       for n in range(4):
  ...         d[i,j] += a[k,n,i] * b[n,k,j]
  >>> c == d
  array([[ True,  True],
         [ True,  True],
         [ True,  True],
         [ True,  True],
         [ True,  True]])
  ```

  +와 *의 오버로딩을 활용하는 확장 예제:

  ```python
  >>> a = np.array(range(1, 9)).reshape((2, 2, 2))
  >>> A = np.array(('a', 'b', 'c', 'd'), dtype=np.object_)
  >>> A = A.reshape((2, 2))
  >>> a; A
  array([[[1, 2],
          [3, 4]],
         [[5, 6],
          [7, 8]]])
  array([['a', 'b'],
         ['c', 'd']], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A) # third argument default is 2 for double-contraction
  array(['abbcccdddd', 'aaaaabbbbbbcccccccdddddddd'], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A, 1)
  array([[['acc', 'bdd'],
          ['aaacccc', 'bbbdddd']],
         [['aaaaacccccc', 'bbbbbdddddd'],
          ['aaaaaaacccccccc', 'bbbbbbbdddddddd']]], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A, 0) # tensor product (result too long to incl.)
  array([[[[['a', 'b'],
            ['c', 'd']],
            ...
  ```

  ```python
  >>> np.tensordot(a, A, (0, 1))
  array([[['abbbbb', 'cddddd'],
          ['aabbbbbb', 'ccdddddd']],
         [['aaabbbbbbb', 'cccddddddd'],
          ['aaaabbbbbbbb', 'ccccdddddddd']]], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A, (2, 1))
  array([[['abb', 'cdd'],
          ['aaabbbb', 'cccdddd']],
         [['aaaaabbbbbb', 'cccccdddddd'],
          ['aaaaaaabbbbbbbb', 'cccccccdddddddd']]], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A, ((0, 1), (0, 1)))
  array(['abbbcccccddddddd', 'aabbbbccccccdddddddd'], dtype=object)
  ```

  ```python
  >>> np.tensordot(a, A, ((2, 1), (1, 0)))
  array(['acccbbdddd', 'aaaaacccccccbbbbbbdddddddd'], dtype=object)
  ```
