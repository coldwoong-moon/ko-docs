<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.copy.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.copy

**numpy.copy(*a*, *order='K'*, *subok=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L936-L1004)**
  주어진 객체의 배열 사본을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 데이터입니다.

    **order : {‘C’, ‘F’, ‘A’, ‘K’}, optional**
      복사본의 메모리 레이아웃을 제어합니다. ‘C’는 C 순서, ‘F’는 F 순서를 뜻합니다. ‘A’는 *a*가 Fortran 연속이면 ‘F’, 아니면 ‘C’를 뜻합니다. ‘K’는 *a*의 레이아웃에 최대한 맞춘다는 뜻입니다. (이 함수와 [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)")는 매우 비슷하지만 order= 인수의 기본값이 다르다는 점에 유의하세요.)

    **subok : bool, 선택 사항**
      True이면 서브클래스가 그대로 전달되고, 그렇지 않으면 반환되는 배열은 강제로 기본 클래스 배열이 됩니다(기본값은 False).

  **반환값:**
    **arr : ndarray**
      *a*를 배열로 해석한 것입니다.

  더 보기

  **[`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)")**
    배열 복사본을 만드는 데 권장되는 메서드입니다.

  참고 사항

  이는 다음과 동등합니다.

  ```python
  >>> np.array(a, copy=True)
  ```

  데이터의 복사는 얕은 복사입니다. 즉, object dtype 배열의 경우 새 배열은 같은 객체를 가리킵니다. [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html#numpy.ndarray.copy "(numpyref에서)")의 예제를 참고하세요.

  예제

  ```python
  >>> import numpy as np
  ```

  배열 x와 그 참조 y, 복사본 z를 생성합니다.

  ```python
  >>> x = np.array([1, 2, 3])
  >>> y = x
  >>> z = np.copy(x)
  ```

  x를 수정하면 y는 바뀌지만 z는 바뀌지 않는다는 점에 유의하세요.

  ```python
  >>> x[0] = 10
  >>> x[0] == y[0]
  True
  >>> x[0] == z[0]
  False
  ```

  np.copy는 이전에 설정된 WRITEABLE=False 플래그를 지운다는 점에 유의하세요.

  ```python
  >>> a = np.array([1, 2, 3])
  >>> a.flags["WRITEABLE"] = False
  >>> b = np.copy(a)
  >>> b.flags["WRITEABLE"]
  True
  >>> b[0] = 3
  >>> b
  array([3, 2, 3])
  ```
