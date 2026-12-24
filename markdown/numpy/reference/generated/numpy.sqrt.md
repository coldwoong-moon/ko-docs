<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.sqrt.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.sqrt

**numpy.sqrt(*x*, */*, *out=None*, *, *where=True*, *casting='same_kind'*, *order='K'*, *dtype=None*, *subok=True*[, *signature*])**
  배열의 음이 아닌 제곱근을 요소별로 반환합니다.

  **매개변수:**
    **x : array_like**
      제곱근을 구할 값입니다.

    **out : ndarray, None, or tuple of ndarray and None, optional**
      결과를 저장할 위치입니다. 지정하면 입력이 브로드캐스트되는 형상이어야 합니다. 지정하지 않거나 None이면 새로 할당한 배열을 반환합니다. 튜플(키워드 인수로만 가능)의 길이는 출력 개수와 같아야 합니다.

    **where : array_like, optional**
      이 조건은 입력에 브로드캐스트됩니다. 조건이 True인 위치에서는 *out* 배열이 ufunc 결과로 설정됩니다. 그 밖의 위치에서는 *out* 배열이 원래 값을 유지합니다. 기본값인 `out=None`으로 초기화되지 않은 *out* 배열을 만들면, 그 안에서 조건이 False인 위치는 초기화되지 않은 상태로 남는다는 점에 유의하세요.

    **kwargs**
      다른 키워드 전용 인수는 [ufunc 문서](../ufuncs.md#ufuncs-kwargs)를 참고하세요.

  **반환값:**
    **y : ndarray**
      *x*와 형상이 같고 *x*의 각 요소의 양의 제곱근을 담은 배열입니다. *x*에 복소수 요소가 하나라도 있으면 복소수 배열을 반환하며, 이때 음의 실수의 제곱근도 계산합니다. *x*의 모든 요소가 실수이면 *y*도 실수이고, 음수 요소에 대해서는 `nan`을 반환합니다. *out*을 제공했다면 *y*는 그에 대한 참조입니다. *x*가 스칼라이면 스칼라입니다.

  더 보기

  **[`emath.sqrt`](https://numpy.org/doc/2.5/reference/generated/numpy.emath.sqrt.html#numpy.emath.sqrt "(numpyref에서)")**
    음의 실수가 주어지면 복소수를 반환하는 버전입니다. 복소수 입력에서는 0.0과 -0.0을 다르게 처리한다는 점에 유의하십시오.

  참고 사항

  *sqrt* 함수는 일반적인 관례에 따라 실수 “구간” [*-inf*, 0)을 분기 절단(branch cut)으로 가지며, 그 위에서 위쪽으로부터 연속입니다. 분기 절단은 복소평면에서 주어진 복소함수가 그것을 가로지를 때 연속이 되지 못하는 곡선입니다.

  예제

  ```python
  >>> import numpy as np
  >>> np.sqrt([1,4,9])
  array([ 1.,  2.,  3.])
  ```

  ```python
  >>> np.sqrt([4, -1, -3+4J])
  array([ 2.+0.j,  0.+1.j,  1.+2.j])
  ```

  ```python
  >>> np.sqrt([4, -1, np.inf])
  array([ 2., nan, inf])
  ```
