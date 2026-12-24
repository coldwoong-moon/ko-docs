<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.all.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.all

**numpy.all(*a*, *axis=None*, *out=None*, *keepdims=<no value>*, *, *where=<no value>*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L2586-L2673)**
  주어진 축을 따라 모든 배열 요소가 True로 평가되는지 검사합니다.

  **매개변수:**
    **a : array_like**
      입력 배열 또는 배열로 변환할 수 있는 객체입니다.

    **axis : None or int or tuple of ints, optional**
      논리 AND 축소를 수행할 축입니다. 기본값(`axis=None`)은 입력 배열의 모든 차원에 대해 논리 AND를 수행합니다. *axis*는 음수일 수 있으며, 이 경우 마지막 축부터 첫 번째 축 방향으로 셉니다. int의 튜플이면 앞에서처럼 하나의 축이나 모든 축이 아니라 여러 축에 대해 축소를 수행합니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상이 같아야 하며, 형은 유지됩니다(예: `dtype(out)`이 float이면 결과는 0.0과 1.0으로 이루어집니다). 자세한 내용은 [출력 타입 결정](../../user/basics.ufuncs.md#ufuncs-output-type)을 참고하세요.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소되는 축이 결과에 크기 1인 차원으로 남습니다. 이 옵션을 사용하면 결과가 입력 배열에 대해 올바르게 브로드캐스트됩니다.

      기본값을 전달하면 *keepdims*는 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray") 서브클래스의 [`all`](#numpy.all "numpy.all") 메서드로 전달되지 않지만, 기본값이 아닌 값은 전달됩니다. 서브클래스의 메서드가 *keepdims*를 구현하지 않으면 예외가 발생합니다.

    **where : array_like of bool, optional**
      모두 *True*인지 검사할 때 포함할 요소입니다. 자세한 내용은 [`reduce`](https://numpy.org/doc/2.5/reference/generated/numpy.ufunc.reduce.html#numpy.ufunc.reduce "(numpyref에서)")를 참고하세요.

      버전 1.20.0에 추가.

  **반환값:**
    **all : ndarray, bool**
      새 불리언 또는 배열을 반환합니다. 다만 *out*을 지정하면 *out*에 대한 참조를 반환합니다.

  더 보기

  **[`ndarray.all`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.all.html#numpy.ndarray.all "(numpyref에서)")**
    동등한 메서드

  **[`any`](numpy.any.md#numpy.any "numpy.any")**
    주어진 축을 따라 True로 평가되는 요소가 하나라도 있는지 검사합니다.

  참고 사항

  숫자가 아님(NaN), 양의 무한대, 음의 무한대는 0과 같지 않으므로 *True*로 평가됩니다.

  버전 2.0에서 변경: NumPy 2.0 이전에는 입력이 object dtype 배열일 때 `all`이 불리언을 반환하지 않았습니다. 이 동작은 `np.logical_and.reduce`로 여전히 사용할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.all([[True,False],[True,True]])
  False
  ```

  ```python
  >>> np.all([[True,False],[True,True]], axis=0)
  array([ True, False])
  ```

  ```python
  >>> np.all([-1, 4, 5])
  True
  ```

  ```python
  >>> np.all([1.0, np.nan])
  True
  ```

  ```python
  >>> np.all([[True, True], [False, True]], where=[[True], [False]])
  True
  ```

  ```python
  >>> o=np.array(False)
  >>> z=np.all([-1, 4, 5], out=o)
  >>> id(z), id(o), z
  (28293632, 28293632, array(True)) # may vary
  ```
