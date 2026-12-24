<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ptp.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ptp

**numpy.ptp(*a*, *axis=None*, *out=None*, *keepdims=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2959-L3041)**
  축을 따른 값의 범위(최댓값 - 최솟값)입니다.

  함수의 이름은 ‘peak to peak’의 머리글자에서 유래했습니다.

  경고

  [`ptp`](#numpy.ptp "numpy.ptp")는 배열의 데이터 타입을 유지합니다. 즉, n비트 부호 있는 정수(예: [`numpy.int8`](../arrays.scalars.md#numpy.int8 "numpy.int8"), [`numpy.int16`](../arrays.scalars.md#numpy.int16 "numpy.int16") 등) 입력에 대한 반환값도 n비트 부호 있는 정수입니다. 이 경우 `2**(n-1)-1`보다 큰 최대-최소 차이 값은 음수 값으로 반환됩니다. 해결 방법이 포함된 예제가 아래에 있습니다.

  **매개변수:**
    **a : array_like**
      입력 값입니다.

    **axis : None or int or tuple of ints, optional**
      최댓값과 최솟값을 찾을 축입니다. 기본적으로 배열을 평탄화합니다. *axis*는 음수일 수 있으며, 이 경우 마지막 축에서 첫 번째 축 방향으로 셉니다. 정수의 튜플이면 이전처럼 단일 축이나 모든 축이 아니라 여러 축에 대해 축소를 수행합니다.

    **out : array_like**
      결과를 넣을 대체 출력 배열입니다. 예상 출력과 형상과 버퍼 길이가 같아야 하지만, 출력값의 타입은 필요하면 캐스팅됩니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`ptp`](#numpy.ptp "numpy.ptp") 메서드로 전달되지 않지만, 기본값이 아닌 값은 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

  **반환값:**
    **ptp : ndarray or scalar**
      주어진 배열의 범위입니다. 배열이 1차원이면 *scalar*이고, 그렇지 않으면 주어진 축을 따라 구한 결과를 담은 새 배열입니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([[4, 9, 2, 10],
  ...               [6, 9, 7, 12]])
  ```

  ```python
  >>> np.ptp(x, axis=1)
  array([8, 6])
  ```

  ```python
  >>> np.ptp(x, axis=0)
  array([2, 0, 5, 2])
  ```

  ```python
  >>> np.ptp(x)
  10
  ```

  이 예제는 입력이 부호 있는 정수의 배열일 때 음수 값이 반환될 수 있음을 보여 줍니다.

  ```python
  >>> y = np.array([[1, 127],
  ...               [0, 127],
  ...               [-1, 127],
  ...               [-2, 127]], dtype=np.int8)
  >>> np.ptp(y, axis=1)
  array([ 126,  127, -128, -127], dtype=int8)
  ```

  해결 방법은 *view()* 메서드를 사용해 결과를 비트 너비가 같은 부호 없는 정수로 보는 것입니다.

  ```python
  >>> np.ptp(y, axis=1).view(np.uint8)
  array([126, 127, 128, 129], dtype=uint8)
  ```
