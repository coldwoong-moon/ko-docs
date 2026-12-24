<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.concatenate.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.concatenate

**numpy.concatenate(*arrays*, */*, *axis=0*, *out=None*, *, *dtype=None*, *casting='same_kind'*)**
  배열의 시퀀스를 기존 축을 따라 결합합니다.

  버전 2.0에 추가: `numpy.concatenate`의 축약 표기로 `numpy.concat`이 추가되었습니다.

  **매개변수:**
    **a1, a2, … : sequence of array_like**
      배열은 *axis*에 해당하는 차원(기본적으로 첫 번째)을 제외하고 형상이 같아야 합니다.

    **axis : int, optional**
      배열을 이어 붙일 축입니다. axis가 None이면 배열을 사용하기 전에 평탄화합니다. 기본값은 0입니다.

    **out : ndarray, optional**
      지정하면 결과를 담을 대상입니다. 형상은 out 인수를 지정하지 않았을 때 concatenate가 반환했을 형상과 일치해야 합니다.

    **dtype : str or dtype**
      지정하면 대상 배열이 이 dtype을 갖습니다. *out*과 함께 지정할 수 없습니다.

      버전 1.20.0에 추가.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅이 일어날 수 있는지 제어합니다. 기본값은 ‘same_kind’입니다. 옵션에 대한 설명은 [casting](../../glossary.md#term-casting)을 참고하세요.

      버전 1.20.0에 추가.

  **반환값:**
    **res : ndarray**
      이어 붙인 배열입니다.

  더 보기

  **[`ma.concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.ma.concatenate.html#numpy.ma.concatenate "(numpyref에서)")**
    입력 마스크를 보존하는 이어 붙이기 함수입니다.

  **[`array_split`](numpy.array_split.md#numpy.array_split "numpy.array_split")**
    배열을 크기가 같거나 거의 같은 여러 부분 배열로 분할합니다.

  **[`split`](numpy.split.md#numpy.split "numpy.split")**
    배열을 같은 크기의 여러 하위 배열 리스트로 나눕니다.

  **[`hsplit`](numpy.hsplit.md#numpy.hsplit "numpy.hsplit")**
    배열을 수평으로(열 방향) 여러 부분 배열로 분할합니다.

  **[`vsplit`](numpy.vsplit.md#numpy.vsplit "numpy.vsplit")**
    배열을 수직으로(행 단위로) 여러 하위 배열로 나눕니다.

  **[`dsplit`](https://numpy.org/doc/2.5/reference/generated/numpy.dsplit.html#numpy.dsplit "(numpyref에서)")**
    배열을 세 번째 축(깊이)을 따라 여러 하위 배열로 분할합니다.

  **[`stack`](numpy.stack.md#numpy.stack "numpy.stack")**
    배열의 시퀀스를 새 축을 따라 쌓습니다.

  **[`block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)")**
    블록으로 배열을 조립합니다.

  **[`hstack`](numpy.hstack.md#numpy.hstack "numpy.hstack")**
    배열을 순서대로 수평으로(열 방향으로) 쌓습니다.

  **[`vstack`](numpy.vstack.md#numpy.vstack "numpy.vstack")**
    배열을 순서대로 수직으로(행 방향으로) 쌓습니다.

  **[`dstack`](https://numpy.org/doc/2.5/reference/generated/numpy.dstack.html#numpy.dstack "(numpyref에서)")**
    배열을 깊이 방향으로(세 번째 차원을 따라) 차례로 쌓습니다.

  **[`column_stack`](https://numpy.org/doc/2.5/reference/generated/numpy.column_stack.html#numpy.column_stack "(numpyref에서)")**
    1차원 배열을 열로 삼아 2차원 배열로 쌓습니다.

  참고 사항

  이어 붙일 배열 중 하나 이상이 MaskedArray이면 이 함수는 ndarray 대신 MaskedArray 객체를 반환하지만, 입력 마스크는 보존되지 *않습니다*. 입력으로 MaskedArray가 예상되는 경우에는 대신 마스크된 배열 모듈의 ma.concatenate 함수를 사용하세요.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[1, 2], [3, 4]])
  >>> b = np.array([[5, 6]])
  >>> np.concatenate((a, b), axis=0)
  array([[1, 2],
         [3, 4],
         [5, 6]])
  >>> np.concatenate((a, b.T), axis=1)
  array([[1, 2, 5],
         [3, 4, 6]])
  >>> np.concatenate((a, b), axis=None)
  array([1, 2, 3, 4, 5, 6])
  ```

  이 함수는 MaskedArray 입력의 마스킹을 보존하지 않습니다.

  ```python
  >>> a = np.ma.arange(3)
  >>> a[1] = np.ma.masked
  >>> b = np.arange(2, 5)
  >>> a
  masked_array(data=[0, --, 2],
               mask=[False,  True, False],
         fill_value=999999)
  >>> b
  array([2, 3, 4])
  >>> np.concatenate([a, b])
  masked_array(data=[0, 1, 2, 2, 3, 4],
               mask=False,
         fill_value=999999)
  >>> np.ma.concatenate([a, b])
  masked_array(data=[0, --, 2, 2, 3, 4],
               mask=[False,  True, False, False, False, False],
         fill_value=999999)
  ```
