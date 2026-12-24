<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.empty_like.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.empty_like

**numpy.empty_like(*prototype*, */*, *dtype=None*, *order='K'*, *subok=True*, *shape=None*, *, *device=None*)**
  주어진 배열과 형상 및 타입이 같은 새 배열을 반환합니다.

  **매개변수:**
    **prototype : array_like**
      *prototype*의 형상과 데이터 타입이 반환되는 배열의 같은 어트리뷰트를 정의합니다.

    **dtype : data-type, optional**
      결과의 데이터 타입을 재정의합니다.

    **order : {‘C’, ‘F’, ‘A’, or ‘K’}, optional**
      결과의 메모리 레이아웃을 재정의합니다. ‘C’는 C 순서, ‘F’는 F 순서를 뜻하며, ‘A’는 *prototype*이 Fortran 연속이면 ‘F’, 그렇지 않으면 ‘C’를 뜻합니다. ‘K’는 *prototype*의 레이아웃과 최대한 가깝게 맞춘다는 뜻입니다.

    **subok : bool, optional.**
      True이면 새로 생성되는 배열이 *prototype*의 서브클래스 타입을 사용하고, 그렇지 않으면 기본 클래스 배열이 됩니다. 기본값은 True입니다.

    **shape : int or sequence of ints, optional.**
      결과의 형상을 재정의합니다. order=’K’이고 차원 수가 바뀌지 않으면 순서를 유지하려고 하며, 그렇지 않으면 order=’C’로 간주합니다.

    **device : str, optional**
      생성된 배열을 둘 장치입니다. 기본값은 None입니다. Array API 상호 운용성만을 위한 것이므로, 전달한다면 `"cpu"`여야 합니다.

      버전 2.0.0에 추가.

  **반환값:**
    **out : ndarray**
      *prototype*과 같은 형상과 타입을 가지며 초기화되지 않은(임의의) 데이터로 이루어진 배열입니다.

  더 보기

  **[`ones_like`](numpy.ones_like.md#numpy.ones_like "numpy.ones_like")**
    입력과 형상, 형이 같고 1로 채운 배열을 반환합니다.

  **[`zeros_like`](numpy.zeros_like.md#numpy.zeros_like "numpy.zeros_like")**
    입력과 형상, 형이 같고 0으로 채운 배열을 반환합니다.

  **[`full_like`](numpy.full_like.md#numpy.full_like "numpy.full_like")**
    입력과 형상이 같고 지정한 값으로 채운 새 배열을 반환합니다.

  **[`empty`](numpy.empty.md#numpy.empty "numpy.empty")**
    초기화되지 않은 새 배열을 반환합니다.

  참고 사항

  다른 배열 생성 함수(예: [`zeros_like`](numpy.zeros_like.md#numpy.zeros_like "numpy.zeros_like"), [`ones_like`](numpy.ones_like.md#numpy.ones_like "numpy.ones_like"), [`full_like`](numpy.full_like.md#numpy.full_like "numpy.full_like"))와 달리 [`empty_like`](#numpy.empty_like "numpy.empty_like")는 배열의 값을 초기화하지 않으므로 약간 더 빠를 수 있습니다. 그러나 새로 할당된 배열에 저장된 값은 임의의 값입니다. 재현 가능한 동작을 위해서는 배열을 읽기 전에 반드시 각 요소를 설정하십시오.

  예제

  ```python
  >>> import numpy as np
  >>> a = ([1,2,3], [4,5,6])                         # a is array-like
  >>> np.empty_like(a)
  array([[-1073741821, -1073741821,           3],    # uninitialized
         [          0,           0, -1073741821]])
  >>> a = np.array([[1., 2., 3.],[4.,5.,6.]])
  >>> np.empty_like(a)
  array([[ -2.00000715e+000,   1.48219694e-323,  -2.00000572e+000], # uninitialized
         [  4.38791518e-305,  -2.00000715e+000,   4.17269252e-309]])
  ```
