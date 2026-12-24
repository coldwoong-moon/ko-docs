<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.floor_divide.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.floor_divide

**numpy.floor_divide(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  입력을 나눈 값보다 작거나 같은 가장 큰 정수를 반환합니다. Python의 `//` 연산자와 동등하며, Python의 `%` ([`remainder`](numpy.remainder.md#numpy.remainder "numpy.remainder")) 함수와 짝을 이루어 반올림 오차 범위 안에서 `a = a % b + b * (a // b)`가 성립합니다.

  **매개변수:**
    **x1 : array_like**
      Numerator.

    **x2 : array_like**
      분모입니다. `x1.shape != x2.shape`이면 공통 형상으로 브로드캐스트할 수 있어야 합니다(이 공통 형상이 출력의 형상이 됩니다).

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      y = floor(*x1*/*x2*) *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`remainder`](numpy.remainder.md#numpy.remainder "numpy.remainder")**
    floor_divide와 상보적인 나머지입니다.

  **[`divmod`](numpy.divmod.md#numpy.divmod "numpy.divmod")**
    내림 나눗셈과 나머지를 동시에 구합니다.

  **[`divide`](numpy.divide.md#numpy.divide "numpy.divide")**
    표준 나눗셈입니다.

  **[`floor`](numpy.floor.md#numpy.floor "numpy.floor")**
    수를 음의 무한대 방향으로 가장 가까운 정수로 반올림합니다.

  **[`ceil`](numpy.ceil.md#numpy.ceil "numpy.ceil")**
    수를 무한대 방향으로 가장 가까운 정수로 반올림합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.floor_divide(7,3)
  2
  >>> np.floor_divide([1., 2., 3., 4.], 2.5)
  array([ 0.,  0.,  1.,  1.])
  ```

  ndarray에서 `//` 연산자를 `np.floor_divide`의 축약형으로 사용할 수 있습니다.

  ```python
  >>> x1 = np.array([1., 2., 3., 4.])
  >>> x1 // 2.5
  array([0., 0., 1., 1.])
  ```
