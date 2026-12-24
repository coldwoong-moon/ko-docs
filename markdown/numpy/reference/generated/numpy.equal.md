<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.equal.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.equal

**numpy.equal(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  (x1 == x2)를 요소별로 반환합니다.

  **매개변수:**
    **x1, x2 : array_like**
      입력 배열입니다. `x1.shape != x2.shape`이면 공통 형상(출력의 형상이 됨)으로 브로드캐스트할 수 있어야 합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **out : ndarray or scalar**
      *x1*과 *x2*를 요소별로 비교한 출력 배열입니다. `dtype=np.object_`를 전달하지 않는 한 보통 bool 형입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`not_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.not_equal.html#numpy.not_equal "(numpyref에서)"), [`greater_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.greater_equal.html#numpy.greater_equal "(numpyref에서)"), [`less_equal`](https://numpy.org/doc/2.5/reference/generated/numpy.less_equal.html#numpy.less_equal "(numpyref에서)"), [`greater`](numpy.greater.md#numpy.greater "numpy.greater"), [`less`](numpy.less.md#numpy.less "numpy.less")**

  예제

  ```python
  >>> import numpy as np
  >>> np.equal([0, 1, 3], np.arange(3))
  array([ True,  True, False])
  ```

  비교 대상은 타입이 아니라 값입니다. 따라서 int (1)과 길이가 1인 배열은 True로 평가될 수 있습니다.

  ```python
  >>> np.equal(1, np.ones(1))
  array([ True])
  ```

  ndarray에서 `==` 연산자를 `np.equal`의 축약형으로 사용할 수 있습니다.

  ```python
  >>> a = np.array([2, 4, 6])
  >>> b = np.array([2, 4, 2])
  >>> a == b
  array([ True,  True, False])
  ```
