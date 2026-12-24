<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.stack.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.stack

**numpy.stack(*arrays*, *axis=0*, *out=None*, *, *dtype=None*, *casting='same_kind'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/shape_base.py#L378-L466)**
  배열의 시퀀스를 새 축을 따라 결합합니다.

  `axis` 매개변수는 결과의 차원에서 새 축의 인덱스를 지정합니다. 예를 들어 `axis=0`이면 첫 번째 차원이 되고, `axis=-1`이면 마지막 차원이 됩니다.

  **매개변수:**
    **arrays : ndarray의 시퀀스**
      각 배열은 형상이 같아야 합니다. 단일 ndarray array_like 입력은 배열의 시퀀스로 취급합니다. 즉, 0번째 축을 따라 있는 각 요소를 별개의 배열로 취급합니다.

    **axis : int, optional**
      결과 배열에서 입력 배열을 쌓을 축입니다.

    **out : ndarray, optional**
      제공하면 결과를 넣을 대상입니다. 형상은 out 인수를 지정하지 않았을 때 stack이 반환했을 형상과 일치하는 올바른 것이어야 합니다.

    **dtype : str or dtype**
      지정하면 대상 배열이 이 dtype을 갖습니다. *out*과 함께 지정할 수 없습니다.

      버전 1.24에 추가.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅을 허용할지 제어합니다. 기본값은 ‘same_kind’입니다.

      버전 1.24에 추가.

  **반환값:**
    **stacked : ndarray**
      쌓은 배열은 입력 배열보다 차원이 하나 더 많습니다.

  더 보기

  **[`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate")**
    배열의 시퀀스를 기존 축을 따라 결합합니다.

  **[`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)")**
    블록의 중첩 리스트에서 n차원 배열을 조립합니다.

  **[`split`](numpy.split.md#numpy.split "numpy.split")**
    배열을 같은 크기의 여러 하위 배열 리스트로 나눕니다.

  **[`unstack`](https://numpy.org/doc/2.5/reference/generated/numpy.unstack.html#numpy.unstack "(numpyref에서)")**
    배열을 축을 따라 부분 배열의 튜플로 분할합니다.

  예제

  ```python
  >>> import numpy as np
  >>> rng = np.random.default_rng()
  >>> arrays = [rng.normal(size=(3,4)) for _ in range(10)]
  >>> np.stack(arrays, axis=0).shape
  (10, 3, 4)
  ```

  ```python
  >>> np.stack(arrays, axis=1).shape
  (3, 10, 4)
  ```

  ```python
  >>> np.stack(arrays, axis=2).shape
  (3, 4, 10)
  ```

  ```python
  >>> a = np.array([1, 2, 3])
  >>> b = np.array([4, 5, 6])
  >>> np.stack((a, b))
  array([[1, 2, 3],
         [4, 5, 6]])
  ```

  ```python
  >>> np.stack((a, b), axis=-1)
  array([[1, 4],
         [2, 5],
         [3, 6]])
  ```
