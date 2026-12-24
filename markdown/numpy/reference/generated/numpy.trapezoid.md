<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.trapezoid.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.trapezoid

**numpy.trapezoid(*y*, *x=None*, *dx=1.0*, *axis=-1*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L4923-L5055)**
  합성 사다리꼴 공식을 사용하여 주어진 축을 따라 적분합니다.

  *x*를 제공하면 그 요소를 따라 차례로 적분합니다. 요소는 정렬되지 않습니다.

  주어진 축의 각 1차원 슬라이스를 따라 *y*(*x*)를 적분하여 \(\int y(x) dx\)를 계산합니다. *x*를 지정하면 매개변수 곡선을 따라 적분하여 \(\int_t y(t) dt = \int_t y(t) \left.\frac{dx}{dt}\right|_{x=x(t)} dt\)를 계산합니다.

  버전 2.0.0에 추가.

  **매개변수:**
    **y : array_like**
      적분할 입력 배열입니다.

    **x : array_like, optional**
      *y* 값에 대응하는 표본점입니다. *x*가 None이면 표본점이 *dx* 간격으로 균등하게 떨어져 있다고 가정합니다. 기본값은 None입니다.

    **dx : scalar, optional**
      *x*가 None일 때 표본점 사이의 간격입니다. 기본값은 1입니다.

    **axis : int, optional**
      적분할 축입니다.

  **반환값:**
    **trapezoid : float or ndarray**
      단일 축을 따라 사다리꼴 공식으로 근사한 *y* = n차원 배열의 정적분입니다. *y*가 1차원 배열이면 결과는 float입니다. *n*이 1보다 크면 결과는 *n*-1차원 배열입니다.

  더 보기

  **[`sum`](numpy.sum.md#numpy.sum "numpy.sum"), [`cumsum`](numpy.cumsum.md#numpy.cumsum "numpy.cumsum")**

  참고 사항

  이미지 [[2]](#r1ffe72fc1dc5-2) 는 사다리꼴 공식을 보여 줍니다. 점의 y축 위치는 *y* 배열에서 가져오고, 점 사이의 x축 거리는 기본적으로 1.0이며, 대신 *x* 배열이나 *dx* 스칼라로 제공할 수도 있습니다. 반환값은 빨간 선 아래의 넓이를 모두 합한 값과 같습니다.

  참고 문헌

  [1]

  위키백과 문서: <https://en.wikipedia.org/wiki/Trapezoidal_rule>

  [[2](#id1)]

  설명 이미지: <https://en.wikipedia.org/wiki/File:Composite_trapezoidal_rule_illustration.png>

  예제

  ```python
  >>> import numpy as np
  ```

  간격이 균등한 점에 사다리꼴 공식을 사용합니다.

  ```python
  >>> np.trapezoid([1, 2, 3])
  4.0
  ```

  표본점 사이의 간격은 `x` 또는 `dx` 인수로 선택할 수 있습니다.

  ```python
  >>> np.trapezoid([1, 2, 3], x=[4, 6, 8])
  8.0
  >>> np.trapezoid([1, 2, 3], dx=2)
  8.0
  ```

  감소하는 `x`를 사용하는 것은 역방향으로 적분하는 것에 해당합니다.

  ```python
  >>> np.trapezoid([1, 2, 3], x=[8, 6, 4])
  -8.0
  ```

  더 일반적으로 `x`는 매개변수 곡선을 따라 적분하는 데 사용합니다. 적분 \(\int_0^1 x^2 = 1/3\)을 다음과 같이 추정할 수 있습니다.

  ```python
  >>> x = np.linspace(0, 1, num=50)
  >>> y = x**2
  >>> np.trapezoid(y, x)
  0.33340274885464394
  ```

  또는 원의 넓이를 추정할 수 있습니다. 이때 곡선을 닫는 표본을 반복한다는 점에 유의하십시오.

  ```python
  >>> theta = np.linspace(0, 2 * np.pi, num=1000, endpoint=True)
  >>> np.trapezoid(np.cos(theta), x=np.sin(theta))
  3.141571941375841
  ```

  `np.trapezoid`를 지정한 축을 따라 적용하면 한 번의 호출로 여러 계산을 할 수 있습니다.

  ```python
  >>> a = np.arange(6).reshape(2, 3)
  >>> a
  array([[0, 1, 2],
         [3, 4, 5]])
  >>> np.trapezoid(a, axis=0)
  array([1.5, 2.5, 3.5])
  >>> np.trapezoid(a, axis=1)
  array([2.,  8.])
  ```
