<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.hstack.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.hstack

**numpy.hstack(*tup*, *, *dtype=None*, *casting='same_kind'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/shape_base.py#L293-L365)**
  배열을 순서대로 수평으로(열 방향으로) 쌓습니다.

  이는 두 번째 축을 따라 이어 붙이는 것과 동등하며, 1차원 배열만 예외로 첫 번째 축을 따라 이어 붙입니다. [`hsplit`](numpy.hsplit.md#numpy.hsplit "numpy.hsplit")으로 나눈 배열을 다시 만듭니다.

  이 함수는 차원이 3개 이하인 배열에 가장 적합합니다. 예를 들어 높이(첫 번째 축), 너비(두 번째 축), r/g/b 채널(세 번째 축)을 가진 픽셀 데이터가 있습니다. [`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate"), [`stack`](numpy.stack.md#numpy.stack "numpy.stack"), [`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)") 함수는 더 일반적인 쌓기 및 이어 붙이기 연산을 제공합니다.

  **매개변수:**
    **tup : ndarray의 시퀀스**
      배열들은 두 번째 축을 제외한 모든 축에서 같은 형상을 가져야 하며, 1차원 배열만 예외로 길이가 서로 달라도 됩니다. array_like 입력이 하나인 경우 배열의 시퀀스로 취급됩니다. 즉 0번째 축을 따른 각 요소가 별개의 배열로 취급됩니다.

    **dtype : str or dtype**
      지정하면 대상 배열이 이 dtype을 갖습니다. *out*과 함께 지정할 수 없습니다.

      버전 1.24에 추가.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅을 허용할지 제어합니다. 기본값은 ‘same_kind’입니다.

      버전 1.24에 추가.

  **반환값:**
    **stacked : ndarray**
      주어진 배열들을 쌓아 만든 배열입니다.

  더 보기

  **[`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate")**
    배열의 시퀀스를 기존 축을 따라 결합합니다.

  **[`stack`](numpy.stack.md#numpy.stack "numpy.stack")**
    배열의 시퀀스를 새 축을 따라 결합합니다.

  **[`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)")**
    블록의 중첩 리스트에서 n차원 배열을 조립합니다.

  **[`vstack`](numpy.vstack.md#numpy.vstack "numpy.vstack")**
    배열을 순서대로 수직으로(행 방향으로) 쌓습니다.

  **[`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)")**
    배열을 순서대로 깊이 방향으로(세 번째 축을 따라) 쌓습니다.

  **[`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)")**
    1차원 배열을 열로 삼아 2차원 배열로 쌓습니다.

  **[`hsplit`](numpy.hsplit.md#numpy.hsplit "numpy.hsplit")**
    배열을 수평으로(열 방향으로) 여러 하위 배열로 분할합니다.

  **[`unstack`](https://numpy.org/doc/2.5/reference/generated/numpy.unstack.html#numpy.unstack "(numpyref에서)")**
    배열을 축을 따라 부분 배열의 튜플로 분할합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array((1,2,3))
  >>> b = np.array((4,5,6))
  >>> np.hstack((a,b))
  array([1, 2, 3, 4, 5, 6])
  >>> a = np.array([[1],[2],[3]])
  >>> b = np.array([[4],[5],[6]])
  >>> np.hstack((a,b))
  array([[1, 4],
         [2, 5],
         [3, 6]])
  ```
