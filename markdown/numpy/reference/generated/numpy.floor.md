<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.floor.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.floor

**numpy.floor(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  입력의 바닥(floor) 값을 요소별로 반환합니다.

  스칼라 *x*의 바닥 값은 *i <= x*를 만족하는 가장 큰 정수 *i*입니다. 흔히 \(\lfloor x \rfloor\)로 표기합니다.

  **매개변수:**
    **x : array_like**
      입력 데이터입니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray or scalar**
      *x*에 있는 각 요소의 바닥 값입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`ceil`](numpy.ceil.md#numpy.ceil "numpy.ceil"), [`trunc`](https://numpy.org/doc/2.5/reference/generated/numpy.trunc.html#numpy.trunc "(numpyref에서)"), [`rint`](https://numpy.org/doc/2.5/reference/generated/numpy.rint.html#numpy.rint "(numpyref에서)"), [`fix`](https://numpy.org/doc/2.5/reference/generated/numpy.fix.html#numpy.fix "(numpyref에서)")**

  참고 사항

  일부 스프레드시트 프로그램은 `floor(-2.5) == -2`인 “0 방향 내림(floor-towards-zero)”을 계산합니다. 반면 NumPy는 *floor(-2.5) == -3*인 [`floor`](#numpy.floor "numpy.floor")의 정의를 사용합니다. “0 방향 내림” 함수는 NumPy에서 `fix`라고 합니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([-1.7, -1.5, -0.2, 0.2, 1.5, 1.7, 2.0])
  >>> np.floor(a)
  array([-2., -2., -1.,  0.,  1.,  1.,  2.])
  ```
