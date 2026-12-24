<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.isclose.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.isclose

**numpy.isclose(*a*, *b*, *rtol=1e-05*, *atol=1e-08*, *equal_nan=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L2320-L2449)**
  두 배열이 허용 오차 안에서 요소별로 같은 위치를 나타내는 불리언 배열을 반환합니다.

  허용 오차 값은 양수이며, 일반적으로 매우 작은 수입니다. 상대 차이(*rtol* * abs(*b*))와 절대 차이 *atol*을 더한 값을 *a*와 *b* 사이의 절대 차이와 비교합니다.

  경고

  기본 *atol*은 크기가 1보다 훨씬 작은 수를 비교하는 데 적합하지 않습니다(참고 사항을 보십시오).

  **매개변수:**
    **a, b : array_like**
      비교할 입력 배열입니다.

    **rtol : array_like**
      상대 허용 오차 매개변수입니다(참고 사항을 보십시오).

    **atol : array_like**
      절대 허용 오차 매개변수입니다(참고 사항을 보십시오).

    **equal_nan : bool**
      NaN을 서로 같은 것으로 비교할지 여부입니다. True이면 출력 배열에서 *a*의 NaN을 *b*의 NaN과 같은 것으로 간주합니다.

  **반환값:**
    **y : array_like**
      주어진 허용 오차 안에서 *a*와 *b*가 같은 위치를 나타내는 불리언 배열을 반환합니다. *a*와 *b*가 둘 다 스칼라이면 단일 불리언 값을 반환합니다.

  더 보기

  **[`allclose`](numpy.allclose.md#numpy.allclose "numpy.allclose")**

  **[`math.isclose`](../../../python/library/math.md#math.isclose "(in Python v3.15)")**

  참고 사항

  유한한 값에 대해 isclose는 다음 식을 사용하여 두 부동소수점 값이 동등한지 검사합니다.:

  ```python
  absolute(a - b) <= (atol + rtol * absolute(b))
  ```

  내장 [`math.isclose`](../../../python/library/math.md#math.isclose "(in Python v3.15)")와 달리 위 식은 *a*와 *b*에 대해 대칭이 아닙니다. *b*를 기준값으로 가정하므로 *isclose(a, b)*는 *isclose(b, a)*와 다를 수 있습니다.

  *atol*의 기본값은 기준값 *b*의 크기가 1보다 작을 때는 적합하지 않습니다. 예를 들어 `a = 1e-9`와 `b = 2e-9`를 “가깝다”고 간주해야 할 가능성은 낮지만, 기본 설정에서 `isclose(1e-9, 2e-9)`는 `True`입니다. 사용 사례에 맞게 *atol*을 선택하십시오. 특히 *a*의 0이 아닌 값이 *b*의 매우 작은 값이나 0과 “가깝다”고 간주되는 임곗값을 정의할 때 그렇습니다.

  [`isclose`](#numpy.isclose "numpy.isclose")는 숫자가 아닌 데이터 타입에 대해서는 정의되지 않습니다. 이 목적에서 [`bool`](../arrays.scalars.md#numpy.bool "numpy.bool")은 숫자 데이터 타입으로 간주합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.isclose([1e10,1e-7], [1.00001e10,1e-8])
  array([ True, False])
  ```

  ```python
  >>> np.isclose([1e10,1e-8], [1.00001e10,1e-9])
  array([ True, True])
  ```

  ```python
  >>> np.isclose([1e10,1e-8], [1.0001e10,1e-9])
  array([False,  True])
  ```

  ```python
  >>> np.isclose([1.0, np.nan], [1.0, np.nan])
  array([ True, False])
  ```

  ```python
  >>> np.isclose([1.0, np.nan], [1.0, np.nan], equal_nan=True)
  array([ True, True])
  ```

  ```python
  >>> np.isclose([1e-8, 1e-7], [0.0, 0.0])
  array([ True, False])
  ```

  ```python
  >>> np.isclose([1e-100, 1e-7], [0.0, 0.0], atol=0.0)
  array([False, False])
  ```

  ```python
  >>> np.isclose([1e-10, 1e-10], [1e-20, 0.0])
  array([ True,  True])
  ```

  ```python
  >>> np.isclose([1e-10, 1e-10], [1e-20, 0.999999e-10], atol=0.0)
  array([False,  True])
  ```
