<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.asarray.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.asarray

**numpy.asarray(*a*, *dtype=None*, *order=None*, *, *device=None*, *copy=None*, *like=None*)**
  입력을 배열로 변환합니다.

  **매개변수:**
    **a : array_like**
      배열로 변환할 수 있는 임의의 형태의 입력 데이터입니다. 리스트, 튜플의 리스트, 튜플, 튜플의 튜플, 리스트의 튜플, ndarray가 포함됩니다.

    **dtype : data-type, optional**
      기본적으로 입력 데이터에서 데이터 타입을 추론합니다.

    **order : {‘C’, ‘F’, ‘A’, ‘K’}, optional**
      출력의 메모리 레이아웃입니다. ‘C’는 행 우선 레이아웃(C 스타일), ‘F’는 열 우선 레이아웃(Fortran 스타일)을 만듭니다. ‘C’와 ‘F’는 출력 형식을 보장하기 위해 필요하면 복사합니다. ‘A’(any)는 입력 a가 비연속이거나 Fortran 연속이면 ‘F’와 동등하고, 그렇지 않으면 ‘C’와 동등합니다. ‘C’나 ‘F’와 달리 ‘A’는 결과가 연속임을 보장하지 않습니다. ‘K’(keep)가 기본값이며 출력에서 입력 순서를 유지합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 `None`입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

    **copy : bool, 선택 사항**
      `True`이면 객체를 복사합니다. `None`이면 필요한 경우에만, 즉 `__array__`가 복사본을 반환하거나, obj가 중첩된 시퀀스이거나, 다른 요구 사항(`dtype`, `order` 등)을 충족하는 데 복사가 필요한 경우에만 객체를 복사합니다. `False`이면 복사를 피할 수 없을 때 `ValueError`가 발생합니다. 기본값은 `None`입니다.

      버전 2.0.0에 추가.

    **like : array_like, optional**
      NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      `a`를 배열로 해석한 것입니다. 입력이 이미 dtype과 순서가 일치하는 ndarray이면 복사하지 않습니다. `a`가 ndarray의 서브클래스이면 기본 클래스 ndarray를 반환합니다.

  더 보기

  **[`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")**
    서브클래스를 그대로 통과시키는 비슷한 함수입니다.

  **[`ascontiguousarray`](https://numpy.org/doc/2.5/reference/generated/numpy.ascontiguousarray.html#numpy.ascontiguousarray "(numpyref에서)")**
    입력을 연속 배열로 변환합니다.

  **[`asfortranarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asfortranarray.html#numpy.asfortranarray "(numpyref에서)")**
    입력을 열 우선 메모리 순서의 ndarray로 변환합니다.

  **[`asarray_chkfinite`](https://numpy.org/doc/2.5/reference/generated/numpy.asarray_chkfinite.html#numpy.asarray_chkfinite "(numpyref에서)")**
    입력에 NaN과 Inf가 있는지 검사하는 비슷한 함수입니다.

  **[`fromiter`](https://numpy.org/doc/2.5/reference/generated/numpy.fromiter.html#numpy.fromiter "(numpyref에서)")**
    이터레이터에서 배열을 생성합니다.

  **[`fromfunction`](numpy.fromfunction.md#numpy.fromfunction "numpy.fromfunction")**
    격자 위치에서 함수를 실행하여 배열을 생성합니다.

  예제

  리스트를 배열로 변환합니다.

  ```python
  >>> a = [1, 2]
  >>> import numpy as np
  >>> np.asarray(a)
  array([1, 2])
  ```

  기존 배열은 복사되지 않습니다.

  ```python
  >>> a = np.array([1, 2])
  >>> np.asarray(a) is a
  True
  ```

  [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype")을 설정하면 dtype이 일치하지 않는 경우에만 배열이 복사됩니다.

  ```python
  >>> a = np.array([1, 2], dtype=np.float32)
  >>> np.shares_memory(np.asarray(a, dtype=np.float32), a)
  True
  >>> np.shares_memory(np.asarray(a, dtype=np.float64), a)
  False
  ```

  [`asanyarray`](https://numpy.org/doc/2.5/reference/generated/numpy.asanyarray.html#numpy.asanyarray "(numpyref에서)")와 달리 ndarray 서브클래스는 그대로 통과되지 않습니다.

  ```python
  >>> issubclass(np.recarray, np.ndarray)
  True
  >>> a = np.array([(1., 2), (3., 4)], dtype='f4,i4').view(np.recarray)
  >>> np.asarray(a) is a
  False
  >>> np.asanyarray(a) is a
  True
  ```
