<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.histogram2d.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.histogram2d

**numpy.histogram2d(*x*, *y*, *bins=10*, *range=None*, *density=None*, *weights=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L695-L862)**
  두 데이터 샘플의 2차원 히스토그램을 계산합니다.

  **매개변수:**
    **x : array_like, 형상 (N,)**
      히스토그램을 만들 점들의 x 좌표를 담은 배열입니다.

    **y : array_like, 형상 (N,)**
      히스토그램을 만들 점들의 y 좌표를 담은 배열입니다.

    **bins : int or array_like or [int, int] or [array, array], optional**
      구간 지정은 다음과 같습니다.

      - int이면 두 차원의 구간 수입니다(nx=ny=bins).
      - array_like이면 두 차원의 구간 경계입니다(x_edges=y_edges=bins).
      - [int, int]이면 각 차원의 구간 수입니다(nx, ny = bins).
      - [array, array]이면 각 차원의 구간 경계입니다(x_edges, y_edges = bins).
      - [int, array] 또는 [array, int]의 조합이면 int는 구간 수이고 array는 구간 경계입니다.

    **range : array_like, 형상(2,2), optional**
      각 차원에서 구간의 가장 왼쪽 경계와 가장 오른쪽 경계입니다(*bins* 매개변수에서 명시적으로 지정하지 않은 경우): `[[xmin, xmax], [ymin, ymax]]`. 이 범위 밖의 모든 값은 이상치로 간주되어 히스토그램에 집계되지 않습니다.

    **density : bool, 선택 사항**
      기본값인 False이면 각 구간의 표본 수를 반환합니다. True이면 구간에서의 확률 *밀도* 함수 `bin_count / sample_count / bin_area`를 반환합니다.

    **weights : array_like, 형상(N,), optional**
      각 표본 `(x_i, y_i)`에 가중치를 주는 값 `w_i`의 배열입니다. *density*가 True이면 가중치를 1로 정규화합니다. *density*가 False이면 반환되는 히스토그램의 값은 각 구간에 속하는 표본들의 가중치의 합과 같습니다.

  **반환값:**
    **H : ndarray, 형상(nx, ny)**
      표본 *x*와 *y*의 2차원 히스토그램입니다. *x*의 값은 첫 번째 차원을 따라, *y*의 값은 두 번째 차원을 따라 히스토그램이 만들어집니다.

    **xedges : ndarray, 형상(nx+1,)**
      첫 번째 차원의 구간 경계입니다.

    **yedges : ndarray, 형상(ny+1,)**
      두 번째 차원의 구간 경계입니다.

  더 보기

  **[`histogram`](numpy.histogram.md#numpy.histogram "numpy.histogram")**
    1차원 히스토그램입니다

  **[`histogramdd`](https://numpy.org/doc/2.5/reference/generated/numpy.histogramdd.html#numpy.histogramdd "(numpyref에서)")**
    다차원 히스토그램입니다

  참고 사항

  *density*가 True이면 반환되는 히스토그램은 표본 밀도이며, 곱 `bin_value * bin_area`를 모든 구간에 대해 합한 값이 1이 되도록 정의됩니다.

  이 히스토그램은 *x* 값이 가로축에, *y* 값이 세로축에 놓이는 데카르트 좌표 규약을 따르지 않는다는 점에 유의하십시오. 대신 *x*는 배열의 첫 번째 차원(수직)을 따라, *y*는 배열의 두 번째 차원(수평)을 따라 히스토그램이 만들어집니다. 이렇게 하여 [`histogramdd`](https://numpy.org/doc/2.5/reference/generated/numpy.histogramdd.html#numpy.histogramdd "(numpyref에서)")와의 호환성을 보장합니다.

  예제

  ```python
  >>> import numpy as np
  >>> from matplotlib.image import NonUniformImage
  >>> import matplotlib.pyplot as plt
  ```

  구간 너비가 가변적인 2차원 히스토그램을 만듭니다. 먼저 구간 경계를 정의합니다.

  ```python
  >>> xedges = [0, 1, 3, 5]
  >>> yedges = [0, 2, 3, 4, 6]
  ```

  다음으로 구간의 내용이 무작위인 히스토그램 H를 만듭니다.

  ```python
  >>> x = np.random.normal(2, 1, 100)
  >>> y = np.random.normal(1, 1, 100)
  >>> H, xedges, yedges = np.histogram2d(x, y, bins=(xedges, yedges))
  >>> # Histogram does not follow Cartesian convention (see Notes),
  >>> # therefore transpose H for visualization purposes.
  >>> H = H.T
  ```

  `imshow`는 정사각형 구간만 표시할 수 있습니다.

  ```python
  >>> fig = plt.figure(figsize=(7, 3))
  >>> ax = fig.add_subplot(131, title='imshow: square bins')
  >>> plt.imshow(H, interpolation='nearest', origin='lower',
  ...         extent=[xedges[0], xedges[-1], yedges[0], yedges[-1]])
  <matplotlib.image.AxesImage object at 0x...>
  ```

  `pcolormesh`는 실제 경계를 표시할 수 있습니다.

  ```python
  >>> ax = fig.add_subplot(132, title='pcolormesh: actual edges',
  ...         aspect='equal')
  >>> X, Y = np.meshgrid(xedges, yedges)
  >>> ax.pcolormesh(X, Y, H)
  <matplotlib.collections.QuadMesh object at 0x...>
  ```

  `NonUniformImage`를 사용하면 실제 구간 경계를 보간과 함께 표시할 수 있습니다.

  ```python
  >>> ax = fig.add_subplot(133, title='NonUniformImage: interpolated',
  ...         aspect='equal', xlim=xedges[[0, -1]], ylim=yedges[[0, -1]])
  >>> im = NonUniformImage(ax, interpolation='bilinear')
  >>> xcenters = (xedges[:-1] + xedges[1:]) / 2
  >>> ycenters = (yedges[:-1] + yedges[1:]) / 2
  >>> im.set_data(xcenters, ycenters, H)
  >>> ax.add_image(im)
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-histogram2d-1_00_00.png.webp](../../../../numpy/_images/numpy-histogram2d-1_00_00.png.webp)

  구간 경계를 지정하지 않고 2차원 히스토그램을 만들 수도 있습니다.

  ```python
  >>> # Generate non-symmetric test data
  >>> n = 10000
  >>> x = np.linspace(1, 100, n)
  >>> y = 2*np.log(x) + np.random.rand(n) - 0.5
  >>> # Compute 2d histogram. Note the order of x/y and xedges/yedges
  >>> H, yedges, xedges = np.histogram2d(y, x, bins=20)
  ```

  이제 `pcolormesh`로 히스토그램을 그리고, 비교를 위해 `hexbin`도 그릴 수 있습니다.

  ```python
  >>> # Plot histogram using pcolormesh
  >>> fig, (ax1, ax2) = plt.subplots(ncols=2, sharey=True)
  >>> ax1.pcolormesh(xedges, yedges, H, cmap='rainbow')
  >>> ax1.plot(x, 2*np.log(x), 'k-')
  >>> ax1.set_xlim(x.min(), x.max())
  >>> ax1.set_ylim(y.min(), y.max())
  >>> ax1.set_xlabel('x')
  >>> ax1.set_ylabel('y')
  >>> ax1.set_title('histogram2d')
  >>> ax1.grid()
  ```

  ```python
  >>> # Create hexbin plot for comparison
  >>> ax2.hexbin(x, y, gridsize=20, cmap='rainbow')
  >>> ax2.plot(x, 2*np.log(x), 'k-')
  >>> ax2.set_title('hexbin')
  >>> ax2.set_xlim(x.min(), x.max())
  >>> ax2.set_xlabel('x')
  >>> ax2.grid()
  ```

  ```python
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-histogram2d-1_01_00.png.webp](../../../../numpy/_images/numpy-histogram2d-1_01_00.png.webp)
