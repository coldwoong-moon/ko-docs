<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.argmin.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.argmin

**numpy.argmin(*a*, *axis=None*, *out=None*, *, *keepdims=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1359-L1452)**
  축을 따라 최솟값의 인덱스를 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열.

    **axis : int, optional**
      기본적으로 인덱스는 평탄화된 배열에 대한 것이며, 축을 지정하면 그 축을 따른 인덱스입니다.

    **out : array, optional**
      지정하면 결과를 이 배열에 넣습니다. 형상과 dtype이 적절해야 합니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 배열에 대해 올바르게 브로드캐스트됩니다.

      버전 1.22.0에 추가.

  **반환값:**
    **index_array : ndarray of ints**
      배열에 대한 인덱스의 배열입니다. *a.shape*에서 *axis* 차원을 제거한 형상입니다. *keepdims*를 True로 설정하면 *axis*의 크기는 1이 되고 결과 배열의 형상은 *a.shape*와 같습니다.

  더 보기

  **[`ndarray.argmin`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.argmin.html#numpy.ndarray.argmin "(numpyref에서)"), [`argmax`](numpy.argmax.md#numpy.argmax "numpy.argmax")**

  **[`amin`](https://numpy.org/doc/2.5/reference/generated/numpy.amin.html#numpy.amin "(numpyref에서)")**
    주어진 축을 따른 최솟값입니다.

  **[`unravel_index`](numpy.unravel_index.md#numpy.unravel_index "numpy.unravel_index")**
    평탄한 인덱스를 인덱스 튜플로 변환합니다.

  **[`take_along_axis`](numpy.take_along_axis.md#numpy.take_along_axis "numpy.take_along_axis")**
    argmin에서 얻은 `np.expand_dims(index_array, axis)`를 배열에 적용하여 min을 호출한 것과 같은 결과를 얻습니다.

  참고 사항

  최솟값이 여러 번 나오면 처음 나온 위치에 해당하는 인덱스를 반환합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.arange(6).reshape(2,3) + 10
  >>> a
  array([[10, 11, 12],
         [13, 14, 15]])
  >>> np.argmin(a)
  0
  >>> np.argmin(a, axis=0)
  array([0, 0, 0])
  >>> np.argmin(a, axis=1)
  array([0, 0])
  ```

  N차원 배열에서 최소 요소의 인덱스:

  ```python
  >>> a.flat[np.argmin(a)]
  10
  >>> ind = np.unravel_index(np.argmin(a, axis=None), a.shape)
  >>> ind
  (0, 0)
  >>> a[ind]
  10
  ```

  ```python
  >>> b = np.arange(6) + 10
  >>> b[4] = 10
  >>> b
  array([10, 11, 12, 13, 10, 15])
  >>> np.argmin(b)  # Only the first occurrence is returned.
  0
  ```

  ```python
  >>> x = np.array([[4,2,3], [1,0,3]])
  >>> index_array = np.argmin(x, axis=-1)
  >>> # Same as np.amin(x, axis=-1, keepdims=True)
  >>> np.take_along_axis(x, np.expand_dims(index_array, axis=-1), axis=-1)
  array([[2],
         [0]])
  >>> # Same as np.amax(x, axis=-1)
  >>> np.take_along_axis(x, np.expand_dims(index_array, axis=-1),
  ...     axis=-1).squeeze(axis=-1)
  array([2, 0])
  ```

  *keepdims*를 *True*로 설정하는 경우,

  ```python
  >>> x = np.arange(24).reshape((2, 3, 4))
  >>> res = np.argmin(x, axis=1, keepdims=True)
  >>> res.shape
  (2, 1, 4)
  ```
