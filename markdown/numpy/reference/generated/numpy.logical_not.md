<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.logical_not.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.logical_not

**numpy.logical_not(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  NOT x의 진릿값을 요소별로 계산합니다.

  **매개변수:**
    **x : array_like**
      *x*의 요소에 논리 NOT을 적용합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : bool or ndarray of bool**
      *x*의 요소에 NOT 연산을 적용한, *x*와 같은 형상의 불리언 결과입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`logical_and`](numpy.logical_and.md#numpy.logical_and "numpy.logical_and"), [`logical_or`](numpy.logical_or.md#numpy.logical_or "numpy.logical_or"), [`logical_xor`](numpy.logical_xor.md#numpy.logical_xor "numpy.logical_xor")**

  예제

  ```python
  >>> import numpy as np
  >>> np.logical_not(3)
  False
  >>> np.logical_not([True, False, 0, 1])
  array([False,  True,  True, False])
  ```

  ```python
  >>> x = np.arange(5)
  >>> np.logical_not(x<3)
  array([False, False, False,  True,  True])
  ```
