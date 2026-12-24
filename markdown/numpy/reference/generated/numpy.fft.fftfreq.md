<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.fft.fftfreq.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.fft.fftfreq

**numpy.fft.fftfreq(*n*, *d=1.0*, *device=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/fft/_helper.py#L125-L177)**
  이산 푸리에 변환의 샘플 주파수를 반환합니다.

  반환되는 실수 배열 *f*는 주파수 구간의 중심을 표본 간격 단위당 사이클 수로 담습니다(시작은 0입니다). 예를 들어 표본 간격이 초 단위이면 주파수 단위는 사이클/초입니다.

  윈도 길이 *n*과 표본 간격 *d*가 주어지면 다음과 같습니다:

  ```python
  f = [0, 1, ...,   n/2-1,     -n/2, ..., -1] / (d*n)   if n is even
  f = [0, 1, ..., (n-1)/2, -(n-1)/2, ..., -1] / (d*n)   if n is odd
  ```

  **매개변수:**
    **n : int**
      윈도 길이입니다.

    **d : scalar, optional**
      표본 간격(표본 추출률의 역수)입니다. 기본값은 1입니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 `None`입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **f : ndarray**
      표본 주파수를 담은 길이 *n*의 배열입니다.

  예제

  ```python
  >>> import numpy as np
  >>> signal = np.array([-2, 8, 6, 4, 1, 0, 3, 5], dtype=np.float64)
  >>> fourier = np.fft.fft(signal)
  >>> n = signal.size
  >>> timestep = 0.1
  >>> freq = np.fft.fftfreq(n, d=timestep)
  >>> freq
  array([ 0.  ,  1.25,  2.5 , ..., -3.75, -2.5 , -1.25])
  ```
