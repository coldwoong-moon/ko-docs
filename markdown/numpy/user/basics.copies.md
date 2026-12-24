<!-- 원문: https://numpy.org/doc/stable/user/basics.copies.html | NumPy 2.5.5 | 라이선스: BSD-3-Clause | 번역 상태: 완료 -->

# 사본과 뷰

NumPy 배열로 작업할 때는 데이터를 복사하지 않고 [뷰](#view)를 사용해 내부 데이터 버퍼에 직접 접근할 수 있습니다. 이렇게 하면 성능이 좋지만, 사용자가 동작 방식을 알지 못하면 원하지 않는 문제가 생길 수도 있습니다. 따라서 이 두 용어의 차이를 알고, 어떤 연산이 사본을 반환하고 어떤 연산이 뷰를 반환하는지 아는 것이 중요합니다.

NumPy 배열은 두 부분으로 이루어진 자료 구조입니다. 하나는 실제 데이터 요소가 들어 있는 [연속적인](../glossary.md#term-contiguous) 데이터 버퍼이고, 다른 하나는 데이터 버퍼에 대한 정보를 담은 메타데이터입니다. 메타데이터에는 데이터 타입, 스트라이드, 그리고 [`ndarray`](../reference/generated/numpy.ndarray.md#numpy.ndarray "numpy.ndarray")를 쉽게 조작하는 데 도움이 되는 그 밖의 중요한 정보가 포함됩니다. 자세한 내용은 [NumPy 배열의 내부 구성](../dev/internals.md#numpy-internals) 절을 참고하세요.

## 뷰

데이터 버퍼를 변경하지 않고 [stride](../glossary.md#term-stride)와 [dtype](../glossary.md#term-dtype) 같은 특정 메타데이터만 변경하여 배열에 다르게 접근할 수 있습니다. 이렇게 하면 데이터를 바라보는 새로운 방식이 만들어지며, 이러한 새 배열을 뷰라고 합니다. 데이터 버퍼는 그대로이므로 뷰에 가한 변경은 원본에도 반영됩니다. [`ndarray.view`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.view.html) 메서드를 통해 뷰를 강제로 만들 수 있습니다.

## 사본

메타데이터뿐 아니라 데이터 버퍼까지 복제하여 새 배열을 만들면 이를 사본이라고 합니다. 사본에 가한 변경은 원래 배열에 반영되지 않습니다. 사본을 만드는 것은 더 느리고 메모리를 소비하지만 필요할 때가 있습니다. [`ndarray.copy`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.copy.html)를 사용해 사본을 강제로 만들 수 있습니다.

## 인덱싱 연산

더 보기

[ndarray 인덱싱](basics.indexing.md#basics-indexing)

원래 배열에서 오프셋과 스트라이드로 요소의 주소를 지정할 수 있으면 뷰가 만들어집니다. 따라서 기본 인덱싱은 항상 뷰를 만듭니다. 예를 들면 다음과 같습니다:

```python
>>> import numpy as np
>>> x = np.arange(10)
>>> x
array([0, 1, 2, 3, 4, 5, 6, 7, 8, 9])
>>> y = x[1:3]  # creates a view
>>> y
array([1, 2])
>>> x[1:3] = [10, 11]
>>> x
array([ 0, 10, 11,  3,  4,  5,  6,  7,  8,  9])
>>> y
array([10, 11])
```

여기서 `y`는 뷰이므로 `x`가 변경되면 함께 변경됩니다.

반면 [고급 인덱싱](basics.indexing.md#advanced-indexing)은 항상 사본을 만듭니다. 예를 들면 다음과 같습니다:

```python
>>> import numpy as np
>>> x = np.arange(9).reshape(3, 3)
>>> x
array([[0, 1, 2],
       [3, 4, 5],
       [6, 7, 8]])
>>> y = x[[1, 2]]
>>> y
array([[3, 4, 5],
       [6, 7, 8]])
>>> y.base is None
True
```

여기서 [`base`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html) 어트리뷰트가 나타내듯이 `y`는 사본입니다. `x[[1, 2]]`에 새 값을 대입해 보면 이를 확인할 수도 있습니다. 이렇게 해도 `y`에는 전혀 영향이 없습니다:

```python
>>> x[[1, 2]] = [[10, 11, 12], [13, 14, 15]]
>>> x
array([[ 0,  1,  2],
       [10, 11, 12],
       [13, 14, 15]])
>>> y
array([[3, 4, 5],
       [6, 7, 8]])
```

여기서 `x[[1, 2]]`에 대입하는 동안에는 대입이 제자리에서 일어나므로 뷰나 사본이 만들어지지 않는다는 점에 유의해야 합니다.

## 그 밖의 연산

[`numpy.reshape`](../reference/generated/numpy.reshape.md#numpy.reshape "numpy.reshape") 함수는 가능하면 뷰를, 그렇지 않으면 사본을 만듭니다. 대부분의 경우 스트라이드를 수정하여 뷰로 배열의 형상을 바꿀 수 있습니다. 그러나 ([`ndarray.transpose`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.transpose.html) 연산 이후와 같이) 배열이 연속적이지 않게 되는 일부 경우에는 스트라이드를 수정하는 것만으로는 형상을 바꿀 수 없으며 사본이 필요합니다.

다른 연산을 예로 들면, [`numpy.ravel`](../reference/generated/numpy.ravel.md#numpy.ravel "numpy.ravel")은 가능한 경우 항상 배열의 연속적인 평탄화된 뷰를 반환합니다. 반면 [`ndarray.flatten`](../reference/generated/numpy.ndarray.flatten.md#numpy.ndarray.flatten "numpy.ndarray.flatten")은 항상 배열의 평탄화된 사본을 반환합니다. 그러나 대부분의 경우에 뷰를 보장하려면 `x.reshape(-1)`이 더 나을 수 있습니다.

## 배열이 뷰인지 사본인지 구별하는 방법

ndarray의 [`base`](https://numpy.org/doc/2.5/reference/generated/numpy.ndarray.base.html) 어트리뷰트를 사용하면 배열이 뷰인지 사본인지 쉽게 알 수 있습니다. 뷰의 base 어트리뷰트는 원래 배열을 반환하고, 사본에서는 `None`을 반환합니다.

```python
>>> import numpy as np
>>> x = np.arange(9)
>>> x
array([0, 1, 2, 3, 4, 5, 6, 7, 8])
>>> y = x.reshape(3, 3)
>>> y
array([[0, 1, 2],
       [3, 4, 5],
       [6, 7, 8]])
>>> y.base  # .reshape() creates a view
array([0, 1, 2, 3, 4, 5, 6, 7, 8])
>>> z = y[[2, 1]]
>>> z
array([[6, 7, 8],
       [3, 4, 5]])
>>> z.base is None  # advanced indexing creates a copy
True
```

`base` 어트리뷰트는 ndarray 객체가 *새로운* 것인지를 판별하는 데 사용해서는 안 되며, 다른 ndarray의 뷰인지 사본인지를 판별하는 데만 사용해야 한다는 점에 유의하세요.
