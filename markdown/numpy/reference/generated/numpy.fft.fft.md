<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.fft.fft.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.fft.fft

**numpy.fft.fft(*a*, *n=None*, *axis=-1*, *norm=None*, *out=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/fft/_pocketfft.py#L120-L216)**
  1차원 이산 푸리에 변환을 계산합니다.

  이 함수는 효율적인 고속 푸리에 변환(FFT) 알고리즘을 사용하여 1차원 *n*점 이산 푸리에 변환(DFT)을 계산합니다 [[CT]](#r8913bc1f0021-ct).

  **매개변수:**
    **a : array_like**
      입력 배열이며, 복소수일 수 있습니다.

    **n : int, optional**
      출력에서 변환된 축의 길이입니다. *n*이 입력의 길이보다 작으면 입력을 잘라 냅니다. 더 크면 입력을 0으로 채웁니다. *n*이 주어지지 않으면 *axis*로 지정한 축을 따른 입력의 길이를 사용합니다.

    **axis : int, optional**
      FFT를 계산할 축입니다. 주어지지 않으면 마지막 축을 사용합니다.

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
    DFT의 정의와 사용하는 규약을 설명합니다.

  **[`ifft`](numpy.fft.ifft.md#numpy.fft.ifft "numpy.fft.ifft")**
    [`fft`](#numpy.fft.fft "numpy.fft.fft")의 역변환입니다.

  **[`fft2`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.fft2.html)**
    2차원 FFT입니다.

  **[`fftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.fftn.html)**
    *n*차원 FFT입니다.

  **[`rfftn`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.rfftn.html)**
    실수 입력의 *n*차원 FFT입니다.

  **[`fftfreq`](numpy.fft.fftfreq.md#numpy.fft.fftfreq "numpy.fft.fftfreq")**
    주어진 FFT 매개변수에 대한 주파수 구간입니다.

  참고 사항

  FFT(고속 푸리에 변환)는 계산되는 항들의 대칭성을 이용하여 이산 푸리에 변환(DFT)을 효율적으로 계산하는 방법을 가리킵니다. 대칭성은 *n*이 2의 거듭제곱일 때 가장 높으므로, 변환은 이런 크기에서 가장 효율적입니다.

  DFT의 정의와 이 구현에서 사용하는 규약은 [`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft") 모듈의 문서에 있습니다.

  참고 문헌

  [[CT](#id1)]

  Cooley, James W., and John W. Tukey, 1965, “An algorithm for the
  machine calculation of complex Fourier series,” *Math. Comput.*
  19: 297-301.

  예제

  ```python
  >>> import numpy as np
  >>> np.fft.fft(np.exp(2j * np.pi * np.arange(8) / 8))
  array([-2.33486982e-16+1.14423775e-17j,  8.00000000e+00-1.25557246e-15j,
          2.33486982e-16+2.33486982e-16j,  0.00000000e+00+1.22464680e-16j,
         -1.14423775e-17+2.33486982e-16j,  0.00000000e+00+5.20784380e-16j,
          1.14423775e-17+1.14423775e-17j,  0.00000000e+00+1.22464680e-16j])
  ```

  이 예제에서 실수 입력의 FFT는 [`numpy.fft`](../routines.fft.md#module-numpy.fft "numpy.fft") 문서에서 설명한 대로 에르미트(Hermitian)입니다. 즉 실수부는 대칭이고 허수부는 반대칭입니다.

  ```python
  >>> import matplotlib.pyplot as plt
  >>> t = np.arange(256)
  >>> sp = np.fft.fft(np.sin(t))
  >>> freq = np.fft.fftfreq(t.shape[-1])
  >>> _ = plt.plot(freq, sp.real, freq, sp.imag)
  >>> plt.show()
  ```

  ![../../../../../numpy/_images/numpy-fft-fft-1.png](../../../../numpy/_images/numpy-fft-fft-1.png)
