<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.shares_memory.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.shares_memory

**numpy.shares_memory(*a*, *b*, */*, *max_work=-1*)**
  두 배열이 메모리를 공유하는지 판별합니다.

  경고

  *max_work*를 0이나 양의 정수로 설정하지 않으면 이 함수는 일부 입력에 대해 지수적으로 느려질 수 있습니다. 확실하지 않으면 [`numpy.may_share_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.may_share_memory.html#numpy.may_share_memory "(numpyref에서)")를 대신 사용하세요.

  **매개변수:**
    **a, b : ndarray**
      입력 배열입니다.

    **max_work : int, optional**
      겹침 문제를 푸는 데 들일 노력(고려할 후보 해의 최대 개수)입니다. 다음과 같은 특수한 값을 인식합니다.

      **max_work=-1 (default)**
        문제를 정확하게 풉니다. 이 경우 함수는 배열 사이에 공유하는 요소가 있을 때만 True를 반환합니다. 어떤 경우에는 정확한 해를 찾는 데 매우 오래 걸릴 수 있습니다.

      **max_work=0**
        a와 b의 메모리 경계만 검사합니다. `may_share_memory()`를 사용하는 것과 동등합니다.

  **반환값:**
    **out : bool**

  **발생하는 예외:**
    **numpy.exceptions.TooHardError**
      max_work를 초과한 경우.

  더 보기

  **[`may_share_memory`](https://numpy.org/doc/2.5/reference/generated/numpy.may_share_memory.html#numpy.may_share_memory "(numpyref에서)")**

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2, 3, 4])
  >>> np.shares_memory(x, np.array([5, 6, 7]))
  False
  >>> np.shares_memory(x[::2], x)
  True
  >>> np.shares_memory(x[::2], x[1::2])
  False
  ```

  두 배열이 메모리를 공유하는지 확인하는 문제는 NP-완전이며, 실행 시간이 차원 수에 따라 지수적으로 증가할 수 있습니다. 실행하는 데 매우 오래 걸리는 예를 만들 수 있으므로 일반적으로 *max_work*는 유한한 수로 설정해야 합니다.

  ```python
  >>> from numpy.lib.stride_tricks import as_strided
  >>> x = np.zeros([192163377], dtype=np.int8)
  >>> x1 = as_strided(
  ...     x, strides=(36674, 61119, 85569), shape=(1049, 1049, 1049))
  >>> x2 = as_strided(
  ...     x[64023025:], strides=(12223, 12224, 1), shape=(1049, 1049, 1))
  >>> np.shares_memory(x1, x2, max_work=1000)
  Traceback (most recent call last):
  ...
  numpy.exceptions.TooHardError: Exceeded max_work
  ```

  이 경우 *max_work*를 설정하지 않고 `np.shares_memory(x1, x2)`를 실행하면 약 1분이 걸립니다. 이보다 훨씬 더 오래 걸리는 문제도 찾을 수 있습니다.
