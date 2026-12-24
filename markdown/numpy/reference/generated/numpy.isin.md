<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.isin.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.isin

**numpy.isin(*element*, *test_elements*, *assume_unique=False*, *invert=False*, *, *kind=None*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_arraysetops_impl.py#L958-L1076)**
  *element*에 대해서만 브로드캐스트하여 `element in test_elements`를 계산합니다. *element*의 요소가 *test_elements*에 있으면 True, 그렇지 않으면 False인, *element*와 형상이 같은 불리언 배열을 반환합니다.

  **매개변수:**
    **element : array_like**
      입력 배열.

    **test_elements : array_like**
      *element*의 각 값을 검사할 대상 값입니다. 이 인수가 배열이거나 array_like이면 1차원으로 펼칩니다. array_like가 아닌 매개변수에 대한 동작은 참고 사항을 보십시오.

    **assume_unique : bool, 선택 사항**
      True이면 두 입력 배열이 모두 고유한 값으로 이루어져 있다고 가정하며, 이 경우 계산 속도가 빨라질 수 있습니다. 기본값은 False입니다.

    **invert : bool, 선택 사항**
      True이면 *element not in test_elements*를 계산하는 것처럼 반환되는 배열의 값이 반전됩니다. 기본값은 False입니다. `np.isin(a, b, invert=True)`는 `np.invert(np.isin(a, b))`와 동등합니다(다만 더 빠릅니다).

    **kind : {None, ‘sort’, ‘table’}, optional**
      사용할 알고리즘입니다. 최종 결과에는 영향을 주지 않지만 속도와 메모리 사용량에는 영향을 줍니다. 기본값인 None은 메모리를 고려하여 자동으로 선택합니다.

      - ‘sort’이면 병합 정렬 기반 방식을 사용합니다. dtype의 크기를 고려하지 않으면 메모리 사용량은 *element*와 *test_elements* 크기의 합의 약 6배입니다.
      - ‘table’이면 계수 정렬과 비슷한 조회 테이블 방식을 사용합니다. 불리언 배열과 정수 배열에만 사용할 수 있습니다. 메모리 사용량은 *element*의 크기에 *test_elements*의 최댓값과 최솟값의 차이를 더한 값입니다. ‘table’ 옵션을 사용하면 *assume_unique*는 효과가 없습니다.
      - None이면 필요한 메모리 할당량이 *element*와 *test_elements* 크기의 합의 6배보다 작거나 같을 때 자동으로 ‘table’을 선택하고, 그렇지 않으면 ‘sort’를 사용합니다. 대부분의 경우 ‘table’이 더 빠를 수 있지만, 기본적으로 많은 양의 메모리를 사용하지 않도록 이렇게 합니다. ‘table’이 선택되면 *assume_unique*는 효과가 없습니다.

  **반환값:**
    **isin : ndarray, bool**
      *element*와 같은 형상을 가집니다. 값 *element[isin]*은 *test_elements*에 있습니다.

  참고 사항

  [`isin`](#numpy.isin "numpy.isin")은 Python 키워드 *in*의 요소별 함수 버전입니다. *a*와 *b*가 1차원 시퀀스이면 `isin(a, b)`는 `np.array([item in b for item in a])`와 대체로 동등합니다.

  *element*와 *test_elements*가 아직 배열이 아니면 배열로 변환됩니다. *test_elements*가 집합(또는 시퀀스가 아닌 다른 컬렉션)이면 *test_elements*에 담긴 값들의 배열이 아니라 요소가 하나인 객체 배열로 변환됩니다. 이는 [`array`](numpy.array.md#numpy.array "numpy.array") 생성자가 시퀀스가 아닌 컬렉션을 처리하는 방식에 따른 결과입니다. 집합을 리스트로 변환하면 일반적으로 원하는 동작을 얻을 수 있습니다.

  `log10(len(test_elements)) > (log10(max(test_elements)-min(test_elements)) - 2.27) / 0.927` 관계가 참이면 `kind='table'`을 사용하는 것이 *kind=’sort’*보다 빠른 경향이 있지만, 더 많은 메모리를 사용할 수 있습니다. *kind*의 기본값은 메모리 사용량만을 기준으로 자동 선택되므로, 메모리 제약을 완화할 수 있다면 `kind='table'`을 직접 설정할 수 있습니다.

  예제

  ```python
  >>> import numpy as np
  >>> element = 2*np.arange(4).reshape((2, 2))
  >>> element
  array([[0, 2],
         [4, 6]])
  >>> test_elements = [1, 2, 4, 8]
  >>> mask = np.isin(element, test_elements)
  >>> mask
  array([[False,  True],
         [ True, False]])
  >>> element[mask]
  array([2, 4])
  ```

  일치하는 값의 인덱스는 [`nonzero`](numpy.nonzero.md#numpy.nonzero "numpy.nonzero")로 얻을 수 있습니다.

  ```python
  >>> np.nonzero(mask)
  (array([0, 1]), array([1, 0]))
  ```

  검사를 반전할 수도 있습니다.

  ```python
  >>> mask = np.isin(element, test_elements, invert=True)
  >>> mask
  array([[ True, False],
         [False,  True]])
  >>> element[mask]
  array([0, 6])
  ```

  [`array`](numpy.array.md#numpy.array "numpy.array")가 집합을 처리하는 방식 때문에 다음은 예상대로 동작하지 않습니다.

  ```python
  >>> test_set = {1, 2, 4, 8}
  >>> np.isin(element, test_set)
  array([[False, False],
         [False, False]])
  ```

  집합을 리스트로 변환하면 예상한 결과를 얻습니다.

  ```python
  >>> np.isin(element, list(test_set))
  array([[False,  True],
         [ True, False]])
  ```
