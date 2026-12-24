<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.dot.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.dot

**numpy.dot(*a*, *b*, *out=None*)**
  두 배열의 점곱입니다. 구체적으로는 다음과 같습니다.

  - *a*와 *b*가 모두 1차원 배열이면 벡터의 내적입니다(켤레 복소수를 취하지 않음).
  - *a*와 *b*가 모두 2차원 배열이면 행렬 곱셈이지만, [`matmul`](numpy.matmul.md#numpy.matmul "numpy.matmul")이나 `a @ b`를 사용하는 편이 좋습니다.
  - *a*와 *b* 중 하나가 0차원(스칼라)이면 [`multiply`](numpy.multiply.md#numpy.multiply "numpy.multiply")와 동등하며, `numpy.multiply(a, b)`나 `a * b`를 사용하는 편이 좋습니다.
  - *a*가 N차원 배열이고 *b*가 1차원 배열이면 *a*와 *b*의 마지막 축에 대한 곱의 합입니다.
  - *a*가 N차원 배열이고 *b*가 M차원 배열(`M>=2`)이면 *a*의 마지막 축과 *b*의 끝에서 두 번째 축에 대한 곱의 합입니다.

    ```python
    dot(a, b)[i,j,k,m] = sum(a[i,j,:] * b[k,:,m])
    ```

  가능하면 최적화된 BLAS 라이브러리를 사용합니다([`numpy.linalg`](../routines.linalg.md#module-numpy.linalg "numpy.linalg")를 참고하세요).

  **매개변수:**
    **a : array_like**
      첫 번째 인수입니다.

    **b : array_like**
      두 번째 인수입니다.

    **out : ndarray, optional**
      출력 인수입니다. 이 인수를 사용하지 않았을 때 반환될 배열과 정확히 같은 종류여야 합니다. 특히 형이 올바르고 C 연속이어야 하며, dtype은 *dot(a,b)*에 대해 반환될 dtype이어야 합니다. 이는 성능을 위한 기능입니다. 따라서 이 조건이 충족되지 않으면 유연하게 처리하려고 하지 않고 예외가 발생합니다.

  **반환값:**
    **output : ndarray**
      *a*와 *b*의 점곱을 반환합니다. *a*와 *b*가 모두 스칼라이거나 모두 1차원 배열이면 스칼라를 반환하고, 그렇지 않으면 배열을 반환합니다. *out*을 지정하면 그것을 반환합니다.

  **발생하는 예외:**
    **ValueError**
      *a*의 마지막 차원 크기가 *b*의 끝에서 두 번째 차원 크기와 같지 않은 경우.

  더 보기

  **[`vdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vdot.html#numpy.vdot "(numpyref에서)")**
    켤레 복소수를 취하는 점곱입니다.

  **[`vecdot`](https://numpy.org/doc/2.5/reference/generated/numpy.vecdot.html#numpy.vecdot "(numpyref에서)")**
    두 배열의 벡터 점곱입니다.

  **[`tensordot`](numpy.tensordot.md#numpy.tensordot "numpy.tensordot")**
    임의의 축에 대해 곱의 합을 구합니다.

  **[`einsum`](numpy.einsum.md#numpy.einsum "numpy.einsum")**
    아인슈타인 합 규약입니다.

  **[`matmul`](numpy.matmul.md#numpy.matmul "numpy.matmul")**
    out 매개변수가 있는, 메서드 형태의 ‘@’ 연산자입니다.

  **[`linalg.multi_dot`](https://numpy.org/doc/2.5/reference/generated/numpy.linalg.multi_dot.html#numpy.linalg.multi_dot "(numpyref에서)")**
    연쇄 점곱입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.dot(3, 4)
  12
  ```

  두 인수 모두 켤레 복소수를 취하지 않습니다.

  ```python
  >>> np.dot([2j, 3j], [2j, 3j])
  (-13+0j)
  ```

  2차원 배열에서는 행렬 곱입니다:

  ```python
  >>> a = [[1, 0], [0, 1]]
  >>> b = [[4, 1], [2, 2]]
  >>> np.dot(a, b)
  array([[4, 1],
         [2, 2]])
  ```

  ```python
  >>> a = np.arange(3*4*5*6).reshape((3,4,5,6))
  >>> b = np.arange(3*4*5*6)[::-1].reshape((5,4,6,3))
  >>> np.dot(a, b)[2,3,2,1,2,2]
  499128
  >>> sum(a[2,3,2,:] * b[1,2,:,2])
  499128
  ```
