<!-- 원문: https://numpy.org/doc/stable/user/absolute_beginners.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# NumPy: 왕초보를 위한 기초

NumPy 왕초보 안내서에 오신 것을 환영합니다!

NumPy(**Num**erical **Py**thon)는 과학과 공학 분야에서 널리 사용되는 오픈 소스 Python 라이브러리입니다. NumPy 라이브러리에는 동질적인 N차원 `ndarray`와 같은 다차원 배열 자료 구조와, 이 자료 구조에서 효율적으로 동작하는 방대한 함수 라이브러리가 들어 있습니다. NumPy에 대한 자세한 내용은 [NumPy란 무엇인가요](whatisnumpy.md#whatisnumpy)에서 확인할 수 있으며, 의견이나 제안이 있다면 [연락해 주세요](https://numpy.org/community/)!

## NumPy를 임포트하는 방법

[NumPy를 설치](https://numpy.org/install/)한 다음에는 다음과 같이 Python 코드로 임포트할 수 있습니다:

```python
import numpy as np
```

널리 쓰이는 이 관례를 따르면 짧고 알아보기 쉬운 접두사(`np.`)로 NumPy 기능에 접근하면서, 이름이 같은 다른 기능과 NumPy 기능을 구별할 수 있습니다.

## 예제 코드 읽기

NumPy 문서 곳곳에서 다음과 같은 블록을 볼 수 있습니다:

```python
>>> a = np.array([[1, 2, 3],
...               [4, 5, 6]])
>>> a.shape
(2, 3)
```

`>>>` 또는 `...` 뒤에 나오는 텍스트는 **입력**, 즉 스크립트나 Python 프롬프트에 입력하는 코드입니다. 그 밖의 모든 것은 **출력**, 즉 코드를 실행한 결과입니다. `>>>`와 `...`는 코드의 일부가 아니며 Python 프롬프트에 입력하면 오류가 발생할 수 있다는 점에 유의하세요.

예제의 코드를 실행하려면 Python 스크립트나 REPL에 복사해 붙여 넣거나, 문서 곳곳에서 제공하는 브라우저 내 실험적 대화형 예제를 사용하면 됩니다.

## 왜 NumPy를 사용하나요?

Python 리스트는 훌륭한 범용 컨테이너입니다. 리스트는 “이질적”일 수 있어 다양한 타입의 요소를 담을 수 있으며, 소수의 요소에 개별 연산을 수행할 때는 상당히 빠릅니다.

데이터의 특성과 수행해야 하는 연산의 유형에 따라서는 다른 컨테이너가 더 적합할 수 있습니다. 이러한 특성을 활용하면 속도를 높이고 메모리 소비를 줄이며, 다양한 일반적인 처리 작업을 위한 고수준 구문을 제공할 수 있습니다. NumPy는 CPU에서 처리해야 할 “동질적인”(같은 타입의) 데이터가 대량으로 있을 때 빛을 발합니다.

## “배열”이란 무엇인가요?

컴퓨터 프로그래밍에서 배열은 데이터를 저장하고 꺼내기 위한 구조입니다. 배열은 흔히 각 칸이 데이터 요소 하나를 저장하는, 공간상의 격자인 것처럼 이야기합니다. 예를 들어 데이터의 각 요소가 숫자라면 “1차원” 배열은 다음과 같은 목록으로 시각화할 수 있습니다.

\[\begin{split}\begin{array}{|c||c|c|c|} \hline 1 & 5 & 2 & 0 \\ \hline \end{array}\end{split}\]

2차원 배열은 표와 같습니다.

\[\begin{split}\begin{array}{|c||c|c|c|} \hline 1 & 5 & 2 & 0 \\ \hline 8 & 3 & 6 & 1 \\ \hline 1 & 7 & 2 & 9 \\ \hline \end{array}\end{split}\]

3차원 배열은 별도의 페이지에 인쇄한 것처럼 쌓여 있는 표들의 집합과 같습니다. NumPy에서는 이 개념이 임의의 수의 차원으로 일반화되며, 그래서 기본 배열 클래스를 `ndarray`라고 부릅니다. 이는 “N차원 배열”을 나타냅니다.

대부분의 NumPy 배열에는 몇 가지 제약이 있습니다. 예를 들면 다음과 같습니다.

- 배열의 모든 요소는 같은 타입의 데이터여야 합니다.
- 일단 생성되면 배열의 전체 크기는 변경할 수 없습니다.
- 형상은 “들쭉날쭉”하지 않고 “직사각형”이어야 합니다. 예를 들어 2차원 배열의 각 행은 열의 수가 같아야 합니다.

이러한 조건이 충족되면 NumPy는 이 특성을 활용하여 제약이 덜한 자료 구조보다 더 빠르고, 메모리를 더 효율적으로 사용하며, 더 편리하게 쓸 수 있는 배열을 만듭니다.

이 문서의 나머지 부분에서는 “배열”이라는 단어를 `ndarray`의 인스턴스를 가리키는 데 사용합니다.

## 배열의 기초

배열을 초기화하는 한 가지 방법은 리스트와 같은 Python 시퀀스를 사용하는 것입니다. 예를 들면 다음과 같습니다:

```python
>>> a = np.array([1, 2, 3, 4, 5, 6])
>>> a
array([1, 2, 3, 4, 5, 6])
```

배열의 요소에는 [여러 가지 방법](quickstart.md#quickstart-indexing-slicing-and-iterating)으로 접근할 수 있습니다. 예를 들어 원래 리스트의 요소에 접근할 때처럼, 대괄호 안에 요소의 정수 인덱스를 사용하여 이 배열의 개별 요소에 접근할 수 있습니다.

```python
>>> a[0]
1
```

참고

내장 Python 시퀀스와 마찬가지로 NumPy 배열은 “0부터 인덱싱”됩니다. 배열의 첫 번째 요소에는 `1`이 아니라 인덱스 `0`으로 접근합니다.

원래 리스트와 마찬가지로 배열은 가변입니다.

```python
>>> a[0] = 10
>>> a
array([10,  2,  3,  4,  5,  6])
```

또한 원래 리스트와 마찬가지로 Python 슬라이스 표기법을 인덱싱에 사용할 수 있습니다.

```python
>>> a[:3]
array([10, 2, 3])
```

한 가지 큰 차이점은, 리스트의 슬라이스 인덱싱은 요소를 새 리스트로 복사하지만 배열의 슬라이싱은 *뷰*, 즉 원래 배열의 데이터를 참조하는 객체를 반환한다는 것입니다. 뷰를 사용해 원래 배열을 변경할 수 있습니다.

```python
>>> b = a[3:]
>>> b
array([4, 5, 6])
>>> b[0] = 40
>>> a
array([ 10,  2,  3, 40,  5,  6])
```

배열 연산이 언제 사본이 아닌 뷰를 반환하는지에 대한 더 포괄적인 설명은 [사본과 뷰](basics.copies.md#basics-copies-and-views)를 참고하세요.

2차원 이상의 배열은 중첩된 Python 시퀀스로 초기화할 수 있습니다:

```python
>>> a = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
>>> a
array([[ 1,  2,  3,  4],
       [ 5,  6,  7,  8],
       [ 9, 10, 11, 12]])
```

NumPy에서는 배열의 차원을 “축”이라고도 합니다. 이 용어는 배열의 차원 수와 배열이 나타내는 데이터의 차원 수를 구별하는 데 유용할 수 있습니다. 예를 들어 배열 `a`는 각각 4차원 공간에 놓인 세 점을 나타낼 수 있지만, `a`의 “축”은 두 개뿐입니다.

배열과 리스트의 리스트 사이의 또 다른 차이점은, 배열의 요소에는 각 축의 인덱스를 쉼표로 구분하여 *하나의* 대괄호 안에 지정해 접근할 수 있다는 것입니다. 예를 들어 요소 `8`은 행 `1`, 열 `3`에 있습니다.

```python
>>> a[1, 3]
8
```

참고

수학에서는 행렬의 요소를 행 인덱스를 먼저, 열 인덱스를 나중에 써서 가리키는 것이 익숙한 관행입니다. 2차원 배열에서는 이것이 맞지만, 열 인덱스가 *마지막*에 오고 행 인덱스가 *끝에서 두 번째*에 온다고 생각하는 편이 더 나은 개념 모델입니다. 이는 차원 수가 *몇 개*인 배열에도 일반화됩니다.

참고

0-D(0차원) 배열을 “스칼라”, 1-D(1차원) 배열을 “벡터”, 2-D(2차원) 배열을 “행렬”, N-D(N차원, 여기서 “N”은 보통 2보다 큰 정수) 배열을 “텐서”라고 부르는 것을 들을 수도 있습니다. 명확성을 위해, 배열을 가리킬 때는 수학 용어를 피하는 것이 가장 좋습니다. 이러한 이름을 가진 수학적 대상은 배열과 다르게 동작하고(예를 들어 “행렬” 곱셈은 “배열” 곱셈과 근본적으로 다릅니다), 과학용 Python 생태계에는 이러한 이름을 가진 다른 객체도 있기 때문입니다(예를 들어 PyTorch의 기본 자료 구조는 “텐서”입니다).

## 배열 어트리뷰트

*이 절에서는 배열의* `ndim`, `shape`, `size`, `dtype` *어트리뷰트를 다룹니다*.

---

배열의 차원 수는 `ndim` 어트리뷰트에 들어 있습니다.

```python
>>> a.ndim
2
```

배열의 형상은 각 차원에 있는 요소의 수를 나타내는, 음이 아닌 정수의 튜플입니다.

```python
>>> a.shape
(3, 4)
>>> len(a.shape) == a.ndim
True
```

배열에 있는 요소의 고정된 전체 개수는 `size` 어트리뷰트에 들어 있습니다.

```python
>>> a.size
12
>>> import math
>>> a.size == math.prod(a.shape)
True
```

배열은 보통 “동질적”입니다. 즉 한 가지 “데이터 타입”의 요소만 담습니다. 데이터 타입은 `dtype` 어트리뷰트에 기록됩니다.

```python
>>> a.dtype
dtype('int64')  # "int" for integer, "64" for 64-bit
```

[배열 어트리뷰트에 대해서는 여기](https://numpy.org/doc/2.5/reference/arrays.ndarray.html#arrays-ndarray "(numpyref에서)")에서, [배열 객체에 대해서는 여기](https://numpy.org/doc/2.5/reference/arrays.html#arrays "(numpyref에서)")에서 자세히 알아볼 수 있습니다.

## 기본 배열을 만드는 방법

*이 절에서 다루는 내용:* `np.zeros()`, `np.ones()`, `np.empty()`, `np.arange()`, `np.linspace()`

---

요소의 시퀀스로 배열을 만드는 것 외에도, `0`으로 채워진 배열을 쉽게 만들 수 있습니다:

```python
>>> np.zeros(2)
array([0., 0.])
```

`1`로 채워진 배열도 만들 수 있습니다:

```python
>>> np.ones(2)
array([1., 1.])
```

심지어 빈 배열도 만들 수 있습니다! `empty` 함수는 초기 내용이 무작위이며 메모리 상태에 따라 달라지는 배열을 만듭니다. `zeros`(또는 비슷한 함수) 대신 `empty`를 사용하는 이유는 속도입니다. 다만 나중에 모든 요소를 반드시 채워야 합니다!

```python
>>> # Create an empty array with 2 elements
>>> np.empty(2)
array([3.14, 42.  ])  # may vary
```

특정 범위의 요소로 배열을 만들 수 있습니다:

```python
>>> np.arange(4)
array([0, 1, 2, 3])
```

일정한 간격의 값들로 이루어진 배열도 만들 수 있습니다. 이렇게 하려면 **첫 번째 숫자**, **마지막 숫자**, **간격**을 지정합니다.

```python
>>> np.arange(2, 9, 2)
array([2, 4, 6, 8])
```

`np.linspace()`를 사용하면 지정한 구간에서 선형으로 간격을 둔 값들로 배열을 만들 수도 있습니다:

```python
>>> np.linspace(0, 10, num=5)
array([ 0. ,  2.5,  5. ,  7.5, 10. ])
```

**데이터 타입 지정**

기본 데이터 타입은 부동소수점(`np.float64`)이지만, `dtype` 키워드를 사용해 원하는 데이터 타입을 명시적으로 지정할 수 있습니다.

```python
>>> x = np.ones(2, dtype=np.int64)
>>> x
array([1, 1])
```

[배열 생성 더 알아보기](quickstart.md#quickstart-array-creation)

## 요소 추가, 제거, 정렬

*이 절에서 다루는 내용:* `np.sort()`, `np.concatenate()`

---

`np.sort()`를 사용하면 배열을 간단히 정렬할 수 있습니다. 함수를 호출할 때 axis, kind, order를 지정할 수 있습니다.

다음 배열로 시작한다면:

```python
>>> arr = np.array([2, 1, 5, 3, 7, 4, 6, 8])
```

다음과 같이 숫자를 오름차순으로 빠르게 정렬할 수 있습니다:

```python
>>> np.sort(arr)
array([1, 2, 3, 4, 5, 6, 7, 8])
```

배열의 정렬된 사본을 반환하는 sort 외에도 다음을 사용할 수 있습니다.

- [`argsort`](https://numpy.org/doc/2.5/reference/generated/numpy.argsort.html#numpy.argsort "(numpyref에서)"): 지정한 축을 따라 수행하는 간접 정렬
- [`lexsort`](https://numpy.org/doc/2.5/reference/generated/numpy.lexsort.html#numpy.lexsort "(numpyref에서)"): 여러 키에 대한 간접 안정 정렬
- [`searchsorted`](https://numpy.org/doc/2.5/reference/generated/numpy.searchsorted.html#numpy.searchsorted "(numpyref에서)"): 정렬된 배열에서 요소를 찾음
- [`partition`](https://numpy.org/doc/2.5/reference/generated/numpy.partition.html#numpy.partition "(numpyref에서)"): 부분 정렬

배열 정렬에 대한 자세한 내용은 [`sort`](https://numpy.org/doc/2.5/reference/generated/numpy.sort.html#numpy.sort "(numpyref에서)")를 참고하세요.

다음 배열들로 시작한다면:

```python
>>> a = np.array([1, 2, 3, 4])
>>> b = np.array([5, 6, 7, 8])
```

`np.concatenate()`로 연결할 수 있습니다.

```python
>>> np.concatenate((a, b))
array([1, 2, 3, 4, 5, 6, 7, 8])
```

또는 다음 배열들로 시작한다면:

```python
>>> x = np.array([[1, 2], [3, 4]])
>>> y = np.array([[5, 6]])
```

다음과 같이 연결할 수 있습니다:

```python
>>> np.concatenate((x, y), axis=0)
array([[1, 2],
       [3, 4],
       [5, 6]])
```

배열에서 요소를 제거하려면 인덱싱을 사용해 남기고 싶은 요소를 선택하면 간단합니다.

concatenate에 대한 자세한 내용은 [`concatenate`](https://numpy.org/doc/2.5/reference/generated/numpy.concatenate.html#numpy.concatenate "(numpyref에서)")를 참고하세요.

## 배열의 형상과 크기는 어떻게 알 수 있나요?

*이 절에서 다루는 내용:* `ndarray.ndim`, `ndarray.size`, `ndarray.shape`

---

`ndarray.ndim`은 배열의 축, 즉 차원의 수를 알려 줍니다.

`ndarray.size`는 배열의 전체 요소 수를 알려 줍니다. 이는 배열 형상의 요소들을 *곱한 값*입니다.

`ndarray.shape`는 배열의 각 차원을 따라 저장된 요소의 수를 나타내는 정수 튜플을 표시합니다. 예를 들어 행이 2개, 열이 3개인 2차원 배열이 있다면 배열의 형상은 `(2, 3)`입니다.

예를 들어 다음 배열을 만들었다고 해 봅시다:

```python
>>> array_example = np.array([[[0, 1, 2, 3],
...                            [4, 5, 6, 7]],
...
...                           [[0, 1, 2, 3],
...                            [4, 5, 6, 7]],
...
...                           [[0 ,1 ,2, 3],
...                            [4, 5, 6, 7]]])
```

배열의 차원 수를 알아내려면 다음을 실행합니다:

```python
>>> array_example.ndim
3
```

배열의 전체 요소 수를 알아내려면 다음을 실행합니다:

```python
>>> array_example.size
24
```

배열의 형상을 알아내려면 다음을 실행합니다:

```python
>>> array_example.shape
(3, 2, 4)
```

## 배열의 형상을 바꿀 수 있나요?

*이 절에서 다루는 내용:* `arr.reshape()`

---

**네!**

`arr.reshape()`를 사용하면 데이터를 변경하지 않고 배열에 새 형상을 부여할 수 있습니다. reshape 메서드를 사용할 때는 만들려는 배열의 요소 수가 원래 배열과 같아야 한다는 점만 기억하세요. 요소가 12개인 배열로 시작했다면 새 배열도 총 12개의 요소를 갖도록 해야 합니다.

다음 배열로 시작한다면:

```python
>>> a = np.arange(6)
>>> print(a)
[0 1 2 3 4 5]
```

`reshape()`를 사용해 배열의 형상을 바꿀 수 있습니다. 예를 들어 이 배열을 행 3개, 열 2개의 배열로 바꿀 수 있습니다:

```python
>>> b = a.reshape(3, 2)
>>> print(b)
[[0 1]
 [2 3]
 [4 5]]
```

`np.reshape`에서는 몇 가지 선택적 매개변수를 지정할 수 있습니다:

```python
>>> np.reshape(a, shape=(1, 6), order='C')
array([[0, 1, 2, 3, 4, 5]])
```

`a`는 형상을 바꿀 배열입니다.

`shape`는 원하는 새 형상입니다. 정수 또는 정수의 튜플을 지정할 수 있습니다. 정수를 지정하면 결과는 그 길이의 배열이 됩니다. 형상은 원래 형상과 호환되어야 합니다.

`order:` `C`는 C와 같은 인덱스 순서로 요소를 읽고 쓰는 것을, `F`는 Fortran과 같은 인덱스 순서로 요소를 읽고 쓰는 것을 의미합니다. `A`는 a가 메모리에서 Fortran 연속이면 Fortran과 같은 인덱스 순서로, 그렇지 않으면 C와 같은 순서로 요소를 읽고 쓰는 것을 의미합니다. (선택적 매개변수이므로 지정하지 않아도 됩니다.)

C와 Fortran 순서에 대해 더 알고 싶다면 [NumPy 배열의 내부 구성에 대해 여기에서 자세히 읽어 볼 수 있습니다](https://numpy.org/doc/2.5/dev/internals.html#numpy-internals "(numpyref에서)"). 기본적으로 C와 Fortran 순서는 배열이 메모리에 저장되는 순서와 인덱스가 어떻게 대응하는지에 관한 것입니다. Fortran에서는 메모리에 저장된 순서대로 2차원 배열의 요소를 따라갈 때 **첫 번째** 인덱스가 가장 빨리 변하는 인덱스입니다. 첫 번째 인덱스가 변하면서 다음 행으로 이동하므로, 행렬은 한 번에 한 열씩 저장됩니다. 이것이 Fortran을 **열 우선 언어**로 여기는 이유입니다. 반면 C에서는 **마지막** 인덱스가 가장 빨리 변합니다. 행렬이 행 단위로 저장되므로 C는 **행 우선 언어**입니다. C나 Fortran에서 어떻게 할지는 인덱싱 관례를 보존하는 것과 데이터의 순서를 바꾸지 않는 것 중 무엇이 더 중요한지에 달려 있습니다.

[형상 조작 더 알아보기](quickstart.md#quickstart-shape-manipulation).

## 1차원 배열을 2차원 배열로 변환하는 방법(배열에 새 축을 추가하는 방법)

*이 절에서 다루는 내용:* `np.newaxis`, `np.expand_dims`

---

`np.newaxis`와 `np.expand_dims`를 사용해 기존 배열의 차원을 늘릴 수 있습니다.

`np.newaxis`를 한 번 사용하면 배열의 차원이 하나 늘어납니다. 즉 **1차원** 배열은 **2차원** 배열이 되고, **2차원** 배열은 **3차원** 배열이 되는 식입니다.

예를 들어 다음 배열로 시작한다면:

```python
>>> a = np.array([1, 2, 3, 4, 5, 6])
>>> a.shape
(6,)
```

`np.newaxis`를 사용해 새 축을 추가할 수 있습니다:

```python
>>> a2 = a[np.newaxis, :]
>>> a2.shape
(1, 6)
```

`np.newaxis`를 사용해 1차원 배열을 행 벡터나 열 벡터로 명시적으로 변환할 수 있습니다. 예를 들어 첫 번째 차원을 따라 축을 삽입하면 1차원 배열을 행 벡터로 변환할 수 있습니다:

```python
>>> row_vector = a[np.newaxis, :]
>>> row_vector.shape
(1, 6)
```

열 벡터로 변환하려면 두 번째 차원을 따라 축을 삽입하면 됩니다:

```python
>>> col_vector = a[:, np.newaxis]
>>> col_vector.shape
(6, 1)
```

`np.expand_dims`를 사용해 지정한 위치에 새 축을 삽입하여 배열을 확장할 수도 있습니다.

예를 들어 다음 배열로 시작한다면:

```python
>>> a = np.array([1, 2, 3, 4, 5, 6])
>>> a.shape
(6,)
```

다음과 같이 `np.expand_dims`로 인덱스 위치 1에 축을 추가할 수 있습니다:

```python
>>> b = np.expand_dims(a, axis=1)
>>> b.shape
(6, 1)
```

다음과 같이 인덱스 위치 0에 축을 추가할 수 있습니다:

```python
>>> c = np.expand_dims(a, axis=0)
>>> c.shape
(1, 6)
```

[newaxis에 대한 자세한 내용은 여기](https://numpy.org/doc/2.5/reference/routines.indexing.html#arrays-indexing "(numpyref에서)")에서, `expand_dims`에 대한 자세한 내용은 [`expand_dims`](https://numpy.org/doc/2.5/reference/generated/numpy.expand_dims.html#numpy.expand_dims "(numpyref에서)")에서 확인할 수 있습니다.

## 인덱싱과 슬라이싱

NumPy 배열은 Python 리스트를 슬라이싱하는 것과 같은 방식으로 인덱싱하고 슬라이싱할 수 있습니다.

```python
>>> data = np.array([1, 2, 3])

>>> data[1]
2
>>> data[0:2]
array([1, 2])
>>> data[1:]
array([2, 3])
>>> data[-2:]
array([2, 3])
```

다음과 같이 시각화할 수 있습니다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_indexing.png)

추가 분석이나 다른 연산에 사용하기 위해 배열의 일부 구간이나 특정 배열 요소를 가져오고 싶을 수 있습니다. 그러려면 배열의 부분집합을 만들거나 슬라이싱하거나 인덱싱해야 합니다.

배열에서 특정 조건을 충족하는 값을 선택하는 일은 NumPy에서는 간단합니다.

예를 들어 다음 배열로 시작한다면:

```python
>>> a = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
```

배열에서 5보다 작은 모든 값을 쉽게 출력할 수 있습니다.

```python
>>> print(a[a < 5])
[1 2 3 4]
```

예를 들어 5 이상인 숫자를 선택하고, 그 조건을 사용해 배열을 인덱싱할 수도 있습니다.

```python
>>> five_up = (a >= 5)
>>> print(a[five_up])
[ 5  6  7  8  9 10 11 12]
```

2로 나누어떨어지는 요소를 선택할 수 있습니다:

```python
>>> divisible_by_2 = a[a%2==0]
>>> print(divisible_by_2)
[ 2  4  6  8 10 12]
```

`&`와 `|` 연산자를 사용해 두 가지 조건을 충족하는 요소를 선택할 수도 있습니다:

```python
>>> c = a[(a > 2) & (a < 11)]
>>> print(c)
[ 3  4  5  6  7  8  9 10]
```

논리 연산자 **&**와 **|**를 사용하면 배열의 값이 특정 조건을 충족하는지를 나타내는 불리언 값을 반환할 수도 있습니다. 이는 이름이나 그 밖의 범주형 값이 들어 있는 배열에서 유용할 수 있습니다.

```python
>>> five_up = (a > 5) | (a == 5)
>>> print(five_up)
[[False False False False]
 [ True  True  True  True]
 [ True  True  True True]]
```

`np.nonzero()`를 사용해 배열에서 요소나 인덱스를 선택할 수도 있습니다.

다음 배열로 시작해 봅시다:

```python
>>> a = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
```

`np.nonzero()`를 사용해, 예를 들어 5보다 작은 요소의 인덱스를 출력할 수 있습니다:

```python
>>> b = np.nonzero(a < 5)
>>> print(b)
(array([0, 0, 0, 0]), array([0, 1, 2, 3]))
```

이 예에서는 각 차원마다 하나씩, 배열의 튜플이 반환되었습니다. 첫 번째 배열은 이러한 값이 있는 행 인덱스를, 두 번째 배열은 그 값이 있는 열 인덱스를 나타냅니다.

요소가 존재하는 좌표의 리스트를 생성하고 싶다면 배열들을 zip으로 묶고 좌표 리스트를 순회하며 출력하면 됩니다. 예를 들면 다음과 같습니다:

```python
>>> list_of_coordinates= list(zip(b[0], b[1]))

>>> for coord in list_of_coordinates:
...     print(coord)
(np.int64(0), np.int64(0))
(np.int64(0), np.int64(1))
(np.int64(0), np.int64(2))
(np.int64(0), np.int64(3))
```

다음과 같이 `np.nonzero()`를 사용해 배열에서 5보다 작은 요소를 출력할 수도 있습니다:

```python
>>> print(a[b])
[1 2 3 4]
```

찾는 요소가 배열에 존재하지 않으면 반환되는 인덱스 배열은 비어 있습니다. 예를 들면 다음과 같습니다:

```python
>>> not_there = np.nonzero(a == 42)
>>> print(not_there)
(array([], dtype=int64), array([], dtype=int64))
```

[인덱싱과 슬라이싱에 대해서는 여기](quickstart.md#quickstart-indexing-slicing-and-iterating)와 [여기](basics.indexing.md#basics-indexing)에서 자세히 알아볼 수 있습니다.

nonzero 함수 사용에 대한 자세한 내용은 [`nonzero`](https://numpy.org/doc/2.5/reference/generated/numpy.nonzero.html#numpy.nonzero "(numpyref에서)")에서 확인할 수 있습니다.

## 기존 데이터로 배열을 만드는 방법

*이 절에서 다루는 내용:* `slicing and indexing`, `np.vstack()`, `np.hstack()`, `np.hsplit()`, `.view()`, `copy()`

---

기존 배열의 한 구간으로 새 배열을 쉽게 만들 수 있습니다.

다음 배열이 있다고 해 봅시다.

```python
>>> a = np.array([1,  2,  3,  4,  5,  6,  7,  8,  9, 10])
```

배열을 슬라이싱할 위치를 지정하면 언제든지 배열의 한 구간으로 새 배열을 만들 수 있습니다.

```python
>>> arr1 = a[3:8]
>>> arr1
array([4, 5, 6, 7, 8])
```

여기서는 배열에서 인덱스 위치 3부터 인덱스 위치 8까지의 구간을 가져왔으며, 위치 8 자체는 포함하지 않습니다.

*기억하세요: 배열의 인덱스는 0부터 시작합니다. 즉 배열의 첫 번째 요소는 인덱스 0에, 두 번째 요소는 인덱스 1에 있는 식입니다.*

기존의 두 배열을 세로와 가로로 쌓을 수도 있습니다. `a1`과 `a2`라는 두 배열이 있다고 해 봅시다:

```python
>>> a1 = np.array([[1, 1],
...                [2, 2]])

>>> a2 = np.array([[3, 3],
...                [4, 4]])
```

`vstack`으로 세로로 쌓을 수 있습니다:

```python
>>> np.vstack((a1, a2))
array([[1, 1],
       [2, 2],
       [3, 3],
       [4, 4]])
```

또는 `hstack`으로 가로로 쌓을 수 있습니다:

```python
>>> np.hstack((a1, a2))
array([[1, 1, 3, 3],
       [2, 2, 4, 4]])
```

`hsplit`을 사용하면 배열을 여러 개의 작은 배열로 나눌 수 있습니다. 반환할 같은 형상의 배열 수를 지정하거나, 그 *뒤에서* 나눌 열을 지정할 수 있습니다.

다음 배열이 있다고 해 봅시다:

```python
>>> x = np.arange(1, 25).reshape(2, 12)
>>> x
array([[ 1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12],
       [13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24]])
```

이 배열을 같은 형상의 배열 세 개로 나누려면 다음을 실행합니다:

```python
>>> np.hsplit(x, 3)
  [array([[ 1,  2,  3,  4],
         [13, 14, 15, 16]]), array([[ 5,  6,  7,  8],
         [17, 18, 19, 20]]), array([[ 9, 10, 11, 12],
         [21, 22, 23, 24]])]
```

세 번째와 네 번째 열 뒤에서 배열을 나누려면 다음을 실행합니다:

```python
>>> np.hsplit(x, (3, 4))
  [array([[ 1,  2,  3],
         [13, 14, 15]]), array([[ 4],
         [16]]), array([[ 5,  6,  7,  8,  9, 10, 11, 12],
         [17, 18, 19, 20, 21, 22, 23, 24]])]
```

[배열 쌓기와 분할 더 알아보기](quickstart.md#quickstart-stacking-arrays).

`view` 메서드를 사용하면 원래 배열과 같은 데이터를 바라보는 새 배열 객체를 만들 수 있습니다(*얕은 복사*).

뷰는 NumPy의 중요한 개념입니다! NumPy 함수는 물론 인덱싱과 슬라이싱 같은 연산도 가능한 한 뷰를 반환합니다. 이렇게 하면 메모리가 절약되고 더 빠릅니다(데이터의 사본을 만들 필요가 없습니다). 그러나 뷰의 데이터를 수정하면 원래 배열도 수정된다는 점을 알고 있어야 합니다!

다음 배열을 만들었다고 해 봅시다:

```python
>>> a = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
```

이제 `a`를 슬라이싱하여 배열 `b1`을 만들고 `b1`의 첫 번째 요소를 수정합니다. 그러면 `a`의 대응하는 요소도 수정됩니다!

```python
>>> b1 = a[0, :]
>>> b1
array([1, 2, 3, 4])
>>> b1[0] = 99
>>> b1
array([99,  2,  3,  4])
>>> a
array([[99,  2,  3,  4],
       [ 5,  6,  7,  8],
       [ 9, 10, 11, 12]])
```

`copy` 메서드를 사용하면 배열과 그 데이터의 완전한 사본(*깊은 복사*)이 만들어집니다. 배열에 이 메서드를 사용하려면 다음을 실행하면 됩니다:

```python
>>> b2 = a.copy()
```

[사본과 뷰 더 알아보기](quickstart.md#quickstart-copies-and-views).

## 기본 배열 연산

*이 절에서는 덧셈, 뺄셈, 곱셈, 나눗셈 등을 다룹니다*

---

배열을 만들었다면 이제 배열로 작업을 시작할 수 있습니다. 예를 들어 “data”와 “ones”라는 두 배열을 만들었다고 해 봅시다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_array_dataones.png)

더하기 기호로 배열을 서로 더할 수 있습니다.

```python
>>> data = np.array([1, 2])
>>> ones = np.ones(2, dtype=np.int_)
>>> data + ones
array([2, 3])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_data_plus_ones.png)

물론 덧셈 말고도 더 많은 일을 할 수 있습니다!

```python
>>> data - ones
array([0, 1])
>>> data * data
array([1, 4])
>>> data / data
array([1., 1.])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_sub_mult_divide.png)

NumPy에서 기본 연산은 간단합니다. 배열에 있는 요소의 합을 구하려면 `sum()`을 사용합니다. 이는 1차원 배열, 2차원 배열, 더 높은 차원의 배열에서 모두 동작합니다.

```python
>>> a = np.array([1, 2, 3, 4])

>>> a.sum()
10
```

2차원 배열에서 행이나 열을 더하려면 축을 지정합니다.

다음 배열로 시작한다면:

```python
>>> b = np.array([[1, 1], [2, 2]])
```

다음과 같이 행 축에 대해 합을 구할 수 있습니다:

```python
>>> b.sum(axis=0)
array([3, 3])
```

다음과 같이 열 축에 대해 합을 구할 수 있습니다:

```python
>>> b.sum(axis=1)
array([2, 4])
```

[기본 연산 더 알아보기](quickstart.md#quickstart-basic-operations).

## 브로드캐스팅

배열과 하나의 숫자 사이의 연산(*벡터와 스칼라 사이의 연산*이라고도 합니다)이나 크기가 다른 두 배열 사이의 연산을 수행하고 싶을 때가 있습니다. 예를 들어 배열(“data”라고 하겠습니다)에 마일 단위의 거리 정보가 들어 있는데 이 정보를 킬로미터로 변환하고 싶을 수 있습니다. 다음과 같이 이 연산을 수행할 수 있습니다:

```python
>>> data = np.array([1.0, 2.0])
>>> data * 1.6
array([1.6, 3.2])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_multiply_broadcasting.png)

NumPy는 곱셈이 각 칸마다 일어나야 한다는 것을 이해합니다. 이 개념을 **브로드캐스팅**이라고 합니다. 브로드캐스팅은 NumPy가 형상이 서로 다른 배열에 연산을 수행할 수 있게 해 주는 메커니즘입니다. 배열의 차원은 호환되어야 하는데, 예를 들어 두 배열의 차원이 같거나 둘 중 하나가 1인 경우입니다. 차원이 호환되지 않으면 `ValueError`가 발생합니다.

[브로드캐스팅 더 알아보기](basics.broadcasting.md#basics-broadcasting).

## 더 유용한 배열 연산

*이 절에서는 최댓값, 최솟값, 합, 평균, 곱, 표준편차 등을 다룹니다*

---

NumPy는 집계 함수도 수행합니다. `min`, `max`, `sum` 외에도 평균을 구하는 `mean`, 요소를 모두 곱한 결과를 구하는 `prod`, 표준편차를 구하는 `std` 등을 쉽게 실행할 수 있습니다.

```python
>>> data = np.array([1, 2, 3])
>>> data.max()
3
>>> data.min()
1
>>> data.sum()
6
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_aggregation.png)

“a”라는 이 배열로 시작해 봅시다

```python
>>> a = np.array([[0.45053314, 0.17296777, 0.34376245, 0.5510652],
...               [0.54627315, 0.05093587, 0.40067661, 0.55645993],
...               [0.12697628, 0.82485143, 0.26590556, 0.56917101]])
```

행이나 열을 따라 집계하고 싶은 경우는 매우 흔합니다. 기본적으로 모든 NumPy 집계 함수는 배열 전체의 집계 결과를 반환합니다. 배열에 있는 요소의 합이나 최솟값을 구하려면 다음을 실행합니다:

```python
>>> a.sum()
4.8595784
```

또는:

```python
>>> a.min()
0.05093587
```

집계 함수를 계산할 축을 지정할 수 있습니다. 예를 들어 `axis=0`을 지정하면 각 열의 최솟값을 구할 수 있습니다.

```python
>>> a.min(axis=0)
array([0.12697628, 0.05093587, 0.26590556, 0.5510652 ])
```

위에 나열된 네 개의 값은 배열의 열 수에 대응합니다. 열이 4개인 배열에서는 결과로 4개의 값을 얻습니다.

[배열 메서드에 대한 자세한 내용은 여기](https://numpy.org/doc/2.5/reference/arrays.ndarray.html#array-ndarray-methods "(numpyref에서)")에서 확인할 수 있습니다.

## 행렬 만들기

NumPy에서 행렬을 표현하기 위해 Python 리스트의 리스트를 전달하여 2차원 배열(또는 “행렬”)을 만들 수 있습니다.

```python
>>> data = np.array([[1, 2], [3, 4], [5, 6]])
>>> data
array([[1, 2],
       [3, 4],
       [5, 6]])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_create_matrix.png)

인덱싱과 슬라이싱 연산은 행렬을 조작할 때 유용합니다:

```python
>>> data[0, 1]
2
>>> data[1:3]
array([[3, 4],
       [5, 6]])
>>> data[0:2, 0]
array([1, 3])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_matrix_indexing.png)

벡터를 집계한 것과 같은 방식으로 행렬을 집계할 수 있습니다:

```python
>>> data.max()
6
>>> data.min()
1
>>> data.sum()
21
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_matrix_aggregation.png)

행렬의 모든 값을 집계할 수 있고, `axis` 매개변수를 사용해 열이나 행을 따라 집계할 수도 있습니다. 이 점을 설명하기 위해 약간 수정된 데이터셋을 살펴보겠습니다:

```python
>>> data = np.array([[1, 2], [5, 3], [4, 6]])
>>> data
array([[1, 2],
       [5, 3],
       [4, 6]])
>>> data.max(axis=0)
array([5, 6])
>>> data.max(axis=1)
array([2, 5, 6])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_matrix_aggregation_row.png)

행렬을 만들었다면, 크기가 같은 두 행렬이 있을 때 산술 연산자를 사용해 더하고 곱할 수 있습니다.

```python
>>> data = np.array([[1, 2], [3, 4]])
>>> ones = np.array([[1, 1], [1, 1]])
>>> data + ones
array([[2, 3],
       [4, 5]])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_matrix_arithmetic.png)

크기가 다른 행렬에도 이러한 산술 연산을 할 수 있지만, 한 행렬의 열이나 행이 하나뿐인 경우에만 가능합니다. 이 경우 NumPy는 연산에 브로드캐스트 규칙을 사용합니다.

```python
>>> data = np.array([[1, 2], [3, 4], [5, 6]])
>>> ones_row = np.array([[1, 1]])
>>> data + ones_row
array([[2, 3],
       [4, 5],
       [6, 7]])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_matrix_broadcasting.png)

NumPy가 N차원 배열을 출력할 때는 마지막 축이 가장 빠르게 순회되고 첫 번째 축이 가장 느리게 순회된다는 점에 유의하세요. 예를 들면 다음과 같습니다:

```python
>>> np.ones((4, 3, 2))
array([[[1., 1.],
        [1., 1.],
        [1., 1.]],

       [[1., 1.],
        [1., 1.],
        [1., 1.]],

       [[1., 1.],
        [1., 1.],
        [1., 1.]],

       [[1., 1.],
        [1., 1.],
        [1., 1.]]])
```

NumPy가 배열의 값을 초기화해 주기를 원하는 경우가 자주 있습니다. NumPy는 이를 위해 `ones()`와 `zeros()` 같은 함수와, 난수 생성을 위한 `random.Generator` 클래스를 제공합니다. 생성하고 싶은 요소의 수만 전달하면 됩니다:

```python
>>> np.ones(3)
array([1., 1., 1.])
>>> np.zeros(3)
array([0., 0., 0.])
>>> rng = np.random.default_rng()  # the simplest way to generate random numbers
>>> rng.random(3)
array([0.63696169, 0.26978671, 0.04097352])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_ones_zeros_random.png)

행렬의 차원을 설명하는 튜플을 지정하면 `ones()`, `zeros()`, `random()`을 사용해 2차원 배열을 만들 수도 있습니다:

```python
>>> np.ones((3, 2))
array([[1., 1.],
       [1., 1.],
       [1., 1.]])
>>> np.zeros((3, 2))
array([[0., 0.],
       [0., 0.],
       [0., 0.]])
>>> rng.random((3, 2))
array([[0.01652764, 0.81327024],
       [0.91275558, 0.60663578],
       [0.72949656, 0.54362499]])  # may vary
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_ones_zeros_matrix.png)

`0`이나 `1`, 다른 값으로 채워지거나 초기화되지 않은 배열을 만드는 방법은 [배열 생성 루틴](https://numpy.org/doc/2.5/reference/routines.array-creation.html#routines-array-creation "(numpyref에서)")에서 자세히 알아볼 수 있습니다.

## 난수 생성

난수 생성은 많은 수치 알고리즘과 머신러닝 알고리즘의 구성과 평가에서 중요한 부분입니다. 인공 신경망에서 가중치를 무작위로 초기화하든, 데이터를 무작위 집합으로 나누든, 데이터셋을 무작위로 섞든, 난수(실제로는 반복 가능한 의사 난수)를 생성할 수 있는 능력은 필수적입니다.

`Generator.integers`를 사용하면 low(NumPy에서는 포함된다는 점을 기억하세요)부터 high(제외)까지의 무작위 정수를 생성할 수 있습니다. `endpoint=True`를 설정하면 high 숫자도 포함됩니다.

다음과 같이 0에서 4 사이의 무작위 정수로 이루어진 2 x 4 배열을 생성할 수 있습니다:

```python
>>> rng.integers(5, size=(2, 4))
array([[2, 1, 1, 0],
       [0, 0, 0, 4]])  # may vary
```

[난수 생성 더 알아보기](https://numpy.org/doc/2.5/reference/random/index.html#numpyrandom "(numpyref에서)").

## 고유한 항목과 개수를 얻는 방법

*이 절에서 다루는 내용:* `np.unique()`

---

`np.unique`를 사용하면 배열의 고유한 요소를 쉽게 찾을 수 있습니다.

예를 들어 다음 배열로 시작한다면:

```python
>>> a = np.array([11, 11, 12, 13, 14, 15, 16, 17, 12, 13, 11, 14, 18, 19, 20])
```

`np.unique`를 사용해 배열의 고유한 값을 출력할 수 있습니다:

```python
>>> unique_values = np.unique(a)
>>> print(unique_values)
[11 12 13 14 15 16 17 18 19 20]
```

NumPy 배열에서 고유한 값의 인덱스(배열에서 고유한 값이 처음 나오는 인덱스 위치의 배열)를 얻으려면 `np.unique()`에 배열과 함께 `return_index` 인수를 전달하면 됩니다.

```python
>>> unique_values, indices_list = np.unique(a, return_index=True)
>>> print(indices_list)
[ 0  2  3  4  5  6  7 12 13 14]
```

`np.unique()`에 배열과 함께 `return_counts` 인수를 전달하면 NumPy 배열에서 고유한 값의 빈도수를 얻을 수 있습니다.

```python
>>> unique_values, occurrence_count = np.unique(a, return_counts=True)
>>> print(occurrence_count)
[3 2 2 2 1 1 1 1 1 1]
```

이는 2차원 배열에서도 동작합니다! 다음 배열로 시작한다면:

```python
>>> a_2d = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12], [1, 2, 3, 4]])
```

다음과 같이 고유한 값을 찾을 수 있습니다:

```python
>>> unique_values = np.unique(a_2d)
>>> print(unique_values)
[ 1  2  3  4  5  6  7  8  9 10 11 12]
```

axis 인수를 전달하지 않으면 2차원 배열이 평탄화됩니다.

고유한 행이나 열을 얻고 싶다면 반드시 `axis` 인수를 전달하세요. 고유한 행을 찾으려면 `axis=0`을, 열을 찾으려면 `axis=1`을 지정합니다.

```python
>>> unique_rows = np.unique(a_2d, axis=0)
>>> print(unique_rows)
[[ 1  2  3  4]
 [ 5  6  7  8]
 [ 9 10 11 12]]
```

고유한 행, 인덱스 위치, 출현 횟수를 얻으려면 다음과 같이 합니다:

```python
>>> unique_rows, indices, occurrence_count = np.unique(
...      a_2d, axis=0, return_counts=True, return_index=True)
>>> print(unique_rows)
[[ 1  2  3  4]
 [ 5  6  7  8]
 [ 9 10 11 12]]
>>> print(indices)
[0 1 2]
>>> print(occurrence_count)
[2 1 1]
```

배열에서 고유한 요소를 찾는 방법에 대한 자세한 내용은 [`unique`](https://numpy.org/doc/2.5/reference/generated/numpy.unique.html#numpy.unique "(numpyref에서)")를 참고하세요.

## 행렬의 전치와 형상 변경

*이 절에서 다루는 내용:* `arr.reshape()`, `arr.transpose()`, `arr.T`

---

행렬을 전치해야 하는 경우는 흔합니다. NumPy 배열에는 행렬을 전치할 수 있는 `T` 프로퍼티가 있습니다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_transposing_reshaping.png)

행렬의 차원을 바꿔야 할 수도 있습니다. 예를 들어 모델이 데이터셋과 다른 특정 입력 형상을 기대하는 경우에 이런 일이 생길 수 있습니다. 이럴 때 `reshape` 메서드가 유용합니다. 행렬에 원하는 새 차원을 전달하기만 하면 됩니다.

```python
>>> data.reshape(2, 3)
array([[1, 2, 3],
       [4, 5, 6]])
>>> data.reshape(3, 2)
array([[1, 2],
       [3, 4],
       [5, 6]])
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_reshape.png)

`.transpose()`를 사용하면 지정한 값에 따라 배열의 축을 뒤집거나 변경할 수도 있습니다.

다음 배열로 시작한다면:

```python
>>> arr = np.arange(6).reshape((2, 3))
>>> arr
array([[0, 1, 2],
       [3, 4, 5]])
```

`arr.transpose()`로 배열을 전치할 수 있습니다.

```python
>>> arr.transpose()
array([[0, 3],
       [1, 4],
       [2, 5]])
```

`arr.T`를 사용할 수도 있습니다:

```python
>>> arr.T
array([[0, 3],
       [1, 4],
       [2, 5]])
```

배열의 전치와 형상 변경에 대한 자세한 내용은 [`transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.transpose.html#numpy.transpose "(numpyref에서)")와 [`reshape`](https://numpy.org/doc/2.5/reference/generated/numpy.reshape.html#numpy.reshape "(numpyref에서)")를 참고하세요.

## 배열을 뒤집는 방법

*이 절에서 다루는 내용:* `np.flip()`

---

NumPy의 `np.flip()` 함수를 사용하면 축을 따라 배열의 내용을 뒤집을 수 있습니다. `np.flip()`을 사용할 때는 뒤집을 배열과 축을 지정하세요. 축을 지정하지 않으면 NumPy는 입력 배열의 모든 축을 따라 내용을 뒤집습니다.

**1차원 배열 뒤집기**

다음과 같은 1차원 배열로 시작한다면:

```python
>>> arr = np.array([1, 2, 3, 4, 5, 6, 7, 8])
```

다음과 같이 뒤집을 수 있습니다:

```python
>>> reversed_arr = np.flip(arr)
```

뒤집은 배열을 출력하려면 다음을 실행합니다:

```python
>>> print('Reversed Array: ', reversed_arr)
Reversed Array:  [8 7 6 5 4 3 2 1]
```

**2차원 배열 뒤집기**

2차원 배열도 거의 같은 방식으로 동작합니다.

다음 배열로 시작한다면:

```python
>>> arr_2d = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
```

다음과 같이 모든 행과 모든 열의 내용을 뒤집을 수 있습니다:

```python
>>> reversed_arr = np.flip(arr_2d)
>>> print(reversed_arr)
[[12 11 10  9]
 [ 8  7  6  5]
 [ 4  3  2  1]]
```

다음과 같이 *행*만 쉽게 뒤집을 수 있습니다:

```python
>>> reversed_arr_rows = np.flip(arr_2d, axis=0)
>>> print(reversed_arr_rows)
[[ 9 10 11 12]
 [ 5  6  7  8]
 [ 1  2  3  4]]
```

또는 다음과 같이 *열*만 뒤집을 수 있습니다:

```python
>>> reversed_arr_columns = np.flip(arr_2d, axis=1)
>>> print(reversed_arr_columns)
[[ 4  3  2  1]
 [ 8  7  6  5]
 [12 11 10  9]]
```

한 열이나 한 행의 내용만 뒤집을 수도 있습니다. 예를 들어 인덱스 위치 1에 있는 행(두 번째 행)의 내용을 뒤집을 수 있습니다:

```python
>>> arr_2d[1] = np.flip(arr_2d[1])
>>> print(arr_2d)
[[ 1  2  3  4]
 [ 8  7  6  5]
 [ 9 10 11 12]]
```

인덱스 위치 1에 있는 열(두 번째 열)도 뒤집을 수 있습니다:

```python
>>> arr_2d[:,1] = np.flip(arr_2d[:,1])
>>> print(arr_2d)
[[ 1 10  3  4]
 [ 8  7  6  5]
 [ 9  2 11 12]]
```

배열 뒤집기에 대한 자세한 내용은 [`flip`](https://numpy.org/doc/2.5/reference/generated/numpy.flip.html#numpy.flip "(numpyref에서)")에서 확인할 수 있습니다.

## 다차원 배열의 형상 변경과 평탄화

*이 절에서 다루는 내용:* `.flatten()`, `ravel()`

---

배열을 평탄화하는 데 많이 쓰이는 방법은 `.flatten()`과 `.ravel()` 두 가지입니다. 둘의 주된 차이점은 `ravel()`로 만든 새 배열이 실제로는 부모 배열에 대한 참조(즉 “뷰”)라는 것입니다. 따라서 새 배열을 변경하면 부모 배열에도 영향을 줍니다. `ravel`은 사본을 만들지 않으므로 메모리 효율적입니다.

다음 배열로 시작한다면:

```python
>>> x = np.array([[1, 2, 3, 4], [5, 6, 7, 8], [9, 10, 11, 12]])
```

`flatten`을 사용해 배열을 1차원 배열로 평탄화할 수 있습니다.

```python
>>> x.flatten()
array([ 1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12])
```

`flatten`을 사용하면 새 배열을 변경해도 부모 배열은 변경되지 않습니다.

예를 들면 다음과 같습니다:

```python
>>> a1 = x.flatten()
>>> a1[0] = 99
>>> print(x)  # Original array
[[ 1  2  3  4]
 [ 5  6  7  8]
 [ 9 10 11 12]]
>>> print(a1)  # New array
[99  2  3  4  5  6  7  8  9 10 11 12]
```

그러나 `ravel`을 사용하면 새 배열의 변경 사항이 부모 배열에 영향을 줍니다.

예를 들면 다음과 같습니다:

```python
>>> a2 = x.ravel()
>>> a2[0] = 98
>>> print(x)  # Original array
[[98  2  3  4]
 [ 5  6  7  8]
 [ 9 10 11 12]]
>>> print(a2)  # New array
[98  2  3  4  5  6  7  8  9 10 11 12]
```

`flatten`에 대한 자세한 내용은 [`ndarray.flatten`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.flatten.html#numpy.ndarray.flatten "(numpyref에서)")에서, `ravel`에 대한 자세한 내용은 [`ravel`](https://numpy.org/doc/2.5/reference/generated/numpy.ravel.html#numpy.ravel "(numpyref에서)")에서 확인할 수 있습니다.

## 독스트링으로 더 많은 정보를 확인하는 방법

*이 절에서 다루는 내용:* `help()`, `?`, `??`

---

데이터 과학 생태계에서 Python과 NumPy는 사용자를 염두에 두고 만들어졌습니다. 가장 좋은 예 중 하나는 문서에 대한 내장 접근 기능입니다. 모든 객체에는 **독스트링**이라고 하는 문자열에 대한 참조가 들어 있습니다. 대부분의 경우 이 독스트링에는 객체와 그 사용법에 대한 빠르고 간결한 요약이 담겨 있습니다. Python에는 이 정보에 접근하는 데 도움이 되는 내장 `help()` 함수가 있습니다. 따라서 더 많은 정보가 필요할 때면 거의 언제나 `help()`를 사용해 필요한 정보를 빠르게 찾을 수 있습니다.

예를 들면 다음과 같습니다:

```python
>>> help(max)
Help on built-in function max in module builtins:

max(...)
    max(iterable, *[, default=obj, key=func]) -> value
    max(arg1, arg2, *args, *[, key=func]) -> value

    With a single iterable argument, return its biggest item. The
    default keyword-only argument specifies an object to return if
    the provided iterable is empty.
    With two or more ...arguments, return the largest argument.
```

추가 정보에 접근하는 것이 매우 유용하기 때문에, IPython은 이 문서와 그 밖의 관련 정보에 접근하는 축약 표기로 `?` 문자를 사용합니다. IPython은 여러 언어로 대화형 컴퓨팅을 하기 위한 명령 셸입니다. [IPython에 대한 자세한 정보는 여기에서 확인할 수 있습니다](https://ipython.org/).

예를 들면 다음과 같습니다.

```ipython
In [0]: max?
max(iterable, *[, default=obj, key=func]) -> value
max(arg1, arg2, *args, *[, key=func]) -> value

With a single iterable argument, return its biggest item. The
default keyword-only argument specifies an object to return if
the provided iterable is empty.
With two or more arguments, return the largest argument.
Type:      builtin_function_or_method
```

이 표기법은 객체의 메서드와 객체 자체에도 사용할 수 있습니다.

다음 배열을 만들었다고 해 봅시다:

```python
>>> a = np.array([1, 2, 3, 4, 5, 6])
```

그러면 유용한 정보를 많이 얻을 수 있습니다(먼저 `a` 자체에 대한 세부 정보가 나오고, 이어서 `a`가 인스턴스인 `ndarray`의 독스트링이 나옵니다).

```ipython
In [1]: a?
Type:            ndarray
String form:     [1 2 3 4 5 6]
Length:          6
File:            ~/anaconda3/lib/python3.9/site-packages/numpy/__init__.py
Docstring:       <no docstring>
Class docstring:
ndarray(shape, dtype=float, buffer=None, offset=0,
        strides=None, order=None)

An array object represents a multidimensional, homogeneous array
of fixed-size items.  An associated data-type object describes the
format of each element in the array (its byte-order, how many bytes it
occupies in memory, whether it is an integer, a floating point number,
or something else, etc.)

Arrays should be constructed using `array`, `zeros` or `empty` (refer
to the See Also section below).  The parameters given here refer to
a low-level method (`ndarray(...)`) for instantiating an array.

For more information, refer to the `numpy` module and examine the
methods and attributes of an array.

Parameters
----------
(for the __new__ method; see Notes below)

shape : tuple of ints
        Shape of created array.
...
```

이는 **여러분이** 만든 함수와 그 밖의 객체에서도 동작합니다. 문자열 리터럴을 사용해(문서를 `""" """` 또는 `''' '''`로 감싸서) 함수에 독스트링을 포함하는 것만 기억하세요.

예를 들어 다음 함수를 만들었다고 해 봅시다:

```python
>>> def double(a):
...   '''Return a * 2'''
...   return a * 2
```

다음과 같이 함수에 대한 정보를 얻을 수 있습니다.

```ipython
In [2]: double?
Signature: double(a)
Docstring: Return a * 2
File:      ~/Desktop/<ipython-input-23-b5adf20be596>
Type:      function
```

관심 있는 객체의 소스 코드를 읽으면 또 다른 수준의 정보를 얻을 수 있습니다. 물음표 두 개(`??`)를 사용하면 소스 코드에 접근할 수 있습니다.

예를 들면 다음과 같습니다.

```ipython
In [3]: double??
Signature: double(a)
Source:
def double(a):
    '''Return a * 2'''
    return a * 2
File:      ~/Desktop/<ipython-input-23-b5adf20be596>
Type:      function
```

해당 객체가 Python이 아닌 다른 언어로 컴파일되었다면 `??`는 `?`와 같은 정보를 반환합니다. 많은 내장 객체와 타입이 이에 해당합니다. 예를 들어

```ipython
In [4]: len?
Signature: len(obj, /)
Docstring: Return the number of items in a container.
Type:      builtin_function_or_method
```

와

```ipython
In [5]: len??
Signature: len(obj, /)
Docstring: Return the number of items in a container.
Type:      builtin_function_or_method
```

는 Python이 아닌 다른 프로그래밍 언어로 컴파일되었기 때문에 출력이 같습니다.

## 수학 공식 다루기

배열에 적용되는 수학 공식을 쉽게 구현할 수 있다는 점은 NumPy가 과학용 Python 커뮤니티에서 널리 사용되는 이유 중 하나입니다.

예를 들어 다음은 평균 제곱 오차 공식입니다(회귀를 다루는 지도 학습 머신러닝 모델에서 사용하는 핵심 공식입니다).

(그림은 원문에서 볼 수 있습니다: ../../_images/np_MSE_formula.png)

NumPy에서 이 공식을 구현하는 것은 간단하고 직관적입니다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_MSE_implementation.png)

이것이 잘 동작하는 이유는 `predictions`와 `labels`에 값이 하나 들어 있든 천 개 들어 있든 상관없기 때문입니다. 크기만 같으면 됩니다.

다음과 같이 시각화할 수 있습니다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_mse_viz1.png)

이 예에서는 predictions 벡터와 labels 벡터 모두 값이 세 개이므로 `n`의 값은 3입니다. 뺄셈을 수행한 다음 벡터의 값을 제곱합니다. 그런 다음 NumPy가 값을 모두 더하면, 그 결과가 해당 예측의 오차 값이자 모델의 품질을 나타내는 점수가 됩니다.

(그림은 원문에서 볼 수 있습니다: ../../_images/np_mse_viz2.png)
(그림은 원문에서 볼 수 있습니다: ../../_images/np_MSE_explanation2.png)

## NumPy 객체를 저장하고 불러오는 방법

*이 절에서 다루는 내용:* `np.save`, `np.savez`, `np.savetxt`, `np.load`, `np.loadtxt`

---

언젠가는 배열을 디스크에 저장했다가 코드를 다시 실행하지 않고 불러오고 싶을 것입니다. 다행히 NumPy로 객체를 저장하고 불러오는 방법은 여러 가지입니다. ndarray 객체는 일반 텍스트 파일을 다루는 `loadtxt`와 `savetxt` 함수, 파일 확장자가 **.npy**인 NumPy 바이너리 파일을 다루는 `load`와 `save` 함수, 파일 확장자가 **.npz**인 NumPy 파일을 다루는 `savez` 함수로 디스크 파일에 저장하고 불러올 수 있습니다.

**.npy**와 **.npz** 파일은 데이터, 형상, dtype, 그리고 ndarray를 재구성하는 데 필요한 그 밖의 정보를, 파일이 아키텍처가 다른 기기에 있더라도 배열을 올바르게 가져올 수 있는 방식으로 저장합니다.

하나의 ndarray 객체를 저장하려면 `np.save`를 사용해 .npy 파일로 저장하세요. 하나의 파일에 둘 이상의 ndarray 객체를 저장하려면 `np.savez`를 사용해 .npz 파일로 저장하세요. [`savez_compressed`](https://numpy.org/doc/2.5/reference/generated/numpy.savez_compressed.html#numpy.savez_compressed "(numpyref에서)")를 사용하면 여러 배열을 압축된 npz 형식의 단일 파일로 저장할 수도 있습니다.

`np.save()`를 사용하면 배열을 쉽게 저장하고 불러올 수 있습니다. 저장할 배열과 파일 이름만 지정하면 됩니다. 예를 들어 다음 배열을 만들었다면:

```python
>>> a = np.array([1, 2, 3, 4, 5, 6])
```

다음과 같이 “filename.npy”로 저장할 수 있습니다:

```python
>>> np.save('filename', a)
```

`np.load()`를 사용해 배열을 재구성할 수 있습니다.

```python
>>> b = np.load('filename.npy')
```

배열을 확인하려면 다음을 실행합니다:

```python
>>> print(b)
[1 2 3 4 5 6]
```

`np.savetxt`를 사용하면 NumPy 배열을 **.csv**나 **.txt** 파일과 같은 일반 텍스트 파일로 저장할 수 있습니다.

예를 들어 다음 배열을 만들었다고 해 봅시다:

```python
>>> csv_arr = np.array([1, 2, 3, 4, 5, 6, 7, 8])
```

다음과 같이 “new_file.csv”라는 이름의 .csv 파일로 쉽게 저장할 수 있습니다:

```python
>>> np.savetxt('new_file.csv', csv_arr)
```

`loadtxt()`를 사용해 저장된 텍스트 파일을 빠르고 쉽게 불러올 수 있습니다:

```python
>>> np.loadtxt('new_file.csv')
array([1., 2., 3., 4., 5., 6., 7., 8.])
```

`savetxt()`와 `loadtxt()` 함수는 header, footer, delimiter와 같은 추가 선택적 매개변수를 받습니다. 텍스트 파일은 공유하기에 더 쉬울 수 있지만, .npy와 .npz 파일은 더 작고 읽는 속도도 더 빠릅니다. 텍스트 파일을 더 정교하게 다뤄야 한다면(예를 들어 누락된 값이 있는 줄을 다뤄야 한다면) [`genfromtxt`](https://numpy.org/doc/2.5/reference/generated/numpy.genfromtxt.html#numpy.genfromtxt "(numpyref에서)") 함수를 사용하는 것이 좋습니다.

[`savetxt`](https://numpy.org/doc/2.5/reference/generated/numpy.savetxt.html#numpy.savetxt "(numpyref에서)")를 사용하면 머리글, 바닥글, 주석 등을 지정할 수 있습니다.

[입출력 루틴에 대한 자세한 내용은 여기](https://numpy.org/doc/2.5/reference/routines.io.html#routines-io "(numpyref에서)")에서 확인할 수 있습니다.

## CSV 가져오기와 내보내기

기존 정보가 담긴 CSV를 읽는 것은 간단합니다. 가장 좋고 쉬운 방법은 [Pandas](https://pandas.pydata.org)를 사용하는 것입니다.

```python
>>> import pandas as pd

>>> # If all of your columns are the same type:
>>> x = pd.read_csv('music.csv', header=0).values
>>> print(x)
[['Billie Holiday' 'Jazz' 1300000 27000000]
 ['Jimmie Hendrix' 'Rock' 2700000 70000000]
 ['Miles Davis' 'Jazz' 1500000 48000000]
 ['SIA' 'Pop' 2000000 74000000]]

>>> # You can also simply select the columns you need:
>>> x = pd.read_csv('music.csv', usecols=['Artist', 'Plays']).values
>>> print(x)
[['Billie Holiday' 27000000]
 ['Jimmie Hendrix' 70000000]
 ['Miles Davis' 48000000]
 ['SIA' 74000000]]
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_pandas.png)

배열을 내보내는 데도 Pandas를 간단히 사용할 수 있습니다. NumPy가 처음이라면 배열의 값으로 Pandas 데이터프레임을 만든 다음 Pandas로 데이터프레임을 CSV 파일에 쓰는 것이 좋을 수 있습니다.

다음 배열 “a”를 만들었다면

```python
>>> a = np.array([[-2.58289208,  0.43014843, -1.24082018, 1.59572603],
...               [ 0.99027828, 1.17150989,  0.94125714, -0.14692469],
...               [ 0.76989341,  0.81299683, -0.95068423, 0.11769564],
...               [ 0.20484034,  0.34784527,  1.96979195, 0.51992837]])
```

Pandas 데이터프레임을 만들 수 있습니다

```python
>>> df = pd.DataFrame(a)
>>> print(df)
          0         1         2         3
0 -2.582892  0.430148 -1.240820  1.595726
1  0.990278  1.171510  0.941257 -0.146925
2  0.769893  0.812997 -0.950684  0.117696
3  0.204840  0.347845  1.969792  0.519928
```

다음과 같이 데이터프레임을 쉽게 저장할 수 있습니다:

```python
>>> df.to_csv('pd.csv')
```

그리고 다음과 같이 CSV를 읽을 수 있습니다:

```python
>>> data = pd.read_csv('pd.csv')
```

(그림은 원문에서 볼 수 있습니다: ../../_images/np_readcsv.png)

NumPy `savetxt` 메서드로 배열을 저장할 수도 있습니다.

```python
>>> np.savetxt('np.csv', a, fmt='%.2f', delimiter=',', header='1,  2,  3,  4')
```

명령줄을 사용한다면 언제든지 다음과 같은 명령으로 저장된 CSV를 읽을 수 있습니다:

```python
$ cat np.csv
#  1,  2,  3,  4
-2.58,0.43,-1.24,1.60
0.99,1.17,0.94,-0.15
0.77,0.81,-0.95,0.12
0.20,0.35,1.97,0.52
```

또는 언제든지 텍스트 편집기로 파일을 열 수 있습니다!

Pandas에 대해 더 알고 싶다면 [공식 Pandas 문서](https://pandas.pydata.org/index.html)를 살펴보세요. Pandas를 설치하는 방법은 [공식 Pandas 설치 정보](https://pandas.pydata.org/pandas-docs/stable/install.html)에서 알아볼 수 있습니다.

## Matplotlib으로 배열 그리기

값에 대한 그래프를 만들어야 한다면 [Matplotlib](https://matplotlib.org/)을 사용하면 아주 간단합니다.

예를 들어 다음과 같은 배열이 있을 수 있습니다:

```python
>>> a = np.array([2, 1, 5, 7, 4, 6, 8, 14, 10, 9, 18, 20, 22])
```

이미 Matplotlib이 설치되어 있다면 다음과 같이 임포트할 수 있습니다:

```python
>>> import matplotlib.pyplot as plt

# If you're using Jupyter Notebook, you may also want to run the following
# line of code to display your code in the notebook:

%matplotlib inline
```

값을 그래프로 그리려면 다음을 실행하기만 하면 됩니다:

```python
>>> plt.plot(a)

# If you are running from a command line, you may need to do this:
# >>> plt.show()
```

(그림은 원문에서 볼 수 있습니다: ../../_images/matplotlib1.png)

예를 들어 다음과 같이 1차원 배열을 그릴 수 있습니다:

```python
>>> x = np.linspace(0, 5, 20)
>>> y = np.linspace(0, 10, 20)
>>> plt.plot(x, y, 'purple') # line
>>> plt.plot(x, y, 'o')      # dots
```

(그림은 원문에서 볼 수 있습니다: ../../_images/matplotlib2.png)

Matplotlib에서는 엄청나게 많은 시각화 옵션을 사용할 수 있습니다.

```python
>>> fig = plt.figure()
>>> ax = fig.add_subplot(projection='3d')
>>> X = np.arange(-5, 5, 0.15)
>>> Y = np.arange(-5, 5, 0.15)
>>> X, Y = np.meshgrid(X, Y)
>>> R = np.sqrt(X**2 + Y**2)
>>> Z = np.sin(R)

>>> ax.plot_surface(X, Y, Z, rstride=1, cstride=1, cmap='viridis')
```

(그림은 원문에서 볼 수 있습니다: ../../_images/matplotlib3.png)

Matplotlib과 그 기능에 대한 자세한 내용은 [공식 문서](https://matplotlib.org/)를 살펴보세요. Matplotlib 설치 방법은 공식 [설치 절](https://matplotlib.org/users/installing.html)을 참고하세요.

---

*이미지 출처: Jay Alammar* <https://jalammar.github.io/>
