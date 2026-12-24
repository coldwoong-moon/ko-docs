<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.allclose.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.allclose

**numpy.allclose(*a*, *b*, *rtol=1e-05*, *atol=1e-08*, *equal_nan=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/numeric.py#L2226-L2313)**
  두 배열이 허용 오차 안에서 요소별로 같으면 True를 반환합니다.

  허용 오차 값은 양수이며, 일반적으로 매우 작은 수입니다. 상대 차이(*rtol* * abs(*b*))와 절대 차이 *atol*을 더한 값을 *a*와 *b* 사이의 절대 차이와 비교합니다.

  경고

  기본 *atol*은 크기가 1보다 훨씬 작은 수를 비교하는 데 적합하지 않습니다(참고 사항을 보십시오).

  NaN은 같은 위치에 있고 `equal_nan=True`이면 같은 것으로 취급합니다. Inf는 두 배열에서 같은 위치에 있고 부호가 같으면 같은 것으로 취급합니다.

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
    **allclose : bool**
      두 배열이 주어진 허용 오차 안에서 같으면 True를, 그렇지 않으면 False를 반환합니다.

  더 보기

  **[`isclose`](numpy.isclose.md#numpy.isclose "numpy.isclose"), [`all`](numpy.all.md#numpy.all "numpy.all"), [`any`](numpy.any.md#numpy.any "numpy.any"), [`equal`](numpy.equal.md#numpy.equal "numpy.equal")**

  참고 사항

  다음 식이 요소별로 True이면 allclose는 True를 반환합니다.

  ```python
  absolute(a - b) <= (atol + rtol * absolute(b))
  ```

  위 식은 *a*와 *b*에 대해 대칭이 아니므로, 드물게 `allclose(a, b)`가 `allclose(b, a)`와 다를 수 있습니다.

  기준값 *b*의 크기가 1보다 작으면 *atol*의 기본값은 적합하지 않습니다. 예를 들어 `a = 1e-9`와 `b = 2e-9`를 “가깝다”고 보기는 어렵지만, 기본 설정에서 `allclose(1e-9, 2e-9)`는 `True`입니다. 사용 사례에 맞게 *atol*을 선택해야 하며, 특히 *a*의 0이 아닌 값을 *b*의 매우 작은 값이나 0에 “가깝다”고 간주할 임곗값을 정할 때 주의하세요.

  *a*와 *b*의 비교에는 표준 브로드캐스팅이 사용됩니다. 즉, `allclose(a, b)`가 True로 평가되기 위해 *a*와 *b*의 형상이 같을 필요는 없습니다. [`equal`](numpy.equal.md#numpy.equal "numpy.equal")도 마찬가지이지만 [`array_equal`](numpy.array_equal.md#numpy.array_equal "numpy.array_equal")은 그렇지 않습니다.

  [`allclose`](#numpy.allclose "numpy.allclose")는 숫자가 아닌 데이터 타입에는 정의되지 않습니다. 이때 [`bool`](../arrays.scalars.md#numpy.bool "numpy.bool")은 숫자 데이터 타입으로 간주합니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.allclose([1e10,1e-7], [1.00001e10,1e-8])
  False
  ```

  ```python
  >>> np.allclose([1e10,1e-8], [1.00001e10,1e-9])
  True
  ```

  ```python
  >>> np.allclose([1e10,1e-8], [1.0001e10,1e-9])
  False
  ```

  ```python
  >>> np.allclose([1.0, np.nan], [1.0, np.nan])
  False
  ```

  ```python
  >>> np.allclose([1.0, np.nan], [1.0, np.nan], equal_nan=True)
  True
  ```
