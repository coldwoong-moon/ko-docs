<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.prod.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.prod

**numpy.prod(*a*, *axis=None*, *dtype=None*, *out=None*, *keepdims=<no value>*, *initial=<no value>*, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L3325-L3443)**
  주어진 축에 대한 배열 요소의 곱을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

    **axis : None or int or tuple of ints, optional**
      곱을 수행할 축입니다. 기본값인 axis=None은 입력 배열에 있는 모든 요소의 곱을 계산합니다. axis가 음수이면 마지막 축에서 첫 번째 축 방향으로 셉니다.

      axis가 정수의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 튜플에 지정된 모든 축에 대해 곱을 수행합니다.

    **dtype : dtype, 선택 사항**
      반환되는 배열과 요소를 곱하는 누산기의 타입입니다. *a*가 기본 플랫폼 정수보다 정밀도가 낮은 정수 dtype이 아니면 기본적으로 *a*의 dtype을 사용합니다. 그보다 정밀도가 낮은 경우, *a*에 부호가 있으면 플랫폼 정수를 사용하고, *a*에 부호가 없으면 플랫폼 정수와 정밀도가 같은 부호 없는 정수를 사용합니다.

    **out : ndarray, optional**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하지만, 출력값의 타입은 필요하면 캐스팅됩니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`prod`](#numpy.prod "numpy.prod") 메서드로 전달되지 않지만, 기본값이 아닌 값은 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **initial : scalar, optional**
      이 곱의 시작 값입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

    **where : array_like of bool, optional**
      곱에 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

  **반환값:**
    **product_along_axis : ndarray, 위의 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype") 매개변수 참고. : ndarray, 참고**
      *a*에서 지정한 축을 제거한 형상의 배열입니다. *out*을 지정하면 그에 대한 참조를 반환합니다.

  더 보기

  **[`ndarray.prod`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.prod.html#numpy.ndarray.prod "(numpyref에서)")**
    동등한 메서드

  **[출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)**

  참고 사항

  정수 타입을 사용하면 산술은 모듈로 연산이며, 오버플로가 발생해도 오류가 발생하지 않습니다. 즉, 32비트 플랫폼에서는 다음과 같습니다.

  ```python
  >>> x = np.array([536870910, 536870910, 536870910, 536870910])
  >>> np.prod(x)
  16 # may vary
  ```

  빈 배열의 곱은 항등원 1입니다.

  ```python
  >>> np.prod([])
  1.0
  ```

  예제

  기본적으로 모든 요소의 곱을 계산합니다.

  ```python
  >>> import numpy as np
  >>> np.prod([1.,2.])
  2.0
  ```

  입력 배열이 2차원인 경우에도 마찬가지입니다.

  ```python
  >>> a = np.array([[1., 2.], [3., 4.]])
  >>> np.prod(a)
  24.0
  ```

  하지만 곱할 축을 지정할 수도 있습니다.

  ```python
  >>> np.prod(a, axis=1)
  array([  2.,  12.])
  >>> np.prod(a, axis=0)
  array([3., 8.])
  ```

  또는 포함할 특정 요소를 선택할 수 있습니다.

  ```python
  >>> np.prod([1., np.nan, 3.], where=[True, False, True])
  3.0
  ```

  *x*의 타입이 부호 없는 타입이면 출력 타입은 부호 없는 플랫폼 정수입니다.

  ```python
  >>> x = np.array([1, 2, 3], dtype=np.uint8)
  >>> np.prod(x).dtype == np.uint
  True
  ```

  *x*가 부호 있는 정수 타입이면 출력 타입은 기본 플랫폼 정수입니다.

  ```python
  >>> x = np.array([1, 2, 3], dtype=np.int8)
  >>> np.prod(x).dtype == int
  True
  ```

  1이 아닌 값으로 곱을 시작할 수도 있습니다.

  ```python
  >>> np.prod([1, 2], initial=5)
  10
  ```
