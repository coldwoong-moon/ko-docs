<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.random.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.random

**Generator.random(*size=None*, *dtype=np.float64*, *out=None*)**
  반열린 구간 [0.0, 1.0)의 무작위 부동소수점 수를 반환합니다.

  결과는 명시된 구간의 “연속 균등” 분포에서 나옵니다. \(Unif[a, b), b > a\)에서 표본을 추출하려면 [`uniform`](numpy.random.Generator.uniform.md#numpy.random.Generator.uniform "numpy.random.Generator.uniform")을 사용하거나, [`random`](#numpy.random.Generator.random "numpy.random.Generator.random")의 출력에 `(b - a)`를 곱하고 `a`를 더하십시오:

  ```python
  (b - a) * random() + a
  ```

  **매개변수:**
    **size : int or tuple of ints, optional**
      출력 형상입니다. 주어진 형상이 예를 들어 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. 기본값은 None이며, 이 경우 값 하나를 반환합니다.

    **dtype : dtype, 선택 사항**
      원하는 결과의 dtype이며, *float64*와 *float32*만 지원합니다. 바이트 순서는 네이티브여야 합니다. 기본값은 np.float64입니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. size가 None이 아니면 제공한 size와 형상이 같아야 하고 출력값의 타입과 일치해야 합니다.

  **반환값:**
    **out : float or ndarray of floats**
      형상이 *size*인 임의 부동소수점 수의 배열입니다(`size=None`이면 예외이며, 이 경우 단일 float를 반환합니다).

  더 보기

  **[`uniform`](numpy.random.Generator.uniform.md#numpy.random.Generator.uniform "numpy.random.Generator.uniform")**
    매개변수화된 균등 분포에서 표본을 추출합니다.

  예제

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.random()
  0.47108547995356098 # random
  >>> type(rng.random())
  <class 'float'>
  >>> rng.random((5,))
  array([ 0.30220482,  0.86820401,  0.1654503 ,  0.11659149,  0.54323428]) # random
  ```

  [-5, 0)에서 추출한 난수의 3 x 2 배열입니다.

  ```python
  >>> 5 * rng.random((3, 2)) - 5
  array([[-3.99149989, -0.52338984], # random
         [-2.99091858, -0.79479508],
         [-1.23204345, -1.75224494]])
  ```
