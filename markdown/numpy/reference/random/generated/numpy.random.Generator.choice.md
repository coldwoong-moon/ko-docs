<!-- 원문: https://numpy.org/doc/stable/reference/random/generated/numpy.random.Generator.choice.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# numpy.random.Generator.choice

**Generator.choice(*a*, *size=None*, *replace=True*, *p=None*, *axis=0*, *shuffle=True*)**
  주어진 배열에서 무작위 표본을 생성합니다

  **매개변수:**
    **a : {array_like, int}**
      ndarray이면 그 요소에서 임의 표본을 생성합니다. 정수이면 np.arange(a)에서 임의 표본을 생성합니다.

    **size : {int, tuple[int]}, optional**
      출력 형상입니다. 예를 들어 주어진 형상이 `(m, n, k)`이면 1차원 *a*에서 `m * n * k`개의 표본을 추출합니다. *a*의 차원이 둘 이상이면 *size* 형상이 *axis* 차원에 삽입되므로 출력의 `ndim`은 `a.ndim - 1 + len(size)`가 됩니다. 기본값은 None이며, 이 경우 단일 값을 반환합니다.

    **replace : bool, 선택 사항**
      표본을 복원 추출할지 비복원 추출할지를 지정합니다. 기본값은 True이며, `a`의 값이 여러 번 선택될 수 있다는 뜻입니다.

    **p : 1-D array_like, optional**
      a의 각 항목에 연결된 확률입니다. 지정하지 않으면 표본은 `a`의 모든 항목에 대해 균등 분포를 가정합니다.

    **axis : int, optional**
      선택을 수행할 축입니다. 기본값인 0은 행 단위로 선택합니다.

    **shuffle : bool, 선택 사항**
      비복원 추출할 때 표본을 섞을지를 지정합니다. 기본값은 True이며, False로 하면 속도가 빨라집니다.

  **반환값:**
    **samples : 단일 항목 또는 ndarray**
      생성된 임의 표본입니다

  **발생하는 예외:**
    **ValueError**
      a가 정수이고 0보다 작은 경우, p가 1차원이 아닌 경우, a가 크기 0인 배열 형태인 경우, p가 확률 벡터가 아닌 경우, a와 p의 길이가 다른 경우, 또는 replace=False이고 표본 크기가 모집단 크기보다 큰 경우.

  더 보기

  **[`integers`](numpy.random.Generator.integers.md#numpy.random.Generator.integers "numpy.random.Generator.integers"), [`shuffle`](numpy.random.Generator.shuffle.md#numpy.random.Generator.shuffle "numpy.random.Generator.shuffle"), [`permutation`](numpy.random.Generator.permutation.md#numpy.random.Generator.permutation "numpy.random.Generator.permutation")**

  참고 사항

  `p`로 사용자 지정 확률을 설정하면 기본값보다 더 일반적이지만 효율은 낮은 표본 추출기를 사용합니다. `p`의 각 요소가 1 / len(a)이더라도 일반 표본 추출기는 최적화된 표본 추출기와 다른 표본을 만듭니다.

  `p`는 `float64`로 캐스팅했을 때 합이 1이어야 합니다. 이를 보장하려면 `p = p / np.sum(p, dtype=np.float64)`로 정규화하는 것이 좋습니다.

  `a`를 정수 타입으로 전달하고 `size`를 지정하지 않으면 반환 타입은 네이티브 Python `int`입니다.

  예제

  np.arange(5)에서 크기 3의 균등 임의 표본을 생성합니다.

  ```python
  >>> rng = np.random.default_rng()
  >>> rng.choice(5, 3)
  array([0, 3, 4]) # random
  >>> #This is equivalent to rng.integers(0,5,3)
  ```

  np.arange(5)에서 크기 3의 비균등 임의 표본을 생성합니다.

  ```python
  >>> rng.choice(5, 3, p=[0.1, 0, 0.3, 0.6, 0])
  array([3, 3, 0]) # random
  ```

  np.arange(5)에서 크기 3의 균등 임의 표본을 비복원으로 생성합니다.

  ```python
  >>> rng.choice(5, 3, replace=False)
  array([3,1,0]) # random
  >>> #This is equivalent to rng.permutation(np.arange(5))[:3]
  ```

  2차원 배열에서 첫 번째 축(기본값)을 따라 균등 임의 표본을 비복원으로 생성합니다.

  ```python
  >>> rng.choice([[0, 1, 2], [3, 4, 5], [6, 7, 8]], 2, replace=False)
  array([[3, 4, 5], # random
         [0, 1, 2]])
  ```

  np.arange(5)에서 크기 3의 비균등 임의 표본을 비복원으로 생성합니다.

  ```python
  >>> rng.choice(5, 3, replace=False, p=[0.1, 0, 0.3, 0.6, 0])
  array([2, 3, 0]) # random
  ```

  위의 모든 예는 정수뿐 아니라 임의의 배열 형태 객체로도 반복할 수 있습니다. 예를 들면 다음과 같습니다.

  ```python
  >>> aa_milne_arr = ['pooh', 'rabbit', 'piglet', 'Christopher']
  >>> rng.choice(aa_milne_arr, 5, p=[0.5, 0.1, 0.1, 0.3])
  array(['pooh', 'pooh', 'pooh', 'Christopher', 'piglet'], # random
        dtype='<U11')
  ```
