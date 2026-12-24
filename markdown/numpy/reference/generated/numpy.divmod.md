<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.divmod.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.divmod

**numpy.divmod(*x1*, *x2*, [*out1*, *out2*, ]*/*, [*out=(None*, *None)*, ]*, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  요소별 몫과 나머지를 동시에 반환합니다.

  `np.divmod(x, y)`는 `(x // y, x % y)`와 동등하지만 중복 작업을 피하므로 더 빠릅니다. NumPy 배열에서 Python 내장 함수 `divmod`를 구현하는 데 사용됩니다.

  **매개변수:**
    **x1 : array_like**
      피제수 배열입니다.

    **x2 : array_like**
      제수 배열입니다. `x1.shape != x2.shape`이면 공통 형상(출력의 형상이 됨)으로 브로드캐스트할 수 있어야 합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **out1 : ndarray**
      내림 나눗셈의 요소별 몫입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

    **out2 : ndarray**
      내림 나눗셈의 요소별 나머지입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`floor_divide`](numpy.floor_divide.md#numpy.floor_divide "numpy.floor_divide")**
    Python의 `//` 연산자와 동등합니다.

  **[`remainder`](numpy.remainder.md#numpy.remainder "numpy.remainder")**
    Python의 `%` 연산자와 동등합니다.

  **[`modf`](https://numpy.org/doc/2.5/reference/generated/numpy.modf.html#numpy.modf "(numpyref에서)")**
    양수 `x`에 대해 반환값의 순서를 바꾼 `divmod(x, 1)`과 동등합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.divmod(np.arange(5), 3)
  (array([0, 0, 0, 1, 1]), array([0, 1, 2, 0, 1]))
  ```

  ndarray에서는 [`divmod`](#numpy.divmod "numpy.divmod") 함수를 `np.divmod`의 축약 표기로 사용할 수 있습니다.

  ```python
  >>> x = np.arange(5)
  >>> divmod(x, 3)
  (array([0, 0, 0, 1, 1]), array([0, 1, 2, 0, 1]))
  ```
