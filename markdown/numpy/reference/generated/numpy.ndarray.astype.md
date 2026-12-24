<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ndarray.astype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ndarray.astype

**ndarray.astype(*dtype*, *order='K'*, *casting='unsafe'*, *subok=True*, *copy=True*)**
  지정한 타입으로 캐스팅한 배열의 사본입니다.

  **매개변수:**
    **dtype : str or dtype**
      배열을 캐스팅할 타입 코드 또는 데이터 타입입니다.

    **order : {‘C’, ‘F’, ‘A’, ‘K’}, optional**
      결과의 메모리 레이아웃 순서를 제어합니다. ‘C’는 C 순서를, ‘F’는 Fortran 순서를 뜻합니다. ‘A’는 모든 배열이 Fortran 연속이면 ‘F’ 순서를, 그렇지 않으면 ‘C’ 순서를 뜻합니다. ‘K’는 배열 요소가 메모리에 나타나는 순서에 최대한 가까운 순서를 뜻합니다. 기본값은 ‘K’입니다.

    **casting : {‘no’, ‘equiv’, ‘safe’, ‘same_kind’, ‘same_value’, ‘unsafe’}, optional**
      어떤 종류의 데이터 캐스팅을 허용할지 제어합니다. 이전 버전과의 호환성을 위해 기본값은 ‘unsafe’입니다.

      - ‘no’는 데이터 타입을 전혀 캐스팅하지 않아야 한다는 뜻입니다.
      - ‘equiv’는 바이트 순서 변경만 허용한다는 뜻입니다.
      - ‘safe’는 값을 보존할 수 있는 캐스팅만 허용한다는 뜻입니다.
      - ‘same_kind’는 안전한 캐스팅이나 float64에서 float32로의 변환처럼 같은 종류 안의 캐스팅만 허용한다는 뜻입니다.
      - ‘unsafe’는 모든 데이터 변환을 허용한다는 뜻입니다.
      - ‘same_value’는 어떤 데이터 변환이든 할 수 있지만 값이 바뀌어서는 안 된다는 뜻입니다. 여기에는 부동소수점의 반올림이나 정수의 오버플로도 포함됩니다.

      버전 2.4에 추가: `'same_value'` 지원이 추가되었습니다.

    **subok : bool, 선택 사항**
      True이면 서브클래스가 그대로 전달되고(기본값), 그렇지 않으면 반환되는 배열이 기본 클래스 배열로 강제됩니다.

    **copy : bool, 선택 사항**
      기본적으로 astype은 항상 새로 할당한 배열을 반환합니다. 이 값을 false로 설정하고 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype"), *order*, *subok* 요구 사항이 충족되면 사본 대신 입력 배열을 반환합니다.

  **반환값:**
    **arr_t : ndarray**
      [`copy`](numpy.copy.md#numpy.copy "numpy.copy")가 False이고 입력 배열을 반환하기 위한 다른 조건이 충족되는 경우([`copy`](numpy.copy.md#numpy.copy "numpy.copy") 입력 매개변수의 설명 참고)를 제외하면, *arr_t*는 입력 배열과 형상이 같고 dtype과 순서가 [`dtype`](numpy.dtype.md#numpy.dtype "numpy.dtype"), *order*로 주어진 새 배열입니다.

  **발생하는 예외:**
    **ComplexWarning**
      복소수에서 부동소수점이나 정수로 캐스팅하는 경우. 이를 피하려면 `a.real.astype(t)`를 사용해야 합니다.

    **ValueError**
      `'same_value'`를 사용해 캐스팅할 때 값이 바뀌거나 오버플로가 발생하는 경우.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([1, 2, 2.5])
  >>> x
  array([1. ,  2. ,  2.5])
  ```

  ```python
  >>> x.astype(np.int_)
  array([1, 2, 2])
  ```

  ```python
  >>> x.astype(np.int_, casting="same_value")
  Traceback (most recent call last):
  ...
  ValueError: could not cast 'same_value' double to long
  ```

  ```python
  >>> x[:2].astype(np.int_, casting="same_value")
  array([1, 2])
  ```
