<!-- 원문: https://numpy.org/doc/stable/reference/generated/numpy.take_along_axis.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.take_along_axis

**numpy.take_along_axis(*arr*, *indices*, *axis=-1*)[[소스]](https://github.com/numpy/numpy/blob/v2.5.5/numpy/lib/_shape_base_impl.py#L60-L179)**
  1차원 인덱스와 데이터 슬라이스를 대응시켜 입력 배열에서 값을 가져옵니다.

  이 함수는 인덱스 배열과 데이터 배열에서 지정한 축 방향으로 놓인 서로 대응하는 1차원 슬라이스를 순회하며, 전자를 사용하여 후자에서 값을 찾습니다. 이 슬라이스들은 길이가 서로 다를 수 있습니다.

  [`argsort`](numpy.argsort.md#numpy.argsort "numpy.argsort")와 [`argpartition`](https://numpy.org/doc/2.5/reference/generated/numpy.argpartition.html#numpy.argpartition "(numpyref에서)")처럼 축을 따라 인덱스를 반환하는 함수는 이 함수에 적합한 인덱스를 만들어 냅니다.

  **매개변수:**
    **arr : ndarray (Ni…, M, Nk…)**
      원본 배열입니다

    **indices : ndarray (Ni…, J, Nk…)**
      `arr`의 각 1차원 슬라이스를 따라 가져올 인덱스입니다. `arr`의 차원과 일치해야 하지만, 차원 Ni와 Nj는 `arr`에 대해 브로드캐스트할 수 있기만 하면 됩니다.

    **axis : int or None, optional**
      1차원 슬라이스를 가져올 축입니다. axis가 None이면 [`sort`](numpy.sort.md#numpy.sort "numpy.sort") 및 [`argsort`](numpy.argsort.md#numpy.argsort "numpy.argsort")와의 일관성을 위해 입력 배열을 먼저 1차원으로 평탄화한 것처럼 취급합니다.

      버전 2.3에서 변경: 이제 기본값은 `-1`입니다.

  **반환값:**
    **out: ndarray (Ni…, J, Nk…)**
      인덱싱한 결과입니다.

  더 보기

  **[`take`](numpy.take.md#numpy.take "numpy.take")**
    모든 1차원 슬라이스에 같은 인덱스를 사용하여 축을 따라 가져옵니다

  **[`put_along_axis`](https://numpy.org/doc/2.5/reference/generated/numpy.put_along_axis.html#numpy.put_along_axis "(numpyref에서)")**
    1차원 인덱스 슬라이스와 데이터 슬라이스를 대응시켜 대상 배열에 값을 넣습니다

  참고 사항

  이는 `ii`와 `kk`를 각각 인덱스의 튜플로 설정하는 다음과 같은 [`ndindex`](https://numpy.org/doc/2.5/reference/generated/numpy.ndindex.html#numpy.ndindex "(numpyref에서)") 및 [`s_`](https://numpy.org/doc/2.5/reference/generated/numpy.s_.html#numpy.s_ "(numpyref에서)") 사용과 동등합니다(그러나 더 빠릅니다):

  ```python
  Ni, M, Nk = a.shape[:axis], a.shape[axis], a.shape[axis+1:]
  J = indices.shape[axis]  # Need not equal M
  out = np.empty(Ni + (J,) + Nk)

  for ii in ndindex(Ni):
      for kk in ndindex(Nk):
          a_1d       = a      [ii + s_[:,] + kk]
          indices_1d = indices[ii + s_[:,] + kk]
          out_1d     = out    [ii + s_[:,] + kk]
          for j in range(J):
              out_1d[j] = a_1d[indices_1d[j]]
  ```

  안쪽 반복문을 없애면 마지막 두 줄은 다음과 동등합니다:

  ```python
  out_1d[:] = a_1d[indices_1d]
  ```

  예제

  ```python
  >>> import numpy as np
  ```

  다음 예시 배열에 대해

  ```python
  >>> a = np.array([[10, 30, 20], [60, 40, 50]])
  ```

  sort를 직접 사용하거나, argsort와 이 함수를 사용하여 정렬할 수 있습니다

  ```python
  >>> np.sort(a, axis=1)
  array([[10, 20, 30],
         [40, 50, 60]])
  >>> ai = np.argsort(a, axis=1)
  >>> ai
  array([[0, 2, 1],
         [1, 2, 0]])
  >>> np.take_along_axis(a, ai, axis=1)
  array([[10, 20, 30],
         [40, 50, 60]])
  ```

  `keepdims`로 크기가 1인 차원을 유지하면 max와 min에도 같은 방법을 쓸 수 있습니다.

  ```python
  >>> np.max(a, axis=1, keepdims=True)
  array([[30],
         [60]])
  >>> ai = np.argmax(a, axis=1, keepdims=True)
  >>> ai
  array([[1],
         [0]])
  >>> np.take_along_axis(a, ai, axis=1)
  array([[30],
         [60]])
  ```

  max와 min을 동시에 구하려면 먼저 인덱스를 쌓으면 됩니다

  ```python
  >>> ai_min = np.argmin(a, axis=1, keepdims=True)
  >>> ai_max = np.argmax(a, axis=1, keepdims=True)
  >>> ai = np.concatenate([ai_min, ai_max], axis=1)
  >>> ai
  array([[0, 1],
         [1, 0]])
  >>> np.take_along_axis(a, ai, axis=1)
  array([[10, 30],
         [40, 60]])
  ```
