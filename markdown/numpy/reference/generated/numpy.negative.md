<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.negative.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.negative

**numpy.negative(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  요소별로 숫자의 부호를 바꿉니다.

  **매개변수:**
    **x : array_like or scalar**
      입력 배열.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray or scalar**
      반환되는 배열 또는 스칼라입니다. *y = -x*. *x*가 스칼라이면 스칼라입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.negative([1.,-1.])
  array([-1.,  1.])
  ```

  ndarray에서 단항 `-` 연산자를 `np.negative`의 축약 표현으로 사용할 수 있습니다.

  ```python
  >>> x1 = np.array(([1., -1.]))
  >>> -x1
  array([-1.,  1.])
  ```
