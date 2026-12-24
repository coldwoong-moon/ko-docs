<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.isfinite.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.isfinite

**numpy.isfinite(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  유한성(무한대가 아니고 NaN(Not a Number)도 아님)을 요소별로 검사합니다.

  결과는 불리언 배열로 반환됩니다.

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
    **y : ndarray, bool**
      `x`가 양의 무한대, 음의 무한대, NaN이 아닌 곳은 True이고, 그렇지 않으면 false입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`isinf`](numpy.isinf.md#numpy.isinf "numpy.isinf"), [`isneginf`](https://numpy.org/doc/2.5/reference/generated/numpy.isneginf.html#numpy.isneginf "(numpyref에서)"), [`isposinf`](https://numpy.org/doc/2.5/reference/generated/numpy.isposinf.html#numpy.isposinf "(numpyref에서)"), [`isnan`](numpy.isnan.md#numpy.isnan "numpy.isnan")**

  참고 사항

  NaN(Not a Number), 양의 무한대, 음의 무한대는 유한하지 않은 것으로 간주합니다.

  NumPy는 IEEE 이진 부동소수점 산술 표준(IEEE 754)을 사용합니다. 이는 NaN(Not a Number)이 무한대와 동등하지 않다는 뜻입니다. 또한 양의 무한대는 음의 무한대와 동등하지 않습니다. 그러나 무한대는 양의 무한대와 동등합니다. *x*가 스칼라 입력일 때 두 번째 인수도 제공하거나, 첫 번째 인수와 두 번째 인수의 형상이 다르면 오류가 발생합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.isfinite(1)
  True
  >>> np.isfinite(0)
  True
  >>> np.isfinite(np.nan)
  False
  >>> np.isfinite(np.inf)
  False
  >>> np.isfinite(-np.inf)
  False
  >>> np.isfinite([np.log(-1.),1.,np.log(0)])
  array([False,  True, False])
  ```

  ```python
  >>> x = np.array([-np.inf, 0., np.inf])
  >>> y = np.array([2, 2, 2])
  >>> np.isfinite(x, y)
  array([0, 1, 0])
  >>> y
  array([0, 1, 0])
  ```
