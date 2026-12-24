<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.finfo.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.finfo

**class numpy.finfo(*dtype*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/getlimits.py)**
  부동소수점 타입의 머신 한계입니다.

  **매개변수:**
    **dtype : float, dtype 또는 인스턴스**
      정보를 얻을 부동소수점 또는 복소수 부동소수점 데이터 타입의 종류입니다.

  **어트리뷰트:**
    **bits : int**
      타입이 차지하는 비트 수입니다.

    **dtype : dtype**
      [`finfo`](#numpy.finfo "numpy.finfo")가 정보를 반환하는 대상 dtype을 반환합니다. 복소수 입력의 경우 반환되는 dtype은 그 실수부와 허수부에 해당하는 `float*` dtype입니다.

    **eps : float**
      1.0과, 1.0보다 크면서 표현 가능한 가장 작은 다음 부동소수점 수의 차이입니다. 예를 들어 IEEE-754 표준의 64비트 이진 부동소수점에서 `eps = 2**-52`이며, 약 2.22e-16입니다.

    **epsneg : float**
      1.0과, 1.0보다 작으면서 표현 가능한 바로 다음 부동소수점 수의 차이입니다. 예를 들어 IEEE-754 표준의 64비트 이진 부동소수점에서 `epsneg = 2**-53`이며, 약 1.11e-16입니다.

    **iexp : int**
      부동소수점 표현의 지수 부분에 있는 비트 수입니다.

    **machep : int**
      *eps*를 산출하는 지수입니다.

    **max : 해당 타입의 부동소수점 수**
      표현 가능한 가장 큰 수입니다.

    **maxexp : int**
      오버플로를 일으키는 밑(2)의 가장 작은 양의 거듭제곱입니다. C 표준의 MAX_EXP에 해당합니다.

    **min : 해당 타입의 부동소수점 수**
      표현 가능한 가장 작은 수이며, 일반적으로 `-max`입니다.

    **minexp : int**
      가수에 선행 0이 없다는 조건을 만족하는 밑(2)의 가장 작은 음의 거듭제곱입니다. C 표준의 MIN_EXP - 1에 해당합니다.

    **negep : int**
      *epsneg*를 산출하는 지수입니다.

    **nexp : int**
      부호와 바이어스를 포함한 지수의 비트 수입니다.

    **nmant : int**
      가수의 명시적 비트 수입니다(정규화된 수의 암시적 선행 비트는 제외합니다).

    **precision : int**
      이 종류의 부동소수점이 정밀하게 나타내는 대략적인 십진 자릿수입니다.

    **resolution : 해당 타입의 부동소수점 수**
      이 타입의 대략적인 십진 분해능, 즉 `10**-precision`입니다.

    **tiny : float**
      *smallest_normal*의 별칭이며, 이전 버전과의 호환성을 위해 유지됩니다.

    **smallest_normal : float**
      IEEE-754에 따라 가수의 선행 비트가 1인 가장 작은 양의 부동소수점 수입니다(참고 사항을 보십시오).

    **smallest_subnormal : float**
      IEEE-754에 따라 가수의 선행 비트가 0인 가장 작은 양의 부동소수점 수입니다.

  더 보기

  **[`iinfo`](https://numpy.org/doc/2.5/reference/generated/numpy.iinfo.html)**
    정수 데이터 타입에 대한 동등한 함수입니다.

  **[`spacing`](https://numpy.org/doc/2.5/reference/generated/numpy.spacing.html)**
    어떤 값과 가장 가까운 인접한 수 사이의 거리입니다

  **[`nextafter`](https://numpy.org/doc/2.5/reference/generated/numpy.nextafter.html)**
    x1에서 x2 방향으로 다음에 오는 부동소수점 값입니다

  참고 사항

  NumPy 개발자를 위한 안내: 이것을 모듈 수준에서 인스턴스화하지 마십시오. 이 매개변수들의 최초 계산은 비용이 크고 임포트 시간에 나쁜 영향을 줍니다. 이 객체들은 캐시되므로 함수 안에서 `finfo()`를 반복해서 호출하는 것은 문제가 되지 않습니다.

  `smallest_normal`은 실제로 NumPy 부동소수점 타입에서 표현 가능한 가장 작은 양수 값이 아니라는 점에 유의하십시오. IEEE-754 표준에서와 같이 [[1]](#r2ee89c7f792a-1) NumPy 부동소수점 타입은 0과 `smallest_normal` 사이의 간격을 메우기 위해 비정규 수(subnormal number)를 사용합니다. 그러나 비정규 수는 정밀도가 크게 떨어질 수 있습니다 [[2]](#r2ee89c7f792a-2).

  `longdouble`의 표현은 플랫폼마다 다릅니다. 대부분의 플랫폼에서는 IEEE 754 binary128(4배 정밀도) 또는 binary64-extended(80비트 확장 정밀도)입니다. PowerPC 시스템에서는 IBM double-double 형식(float64 값 두 개의 쌍)을 사용할 수 있으며, 이 형식은 정밀도와 범위에서 특수한 특성을 갖습니다.

  이 함수는 복소수 데이터 타입에도 사용할 수 있습니다. 이 경우 출력은 대응하는 실수 부동소수점 타입의 출력과 같습니다(예: numpy.finfo(numpy.csingle)은 numpy.finfo(numpy.single)과 같습니다). 다만 이 출력은 실수부와 허수부 각각에 대해 성립합니다.

  참고 문헌

  [[1](#id1)]

  IEEE Standard for Floating-Point Arithmetic, IEEE Std 754-2008,
  pp.1-70, 2008, <https://doi.org/10.1109/IEEESTD.2008.4610935>

  [[2](#id2)]

  Wikipedia, “Denormal Numbers”,
  <https://en.wikipedia.org/wiki/Denormal_number>

  예제

  ```python
  >>> import numpy as np
  >>> np.finfo(np.float64).dtype
  dtype('float64')
  >>> np.finfo(np.complex64).dtype
  dtype('float32')
  ```
