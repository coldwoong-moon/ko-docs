<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.arctan2.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.arctan2

**numpy.arctan2(*x1*, *x2*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  사분면을 올바르게 선택하여 `x1/x2`의 아크탄젠트를 요소별로 계산합니다.

  사분면(즉, 분지)은 `arctan2(x1, x2)`가 원점에서 끝나고 점 (1,0)을 지나는 반직선과 원점에서 끝나고 점 (*x2*, *x1*)을 지나는 반직선 사이의 부호 있는 라디안 각도가 되도록 선택됩니다. (역할이 뒤바뀐 점에 유의하세요. “*y* 좌표”가 함수의 첫 번째 매개변수이고 “*x* 좌표”가 두 번째입니다.) IEEE 규약에 따라 이 함수는 *x2* = +/-0인 경우와, *x1*과 *x2* 중 하나 또는 둘 다 +/-inf인 경우에도 정의됩니다(구체적인 값은 참고 사항 참조).

  이 함수는 복소수 값 인수에는 정의되지 않습니다. 복소수 값의 이른바 편각을 구하려면 [`angle`](https://numpy.org/doc/2.5/reference/generated/numpy.angle.html#numpy.angle "(numpyref에서)")을 사용하세요.

  **매개변수:**
    **x1 : array_like, 실수 값**
      *y* 좌표입니다.

    **x2 : array_like, 실수 값**
      *x* 좌표입니다. `x1.shape != x2.shape`이면 공통 형상(출력의 형상이 됨)으로 브로드캐스트할 수 있어야 합니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **angle : ndarray**
      `[-pi, pi]` 범위의 라디안 각도 배열입니다. *x1*과 *x2*가 모두 스칼라이면 스칼라입니다.

  더 보기

  **[`arctan`](https://numpy.org/doc/2.5/reference/generated/numpy.arctan.html#numpy.arctan "(numpyref에서)"), [`tan`](numpy.tan.md#numpy.tan "numpy.tan"), [`angle`](https://numpy.org/doc/2.5/reference/generated/numpy.angle.html#numpy.angle "(numpyref에서)")**

  참고 사항

  *arctan2*는 기반 C 라이브러리의 [`atan2`](https://numpy.org/doc/2.5/reference/generated/numpy.atan2.html#numpy.atan2 "(numpyref에서)") 함수와 동일합니다. C 표준에는 다음과 같은 특수 값이 정의되어 있습니다. [[1]](#r73eacd397847-1)

  | *x1* | *x2* | *arctan2(x1,x2)* |
  | --- | --- | --- |
  | +/- 0 | +0 | +/- 0 |
  | +/- 0 | -0 | +/- pi |
  | > 0 | +/-inf | +0 / +pi |
  | < 0 | +/-inf | -0 / -pi |
  | +/-inf | +inf | +/- (pi/4) |
  | +/-inf | -inf | +/- (3*pi/4) |

  +0과 -0은 서로 다른 부동소수점 수이며, +inf와 -inf도 마찬가지라는 점에 유의하세요.

  참고 문헌

  [[1](#id1)]

  ISO/IEC standard 9899:1999, “Programming language C.”

  예제

  서로 다른 사분면에 있는 네 점을 살펴봅니다.

  ```python
  >>> import numpy as np
  >>> x = np.array([-1, +1, +1, -1])
  >>> y = np.array([-1, -1, +1, +1])
  >>> np.arctan2(y, x) * 180 / np.pi
  array([-135.,  -45.,   45.,  135.])
  ```

  매개변수의 순서에 유의하세요. [`arctan2`](#numpy.arctan2 "numpy.arctan2")는 *x2* = 0일 때와 다른 여러 특수한 점에서도 정의되며, `[-pi, pi]` 범위의 값을 얻습니다.

  ```python
  >>> np.arctan2([1., -1.], [0., 0.])
  array([ 1.57079633, -1.57079633])
  >>> np.arctan2([0., 0., np.inf], [+0., -0., np.inf])
  array([0.        , 3.14159265, 0.78539816])
  ```
