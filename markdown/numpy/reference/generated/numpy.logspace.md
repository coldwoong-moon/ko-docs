<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.logspace.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.logspace

**numpy.logspace(*start*, *stop*, *num=50*, *endpoint=True*, *base=10.0*, *dtype=None*, *axis=0*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/function_base.py#L196-L303)**
  로그 스케일에서 간격이 균등한 숫자를 반환합니다.

  선형 공간에서 수열은 `base ** start`(*base*의 *start* 거듭제곱)에서 시작하여 `base ** stop`에서 끝납니다(아래 *endpoint*를 참고하세요).

  버전 1.25.0에서 변경: 이제 스칼라가 아닌 ‘base`를 지원합니다

  **매개변수:**
    **start : array_like**
      `base ** start`가 수열의 시작값입니다.

    **stop : array_like**
      *endpoint*가 False가 아닌 한 `base ** stop`이 수열의 마지막 값입니다. False이면 로그 공간의 구간에 걸쳐 `num + 1`개의 값을 일정한 간격으로 놓고, 그중 마지막을 제외한 모든 값(길이가 *num*인 수열)을 반환합니다.

    **num : integer, optional**
      생성할 표본의 개수입니다. 기본값은 50입니다.

    **endpoint : 불리언, 선택 사항**
      true이면 *stop*이 마지막 표본입니다. 그렇지 않으면 포함되지 않습니다. 기본값은 True입니다.

    **base : array_like, optional**
      로그 공간의 밑입니다. `ln(samples) / ln(base)`(또는 `log_base(samples)`)에서 요소 사이의 간격은 균일합니다. 기본값은 10.0입니다.

    **dtype : dtype**
      출력 배열의 형입니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")이 주어지지 않으면 *start*와 *stop*에서 데이터 타입을 추론합니다. 추론된 형은 결코 정수가 되지 않습니다. 인수가 정수 배열을 만들어 낼 경우에도 *float*가 선택됩니다.

    **axis : int, optional**
      결과에서 표본을 저장할 축입니다. start, stop 또는 base가 유사 배열일 때만 의미가 있습니다. 기본값(0)이면 표본은 맨 앞에 삽입된 새 축을 따라 놓입니다. 맨 끝에 축을 두려면 -1을 사용하세요.

  **반환값:**
    **samples : ndarray**
      로그 스케일에서 일정한 간격으로 놓인 *num*개의 표본입니다.

  더 보기

  **[`arange`](numpy.arange.md#numpy.arange "numpy.arange")**
    linspace와 비슷하지만 표본 개수 대신 간격의 크기를 지정합니다. 실수 끝점과 함께 사용하면 끝점이 포함될 수도 있고 포함되지 않을 수도 있다는 점에 유의하세요.

  **[`linspace`](numpy.linspace.md#numpy.linspace "numpy.linspace")**
    logspace와 비슷하지만 표본이 로그 공간이 아니라 선형 공간에 균일하게 분포합니다.

  **[`geomspace`](https://numpy.org/doc/2.5/reference/generated/numpy.geomspace.html#numpy.geomspace "(numpyref에서)")**
    logspace와 비슷하지만 끝점을 직접 지정합니다.

  **[일정한 간격의 값으로 배열을 만드는 방법](../../user/how-to-partition.md#how-to-partition)**

  참고 사항

  base가 스칼라이면 logspace는 다음 코드와 동등합니다

  ```python
  >>> y = np.linspace(start, stop, num=num, endpoint=endpoint)
  ...
  >>> power(base, y).astype(dtype)
  ...
  ```

  예제

  ```python
  >>> import numpy as np
  >>> np.logspace(2.0, 3.0, num=4)
  array([ 100.        ,  215.443469  ,  464.15888336, 1000.        ])
  >>> np.logspace(2.0, 3.0, num=4, endpoint=False)
  array([100.        ,  177.827941  ,  316.22776602,  562.34132519])
  >>> np.logspace(2.0, 3.0, num=4, base=2.0)
  array([4.        ,  5.0396842 ,  6.34960421,  8.        ])
  >>> np.logspace(2.0, 3.0, num=4, base=[2.0, 3.0], axis=-1)
  array([[ 4.        ,  5.0396842 ,  6.34960421,  8.        ],
         [ 9.        , 12.98024613, 18.72075441, 27.        ]])
  ```

  그림으로 나타낸 예:

  ```python
  >>> import matplotlib.pyplot as plt
  >>> N = 10
  >>> x1 = np.logspace(0.1, 1, N, endpoint=True)
  >>> x2 = np.logspace(0.1, 1, N, endpoint=False)
  >>> y = np.zeros(N)
  >>> plt.plot(x1, y, 'o')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.plot(x2, y + 0.5, 'o')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.ylim([-0.5, 1])
  (-0.5, 1)
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-logspace-1.png](../../../../numpy/_images/numpy-logspace-1.png)
