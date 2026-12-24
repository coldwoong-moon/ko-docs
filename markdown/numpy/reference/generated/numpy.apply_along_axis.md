<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.apply_along_axis.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.apply_along_axis

**numpy.apply_along_axis(*func1d*, *axis*, *arr*, args*, *kwargs*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L276-L414)**
  주어진 축을 따라 1차원 슬라이스에 함수를 적용합니다.

  *func1d(a, *args, **kwargs)*를 실행합니다. 여기서 *func1d*는 1차원 배열에 작용하고 *a*는 *axis*를 따라 자른 *arr*의 1차원 슬라이스입니다.

  이는 [`ndindex`](https://numpy.org/doc/2.5/reference/generated/numpy.ndindex.html#numpy.ndindex "(numpyref에서)")와 [`s_`](https://numpy.org/doc/2.5/reference/generated/numpy.s_.html#numpy.s_ "(numpyref에서)")를 다음과 같이 사용하는 것과 동등하지만 더 빠릅니다. 다음 코드는 `ii`, `jj`, `kk`를 각각 인덱스의 튜플로 설정합니다.

  ```python
  Ni, Nk = a.shape[:axis], a.shape[axis+1:]
  for ii in ndindex(Ni):
      for kk in ndindex(Nk):
          f = func1d(arr[ii + s_[:,] + kk])
          Nj = f.shape
          for jj in ndindex(Nj):
              out[ii + jj + kk] = f[jj]
  ```

  마찬가지로 안쪽 반복문을 없애면 다음과 같이 표현할 수 있습니다.

  ```python
  Ni, Nk = a.shape[:axis], a.shape[axis+1:]
  for ii in ndindex(Ni):
      for kk in ndindex(Nk):
          out[ii + s_[...,] + kk] = func1d(arr[ii + s_[:,] + kk])
  ```

  **매개변수:**
    **func1d : function (M,) -> (Nj…)**
      이 함수는 1차원 배열을 받아야 합니다. 지정한 축을 따라 자른 *arr*의 1차원 슬라이스에 적용됩니다.

    **axis : 정수**
      *arr*을 슬라이스할 축입니다.

    **arr : ndarray (Ni…, M, Nk…)**
      입력 배열.

    **args : any**
      *func1d*에 전달할 추가 인수입니다.

    **kwargs : any**
      *func1d*에 전달할 추가 이름 있는 인수입니다.

  **반환값:**
    **out : ndarray (Ni…, Nj…, Nk…)**
      출력 배열입니다. *out*의 형상은 *axis* 차원을 제외하면 *arr*의 형상과 같습니다. 이 축은 제거되고 *func1d* 반환값의 형상과 같은 새 차원으로 대체됩니다. 따라서 *func1d*가 스칼라를 반환하면 *out*의 차원은 *arr*보다 하나 적습니다.

  더 보기

  **[`apply_over_axes`](https://numpy.org/doc/2.5/reference/generated/numpy.apply_over_axes.html#numpy.apply_over_axes "(numpyref에서)")**
    여러 축에 걸쳐 함수를 반복해서 적용합니다.

  예제

  ```python
  >>> import numpy as np
  >>> def my_func(a):
  ...     """Average first and last element of a 1-D array"""
  ...     return (a[0] + a[-1]) * 0.5
  >>> b = np.array([[1,2,3], [4,5,6], [7,8,9]])
  >>> np.apply_along_axis(my_func, 0, b)
  array([4., 5., 6.])
  >>> np.apply_along_axis(my_func, 1, b)
  array([2.,  5.,  8.])
  ```

  1차원 배열을 반환하는 함수의 경우 *outarr*의 차원 수는 *arr*과 같습니다.

  ```python
  >>> b = np.array([[8,1,7], [4,3,9], [5,2,6]])
  >>> np.apply_along_axis(sorted, 1, b)
  array([[1, 7, 8],
         [3, 4, 9],
         [2, 5, 6]])
  ```

  더 높은 차원의 배열을 반환하는 함수의 경우 그 차원들이 *axis* 차원의 자리에 삽입됩니다.

  ```python
  >>> b = np.array([[1,2,3], [4,5,6], [7,8,9]])
  >>> np.apply_along_axis(np.diag, -1, b)
  array([[[1, 0, 0],
          [0, 2, 0],
          [0, 0, 3]],
         [[4, 0, 0],
          [0, 5, 0],
          [0, 0, 6]],
         [[7, 0, 0],
          [0, 8, 0],
          [0, 0, 9]]])
  ```
