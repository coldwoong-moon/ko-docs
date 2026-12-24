<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.bitwise_and.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.bitwise_and

**numpy.bitwise_and(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  두 배열의 비트 단위 AND를 요소별로 계산합니다.

  입력 배열에 있는 정수의 내부 이진 표현에 대해 비트 단위 AND를 계산합니다. 이 ufunc은 C/Python 연산자 `&`를 구현합니다.

  **매개변수:**
    **x1, x2 : array_like**
      정수 형과 불리언 형만 처리합니다. `x1.shape != x2.shape`이면 공통 형상(출력의 형상이 됨)으로 브로드캐스트할 수 있어야 합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **out : ndarray or scalar**
      결과입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`logical_and`](numpy.logical_and.md#numpy.logical_and "numpy.logical_and")**

  **[`bitwise_or`](numpy.bitwise_or.md#numpy.bitwise_or "numpy.bitwise_or")**

  **[`bitwise_xor`](https://numpy.org/doc/2.5/reference/generated/numpy.bitwise_xor.html#numpy.bitwise_xor "(numpyref에서)")**

  **[`binary_repr`](https://numpy.org/doc/2.5/reference/generated/numpy.binary_repr.html#numpy.binary_repr "(numpyref에서)")**
    입력 숫자의 이진 표현을 문자열로 반환합니다.

  예제

  ```python
  >>> import numpy as np
  ```

  숫자 13은 `00001101`로 표현됩니다. 마찬가지로 17은 `00010001`로 표현됩니다. 따라서 13과 17의 비트 단위 AND는 `000000001`, 즉 1입니다.

  ```python
  >>> np.bitwise_and(13, 17)
  1
  ```

  ```python
  >>> np.bitwise_and(14, 13)
  12
  >>> np.binary_repr(12)
  '1100'
  >>> np.bitwise_and([14,3], 13)
  array([12,  1])
  ```

  ```python
  >>> np.bitwise_and([11,7], [4,25])
  array([0, 1])
  >>> np.bitwise_and(np.array([2,5,255]), np.array([3,14,16]))
  array([ 2,  4, 16])
  >>> np.bitwise_and([True, True], [False, True])
  array([False,  True])
  ```

  ndarray에서는 `&` 연산자를 `np.bitwise_and`의 축약 표기로 사용할 수 있습니다.

  ```python
  >>> x1 = np.array([2, 5, 255])
  >>> x2 = np.array([3, 14, 16])
  >>> x1 & x2
  array([ 2,  4, 16])
  ```
