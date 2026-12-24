<!-- 원문: https://numpy.org/doc/stable/user/basics.creation.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 배열 생성

더 보기

[배열 생성 루틴](https://numpy.org/doc/2.5/reference/routines.array-creation.html#routines-array-creation "(numpyref에서)")

## 소개

배열을 만드는 일반적인 메커니즘은 6가지입니다.

1. 다른 Python 구조(즉 리스트와 튜플)에서 변환
2. NumPy의 내장 배열 생성 함수(예: arange, ones, zeros 등)
3. 기존 배열의 복제, 결합 또는 변경
4. 표준 형식이나 사용자 정의 형식으로 디스크에서 배열 읽기
5. 문자열이나 버퍼를 사용해 원시 바이트로 배열 만들기
6. 특수 라이브러리 함수(예: random) 사용

이러한 방법을 사용해 ndarray나 [구조화된 배열](basics.rec.md#structured-arrays)을 만들 수 있습니다. 이 문서에서는 ndarray를 생성하는 일반적인 방법을 다룹니다.

## 1) Python 시퀀스를 NumPy 배열로 변환

NumPy 배열은 리스트나 튜플 같은 Python 시퀀스를 사용해 정의할 수 있습니다. 리스트와 튜플은 각각 `[...]`와 `(...)`로 정의합니다. 리스트와 튜플로 ndarray 생성을 정의할 수 있습니다.

- 숫자의 리스트는 1차원 배열을 만들고,
- 리스트의 리스트는 2차원 배열을 만들며,
- 더 중첩된 리스트는 더 높은 차원의 배열을 만듭니다. 일반적으로 NumPy에서는 모든 배열 객체를 **ndarray**라고 합니다.

```python
>>> import numpy as np
>>> a1D = np.array([1, 2, 3, 4])
>>> a2D = np.array([[1, 2], [3, 4]])
>>> a3D = np.array([[[1, 2], [3, 4]], [[5, 6], [7, 8]]])
```

[`numpy.array`](https://numpy.org/doc/2.5/reference/generated/numpy.array.html#numpy.array "(numpyref에서)")를 사용해 새 배열을 정의할 때는 배열 요소의 [dtype](basics.types.md)을 고려해야 하며, 이는 명시적으로 지정할 수 있습니다. 이 기능을 사용하면 기반 자료 구조와 C/C++ 함수에서 요소가 처리되는 방식을 더 잘 제어할 수 있습니다. `dtype`을 사용할 때 값이 맞지 않으면 NumPy가 오류를 발생시킬 수 있습니다:

```python
>>> import numpy as np
>>> np.array([127, 128, 129], dtype=np.int8)
Traceback (most recent call last):
...
OverflowError: Python integer 128 out of bounds for int8
```

8비트 부호 있는 정수는 -128부터 127까지의 정수를 나타냅니다. `int8` 배열에 이 범위를 벗어나는 정수를 대입하면 오버플로가 발생합니다. 이 기능은 자주 오해를 받습니다. 일치하지 않는 `dtypes`로 계산을 수행하면 원하지 않는 결과를 얻을 수 있습니다. 예를 들면 다음과 같습니다:

```python
>>> import numpy as np
>>> a = np.array([2, 3, 4], dtype=np.uint32)
>>> b = np.array([5, 6, 7], dtype=np.uint32)
>>> c_unsigned32 = a - b
>>> print('unsigned c:', c_unsigned32, c_unsigned32.dtype)
unsigned c: [4294967293 4294967293 4294967293] uint32
>>> c_signed32 = a - b.astype(np.int32)
>>> print('signed c:', c_signed32, c_signed32.dtype)
signed c: [-3 -3 -3] int64
```

`dtype`이 `uint32`로 같은 두 배열로 연산을 수행하면 결과 배열도 같은 타입이라는 점에 주목하세요. `dtype`이 서로 다른 배열로 연산을 수행하면 NumPy는 계산에 관련된 모든 배열 요소를 충족하는 새 타입을 할당합니다. 여기서는 `uint32`와 `int32`를 모두 `int64`로 표현할 수 있습니다.

NumPy의 기본 동작은 32비트 또는 64비트 부호 있는 정수(플랫폼에 따라 다르며 C `long`의 크기와 일치)나 배정밀도 부동소수점 숫자로 배열을 만드는 것입니다. 정수 배열이 특정 타입이기를 기대한다면 배열을 만들 때 dtype을 지정해야 합니다.

## 2) NumPy의 내장 배열 생성 함수

NumPy에는 [배열 생성 루틴](https://numpy.org/doc/2.5/reference/routines.array-creation.html#routines-array-creation "(numpyref에서)")에 정리된 대로 배열을 만드는 내장 함수가 40개 넘게 있습니다. 이 함수들은 생성하는 배열의 차원에 따라 대략 세 가지 범주로 나눌 수 있습니다.

1. 1차원 배열
2. 2차원 배열
3. ndarrays

### 1 - 1차원 배열 생성 함수

[`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")와 [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)") 같은 1차원 배열 생성 함수에는 일반적으로 `start`와 `stop`이라는 최소 두 개의 입력이 필요합니다.

[`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")는 값이 일정하게 증가하는 배열을 만듭니다. 전체 정보와 예제는 해당 문서를 확인하세요. 몇 가지 예를 보여 드리면 다음과 같습니다:

```python
>>> import numpy as np
>>> np.arange(10)
array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
>>> np.arange(2, 10, dtype=np.float64)
array([2., 3., 4., 5., 6., 7., 8., 9.])
>>> np.arange(2, 3, 0.1)
array([2. , 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 2.8, 2.9])
```

참고: [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")의 모범 사례는 시작, 끝, 간격에 정수 값을 사용하는 것입니다. `dtype`과 관련해서는 몇 가지 미묘한 점이 있습니다. 두 번째 예제에서는 `dtype`이 정의되어 있습니다. 세 번째 예제에서는 간격 `0.1`을 수용하기 위해 배열이 `dtype=np.float64`입니다. 반올림 오차 때문에 `stop` 값이 포함될 때도 있습니다.

[`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")는 지정한 시작 값과 끝 값 사이에서 같은 간격으로 떨어진, 지정한 수의 요소를 가진 배열을 만듭니다. 예를 들면 다음과 같습니다.

```python
>>> import numpy as np
>>> np.linspace(1., 4., 6)
array([1. ,  1.6,  2.2,  2.8,  3.4,  4. ])
```

이 생성 함수의 장점은 요소의 수와 시작점 및 끝점을 보장할 수 있다는 것입니다. 앞의 `arange(start, stop, step)`에는 `stop` 값이 포함되지 않습니다.

### 2 - 2차원 배열 생성 함수

[`numpy.eye`](https://numpy.org/doc/2.5/reference/generated/numpy.eye.html#numpy.eye "(numpyref에서)"), [`numpy.diag`](https://numpy.org/doc/2.5/reference/generated/numpy.diag.html#numpy.diag "(numpyref에서)"), [`numpy.vander`](https://numpy.org/doc/2.5/reference/generated/numpy.vander.html#numpy.vander "(numpyref에서)") 같은 2차원 배열 생성 함수는 2차원 배열로 표현되는 특수 행렬의 속성을 정의합니다.

`np.eye(n, m)`은 2차원 단위 행렬을 정의합니다. 다음과 같이 i=j인(행 인덱스와 열 인덱스가 같은) 요소는 1이고 나머지는 0입니다:

```python
>>> import numpy as np
>>> np.eye(3)
array([[1., 0., 0.],
       [0., 1., 0.],
       [0., 0., 1.]])
>>> np.eye(3, 5)
array([[1., 0., 0., 0., 0.],
       [0., 1., 0., 0., 0.],
       [0., 0., 1., 0., 0.]])
```

[`numpy.diag`](https://numpy.org/doc/2.5/reference/generated/numpy.diag.html#numpy.diag "(numpyref에서)")는 대각선을 따라 주어진 값이 있는 정사각 2차원 배열을 정의할 수 있고, *또는* 2차원 배열이 주어지면 대각 요소로만 이루어진 1차원 배열을 반환합니다. 이 두 배열 생성 함수는 다음과 같이 선형대수를 할 때 도움이 됩니다:

```python
>>> import numpy as np
>>> np.diag([1, 2, 3])
array([[1, 0, 0],
       [0, 2, 0],
       [0, 0, 3]])
>>> np.diag([1, 2, 3], 1)
array([[0, 1, 0, 0],
       [0, 0, 2, 0],
       [0, 0, 0, 3],
       [0, 0, 0, 0]])
>>> a = np.array([[1, 2], [3, 4]])
>>> np.diag(a)
array([1, 4])
```

`vander(x, n)`은 방데르몽드 행렬을 2차원 NumPy 배열로 정의합니다. 방데르몽드 행렬의 각 열은 입력 1차원 배열, 리스트 또는 튜플인 `x`의 감소하는 거듭제곱이며, 가장 높은 다항식 차수는 `n-1`입니다. 이 배열 생성 루틴은 다음과 같이 선형 최소제곱 모델을 생성할 때 도움이 됩니다:

```python
>>> import numpy as np
>>> np.vander(np.linspace(0, 2, 5), 2)
array([[0. , 1. ],
      [0.5, 1. ],
      [1. , 1. ],
      [1.5, 1. ],
      [2. , 1. ]])
>>> np.vander([1, 2, 3, 4], 2)
array([[1, 1],
       [2, 1],
       [3, 1],
       [4, 1]])
>>> np.vander((1, 2, 3, 4), 4)
array([[ 1,  1,  1,  1],
       [ 8,  4,  2,  1],
       [27,  9,  3,  1],
       [64, 16,  4,  1]])
```

### 3 - 일반 ndarray 생성 함수

[`numpy.ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ones.html#numpy.ones "(numpyref에서)"), [`numpy.zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)"), `random` 같은 ndarray 생성 함수는 원하는 형상을 바탕으로 배열을 정의합니다. ndarray 생성 함수는 차원의 수와 각 차원의 길이를 튜플이나 리스트로 지정하여 어떤 차원의 배열이든 만들 수 있습니다.

[`numpy.zeros`](https://numpy.org/doc/2.5/reference/generated/numpy.zeros.html#numpy.zeros "(numpyref에서)")는 0 값으로 채워진, 지정한 형상의 배열을 만듭니다. 기본 dtype은 `float64`입니다:

```python
>>> import numpy as np
>>> np.zeros((2, 3))
array([[0., 0., 0.],
       [0., 0., 0.]])
>>> np.zeros((2, 3, 2))
array([[[0., 0.],
        [0., 0.],
        [0., 0.]],

       [[0., 0.],
        [0., 0.],
        [0., 0.]]])
```

[`numpy.ones`](https://numpy.org/doc/2.5/reference/generated/numpy.ones.html#numpy.ones "(numpyref에서)")는 1 값으로 채워진 배열을 만듭니다. 그 밖의 모든 면에서는 다음과 같이 `zeros`와 동일합니다:

```python
>>> import numpy as np
>>> np.ones((2, 3))
array([[1., 1., 1.],
       [1., 1., 1.]])
>>> np.ones((2, 3, 2))
array([[[1., 1.],
        [1., 1.],
        [1., 1.]],

       [[1., 1.],
        [1., 1.],
        [1., 1.]]])
```

`default_rng`의 결과가 가진 `random` 메서드는 0과 1 사이의 무작위 값으로 채워진 배열을 만듭니다. 이 메서드는 `numpy.random` 라이브러리에 포함되어 있습니다. 아래에서는 형상이 각각 (2,3)과 (2,3,2)인 두 배열을 만듭니다. 이 의사 난수를 재현할 수 있도록 시드를 42로 설정했습니다:

```python
>>> import numpy as np
>>> from numpy.random import default_rng
>>> default_rng(42).random((2,3))
array([[0.77395605, 0.43887844, 0.85859792],
       [0.69736803, 0.09417735, 0.97562235]])
>>> default_rng(42).random((2,3,2))
array([[[0.77395605, 0.43887844],
        [0.85859792, 0.69736803],
        [0.09417735, 0.97562235]],
       [[0.7611397 , 0.78606431],
        [0.12811363, 0.45038594],
        [0.37079802, 0.92676499]]])
```

[`numpy.indices`](https://numpy.org/doc/2.5/reference/generated/numpy.indices.html#numpy.indices "(numpyref에서)")는 (차원이 하나 더 많은 배열로 쌓인) 배열의 집합을 만듭니다. 차원마다 하나씩 만들어지며 각각은 해당 차원에서의 변화를 나타냅니다:

```python
>>> import numpy as np
>>> np.indices((3,3))
array([[[0, 0, 0],
        [1, 1, 1],
        [2, 2, 2]],
       [[0, 1, 2],
        [0, 1, 2],
        [0, 1, 2]]])
```

이는 규칙적인 격자에서 다차원 함수를 평가할 때 특히 유용합니다.

## 3) 기존 배열의 복제, 결합 또는 변경

배열을 만든 다음에는 기존 배열을 복제, 결합 또는 변경하여 새 배열을 만들 수 있습니다. 배열이나 그 요소를 새 변수에 대입할 때는 명시적으로 배열에 [`numpy.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.copy.html#numpy.copy "(numpyref에서)")를 적용해야 합니다. 그렇지 않으면 그 변수는 원래 배열을 바라보는 뷰입니다. 다음 예제를 생각해 봅시다:

```python
>>> import numpy as np
>>> a = np.array([1, 2, 3, 4, 5, 6])
>>> b = a[:2]
>>> b += 1
>>> print('a =', a, '; b =', b)
a = [2 3 3 4 5 6] ; b = [2 3]
```

이 예제에서는 새 배열을 만들지 않았습니다. `a`의 처음 두 요소를 바라보는 변수 `b`를 만든 것입니다. `b`에 1을 더하면 `a[:2]`에 1을 더한 것과 같은 결과를 얻습니다. *새* 배열을 만들고 싶다면 다음과 같이 [`numpy.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.copy.html#numpy.copy "(numpyref에서)") 배열 생성 루틴을 사용하세요:

```python
>>> import numpy as np
>>> a = np.array([1, 2, 3, 4])
>>> b = a[:2].copy()
>>> b += 1
>>> print('a = ', a, 'b = ', b)
a =  [1 2 3 4] b =  [2 3]
```

자세한 정보와 예제는 [사본과 뷰](quickstart.md#quickstart-copies-and-views)를 살펴보세요.

[`numpy.vstack`](https://numpy.org/doc/2.5/reference/generated/numpy.vstack.html#numpy.vstack "(numpyref에서)"), [`numpy.hstack`](https://numpy.org/doc/2.5/reference/generated/numpy.hstack.html#numpy.hstack "(numpyref에서)"), [`numpy.block`](https://numpy.org/doc/2.5/reference/generated/numpy.block.html#numpy.block "(numpyref에서)") 등 기존 배열을 결합하는 루틴이 여러 개 있습니다. 다음은 `block`을 사용해 네 개의 2x2 배열을 하나의 4x4 배열로 결합하는 예입니다:

```python
>>> import numpy as np
>>> A = np.ones((2, 2))
>>> B = np.eye(2, 2)
>>> C = np.zeros((2, 2))
>>> D = np.diag((-3, -4))
>>> np.block([[A, B], [C, D]])
array([[ 1.,  1.,  1.,  0.],
       [ 1.,  1.,  0.,  1.],
       [ 0.,  0., -3.,  0.],
       [ 0.,  0.,  0., -4.]])
```

다른 루틴도 비슷한 구문으로 ndarray를 결합합니다. 더 많은 예제와 구문은 해당 루틴의 문서를 확인하세요.

## 4) 표준 형식이나 사용자 정의 형식으로 디스크에서 배열 읽기

이는 큰 배열을 만드는 가장 일반적인 경우입니다. 세부 사항은 디스크에 있는 데이터의 형식에 따라 크게 달라집니다. 이 절에서는 다양한 형식을 다루는 방법에 대한 일반적인 조언을 제공합니다. 입출력에 대한 더 자세한 예제는 [파일을 읽고 쓰는 방법](how-to-io.md#how-to-io)을 참고하세요.

### 표준 바이너리 형식

여러 분야에는 배열 데이터를 위한 표준 형식이 있습니다. 다음은 이러한 형식을 읽어 NumPy 배열을 반환하는 알려진 Python 라이브러리가 있는 것들의 목록입니다(읽어서 NumPy 배열로 변환할 수 있는 다른 형식도 있을 수 있으므로 마지막 절도 확인하세요)

```python
HDF5: h5py
FITS: Astropy
```

직접 읽을 수는 없지만 변환하기가 어렵지 않은 형식의 예로는 PIL(jpg, png 등 많은 이미지 형식을 읽고 쓸 수 있음)과 같은 라이브러리가 지원하는 형식이 있습니다.

### 일반적인 ASCII 형식

쉼표로 구분된 값(csv)이나 탭으로 구분된 값(tsv) 파일과 같은 구분 파일은 Excel이나 LabView 같은 프로그램에서 사용됩니다. Python 함수로 이러한 파일을 한 줄씩 읽고 파싱할 수 있습니다. NumPy에는 구분된 데이터가 있는 파일을 가져오는 두 가지 표준 루틴인 [`numpy.loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)")와 [`numpy.genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)")가 있습니다. 이 함수들의 더 복잡한 사용 사례는 [파일 읽기와 쓰기](how-to-io.md)에 있습니다. `simple.csv`가 주어졌을 때의 간단한 예는 다음과 같습니다.

```bash
$ cat simple.csv
x, y
0, 0
1, 1
2, 4
3, 9
```

`simple.csv`는 [`numpy.loadtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.loadtxt.html#numpy.loadtxt "(numpyref에서)")를 사용해 가져옵니다:

```python
>>> import numpy as np
>>> np.loadtxt('simple.csv', delimiter = ',', skiprows = 1)
array([[0., 0.],
       [1., 1.],
       [2., 4.],
       [3., 9.]])
```

더 일반적인 ASCII 파일은 `scipy.io`와 [Pandas](https://pandas.pydata.org/)를 사용해 읽을 수 있습니다.

## 5) 문자열이나 버퍼를 사용해 원시 바이트로 배열 만들기

사용할 수 있는 접근 방식은 다양합니다. 파일의 형식이 비교적 단순하다면 간단한 입출력 라이브러리를 작성하고 NumPy의 `fromfile()` 함수와 `.tofile()` 메서드를 사용해 NumPy 배열을 직접 읽고 쓸 수 있습니다(단, 바이트 순서에 주의하세요!). 데이터를 읽는 좋은 C 또는 C++ 라이브러리가 있다면 다양한 기법으로 그 라이브러리를 래핑할 수 있지만, 이는 분명히 훨씬 더 많은 작업이며 C나 C++와 인터페이스하기 위한 상당히 고급 지식이 필요합니다.

## 6) 특수 라이브러리 함수(예: SciPy, pandas, OpenCV) 사용

NumPy는 Python 과학 계산 스택에서 배열 컨테이너를 위한 기본 라이브러리입니다. SciPy, Pandas, OpenCV를 비롯한 많은 Python 라이브러리가 데이터 교환을 위한 공통 형식으로 NumPy ndarray를 사용합니다. 이 라이브러리들은 NumPy 배열을 만들고, 연산하고, 다룰 수 있습니다.
