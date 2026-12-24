<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.absolute.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.absolute

**numpy.absolute(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  절댓값을 요소별로 계산합니다.

  `np.abs`는 이 함수의 축약 표기입니다.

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
    **absolute : ndarray**
      *x*의 각 요소의 절댓값을 담은 ndarray입니다. 복소수 입력 `a + ib`의 절댓값은 \(\sqrt{ a^2 + b^2 }\)입니다. *x*가 스칼라이면 스칼라입니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([-1.2, 1.2])
  >>> np.absolute(x)
  array([ 1.2,  1.2])
  >>> np.absolute(1.2 + 1j)
  1.5620499351813308
  ```

  `[-10, 10]` 구간에서 함수를 그립니다.

  ```python
  >>> import matplotlib.pyplot as plt
  ```

  ```python
  >>> x = np.linspace(start=-10, stop=10, num=101)
  >>> plt.plot(x, np.absolute(x))
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-absolute-1_00_00.png.webp](../../../../numpy/_images/numpy-absolute-1_00_00.png.webp)

  복소평면에서 함수를 그립니다.

  ```python
  >>> xx = x + 1j * x[:, np.newaxis]
  >>> plt.imshow(np.abs(xx), extent=[-10, 10, -10, 10], cmap='gray')
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-absolute-1_01_00.png.webp](../../../../numpy/_images/numpy-absolute-1_01_00.png.webp)

  ndarray에서는 [`abs`](../../../python/builtins/functions.md#abs "(in Python v3.15)") 함수를 `np.absolute`의 축약 표기로 사용할 수 있습니다.

  ```python
  >>> x = np.array([-1.2, 1.2])
  >>> abs(x)
  array([1.2, 1.2])
  ```
