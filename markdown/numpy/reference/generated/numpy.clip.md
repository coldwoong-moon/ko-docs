<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.clip.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.clip

**numpy.clip(*a*, *a_min=<no value>*, *a_max=<no value>*, *out=None*, *, *min=<no value>*, *max=<no value>*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2245-L2334)**
  배열의 값을 클리핑(제한)합니다.

  구간이 주어지면 구간 밖의 값은 구간의 경계 값으로 잘립니다. 예를 들어 구간 `[0, 1]`을 지정하면 0보다 작은 값은 0이 되고 1보다 큰 값은 1이 됩니다.

  `np.minimum(a_max, np.maximum(a, a_min))`과 동등하지만 더 빠릅니다.

  `a_min < a_max`인지는 검사하지 않습니다.

  **매개변수:**
    **a : array_like**
      자를 요소가 담긴 배열입니다.

    **a_min, a_max : array_like or None**
      최솟값과 최댓값입니다. `None`이면 해당 경계에서 자르기를 수행하지 않습니다. `a_min`과 `a_max`가 모두 `None`이면 반환되는 배열의 요소는 그대로 유지됩니다. 둘 다 `a`에 대해 브로드캐스트됩니다.

    **out : ndarray, optional**
      결과를 이 배열에 담습니다. 제자리에서 자르려면 입력 배열을 지정할 수 있습니다. *out*은 출력을 담을 수 있는 올바른 형상이어야 합니다. 형은 유지됩니다.

    **min, max : array_like or None**
      `a_min`과 `a_max` 인수를 대신하는 Array API 호환 인수입니다. `a_min`과 `a_max` 또는 `min`과 `max` 중 한 쌍만 동시에 전달할 수 있습니다. 기본값은 `None`입니다.

      버전 2.1.0에 추가.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **clipped_array : ndarray**
      *a*의 요소를 담되 *a_min*보다 작은 값은 *a_min*으로, *a_max*보다 큰 값은 *a_max*로 바꾼 배열입니다.

  더 보기

  **[출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)**

  참고 사항

  *a_min*이 *a_max*보다 크면 [`clip`](#numpy.clip "numpy.clip")은 두 번째 예제처럼 모든 값이 *a_max*와 같은 배열을 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(10)
  >>> a
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  >>> np.clip(a, 1, 8)
  array([1, 1, 2, 3, 4, 5, 6, 7, 8, 8])
  >>> np.clip(a, 8, 1)
  array([1, 1, 1, 1, 1, 1, 1, 1, 1, 1])
  >>> np.clip(a, 3, 6, out=a)
  array([3, 3, 3, 3, 4, 5, 6, 6, 6, 6])
  >>> a
  array([3, 3, 3, 3, 4, 5, 6, 6, 6, 6])
  >>> a = np.arange(10)
  >>> a
  array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
  >>> np.clip(a, [3, 4, 1, 1, 1, 4, 4, 4, 4, 4], 8)
  array([3, 4, 2, 3, 4, 5, 6, 7, 8, 8])
  ```
