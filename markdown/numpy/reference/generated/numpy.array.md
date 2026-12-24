<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.array.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.array

**numpy.array(*object*, *dtype=None*, *, *copy=True*, *order='K'*, *subok=False*, *ndmin=0*, *ndmax=0*, *like=None*)**
  배열을 생성합니다.

  **매개변수:**
    **object : array_like**
      배열, 배열 인터페이스를 노출하는 임의의 객체, `__array__` 메서드가 배열을 반환하는 객체 또는 임의의 (중첩된) 시퀀스입니다. object가 스칼라이면 object를 담은 0차원 배열을 반환합니다.

    **dtype : data-type, optional**
      배열의 원하는 데이터 타입입니다. 지정하지 않으면 NumPy는 (필요하면 승격 규칙을 적용하여) 값을 표현할 수 있는 기본 `dtype`을 사용하려고 합니다.

    **copy : bool, 선택 사항**
      `True`(기본값)이면 배열 데이터를 복사합니다. `None`이면 `__array__`가 복사본을 반환하거나, obj가 중첩된 시퀀스이거나, 다른 요구 사항(`dtype`, `order` 등)을 충족하는 데 복사가 필요한 경우에만 복사합니다. 데이터의 복사는 모두 얕은 복사라는 점에 유의하세요. 즉, object dtype 배열의 경우 새 배열은 같은 객체를 가리킵니다. [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)")의 예제를 참고하세요. `False`이면 복사를 피할 수 없을 때 `ValueError`가 발생합니다. 기본값은 `True`입니다.

    **order : {‘K’, ‘A’, ‘C’, ‘F’}, optional**
      배열의 메모리 레이아웃을 지정합니다. object가 배열이 아니면 새로 생성되는 배열은 C 순서(행 우선)가 되며, ‘F’를 지정한 경우에는 Fortran 순서(열 우선)가 됩니다. object가 배열이면 다음이 성립합니다.

      | order | 복사하지 않음 | copy=True |
      | --- | --- | --- |
      | ‘K’ | 변경 없음 | F 및 C 순서 유지, 그 밖에는 가장 비슷한 순서 |
      | ‘A’ | 변경 없음 | 입력이 F이고 C가 아니면 F 순서, 그 밖에는 C 순서 |
      | ‘C’ | C order | C order |
      | ‘F’ | F 순서 | F 순서 |

      `copy=None`이고 다른 이유로 복사본이 만들어지면 결과는 `copy=True`인 경우와 같습니다. 다만 ‘A’에는 몇 가지 예외가 있으므로 참고 사항 절을 참고하세요. 기본 순서는 ‘K’입니다.

    **subok : bool, 선택 사항**
      True이면 서브클래스가 그대로 전달되고, 그렇지 않으면 반환되는 배열은 강제로 기본 클래스 배열이 됩니다(기본값).

    **ndmin : int, optional**
      결과 배열이 가져야 하는 최소 차원 수를 지정합니다. 이 요구 사항을 충족하기 위해 필요한 만큼 형상 앞에 1이 추가됩니다.

    **ndmax : int, optional**
      중첩된 시퀀스에서 형상을 추론할 때 만들 최대 차원 수를 지정합니다. 기본적으로(ndmax=0) NumPy는 모든 중첩 수준을 재귀적으로 탐색합니다(컴파일 시점 상수 `NPY_MAXDIMS`까지). `ndmax`를 설정하면 지정한 깊이에서 재귀를 멈추고, 더 깊이 중첩된 구조를 더 높은 차원의 배열로 승격하는 대신 객체로 보존합니다. 이 경우 `dtype=np.object_`가 필요합니다.

      버전 2.4.0에 추가.

    **like : array_like, optional**
      NumPy 배열이 아닌 배열을 만들 수 있게 하는 참조 객체입니다. `like`로 전달한 array-like가 `__array_function__` 프로토콜을 지원하면 결과는 그 프로토콜에 따라 정의됩니다. 이 경우 이 인수로 전달한 객체와 호환되는 배열 객체가 만들어집니다.

      버전 1.20.0에 추가.

  **반환값:**
    **out : ndarray**
      지정한 요구 사항을 충족하는 배열 객체입니다.

  더 보기

  **[`empty_like`](numpy.empty_like.md#numpy.empty_like "numpy.empty_like")**
    입력과 형상, 형이 같은 빈 배열을 반환합니다.

  **[`ones_like`](numpy.ones_like.md#numpy.ones_like "numpy.ones_like")**
    입력과 형상, 형이 같고 1로 채운 배열을 반환합니다.

  **[`zeros_like`](numpy.zeros_like.md#numpy.zeros_like "numpy.zeros_like")**
    입력과 형상, 형이 같고 0으로 채운 배열을 반환합니다.

  **[`full_like`](numpy.full_like.md#numpy.full_like "numpy.full_like")**
    입력과 형상이 같고 지정한 값으로 채운 새 배열을 반환합니다.

  **[`empty`](numpy.empty.md#numpy.empty "numpy.empty")**
    초기화되지 않은 새 배열을 반환합니다.

  **[`ones`](numpy.ones.md#numpy.ones "numpy.ones")**
    값을 1로 설정한 새 배열을 반환합니다.

  **[`zeros`](numpy.zeros.md#numpy.zeros "numpy.zeros")**
    값을 0으로 설정한 새 배열을 반환합니다.

  **[`full`](numpy.full.md#numpy.full "numpy.full")**
    주어진 형상에 지정한 값으로 채운 새 배열을 반환합니다.

  **[`copy`](numpy.copy.md#numpy.copy "numpy.copy")**
    주어진 객체의 배열 사본을 반환합니다.

  참고 사항

  order가 ‘A’이고 `object`가 ‘C’ 순서도 ‘F’ 순서도 아닌 배열이며 dtype 변경으로 복사가 강제되면, 결과의 순서가 예상과 달리 반드시 ‘C’가 되지는 않습니다. 이는 버그일 가능성이 큽니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.array([1, 2, 3])
  array([1, 2, 3])
  ```

  업캐스팅:

  ```python
  >>> np.array([1, 2, 3.0])
  array([ 1.,  2.,  3.])
  ```

  2차원 이상:

  ```python
  >>> np.array([[1, 2], [3, 4]])
  array([[1, 2],
         [3, 4]])
  ```

  최소 차원 2:

  ```python
  >>> np.array([1, 2, 3], ndmin=2)
  array([[1, 2, 3]])
  ```

  형을 지정한 경우:

  ```python
  >>> np.array([1, 2, 3], dtype=np.complex128)
  array([ 1.+0.j,  2.+0.j,  3.+0.j])
  ```

  둘 이상의 요소로 구성된 데이터 타입:

  ```python
  >>> x = np.array([(1,2),(3,4)],dtype=[('a','<i4'),('b','<i4')])
  >>> x['a']
  array([1, 3], dtype=int32)
  ```

  서브클래스에서 배열 생성:

  ```python
  >>> np.array(np.asmatrix('1 2; 3 4'))
  array([[1, 2],
         [3, 4]])
  ```

  ```python
  >>> np.array(np.asmatrix('1 2; 3 4'), subok=True)
  matrix([[1, 2],
          [3, 4]])
  ```

  `ndmax`로 최대 차원 수 제한:

  ```python
  >>> a = np.array([[1, 2], [3, 4]], dtype=np.object_, ndmax=2)
  >>> a
  array([[1, 2],
         [3, 4]], dtype=object)
  >>> a.shape
  (2, 2)
  ```

  ```python
  >>> b = np.array([[1, 2], [3, 4]], dtype=np.object_, ndmax=1)
  >>> b
  array([list([1, 2]), list([3, 4])], dtype=object)
  >>> b.shape
  (2,)
  ```
