<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.square.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.square

**numpy.square(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  입력의 요소별 제곱을 반환합니다.

  **매개변수:**
    **x : array_like**
      입력 데이터입니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **out : ndarray or scalar**
      요소별 *x*x*이며, *x*와 형상 및 dtype이 같습니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`numpy.linalg.matrix_power`](numpy.linalg.matrix_power.md#numpy.linalg.matrix_power "numpy.linalg.matrix_power")**

  **[`sqrt`](numpy.sqrt.md#numpy.sqrt "numpy.sqrt")**

  **[`power`](numpy.power.md#numpy.power "numpy.power")**

  예제

  ```python
  >>> import numpy as np
  >>> np.square([-1j, 1])
  array([-1.-0.j,  1.+0.j])
  ```
