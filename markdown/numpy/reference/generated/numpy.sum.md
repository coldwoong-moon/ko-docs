<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.sum.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.sum

**numpy.sum(*a*, *axis=None*, *dtype=None*, *out=None*, *keepdims=<no value>*, *initial=<no value>*, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2342-L2466)**
  주어진 축에 대한 배열 요소의 합입니다.

  **매개변수:**
    **a : array_like**
      합산할 요소입니다.

    **axis : None or int or tuple of ints, optional**
      합을 수행할 축입니다. 기본값인 axis=None은 입력 배열의 모든 요소를 합산합니다. axis가 음수이면 마지막 축부터 첫 번째 축 방향으로 셉니다. axis가 정수의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 튜플에 지정한 모든 축에 대해 합을 수행합니다.

    **dtype : dtype, 선택 사항**
      반환되는 배열의 타입이자 요소를 합산하는 누산기의 타입입니다. 기본적으로 *a*의 dtype을 사용하지만, *a*가 기본 플랫폼 정수보다 정밀도가 낮은 정수 dtype이면 예외입니다. 이 경우 *a*가 부호 있는 타입이면 플랫폼 정수를 사용하고, *a*가 부호 없는 타입이면 플랫폼 정수와 정밀도가 같은 부호 없는 정수를 사용합니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하지만, 출력값의 타입은 필요하면 캐스팅됩니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`sum`](#numpy.sum "numpy.sum") 메서드로 전달되지 않지만, 기본값이 아닌 값은 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **initial : scalar, optional**
      합의 시작값입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

    **where : array_like of bool, optional**
      합에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

  **반환값:**
    **sum_along_axis : ndarray**
      *a*의 형상에서 지정한 축을 제거한 형상의 배열입니다. *a*가 0차원 배열이거나 *axis*가 None이면 스칼라를 반환합니다. 출력 배열을 지정하면 *out*에 대한 참조를 반환합니다.

  더 보기

  **[`ndarray.sum`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.sum.html#numpy.ndarray.sum "(numpyref에서)")**
    동등한 메서드입니다.

  **[`add`](numpy.add.md#numpy.add "numpy.add")**
    동등한 `numpy.add.reduce` 함수입니다.

  **[`cumsum`](numpy.cumsum.md#numpy.cumsum "numpy.cumsum")**
    배열 요소의 누적 합입니다.

  **[`trapezoid`](numpy.trapezoid.md#numpy.trapezoid "numpy.trapezoid")**
    합성 사다리꼴 공식을 사용한 배열 값의 적분입니다.

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean"), [`average`](numpy.average.md#numpy.average "numpy.average")**

  참고 사항

  정수형을 사용할 때 산술 연산은 모듈러 방식이며, 오버플로가 일어나도 오류가 발생하지 않습니다.

  빈 배열의 합은 항등원 0입니다.

  ```python
  >>> np.sum([])
  0.0
  ```

  부동소수점 수의 경우 sum(및 `np.add.reduce`)의 수치 정밀도는 일반적으로 각 수를 결과에 하나씩 직접 더하면서 매 단계 반올림 오차가 생기기 때문에 제한됩니다. 그러나 numpy는 수치적으로 더 나은 방식(부분 쌍별 합산)을 사용하는 경우가 많으며, 그 결과 많은 사용 사례에서 정밀도가 향상됩니다. `axis`를 지정하지 않으면 항상 이렇게 향상된 정밀도를 얻습니다. `axis`를 지정하면 어느 축을 합산하는지에 따라 달라집니다. 엄밀히 말하면, 가능한 한 가장 빠른 속도를 내기 위해 향상된 정밀도는 메모리에서 빠른 축을 따라 합산할 때만 사용합니다. 정확한 정밀도는 다른 매개변수에 따라 달라질 수 있다는 점에 유의하십시오. NumPy와 달리 Python의 `math.fsum` 함수는 더 느리지만 더 정밀한 합산 방식을 사용합니다. 특히 `float32`처럼 정밀도가 낮은 부동소수점 수를 많이 합산할 때는 수치 오차가 커질 수 있습니다. 이런 경우에는 *dtype=np.float64*를 사용하여 출력에 더 높은 정밀도를 쓰는 것이 바람직할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.sum([0.5, 1.5])
  2.0
  >>> np.sum([0.5, 0.7, 0.2, 1.5], dtype=np.int32)
  np.int32(1)
  >>> np.sum([[0, 1], [0, 5]])
  6
  >>> np.sum([[0, 1], [0, 5]], axis=0)
  array([0, 6])
  >>> np.sum([[0, 1], [0, 5]], axis=1)
  array([1, 5])
  >>> np.sum([[0, 1], [np.nan, 5]], where=[False, True], axis=1)
  array([1., 5.])
  ```

  누산기가 너무 작으면 오버플로가 발생합니다.

  ```python
  >>> np.ones(128, dtype=np.int8).sum(dtype=np.int8)
  np.int8(-128)
  ```

  0이 아닌 값에서 합을 시작할 수도 있습니다.

  ```python
  >>> np.sum([10], initial=5)
  15
  ```
