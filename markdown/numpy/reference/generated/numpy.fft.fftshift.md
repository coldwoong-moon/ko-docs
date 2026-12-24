<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.fft.fftshift.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.fft.fftshift

**numpy.fft.fftshift(*x*, *axes=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/fft/_helper.py#L19-L74)**
  주파수가 0인 성분을 스펙트럼의 중앙으로 옮깁니다.

  이 함수는 나열된 모든 축(기본값은 모든 축)에 대해 절반 공간을 서로 바꿉니다. `y[0]`은 `len(x)`가 짝수일 때만 나이퀴스트 성분이라는 점에 유의하십시오.

  **매개변수:**
    **x : array_like**
      입력 배열.

    **axes : int 또는 형상 튜플, optional**
      이동할 축입니다. 기본값은 None이며, 모든 축을 이동합니다.

  **반환값:**
    **y : ndarray**
      이동된 배열입니다.

  더 보기

  **[`ifftshift`](https://numpy.org/doc/2.5/reference/generated/numpy.fft.ifftshift.html)**
    [`fftshift`](#numpy.fft.fftshift "numpy.fft.fftshift")의 역입니다.

  예제

  ```python
  >>> import numpy as np
  >>> freqs = np.fft.fftfreq(10, 0.1)
  >>> freqs
  array([ 0.,  1.,  2., ..., -3., -2., -1.])
  >>> np.fft.fftshift(freqs)
  array([-5., -4., -3., -2., -1.,  0.,  1.,  2.,  3.,  4.])
  ```

  두 번째 축을 따라서만 영주파수 성분을 이동합니다.

  ```python
  >>> freqs = np.fft.fftfreq(9, d=1./9).reshape(3, 3)
  >>> freqs
  array([[ 0.,  1.,  2.],
         [ 3.,  4., -4.],
         [-3., -2., -1.]])
  >>> np.fft.fftshift(freqs, axes=(1,))
  array([[ 2.,  0.,  1.],
         [-4.,  3.,  4.],
         [-1., -3., -2.]])
  ```
