<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.median.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.median

**numpy.median(*a*, *axis=None*, *out=None*, *overwrite_input=False*, *keepdims=False*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_function_base_impl.py#L3915-L4001)**
  지정한 축을 따라 중앙값을 계산합니다.

  배열 요소의 중앙값을 반환합니다.

  **매개변수:**
    **a : array_like**
      입력 배열 또는 배열로 변환할 수 있는 객체입니다.

    **axis : {int, sequence of int, None}, optional**
      중앙값을 계산할 축(들)입니다. 기본값인 axis=None은 배열을 평탄화한 버전을 따라 중앙값을 계산합니다. 축의 시퀀스이면 먼저 주어진 축들을 따라 배열을 평탄화한 다음, 그 결과로 생긴 평탄화된 축을 따라 중앙값을 계산합니다.

    **out : ndarray, optional**
      결과를 담을 대체 출력 배열입니다. 예상 출력과 형상 및 버퍼 길이가 같아야 하지만, (출력의) 형은 필요하면 캐스팅됩니다.

    **overwrite_input : bool, 선택 사항**
      True이면 입력 배열 *a*의 메모리를 계산에 사용하도록 허용합니다. 입력 배열은 [`median`](#numpy.median "numpy.median") 호출로 수정됩니다. 입력 배열의 내용을 보존할 필요가 없을 때 메모리를 절약할 수 있습니다. 입력은 정의되지 않은 상태로 취급하세요. 다만 아마도 전부 또는 일부가 정렬되어 있을 것입니다. 기본값은 False입니다. *overwrite_input*이 `True`이고 *a*가 이미 [`ndarray`](numpy.ndarray.md#numpy.ndarray "numpy.ndarray")가 아니면 오류가 발생합니다.

    **keepdims : bool, 선택 사항**
      True로 설정하면 축소된 축이 크기 1인 차원으로 결과에 남습니다. 이 옵션을 사용하면 결과가 원래 *arr*에 대해 올바르게 브로드캐스트됩니다.

  **반환값:**
    **median : ndarray**
      결과를 담은 새 배열입니다. 입력에 정수 또는 `float64`보다 작은 실수가 들어 있으면 출력 데이터 타입은 `np.float64`입니다. 그렇지 않으면 출력의 데이터 타입은 입력과 같습니다. *out*을 지정하면 그 배열을 대신 반환합니다.

  더 보기

  **[`mean`](numpy.mean.md#numpy.mean "numpy.mean"), [`percentile`](numpy.percentile.md#numpy.percentile "numpy.percentile")**

  참고 사항

  길이가 `N`인 벡터 `V`가 주어지면, `V`의 중앙값은 `V`를 정렬한 사본 `V_sorted`의 가운데 값입니다. 즉 `N`이 홀수이면 `V_sorted[(N-1)/2]`이고, `N`이 짝수이면 `V_sorted`의 가운데 두 값의 평균입니다.

  예제

  ```python
  >>> import numpy as np
  >>> a = np.array([[10, 7, 4], [3, 2, 1]])
  >>> a
  array([[10,  7,  4],
         [ 3,  2,  1]])
  >>> np.median(a)
  np.float64(3.5)
  >>> np.median(a, axis=0)
  array([6.5, 4.5, 2.5])
  >>> np.median(a, axis=1)
  array([7.,  2.])
  >>> np.median(a, axis=(0, 1))
  np.float64(3.5)
  >>> m = np.median(a, axis=0)
  >>> out = np.zeros_like(m)
  >>> np.median(a, axis=0, out=m)
  array([6.5,  4.5,  2.5])
  >>> m
  array([6.5,  4.5,  2.5])
  >>> b = a.copy()
  >>> np.median(b, axis=1, overwrite_input=True)
  array([7.,  2.])
  >>> assert not np.all(a==b)
  >>> b = a.copy()
  >>> np.median(b, axis=None, overwrite_input=True)
  np.float64(3.5)
  >>> assert not np.all(a==b)
  ```
