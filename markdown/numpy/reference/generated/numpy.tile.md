<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.tile.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.tile

**numpy.tile(*A*, *reps*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L1157-L1247)**
  A를 reps가 지정하는 횟수만큼 반복하여 배열을 구성합니다.

  *reps*의 길이가 `d`이면 결과의 차원은 `max(d, A.ndim)`입니다.

  `A.ndim < d`이면 앞에 새 축을 추가하여 *A*를 d차원으로 승격합니다. 따라서 형상이 (3,)인 배열은 2차원 복제에서는 (1, 3)으로, 3차원 복제에서는 형상 (1, 1, 3)으로 승격됩니다. 원하는 동작이 아니라면 이 함수를 호출하기 전에 *A*를 직접 d차원으로 승격하십시오.

  `A.ndim > d`이면 *reps*의 앞에 1을 추가하여 *A*.ndim으로 승격합니다. 따라서 형상이 (2, 3, 4, 5)인 *A*에 대해 (2, 2)인 *reps*는 (1, 1, 2, 2)로 취급합니다.

  참고: tile을 브로드캐스팅에 사용할 수도 있지만, numpy의 브로드캐스팅 연산과 함수를 사용할 것을 강력히 권장합니다.

  **매개변수:**
    **A : array_like**
      입력 배열입니다.

    **reps : array_like**
      각 축을 따라 *A*를 반복할 횟수입니다.

  **반환값:**
    **c : ndarray**
      타일처럼 반복하여 이어 붙인 출력 배열입니다.

  더 보기

  **[`repeat`](numpy.repeat.md#numpy.repeat "numpy.repeat")**
    배열의 요소를 반복합니다.

  **[`broadcast_to`](numpy.broadcast_to.md#numpy.broadcast_to "numpy.broadcast_to")**
    배열을 새 형상으로 브로드캐스트합니다

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([0, 1, 2])
  >>> np.tile(a, 2)
  array([0, 1, 2, 0, 1, 2])
  >>> np.tile(a, (2, 2))
  array([[0, 1, 2, 0, 1, 2],
         [0, 1, 2, 0, 1, 2]])
  >>> np.tile(a, (2, 1, 2))
  array([[[0, 1, 2, 0, 1, 2]],
         [[0, 1, 2, 0, 1, 2]]])
  ```

  ```python
  >>> b = np.array([[1, 2], [3, 4]])
  >>> np.tile(b, 2)
  array([[1, 2, 1, 2],
         [3, 4, 3, 4]])
  >>> np.tile(b, (2, 1))
  array([[1, 2],
         [3, 4],
         [1, 2],
         [3, 4]])
  ```

  ```python
  >>> c = np.array([1,2,3,4])
  >>> np.tile(c,(4,1))
  array([[1, 2, 3, 4],
         [1, 2, 3, 4],
         [1, 2, 3, 4],
         [1, 2, 3, 4]])
  ```
