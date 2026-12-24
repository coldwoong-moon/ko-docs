<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.isinf.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.isinf

**numpy.isinf(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  양의 무한대 또는 음의 무한대인지 요소별로 검사합니다.

  *x*와 형상이 같은 불리언 배열을 반환하며, `x == +/-inf`인 곳은 True, 그렇지 않으면 False입니다.

  **매개변수:**
    **x : array_like**
      입력 값입니다

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : bool (scalar) or boolean ndarray**
      `x`가 양의 무한대 또는 음의 무한대인 곳은 True이고, 그렇지 않으면 false입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`isneginf`](https://numpy.org/doc/2.5/reference/generated/numpy.isneginf.html#numpy.isneginf "(numpyref에서)"), [`isposinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isposinf.html#numpy.isposinf "(numpyref에서)"), [`isnan`](numpy.isnan.md#numpy.isnan "numpy.isnan"), [`isfinite`](numpy.isfinite.md#numpy.isfinite "numpy.isfinite")**

  참고 사항

  NumPy는 IEEE 이진 부동소수점 산술 표준(IEEE 754)을 사용합니다.

  첫 번째 인수가 스칼라일 때 두 번째 인수를 제공하거나, 첫 번째 인수와 두 번째 인수의 형상이 다르면 오류가 발생합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.isinf(np.inf)
  True
  >>> np.isinf(np.nan)
  False
  >>> np.isinf(-np.inf)
  True
  >>> np.isinf([np.inf, -np.inf, 1.0, np.nan])
  array([ True,  True, False, False])
  ```

  ```python
  >>> x = np.array([-np.inf, 0., np.inf])
  >>> y = np.array([2, 2, 2])
  >>> np.isinf(x, y)
  array([1, 0, 1])
  >>> y
  array([1, 0, 1])
  ```
