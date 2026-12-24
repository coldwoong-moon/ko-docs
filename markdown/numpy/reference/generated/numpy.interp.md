<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.interp.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.interp

**numpy.interp(*x*, *xp*, *fp*, *left=None*, *right=None*, *period=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L1550-L1687)**
  단조 증가하는 샘플 점에 대한 1차원 선형 보간입니다.

  주어진 이산 데이터 점(*xp*, *fp*)을 지나는 함수의 1차원 조각별 선형 보간을 *x*에서 평가하여 반환합니다.

  **매개변수:**
    **x : array_like**
      보간된 값을 평가할 x 좌표입니다.

    **xp : 1-D sequence of floats**
      데이터 점의 x 좌표이며, 인수 *period*를 지정하지 않은 경우 증가해야 합니다. 지정한 경우에는 `xp = xp % period`로 주기 경계를 정규화한 다음 *xp*를 내부적으로 정렬합니다.

    **fp : 1-D sequence of float or complex**
      데이터 점의 y 좌표이며, *xp*와 길이가 같습니다.

    **left : fp에 대응하는 optional float 또는 complex**
      *x < xp[0]*일 때 반환할 값이며, 기본값은 *fp[0]*입니다.

    **right : fp에 대응하는 optional float 또는 complex**
      *x > xp[-1]*일 때 반환할 값이며, 기본값은 *fp[-1]*입니다.

    **period : None or float, optional**
      x 좌표의 주기입니다. 이 매개변수를 사용하면 각도 x 좌표를 올바르게 보간할 수 있습니다. *period*를 지정하면 매개변수 *left*와 *right*는 무시됩니다.

  **반환값:**
    **y : float or complex (corresponding to fp) or ndarray**
      보간된 값이며, *x*와 형상이 같습니다.

  **발생하는 예외:**
    **ValueError**
      *xp*와 *fp*의 길이가 다른 경우 *xp* 또는 *fp*가 1차원 시퀀스가 아닌 경우 *period == 0*인 경우

  경고

  x 좌표 시퀀스는 증가할 것으로 기대되지만, 이를 명시적으로 강제하지는 않습니다. 그러나 시퀀스 *xp*가 증가하지 않으면 보간 결과는 의미가 없습니다.

  또한 NaN은 정렬할 수 없으므로 *xp*에는 NaN도 포함될 수 없습니다.

  *xp*가 순증가하는지 확인하는 간단한 방법은 다음과 같습니다:

  ```python
  np.all(np.diff(xp) > 0)
  ```

  더 보기

  **`scipy.interpolate`**

  예제

  ```python
  >>> import numpy as np
  >>> xp = [1, 2, 3]
  >>> fp = [3, 2, 0]
  >>> np.interp(2.5, xp, fp)
  1.0
  >>> np.interp([0, 1, 1.5, 2.72, 3.14], xp, fp)
  array([3.  , 3.  , 2.5 , 0.56, 0.  ])
  >>> UNDEF = -99.0
  >>> np.interp(3.14, xp, fp, right=UNDEF)
  -99.0
  ```

  사인 함수의 보간을 그립니다.

  ```python
  >>> x = np.linspace(0, 2*np.pi, 10)
  >>> y = np.sin(x)
  >>> xvals = np.linspace(0, 2*np.pi, 50)
  >>> yinterp = np.interp(xvals, x, y)
  >>> import matplotlib.pyplot as plt
  >>> plt.plot(x, y, 'o')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.plot(xvals, yinterp, '-x')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-interp-1_00_00.png.webp](../../../../numpy/_images/numpy-interp-1_00_00.png.webp)

  주기적인 x 좌표를 사용한 보간:

  ```python
  >>> x = [-180, -170, -185, 185, -10, -5, 0, 365]
  >>> xp = [190, -190, 350, -350]
  >>> fp = [5, 10, 3, 4]
  >>> np.interp(x, xp, fp, period=360)
  array([7.5 , 5.  , 8.75, 6.25, 3.  , 3.25, 3.5 , 3.75])
  ```

  복소수 보간:

  ```python
  >>> x = [1.5, 4.0]
  >>> xp = [2,3,5]
  >>> fp = [1.0j, 0, 2+3j]
  >>> np.interp(x, xp, fp)
  array([0.+1.j , 1.+1.5j])
  ```
