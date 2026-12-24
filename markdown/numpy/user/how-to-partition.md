<!-- 원문: https://numpy.org/doc/stable/user/how-to-partition.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 일정한 간격의 값으로 배열을 만드는 방법

용도는 비슷하지만 결과가 조금씩 다른 NumPy 함수가 몇 가지 있어, 언제 어떻게 사용해야 하는지 확실히 모르면 혼란스러울 수 있습니다. 다음 안내서는 이러한 함수를 나열하고 권장하는 사용법을 설명하는 것을 목표로 합니다.

여기서 언급하는 함수는 다음과 같습니다.

- [`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")
- [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")
- [`numpy.geomspace`](https://numpy.org/doc/2.5/reference/generated/numpy.geomspace.html#numpy.geomspace "(numpyref에서)")
- [`numpy.logspace`](https://numpy.org/doc/2.5/reference/generated/numpy.logspace.html#numpy.logspace "(numpyref에서)")
- [`numpy.meshgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.meshgrid.html#numpy.meshgrid "(numpyref에서)")
- [`numpy.mgrid`](https://numpy.org/doc/2.5/reference/generated/numpy.mgrid.html#numpy.mgrid "(numpyref에서)")
- [`numpy.ogrid`](https://numpy.org/doc/2.5/reference/generated/numpy.ogrid.html#numpy.ogrid "(numpyref에서)")

## 1차원 영역(구간)

### `linspace`와 `arange` 비교

[`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")와 [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")는 모두 구간(1차원 영역)을 길이가 같은 부분 구간으로 분할하는 방법을 제공합니다. 이러한 분할은 선택한 시작점과 끝점, 그리고 **간격**(부분 구간의 길이)에 따라 달라집니다.

- **정수 간격을 원한다면** [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")**를 사용하세요.**

  [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")는 간격 크기에 의존하여 반환되는 배열의 요소 수를 결정하며, 이 배열에는 끝점이 포함되지 않습니다. 이는 `arange`의 `step` 인수로 결정됩니다.

  예를 들면 다음과 같습니다:

  ```python
  >>> np.arange(0, 10, 2)  # np.arange(start, stop, step)
  array([0, 2, 4, 6, 8])
  ```

  `start`와 `stop` 인수는 정수나 실수여야 하며 복소수는 안 됩니다. [`numpy.arange`](https://numpy.org/doc/2.5/reference/generated/numpy.arange.html#numpy.arange "(numpyref에서)")는 Python 내장 [`range`](../../python/builtins/stdtypes.md#range "(in Python v3.15)")와 비슷합니다.

  부동소수점의 부정확성 때문에 부동소수점 수를 사용한 `arange` 결과가 혼란스러울 수 있습니다. 이 경우에는 대신 [`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")를 사용해야 합니다.
- **끝점을 결과에 포함하려는 경우나 정수가 아닌 간격 크기를 사용하는 경우에는** [`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")**를 사용하세요.**

  [`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")는 끝점을 포함할 *수* 있으며, 반환되는 배열의 요소 수를 지정하는 *num* 인수로부터 간격 크기를 결정합니다.

  끝점의 포함 여부는 선택적 불리언 인수 `endpoint`로 결정되며 기본값은 `True`입니다. `endpoint=False`를 선택하면 간격 크기 계산과 그에 따른 함수의 출력이 달라진다는 점에 유의하세요.

  예를 들면 다음과 같습니다:

  ```python
  >>> np.linspace(0.1, 0.2, num=5)  # np.linspace(start, stop, num)
  array([0.1  , 0.125, 0.15 , 0.175, 0.2  ])
  >>> np.linspace(0.1, 0.2, num=5, endpoint=False)
  array([0.1, 0.12, 0.14, 0.16, 0.18])
  ```

  [`numpy.linspace`](https://numpy.org/doc/2.5/reference/generated/numpy.linspace.html#numpy.linspace "(numpyref에서)")는 복소수 인수로도 사용할 수 있습니다:

  ```python
  >>> np.linspace(1+1.j, 4, 5, dtype=np.complex64)
  array([1.  +1.j  , 1.75+0.75j, 2.5 +0.5j , 3.25+0.25j, 4.  +0.j  ],
        dtype=complex64)
  ```

### 그 밖의 예제

1. `numpy.arange`에서 `step`으로 부동소수점 값을 사용하면 예기치 않은 결과가 나올 수 있습니다. 이를 피하려면 모든 부동소수점 변환이 결과를 계산한 후에 일어나도록 하세요. 예를 들어 다음 코드를

   ```python
   >>> list(np.arange(0.1,0.4,0.1).round(1))
   [0.1, 0.2, 0.3, 0.4]  # endpoint should not be included!
   ```

   다음으로 바꾸세요.

   ```python
   >>> list(np.arange(1, 4, 1) / 10.0)
   [0.1, 0.2, 0.3]  # expected result
   ```
2. 다음 코드와

   ```python
   >>> np.arange(0, 1.12, 0.04)
   array([0.  , 0.04, 0.08, 0.12, 0.16, 0.2 , 0.24, 0.28, 0.32, 0.36, 0.4 ,
          0.44, 0.48, 0.52, 0.56, 0.6 , 0.64, 0.68, 0.72, 0.76, 0.8 , 0.84,
          0.88, 0.92, 0.96, 1.  , 1.04, 1.08, 1.12])
   ```

   다음 코드의 결과에 유의하세요.

   ```python
   >>> np.arange(0, 1.08, 0.04)
   array([0.  , 0.04, 0.08, 0.12, 0.16, 0.2 , 0.24, 0.28, 0.32, 0.36, 0.4 ,
          0.44, 0.48, 0.52, 0.56, 0.6 , 0.64, 0.68, 0.72, 0.76, 0.8 , 0.84,
          0.88, 0.92, 0.96, 1.  , 1.04])
   ```

   이들은 수치 잡음 때문에 서로 다릅니다. 부동소수점 값을 사용할 때는 `0 + 0.04 * 28 < 1.12`가 될 수 있으므로 `1.12`가 구간 안에 들어갑니다. 실제로 바로 그런 경우입니다:

   ```python
   >>> 1.12/0.04
   28.000000000000004
   ```

   그러나 `0 + 0.04 * 27 >= 1.08`이므로 1.08은 제외됩니다:

   ```python
   >>> 1.08/0.04
   27.0
   ```

   또는 `np.arange(0, 28)*0.04`를 사용할 수 있습니다. 이는 끝점이 정수이므로 항상 끝점을 정확하게 제어할 수 있습니다:

   ```python
   >>> np.arange(0, 28)*0.04
   array([0.  , 0.04, 0.08, 0.12, 0.16, 0.2 , 0.24, 0.28, 0.32, 0.36, 0.4 ,
          0.44, 0.48, 0.52, 0.56, 0.6 , 0.64, 0.68, 0.72, 0.76, 0.8 , 0.84,
          0.88, 0.92, 0.96, 1.  , 1.04, 1.08])
   ```

### `geomspace`와 `logspace`

`numpy.geomspace`는 `numpy.linspace`와 비슷하지만 숫자가 로그 스케일에서 일정한 간격(기하수열)으로 놓입니다. 끝점은 결과에 포함됩니다.

예를 들면 다음과 같습니다:

```python
>>> np.geomspace(2, 3, num=5)
array([2.        , 2.21336384, 2.44948974, 2.71080601, 3.        ])
```

`numpy.logspace`는 `numpy.geomspace`와 비슷하지만 시작점과 끝점을 (기본적으로 밑이 10인) 로그로 지정합니다:

```python
>>> np.logspace(2, 3, num=5)
array([ 100.        ,  177.827941  ,  316.22776602,  562.34132519, 1000.        ])
```

선형 공간에서 이 시퀀스는 `base ** start`(`base`의 `start` 거듭제곱)에서 시작하여 `base ** stop`으로 끝납니다:

```python
>>> np.logspace(2, 3, num=5, base=2)
array([4.        , 4.75682846, 5.65685425, 6.72717132, 8.        ])
```

## N차원 영역

N차원 영역은 *격자*로 분할할 수 있습니다. 다음 함수 중 하나를 사용하면 됩니다.

### `meshgrid`

`numpy.meshgrid`의 목적은 1차원 좌표 배열의 집합에서 직사각형 격자를 만드는 것입니다.

다음 배열이 주어졌다고 합시다:

```python
>>> x = np.array([0, 1, 2, 3])
>>> y = np.array([0, 1, 2, 3, 4, 5])
```

`meshgrid`는 이 격자를 결정하는 좌표 쌍을 생성하는 데 사용할 수 있는 두 개의 좌표 배열을 만듭니다.:

```python
>>> xx, yy = np.meshgrid(x, y)
>>> xx
array([[0, 1, 2, 3],
       [0, 1, 2, 3],
       [0, 1, 2, 3],
       [0, 1, 2, 3],
       [0, 1, 2, 3],
       [0, 1, 2, 3]])
>>> yy
array([[0, 0, 0, 0],
       [1, 1, 1, 1],
       [2, 2, 2, 2],
       [3, 3, 3, 3],
       [4, 4, 4, 4],
       [5, 5, 5, 5]])

>>> import matplotlib.pyplot as plt
>>> plt.plot(xx, yy, marker='.', color='k', linestyle='none')
```

![../../../../numpy/_images/meshgrid_plot.png](../../../numpy/_images/meshgrid_plot.png)

### `mgrid`

`numpy.mgrid`는 메시 격자를 만드는 축약 방법으로 사용할 수 있습니다. 함수가 아니지만, 인덱싱하면 다차원 메시 격자를 반환합니다.

```python
>>> xx, yy = np.meshgrid(np.array([0, 1, 2, 3]), np.array([0, 1, 2, 3, 4, 5]))
>>> xx.T, yy.T
(array([[0, 0, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1],
        [2, 2, 2, 2, 2, 2],
        [3, 3, 3, 3, 3, 3]]),
 array([[0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5]]))

>>> np.mgrid[0:4, 0:6]
array([[[0, 0, 0, 0, 0, 0],
        [1, 1, 1, 1, 1, 1],
        [2, 2, 2, 2, 2, 2],
        [3, 3, 3, 3, 3, 3]],

       [[0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5],
        [0, 1, 2, 3, 4, 5]]])
```

### `ogrid`

`numpy.mgrid`와 비슷하게 `numpy.ogrid`는 *열린* 다차원 메시 격자를 반환합니다. 이는 인덱싱했을 때 반환되는 각 배열에서 한 차원만 1보다 크다는 뜻입니다. 이렇게 하면 데이터의 반복을 피해 메모리를 절약할 수 있으며, 이는 대개 바람직합니다.

이러한 희소 좌표 격자는 broadcasting과 함께 사용하기 위한 것입니다. 식에서 모든 좌표를 사용하면 브로드캐스팅을 통해 여전히 전체 차원의 결과 배열이 만들어집니다.

```python
>>> np.ogrid[0:4, 0:6]
(array([[0],
        [1],
        [2],
        [3]]), array([[0, 1, 2, 3, 4, 5]]))
```

여기서 설명한 세 가지 방법은 모두 격자에서 함숫값을 계산하는 데 사용할 수 있습니다.

```python
>>> g = np.ogrid[0:4, 0:6]
>>> zg = np.sqrt(g[0]**2 + g[1]**2)
>>> g[0].shape, g[1].shape, zg.shape
((4, 1), (1, 6), (4, 6))
>>> m = np.mgrid[0:4, 0:6]
>>> zm = np.sqrt(m[0]**2 + m[1]**2)
>>> np.array_equal(zm, zg)
True
```
