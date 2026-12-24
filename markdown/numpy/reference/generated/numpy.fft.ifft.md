<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.fft.ifft.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.fft.ifft

**numpy.fft.ifft(*a*, *n=None*, *axis=-1*, *norm=None*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/fft/_pocketfft.py#L219-L321)**
  1차원 역 이산 푸리에 변환을 계산합니다.

  이 함수는 [`fft`](numpy.fft.fft.md#numpy.fft.fft "numpy.fft.fft")로 계산한 1차원 *n*점 이산 푸리에 변환의 역변환을 계산합니다. 다시 말해 수치 정확도 범위 안에서 `ifft(fft(a)) == a`입니다. 알고리즘에 대한 일반적인 설명과 정의는 [`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft")를 참고하세요.

  입력은 [`fft`](numpy.fft.fft.md#numpy.fft.fft "numpy.fft.fft")가 반환하는 것과 같은 방식으로 정렬되어야 합니다. 즉 다음과 같습니다.

  - `a[0]`은 영주파수 항을 담아야 합니다.
  - `a[1:n//2]`는 양의 주파수 항들을 담아야 합니다.
  - `a[n//2 + 1:]`은 음의 주파수 항들을 가장 작은 음의 주파수부터 오름차순으로 담아야 합니다.

  입력 점의 수가 짝수이면 양의 나이퀴스트 주파수와 음의 나이퀴스트 주파수가 서로 에일리어싱되므로 `A[n//2]`는 두 주파수에서의 값의 합을 나타냅니다. 자세한 내용은 [`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft")를 참고하세요.

  **매개변수:**
    **a : array_like**
      입력 배열이며, 복소수일 수 있습니다.

    **n : int, optional**
      출력에서 변환된 축의 길이입니다. *n*이 입력의 길이보다 작으면 입력을 잘라 냅니다. 더 크면 입력을 0으로 채웁니다. *n*이 주어지지 않으면 *axis*로 지정한 축을 따른 입력의 길이를 사용합니다. 채우기 문제에 대해서는 참고 사항을 보십시오.

    **axis : int, optional**
      역 DFT를 계산할 축입니다. 주어지지 않으면 마지막 축을 사용합니다.

    **norm : {“backward”, “ortho”, “forward”}, optional**
      정규화 모드입니다([`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft") 참고). 기본값은 “backward”입니다. 정방향/역방향 변환 쌍에서 어느 방향을 스케일링하고 어떤 정규화 인자를 사용할지를 나타냅니다.

      버전 1.20.0에 추가: “backward”, “forward” 값이 추가되었습니다.

    **out : complex ndarray, optional**
      제공하면 결과가 이 배열에 저장됩니다. 적절한 형상과 dtype이어야 합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **out : complex ndarray**
      잘리거나 0으로 채워진 입력을 *axis*가 나타내는 축을 따라, 또는 *axis*를 지정하지 않은 경우 마지막 축을 따라 변환한 결과입니다.

  **발생하는 예외:**
    **IndexError**
      *axis*가 *a*의 유효한 축이 아닌 경우.

  더 보기

  **[`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft")**
    소개로, 정의와 일반적인 설명을 담고 있습니다.

  **[`fft`](numpy.fft.fft.md#numpy.fft.fft "numpy.fft.fft")**
    1차원 (정방향) FFT이며, [`ifft`](#numpy.fft.ifft "numpy.fft.ifft")는 그 역변환입니다

  **[`ifft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifft2.html)**
    2차원 역 FFT입니다.

  **[`ifftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifftn.html)**
    n차원 역 FFT입니다.

  참고 사항

  입력 매개변수 *n*이 입력의 크기보다 크면 끝에 0을 덧붙여 입력을 채웁니다. 이것이 일반적인 방식이지만 뜻밖의 결과가 나올 수 있습니다. 다른 방식으로 채우려면 [`ifft`](#numpy.fft.ifft "numpy.fft.ifft")를 호출하기 전에 수행해야 합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.fft.ifft([0, 4, 0, 0])
  array([ 1.+0.j,  0.+1.j, -1.+0.j,  0.-1.j]) # may vary
  ```

  무작위 위상을 갖는 대역 제한 신호를 만들어 그립니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> t = np.arange(400)
  >>> n = np.zeros((400,), dtype=np.complex128)
  >>> n[40:60] = np.exp(1j*np.random.uniform(0, 2*np.pi, (20,)))
  >>> s = np.fft.ifft(n)
  >>> plt.plot(t, s.real, label='real')
  [<matplotlib.lines.Line2D object at ...>]
  >>> plt.plot(t, s.imag, '--', label='imaginary')
  [<matplotlib.lines.Line2D object at ...>]
  >>> plt.legend()
  <matplotlib.legend.Legend object at ...>
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-fft-ifft-1.png.webp](../../../../numpy/_images/numpy-fft-ifft-1.png.webp)
