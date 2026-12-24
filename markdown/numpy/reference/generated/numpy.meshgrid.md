<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.meshgrid.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.meshgrid

**numpy.meshgrid(xi*, *copy=True*, *sparse=False*, *indexing='xy'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L5063-L5214)**
  좌표 벡터에서 좌표 행렬의 튜플을 반환합니다.

  1차원 좌표 배열 x1, x2,…, xn이 주어지면 N차원 격자 위에서 N차원 스칼라/벡터장을 벡터화하여 평가하기 위한 N차원 좌표 배열을 만듭니다.

  **매개변수:**
    **x1, x2,…, xn : array_like**
      격자의 좌표를 나타내는 1차원 배열입니다.

    **indexing : {‘xy’, ‘ij’}, optional**
      출력의 데카르트(‘xy’, 기본값) 또는 행렬(‘ij’) 인덱싱입니다. 자세한 내용은 참고 사항(Notes)을 보세요.

    **sparse : bool, 선택 사항**
      True이면 차원 *i* 에 대해 반환되는 좌표 배열의 형상이 `(N1, ..., Ni, ... Nn)`에서 `(1, ..., 1, Ni, 1, ..., 1)`로 줄어듭니다. 이러한 희소 좌표 격자는 [브로드캐스팅](../../user/basics.broadcasting.md#basics-broadcasting)과 함께 사용하기 위한 것입니다. 표현식에서 모든 좌표를 사용하면 브로드캐스팅으로 여전히 모든 차원을 갖춘 결과 배열이 됩니다.

      기본값은 False입니다.

    **copy : bool, 선택 사항**
      False이면 메모리를 절약하기 위해 원래 배열에 대한 뷰를 반환합니다. 기본값은 True입니다. `sparse=False, copy=False`는 비연속 배열을 반환할 가능성이 높다는 점에 유의하세요. 또한 브로드캐스트 배열의 둘 이상의 요소가 하나의 메모리 위치를 참조할 수 있습니다. 배열에 써야 한다면 먼저 사본을 만드세요.

  **반환값:**
    **X1, X2,…, XN : ndarray의 튜플**
      길이가 `Ni=len(xi)`인 벡터 *x1*, *x2*,…, *xn*에 대해, indexing=’ij’이면 `(N1, N2, N3,..., Nn)` 형상의 배열을, indexing=’xy’이면 `(N2, N1, N3,..., Nn)` 형상의 배열을 반환합니다. *xi*의 요소는 *x1*의 경우 첫 번째 차원, *x2*의 경우 두 번째 차원과 같은 식으로 해당 차원을 따라 행렬을 채우도록 반복됩니다.

  더 보기

  **[`mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)")**
    인덱싱 표기법을 사용해 다차원 “meshgrid”를 구성합니다.

  **[`ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)")**
    인덱싱 표기법을 사용해 열린(open) 다차원 “meshgrid”를 구성합니다.

  **[ndarray 인덱싱 방법](../../user/how-to-index.md#how-to-index)**

  참고 사항

  이 함수는 indexing 키워드 인수를 통해 두 가지 인덱싱 관례를 모두 지원합니다. 문자열 ‘ij’를 주면 행렬 인덱싱을 사용한 meshgrid를 반환하고, ‘xy’를 주면 데카르트 인덱싱을 사용한 meshgrid를 반환합니다. 길이가 M과 N인 입력을 사용하는 2차원의 경우, 출력의 형상은 ‘xy’ 인덱싱에서 (N, M)이고 ‘ij’ 인덱싱에서 (M, N)입니다. 길이가 M, N, P인 입력을 사용하는 3차원의 경우, 출력의 형상은 ‘xy’ 인덱싱에서 (N, M, P)이고 ‘ij’ 인덱싱에서 (M, N, P)입니다. 다음 코드 조각이 그 차이를 보여 줍니다:

  ```python
  xv, yv = np.meshgrid(x, y, indexing='ij')
  for i in range(nx):
      for j in range(ny):
          # treat xv[i,j], yv[i,j]

  xv, yv = np.meshgrid(x, y, indexing='xy')
  for i in range(nx):
      for j in range(ny):
          # treat xv[j,i], yv[j,i]
  ```

  1차원과 0차원의 경우 indexing과 sparse 키워드는 효과가 없습니다.

  예제

  ```python
  >>> import numpy as np
  >>> nx, ny = (3, 2)
  >>> x = np.linspace(0, 1, nx)
  >>> y = np.linspace(0, 1, ny)
  >>> xv, yv = np.meshgrid(x, y)
  >>> xv
  array([[0. , 0.5, 1. ],
         [0. , 0.5, 1. ]])
  >>> yv
  array([[0.,  0.,  0.],
         [1.,  1.,  1.]])
  ```

  [`meshgrid`](#numpy.meshgrid "numpy.meshgrid")의 결과는 좌표 격자입니다:

  ```python
  >>> import matplotlib.pyplot as plt
  >>> plt.plot(xv, yv, marker='o', color='k', linestyle='none')
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-meshgrid-1_00_00.png](../../../../numpy/_images/numpy-meshgrid-1_00_00.png)

  희소 출력 배열을 만들어 메모리와 계산 시간을 절약할 수 있습니다.

  ```python
  >>> xv, yv = np.meshgrid(x, y, sparse=True)
  >>> xv
  array([[0. ,  0.5,  1. ]])
  >>> yv
  array([[0.],
         [1.]])
  ```

  [`meshgrid`](#numpy.meshgrid "numpy.meshgrid")는 격자 위에서 함수를 평가하는 데 매우 유용합니다. 함수가 모든 좌표에 의존하면 밀집 출력과 희소 출력을 모두 사용할 수 있습니다.

  ```python
  >>> x = np.linspace(-5, 5, 101)
  >>> y = np.linspace(-5, 5, 101)
  >>> # full coordinate arrays
  >>> xx, yy = np.meshgrid(x, y)
  >>> zz = np.sqrt(xx**2 + yy**2)
  >>> xx.shape, yy.shape, zz.shape
  ((101, 101), (101, 101), (101, 101))
  >>> # sparse coordinate arrays
  >>> xs, ys = np.meshgrid(x, y, sparse=True)
  >>> zs = np.sqrt(xs**2 + ys**2)
  >>> xs.shape, ys.shape, zs.shape
  ((1, 101), (101, 1), (101, 101))
  >>> np.array_equal(zz, zs)
  True
  ```

  ```python
  >>> h = plt.contourf(x, y, zs)
  >>> plt.axis('scaled')
  >>> plt.colorbar()
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-meshgrid-1_01_00.png](../../../../numpy/_images/numpy-meshgrid-1_01_00.png)
