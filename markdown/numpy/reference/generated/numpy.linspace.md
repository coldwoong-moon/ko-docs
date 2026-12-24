<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.linspace.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.linspace

**numpy.linspace(*start*, *stop*, *num=50*, *endpoint=True*, *retstep=False*, *dtype=None*, *axis=0*, *, *device=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/function_base.py#L27-L188)**
  지정한 구간에서 간격이 균등한 숫자를 반환합니다.

  구간 [*start*, *stop*]에서 계산한 일정한 간격의 표본 *num*개를 반환합니다.

  구간의 끝점은 선택적으로 제외할 수 있습니다.

  버전 1.20.0에서 변경: 정수 `dtype`을 지정하면 값을 `0` 쪽이 아니라 `-inf` 쪽으로 반올림합니다. 이전 동작은 `np.linspace(start, stop, num).astype(np.int_)`로 여전히 얻을 수 있습니다

  **매개변수:**
    **start : array_like**
      수열의 시작값입니다.

    **stop : array_like**
      *endpoint*를 False로 설정하지 않는 한 수열의 끝값입니다. False로 설정하면 수열은 일정한 간격의 표본 `num + 1`개 중 마지막을 제외한 모든 표본으로 이루어지므로 *stop*이 제외됩니다. *endpoint*가 False이면 간격의 크기가 달라진다는 점에 유의하세요.

    **num : int, optional**
      생성할 표본의 개수입니다. 기본값은 50입니다. 음수가 아니어야 합니다.

    **endpoint : bool, 선택 사항**
      True이면 *stop*이 마지막 표본입니다. 그렇지 않으면 포함되지 않습니다. 기본값은 True입니다.

    **retstep : bool, 선택 사항**
      True이면 (*samples*, *step*)을 반환합니다. 여기서 *step*은 표본 사이의 간격입니다.

    **dtype : dtype, 선택 사항**
      출력 배열의 형입니다. [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")이 주어지지 않으면 *start*와 *stop*에서 데이터 타입을 추론합니다. 추론된 dtype은 결코 정수가 되지 않습니다. 인수가 정수 배열을 만들어 낼 경우에도 *float*가 선택됩니다.

    **axis : int, optional**
      결과에서 표본을 저장할 축입니다. start나 stop이 유사 배열일 때만 의미가 있습니다. 기본값(0)이면 표본은 맨 앞에 삽입된 새 축을 따라 놓입니다. 맨 끝에 축을 두려면 -1을 사용하세요.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **samples : ndarray**
      닫힌 구간 `[start, stop]` 또는 반열린 구간 `[start, stop)`에 일정한 간격의 표본 *num*개가 있습니다(*endpoint*가 True인지 False인지에 따라 달라집니다).

    **step : float, optional**
      *retstep*이 True일 때만 반환합니다

      표본 사이 간격의 크기입니다.

  더 보기

  **[`arange`](numpy.arange.md#numpy.arange "numpy.arange")**
    [`linspace`](#numpy.linspace "numpy.linspace")와 비슷하지만 (표본 개수 대신) 간격의 크기를 사용합니다.

  **[`geomspace`](https://numpy.org/doc/2.5/reference/generated/numpy.geomspace.html#numpy.geomspace "(numpyref에서)")**
    [`linspace`](#numpy.linspace "numpy.linspace")와 비슷하지만 로그 스케일에서 일정한 간격인 수를 사용합니다(등비수열).

  **[`logspace`](numpy.logspace.md#numpy.logspace "numpy.logspace")**
    [`geomspace`](https://numpy.org/doc/2.5/reference/generated/numpy.geomspace.html#numpy.geomspace "(numpyref에서)")와 비슷하지만 끝점을 로그로 지정합니다.

  **[일정한 간격의 값으로 배열을 만드는 방법](../../user/how-to-partition.md#how-to-partition)**

  예제

  ```python
  >>> import numpy as np
  >>> np.linspace(2.0, 3.0, num=5)
  array([2.  , 2.25, 2.5 , 2.75, 3.  ])
  >>> np.linspace(2.0, 3.0, num=5, endpoint=False)
  array([2. ,  2.2,  2.4,  2.6,  2.8])
  >>> np.linspace(2.0, 3.0, num=5, retstep=True)
  (array([2.  ,  2.25,  2.5 ,  2.75,  3.  ]), 0.25)
  ```

  그림으로 나타낸 예:

  ```python
  >>> import matplotlib.pyplot as plt
  >>> N = 8
  >>> y = np.zeros(N)
  >>> x1 = np.linspace(0, 10, N, endpoint=True)
  >>> x2 = np.linspace(0, 10, N, endpoint=False)
  >>> plt.plot(x1, y, 'o')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.plot(x2, y + 0.5, 'o')
  [<matplotlib.lines.Line2D object at 0x...>]
  >>> plt.ylim([-0.5, 1])
  (-0.5, 1)
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-linspace-1.png](../../../../numpy/_images/numpy-linspace-1.png)
