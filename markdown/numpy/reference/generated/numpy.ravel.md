<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.ravel.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.ravel

**numpy.ravel(*a*, *order='C'*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/_core/fromnumeric.py#L1917-L2024)**
  연속된 평탄화 배열을 반환합니다.

  입력의 요소를 담은 1차원 배열을 반환합니다. 사본은 필요한 경우에만 만듭니다.

  NumPy 1.10부터 반환되는 배열의 타입은 입력 배열의 타입과 같습니다. (예를 들어 입력이 마스크 배열이면 마스크 배열을 반환합니다)

  **매개변수:**
    **a : array_like**
      입력 배열입니다. *a*의 요소를 *order*로 지정한 순서로 읽어 1차원 배열로 묶습니다.

    **order : {‘C’,’F’, ‘A’, ‘K’}, optional**
      *a*의 요소를 이 인덱스 순서로 읽습니다. ‘C’는 마지막 축 인덱스가 가장 빠르게 변하고 첫 번째 축 인덱스가 가장 느리게 변하는 행 우선 C 스타일 순서로 요소를 인덱싱한다는 뜻입니다. ‘F’는 첫 번째 인덱스가 가장 빠르게 변하고 마지막 인덱스가 가장 느리게 변하는 열 우선 Fortran 스타일 순서로 요소를 인덱싱한다는 뜻입니다. ‘C’와 ‘F’ 옵션은 기반 배열의 메모리 레이아웃을 고려하지 않으며 축 인덱싱의 순서만 가리킵니다. ‘A’는 *a*가 메모리에서 Fortran *연속* 이면 Fortran과 같은 인덱스 순서로, 그렇지 않으면 C와 같은 순서로 요소를 읽는다는 뜻입니다. ‘K’는 스트라이드가 음수일 때 데이터를 뒤집는 것을 제외하고 요소가 메모리에 나타나는 순서로 읽는다는 뜻입니다. 기본적으로 ‘C’ 인덱스 순서를 사용합니다.

  **반환값:**
    **y : array_like**
      y는 *a*와 서브타입이 같고 형상이 `(a.size,)`인 연속된 1차원 배열입니다. 이전 버전과의 호환성을 위해 행렬은 특별하게 처리되어, *a*가 행렬이면 y는 1차원 ndarray입니다.

  더 보기

  **[`ndarray.flat`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flat.html#numpy.ndarray.flat "(numpyref에서)")**
    배열에 대한 1차원 이터레이터입니다.

  **[`ndarray.flatten`](numpy.ndarray.flatten.md#numpy.ndarray.flatten "numpy.ndarray.flatten")**
    배열의 요소를 행 우선 순서로 담은 1차원 배열 사본입니다.

  **[`ndarray.reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.reshape.html#numpy.ndarray.reshape "(numpyref에서)")**
    데이터를 바꾸지 않고 배열의 형상을 바꿉니다.

  참고 사항

  2차원의 행 우선 C 스타일 순서에서는 행 인덱스가 가장 느리게 변하고 열 인덱스가 가장 빠르게 변합니다. 이는 다차원으로 일반화할 수 있으며, 행 우선 순서는 첫 번째 축을 따른 인덱스가 가장 느리게 변하고 마지막 축을 따른 인덱스가 가장 빠르게 변한다는 뜻입니다. 열 우선 Fortran 스타일 인덱스 순서에서는 그 반대입니다.

  가능한 한 많은 경우에 뷰를 원한다면 `arr.reshape(-1)`이 더 나을 수 있습니다. 그러나 `ravel`은 선택적 인수 `order`에서 `K`를 지원하지만 `reshape`는 지원하지 않습니다.

  예제

  `reshape(-1, order=order)`와 동등합니다.

  ```python
  >>> import numpy as np
  >>> x = np.array([[1, 2, 3], [4, 5, 6]])
  >>> np.ravel(x)
  array([1, 2, 3, 4, 5, 6])
  ```

  ```python
  >>> x.reshape(-1)
  array([1, 2, 3, 4, 5, 6])
  ```

  ```python
  >>> np.ravel(x, order='F')
  array([1, 4, 2, 5, 3, 6])
  ```

  `order`가 ‘A’이면 배열의 ‘C’ 또는 ‘F’ 순서를 유지합니다.

  ```python
  >>> np.ravel(x.T)
  array([1, 4, 2, 5, 3, 6])
  >>> np.ravel(x.T, order='A')
  array([1, 2, 3, 4, 5, 6])
  ```

  `order`가 ‘K’이면 ‘C’도 ‘F’도 아닌 순서를 유지하지만 축을 뒤집지는 않습니다.

  ```python
  >>> a = np.arange(3)[::-1]; a
  array([2, 1, 0])
  >>> a.ravel(order='C')
  array([2, 1, 0])
  >>> a.ravel(order='K')
  array([2, 1, 0])
  ```

  ```python
  >>> a = np.arange(12).reshape(2,3,2).swapaxes(1,2); a
  array([[[ 0,  2,  4],
          [ 1,  3,  5]],
         [[ 6,  8, 10],
          [ 7,  9, 11]]])
  >>> a.ravel(order='C')
  array([ 0,  2,  4,  1,  3,  5,  6,  8, 10,  7,  9, 11])
  >>> a.ravel(order='K')
  array([ 0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11])
  ```
