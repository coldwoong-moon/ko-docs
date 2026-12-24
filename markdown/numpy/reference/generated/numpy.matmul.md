<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.matmul.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.matmul

**numpy.matmul(*x1*, *x2*, */*, *out=None*, *, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*, *axes*, *axis*])**
  두 배열의 행렬 곱입니다.

  **매개변수:**
    **x1, x2 : array_like**
      입력 배열이며, 스칼라는 허용되지 않습니다.

    **out : ndarray, optional**
      결과를 저장할 위치입니다. 제공하는 경우 시그니처 *(n,k),(k,m)->(n,m)*과 일치하는 형상이어야 합니다. 제공하지 않거나 None이면 새로 할당한 배열을 반환합니다.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      입력의 행렬 곱입니다. x1, x2가 모두 1차원 벡터일 때만 스칼라입니다.

  **발생하는 예외:**
    **ValueError**
      *x1*의 마지막 차원의 크기가 *x2*의 끝에서 두 번째 차원의 크기와 같지 않은 경우.

      스칼라 값을 전달한 경우.

  더 보기

  **[`vecdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vecdot.html#numpy.vecdot "(numpyref에서)")**
    벡터 스택에 대한 켤레 복소수를 취하는 내적입니다.

  **[`matvec`](https://numpy.org/doc/2.5/reference/generated/numpy.matvec.html#numpy.matvec "(numpyref에서)")**
    행렬 스택과 벡터 스택에 대한 행렬-벡터 곱입니다.

  **[`vecmat`](https://numpy.org/doc/2.5/reference/generated/numpy.vecmat.html#numpy.vecmat "(numpyref에서)")**
    벡터 스택과 행렬 스택에 대한 벡터-행렬 곱입니다.

  **[`tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot")**
    임의의 축에 대해 곱의 합을 구합니다.

  **[`einsum`](numpy.einsum.md#numpy.einsum "numpy.einsum")**
    아인슈타인 합 규약입니다.

  **[`dot`](numpy.dot.md#numpy.dot "numpy.dot")**
    브로드캐스팅 규칙이 다른 대안 행렬 곱입니다.

  참고 사항

  동작은 인수에 따라 다음과 같이 달라집니다.

  - 두 인수가 모두 2차원이면 일반적인 행렬처럼 곱합니다.
  - 어느 한 인수가 N차원(N > 2)이면 마지막 두 인덱스에 있는 행렬들의 스택으로 취급하고 그에 맞게 브로드캐스트합니다.
  - 첫 번째 인수가 1차원이면 차원 앞에 1을 붙여 행렬로 승격합니다. 행렬 곱셈 후에 앞에 붙인 1을 제거합니다. (벡터 스택에는 `vecmat`을 사용하세요.)
  - 두 번째 인수가 1차원이면 차원 뒤에 1을 붙여 행렬로 승격합니다. 행렬 곱셈 후에 뒤에 붙인 1을 제거합니다. (벡터 스택에는 `matvec`을 사용하세요.)

  `matmul`은 두 가지 중요한 점에서 `dot`과 다릅니다:

  - 스칼라 곱셈은 허용되지 않습니다. 대신 `*`를 사용하세요.
  - 행렬 스택은 시그니처 `(n,k),(k,m)->(n,m)`을 따르면서 행렬이 요소인 것처럼 함께 브로드캐스트됩니다:

    ```python
    >>> a = np.ones([9, 5, 7, 4])
    >>> c = np.ones([9, 5, 4, 3])
    >>> np.dot(a, c).shape
    (9, 5, 7, 9, 5, 3)
    >>> np.matmul(a, c).shape
    (9, 5, 7, 3)
    >>> # n is 7, k is 4, m is 3
    ```

  matmul 함수는 [**PEP 465**](https://peps.python.org/pep-0465/)에 정의된 `@` 연산자의 의미를 구현합니다.

  가능하면 최적화된 BLAS 라이브러리를 사용합니다([`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg")를 참고하세요).

  예제

  2차원 배열에서는 행렬 곱입니다:

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 0],
  ...               [0, 1]])
  >>> b = np.array([[4, 1],
  ...               [2, 2]])
  >>> np.matmul(a, b)
  array([[4, 1],
         [2, 2]])
  ```

  2차원과 1차원이 섞여 있으면 결과는 통상적인 것과 같습니다.

  ```python
  >>> a = np.array([[1, 0],
  ...               [0, 1]])
  >>> b = np.array([1, 2])
  >>> np.matmul(a, b)
  array([1, 2])
  >>> np.matmul(b, a)
  array([1, 2])
  ```

  배열 스택에 대한 브로드캐스팅은 일반적인 방식을 따릅니다

  ```python
  >>> a = np.arange(2 * 2 * 4).reshape((2, 2, 4))
  >>> b = np.arange(2 * 2 * 4).reshape((2, 4, 2))
  >>> np.matmul(a,b).shape
  (2, 2, 2)
  >>> np.matmul(a, b)[0, 1, 1]
  98
  >>> sum(a[0, 1, :] * b[0 , :, 1])
  98
  ```

  벡터와 벡터의 경우 스칼라 내적을 반환하지만, 어느 인수에도 켤레 복소수를 취하지 않습니다:

  ```python
  >>> np.matmul([2j, 3j], [2j, 3j])
  (-13+0j)
  ```

  스칼라 곱셈은 오류를 일으킵니다.

  ```python
  >>> np.matmul([1,2], 3)
  Traceback (most recent call last):
  ...
  ValueError: matmul: Input operand 1 does not have enough dimensions ...
  ```

  ndarray에서는 `@` 연산자를 `np.matmul`의 축약 표기로 사용할 수 있습니다.

  ```python
  >>> x1 = np.array([2j, 3j])
  >>> x2 = np.array([2j, 3j])
  >>> x1 @ x2
  (-13+0j)
  ```
