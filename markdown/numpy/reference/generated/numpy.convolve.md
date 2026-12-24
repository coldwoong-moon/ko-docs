<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.convolve.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.convolve

**numpy.convolve(*a*, *v*, *mode='full'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L801-L898)**
  두 1차원 시퀀스의 이산 선형 합성곱을 반환합니다.

  합성곱 연산자는 신호 처리에서 흔히 볼 수 있으며, 선형 시불변 시스템이 신호에 미치는 영향을 모델링합니다 [[1]](#r95849f33d2b1-1). 확률론에서 독립인 두 확률 변수의 합은 각 분포의 합성곱에 따라 분포합니다.

  *v*가 *a*보다 길면 계산 전에 두 배열을 맞바꿉니다.

  **매개변수:**
    **a : (N,) array_like**
      첫 번째 1차원 입력 배열입니다.

    **v : (M,) array_like**
      두 번째 1차원 입력 배열입니다.

    **mode : {‘full’, ‘valid’, ‘same’}, optional**
      **‘full’:**
        기본 모드는 ‘full’입니다. 겹치는 모든 지점에서의 합성곱을 반환하며 출력 형상은 (N+M-1,)입니다. 합성곱의 양 끝점에서는 신호가 완전히 겹치지 않으므로 경계 효과가 나타날 수 있습니다.

      **‘same’:**
        ‘same’ 모드는 길이가 `max(M, N)`인 출력을 반환합니다. 경계 효과는 여전히 나타납니다.

      **‘valid’:**
        ‘valid’ 모드는 길이가 `max(M, N) - min(M, N) + 1`인 출력을 반환합니다. 합성곱 결과는 신호가 완전히 겹치는 지점에 대해서만 주어집니다. 신호 경계 밖의 값은 영향을 주지 않습니다.

  **반환값:**
    **out : ndarray**
      *a*와 *v*의 이산 선형 합성곱입니다.

  더 보기

  **[`scipy.signal.fftconvolve`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.fftconvolve.html)**
    고속 푸리에 변환을 사용하여 두 배열의 합성곱을 계산합니다.

  **[`scipy.linalg.toeplitz`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.linalg.toeplitz.html)**
    합성곱 연산자를 구성하는 데 사용합니다.

  **[`polymul`](https://numpy.org/doc/2.5/reference/generated/numpy.polymul.html#numpy.polymul "(numpyref에서)")**
    다항식 곱셈입니다. convolve와 출력이 같지만 poly1d 객체도 입력으로 받습니다.

  참고 사항

  이산 합성곱 연산은 다음과 같이 정의됩니다.

  \[(a * v)_n = \sum_{m = -\infty}^{\infty} a_m v_{n - m}\]

  적절한 패딩을 한 뒤에는(순환 합성곱을 방지하려면 패딩이 필요합니다) 시간/공간에서의 합성곱 \(x(t) * y(t)\)가 푸리에 영역에서의 곱셈 \(X(f) Y(f)\)와 동등함을 보일 수 있습니다. 곱셈이 합성곱보다 효율적(빠름)이므로, [`scipy.signal.fftconvolve`](https://docs.scipy.org/doc/scipy/reference/generated/scipy.signal.fftconvolve.html) 함수는 FFT를 활용하여 큰 데이터 세트의 합성곱을 계산합니다.

  참고 문헌

  [[1](#id1)]

  Wikipedia, “Convolution”,
  <https://en.wikipedia.org/wiki/Convolution>

  예제

  합성곱 연산자가 두 번째 배열을 뒤집은 다음 두 배열을 서로 “미끄러뜨리는” 방식에 유의하세요.

  ```python
  >>> import numpy as np
  >>> np.convolve([1, 2, 3], [0, 1, 0.5])
  array([0. , 1. , 2.5, 4. , 1.5])
  ```

  합성곱의 가운데 값만 반환합니다. 0을 고려하는 경계 효과가 포함됩니다.

  ```python
  >>> np.convolve([1,2,3],[0,1,0.5], 'same')
  array([1. ,  2.5,  4. ])
  ```

  두 배열의 길이가 같으므로 완전히 겹치는 위치는 하나뿐입니다.

  ```python
  >>> np.convolve([1,2,3],[0,1,0.5], 'valid')
  array([2.5])
  ```
