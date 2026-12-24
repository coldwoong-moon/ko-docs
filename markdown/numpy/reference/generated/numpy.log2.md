<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.log2.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.log2

**numpy.log2(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  *x*의 밑 2 로그입니다.

  **매개변수:**
    **x : array_like**
      입력 값입니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      *x*의 밑 2 로그입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`log`](numpy.log.md#numpy.log "numpy.log"), [`log10`](numpy.log10.md#numpy.log10 "numpy.log10"), [`log1p`](https://numpy.org/doc/2.5/reference/generated/numpy.log1p.html#numpy.log1p "(numpyref에서)"), [`emath.log2`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.log2.html#numpy.emath.log2 "(numpyref에서)")**

  참고 사항

  로그는 다가 함수입니다. 각 *x*에 대해 *2**z = x*를 만족하는 *z*가 무한히 많습니다. 관례적으로 허수부가 *(-pi, pi]*에 있는 *z*를 반환합니다.

  실수 값 입력 데이터 타입의 경우 [`log2`](#numpy.log2 "numpy.log2")는 항상 실수 출력을 반환합니다. 실수나 무한대로 표현할 수 없는 각 값에 대해서는 `nan`을 내놓고 *invalid* 부동소수점 오류 플래그를 설정합니다.

  복소수 값 입력의 경우 [`log2`](#numpy.log2 "numpy.log2")는 분지 절단 *[-inf, 0]*을 가지며 그 위에서 위쪽으로부터 연속인 복소 해석 함수입니다. [`log2`](#numpy.log2 "numpy.log2")는 C99 표준에 따라 부동소수점 음의 영을 무한소의 음수로 처리합니다.

  입력의 실수부가 음수이고 허수부가 아주 작은 음수(0에 가까워지는 값)인 경우, 결과가 *-pi*에 매우 가까워 정확히 *-pi*로 계산됩니다.

  예제

  ```python
  >>> import numpy as np
  >>> x = np.array([0, 1, 2, 2**4])
  >>> np.log2(x)
  array([-inf,   0.,   1.,   4.])
  ```

  ```python
  >>> xi = np.array([0+1.j, 1, 2+0.j, 4.j])
  >>> np.log2(xi)
  array([ 0.+2.26618007j,  0.+0.j        ,  1.+0.j        ,  2.+2.26618007j])
  ```
