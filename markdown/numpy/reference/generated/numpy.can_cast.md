<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.can_cast.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.can_cast

**numpy.can_cast(*from_*, *to*, *casting='safe'*)**
  캐스팅 규칙에 따라 데이터 타입 간 캐스팅이 가능하면 True를 반환합니다.

  **매개변수:**
    **from_ : dtype, dtype 지정자, NumPy 스칼라 또는 배열**
      캐스팅할 원본 데이터 타입, NumPy 스칼라 또는 배열입니다.

    **to : dtype 또는 dtype 지정자**
      캐스팅할 대상 데이터 타입입니다.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘unsafe’}, 선택 사항**
      어떤 종류의 데이터 캐스팅이 일어날 수 있는지 제어합니다.

      - ‘no’는 데이터 타입을 전혀 캐스팅하지 않아야 한다는 뜻입니다.
      - ‘equiv’는 바이트 순서 변경만 허용한다는 뜻입니다.
      - ‘safe’는 값을 보존할 수 있는 캐스팅만 허용한다는 뜻입니다.
      - ‘same_kind’는 안전한 캐스팅이나 float64에서 float32로의 변환처럼 같은 종류 안의 캐스팅만 허용한다는 뜻입니다.
      - ‘unsafe’는 모든 데이터 변환을 허용한다는 뜻입니다.

  **반환값:**
    **out : bool**
      캐스팅 규칙에 따라 캐스팅할 수 있으면 True입니다.

  더 보기

  **[`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype"), [`result_type`](numpy.result_type.md#numpy.result_type "numpy.result_type")**

  참고 사항

  버전 2.0에서 변경: 이 함수는 더 이상 Python 스칼라를 지원하지 않으며, 0차원 배열과 NumPy 스칼라에 값 기반 로직을 적용하지 않습니다.

  예제

  기본 예제

  ```python
  >>> import numpy as np
  >>> np.can_cast(np.int32, np.int64)
  True
  >>> np.can_cast(np.float64, complex)
  True
  >>> np.can_cast(complex, float)
  False
  ```

  ```python
  >>> np.can_cast('i8', 'f8')
  True
  >>> np.can_cast('i8', 'f4')
  False
  >>> np.can_cast('i4', 'S4')
  False
  ```
