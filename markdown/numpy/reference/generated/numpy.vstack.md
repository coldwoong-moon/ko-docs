<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.vstack.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.vstack

**numpy.vstack(*tup*, *, *dtype=None*, *casting='same_kind'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/shape_base.py#L218-L290)**
  배열을 순서대로 수직으로(행 방향으로) 쌓습니다.

  이는 형상이 *(N,)*인 1차원 배열을 *(1,N)*으로 형상 변경한 뒤 첫 번째 축을 따라 이어 붙이는 것과 동등합니다. [`vsplit`](numpy.vsplit.md#numpy.vsplit "numpy.vsplit")으로 나눈 배열을 다시 합칩니다.

  이 함수는 차원이 3개 이하인 배열에 가장 적합합니다. 예를 들어 높이(첫 번째 축), 너비(두 번째 축), r/g/b 채널(세 번째 축)을 가진 픽셀 데이터가 있습니다. [`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate"), [`stack`](numpy.stack.md#numpy.stack "numpy.stack"), [`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)") 함수는 더 일반적인 쌓기 및 이어 붙이기 연산을 제공합니다.

  **매개변수:**
    **tup : ndarray의 시퀀스**
      배열은 첫 번째 축을 제외한 모든 축에서 형상이 같아야 합니다. 1차원 배열은 길이가 같아야 합니다. 단일 array_like 입력은 배열의 시퀀스로 취급합니다. 즉, 0번째 축을 따라 있는 각 요소를 별개의 배열로 취급합니다.

    **dtype : str or dtype**
      지정하면 대상 배열이 이 dtype을 갖습니다. *out*과 함께 지정할 수 없습니다.

      버전 1.24에 추가.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅을 허용할지 제어합니다. 기본값은 ‘same_kind’입니다.

      버전 1.24에 추가.

  **반환값:**
    **stacked : ndarray**
      주어진 배열을 쌓아 만든 배열이며, 최소 2차원입니다.

  더 보기

  **[`concatenate`](numpy.concatenate.md#numpy.concatenate "numpy.concatenate")**
    배열의 시퀀스를 기존 축을 따라 결합합니다.

  **[`stack`](numpy.stack.md#numpy.stack "numpy.stack")**
    배열의 시퀀스를 새 축을 따라 결합합니다.

  **[`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)")**
    블록의 중첩 리스트에서 n차원 배열을 조립합니다.

  **[`hstack`](numpy.hstack.md#numpy.hstack "numpy.hstack")**
    배열을 순서대로 수평으로(열 방향으로) 쌓습니다.

  **[`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)")**
    배열을 순서대로 깊이 방향으로(세 번째 축을 따라) 쌓습니다.

  **[`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)")**
    1차원 배열을 열로 삼아 2차원 배열로 쌓습니다.

  **[`vsplit`](numpy.vsplit.md#numpy.vsplit "numpy.vsplit")**
    배열을 수직으로(행 방향으로) 여러 하위 배열로 분할합니다.

  **[`unstack`](https://numpy.org/doc/2.5/reference/generated/numpy.unstack.html#numpy.unstack "(numpyref에서)")**
    배열을 축을 따라 부분 배열의 튜플로 분할합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([1, 2, 3])
  >>> b = np.array([4, 5, 6])
  >>> np.vstack((a,b))
  array([[1, 2, 3],
         [4, 5, 6]])
  ```

  ```python
  >>> a = np.array([[1], [2], [3]])
  >>> b = np.array([[4], [5], [6]])
  >>> np.vstack((a,b))
  array([[1],
         [2],
         [3],
         [4],
         [5],
         [6]])
  ```
