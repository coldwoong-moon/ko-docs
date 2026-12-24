<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.integers.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.integers

**Generator.integers(*low*, *high=None*, *size=None*, *dtype=np.int64*, *endpoint=False*)**
  *low*(포함)부터 *high*(제외)까지, 또는 endpoint=True이면 *low*(포함)부터 *high*(포함)까지의 임의 정수를 반환합니다. [`RandomState.randint`](https://numpy.org/doc/2.5/reference/random/generated/numpy.random.RandomState.randint.html)(endpoint=False 사용)와 [`RandomState.random_integers`](https://numpy.org/doc/2.5/reference/random/generated/numpy.random.RandomState.random_integers.html)(endpoint=True 사용)를 대체합니다

  지정한 dtype의 “이산 균등” 분포에서 임의 정수를 반환합니다. *high*가 None(기본값)이면 결과는 0부터 *low*까지입니다.

  **매개변수:**
    **low : int or array-like of ints**
      분포에서 추출할 가장 작은 (부호 있는) 정수입니다(`high=None`이면 예외이며, 이 경우 이 매개변수는 0이 되고 이 값은 *high*로 사용됩니다).

    **high : int or array-like of ints, optional**
      제공하면 분포에서 추출할 가장 큰 (부호 있는) 정수보다 1 큰 값입니다(`high=None`일 때의 동작은 위를 참고). 배열 형태이면 정수 값을 담고 있어야 합니다

    **size : int or tuple of ints, optional**
      출력 형상입니다. 주어진 형상이 예를 들어 `(m, n, k)`이면 `m * n * k`개의 표본을 추출합니다. 기본값은 None이며, 이 경우 값 하나를 반환합니다.

    **dtype : dtype, 선택 사항**
      원하는 결과의 dtype입니다. 바이트 순서는 네이티브여야 합니다. 기본값은 np.int64입니다.

    **endpoint : bool, 선택 사항**
      true이면 기본값인 [low, high) 대신 구간 [low, high]에서 표본을 추출합니다. 기본값은 False입니다

  **반환값:**
    **out : int or ndarray of ints**
      해당 분포에서 추출한 임의 정수로 이루어진 *size* 형상의 배열이며, *size*를 제공하지 않으면 그러한 단일 임의 정수입니다.

  참고 사항

  uint64 dtype으로 브로드캐스팅을 사용할 때 최댓값(2**64)은 표준 정수 타입으로 표현할 수 없습니다. high 배열(high가 None이면 low)은 object dtype이어야 합니다. 예를 들면 array([2**64])입니다.

  참고 문헌

  [1]

  Daniel Lemire., “Fast Random Integer Generation in an Interval”,
  ACM Transactions on Modeling and Computer Simulation 29 (1), 2019,
  <https://arxiv.org/abs/1805.10941>.

  예제

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.integers(2, size=10)
  array([1, 0, 0, 0, 1, 1, 0, 0, 1, 0])  # random
  >>> rng.integers(1, size=10)
  array([0, 0, 0, 0, 0, 0, 0, 0, 0, 0])
  ```

  0부터 4까지(양 끝 포함)의 정수로 이루어진 2 x 4 배열을 생성합니다.

  ```python
  >>> rng.integers(5, size=(2, 4))
  array([[4, 0, 2, 1],
         [3, 2, 2, 0]])  # random
  ```

  서로 다른 상한 3개를 가진 1 x 3 배열을 생성합니다

  ```python
  >>> rng.integers(1, [3, 5, 10])
  array([2, 2, 9])  # random
  ```

  서로 다른 하한 3개를 가진 1 x 3 배열을 생성합니다

  ```python
  >>> rng.integers([1, 5, 7], 10)
  array([9, 8, 7])  # random
  ```

  dtype이 uint8인 브로드캐스팅을 사용하여 2 x 4 배열을 생성합니다

  ```python
  >>> rng.integers([1, 3, 5, 7], [[10], [20]], dtype=np.uint8)
  array([[ 8,  6,  9,  7],
         [ 1, 16,  9, 12]], dtype=uint8)  # random
  ```
