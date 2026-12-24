<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.minimum.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.minimum

**numpy.minimum(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  배열 요소의 요소별 최솟값을 구합니다.

  두 배열을 비교하고 요소별 최솟값을 담은 새 배열을 반환합니다. 비교하는 요소 중 하나가 NaN이면 그 요소를 반환합니다. 두 요소가 모두 NaN이면 첫 번째를 반환합니다. 후자의 구분은 실수부나 허수부 중 적어도 하나가 NaN인 것으로 정의되는 복소수 NaN에서 중요합니다. 결과적으로 NaN이 전파됩니다.

  **매개변수:**
    **x1, x2 : array_like**
      비교할 요소를 담은 배열입니다. `x1.shape != x2.shape`이면 두 배열은 공통 형상(출력의 형상이 됩니다)으로 브로드캐스트할 수 있어야 합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray or scalar**
      *x1*과 *x2*의 요소별 최솟값입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`maximum`](numpy.maximum.md#numpy.maximum "numpy.maximum")**
    두 배열의 요소별 최댓값을 구하며, NaN을 전파합니다.

  **[`fmin`](https://numpy.org/doc/2.5/reference/generated/numpy.fmin.html#numpy.fmin "(numpyref에서)")**
    두 배열의 요소별 최솟값을 구하며, NaN을 무시합니다.

  **[`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)")**
    주어진 축을 따라 배열의 최솟값을 구하며, NaN을 전파합니다.

  **[`nanmin`](numpy.nanmin.md#numpy.nanmin "numpy.nanmin")**
    주어진 축을 따라 배열의 최솟값을 구하며, NaN을 무시합니다.

  **[`fmax`](https://numpy.org/doc/2.5/reference/generated/numpy.fmax.html#numpy.fmax "(numpyref에서)"), [`amax`](https://numpy.org/doc/2.5/reference/generated/numpy.amax.html#numpy.amax "(numpyref에서)"), [`nanmax`](numpy.nanmax.md#numpy.nanmax "numpy.nanmax")**

  참고 사항

  minimum은 x1과 x2가 모두 NaN이 아닐 때 `np.where(x1 <= x2, x1, x2)`와 동등하지만, 더 빠르고 올바르게 브로드캐스팅합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.minimum([2, 3, 4], [1, 5, 2])
  array([1, 3, 2])
  ```

  ```python
  >>> np.minimum(np.eye(2), [0.5, 2]) # broadcasting
  array([[ 0.5,  0. ],
         [ 0. ,  1. ]])
  ```

  ```python
  >>> np.minimum([np.nan, 0, np.nan],[0, np.nan, np.nan])
  array([nan, nan, nan])
  >>> np.minimum(-np.inf, 1)
  -inf
  ```
