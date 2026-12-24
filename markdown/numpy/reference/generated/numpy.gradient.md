<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.gradient.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.gradient

**numpy.gradient(*f*, varargs*, *axis=None*, *edge_order=1*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L1014-L1407)**
  N차원 배열의 기울기를 반환합니다.

  기울기는 내부 점에서는 2차 정확도의 중앙 차분을, 경계에서는 1차 또는 2차 정확도의 한쪽(전방 또는 후방) 차분을 사용하여 계산합니다. 따라서 반환되는 기울기는 입력 배열과 같은 형상을 가집니다.

  **매개변수:**
    **f : array_like**
      스칼라 함수의 표본을 담은 N차원 배열입니다.

    **varargs : list of scalar or array, optional**
      f 값 사이의 간격입니다. 기본값은 모든 차원에서 단위 간격입니다. 간격은 다음을 사용하여 지정할 수 있습니다.

      1. 모든 차원의 표본 거리를 지정하는 단일 스칼라입니다.
      2. 각 차원의 일정한 표본 거리를 지정하는 N개의 스칼라입니다. 즉 *dx*, *dy*, *dz*, …
      3. F의 각 차원을 따라 값의 좌표를 지정하는 N개의 배열. 배열의 길이는 해당 차원의 크기와 일치해야 합니다
      4. 2.와 3.의 의미를 가진 N개의 스칼라/배열의 임의 조합.

      *axis*가 주어지면 varargs의 수는 axis 매개변수에 지정한 축의 수와 같아야 합니다. 기본값: 1. (아래 예제를 보십시오.)

    **edge_order : {1, 2}, optional**
      경계에서 N차 정확도의 차분을 사용하여 기울기를 계산합니다. 기본값: 1.

    **axis : None or int or tuple of ints, optional**
      주어진 축 또는 축들을 따라서만 기울기를 계산합니다. 기본값(axis = None)은 입력 배열의 모든 축에 대해 기울기를 계산하는 것입니다. axis는 음수일 수 있으며, 이 경우 마지막 축부터 첫 번째 축 방향으로 셉니다.

  **반환값:**
    **gradient : ndarray or tuple of ndarray**
      각 차원에 대한 f의 도함수에 해당하는 ndarray의 튜플(차원이 하나뿐이면 단일 ndarray)입니다. 각 도함수는 f와 같은 형상을 가집니다.

  참고 사항

  \(f\in C^{3}\)이라고 가정하고(즉 \(f\)가 적어도 3개의 연속인 도함수를 가지고) \(h_{*}\)를 균일하지 않은 간격 크기라고 하면, 실제 기울기와 이웃한 격자점들의 선형 결합으로 구한 추정값 사이의 “일관성 오차” \(\eta_{i}\)를 최소화합니다.

  \[\eta_{i} = f_{i}^{\left(1\right)} - \left[ \alpha f\left(x_{i}\right) + \beta f\left(x_{i} + h_{d}\right) + \gamma f\left(x_{i}-h_{s}\right) \right]\]

  \(f(x_{i} + h_{d})\)와 \(f(x_{i} - h_{s})\)를 테일러 급수 전개로 치환하면 다음 선형 방정식계를 푸는 문제로 바뀝니다.

  \[\begin{split}\left\{ \begin{array}{r} \alpha+\beta+\gamma=0 \\ \beta h_{d}-\gamma h_{s}=1 \\ \beta h_{d}^{2}+\gamma h_{s}^{2}=0 \end{array} \right.\end{split}\]

  그 결과로 얻는 \(f_{i}^{(1)}\)의 근사는 다음과 같습니다.

  \[\hat f_{i}^{(1)} = \frac{ h_{s}^{2}f\left(x_{i} + h_{d}\right) + \left(h_{d}^{2} - h_{s}^{2}\right)f\left(x_{i}\right) - h_{d}^{2}f\left(x_{i}-h_{s}\right)} { h_{s}h_{d}\left(h_{d} + h_{s}\right)} + \mathcal{O}\left(\frac{h_{d}h_{s}^{2} + h_{s}h_{d}^{2}}{h_{d} + h_{s}}\right)\]

  \(h_{s}=h_{d}\)이면(즉 데이터의 간격이 균등하면) 표준 2차 근사를 얻는다는 점은 주목할 만합니다.

  \[\hat f_{i}^{(1)}= \frac{f\left(x_{i+1}\right) - f\left(x_{i-1}\right)}{2h} + \mathcal{O}\left(h^{2}\right)\]

  비슷한 절차로 경계에 사용하는 전방/후방 근사를 유도할 수 있습니다.

  참고 문헌

  [1]

  Quarteroni A., Sacco R., Saleri F. (2007) Numerical Mathematics
  (Texts in Applied Mathematics). New York: Springer.

  [2]

  Durran D. R. (1999) Numerical Methods for Wave Equations
  in Geophysical Fluid Dynamics. New York: Springer.

  [3]

  Fornberg B. (1988) Generation of Finite Difference Formulas on
  Arbitrarily Spaced Grids,
  Mathematics of Computation 51, no. 184 : 699-706.
  [PDF](https://www.ams.org/journals/mcom/1988-51-184/S0025-5718-1988-0935077-0/S0025-5718-1988-0935077-0.pdf).

  예제

  ```python
  >>> import numpy as np
  >>> f = np.array([1, 2, 4, 7, 11, 16])
  >>> np.gradient(f)
  array([1. , 1.5, 2.5, 3.5, 4.5, 5. ])
  >>> np.gradient(f, 2)
  array([0.5 ,  0.75,  1.25,  1.75,  2.25,  2.5 ])
  ```

  차원을 따라 F 값들의 좌표를 나타내는 배열로 간격을 지정할 수도 있습니다. 예를 들어 균일한 간격은 다음과 같습니다.

  ```python
  >>> x = np.arange(f.size)
  >>> np.gradient(f, x)
  array([1. ,  1.5,  2.5,  3.5,  4.5,  5. ])
  ```

  균일하지 않은 간격은 다음과 같습니다.

  ```python
  >>> x = np.array([0., 1., 1.5, 3.5, 4., 6.])
  >>> np.gradient(f, x)
  array([1. ,  3. ,  3.5,  6.7,  6.9,  2.5])
  ```

  2차원 배열의 경우 축 순서로 정렬된 두 배열이 반환됩니다. 이 예제에서 첫 번째 배열은 행 방향의 기울기를, 두 번째 배열은 열 방향의 기울기를 나타냅니다.

  ```python
  >>> np.gradient(np.array([[1, 2, 6], [3, 4, 5]]))
  (array([[ 2.,  2., -1.],
          [ 2.,  2., -1.]]),
   array([[1. , 2.5, 4. ],
          [1. , 1. , 1. ]]))
  ```

  이 예제에서는 간격도 지정합니다. axis=0에서는 균일하고 axis=1에서는 균일하지 않습니다

  ```python
  >>> dx = 2.
  >>> y = [1., 1.5, 3.5]
  >>> np.gradient(np.array([[1, 2, 6], [3, 4, 5]]), dx, y)
  (array([[ 1. ,  1. , -0.5],
          [ 1. ,  1. , -0.5]]),
   array([[2. , 2. , 2. ],
          [2. , 1.7, 0.5]]))
  ```

  *edge_order*를 사용하여 경계를 처리하는 방법을 지정할 수 있습니다

  ```python
  >>> x = np.array([0, 1, 2, 3, 4])
  >>> f = x**2
  >>> np.gradient(f, edge_order=1)
  array([1.,  2.,  4.,  6.,  7.])
  >>> np.gradient(f, edge_order=2)
  array([0., 2., 4., 6., 8.])
  ```

  *axis* 키워드를 사용하여 기울기를 계산할 축의 부분집합을 지정할 수 있습니다

  ```python
  >>> np.gradient(np.array([[1, 2, 6], [3, 4, 5]]), axis=0)
  array([[ 2.,  2., -1.],
         [ 2.,  2., -1.]])
  ```

  *varargs* 인수는 입력 배열의 표본점 사이의 간격을 정의합니다. 다음 두 가지 형태를 취할 수 있습니다.

  1. 좌표를 지정하는 배열이며, 간격이 균등하지 않을 수 있습니다.

  ```python
  >>> x = np.array([0., 2., 3., 6., 8.])
  >>> y = x ** 2
  >>> np.gradient(y, x, edge_order=2)
  array([ 0.,  4.,  6., 12., 16.])
  ```

  2. 고정된 표본 거리를 나타내는 스칼라입니다.

  ```python
  >>> dx = 2
  >>> x = np.array([0., 2., 4., 6., 8.])
  >>> y = x ** 2
  >>> np.gradient(y, dx, edge_order=2)
  array([ 0.,  4.,  8., 12., 16.])
  ```

  차원마다 서로 다른 간격 데이터를 제공할 수 있습니다. 인수의 수는 입력 데이터의 차원 수와 일치해야 합니다.

  ```python
  >>> dx = 2
  >>> dy = 3
  >>> x = np.arange(0, 6, dx)
  >>> y = np.arange(0, 9, dy)
  >>> xs, ys = np.meshgrid(x, y)
  >>> zs = xs + 2 * ys
  >>> np.gradient(zs, dy, dx)  # Passing two scalars
  (array([[2., 2., 2.],
          [2., 2., 2.],
          [2., 2., 2.]]),
   array([[1., 1., 1.],
          [1., 1., 1.],
          [1., 1., 1.]]))
  ```

  스칼라와 배열을 섞어 쓸 수도 있습니다.

  ```python
  >>> np.gradient(zs, y, dx)  # Passing one array and one scalar
  (array([[2., 2., 2.],
          [2., 2., 2.],
          [2., 2., 2.]]),
   array([[1., 1., 1.],
          [1., 1., 1.],
          [1., 1., 1.]]))
  ```
