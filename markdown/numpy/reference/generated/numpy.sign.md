<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.sign.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.sign

**numpy.sign(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  숫자의 부호를 요소별로 나타내는 값을 반환합니다.

  [`sign`](#numpy.sign "numpy.sign") 함수는 `-1 if x < 0, 0 if x==0, 1 if x > 0`을 반환합니다. nan 입력에는 nan을 반환합니다.

  복소수 입력의 경우 [`sign`](#numpy.sign "numpy.sign") 함수는 위 정의를 일반화한 `x / abs(x)`를 반환합니다(그리고 `0 if x==0`).

  버전 2.0.0에서 변경: Array API 표준을 따르도록 복소수 부호의 정의가 변경되었습니다.

  **매개변수:**
    **x : array_like**
      입력 값입니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      *x*의 부호입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`signbit`](https://numpy.org/doc/2.5/reference/generated/numpy.signbit.html#numpy.signbit "(numpyref에서)")**

  **[`copysign`](https://numpy.org/doc/2.5/reference/generated/numpy.copysign.html#numpy.copysign "(numpyref에서)")**

  참고 사항

  복소수의 부호에는 흔히 쓰이는 정의가 둘 이상 있습니다. 여기서 사용하는 정의 \(x/|x|\)는 더 일반적이고 유용한 정의이지만, numpy 2.0 이전 버전에서 사용하던 정의 \(x/\sqrt{x*x}\)와는 다릅니다. 이전 정의는 `sign(x.real) + 0j if x.real != 0 else sign(x.imag) + 0j`와 동등합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.sign([-5., 4.5])
  array([-1.,  1.])
  >>> np.sign(0)
  0
  >>> np.sign([3-4j, 8j])
  array([0.6-0.8j, 0. +1.j ])
  ```
