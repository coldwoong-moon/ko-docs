<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.bincount.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.bincount

**numpy.bincount(*x*, */*, *weights=None*, *minlength=0*)**
  음이 아닌 정수 배열에서 각 값이 나타나는 횟수를 셉니다.

  (크기 1인) 빈의 개수는 *x*의 최댓값보다 하나 많습니다. *minlength*를 지정하면 출력 배열에는 적어도 이 수만큼의 빈이 있습니다(다만 *x*의 내용에 따라 필요하면 더 길어집니다). 각 빈은 그 인덱스 값이 *x*에 나타나는 횟수를 나타냅니다. *weights*를 지정하면 입력 배열에 그 가중치가 적용됩니다. 즉, 값 `n`이 위치 `i`에 있으면 `out[n] += 1` 대신 `out[n] += weight[i]`를 수행합니다.

  **매개변수:**
    **x : array_like, 1차원, 음이 아닌 int**
      입력 배열.

    **weights : array_like, optional**
      가중치이며, *x*와 형상이 같은 배열입니다.

    **minlength : int, optional**
      출력 배열의 최소 빈 개수입니다.

  **반환값:**
    **out : ndarray of ints**
      입력 배열을 빈으로 나눈 결과입니다. *out*의 길이는 `np.amax(x)+1`과 같습니다.

  **발생하는 예외:**
    **ValueError**
      입력이 1차원이 아니거나 음수 값 요소를 포함하는 경우, 또는 *minlength*가 음수인 경우.

    **TypeError**
      입력의 형이 float 또는 complex인 경우.

  더 보기

  **[`histogram`](numpy.histogram.md#numpy.histogram "numpy.histogram"), [`digitize`](numpy.digitize.md#numpy.digitize "numpy.digitize"), [`unique`](numpy.unique.md#numpy.unique "numpy.unique")**

  예제

  ```python
  >>> import numpy as np
  >>> np.bincount(np.arange(5))
  array([1, 1, 1, 1, 1])
  >>> np.bincount(np.array([0, 1, 1, 3, 2, 1, 7]))
  array([1, 3, 1, 1, 0, 0, 0, 1])
  ```

  ```python
  >>> x = np.array([0, 1, 1, 3, 2, 1, 7, 23])
  >>> np.bincount(x).size == np.amax(x)+1
  True
  ```

  입력 배열은 정수 dtype이어야 하며, 그렇지 않으면 TypeError가 발생합니다.

  ```python
  >>> np.bincount(np.arange(5, dtype=np.float64))
  Traceback (most recent call last):
    ...
  TypeError: Cannot cast array data from dtype('float64') to dtype('int64')
  according to the rule 'safe'
  ```

  `bincount`는 `weights` 키워드를 사용하여 배열의 가변 크기 청크에 대한 합을 구하는 데 사용할 수 있습니다.

  ```python
  >>> w = np.array([0.3, 0.5, 0.2, 0.7, 1., -0.6]) # weights
  >>> x = np.array([0, 1, 1, 2, 2, 2])
  >>> np.bincount(x,  weights=w)
  array([ 0.3,  0.7,  1.1])
  ```
