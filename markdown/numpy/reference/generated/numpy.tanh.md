<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.tanh.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.tanh

**numpy.tanh(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  쌍곡탄젠트를 요소별로 계산합니다.

  `np.sinh(x)/np.cosh(x)` 또는 `-1j * np.tan(1j*x)`와 동등합니다.

  **매개변수:**
    **x : array_like**
      입력 배열.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      대응하는 쌍곡탄젠트 값입니다. *x*가 스칼라이면 스칼라입니다.

  참고 사항

  *out*을 지정하면 함수가 결과를 *out*에 쓰고 *out*에 대한 참조를 반환합니다. (예제 참고)

  참고 문헌

  [1]

  M. Abramowitz and I. A. Stegun, Handbook of Mathematical Functions.
  New York, NY: Dover, 1972, pg. 83.
  <https://personal.math.ubc.ca/~cbm/aands/page_83.htm>

  [2]

  Wikipedia, “Hyperbolic function”,
  <https://en.wikipedia.org/wiki/Hyperbolic_function>

  예제

  ```python
  >>> import numpy as np
  >>> np.tanh((0, np.pi*1j, np.pi*1j/2))
  array([ 0. +0.00000000e+00j,  0. -1.22460635e-16j,  0. +1.63317787e+16j])
  ```

  ```python
  >>> # Example of providing the optional output parameter illustrating
  >>> # that what is returned is a reference to said parameter
  >>> out1 = np.array([0], dtype=np.float64)
  >>> out2 = np.tanh([0.1], out1)
  >>> out2 is out1
  True
  ```

  ```python
  >>> # Example of ValueError due to provision of shape mis-matched `out`
  >>> np.tanh(np.zeros((3,3)),np.zeros((2,2)))
  Traceback (most recent call last):
    File "<stdin>", line 1, in <module>
  ValueError: operands could not be broadcast together with shapes (3,3) (2,2)
  ```
