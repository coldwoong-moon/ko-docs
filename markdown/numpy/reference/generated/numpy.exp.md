<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.exp.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.exp

**numpy.exp(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  입력 배열에 있는 모든 요소의 지수 함수 값을 계산합니다.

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
    **out : ndarray or scalar**
      출력 배열로, *x*의 요소별 지수 함수 값입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`expm1`](https://numpy.org/doc/2.5/reference/generated/numpy.expm1.html#numpy.expm1 "(numpyref에서)")**
    배열의 모든 요소에 대해 `exp(x) - 1`을 계산합니다.

  **[`exp2`](https://numpy.org/doc/2.5/reference/generated/numpy.exp2.html#numpy.exp2 "(numpyref에서)")**
    배열의 모든 요소에 대해 `2**x`를 계산합니다.

  참고 사항

  무리수 `e`는 오일러 수라고도 합니다. 근삿값은 2.718281이며 자연로그 `ln`의 밑입니다(즉 \(x = \ln y = \log_e y\)이면 \(e^x = y\)입니다. 실수 입력에 대해 `exp(x)`는 항상 양수입니다.

  복소수 인수 `x = a + ib`에 대해서는 \(e^x = e^a e^{ib}\)로 쓸 수 있습니다. 첫째 항 \(e^a\)는 이미 알고 있는 것입니다(위에서 설명한 실수 인수입니다). 둘째 항 \(e^{ib}\)는 \(\cos b + i \sin b\)로, 크기가 1이고 위상이 주기적인 함수입니다.

  참고 문헌

  [1]

  Wikipedia, “Exponential function”,
  <https://en.wikipedia.org/wiki/Exponential_function>

  [2]

  M. Abramovitz and I. A. Stegun, “Handbook of Mathematical Functions
  with Formulas, Graphs, and Mathematical Tables,” Dover, 1964, p. 69,
  <https://personal.math.ubc.ca/~cbm/aands/page_69.htm>

  예제

  복소평면에서 `exp(x)`의 크기와 위상을 그립니다.

  ```python
  >>> import numpy as np
  ```

  ```python
  >>> import matplotlib.pyplot as plt
  >>> import numpy as np
  ```

  ```python
  >>> x = np.linspace(-2*np.pi, 2*np.pi, 100)
  >>> xx = x + 1j * x[:, np.newaxis] # a + ib over complex plane
  >>> out = np.exp(xx)
  ```

  ```python
  >>> plt.subplot(121)
  >>> plt.imshow(np.abs(out),
  ...            extent=[-2*np.pi, 2*np.pi, -2*np.pi, 2*np.pi], cmap='gray')
  >>> plt.title('Magnitude of exp(x)')
  ```

  ```python
  >>> plt.subplot(122)
  >>> plt.imshow(np.angle(out),
  ...            extent=[-2*np.pi, 2*np.pi, -2*np.pi, 2*np.pi], cmap='hsv')
  >>> plt.title('Phase (angle) of exp(x)')
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-exp-1.png.webp](../../../../numpy/_images/numpy-exp-1.png.webp)
