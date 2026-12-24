<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.take.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.take

**numpy.take(*a*, *indices*, *axis=None*, *out=None*, *mode='raise'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L106-L200)**
  축을 따라 배열에서 요소를 가져옵니다.

  axis가 None이 아니면 이 함수는 “팬시” 인덱싱(배열을 사용하여 배열을 인덱싱하는 것)과 같은 일을 합니다. 다만 주어진 축을 따라 요소가 필요하다면 이 함수가 더 사용하기 쉬울 수 있습니다. `np.take(arr, indices, axis=3)`과 같은 호출은 `arr[:,:,:,indices,...]`와 동등합니다.

  팬시 인덱싱 없이 설명하면, 이는 `ii`, `jj`, `kk`를 각각 인덱스의 튜플로 설정하는 다음과 같은 [`ndindex`](https://numpy.org/doc/2.5/reference/generated/numpy.ndindex.html#numpy.ndindex "(numpyref에서)") 사용과 동등합니다:

  ```python
  Ni, Nk = a.shape[:axis], a.shape[axis+1:]
  Nj = indices.shape
  for ii in ndindex(Ni):
      for jj in ndindex(Nj):
          for kk in ndindex(Nk):
              out[ii + jj + kk] = a[ii + (indices[jj],) + kk]
  ```

  **매개변수:**
    **a : array_like (Ni…, M, Nk…)**
      원본 배열입니다.

    **indices : array_like (Nj…)**
      추출할 값의 인덱스입니다. 인덱스로 스칼라도 허용합니다.

    **axis : int, optional**
      값을 선택할 축입니다. 기본적으로 평탄화한 입력 배열을 사용합니다.

    **out : ndarray, optional (Ni…, Nj…, Nk…)**
      제공하면 결과를 이 배열에 넣습니다. 형상과 dtype이 적절해야 합니다. *mode=’raise’*이면 *out*은 항상 버퍼링된다는 점에 유의하십시오. 성능을 높이려면 다른 모드를 사용하십시오.

    **mode : {‘raise’, ‘wrap’, ‘clip’}, optional**
      범위를 벗어난 인덱스를 어떻게 처리할지 지정합니다.

      - ‘raise’: 오류를 발생시킵니다(기본값)
      - ‘wrap’: 순환시킵니다
      - ‘clip’: 범위에 맞게 자릅니다

      ‘clip’ 모드는 너무 큰 인덱스를 모두 해당 축의 마지막 요소를 가리키는 인덱스로 바꾼다는 뜻입니다. 이 모드에서는 음수를 사용한 인덱싱이 비활성화된다는 점에 유의하십시오.

  **반환값:**
    **out : ndarray (Ni…, Nj…, Nk…)**
      반환되는 배열은 *a*와 타입이 같습니다.

  더 보기

  **[`compress`](https://numpy.org/doc/2.5/reference/generated/numpy.compress.html#numpy.compress "(numpyref에서)")**
    불리언 마스크를 사용하여 요소를 가져옵니다

  **[`ndarray.take`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.take.html#numpy.ndarray.take "(numpyref에서)")**
    동등한 메서드

  **[`take_along_axis`](numpy.take_along_axis.md#numpy.take_along_axis "numpy.take_along_axis")**
    배열과 인덱스 배열을 대응시켜 요소를 가져옵니다

  참고 사항

  위 설명에서 안쪽 반복문을 없애고 [`s_`](https://numpy.org/doc/2.5/reference/generated/numpy.s_.html#numpy.s_ "(numpyref에서)")로 단순한 슬라이스 객체를 만들면, [`take`](#numpy.take "numpy.take")는 각 1차원 슬라이스에 팬시 인덱싱을 적용하는 것으로 표현할 수 있습니다:

  ```python
  Ni, Nk = a.shape[:axis], a.shape[axis+1:]
  for ii in ndindex(Ni):
      for kk in ndindex(Nk):
          out[ii + s_[...,] + kk] = a[ii + s_[:,] + kk][indices]
  ```

  이런 이유로 다음과 같은 [`apply_along_axis`](numpy.apply_along_axis.md#numpy.apply_along_axis "numpy.apply_along_axis") 사용과 동등합니다(그러나 더 빠릅니다):

  ```python
  out = np.apply_along_axis(lambda a_1d: a_1d[indices], axis, a)
  ```

  예제

  ```python
  >>> import numpy as np
  >>> a = [4, 3, 5, 7, 6, 8]
  >>> indices = [0, 1, 4]
  >>> np.take(a, indices)
  array([4, 3, 6])
  ```

  이 예제에서 *a*가 ndarray이면 “팬시” 인덱싱을 사용할 수 있습니다.

  ```python
  >>> a = np.array(a)
  >>> a[indices]
  array([4, 3, 6])
  ```

  [`indices`](numpy.indices.md#numpy.indices "numpy.indices")가 1차원이 아니면 출력도 같은 차원을 갖습니다.

  ```python
  >>> np.take(a, [[0, 1], [2, 3]])
  array([[4, 3],
         [5, 7]])
  ```
