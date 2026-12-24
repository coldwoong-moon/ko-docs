<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.arange.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.arange

**numpy.arange([*start*, ]*stop*, [*step*, ]*dtype=None*, *, *device=None*, *like=None*)**
  주어진 구간 안에서 간격이 균등한 값을 반환합니다.

  `arange`는 위치 인수의 개수를 다르게 하여 호출할 수 있습니다.

  - `arange(stop)`: 반열린 구간 `[0, stop)`(즉, *start*는 포함하고 *stop*은 제외하는 구간) 안에서 값을 생성합니다.
  - `arange(start, stop)`: 반열린 구간 `[start, stop)` 안에서 값을 생성합니다.
  - `arange(start, stop, step)` 반열린 구간 `[start, stop)` 안에서 `step`으로 지정한 간격으로 값을 생성합니다.

  정수 인수의 경우 이 함수는 Python 내장 [`range`](../../../python/builtins/stdtypes.md#range "(in Python v3.15)")와 대체로 동등하지만, `range` 인스턴스가 아니라 ndarray를 반환합니다.

  0.1처럼 정수가 아닌 간격을 사용할 때는 [`numpy.linspace`](numpy.linspace.md#numpy.linspace "numpy.linspace")를 사용하는 편이 나은 경우가 많습니다.

  자세한 내용은 아래의 경고 절을 참고하세요.

  **매개변수:**
    **start : 정수 또는 실수, optional**
      구간의 시작입니다. 구간에는 이 값이 포함됩니다. 기본 시작 값은 0입니다.

    **stop : 정수 또는 실수**
      구간의 끝입니다. 구간에는 이 값이 포함되지 않습니다. 다만 *step*이 정수가 아니고 부동소수점 반올림이 *out*의 길이에 영향을 주는 일부 경우는 예외입니다.

    **step : 정수 또는 실수, optional**
      값 사이의 간격입니다. 임의의 출력 *out*에 대해 인접한 두 값의 거리, 즉 `out[i+1] - out[i]`입니다. 기본 간격은 1입니다. *step*을 위치 인수로 지정하면 *start*도 지정해야 합니다.

    **dtype : dtype, 선택 사항**
      출력 배열의 형입니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")을 지정하지 않으면 다른 입력 인수에서 데이터 타입을 추론합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 `None`입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **arange : ndarray**
      균일한 간격의 값으로 이루어진 배열입니다.

      부동소수점 인수의 경우 결과의 길이는 `ceil((stop - start)/step)`입니다. 부동소수점 오버플로 때문에 이 규칙에 따라 *out*의 마지막 요소가 *stop*보다 커질 수 있습니다.

  경고

  출력의 길이가 수치적으로 안정적이지 않을 수 있습니다.

  또 다른 안정성 문제는 [`numpy.arange`](#numpy.arange "numpy.arange")의 내부 구현에서 비롯됩니다. 배열을 채우는 데 사용하는 실제 간격 값은 *step*이 아니라 `dtype(start + step) - dtype(start)`입니다. 이때 캐스팅 때문에, 또는 *start*가 *step*보다 훨씬 클 때 부동소수점을 사용하기 때문에 정밀도 손실이 발생할 수 있습니다. 이는 예상치 못한 동작으로 이어질 수 있습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> np.arange(0, 5, 0.5, dtype=np.int_)
  array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  >>> np.arange(-3, 3, 0.5, dtype=np.int_)
  array([-3, -2, -1,  0,  1,  2,  3,  4,  5,  6,  7,  8])
  ```

  이런 경우에는 [`numpy.linspace`](numpy.linspace.md#numpy.linspace "numpy.linspace")를 사용하는 것이 좋습니다.

  내장 [`range`](../../../python/builtins/stdtypes.md#range "(in Python v3.15)")는 [크기에 제한이 없는 Python 내장 정수](https://docs.python.org/3.15/c-api/long.html "(in Python v3.15)")를 생성하지만, [`numpy.arange`](#numpy.arange "numpy.arange")는 [`numpy.int32`](../arrays.scalars.md#numpy.int32 "numpy.int32") 또는 [`numpy.int64`](../arrays.scalars.md#numpy.int64 "numpy.int64") 숫자를 생성합니다. 이 때문에 큰 정수 값에서는 결과가 잘못될 수 있습니다.

  ```python
  >>> power = 40
  >>> modulo = 10000
  >>> x1 = [(n ** power) % modulo for n in range(8)]
  >>> x2 = [(n ** power) % modulo for n in np.arange(8)]
  >>> print(x1)
  [0, 1, 7776, 8801, 6176, 625, 6576, 4001]  # correct
  >>> print(x2)
  [0, 1, 7776, 7185, 0, 5969, 4816, 3361]  # incorrect
  ```

  더 보기

  **[`numpy.linspace`](numpy.linspace.md#numpy.linspace "numpy.linspace")**
    끝점을 주의 깊게 처리하는 균일한 간격의 숫자입니다.

  **[`numpy.ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)")**
    N차원에서 균일한 간격의 숫자로 이루어진 배열입니다.

  **[`numpy.mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)")**
    N차원에서 균일한 간격의 숫자로 이루어진 격자 모양 배열입니다.

  **[일정한 간격의 값으로 배열을 만드는 방법](../../user/how-to-partition.md#how-to-partition)**

  예제

  ```python
  >>> import numpy as np
  >>> np.arange(3)
  array([0, 1, 2])
  >>> np.arange(3.0)
  array([ 0.,  1.,  2.])
  >>> np.arange(3,7)
  array([3, 4, 5, 6])
  >>> np.arange(3,7,2)
  array([3, 5])
  ```
