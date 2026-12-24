<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.eye.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.eye

**numpy.eye(*N*, *M=None*, *k=0*, *dtype=<class 'float'>*, *order='C'*, *, *device=None*, *like=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_twodim_base_impl.py#L178-L250)**
  대각선에는 1이, 나머지에는 0이 있는 2차원 배열을 반환합니다.

  **매개변수:**
    **N : int**
      출력의 행 수입니다.

    **M : int, optional**
      출력의 열 수입니다. None이면 기본값은 *N*입니다.

    **k : int, optional**
      대각선의 인덱스입니다. 0(기본값)은 주대각선을, 양수 값은 위쪽 대각선을, 음수 값은 아래쪽 대각선을 가리킵니다.

    **dtype : data-type, optional**
      반환되는 배열의 데이터 타입입니다.

    **order : {‘C’, ‘F’}, optional**
      출력을 메모리에 행 우선(C 방식) 순서로 저장할지 열 우선(Fortran 방식) 순서로 저장할지를 지정합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      > NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **I : 형상이 (N,M)인 ndarray**
      값이 1인 *k*번째 대각선을 제외하고 모든 요소가 0인 배열입니다.

  더 보기

  **[`identity`](https://numpy.org/doc/2.5/reference/generated/numpy.identity.html#numpy.identity "(numpyref에서)")**
    (거의) 동등한 함수입니다

  **[`diag`](numpy.diag.md#numpy.diag "numpy.diag")**
    사용자가 지정한 1차원 배열로 만든 2차원 대각 배열입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.eye(2, dtype=np.int_)
  array([[1, 0],
         [0, 1]])
  >>> np.eye(3, k=1)
  array([[0.,  1.,  0.],
         [0.,  0.,  1.],
         [0.,  0.,  0.]])
  ```
