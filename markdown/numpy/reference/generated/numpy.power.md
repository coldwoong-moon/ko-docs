<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.power.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.power

**numpy.power(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  첫 번째 배열의 요소를 두 번째 배열의 요소만큼 요소별로 거듭제곱합니다.

  *x1*의 각 밑을 *x2*에서 위치가 대응하는 지수로 거듭제곱합니다. *x1*과 *x2*는 같은 형상으로 브로드캐스트할 수 있어야 합니다.

  정수 타입을 음의 정수로 거듭제곱하면 `ValueError`가 발생합니다.

  음수 값을 정수가 아닌 값으로 거듭제곱하면 `nan`을 반환합니다. 복소수 결과를 얻으려면 입력을 복소수로 캐스팅하거나 `dtype`을 `complex`로 지정하세요(아래 예제 참고).

  **매개변수:**
    **x1 : array_like**
      밑입니다.

    **x2 : array_like**
      지수입니다. `x1.shape != x2.shape`이면 공통 형상으로 브로드캐스트할 수 있어야 하며, 그 형상이 출력의 형상이 됩니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      *x1*의 밑을 *x2*의 지수로 거듭제곱한 값입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`float_power`](https://numpy.org/doc/2.5/reference/generated/numpy.float_power.html#numpy.float_power "(numpyref에서)")**
    정수를 부동소수점으로 승격하는 거듭제곱 함수입니다.

  예제

  ```python
  >>> import numpy as np
  ```

  배열의 각 요소를 세제곱합니다.

  ```python
  >>> x1 = np.arange(6)
  >>> x1
  [0, 1, 2, 3, 4, 5]
  >>> np.power(x1, 3)
  array([  0,   1,   8,  27,  64, 125])
  ```

  밑을 서로 다른 지수로 거듭제곱합니다.

  ```python
  >>> x2 = [1.0, 2.0, 3.0, 3.0, 2.0, 1.0]
  >>> np.power(x1, x2)
  array([  0.,   1.,   8.,  27.,  16.,   5.])
  ```

  브로드캐스팅의 효과입니다.

  ```python
  >>> x2 = np.array([[1, 2, 3, 3, 2, 1], [1, 2, 3, 3, 2, 1]])
  >>> x2
  array([[1, 2, 3, 3, 2, 1],
         [1, 2, 3, 3, 2, 1]])
  >>> np.power(x1, x2)
  array([[ 0,  1,  8, 27, 16,  5],
         [ 0,  1,  8, 27, 16,  5]])
  ```

  ndarray에서 `**` 연산자를 `np.power`의 축약 표현으로 사용할 수 있습니다.

  ```python
  >>> x2 = np.array([1, 2, 3, 3, 2, 1])
  >>> x1 = np.arange(6)
  >>> x1 ** x2
  array([ 0,  1,  8, 27, 16,  5])
  ```

  음수 값을 정수가 아닌 값으로 거듭제곱하면 결과는 `nan`이 됩니다(그리고 경고가 발생합니다).

  ```python
  >>> x3 = np.array([-1.0, -4.0])
  >>> with np.errstate(invalid='ignore'):
  ...     p = np.power(x3, 1.5)
  ...
  >>> p
  array([nan, nan])
  ```

  복소수 결과를 얻으려면 인수 `dtype=np.complex128`을 지정하세요.

  ```python
  >>> np.power(x3, 1.5, dtype=np.complex128)
  array([-1.83697020e-16-1.j, -1.46957616e-15-8.j])
  ```
