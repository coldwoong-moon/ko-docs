<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.insert.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.insert

**numpy.insert(*arr*, *obj*, *values*, *axis=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L5405-L5586)**
  주어진 축을 따라 주어진 인덱스 앞에 값을 삽입합니다.

  **매개변수:**
    **arr : array_like**
      입력 배열.

    **obj : slice, int, array-like of ints or bools**
      *values*를 어느 인덱스 또는 인덱스들 앞에 삽입할지를 정의하는 객체입니다.

      버전 2.1.2에서 변경: 이제 불리언 인덱스는 정수 0과 1로 캐스팅되지 않고, 삽입할 요소의 마스크로 취급됩니다.

      *obj*가 단일 스칼라이거나 요소가 하나인 시퀀스일 때 여러 번 삽입하는 것을 지원합니다(insert를 여러 번 호출하는 것과 비슷합니다).

    **values : array_like**
      *arr*에 삽입할 값입니다. *values*의 타입이 *arr*의 타입과 다르면 *values*는 *arr*의 타입으로 변환됩니다. *values*는 `arr[...,obj,...] = values`가 유효한 형상이어야 합니다.

    **axis : int, optional**
      *values*를 삽입할 축입니다. *axis*가 None이면 먼저 *arr*을 1차원으로 펼칩니다.

  **반환값:**
    **out : ndarray**
      *values*가 삽입된 *arr*의 사본입니다. [`insert`](#numpy.insert "numpy.insert")는 제자리에서 수행되지 않고 새 배열을 반환한다는 점에 유의하십시오. *axis*가 None이면 *out*은 1차원으로 펼친 배열입니다.

  더 보기

  **[`append`](numpy.append.md#numpy.append "numpy.append")**
    배열의 끝에 요소를 덧붙입니다.

  **[`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate")**
    배열의 시퀀스를 기존 축을 따라 결합합니다.

  **[`delete`](numpy.delete.md#numpy.delete "numpy.delete")**
    배열에서 요소를 삭제합니다.

  참고 사항

  더 높은 차원의 삽입에서는 `arr[:,0,:] = values`가 `arr[:,[0],:] = values`와 다른 것처럼 `obj=0`이 `obj=[0]`과 매우 다르게 동작한다는 점에 유의하십시오. 이는 기본 [인덱싱](../../user/basics.indexing.md#basics-indexing)과 고급 인덱싱의 차이 때문입니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(6).reshape(3, 2)
  >>> a
  array([[0, 1],
         [2, 3],
         [4, 5]])
  >>> np.insert(a, 1, 6)
  array([0, 6, 1, 2, 3, 4, 5])
  >>> np.insert(a, 1, 6, axis=1)
  array([[0, 6, 1],
         [2, 6, 3],
         [4, 6, 5]])
  ```

  시퀀스와 스칼라의 차이로, `obj=[1]`이 `obj=1`과 다르게 동작하는 모습을 보여 줍니다.

  ```python
  >>> np.insert(a, [1], [[7],[8],[9]], axis=1)
  array([[0, 7, 1],
         [2, 8, 3],
         [4, 9, 5]])
  >>> np.insert(a, 1, [[7],[8],[9]], axis=1)
  array([[0, 7, 8, 9, 1],
         [2, 7, 8, 9, 3],
         [4, 7, 8, 9, 5]])
  >>> np.array_equal(np.insert(a, 1, [7, 8, 9], axis=1),
  ...                np.insert(a, [1], [[7],[8],[9]], axis=1))
  True
  ```

  ```python
  >>> b = a.flatten()
  >>> b
  array([0, 1, 2, 3, 4, 5])
  >>> np.insert(b, [2, 2], [6, 7])
  array([0, 1, 6, 7, 2, 3, 4, 5])
  ```

  ```python
  >>> np.insert(b, slice(2, 4), [7, 8])
  array([0, 1, 7, 2, 8, 3, 4, 5])
  ```

  ```python
  >>> np.insert(b, [2, 2], [7.13, False]) # type casting
  array([0, 1, 7, 0, 2, 3, 4, 5])
  ```

  ```python
  >>> x = np.arange(8).reshape(2, 4)
  >>> idx = (1, 3)
  >>> np.insert(x, idx, 999, axis=1)
  array([[  0, 999,   1,   2, 999,   3],
         [  4, 999,   5,   6, 999,   7]])
  ```
