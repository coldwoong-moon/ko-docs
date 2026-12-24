<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.remainder.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.remainder

**numpy.remainder(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  나눗셈의 나머지를 요소별로 반환합니다.

  [`floor_divide`](numpy.floor_divide.md#numpy.floor_divide "numpy.floor_divide") 함수와 상보적인 나머지를 계산합니다. Python의 나머지 연산자 `x1 % x2`와 동등하며 제수 *x2*와 부호가 같습니다. `np.remainder`와 동등한 MATLAB 함수는 `mod`입니다.

  경고

  다음과 혼동해서는 안 됩니다.

  - IEEE 나머지를 계산하는 Python의 [`math.remainder`](../../../python/library/math.md#math.remainder "(in Python v3.15)")와 C의 `remainder`. 이들은 `round(x1 / x2)`와 상보적입니다.
  - `int(x1 / x2)`와 상보적인 MATLAB `rem` 함수 또는 C의 `%` 연산자.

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
    **y : ndarray**
      몫 `floor_divide(x1, x2)`의 요소별 나머지입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`floor_divide`](numpy.floor_divide.md#numpy.floor_divide "numpy.floor_divide")**
    Python `//` 연산자와 동등합니다.

  **[`divmod`](numpy.divmod.md#numpy.divmod "numpy.divmod")**
    내림 나눗셈과 나머지를 동시에 구합니다.

  **[`fmod`](https://numpy.org/doc/2.5/reference/generated/numpy.fmod.html#numpy.fmod "(numpyref에서)")**
    MATLAB `rem` 함수와 동등합니다.

  **[`divide`](numpy.divide.md#numpy.divide "numpy.divide"), [`floor`](numpy.floor.md#numpy.floor "numpy.floor")**

  참고 사항

  *x2*가 0이고 *x1*과 *x2*가 모두 정수(의 배열)이면 0을 반환합니다. `mod`는 `remainder`의 별칭입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.remainder([4, 7], [2, 3])
  array([0, 1])
  >>> np.remainder(np.arange(7), 5)
  array([0, 1, 2, 3, 4, 0, 1])
  ```

  ndarray에서 `%` 연산자를 `np.remainder`의 축약 표현으로 사용할 수 있습니다.

  ```python
  >>> x1 = np.arange(7)
  >>> x1 % 5
  array([0, 1, 2, 3, 4, 0, 1])
  ```
