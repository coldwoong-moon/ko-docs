<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.dtype.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.dtype

**class numpy.dtype(*dtype*, *align=False*, *copy=False*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/__init__.py)**
  –

  dtype(dtype, align=False, copy=False, [metadata])

  데이터 타입 객체를 생성합니다.

  numpy 배열은 동질적이며, dtype 객체로 기술되는 요소를 담습니다. dtype 객체는 기본 숫자 형을 다양하게 조합하여 만들 수 있습니다.

  **매개변수:**
    **dtype**
      데이터 타입 객체로 변환할 객체입니다.

    **align : bool, 선택 사항**
      비슷한 C 구조체에 대해 C 컴파일러가 출력하는 것과 일치하도록 필드에 패딩을 추가합니다. *obj*가 딕셔너리이거나 쉼표로 구분된 문자열인 경우에만 `True`일 수 있습니다. 구조체 dtype을 생성하는 경우에는 유지되는 정렬 플래그 `isalignedstruct`도 설정합니다.

    **copy : bool, 선택 사항**
      데이터 타입 객체의 새 복사본을 만듭니다. `False`이면 결과가 내장 데이터 타입 객체에 대한 참조일 수 있습니다.

    **metadata : dict, optional**
      dtype 메타데이터를 담은 선택적 딕셔너리입니다.

  더 보기

  **[`result_type`](numpy.result_type.md#numpy.result_type "numpy.result_type")**

  예제

  배열 스칼라 형을 사용하는 경우:

  ```python
  >>> import numpy as np
  >>> np.dtype(np.int16)
  dtype('int16')
  ```

  구조화된 형, int16을 담은 필드 이름 ‘f1’ 하나:

  ```python
  >>> np.dtype([('f1', np.int16)])
  dtype([('f1', '<i2')])
  ```

  구조화된 형, 그 자체가 필드 하나짜리 구조화된 형을 담은 ‘f1’이라는 필드 하나:

  ```python
  >>> np.dtype([('f1', [('f1', np.int16)])])
  dtype([('f1', [('f1', '<i2')])])
  ```

  구조화된 형, 필드 두 개. 첫 번째 필드는 부호 없는 int를, 두 번째 필드는 int32를 담습니다.

  ```python
  >>> np.dtype([('f1', np.uint64), ('f2', np.int32)])
  dtype([('f1', '<u8'), ('f2', '<i4')])
  ```

  배열 프로토콜 형 문자열을 사용하는 경우:

  ```python
  >>> np.dtype([('a','f8'),('b','S10')])
  dtype([('a', '<f8'), ('b', 'S10')])
  ```

  쉼표로 구분된 필드 형식을 사용하는 경우. 형상은 (2,3)입니다.

  ```python
  >>> np.dtype("i4, (2,3)f8")
  dtype([('f0', '<i4'), ('f1', '<f8', (2, 3))])
  ```

  튜플을 사용하는 경우. `int`는 고정 형이고 3은 필드의 형상입니다. `void`는 가변 형이며 여기서는 크기가 10입니다.

  ```python
  >>> np.dtype([('hello',(np.int64,3)),('world',np.void,10)])
  dtype([('hello', '<i8', (3,)), ('world', 'V10')])
  ```

  `int16`을 x와 y라는 두 개의 `int8`로 세분합니다. 0과 1은 바이트 단위 오프셋입니다.

  ```python
  >>> np.dtype((np.int16, {'x':(np.int8,0), 'y':(np.int8,1)}))
  dtype((numpy.int16, [('x', 'i1'), ('y', 'i1')]))
  ```

  딕셔너리를 사용하는 경우. ‘gender’와 ‘age’라는 두 필드가 있습니다.

  ```python
  >>> np.dtype({'names':['gender','age'], 'formats':['S1',np.uint8]})
  dtype([('gender', 'S1'), ('age', 'u1')])
  ```

  바이트 단위 오프셋, 여기서는 0과 25:

  ```python
  >>> np.dtype({'surname':('S25',0),'age':(np.uint8,25)})
  dtype([('surname', 'S25'), ('age', 'u1')])
  ```
